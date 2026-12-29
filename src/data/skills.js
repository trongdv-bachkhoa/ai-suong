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
};
