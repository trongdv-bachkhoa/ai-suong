// Thú khổng lồ của trùm và luật đấu tay đôi với thần thú phe ta. Trùm cuồng nộ thì thả thú ra thách đấu, mỗi màn một lần.
// row: hàng trong assets/era/foebeasts.png (tools/foebeasts.py). borrow: mượn hình thần thú [mã, dáng, màu nhuộm] khi truyện cần đúng con đó.
// likes: miếng nó hay ra nhất. pal: bảng màu hiệu ứng (Fx.js). cry: câu trùm thét lúc thả thú, tối đa 2 dòng 34 chữ.
const foe = (name, col, pal, likes, sfx, cry, look) => ({ name, col, pal, likes, sfx, cry, ...look });
const row = n => ({ row: n }), borrow = (id, form, tone) => ({ borrow: [id, form, tone] });

export const FOE_BEASTS = {
  garm: foe('CHÓ NGỤC BA ĐẦU', '#ff8a4a', 'fire', 'pounce', 'roar', 'Ba cái miệng đều đang đói!', row(0)),
  morva: foe('DƠI HUYẾT NGUYỆT', '#ff6a80', 'blood', 'pounce', 'void', 'Bay đi, uống cạn chúng!', row(1)),
  varkas: foe('CỐT LONG', '#7af0b0', 'heal', 'blast', 'roar', 'Dậy nào, bạn cũ. Còn một trận nữa.', row(2)),
  hanphong: foe('SÓI BĂNG BA ĐẦU', '#b0e4ff', 'ice', 'pounce', 'roar', 'Cổng này nó canh trước cả ta!', row(3)),
  chancellor: foe('NHỆN GIỮ SỔ', '#e8c060', 'dark', 'guard', 'void', 'Nó giăng tơ quanh mọi bí mật.', row(4)),
  sandking: foe('BỌ CẠP SA MẠC', '#ffc060', 'dust', 'guard', 'heavy', 'Sa mạc cũng có nanh vuốt!', row(5)),
  snowqueen: foe('BĂNG LONG', '#c0ecff', 'ice', 'blast', 'roar', 'Rồng của ta chưa từng cúi đầu.', row(6)),
  admiral: foe('BẠCH TUỘC BIỂN ĐỎ', '#ff9a70', 'fire', 'guard', 'void', 'Biển đỏ, dâng lên cho ta!', row(7)),
  lucasfoe: foe('KỲ LÂN HẮC HÓA', '#a0a8ff', 'thunder', 'pounce', 'chime', 'Nó cũng không muốn đánh cậu đâu.', borrow('lucas', 1, 'light#8078b0')),
  major: foe('CHÓ SĂN THÉP', '#ffa050', 'fire', 'pounce', 'roar', 'Thả chó! Thả hết ra!', row(8)),
  ironking: foe('BỌ CẠP XÍCH', '#ffb050', 'fire', 'guard', 'heavy', 'ĐƠN VỊ HỖ TRỢ: KÍCH HOẠT.', row(9)),
  warlord: foe('RỒNG GIẢ', '#ffc860', 'fire', 'blast', 'roar', 'Vua thật phải có rồng. Ta cũng có!', row(10)),
  overseer: foe('DƠI DÒ TÌM', '#70f8f0', 'thunder', 'blast', 'crackle', 'QUÉT KHU VỰC. TIÊU DIỆT.', row(11)),
  foreman: foe('BẠCH TUỘC CÁP', '#70f8f0', 'thunder', 'guard', 'crackle', 'DÂY CHUYỀN KHÔNG ĐƯỢC DỪNG.', row(12)),
  librarian: foe('NHỆN DỮ LIỆU', '#ff70d0', 'dark', 'guard', 'void', 'Mọi sợi tơ đều là một ký ức bị xóa.', row(13)),
  mom: foe('BẠCH XÀ LẠC LỐI', '#90f0ff', 'thunder', 'blast', 'void', 'Nó chờ cậu cả ngàn năm rồi đấy.', borrow('silke', 3, 'light#a0c8ff')),
  legate: foe('RỒNG HẠM ĐỘI', '#ffb0a0', 'blood', 'blast', 'roar', 'Nuốt lấy ánh sáng của chúng!', row(14)),
  moonlord: foe('CỐT LONG MẶT TRĂNG', '#b0e0ff', 'ice', 'blast', 'roar', 'Nó gãy cánh cùng ngày với ta.', row(15)),
  mothership: foe('BẠCH TUỘC TINH VÂN', '#a0ffd8', 'heal', 'guard', 'void', 'TÌM THẤY: KẺ CẢN ĐƯỜNG.', row(16)),
  oldking: foe('RỒNG NGÀN NĂM', '#c0a0ff', 'dark', 'blast', 'roar', 'Ngươi nhận ra nó chứ, Accor?', borrow('accor', 4, 'light#a070b0')),
  collector: foe('BỌ CẠP ĐỒNG HỒ', '#ffc850', 'gold', 'guard', 'crackle', 'Nó đốt vào phút nào thì phút đó dừng.', row(9)),
  peddler: foe('CHÓ GIỮ KHO', '#ff8a4a', 'fire', 'pounce', 'roar', 'Cắn đứa nào không trả tiền!', row(0)),
  conductor: foe('SÓI ĐƯỜNG RAY', '#b0e4ff', 'ice', 'pounce', 'roar', 'Nó chạy trước đầu tàu cả đời.', row(3)),
  neonking: foe('RỒNG NEON CŨ', '#70f8f0', 'thunder', 'blast', 'crackle', 'Nó cũng đã ngồi xuống cùng ta.', borrow('accor', 3, 'light#ff90e0')),
  lastboren: foe('VOI KHÓC', '#c0b0ff', 'dust', 'guard', 'heavy', 'Nó giúp ta khiêng họ về.', borrow('boren', 4, 'light#8070b8')),
  blankpage: foe('NHỆN GIẤY', '#fff0d0', 'holy', 'guard', 'void', 'Nó ăn chữ. Từng chữ một.', row(13)),
  varkasyoung: foe('RỒNG CÒN SỐNG', '#a0e0ff', 'dark', 'blast', 'roar', 'Bạn ta. Nó còn chưa biết chết.', row(6)),
  moondragon: foe('BÓNG TRĂNG', '#c0d8ff', 'ice', 'blast', 'roar', 'GIẾNG SÂU LẮM.', row(15)),
  shuttle: foe('NHỆN KHUNG CỬI', '#ff9ad0', 'blood', 'guard', 'void', 'THÊM TƠ. THÊM TƠ.', row(4)),
  // Phần 3
  wildtiger: foe('BÓNG CỦA HỔ', '#ffb0a0', 'blood', 'pounce', 'roar', 'CON NÀO CŨNG PHẢI VỀ!', borrow('rina', 4, 'light#a080a0')),
  wildelephant: foe('BÓNG CỦA VOI', '#ffc080', 'dust', 'guard', 'heavy', 'DẪM. DẪM. DẪM!', borrow('boren', 4, 'light#a080a0')),
  wildeagle: foe('BÓNG CỦA BÀNG', '#c0ffe0', 'wind', 'pounce', 'slice', 'Mắt ta không nhắm nữa!', borrow('dean', 4, 'light#a080a0')),
  wildserpent: foe('BÓNG CỦA RẮN', '#d0a0ff', 'dark', 'blast', 'void', 'CHÍN CÁI ĐẦU, MỘT NỖI SỢ!', borrow('silke', 4, 'light#a080a0')),
  huntlord: foe('CHÓ SĂN GIÀ', '#ffc060', 'gold', 'pounce', 'roar', 'Nó là con duy nhất ta không nhốt.', row(8)),
  wildqilin: foe('BÓNG CỦA LÂN', '#a0c0ff', 'thunder', 'pounce', 'chime', 'Chạy đi. Ai cũng chạy mà.', borrow('lucas', 4, 'light#a080a0')),
  wildphoenix: foe('BÓNG CỦA PHỤNG', '#ffb060', 'fire', 'blast', 'rise', 'Cháy cùng ta đi!', borrow('mai', 4, 'light#a080a0')),
  wildturtle: foe('BÓNG CỦA RÙA', '#b0d0ff', 'ice', 'guard', 'heavy', 'CHẬM... MÀ... ĐAU...', borrow('mistking', 4, 'light#a080a0')),
  wilddragon: foe('BÓNG CỦA RỒNG', '#c0a0ff', 'dark', 'blast', 'roar', 'CON ĐẦU TIÊN, CON KIÊU HÃNH NHẤT!', borrow('accor', 3, 'light#a080a0')),
  // Cổng Thời Đại
  mother: foe('NHỆN MẪU THỂ', '#ff70d0', 'dark', 'guard', 'void', 'CON CỦA TA. HỌC NHANH LẮM.', row(13)),
  faceless: foe('RỒNG QUÊN TÊN', '#c0a0ff', 'dark', 'blast', 'roar', 'Nó cũng từng có tên.', borrow('accor', 4, 'light#a070b0')),
};
/** Sở trường của thần thú phe ta: miếng đó mạnh thêm GIFT lần. */
export const GIFTS = { accor: 'blast', dean: 'pounce', silke: 'blast', lucas: 'pounce', rina: 'pounce', boren: 'guard', sisa: 'guard', young: 'guard', mai: 'blast', mistking: 'guard' };
export const PALS = { accor: 'thunder', dean: 'wind', silke: 'dark', lucas: 'holy', rina: 'blood', boren: 'dust', sisa: 'gold', young: 'ice', mai: 'fire', mistking: 'dark' };
export const GIFT = 1.25;
/** VỒ chặn được GẦM, GẦM xuyên THỦ, THỦ đỡ rồi phản VỒ. */
export const DUEL_MOVES = { pounce: { name: 'VỒ', beats: 'blast', hint: 'Thắng GẦM' }, guard: { name: 'THỦ', beats: 'pounce', hint: 'Thắng VỒ' }, blast: { name: 'GẦM', beats: 'guard', hint: 'Thắng THỦ' }, ult: { name: 'TUYỆT KỸ', hint: 'Không đỡ được' } };
/** Điệu bộ của thú địch trước khi ra miếng. Đa số là thật, thỉnh thoảng nó lừa. */
export const TELLS = { pounce: 'Nó hạ thấp người, sắp lao tới...', guard: 'Nó co mình lại, gầm gừ...', blast: 'Cổ họng nó sáng rực lên...', ult: 'NÓ GOM HẾT SỨC! THỦ MAU!' };
