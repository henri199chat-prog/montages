package app.adwamuha.planner;

import android.Manifest;
import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.os.Build;
import android.os.Bundle;
import android.util.AtomicFile;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.LinearLayout;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import org.json.JSONObject;

/** The chalkboard page in a full-screen window, with its data in a file on the phone. */
public class MainActivity extends Activity {
    private static final int SAVE = 1, OPEN = 2, NOTIFY = 3;
    private WebView web;
    private View top, bottom;
    private String toSave, wanted;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(getColor(R.color.board));
        top = new View(this);
        top.setBackgroundColor(getColor(R.color.rail));
        bottom = new View(this);
        bottom.setBackgroundColor(getColor(R.color.ledge));
        web = new WebView(this);
        root.addView(top, new LinearLayout.LayoutParams(-1, 0));
        root.addView(web, new LinearLayout.LayoutParams(-1, 0, 1));
        root.addView(bottom, new LinearLayout.LayoutParams(-1, 0));
        setContentView(root);
        if (Build.VERSION.SDK_INT >= 30) fitBars(root);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(Math.min(120, Math.round(100 * getResources().getConfiguration().fontScale)));
        web.setBackgroundColor(getColor(R.color.board));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
        });
        web.addJavascriptInterface(new Phone(), "Phone");
        web.loadUrl("file:///android_asset/index.html");
        if (Build.VERSION.SDK_INT >= 33)
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        Reminder.schedule(this);
    }

    /** Newer Androids draw behind the system bars: keep the page between them, and above the keyboard. */
    private void fitBars(View root) {
        getWindow().setDecorFitsSystemWindows(false);
        getWindow().setNavigationBarContrastEnforced(false);
        root.setOnApplyWindowInsetsListener((v, in) -> {
            Insets bars = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
            Insets keys = in.getInsets(WindowInsets.Type.ime());
            v.setPadding(bars.left, 0, bars.right, 0);
            height(top, bars.top);
            height(bottom, Math.max(bars.bottom, keys.bottom));
            return WindowInsets.CONSUMED;
        });
    }

    private static void height(View v, int h) {
        if (v.getLayoutParams().height == h) return;
        v.getLayoutParams().height = h;
        v.requestLayout();
    }

    @Override protected void onPause() { super.onPause(); web.onPause(); }

    @Override protected void onResume() {
        super.onResume();
        web.onResume();
        web.evaluateJavascript("document.dispatchEvent(new Event('visibilitychange'))", null);   // a new day may have begun
    }

    @Override public void onBackPressed() { back(); }

    private void back() {
        web.evaluateJavascript("!!(window.__back && __back())", used -> { if (!"true".equals(used)) moveTaskToBack(true); });
    }

    private void tell(String what, String data) {
        runOnUiThread(() -> web.evaluateJavascript("window.__phone(" + JSONObject.quote(what) + "," + JSONObject.quote(data) + ")", null));
    }

    @Override public void onRequestPermissionsResult(int code, String[] names, int[] given) {
        if (code != NOTIFY) return;
        boolean ok = given.length > 0 && given[0] == PackageManager.PERMISSION_GRANTED;
        Reminder.set(this, ok ? wanted : "");
        tell("reminder", ok ? wanted : "");
    }

    @Override protected void onActivityResult(int code, int result, Intent data) {
        if (result != RESULT_OK || data == null || data.getData() == null) return;
        try {
            if (code == SAVE) {
                try (OutputStream out = getContentResolver().openOutputStream(data.getData(), "wt")) {
                    out.write(toSave.getBytes(StandardCharsets.UTF_8));
                }
                tell("saved", "");
            } else if (code == OPEN) {
                try (InputStream in = getContentResolver().openInputStream(data.getData())) { tell("file", text(in)); }
            }
        } catch (Exception e) {
            tell(code == SAVE ? "failed" : "file", "");
        }
    }

    private static String text(InputStream in) throws Exception {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] b = new byte[16384];
        for (int n; (n = in.read(b)) > 0 && out.size() < 20_000_000; ) out.write(b, 0, n);
        return new String(out.toByteArray(), StandardCharsets.UTF_8);
    }

    /** What the page may ask of the phone. */
    private class Phone {
        private final File file = new File(getFilesDir(), "board.json"), old = new File(getFilesDir(), "yesterday.json");

        private String read(File f) {
            try (InputStream in = new AtomicFile(f).openRead()) {
                String t = text(in);
                new JSONObject(t);   // throws when the file is damaged
                return t;
            } catch (Exception e) { return null; }
        }

        @JavascriptInterface public synchronized String load() {
            String t = read(file);
            return t != null ? t : read(old);
        }

        @JavascriptInterface public synchronized boolean save(String json, String left) {
            try {
                String now = read(file);
                if (now != null && System.currentTimeMillis() - old.lastModified() > 86_400_000L) put(old, now);
                if (!json.equals(now)) put(file, json);
                getSharedPreferences("app", 0).edit().putString("left", left).apply();
                return true;
            } catch (Exception e) { return false; }
        }

        private void put(File f, String t) throws Exception {
            AtomicFile a = new AtomicFile(f);
            FileOutputStream out = a.startWrite();
            try { out.write(t.getBytes(StandardCharsets.UTF_8)); a.finishWrite(out); }
            catch (Exception e) { a.failWrite(out); throw e; }
        }

        @JavascriptInterface public String reminder() { return Reminder.get(MainActivity.this); }

        @JavascriptInterface public void setReminder(String at) {
            if (!at.isEmpty() && Build.VERSION.SDK_INT >= 33
                    && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                wanted = at;
                runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, NOTIFY));
                return;
            }
            Reminder.set(MainActivity.this, at);
            if (!at.isEmpty()) tell("reminder", at);
        }

        @JavascriptInterface public void saveFile(String t) {
            toSave = t;
            String day = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
            pick(new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("text/plain").putExtra(Intent.EXTRA_TITLE, "adwamuha-" + day + ".txt"), SAVE);
        }

        @JavascriptInterface public void openFile() { pick(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*"), OPEN); }

        private void pick(Intent i, int code) {
            runOnUiThread(() -> {
                try { startActivityForResult(i.addCategory(Intent.CATEGORY_OPENABLE), code); }
                catch (Exception e) { tell("failed", ""); }
            });
        }

        @JavascriptInterface public String paste() {
            ClipData c = ((ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE)).getPrimaryClip();
            return c == null || c.getItemCount() == 0 ? "" : String.valueOf(c.getItemAt(0).coerceToText(MainActivity.this));
        }
    }
}
