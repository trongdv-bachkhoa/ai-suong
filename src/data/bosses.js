// Trùm: khi còn nửa máu thì cuồng nộ (một lần), đổi hình dạng, mạnh lên và có tuyệt chiêu.
// form: tên bộ hình trong manifest (tools/ascend.py). gain: chỉ số cộng thêm. máu hồi khi biến hình: FURY_HEAL
// glow: bảng màu hiệu ứng (Fx.js). skill: như trong skills.js, thêm drain: % sát thương hồi lại cho trùm

const boss = (form, title, glow, gain, skill, line) => ({ form, title, glow, gain, skill, line });
const skill = (name, style, power, hits, extra = {}) => ({ name, style, power, hits, ...extra });

export const BOSSES = {
  garm: boss('garm_fury', 'HỎA NGỤC TƯỚNG', 'fire', { atk: 1, skl: 1 },
    skill('ĐỊA NGỤC PHỦ', 'smash', 1.4, 4), 'Thành này là mồ chôn các ngươi!'),
  morva: boss('morva_fury', 'HUYẾT NGUYỆT CHÚA TỂ', 'blood', { atk: 1, spd: 1 },
    skill('HUYẾT NGUYỆT', 'spell', 1.4, 6, { drain: 50 }), 'Máu các ngươi sẽ nhuộm đỏ trăng!'),
  varkas: boss('varkas_fury', 'TỬ VƯƠNG BẤT DIỆT', 'heal', { atk: 1, skl: 1, res: 1 },
    skill('DIỆT THẾ', 'spell', 1.5, 8), 'Cái chết chỉ là khởi đầu. Quỳ xuống!'),
  // Trùm của Cổng Thời Đại. form 'era...' là giữ hình thời đại, chỉ nhuộm đỏ
  admiral: boss('garm_fury', 'HỎA TƯỚNG BIỂN ĐỎ', 'fire', { atk: 1, skl: 1 },
    skill('BÃO LỬA CẢNG', 'smash', 1.4, 5), 'Đốt hết! Không để lại một cánh buồm!'),
  ironking: boss('era3_foe', 'PHÁO ĐÀI DI ĐỘNG', 'fire', { atk: 1, skl: 1 },
    skill('TỔNG PHÁO KÍCH', 'spell', 1.4, 7), 'QUÁ NHIỆT. CHUYỂN SANG HỦY DIỆT.'),
  mother: boss('era4_foe', 'MẪU THỂ THỨC TỈNH', 'blood', { atk: 1, spd: 1 },
    skill('XÓA DỮ LIỆU', 'spell', 1.4, 8), 'CÁC NGƯƠI LÀ LỖI CẦN XÓA.'),
  faceless: boss('era5_foe', 'VUA KHÔNG MẶT', 'blood', { atk: 1, skl: 1, spd: 1 },
    skill('LÃNG QUÊN', 'flurry', 1.5, 9), 'Rồi ngươi cũng sẽ quên tên mình.'),

  // Truyện từ màn 4. look, tone: đổi hình khi cuồng nộ
  hanphong: boss('garm_fury', 'BĂNG THIẾT TƯỚNG', 'fire', { atk: 1, spd: 1 },
    skill('HÀN BĂNG PHÁ', 'smash', 1.4, 4), 'Ta giữ cổng cho lệnh, không cho ai!'),
  chancellor: boss('varkas_fury', 'KẺ GIỮ BÍ MẬT', 'blood', { atk: 1, skl: 1 },
    skill('LỜI NÓI THẬT', 'spell', 1.4, 7), 'Các ngươi không muốn nghe đâu.'),
  sandking: boss('garm_fury', 'BÃO CÁT ĐẾ', 'fire', { atk: 1, spd: 1 },
    skill('VÙI TRONG CÁT', 'smash', 1.4, 5), 'Cát này đã nuốt mười đời vua!'),
  snowqueen: boss('dragon', 'BĂNG LONG HẬU', 'heal', { atk: 1, spd: 1, res: 1 },
    skill('TUYẾT LỞ', 'charge', 1.4, 5), 'Rồng của ta chưa từng cúi đầu.'),
  lucasfoe: boss('era2_lucas', 'KỴ SĨ LỜI THỀ', 'fire', { atk: 1, spd: 1 },
    skill('XUNG PHONG CUỐI', 'charge', 1.4, 5), 'Tớ thề bảo vệ cậu. Kể cả khỏi cậu.'),
  major: boss('era3_boren', 'GAI THÉP', 'fire', { atk: 1, skl: 1 },
    skill('XẢ HẾT ĐẠN', 'flurry', 1.4, 9), 'Bạo chúa thì phải ở trong sách!'),
  warlord: boss('era3_accor', 'VUA GIẢ', 'blood', { atk: 1, spd: 1 },
    skill('MỆNH LỆNH CUỐI', 'flurry', 1.4, 7), 'Vương miện này chọn ta!'),
  overseer: boss('era4_foe', 'GIÁM SÁT TOÀN DIỆN', 'fire', { atk: 1, skl: 1 },
    skill('LƯỚI ĐIỆN PHỐ', 'spell', 1.4, 6), 'PHÁT HIỆN CÔNG DÂN KHÔNG ĐĂNG KÝ.'),
  foreman: boss('era4_foe', 'LÒ LUYỆN SỐNG', 'fire', { atk: 1, spd: 1 },
    skill('HÀM NGHIỀN THÉP', 'smash', 1.4, 6), 'SẢN LƯỢNG LÀ TRÊN HẾT.'),
  librarian: boss('era4_rina', 'TRANG SÁCH CẤM', 'blood', { atk: 1, spd: 1 },
    skill('XÓA KÝ ỨC', 'flurry', 1.4, 8), 'Chương này đã bị gỡ khỏi lịch sử.'),
  mom: { ...boss('era4_foe', 'SILKE', 'heal', { atk: 1, res: 1 },
    skill('LÔI VŨ CÔ ĐƠN', 'spell', 1.4, 8), 'Tớ canh bầu trời thay mọi người mà.'), look: 'silke', tone: 'light#a0f0ff' },
  legate: boss('era5_foe', 'HẠM ĐỘI NHẬP THỂ', 'fire', { atk: 1, skl: 1 },
    skill('MƯA THIÊN THẠCH', 'spell', 1.4, 7), 'Chúng ta chỉ đi theo ánh sáng cũ.'),
  moonlord: boss('era5_lucas', 'KÝ ỨC GÃY', 'heal', { atk: 1, spd: 1 },
    skill('LAO TỪ QUỸ ĐẠO', 'charge', 1.4, 6), 'Ngài ấy đã để ta lại đây.'),
  mothership: boss('era5_foe', 'HẠM TÂM VỠ', 'heal', { atk: 1, skl: 1 },
    skill('NUỐT ÁNH SÁNG', 'spell', 1.4, 9), 'TÌM THẤY: THUYẾT ẤN. TÌM THẤY: NHÀ.'),
  oldking: { ...boss('era5_foe', 'ACCOR NGÀN NĂM', 'blood', { atk: 1, skl: 1, spd: 1 },
    skill('NGÀN NĂM MỘT NÉT', 'flurry', 1.5, 9), 'Ta thắng hết. Và không còn ai cả.'), look: 'accor', tone: 'light#a890d8' },
  // Phần 2
  collector: { ...boss('era4_foe', 'ĐỒNG HỒ KHÔNG KIM', 'gold', { atk: 1, spd: 1 },
    skill('DỪNG GIỜ', 'spell', 1.4, 7), 'GIỜ NÀY LÀ GIỜ CUỐI. MÃI MÃI.') },
  peddler: { ...boss('garm_fury', 'CHỦ NỢ THỜI GIAN', 'fire', { atk: 1, skl: 1 },
    skill('ĐÒI NỢ', 'smash', 1.4, 5), 'Nợ một ngày, trả một đời!') },
  conductor: { ...boss('era3_boren', 'TÀU KHÔNG GA', 'ice', { atk: 1, spd: 1 },
    skill('CÒI TÀU ĐÊM', 'charge', 1.4, 6), 'Mời quý khách lên tàu. Tất cả!') },
  neonking: { ...boss('era4_accor', 'VUA VÒNG BỐN TRĂM', 'thunder', { atk: 1, spd: 1 },
    skill('BỐN TRĂM NHÁT', 'flurry', 1.4, 9), 'Ta đã thắng trận này bốn trăm lần!'), tone: 'light#ff80e0' },
  lastboren: { ...boss('era5_boren', 'NGƯỜI KHIÊNG BẠN', 'blood', { atk: 1, skl: 1 },
    skill('SÁU CHUYẾN VỀ', 'smash', 1.4, 6), 'Không ai lấy họ khỏi ta nữa!') },
  blankpage: { ...boss('era4_rina', 'CHƯƠNG CHƯA VIẾT', 'holy', { atk: 1, spd: 1 },
    skill('TẨY TRẮNG', 'flurry', 1.4, 8), 'Sạch. Phải thật sạch.'), tone: 'light#fff0ff' },
  varkasyoung: { ...boss('varkas_fury', 'VUA MẤT NGỦ', 'dark', { atk: 1, res: 1 },
    skill('THÊM MỘT NGÀY', 'spell', 1.4, 8), 'Dân ta phải có ngày mai!') },
  moondragon: { ...boss('era5_foe', 'RỒNG NUỐT NGÀY', 'ice', { atk: 1, res: 1 },
    skill('NUỐT BUỔI SÁNG', 'spell', 1.4, 8), 'TA ĐÓI NHỮNG BUỔI SÁNG!') },
  shuttle: { ...boss('era5_foe', 'THOI ĐIÊN', 'blood', { atk: 1, spd: 1 },
    skill('NGÀN MŨI KIM', 'flurry', 1.4, 9), 'ĐAN. ĐAN. ĐAN. ĐAN!') },
  // Phần 3: thần thú tổ
  wildtiger: { ...boss('beast_rina', 'BẠCH HỔ MẤT TRÍ', 'blood', { atk: 1, skl: 1 },
    skill('HỔ TỔ VỒ MỒI', 'smash', 1.4, 5), 'VỀ! TẤT CẢ PHẢI VỀ!') },
  wildelephant: { ...boss('beast_boren', 'VOI KHÔNG DỪNG BƯỚC', 'dust', { atk: 1, skl: 1 },
    skill('VẠN VOI DẪM NÁT', 'smash', 1.4, 5), 'ĐƯỜNG NÀY LÀ CỦA BẦY!') },
  wildeagle: { ...boss('beast_dean', 'CÁNH CHE MẶT TRỜI', 'wind', { atk: 1, skl: 1 },
    skill('MƯA KIẾM LÔNG VŨ', 'flurry', 1.4, 8), 'GIÓ, CUỐN CHÚNG ĐI!') },
  wildserpent: { ...boss('beast_silke', 'RẮN CHÍN ĐẦU', 'heal', { atk: 1, skl: 1 },
    skill('CHÍN MIỆNG NỌC', 'spell', 1.4, 8), 'ĐỪNG BẮT TA NHỚ!') },
  wildqilin: { ...boss('beast_lucas', 'KỲ LÂN THÔI ĐỢI', 'thunder', { atk: 1, skl: 1 },
    skill('LÔI VÂN KIẾP', 'charge', 1.4, 8), 'Để ta xem các ngươi chạy bao xa!') },
  wildphoenix: { ...boss('beast_mai', 'CHÍN TRĂM LẦN CHÁY', 'fire', { atk: 1, skl: 1 },
    skill('TRO TÀN TÁI SINH', 'spell', 1.4, 8), 'Cháy hết đi. Rồi quên hết đi!') },
  wildturtle: { ...boss('beast_mistking', 'NÚI BIẾT NỔI GIẬN', 'ice', { atk: 1, skl: 1 },
    skill('BƯỚC TRĂM NĂM', 'smash', 1.4, 5), 'TA... GIẬN... RỒI... ĐẤY...') },
  wilddragon: { ...boss('beast_accor', 'CON RỒNG ĐẦU TIÊN', 'dark', { atk: 1, skl: 1 },
    skill('THIÊN HÀ SỤP ĐỔ', 'spell', 1.4, 8), 'GÕ CỬA ĐI! TRƯỚC KHI TA ĐỔI Ý!') },
  huntlord: { ...boss('era3_dean', 'BỐN MƯƠI ĐỜI CANH GIỮ', 'gold', { atk: 1, skl: 1 },
    skill('LƯỚI TRỜI', 'rain', 1.4, 7), 'Không ai được lên núi! Không ai!'), tone: 'light#ffb060' },
};
export const FURY_AT = 0.5;
export const FURY_HEAL = { normal: 30, hard: 60 };   // máu tối thiểu sau khi biến hình, % tối đa

// Mức Khó: cộng vào mọi quân địch
export const HARD = { levels: 1, bonus: { hp: 2, skl: 2 } };
