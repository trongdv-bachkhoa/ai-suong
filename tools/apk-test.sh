#!/bin/bash
# Dựng Android giả lập (API trong biến $API), cài ai-suong.apk, bấm thử, xoay ngang, bấm Back, mở lại; ảnh ra shot-<api>-*.png
set -uo pipefail
SDK=$ANDROID_HOME; PATH="$SDK/cmdline-tools/latest/bin:$SDK/platform-tools:$SDK/emulator:$PATH"
APP=io.github.trongdv_bachkhoa.aisuong; IMG="system-images;android-$API;google_apis;x86_64"
export ANDROID_AVD_HOME="$HOME/.android/avd"; mkdir -p "$ANDROID_AVD_HOME"
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm.rules; sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm
yes | sdkmanager --install "$IMG" emulator platform-tools >/dev/null
echo no | avdmanager create avd -n t -k "$IMG" -d pixel_5 --force
emulator -avd t -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -memory 3072 >emu.log 2>&1 &
sleep 8; pgrep -f 'qemu|emulator' >/dev/null || { tail -20 emu.log; exit 1; }
timeout 300 adb wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done' || { tail -20 emu.log; exit 1; }
sleep 15
adb shell svc wifi disable; adb shell svc data disable   # không có mạng vẫn phải chơi được
adb shell settings put secure immersive_mode_confirmations confirmed
shot() { adb exec-out screencap -p > "shot-$API-$1.png"; }
alive() { adb shell pidof $APP >/dev/null && echo "OK   $1" || { echo "FAIL $1"; BAD=1; }; }
front() { adb shell dumpsys activity activities | grep -E 'ResumedActivity' | grep -q $APP; }
BAD=0
adb install ai-suong.apk || exit 1
adb logcat -c
# Chạm phím OK trên màn hình bằng tọa độ thật (pixel 5: 1080x2340)
ok() { adb shell input tap 886 2089; }
seen() { adb logcat -d | grep -q "MÀN $1" && echo "OK   $2" || { echo "FAIL $2 (không thấy $1)"; BAD=1; }; }
adb shell am start -W -n $APP/.MainActivity; sleep 25; shot 1-dau; seen TitleState 'mở app'
ok; sleep 3; shot 2-do-kho
adb shell input keyevent KEYCODE_BACK; sleep 2; front && echo 'OK   Back lùi trong game' || { echo 'FAIL Back thoát quá sớm'; BAD=1; }
ok; sleep 2; ok; sleep 5
for i in $(seq 40); do ok; sleep 0.6; adb logcat -d | grep -q 'MÀN MapState' && break; done; sleep 3; seen MapState 'vào trận bằng phím chạm'
for i in $(seq 6); do ok; sleep 1; done; shot 3-vao-tran
adb shell settings put system accelerometer_rotation 0; adb shell settings put system user_rotation 1; sleep 5; shot 4-ngang; alive 'xoay ngang'
adb shell settings put system user_rotation 0; sleep 3
adb shell am force-stop $APP; sleep 2; adb shell am start -W -n $APP/.MainActivity; sleep 12; shot 5-mo-lai; alive 'mở lại, còn ván lưu'
adb shell input keyevent KEYCODE_BACK; sleep 3; front && { echo 'FAIL Back ở màn hình đầu không ra ngoài'; BAD=1; } || echo 'OK   Back ở màn hình đầu ra ngoài'
adb logcat -d | grep -E 'CONSOLE|FATAL' | head -30
adb logcat -d | grep -E 'FATAL EXCEPTION|Uncaught' && BAD=1
adb emu kill
# Ảnh thu nhỏ in thẳng vào nhật ký để xem được mà không cần tải gói
pip install -q pillow 2>/dev/null; python3 - <<'PY'
import base64, glob, io
from PIL import Image
f = [Image.open(p).convert('RGB') for p in sorted(glob.glob('shot-*.png'))]
f = [x.resize((max(1, x.width * 560 // max(x.size)), max(1, x.height * 560 // max(x.size)))) for x in f]
o = Image.new('RGB', (sum(x.width + 6 for x in f), 560), 'white'); X = 0
for x in f: o.paste(x, (X, 0)); X += x.width + 6
b = io.BytesIO(); o.save(b, 'JPEG', quality=80); t = base64.b64encode(b.getvalue()).decode()
for i in range(0, len(t), 4000): print('IMG:' + t[i:i + 4000])
PY
exit $BAD
