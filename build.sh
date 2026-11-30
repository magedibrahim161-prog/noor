#!/usr/bin/env bash
# Builds and signs Noor.apk. Needs: JDK 17, Android SDK build-tools 34, platform android-34.
# Provide your own keystore. Never commit it. Usage:
#   KS=/path/to/your.jks KS_ALIAS=alias KS_PASS=password ./build.sh
set -e
: "${KS:?set KS}" "${KS_ALIAS:?set KS_ALIAS}" "${KS_PASS:?set KS_PASS}"
SDK=${ANDROID_SDK_ROOT:-$HOME/Android/Sdk}; BT=$SDK/build-tools/34.0.0; AJ=$SDK/platforms/android-34/android.jar
VC=${VERSION_CODE:-19}; VN=${VERSION_NAME:-19.0}
rm -rf build; mkdir -p build/cls
$BT/aapt2 compile --dir res -o build/res.zip
$BT/aapt2 link -o build/base.apk -I $AJ --manifest AndroidManifest.xml -A assets --min-sdk-version 23 --target-sdk-version 34 --version-code $VC --version-name $VN build/res.zip
javac -encoding UTF-8 --release 8 -cp $AJ -d build/cls src/com/noor/app/*.java
$BT/d8 --lib $AJ --min-api 23 --output build $(find build/cls -name '*.class')
cd build && cp base.apk unsigned.apk && zip -q -j unsigned.apk classes.dex && $BT/zipalign -f -p 4 unsigned.apk aligned.apk
$BT/apksigner sign --ks "$KS" --ks-key-alias "$KS_ALIAS" --ks-pass pass:"$KS_PASS" --key-pass pass:"$KS_PASS" --out ../Noor.apk aligned.apk
echo "Built Noor.apk"
