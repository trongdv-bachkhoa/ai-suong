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
adb shell am start -W -n $APP/.MainActivity; sleep 25; shot 1-dau; alive 'mở app'
adb shell input keyevent KEYCODE_DPAD_DOWN; sleep 1; adb shell input keyevent KEYCODE_ENTER; sleep 3; shot 2-chon-man; alive 'chọn màn'
adb shell input keyevent KEYCODE_BACK; sleep 2; front && echo 'OK   Back lùi trong game' || { echo 'FAIL Back thoát quá sớm'; BAD=1; }
adb shell input keyevent KEYCODE_DPAD_UP; adb shell input keyevent KEYCODE_ENTER; sleep 2; adb shell input keyevent KEYCODE_ENTER; sleep 6
for i in $(seq 30); do adb shell input keyevent KEYCODE_ENTER; sleep 0.7; done; sleep 4; shot 3-vao-tran; alive 'vào trận'
adb shell settings put system accelerometer_rotation 0; adb shell settings put system user_rotation 1; sleep 5; shot 4-ngang; alive 'xoay ngang'
adb shell settings put system user_rotation 0; sleep 3
adb shell am force-stop $APP; sleep 2; adb shell am start -W -n $APP/.MainActivity; sleep 12; shot 5-mo-lai; alive 'mở lại, còn ván lưu'
adb shell input keyevent KEYCODE_BACK; sleep 3; front && { echo 'FAIL Back ở màn hình đầu không ra ngoài'; BAD=1; } || echo 'OK   Back ở màn hình đầu ra ngoài'
adb logcat -d | grep -E 'CONSOLE|AndroidRuntime|FATAL' | head -20
adb logcat -d | grep -E 'FATAL EXCEPTION|Uncaught' && BAD=1
adb emu kill; exit $BAD
