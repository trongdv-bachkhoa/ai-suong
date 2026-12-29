# Ải Sương

Game chiến thuật theo lượt phong cách Java J2ME: Canvas 240x320, JavaScript ES6 Modules thuần, không thư viện ngoài, không bước build.

```
npm start        # mở http://localhost:8080 (phải chạy qua máy chủ web, không mở file trực tiếp)
npm test         # kiểm thử luật chơi, dữ liệu và độ cân bằng
npm run assets   # cắt lại ảnh từ assets/raw (cần: pip install pillow numpy scipy)
```

Phím: mũi tên di chuyển, `Z`/`Enter` chọn, `X`/`Esc` quay lại, `Q` quân kế tiếp. Chuột: trái chọn, phải quay lại.
Mở `/#debug` để có biến `game` trong console.

## Cấu trúc

```
index.html, style.css
tools/slice_assets.py      xóa nền, cắt, căn chân, đóng gói atlas + manifest
tools/ascend.py            hình dạng sau thăng cấp: nhuộm màu và vẽ áo choàng, cánh, vương miện...
tools/build_font.py        tạo phông bitmap có dấu tiếng Việt
assets/raw/                sprite sheet gốc
assets/sliced/             từng ảnh đã cắt: map_lord_idle_0.png, battle_lord_atk_1.png, tile_grass_0.png, icon_sword_iron_0.png
assets/manifest.json       danh sách ảnh, đường dẫn và vị trí trong atlas.png
src/main.js                khởi động
src/data/                  weapons, classes, units, skills (tuyệt chiêu), bosses (trùm cuồng nộ, mức Khó), terrain, maps/chapter1..3
src/data/music.js          Nhạc nền viết bằng tên nốt (cách ghi ở đầu tệp)
src/core/                  Engine, Input, Assets, UI, Audio, Save | Grid, Unit, Combat, AI, World (luật chơi, không đụng màn hình)
src/core/Fx.js             hiệu ứng giao tranh vẽ bằng công thức: mỗi mục trong DEFS là một hàm (x, y, k) ra độ sáng
src/states/                TitleState, MapState, WorldState, ElementState (Hệ & Phái), InventoryState, BattleState, EndState
src/data/elements.js       sáu hệ và chiêu kết hợp vũ khí x hệ
src/data/eras.js           danh hiệu, trang bị, lớp và quân địch của bốn thời đại sau
src/data/maps/gates.js     bốn trận Cổng Thời Đại
src/core/EraTiles.js       ô bản đồ của các thời đại sau
src/show/                  màn diễn chiêu: skills, acts, combos, fx; Stage.js chạy chúng trong BattleState
assets/era/                dáng chiến đấu của tướng ở thời đại 2 đến 5
tools/era/                 mã vẽ các dáng, quân địch và biểu tượng thời đại
tests/rules.test.js        kiểm thử; bot.js là máy tự chơi
tests/balance.js           đo độ khó khi chơi nối tiếp cả truyện: node tests/balance.js
```

Game vẽ từ `assets/atlas.png` để chỉ phải tải một ảnh. Sửa tay ảnh trong `assets/sliced/` thì chạy
`python3 tools/slice_assets.py --pack-only`; chạy không có cờ này sẽ cắt lại từ đầu và ghi đè.

## Mở rộng

- **Tướng mới:** thêm một mục vào `src/data/units.js`, đặt vị trí trong `players` hoặc `enemies` của màn.
- **Lớp mới:** thêm vào `classes.js`, `sprite` là tên bộ hình trong manifest.
- **Vũ khí mới:** thêm một dòng vào `weapons.js`, `icon` là tên ảnh `icon_*`.
- **Màn mới:** chép `maps/chapter1.js`, rồi thêm vào `maps/index.js`. Thứ tự trong đó là thứ tự chơi.
- **Viện binh, chiêu mộ, sương mù:** xem `reinforcements`, `events` và `theme` trong `maps/chapter2.js`.

`npm test` báo ngay nếu dữ liệu trỏ tới ảnh, lớp hay vật phẩm không tồn tại.

## Quy tắc đáng chú ý

- Thế của Accor (kiếm, rìu, kị binh) là loại của vũ khí đang đứng đầu túi (`stanceOf`). Lên ngựa chạy quá tầm đi bộ thì lượt đó chỉ đánh bằng thương. Cưỡi thú được thêm 2 bước và 2 giáp; mỗi thời một thú cưỡi, vẽ trong `tools/era/mount.py`.
- Chiêu thường riêng của tướng (`ACT`) ra khi cầm đúng món sở trường (`actOf`); món khác diễn theo loại vũ khí. Chiêu thường của Sisa là phép chữa.
- Hệ (`u.element`) chọn ở trại; luật của từng hệ nằm trong Combat, World và AI. Thế x hệ cho ra tuyệt chiêu trong `COMBO`.
- Bị đóng băng thì mất lượt, cả quân ta lẫn quân địch.
- Cổng Thời Đại là các trận riêng, không đụng vào file lưu của truyện chính.
- Công thức DMG, HIT, tam giác vũ khí và đánh đúp nằm trong `src/core/Combat.js`. Chí mạng nhân 3.
- Khi ngắm mục tiêu, game tự chọn vũ khí tốt nhất (`bestWeapon`); trái/phải để đổi, `Q` bật tuyệt chiêu.
- Trùm còn nửa máu thì cuồng nộ một lần (`enrage`): đổi hình, mạnh lên, hồi máu và tung tuyệt chiêu ở đòn kế tiếp. Trước đó không thể bị hạ.
- Lời nhắc cho người mới nằm ở `src/data/tips.js`: mỗi lời có `when` (lúc nào hiện), `at` (ô cần chỉ) và `text`. Mỗi lời hiện một lần, tắt hoặc bật lại trong menu trên bản đồ.
- Tên chỉ số và loại vũ khí trên giao diện nằm ở `src/data/text.js`. Bài kiểm tra báo lỗi khi tên quá dài hoặc phông thiếu ký tự.
- Vũ khí đặc biệt khai báo bằng `brave`, `slay`, `magic`, `drain` trong `src/data/weapons.js`; cung và một số món nhân đôi sức mạnh khi gặp loại quân bị khắc.
- Giữa các màn là bản đồ thế giới (`WorldState`, dữ liệu ở `src/data/worldmap.js`): mua ở `market` của màn sắp tới, cất đồ vào kho chung, rồi `World.march()` để vào trận. Thua thì về lại trại này.
- Thêm màn mới thì thêm cả `market` trong file màn và một điểm trong `NODES`.
- Nộ tích khi đánh trúng, bị đánh, hạ địch và hồi máu; đủ 100 thì dùng tuyệt chiêu trong `src/data/skills.js`.
- `weight` của vũ khí chỉ hiển thị, chưa trừ vào SPD.
- Người ngã xuống trở lại ở màn sau; Accor ngã là thua và chơi lại từ đầu màn.
- Núi và sông chặn mọi quân trừ quân bay. Tường chặn tất cả.
- Sprite giao tranh dùng khung 176x120, nhân vật cao khoảng 70 đến 85 điểm ảnh; điểm neo ở giữa cạnh dưới. Phần trống được cắt khi đóng gói (`ox, oy, fw, fh` trong manifest).
- Thở, ngả người, nén người là biến dạng lúc vẽ (`Assets.actor`), không cần thêm khung hình.

Phông chữ dẫn xuất từ Terminus Font, giấy phép SIL OFL 1.1 (`assets/font/LICENSE-Terminus-OFL.txt`).
