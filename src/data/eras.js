import { TITAN_CLASS } from './titans.js';
// Các thời đại sau của vương quốc (Cổng Thời Đại). Hình giao tranh ở assets/era/s2..s5.png, hình bản đồ map_era<n>_<tướng>.
// Chỉ số 0 trong mỗi mảng là thời đại 2.
export const ERAS = { 2: 'THỜI ĐẠI HẢI', 3: 'THỜI HIỆN ĐẠI', 4: 'THỜI MÁY MÓC', 5: 'THỜI TINH TÚ' };
export const ERA_TITLES = {
  accor: ['HOÀNG ĐẾ', 'CHỈ HUY', 'VUA NEON', 'THIÊN ĐẾ'],
  mounted: ['SƯ TỬ ĐẾ', 'BẠCH HỔ', 'THIẾT MÃ VƯƠNG', 'KỲ LÂN ĐẾ'],   // Accor khi cưỡi thú
  silke: ['LUYỆN KIM SƯ', 'LÍNH PHUN LỬA', 'DỮ LIỆU SƯ', 'HỐ ĐEN SƯ'],
  dean: ['NGỰ LÂM QUÂN', 'LÍNH BẮN TỈA', 'XẠ THỦ LASER', 'TINH XẠ'],
  sisa: ['Y SƯ', 'QUÂN Y', 'NANO Y SƯ', 'NỮ THẦN'],
  lucas: ['THƯƠNG KỴ', 'CHIẾN XA', 'PHI KỴ', 'LONG KỴ'],
  rina: ['LÃNG KHÁCH', 'BIỆT KÍCH', 'NINJA NEON', 'BÁT KIẾM'],
  boren: ['GẤU SẮT', 'SÚNG MÁY', 'GIÁP MÁY', 'NGƯU VƯƠNG'],
};

/** Ba tướng của Phần 2 chỉ sống ở thời Tinh Tú: chỉ có mục thứ tư. */
function lateOnly(names) { return Object.fromEntries(Object.entries(names).map(([k, v]) => [k, [null, null, null, v]])); }
/** Thăng bậc: mỗi thời đại sau thời trung cổ, đủ cấp thì dùng Thuyết Ấn được một lần nữa. Bậc chỉ có giá trị trong thời đó, chỉ số thì giữ mãi. */
export const RISE_LEVEL = [14, 18, 21, 24];
export const RISE_POWER = 0.3;   // tuyệt chiêu mạnh thêm chừng này lần sát lực
export const RISE_TITLES = {
  accor: ['ĐẠI HOÀNG ĐẾ', 'TỔNG TƯ LỆNH', 'NEON ĐẠI ĐẾ', 'SÁNG THẾ ĐẾ'],
  mounted: ['HOÀNG SƯ ĐẾ', 'BẠCH HỔ VƯƠNG', 'THIẾT MÃ THẦN', 'KỲ LÂN THÁNH'],
  silke: ['ĐẠI LUYỆN KIM', 'HỎA THẦN', 'CHÚA DỮ LIỆU', 'HẮC TINH HẬU'],
  dean: ['NGỰ LÂM TRƯỞNG', 'VUA BẮN TỈA', 'THẦN LASER', 'TINH XẠ THẦN'],
  sisa: ['THẦN Y', 'THÁNH QUÂN Y', 'NANO THÁNH NỮ', 'SÁNG THẾ THẦN'],
  lucas: ['KỴ VƯƠNG', 'THẦN XA', 'PHI KỴ VƯƠNG', 'LONG KỴ THẦN'],
  rina: ['KIẾM THÁNH', 'BÓNG ĐÊM', 'NINJA VƯƠNG', 'THIÊN KIẾM'],
  boren: ['GẤU THẦN', 'PHÁO THẦN', 'CỰ GIÁP VƯƠNG', 'NGƯU THẦN'],
  ...lateOnly({ young: 'THIẾU NIÊN ĐẾ', mai: 'MINH NHẬT NỮ', mistking: 'SƯƠNG HOÀNG' }),
};
const up = (hp, atk, skl, spd, lck, def, res) => ({ hp, atk, skl, spd, lck, def, res });
export const RISE_GAIN = {
  accor: up(3, 2, 1, 1, 1, 1, 1), silke: up(2, 2, 1, 1, 0, 1, 2), dean: up(2, 2, 2, 1, 1, 1, 0), sisa: up(3, 1, 1, 1, 1, 1, 2),
  lucas: up(3, 2, 1, 1, 0, 2, 1), rina: up(2, 2, 2, 2, 0, 1, 0), boren: up(4, 2, 1, 0, 0, 2, 1),
  young: up(3, 2, 1, 2, 1, 1, 1), mai: up(3, 2, 1, 1, 1, 2, 1), mistking: up(3, 2, 1, 1, 0, 1, 2),
};

