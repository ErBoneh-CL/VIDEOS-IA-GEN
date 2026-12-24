#!/bin/bash
# Apps falsas con el nombre de paquete de YouTube y Spotify, solo para probar la pantalla dividida en el emulador.
set -euo pipefail
cd "$(dirname "$0")"
BT="$ANDROID_HOME/build-tools/35.0.0"; JAR="$ANDROID_HOME/platforms/android-35/android.jar"; KEY=../../android/clave.keystore
rm -rf build; mkdir -p build
for a in com.google.android.youtube:YOUTUBE:33FF5A52 com.spotify.music:SPOTIFY:331ED760; do
  IFS=: read -r id name _ <<<"$a"
  cat > build/AndroidManifest.xml <<X
<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="$id"><uses-sdk android:minSdkVersion="26" android:targetSdkVersion="35"/>
<application android:hasCode="false" android:label="$name" android:theme="@android:style/Theme.Material.Light"><activity android:name="android.app.Activity" android:exported="true"><intent-filter><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.LAUNCHER"/></intent-filter></activity></application></manifest>
X
  "$BT/aapt2" link -I "$JAR" --manifest build/AndroidManifest.xml -o build/u.apk
  "$BT/zipalign" -f 4 build/u.apk build/$name.apk
  "$BT/apksigner" sign --ks "$KEY" --ks-pass pass:android build/$name.apk
done
