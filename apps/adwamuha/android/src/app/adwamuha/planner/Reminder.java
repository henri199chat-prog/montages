package app.adwamuha.planner;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import org.json.JSONObject;

/** One notification a day saying what is left. Quiet when the day is complete. */
public class Reminder extends BroadcastReceiver {
    private static final String NOW = "app.adwamuha.planner.REMIND", CHANNEL = "daily";

    /** "ask" = never decided, "" = off, "20:00" = on. */
    static String get(Context c) { return c.getSharedPreferences("app", 0).getString("reminder", "ask"); }

    static void set(Context c, String at) {
        c.getSharedPreferences("app", 0).edit().putString("reminder", at).commit();
        schedule(c);
    }

    static void schedule(Context c) {
        PendingIntent p = PendingIntent.getBroadcast(c, 1, new Intent(c, Reminder.class).setAction(NOW),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        AlarmManager alarms = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        alarms.cancel(p);
        String at = get(c);
        if (!at.matches("\\d\\d:\\d\\d")) return;
        Calendar t = Calendar.getInstance();
        t.set(Calendar.HOUR_OF_DAY, Integer.parseInt(at.substring(0, 2)));
        t.set(Calendar.MINUTE, Integer.parseInt(at.substring(3)));
        t.set(Calendar.SECOND, 0);
        t.set(Calendar.MILLISECOND, 0);
        if (t.getTimeInMillis() <= System.currentTimeMillis()) t.add(Calendar.DAY_OF_YEAR, 1);
        // an ordinary alarm may be held back for hours
        if (Build.VERSION.SDK_INT < 31 || alarms.canScheduleExactAlarms()) alarms.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t.getTimeInMillis(), p);
        else alarms.setWindow(AlarmManager.RTC_WAKEUP, t.getTimeInMillis(), 600_000, p);
    }

    static String line(String left, String day) {
        if (!day.startsWith("2027-")) return null;
        int n;
        try { n = new JSONObject(left).optInt(day, -1); } catch (Exception e) { n = -1; }
        if (n == 0) return null;
        if (n < 0) return "سبورة اليوم فارغة. اكتب ولو عملًا واحدًا.";
        return "بقي لك " + (n == 1 ? "عمل واحد" : n == 2 ? "عملان" : n <= 10 ? n + " أعمال" : n + " عملًا") + " اليوم.";
    }

    @Override public void onReceive(Context c, Intent i) {
        if (NOW.equals(i.getAction())) show(c);
        schedule(c);
    }

    private static void show(Context c) {
        String text = line(c.getSharedPreferences("app", 0).getString("left", "{}"), new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date()));
        if (text == null) return;
        NotificationManager m = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            m.createNotificationChannel(new NotificationChannel(CHANNEL, "التذكير اليومي", NotificationManager.IMPORTANCE_DEFAULT));
            b = new Notification.Builder(c, CHANNEL);
        } else b = new Notification.Builder(c);
        m.notify(1, b.setSmallIcon(R.drawable.tick).setColor(0xFF23463B).setContentTitle(c.getString(R.string.app_name)).setContentText(text).setAutoCancel(true)
                .setContentIntent(PendingIntent.getActivity(c, 2, new Intent(c, MainActivity.class), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)).build());
    }
}
