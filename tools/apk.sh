#!/bin/bash
# Đóng gói app Android: tools/apk.sh <tệp khóa .jks> <tệp mật khẩu> [tệp ra]. Khóa ký KHÔNG được đưa vào repo.
# Xong thì đẩy tệp ra vào nhánh apk (một commit, ghi đè); lần đưa web kế tiếp sẽ mang theo: <web>/ai-suong.apk
# Cần: apt install aapt apksigner zipalign dalvik-exchange libandroid-23-java openjdk-21-jdk-headless
set -euo pipefail
cd "$(dirname "$0")/.."
KEY=$(realpath "$1"); PASS=$(realpath "$2"); OUT=$(realpath -m "${3:-_apk/ai-suong.apk}")
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
W=$(mktemp -d); trap 'rm -rf "$W"' EXIT
V=$(node -p "require('./package.json').version"); IFS=. read -r a b c <<< "$V"
node tools/build.mjs "$W/assets/www"
rm "$W/assets/www/sw.js" "$W/assets/www/app.webmanifest"
sed -i 's/ data-offline="sw.js"/ data-native="android"/; /rel="manifest"/d' "$W/assets/www/index.html"
mkdir -p "$W/classes" "$(dirname "$OUT")"
javac -nowarn -Xlint:-options --release 8 -cp "$JAR" -d "$W/classes" $(find android/java -name '*.java')
dalvik-exchange --dex --min-sdk-version=24 --output="$W/classes.dex" "$W/classes"
aapt package -f -M android/AndroidManifest.xml -S android/res -A "$W/assets" -I "$JAR" -0 arsc \
  --min-sdk-version 24 --target-sdk-version 35 --version-code $((a * 10000 + b * 100 + c)) --version-name "$V" -F "$W/raw.apk"
(cd "$W" && aapt add raw.apk classes.dex >/dev/null)
zipalign -f -p 4 "$W/raw.apk" "$W/aligned.apk"
apksigner sign --ks "$KEY" --ks-pass "file:$PASS" --min-sdk-version 24 --out "$OUT" "$W/aligned.apk"
rm -f "$OUT.idsig"
apksigner verify --min-sdk-version 24 "$OUT"
ls -l "$OUT"; sha256sum "$OUT"
