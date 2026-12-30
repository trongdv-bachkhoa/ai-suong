// Tuyệt chiêu theo lớp. Nộ đầy (100) thì dùng được một lần khi tấn công.
// power: hệ số sát thương, luôn trúng; hits: số nhát trong hoạt cảnh (chỉ để diễn, tổng sát thương không đổi)
// style: cách diễn trong BattleState (flurry: chém qua lại, charge: lao xuyên, smash: bổ xuống, rain: mưa tên, spell: phép dồn dập)
// party: trượng hồi máu cho mọi đồng đội trong số ô này

export const RAGE_MAX = 100;
export const RAGE = { hit: 22, hurt: 26, kill: 28, heal: 34 };

const skill = (name, style, power, hits, extra = {}) => ({ name, style, power, hits, ...extra });

export const SKILLS = {
  lord: skill('SƯƠNG TRẢM', 'flurry', 2, 5),
  great_lord: skill('VẠN SƯƠNG TRẢM', 'flurry', 2.5, 9),
  mage: skill('BẠO PHÉP', 'spell', 2, 4),
  sage: skill('THIÊN PHẠT', 'spell', 2.5, 7),
  archer: skill('MƯA TÊN', 'rain', 2, 7),
  sniper: skill('LƯU TINH TIỄN', 'rain', 2.5, 12),
  cleric: skill('THÁNH QUANG', 'spell', 2, 4, { party: 4 }),
  bishop: skill('THIÊN SỨ GIÁNG', 'spell', 2.5, 6, { party: 6 }),
  cavalier: skill('XUNG PHONG', 'charge', 2, 3),
  paladin: skill('THÁNH KỴ PHÁ', 'charge', 2.5, 5),
  swordsman: skill('ẢNH KIẾM', 'flurry', 2, 7),
  swordmaster: skill('BÁCH KIẾM', 'flurry', 2.5, 12),
  halberdier: skill('ĐỊA CHẤN', 'smash', 2, 3),
  sentinel: skill('KHAI SƠN PHÁ', 'smash', 2.5, 5),
  dragon_knight: skill('LONG LAO', 'charge', 2, 3),
  dragon_lord: skill('RỒNG XÉ MÂY', 'charge', 2.5, 6),
  mistlord: skill('SƯƠNG PHỦ', 'spell', 2, 5),
  mistsage: skill('BA TRĂM NĂM SƯƠNG', 'spell', 2.5, 8, { party: 4 }),
};

// Tuyệt chiêu ở các thời đại sau (Cổng Thời Đại); hoạt cảnh nằm trong show/skills.js
export const ERA_SKILLS = {
  accor: ['THÂN CHINH', 'ĐỘT KÍCH ĐÊM', 'CẮT TÍN HIỆU', 'KHAI THIÊN KIẾM'],
  silke: ['PHẢN ỨNG CHUỖI', 'BIỂN LỬA', 'GHI ĐÈ THỰC TẠI', 'NUỐT MẶT TRỜI'],
  dean: ['ĐẠN NGỰ LÂM', 'TUYỆT MỆNH ĐẠN', 'VỆ TINH KHAI HỎA', 'BẮN RƠI TINH TÚ'],
  sisa: ['ĐÈN KHÔNG TẮT', 'NHỊP TIM TRỞ LẠI', 'BẦY NANO', 'KHAI SINH'],
  lucas: ['VÓ NGỰA PHÁ QUÂN', 'ĐUA VỚI TỬ THẦN', 'BỔ NHÀO SIÊU ÂM', 'LONG THẦN XUYÊN'],
  rina: ['HOA RƠI MỘT KIẾM', 'SÁT NA', 'PHÂN THÂN NEON', 'BÁT KIẾM QUỶ'],
  boren: ['GẤU THẦN GIẬN', 'BÃO ĐẠN', 'NẮM ĐẤM TÊN LỬA', 'KÉO MẶT TRĂNG'],
};
/** Tuyệt chiêu của ba tướng Phần 2 sau khi thăng bậc. */
export const LATE_SKILLS = { young: 'KIẾM CỦA NGÀY ĐẦU', mai: 'KÉO MẶT TRỜI LÊN', mistking: 'NGHÌN THU TRONG CHỚP' };