/** Vũ khí sở trường của từng tướng ở thời đại 2, 3, 4, 5. Sang thời mới, lò rèn đổi đồ cũ lấy bộ này. */
export const ERA_ARMS = {
  accor: [['pike', 'saber', 'handcannon'], ['bikelance', 'tacblade', 'minigun'], ['beamlance', 'beamsword', 'rocketfist'], ['dragonlance', 'starsword', 'moonhammer']],
  lucas: [['pike', 'saber'], ['bikelance', 'tacblade'], ['beamlance', 'beamsword'], ['dragonlance', 'starsword']],
  rina: [['tachi'], ['monoblade'], ['neonblade'], ['oniblade']],
  boren: [['handcannon', 'pike'], ['minigun', 'bikelance'], ['rocketfist', 'beamlance'], ['moonhammer', 'dragonlance']],
  dean: [['musket', 'saber'], ['sniper', 'tacblade'], ['railgun', 'beamsword'], ['starbow', 'starsword']],
  silke: [['flask', 'thunder'], ['flamer', 'long_bolt'], ['chip'], ['blackhole']],
  sisa: [['great_staff', 'lamplight'], ['great_staff', 'syringe'], ['great_staff', 'nanolight'], ['great_staff', 'sunlight']],
};

const w = (name, type, might, hit, crit, minRange, maxRange, icon, extra = {}) =>
  ({ name, type, might, hit, crit, weight: 6, minRange, maxRange, maxUses: 60, price: 5000, icon: `icon_era_${icon}_0`, fx: 'slash', ...extra });
export const ERA_ITEMS = {
  saber: w('NGỰ KIẾM', 'SWORD', 10, 90, 10, 1, 1, 'saber'), tacblade: w('QUÂN ĐAO', 'SWORD', 11, 90, 10, 1, 1, 'tacblade'),
  beamsword: w('KIẾM ÁNH SÁNG', 'SWORD', 12, 90, 10, 1, 2, 'beam', { tech: 'energy', note: 'Năng lượng: khắc máy móc' }), starsword: w('KIẾM SAO', 'SWORD', 13, 90, 15, 1, 2, 'star', { tech: 'energy', note: 'Năng lượng: khắc máy móc' }),
  flask: w('BÌNH LỬA', 'MAGIC', 9, 90, 5, 1, 2, 'flask', { fx: 'fire' }), flamer: w('SÚNG LỬA', 'MAGIC', 10, 90, 5, 1, 2, 'flame', { fx: 'fire' }),
  chip: w('CHIP LỖI', 'MAGIC', 11, 90, 10, 1, 2, 'chip', { fx: 'thunder', tech: 'pulse', note: 'Xung điện: khắc giáp nặng' }), blackhole: w('HỐ ĐEN', 'MAGIC', 12, 90, 10, 1, 3, 'hole', { fx: 'dark' }),
  musket: w('HỎA MAI', 'BOW', 10, 85, 10, 1, 2, 'musket', { fx: 'slash', tech: 'bullet', note: 'Đạn: khắc người không giáp' }), sniper: w('SÚNG NGẮM', 'BOW', 11, 90, 20, 2, 3, 'sniper', { tech: 'bullet', note: 'Đạn: khắc người không giáp' }),
  railgun: w('SÚNG RAY', 'BOW', 12, 90, 15, 2, 3, 'rail', { slay: 'fly', note: 'Khắc quân bay', tech: 'energy' }), starbow: w('CUNG SAO', 'BOW', 13, 90, 15, 1, 3, 'starbow', { slay: 'fly', note: 'Khắc quân bay' }),
  lamplight: w('ĐÈN THÁNH', 'MAGIC', 7, 95, 5, 1, 2, 'lamp', { fx: 'holy' }), syringe: w('KIM TIÊM', 'MAGIC', 8, 95, 5, 1, 2, 'syringe', { fx: 'holy' }),
  nanolight: w('TIA NANO', 'MAGIC', 9, 95, 5, 1, 2, 'nano', { fx: 'holy', tech: 'energy', note: 'Năng lượng: khắc máy móc' }), sunlight: w('ÁNH DƯƠNG', 'MAGIC', 10, 95, 5, 1, 2, 'sun', { fx: 'holy' }),
  pike: w('THƯƠNG CỜ', 'LANCE', 11, 85, 5, 1, 1, 'pike'), bikelance: w('GIÁO MÔ TÔ', 'LANCE', 12, 85, 5, 1, 1, 'bikelance'),
  beamlance: w('THƯƠNG TIA', 'LANCE', 13, 85, 10, 1, 2, 'beamlance', { tech: 'energy', note: 'Năng lượng: khắc máy móc' }), dragonlance: w('GIÁO RỒNG SAO', 'LANCE', 14, 85, 10, 1, 2, 'dragonlance'),
  tachi: w('TRƯỜNG ĐAO', 'SWORD', 9, 90, 20, 1, 1, 'katana'), monoblade: w('ĐAO ĐƠN TỬ', 'SWORD', 10, 90, 20, 1, 1, 'mono'),
  neonblade: w('KIẾM NEON', 'SWORD', 11, 90, 20, 1, 1, 'neon'), oniblade: w('QUỶ KIẾM', 'SWORD', 12, 90, 25, 1, 1, 'oni'),
  handcannon: w('PHÁO TAY', 'AXE', 12, 80, 5, 1, 2, 'handcannon', { tech: 'bullet', note: 'Đạn: khắc người không giáp' }), minigun: w('SÚNG SÁU NÒNG', 'AXE', 13, 80, 5, 1, 2, 'minigun', { tech: 'bullet', note: 'Đạn: khắc người không giáp' }),
  rocketfist: w('ĐẤM TÊN LỬA', 'AXE', 14, 80, 5, 1, 2, 'fist', { tech: 'pulse', note: 'Xung điện: khắc giáp nặng' }), moonhammer: w('BÚA TRĂNG', 'AXE', 15, 80, 10, 1, 2, 'moon'),
  // Vũ khí của địch
  rifle: w('SÚNG TRƯỜNG', 'BOW', 7, 80, 0, 1, 2, 'rifle', { tech: 'bullet', note: 'Đạn: khắc người không giáp' }), cannon: w('PHÁO TĂNG', 'BREATH', 10, 75, 0, 1, 2, 'cannon', { fx: 'fire', maxUses: 999 }),
  laser: w('MẮT LASER', 'MAGIC', 8, 80, 5, 1, 2, 'eye', { fx: 'thunder', maxUses: 999, tech: 'energy', note: 'Năng lượng: khắc máy móc' }), droneshot: w('TIA DRONE', 'MAGIC', 6, 80, 0, 1, 2, 'drone', { fx: 'thunder', maxUses: 999, tech: 'pulse', note: 'Xung điện: khắc giáp nặng' }),
  voidblade: w('KIẾM HƯ VÔ', 'SWORD', 12, 85, 5, 1, 2, 'void', { fx: 'dark', magic: true, maxUses: 999 }),
};

