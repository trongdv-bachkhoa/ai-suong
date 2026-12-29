// Trợ tướng: trùm bại trận được thu nhận. Mỗi trận mang theo được một người, đánh xong thì nghỉ một màn.
// from: hỏi thu nhận sau khi thắng màn này (Mạc Sầu theo lựa chọn sẵn có của màn 5). ask: lời dẫn, tối đa 5 dòng 27 chữ (người có chân dung) hoặc 5 dòng 36 chữ.
// yes, no: thoại sau khi chọn. gold: vàng nhận được nếu để người đó đi. p: sức riêng (tên khóa như nội công). talks: chuyện trò ở trại sau trận thứ nhất và thứ hai cùng đội.
const ally = (from, title, p, note, ask, yes, no, gold, talks) => ({ from, title, p, note, ask, yes, no, gold, talks });

export const ALLIES = {
  hanphong: ally('chapter4', 'TƯỚNG GIỮ CỔNG', { wall: 4 }, 'Giáp nặng, đứng chắn đường rất chắc.',
    'Hàn Phong quỳ giữa cổng thành, đặt cây thương xuống đất và chờ bản án.',
    [['accor', 'Ngươi giữ cổng rất giỏi. Từ nay giữ cho đúng người.'], ['hanphong', 'Thần xin thề với Thuyết Ấn. Gọi lúc nào, thần có mặt lúc đó.']],
    [['accor', 'Về nhà đi. Đừng cầm thương nữa.'], ['hanphong', 'Tạ ơn bệ hạ. Xin nhận lấy quỹ quân của thần.']], 1200, [
      [['boren', 'Này, hai ta đứng cạnh nhau là hết chỗ cho người khác đi.'], ['hanphong', 'Cổng thì phải thế.'], ['boren', 'Ta thích ông này!']],
      [['hanphong', 'Bệ hạ, đêm ấy thần đã nhận ra giọng ngài. Thần vẫn cho bắn.'], ['accor', 'Ta biết. Mũi tên đầu bay cao quá đầu ta cả thước.'], ['hanphong', '... Thần tưởng không ai để ý.']]]),
  chancellor: ally('chapter5', 'NGƯỜI THẦY CŨ', { hit: 15, dmg: 2 }, 'Phép bóng tối tầm xa, ít khi trượt.', '', [], [], 0, [
      [['silke', 'Thầy vẫn cầm sách ngược kìa.'], ['chancellor', 'Ta đang thử xem con còn để ý không.'], ['silke', 'Ngày xưa thầy cũng nói y câu đó!']],
      [['chancellor', 'Trong nhật ký, Varkas viết tên con ba mươi lần, Accor.'], ['accor', 'Thầy đọc hết rồi sao?'], ['chancellor', 'Chưa. Ta để dành trang cuối. Đọc xong thì ta hết việc mất.']]]),
  sandking: ally('chapter6', 'VUA CÁT', { dmg: 3, crit: 5 }, 'Rìu lớn, đánh rất đau.',
    'Sa Vương ngồi bệt trên bậc thành cát, đổ cát ra khỏi giày rồi cười.',
    [['accor', 'Ngươi hỏi sau biển là gì. Đi cùng thì biết.'], ['sandking', 'Ha! Ta chưa thấy biển bao giờ. Được, ta đi xem.']],
    [['accor', 'Sa mạc vẫn là của dân ngươi.'], ['sandking', 'Vậy cầm lấy ít vàng, hoàng đế. Cát thì ta giữ.']], 2000, [
      [['sandking', 'Biển mặn quá! Ai đổ muối vào vậy?'], ['dean', 'Ông uống thử thật à?'], ['sandking', 'Ba ngụm. Để chắc chắn.']],
      [['sandking', 'Mười đời vua nằm dưới cát của ta. Không ai được chọn chỗ nằm.'], ['rina', 'Ông muốn nằm ở đâu?'], ['sandking', 'Chỗ nào có người ngồi cạnh uống rượu.']]]),
  snowqueen: ally('chapter7', 'NỮ HOÀNG TUYẾT', { dodge: 12, dmg: 1 }, 'Cưỡi rồng băng, bay qua mọi địa hình.',
    'Tuyết Hậu gỡ mũ giáp. Dưới chân núi, dân bà đang nhìn lên và không ai khóc.',
    [['accor', 'Ta cần một người dám gọi ta bằng cái tên khác, ngay trước mặt ta.'], ['snowqueen', 'Vậy thì ta đi. Để nhắc ông mỗi ngày.']],
    [['accor', 'Ở lại với dân của bà.'], ['snowqueen', 'Đó là câu tử tế đầu tiên của ông trên núi này.']], 2200, [
      [['sisa', 'Bà cho rồng ăn gì vậy ạ?'], ['snowqueen', 'Tuyết. Và những vị vua hỏi nhiều.'], ['accor', 'Ta chưa hỏi gì hết.']],
      [['snowqueen', 'Dân ta đã thôi gọi ông bằng cái tên kia.'], ['accor', 'Giờ họ gọi ta là gì?'], ['snowqueen', 'Người đang cố. Nghe cũng được đấy.']]]),
  admiral: ally('chapter8', 'THUYỀN TRƯỞNG BIỂN ĐỎ', { dmg: 2, wall: 2 }, 'Lính biển lì đòn, đánh gần mạnh.',
    'Lucas đã thả một chiếc thuyền. Đô Đốc bám mạn thuyền, ho ra nước biển.',
    [['lucas', 'Kéo ông ấy lên! Tớ chịu trách nhiệm!'], ['admiral', 'Vớt kẻ thù... Các ngươi điên thật rồi. Cho ta theo với.']],
    [['accor', 'Cho họ thuyền và nước ngọt. Để họ về.'], ['admiral', 'Trong khoang còn hòm vàng. Coi như tiền thuyền.']], 2600, [
      [['admiral', 'Trên bờ sao cứ đứng yên thế này, ta chóng mặt quá.'], ['dean', 'Ông ngồi lên con lạc đà kia đi, nó lắc giống sóng lắm.'], ['admiral', '... Đỡ thật.']],
      [['admiral', 'Hàng trăm người của ta gọi tên mẹ giữa biển. Ta nghe mỗi đêm.'], ['accor', 'Ta cũng nghe.'], ['admiral', 'Vậy thì đừng ai trong hai ta được quên.']]]),
  major: ally('chapter10', 'THIẾU TÁ GAI', { dmg: 2, hit: 10 }, 'Lính cựu, đánh được cả gần lẫn xa.',
    'Thiếu Tá Gai ném súng xuống. Trong túi áo hắn là một cuốn sách sử nhàu nát.',
    [['accor', 'Sách của ngươi viết sai về ta. Muốn tự xem không?'], ['major', 'Nếu ông đúng là bạo chúa, ta sẽ là người bắn đầu tiên.'], ['accor', 'Công bằng.']],
    [['accor', 'Giữ lấy cuốn sách. Gạch chỗ nào sai thì gạch.'], ['major', 'Kho tiếp tế ở góc phố. Mã khóa là 1234.']], 3000, [
      [['major', 'Sách viết ngài ăn thịt trẻ con.'], ['boren', 'Hắn còn không ăn nổi cơm Lucas nấu!'], ['major', '... Ta sẽ ghi chú vào lề.']],
      [['major', 'Ta gạch gần hết cuốn sách rồi.'], ['accor', 'Còn lại gì?'], ['major', 'Đoạn ngài không quay thuyền lại vớt người. Đoạn đó đúng.'], ['accor', 'Phải. Đừng gạch.']]]),
  warlord: ally('chapter12', 'VUA GIẢ', { crit: 10, dmg: 2 }, 'Kiếm nhanh, hay ra đòn chí mạng.',
    'Quân phiệt Rục ngồi cạnh vương miện rơi. Không có nó, hắn chỉ là một gã trai trẻ.',
    [['accor', 'Vương miện nặng lắm, đúng không?'], ['warlord', 'Ừ... Tôi đau cổ ba năm nay rồi.'], ['accor', 'Bỏ nó lại. Cầm kiếm theo.']],
    [['accor', 'Về đi. Sống một đời không ai viết sách về.'], ['warlord', 'Nghe... nhẹ người thật.']], 3400, [
      [['warlord', 'Làm vua thật thì sáng dậy làm gì trước?'], ['accor', 'Đi tìm đôi giày. Lần nào cũng mất một chiếc.'], ['warlord', 'Sách không viết đoạn này!']],
      [['rina', 'Kiếm của cậu học từ sách à?'], ['warlord', 'Từ tranh minh họa.'], ['rina', 'Thảo nào chỗ nào cũng đẹp mà hở sườn. Lại đây.']]]),
  overseer: ally('chapter13', 'CỖ MÁY HỎNG', { wall: 3, hit: 10 }, 'Máy to xác, bắn tia từ xa.',
    'Giám Thị nằm nghiêng, đèn mắt chớp tắt. Loa của nó cứ lặp lại: "MẸ ƠI". Boren đã cầm sẵn cờ lê.',
    [['boren', 'Xong! Ta gắn ngược một bánh răng, chắc không sao.'], ['overseer', 'XIN CHÀO. TÔI KHÔNG CÒN MUỐN GIÁM SÁT AI.']],
    [['accor', 'Tắt nguồn cho nó ngủ.'], ['boren', 'Lõi năng lượng này bán được khối tiền đấy.']], 3800, [
      [['overseer', 'BÁO CÁO: PHÁT HIỆN BẢY CÔNG DÂN KHÔNG ĐĂNG KÝ.'], ['sisa', 'Là bọn mình đó.'], ['overseer', 'ĐÃ ĐĂNG KÝ. MỤC: BẠN.']],
      [['overseer', 'CÂU HỎI: MẸ CÓ GIẬN TÔI KHÔNG?'], ['accor', 'Mẹ của ngươi chưa giận ai bao giờ. Ta quen cô ấy.'], ['overseer', 'ĐÃ LƯU. SẼ PHÁT LẠI KHI TRỜI TỐI.']]]),
  librarian: ally('chapter15', 'NGƯỜI GIỮ SÁCH CẤM', { dodge: 8, crit: 8 }, 'Kiếm bóng tối nhanh, khó đánh trúng.',
    'Thủ Thư gấp cuốn nhật ký lại. Nó đã giữ cuốn sách này chín trăm năm mà chưa có ai mượn.',
    [['accor', 'Ta mượn. Và mượn cả người giữ nó.'], ['librarian', 'Hạn trả... để trống. Lần đầu tiên ta được để trống.']],
    [['accor', 'Ở lại giữ sách. Sẽ có người tới đọc.'], ['librarian', 'Ta sẽ mở cửa vào mỗi buổi sáng.']], 4200, [
      [['librarian', 'Dean mượn cung của ông nội cậu năm 12 tuổi. Chưa trả.'], ['dean', 'Sao cái đó cũng ghi?!'], ['librarian', 'Quá hạn một ngàn năm. Tiền phạt khá lớn.']],
      [['librarian', 'Có một chương không ai viết. Nó tên là Ngày Mai.'], ['accor', 'Để trống à?'], ['librarian', 'Ta chừa giấy rồi. Các người viết đi.']]]),
};
export const ALLY_IDS = Object.keys(ALLIES);
export const BOND_MAX = 2, ALLY_POWER = 1.8, ALLY_GROW = 0.2;   // tuyệt chiêu của trợ tướng; mỗi bậc thân thiết mạnh thêm
/** Sức riêng của trợ tướng, thêm 1 (hoặc 20%) mỗi bậc thân thiết. */
export const allyEdge = (id, bond) => Object.fromEntries(Object.entries(ALLIES[id].p).map(([k, n]) => [k, Math.round(n * (1 + 0.25 * bond))]));
