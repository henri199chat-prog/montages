#!/bin/bash
# Builds the Android app from ../index.html + ../app.js.  ./build.sh <key folder> <out.apk>
# <key folder> holds adwamuha.jks and password.txt. It is NEVER committed: a phone only accepts an update signed with the same key.
set -euo pipefail
cd "$(dirname "$0")"; KEY=$(realpath "$1"); OUT=$(realpath -m "$2"); SDK=${ANDROID_HOME:-$HOME/android-sdk}; W=$(mktemp -d); trap 'rm -rf "$W"' EXIT
get() { [ -d "$SDK/$2" ] && return; mkdir -p "$SDK/$(dirname "$2")"; curl -fsS -o "$W/z.zip" "https://dl.google.com/android/repository/$1"; unzip -q "$W/z.zip" -d "$W/z"; mv "$W"/z/* "$SDK/$2"; rm -r "$W/z"; }
get build-tools_r36_linux.zip build-tools/36; get platform-36_r02.zip platforms/android-36
B=$SDK/build-tools/36; JAR=$SDK/platforms/android-36/android.jar; mkdir -p "$W"/{assets,gen,classes,dex}
# one self-contained page: script and letters inside, nothing to fetch
python3 - "$W/assets/index.html" <<'P'
import base64, re, sys
h = open('../index.html', encoding='utf-8').read(); js = open('../app.js', encoding='utf-8').read(); assert '</script' not in js
face = ''.join('@font-face{font-family:"Playpen Sans Arabic";font-weight:500 800;src:url(data:font/woff2;base64,%s) format("woff2");unicode-range:%s}' % (base64.b64encode(open(f'font/{n}.woff2', 'rb').read()).decode(), r)
  for n, r in (('arabic', 'U+0600-06FF,U+0750-077F,U+200C-200E,U+2010-2011,U+FB50-FDFF,U+FE70-FEFC'), ('latin', 'U+0000-00FF,U+2000-200B,U+2012-206F')))
h, a = re.subn(r'<link[^>]*(?:gstatic|googleapis)[^>]*>\n?', '', h); h, b = re.subn('<style>', lambda m: '<style>' + face, h, count=1); h, c = re.subn(r'<script src="app.js"></script>', lambda m: '<script>' + js + '</script>', h)
assert (a, b, c) == (2, 1, 1); assert not re.search(r'(?:src|href)="https?:', h); open(sys.argv[1], 'w', encoding='utf-8').write(h)
P
cp font/OFL.txt "$W/assets/"
"$B/aapt2" compile --dir res -o "$W/res.zip"
"$B/aapt2" link -I "$JAR" --manifest AndroidManifest.xml -A "$W/assets" --java "$W/gen" -o "$W/a.apk" "$W/res.zip"
javac -nowarn --release 11 -cp "$JAR" -d "$W/classes" $(find src "$W/gen" -name '*.java') 2>&1 | grep -v -E 'JAVA_(TOOL_)?OPTIONS|^Note' || true
"$B/d8" --release --min-api 24 --lib "$JAR" --output "$W/dex" $(find "$W/classes" -name '*.class') 2>&1 | grep -v 'JAVA_' || true
(cd "$W/dex" && zip -q "$W/a.apk" classes.dex)
"$B/zipalign" -f -p 4 "$W/a.apk" "$W/b.apk"
mkdir -p "$(dirname "$OUT")"; "$B/apksigner" sign --ks "$KEY/adwamuha.jks" --ks-pass "file:$KEY/password.txt" --out "$OUT" "$W/b.apk" 2>&1 | grep -v 'JAVA_' || true
"$B/apksigner" verify --verbose "$OUT" 2>&1 | grep -E 'Verifies|scheme \(v[23]|ERROR|WARN'; rm -f "$OUT.idsig"; ls -l "$OUT"
