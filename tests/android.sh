#!/bin/bash
# Pulsa «Ambos» en el emulador y comprueba que las dos apps quedan visibles a la vez.
set -uo pipefail
mkdir -p out; cp android/build/YouTubeSpotify.apk out/
adb install android/build/YouTubeSpotify.apk || exit 1
adb uninstall com.google.android.youtube >/dev/null 2>&1; adb shell pm uninstall --user 0 com.google.android.youtube >/dev/null 2>&1
adb install tests/stub/build/YOUTUBE.apk || echo "Se usa el YouTube del emulador"
adb shell pm enable com.google.android.youtube; adb shell cmd package install-existing com.google.android.youtube
adb install tests/stub/build/SPOTIFY.apk || exit 1
adb shell am start -W -n app.ytsp/.MainActivity; sleep 5
adb exec-out screencap -p > out/1-inicio.png
read -r W H < <(adb shell wm size | tail -1 | grep -o '[0-9]*x[0-9]*' | tr x ' ')
adb shell input tap $((W/2)) $((H/2)); sleep 8
adb exec-out screencap -p > out/2-ambos.png
adb logcat -d -b crash > out/crash.txt
adb shell dumpsys activity activities > out/activities.txt
grep 'type=standard' out/activities.txt
for a in com.google.android.youtube com.spotify.music; do
  grep "type=standard.*:$a .*visible=true.*mode=multi-window" out/activities.txt >/dev/null || { echo "$a no está visible"; exit 1; }
done
echo OK
