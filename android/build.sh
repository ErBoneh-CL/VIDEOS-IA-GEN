#!/bin/bash
# Compila y firma el APK. Necesita ANDROID_HOME (platform 35, build-tools 35.0.0) y JDK 17+.
set -euo pipefail
cd "$(dirname "$0")"
BT="$ANDROID_HOME/build-tools/35.0.0"; JAR="$ANDROID_HOME/platforms/android-35/android.jar"
KEY="${KEYSTORE:-clave.keystore}"
rm -rf build; mkdir -p build/classes build/gen
[ -f "$KEY" ] || keytool -genkeypair -keystore "$KEY" -storepass android -alias app -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=YouTube Spotify"
"$BT/aapt2" compile --dir res -o build/res.zip
"$BT/aapt2" link -I "$JAR" --manifest AndroidManifest.xml --java build/gen -o build/base.apk build/res.zip
javac --release 11 -cp "$JAR" -d build/classes $(find src build/gen -name '*.java')
"$BT/d8" --release --min-api 26 --lib "$JAR" --output build $(find build/classes -name '*.class')
(cd build && zip -q base.apk classes.dex)
"$BT/zipalign" -f 4 build/base.apk build/aligned.apk
"$BT/apksigner" sign --ks "$KEY" --ks-pass pass:android --out build/YouTubeSpotify.apk build/aligned.apk
"$BT/apksigner" verify --verbose build/YouTubeSpotify.apk | head -4
