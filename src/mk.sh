#!/bin/bash
# Builds and signs the APK and the update files. Usage: mk.sh
set -e; cd /home/claude/apk1; unset JAVA_TOOL_OPTIONS _JAVA_OPTIONS
J=/usr/lib/android-sdk/platforms/android-23/android.jar; cp ../app/index.html assets/; mkdir -p assets/lib; cp ../app/lib/*.js assets/lib/
/usr/lib/jvm/java-8-openjdk-amd64/bin/javac -nowarn -source 7 -target 7 -bootclasspath $J -d obj src/in/arabicprep/app/*.java
dalvik-exchange --dex --min-sdk-version=24 --output=classes.dex obj
aapt package -f -M AndroidManifest.xml -S res -A assets -I $J -0 arsc -F u.apk; aapt add u.apk classes.dex >/dev/null; zipalign -f 4 u.apk al.apk
mkdir -p ../pub; apksigner sign --ks ../arabicprep.jks --ks-pass pass:arabicprep --out ../pub/ArabicProfessorPrep.apk al.apk; apksigner verify ../pub/ArabicProfessorPrep.apk
cp ../app/index.html ../pub/
openssl pkcs12 -in ../arabicprep.jks -passin pass:arabicprep -nodes -nocerts -out ../k.pem 2>/dev/null; chmod 600 ../k.pem
s(){ openssl dgst -sha256 -sign ../k.pem "$1" | base64 -w0; }
UI=$(cat ../app/ui_version.txt); VC=$(grep -oP 'versionCode="\K\d+' AndroidManifest.xml)
echo "{\"ui\":$UI,\"apk\":$VC,\"uiSig\":\"$(s ../pub/index.html)\",\"apkSig\":\"$(s ../pub/ArabicProfessorPrep.apk)\"}" > ../pub/version.json