const st = (hp, atk, skl, spd, lck, def, res, mov) => ({ hp, atk, skl, spd, lck, def, res, mov });
// sprite chỉ là hình dự phòng: các lớp này luôn dùng hình của thời đại (look)
export const ERA_CLASSES = {
  ...TITAN_CLASS,
  tank: { name: 'XE TĂNG', kind: 'machine', base: st(27, 7, 5, 1, 0, 9, 3, 4), weapons: ['BREATH'], move: 'armor', sprite: 'general' },
  turret: { name: 'TRỤ BẮN', kind: 'machine', fixed: true, base: st(16, 6, 6, 2, 0, 5, 3, 0), weapons: ['BOW'], move: 'armor', sprite: 'turret' },
  primal: { name: 'THẦN THÚ TỔ', base: st(26, 7, 6, 5, 2, 6, 5, 5), weapons: ['CLAW', 'BREATH'], move: 'foot', sprite: 'wolf' },
  beast: { name: 'SÓI', base: st(18, 6, 6, 8, 2, 4, 3, 7), weapons: ['CLAW'], move: 'foot', sprite: 'wolf' },
  robot: { name: 'NGƯỜI MÁY', kind: 'machine', base: st(26, 7, 6, 4, 0, 8, 5, 5), weapons: ['MAGIC'], move: 'armor', sprite: 'general' },
  voidking: { name: 'CHÚA HƯ VÔ', kind: 'dark', base: st(26, 7, 7, 7, 4, 7, 7, 5), weapons: ['SWORD'], move: 'foot', sprite: 'lich' },
};

