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
src/data/                  weapons, classes, units, skills (tuyệt chiêu), bosses (trùm cuồng nộ, mức Khó), terrain, maps/chapter1..3, maps/part1..5 (chương 4 đến 20), maps/kit.js
src/data/music.js          Nhạc nền viết bằng tên nốt (cách ghi ở đầu tệp)
src/core/                  Engine, Input, Assets, UI, Audio, Save | Grid, Unit, Combat, AI, World (luật chơi, không đụng màn hình)
src/core/Fx.js             hiệu ứng giao tranh vẽ bằng công thức: mỗi mục trong DEFS là một hàm (x, y, k) ra độ sáng
src/states/                TitleState, MapState, WorldState, ElementState (Hệ & Phái), ArtState (sáu chiêu), InventoryState, BattleState, EndState
src/data/elements.js       sáu hệ và chiêu kết hợp vũ khí x hệ
src/data/styles.js         thế đánh theo vũ khí của bảy tướng
src/data/sects.js          18 môn phái, sáu bí truyền, nút riêng, hợp kích
src/data/arts.js           108 chiêu: mỗi phái sáu chiêu (luật gốc, nội công, đòn đánh, phép), mốc học, màu hiệu ứng
src/data/drills.js         chiêu của từng loại lính
src/data/foes.js           quân địch và vũ khí của các chương sau
src/data/endings.js        bảy cái kết: ba của Phần 1, hai của Phần 2, hai của Phần 3
src/data/divine.js         mười thần thú, năm hình dạng theo thời đại (ba tướng Phần 2 lớn theo màn, xem `grow`); hình ở assets/divine.png và divine2.png do tools/divine.py vẽ, chín con dữ ở wild.png do tools/wild.py, rồng chở Accor (`ride`: bay, phun lửa) ở ride.png do tools/ride.py, rồng của Accor ở dragon.png do tools/dragon.py vẽ; cảnh ở states/VowState.js, DescendState.js, DivineState.js
src/data/relics.js         mười thần khí, năm dáng, sức cộng, chiêu; hình ở assets/relics.png do tools/relics.py vẽ, hoạt cảnh ở src/show/relic.js
src/data/fusions.js        hợp thể tướng với thần thú trong ba lượt, chiêu riêng; hình ở assets/era/f1..f5.png do tools/era/fusesheet.py vẽ, của ba tướng Phần 2 ở late_*.png do tools/era/late.py vẽ (gồm cả áo thăng bậc); cảnh ở states/FuseState.js
src/data/duels.js          thú khổng lồ của trùm (hình ở assets/era/foebeasts.png do tools/foebeasts.py vẽ); luật đấu ở core/Duel.js, cảnh ở states/DuelState.js
src/data/allies.js         trợ tướng: chín trùm thu nhận được, sức riêng, chuyện trò; trại dùng states/AllyState.js
src/data/forge.js          rèn vũ khí: bậc, linh, giá; itemOf() trong core/Unit.js trả về món đã rèn; màn hình ở states/ForgeState.js
src/data/town.js           kinh thành: sáu công trình ba tầng; tranh vẽ ở core/TownArt.js, màn hình ở states/TownState.js
src/data/bonds.js          tình đồng đội: 20 cặp, bậc thân, đòn đánh đôi, chuyện riêng; luật ở World (mateOf, warm), Combat (duoStrike); màn hình ở states/BondState.js
src/data/blessings.js      Tháp vô tận: phúc lành; tầng sinh ở data/maps/tower.js, luật ở core/Tower.js, màn hình ở states/TowerState.js
src/data/realm.js          Chinh Phạt Thiên Hạ: các nước, tên đất, giá, việc trong mùa; luật ở core/Realm.js, vẽ ở core/RealmArt.js, trận ở data/maps/realm.js, màn hình ở states/RealmState.js
src/data/pets.js           bảy con pet, ba bậc tiến hóa; hình ở assets/pets.png do tools/pets.py vẽ; trại dùng states/PetState.js
src/data/films.js          mười một đoạn phim kể chuyện, chiếu bằng states/FilmState.js: mở đầu, và sau màn 3, 5, 8, 15, 16, 19, 20, 22, 26, 29
src/data/eras.js           danh hiệu, trang bị, lớp và quân địch của bốn thời đại sau
src/data/maps/gates.js     bốn trận Cổng Thời Đại
src/core/Nature.js         bản đồ biết phản ứng: lửa lan, cầu sập, băng tan, điện truyền, thùng nổ, xô xuống nước
src/core/EraTiles.js       ô bản đồ của các thời đại sau
src/show/                  màn diễn chiêu: skills, acts, combos, fx; Stage.js chạy chúng trong BattleState
assets/era/                dáng chiến đấu theo thời đại: s là hình gốc, v là hình theo thế, u là lớp trang sức của người đã thăng bậc
tools/beasts.py            sói và trụ bắn
tools/era/                 mã vẽ các dáng, quân địch và biểu tượng thời đại
tests/rules.test.js        kiểm thử luật; story.test.js: thế, phái, truyện; plays0..3: máy tự chơi từng chương; bot.js là máy tự chơi
src/app.js                 cài lên điện thoại, chơi khi mất mạng, tự cập nhật, chép và nạp ván; tools/sw.js giữ tệp trong máy, tools/build.mjs dựng thư mục đưa lên web
android/                   vỏ app Android (WebView, trọn game nằm trong app); tools/apk.sh đóng gói và ký, .github/workflows/apk-test.yml cài thử lên máy giả lập
tools/icons.py             biểu tượng ứng dụng
tests/balance.js           đo độ khó khi chơi nối tiếp cả truyện: node tests/balance.js
```

Game vẽ từ `assets/atlas.png` để chỉ phải tải một ảnh. Sửa tay ảnh trong `assets/sliced/` thì chạy
`python3 tools/slice_assets.py --pack-only`; chạy không có cờ này sẽ cắt lại từ đầu và ghi đè.

## Nguồn hình

Bộ ảnh gốc (nhân vật thời đầu, chân dung, ô bản đồ, vật phẩm, cảnh nền) tạo bằng Gemini. Hình các thời sau, thú cưỡi và hiệu ứng vẽ bằng mã trong `tools/`. Phông chữ dựng từ Terminus (giấy phép OFL).
Cảnh `scene_chapel`, `scene_ship` đã sửa tay sau khi cắt; chạy `slice_assets.py` không có `--pack-only` sẽ ghi đè.

## Mở rộng

- **Tướng mới:** thêm một mục vào `src/data/units.js`, đặt vị trí trong `players` hoặc `enemies` của màn.
- **Lớp mới:** thêm vào `classes.js`, `sprite` là tên bộ hình trong manifest.
- **Vũ khí mới:** thêm một dòng vào `weapons.js`, `icon` là tên ảnh `icon_*`.
- **Màn mới:** viết bằng `chapter()` trong `maps/kit.js` (xem `maps/part5.js`), rồi thêm vào `maps/index.js`. Thứ tự trong đó là thứ tự chơi.
- **Viện binh, chiêu mộ, sương mù:** xem `reinforcements`, `events` và `theme` trong `maps/chapter2.js`.

`npm test` báo ngay nếu dữ liệu trỏ tới ảnh, lớp hay vật phẩm không tồn tại.

## Quy tắc đáng chú ý

- Truyện 40 chương, 9 phần; chương 21 tới 30 là Phần 2 (`maps/part6.js`, `part7.js`): năm thời đại trộn vào nhau, thêm Accor trẻ, Mai, Varkas trẻ, trận cuối đánh khổng lồ `titan6`. Chương 31 tới 40 là Phần 3 (`maps/part8.js`, `part9.js`): bầy thú hóa dại, chín thần thú tổ, trận cuối đánh `titan7`; hình địch mượn từ thần thú và thú của trùm, khai ở `BEAST_LOOKS`, `PACK_LOOKS` trong Assets.js. Xong chương 20, 30 thì chọn kết rồi đi tiếp luôn. Đầu các chương 6, 10, 13, 17 là thời đại mới: cả đội đổi hình, lò rèn tự đổi vũ khí (`reforge`), chiếu bằng `EraState`.
- Cưỡi thần thú: mỗi con khai ở `ride` trong `data/divine.js` (kiểu đi `move` ở cuối `data/terrain.js`, chiêu, sức cộng); hình ở assets/ride.png (rồng, `tools/ride.py`) và mounts.png (chín con kia, `tools/mounts.py`), chỗ ngồi ở `SEATS` trong Assets.js, hoạt cảnh `RIDE_...` trong `show/acts.js`.
- Thần khí: mỗi tướng một nhiệm vụ riêng (`data/maps/trials.js`, vào và về trại ở `core/Trial.js`, màn hình `RelicState.js`). Mở khi thần thú đã quy phục, đi ba người, thua không mất gì. Chiêu thần khí nghỉ `RELIC_REST` lượt. Hai kiểu thắng thêm: `hold`, `gather`.
- Sức địch từng chương nằm ở `FORCE` trong `maps/kit.js`, chỉnh theo máy tự chơi; địch còn tự nhích theo cấp trung bình của đội.
- `choice` sau trận ghi vào `state.story`; `when` của người chơi và `endingsOf` đọc từ đó. Tha cả ba người thì mở kết ẩn; kết GIỮ ẤN mở vòng lặp 2.
- Thăng bậc: mỗi thời đại 2 đến 5 dùng Thuyết Ấn được một lần (`RISE_LEVEL`, `RISE_GAIN`, `RISE_TITLES` trong `data/eras.js`), ghi vào `u.rise`. Nút THĂNG BẬC ở trại lấy ấn có sẵn hoặc mua luôn (`World.rise`). Sang thời mới, người tụt cấp được kéo lên (`catchUp`).
- Đổi vũ khí là đổi hình: `Assets.unitSet` tìm hình theo thế (`ERA_FORMS`), rồi hình đã thăng bậc (`_up`), cuối cùng mới tới hình gốc. Vẽ thêm thế thì sửa `tools/era/forms.py` rồi chạy `forms.py variants` và `forms.py crests`.
- Chân dung theo thời đại do `faceOf` chọn, vẽ bằng `tools/era/faces.py`.
- Môn phái: `u.sect` là phái chính, `u.sect2` là phái phụ (từ chương 6). `u.lore` đếm nhiệm vụ, `TASK_STEPS` là mốc lên bậc, `UNLOCK` trong `data/arts.js` là mốc học chiêu. Tung chiêu và thắng màn cũng được tính.
- Ba loại chiêu: `pass` cộng qua `perk()` trong Unit.js; `hit` là đòn đưa vào `resolveBattle` thay cho tuyệt chiêu; `field` chạy trong `World.castArt`. Tăng giảm sức tạm thời nằm ở `u.boon`, hết hạn đầu lượt ta.
- Lính thường có một chiêu mỗi trận (`data/drills.js`, từ lượt 2): `hit` là đòn đánh, có thể trượt và không hạ gục người đầy máu; `guard` là che khiên cho cả nhóm. `World.drill` quyết định lúc dùng.
- Luật thời đại: `towns` (thuế), `barrage` (pháo ngắm trước), `console` (bàn phím mở cửa, đổi phe trụ súng), cổng dịch chuyển, `rules.gravity`.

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