const g = (hp, atk, skl, spd, lck, def, res) => ({ hp, atk, skl, spd, lck, def, res });
const RED = 'light#e8a0a0', VOID = 'light#8a70c8';
/** look: mượn hình tướng ta của thời đại đó, nhuộm màu tone. */
export const ERA_UNITS = {
  corsair:  { name: 'HẢI TẶC', class: 'berserker', level: 12, element: 'demon', face: 'face_barbarian_0', growth: g(75, 45, 40, 35, 10, 25, 15), bag: ['steel_axe', 'hand_axe'], ai: 'advance' },
  gunner:   { name: 'LÍNH SÚNG', class: 'archer', level: 13, look: 'dean', era: 2, tone: RED, face: null, growth: g(60, 40, 45, 40, 10, 25, 15), bag: ['rifle'], ai: 'guard' },
  duelist:  { name: 'KIẾM KHÁCH', class: 'swordsman', level: 13, look: 'rina', era: 2, tone: RED, element: 'shadow', face: null, growth: g(60, 40, 50, 50, 20, 20, 15), bag: ['steel_sword'], ai: 'advance' },
  admiral:  { name: 'ĐÔ ĐỐC', class: 'general', level: 16, boss: true, element: 'demon', face: 'face_blackknight_0', bonus: { hp: 12, skl: 4, spd: 3, res: 3 }, growth: g(80, 45, 45, 25, 20, 40, 25), bag: ['silver_axe', 'spear'], ai: 'hold' },

  sniper3:  { name: 'TAY SÚNG', class: 'archer', level: 15, look: 'dean', era: 3, tone: RED, face: null, growth: g(60, 42, 48, 40, 10, 25, 20), bag: ['rifle'], ai: 'guard' },
  raider:   { name: 'BIỆT KÍCH', class: 'swordsman', level: 15, look: 'rina', era: 3, tone: RED, element: 'shadow', face: null, growth: g(60, 42, 50, 50, 20, 22, 18), bag: ['steel_sword'], ai: 'advance' },
  tank:     { name: 'XE TĂNG', class: 'tank', level: 14, look: 'foe', era: 3, face: null, growth: g(80, 40, 40, 15, 0, 40, 15), bag: ['cannon'], ai: 'advance' },
  ironking: { name: 'XÍCH VƯƠNG', class: 'tank', level: 18, look: 'foe', era: 3, boss: true, element: 'demon', face: null, bonus: { hp: 14, atk: 2, skl: 3, spd: 4, res: 4 }, growth: g(85, 45, 45, 20, 10, 40, 25), bag: ['cannon'], ai: 'hold' },

  drone:    { name: 'DRONE', class: 'watcher', level: 16, element: 'thunder', face: null, growth: g(60, 42, 42, 35, 0, 25, 35), bag: ['droneshot'], ai: 'advance' },
  neonblade4: { name: 'SÁT THỦ', class: 'swordsman', level: 17, look: 'rina', era: 4, tone: RED, element: 'shadow', face: null, growth: g(60, 44, 50, 50, 20, 24, 20), bag: ['silver_sword'], ai: 'advance' },
  sentry:   { name: 'NGƯỜI MÁY', class: 'robot', level: 16, look: 'foe', era: 4, face: null, growth: g(75, 42, 42, 30, 0, 35, 25), bag: ['laser'], ai: 'guard' },
  mother:   { name: 'MẪU THỂ', class: 'robot', level: 20, look: 'foe', era: 4, boss: true, element: 'thunder', face: null, bonus: { hp: 16, atk: 2, skl: 3, spd: 3, def: 2, res: 2 }, growth: g(85, 45, 45, 35, 15, 38, 30), bag: ['laser'], ai: 'hold' },

  cloneRina: { name: 'BÓNG RINA', class: 'swordsman', level: 19, look: 'rina', era: 5, tone: VOID, element: 'shadow', face: null, growth: g(62, 45, 50, 52, 20, 26, 22), bag: ['silver_sword'], ai: 'advance' },
  cloneLucas: { name: 'BÓNG LUCAS', class: 'cavalier', level: 19, look: 'lucas', era: 5, tone: VOID, element: 'frost', face: null, growth: g(70, 45, 45, 42, 20, 32, 20), bag: ['silver_lance'], ai: 'advance' },
  cloneDean: { name: 'BÓNG DEAN', class: 'archer', level: 19, look: 'dean', era: 5, tone: VOID, face: null, growth: g(62, 45, 50, 42, 20, 26, 22), bag: ['silver_bow'], ai: 'guard' },
  faceless: { name: 'VÔ DIỆN', class: 'voidking', level: 22, look: 'foe', era: 5, boss: true, element: 'shadow', face: null, bonus: { hp: 18, atk: 2, skl: 3, spd: 1, def: 2, res: 2 }, growth: g(85, 45, 50, 40, 25, 35, 35), bag: ['voidblade'], ai: 'hold' },
};
