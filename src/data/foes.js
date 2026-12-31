// Địch từ màn 4 trở đi, cùng quân gọi ra bằng phép của môn phái. Cấp thật lấy theo foeLevel của từng màn.
// look: mượn hình tướng của thời đại `era`, nhuộm màu tone. size: chiếm size x size ô.
import { TITAN_UNITS, TITAN_ITEMS } from './titans.js';
const g = (hp, atk, skl, spd, lck, def, res) => ({ hp, atk, skl, spd, lck, def, res });
const RED = 'light#e8a0a0', SAND = 'light#f0c878', ICE = 'light#a8d0ff', VOID = 'light#8a70c8', PRIMAL = 'light#c8a0c0', GHOST = 'light#a8d8ff';
const foe = (name, cls, element, growth, bag, ai, extra = {}) => ({ name, class: cls, level: 8, element, face: null, growth, bag, ai, ...extra });
const boss = (name, cls, element, growth, bag, bonus, extra = {}) => foe(name, cls, element, growth, bag, 'hold', { boss: true, bonus, ...extra });
const era = (look, n, tone = RED) => ({ look, era: n, tone });
const MAN = g(60, 42, 45, 40, 10, 28, 20), FAST = g(56, 42, 50, 52, 20, 20, 18), HEAVY = g(78, 45, 40, 22, 10, 40, 16), CASTER = g(52, 45, 45, 40, 10, 15, 42), CHIEF = g(82, 46, 48, 36, 20, 38, 32);

export const FOE_UNITS = {
  ...TITAN_UNITS,
  // Quân do môn phái gọi ra
  wolf: { name: 'SÓI', class: 'beast', level: 1, face: null, growth: g(65, 45, 50, 50, 20, 30, 25), bag: ['claw'], ai: 'advance' },
  gunpost: { name: 'TRỤ BẮN', class: 'turret', level: 1, face: null, growth: g(50, 45, 40, 10, 0, 35, 25), bag: ['bolt_gun'], ai: 'hold' },
  decoy: { name: 'HÌNH NỘM', class: 'spirit', level: 1, face: null, growth: g(0, 0, 0, 0, 0, 0, 0), bag: [], ai: 'hold' },
  young: { name: 'ACCOR TRẺ', class: 'lord', level: 24, element: 'frost', face: 'face_king_0', bonus: { hp: 8 }, growth: g(85, 50, 55, 60, 50, 40, 35), bag: ['starsword', 'dragonlance', 'moonhammer', 'elixir'], ai: 'hold' },
  mai: { name: 'MAI', class: 'dragon_knight', level: 24, element: 'holy', face: 'face_princess_0', bonus: { hp: 4, skl: 3, spd: 2, res: 3 }, growth: g(80, 52, 55, 55, 40, 38, 30), bag: ['dragonlance', 'elixir'], ai: 'hold' },
  mistking: { name: 'VARKAS', class: 'mistlord', level: 24, element: 'shadow', face: 'face_prince_0', bonus: { hp: 6, def: 3 }, growth: g(75, 58, 50, 42, 30, 32, 50), bag: ['blackhole', 'great_staff', 'elixir'], ai: 'hold' },

  // Phần 1: kinh thành
  guardsman: foe('CẤM VỆ', 'halberdier', null, HEAVY, ['iron_lance'], 'guard', { face: 'face_knight_0' }),
  rider: foe('KỴ PHẢN QUÂN', 'cavalier', null, MAN, ['iron_lance'], 'advance', { face: 'face_knight_0' }),
  agent: foe('MẬT THÁM', 'assassin', 'shadow', FAST, ['steel_sword'], 'advance', { face: 'face_rogue_0' }),
  magister: foe('PHÁP QUAN', 'mage', 'thunder', CASTER, ['fire'], 'guard', { face: 'face_cultist_0' }),
  marksman: foe('XẠ THỦ', 'archer', null, MAN, ['iron_bow'], 'guard', { face: 'face_ranger_0' }),
  hanphong: boss('HÀN PHONG', 'general', 'frost', CHIEF, ['steel_lance', 'javelin'], { hp: 8, skl: 3, spd: 2, res: 3 }, { face: 'face_duke_0' }),
  chancellor: boss('MẠC SẦU', 'mage', 'shadow', CHIEF, ['shadow', 'thunder'], { hp: 12, def: 5, skl: 3, spd: 1, lck: 5 }, { face: 'face_sage_0' }),

  // Phần 2: thống nhất thế giới
  camel: foe('LẠC ĐÀ KỴ', 'cavalier', null, MAN, ['iron_lance', 'javelin'], 'advance', era('lucas', 2, SAND)),
  sandgun: foe('SÚNG SA MẠC', 'archer', null, MAN, ['rifle'], 'guard', era('dean', 2, SAND)),
  dancer: foe('ĐAO VŨ', 'swordsman', 'demon', FAST, ['steel_sword'], 'advance', era('rina', 2, SAND)),
  sandking: boss('SA VƯƠNG', 'berserker', 'demon', CHIEF, ['steel_axe', 'hand_axe'], { hp: 10, def: 4, skl: 5, res: 4 }, { face: 'face_wolf_0' }),
  bear: foe('GẤU BĂNG', 'halberdier', 'frost', HEAVY, ['steel_axe'], 'advance', era('boren', 2, ICE)),
  skywing: foe('BĂNG LONG KỴ', 'dragon_knight', 'frost', MAN, ['iron_lance'], 'guard', { face: 'face_dragoness_0' }),
  icewitch: foe('BĂNG SƯ', 'mage', 'frost', CASTER, ['ice'], 'guard', era('silke', 2, ICE)),
  snowqueen: boss('TUYẾT HẬU', 'dragon_knight', 'frost', CHIEF, ['steel_lance', 'spear'], { hp: 9, skl: 4, res: 5 }, { face: 'face_princess_0' }),
  bosun: foe('THỦY THỦ', 'berserker', null, MAN, ['iron_axe', 'hand_axe'], 'advance', { face: 'face_viking_0' }),
  lucasfoe: boss('LUCAS', 'cavalier', 'holy', CHIEF, ['pike', 'spear'], { hp: 10, def: 2, res: 4 }, { face: 'face_era2_lucas_0', look: 'lucas', era: 2 }),
  legion: foe('LÍNH LIÊN MINH', 'halberdier', 'holy', HEAVY, ['steel_lance'], 'guard', era('boren', 2)),
  lancer2: foe('KỴ LIÊN MINH', 'cavalier', 'holy', MAN, ['steel_lance'], 'advance', era('lucas', 2)),

  // Phần 3: hiện đại
  trooper: foe('LÍNH SÚNG MÁY', 'halberdier', null, HEAVY, ['hand_axe'], 'guard', era('boren', 3)),
  biker: foe('MÔ TÔ QUÂN', 'cavalier', null, MAN, ['steel_lance'], 'advance', era('lucas', 3)),
  torch: foe('LÍNH PHUN LỬA', 'mage', 'demon', CASTER, ['fire'], 'guard', era('silke', 3)),
  major: boss('THIẾU TÁ GAI', 'halberdier', 'demon', CHIEF, ['spear', 'hand_axe'], { hp: 10, skl: 4, spd: 4, res: 4 }, { ...era('boren', 3), face: 'face_barbarian_0' }),
  warlord: boss('QUÂN PHIỆT RỤC', 'swordsman', 'demon', CHIEF, ['tacblade', 'fire_sword'], { hp: 16, def: 4, res: 4 }, { ...era('accor', 3), face: 'face_blackknight_0' }),

  // Phần 4: máy móc
  gunbot: foe('TRỤ SÚNG', 'turret', null, g(60, 42, 45, 10, 0, 35, 25), ['rifle'], 'hold'),
  porter: foe('MÁY KHUÂN VÁC', 'robot', null, HEAVY, ['laser'], 'advance', { look: 'foe', era: 4 }),
  overseer: boss('GIÁM THỊ', 'robot', 'thunder', CHIEF, ['laser'], { hp: 10, skl: 3, spd: 2, res: 2 }, { look: 'foe', era: 4, tone: 'light#ffd070' }),
  foreman: boss('QUẢN ĐỐC SẮT', 'robot', 'demon', CHIEF, ['laser'], { hp: 16, def: 3, skl: 3 }, { look: 'foe', era: 4, tone: 'light#ff9a70' }),
  librarian: boss('THỦ THƯ', 'swordsman', 'shadow', CHIEF, ['neonblade'], { hp: 16, def: 5, res: 4 }, { look: 'rina', era: 4, tone: VOID }),
  mom: boss('MẸ', 'robot', 'thunder', CHIEF, ['laser', 'chip'], { hp: 16, atk: 1, skl: 3, spd: 3, res: 3 }, { look: 'foe', era: 4 }),

  // Phần 5: hạm đội
  spore: foe('BÀO TỬ', 'watcher', 'shadow', CASTER, ['shadow'], 'advance', { tone: VOID }),
  voidling: foe('LÍNH HƯ VÔ', 'voidking', 'shadow', MAN, ['void_claw'], 'advance', { look: 'foe', era: 5, tone: 'light#b0a0e0' }),
  legate: boss('TƯ LỆNH ZHUL', 'voidking', 'thunder', CHIEF, ['voidblade'], { hp: 14, skl: 3, def: 2 }, { look: 'foe', era: 5, tone: 'light#ffb0a0', face: 'face_demonlord_0' }),
  moonlord: boss('LONG THẦN GÃY CÁNH', 'cavalier', 'frost', CHIEF, ['silver_lance', 'spear'], { hp: 18, def: 3, res: 5, spd: 2 }, { look: 'lucas', era: 5, tone: VOID }),
  mothership: boss('HẠM TÂM', 'robot', 'thunder', CHIEF, ['blackhole'], { hp: 30, def: 2, res: 2, skl: 4 }, { look: 'foe', era: 5, tone: 'light#a0ffd0', size: 2 }),
  oldking: boss('VUA KHÔNG MẶT', 'voidking', 'shadow', CHIEF, ['voidblade'], { hp: 22, atk: 1, skl: 4, spd: 3, def: 3, res: 3 }, { look: 'foe', era: 5, face: 'face_vampire_0' }),

  // Phần 2: năm thời đại trộn vào nhau
  thread: foe('SỢI CHỈ', 'spirit', 'demon', FAST, ['spirit_blade'], 'advance'),
  neonbones: foe('XƯƠNG NEON', 'skeleton', 'thunder', MAN, ['neonblade'], 'advance', { tone: 'light#70f0ff' }),
  starcamel: foe('LẠC ĐÀ SAO', 'cavalier', 'shadow', MAN, ['beamlance', 'javelin'], 'advance', era('lucas', 2, VOID)),
  knightbot: foe('HIỆP SĨ MÁY', 'robot', 'holy', HEAVY, ['laser'], 'guard', { look: 'foe', era: 4, tone: 'light#ffe08a' }),
  page: foe('TRANG GIẤY', 'watcher', 'holy', CASTER, ['thunder'], 'advance'),
  shadeAccor: foe('BÓNG ACCOR', 'swordsman', 'frost', FAST, ['starsword'], 'advance', { look: 'accor', era: 5, tone: VOID }),
  shadeSilke: foe('BÓNG SILKE', 'mage', 'thunder', CASTER, ['thunder'], 'guard', { look: 'silke', era: 5, tone: VOID }),
  shadeSisa: foe('BÓNG SISA', 'mage', 'holy', CASTER, ['light'], 'guard', { look: 'sisa', era: 5, tone: VOID }),
  collector: boss('KẺ THU GIỜ', 'robot', 'thunder', CHIEF, ['laser'], { hp: 18, skl: 3, spd: 2, def: 2 }, { look: 'foe', era: 4, tone: 'light#ffc850' }),
  peddler: boss('LÁI BUÔN GIỜ', 'berserker', 'demon', CHIEF, ['steel_axe', 'hand_axe'], { hp: 22, def: 6, res: 4, skl: 4 }, { face: 'face_viking_0' }),
  conductor: boss('TRƯỞNG TÀU', 'halberdier', 'frost', CHIEF, ['spear', 'hand_axe'], { hp: 20, skl: 4, spd: 4, res: 5 }, { look: 'boren', era: 3, tone: ICE, face: 'face_duke_0' }),
  neonking: boss('VUA NEON', 'swordsman', 'thunder', CHIEF, ['neonblade', 'fire_sword'], { hp: 24, def: 6, res: 5 }, { look: 'accor', era: 4, tone: 'light#a0f0ff', face: 'face_era4_accor_0' }),
  lastboren: boss('BOREN CUỐI CÙNG', 'halberdier', 'shadow', CHIEF, ['spear', 'hand_axe'], { hp: 26, skl: 5, spd: 4, res: 6 }, { look: 'boren', era: 5, tone: VOID, face: 'face_era5_boren_0' }),
  blankpage: boss('TRANG TRẮNG', 'swordsman', 'holy', CHIEF, ['neonblade'], { hp: 24, def: 6, res: 5 }, { look: 'rina', era: 4, tone: 'light#ffffff' }),
  varkasyoung: boss('VARKAS TRẺ', 'mage', 'shadow', CHIEF, ['shadow', 'thunder'], { hp: 26, def: 7, skl: 4, spd: 2, lck: 5 }, { face: 'face_prince_0' }),
  moondragon: boss('NGUYỆT LONG', 'wyrm', 'frost', CHIEF, ['fire_breath'], { hp: 26, def: 2, res: 6, skl: 5 }, { size: 2 }),
  shuttle: boss('CON THOI', 'robot', 'thunder', CHIEF, ['blackhole'], { hp: 30, def: 2, res: 3, skl: 4 }, { look: 'foe', era: 5, tone: 'light#ff9ad0', size: 2 }),

  // Phần 3: bầy thú hóa dại, thần thú tổ (hình mượn từ thần thú và pet, xem BEAST_LOOKS trong core/Assets.js), thợ săn
  wildtiger: boss('HỔ TỔ', 'primal', 'holy', CHIEF, ['primal_claw'], { hp: 28, def: 4, res: 5, skl: 5, spd: 2 }, { size: 2, tone: PRIMAL }),
  wildelephant: boss('VOI TỔ', 'primal', 'demon', CHIEF, ['primal_claw'], { hp: 28, def: 4, res: 5, skl: 5, spd: 2 }, { size: 2, tone: PRIMAL }),
  wildeagle: boss('BÀNG TỔ', 'primal', 'thunder', CHIEF, ['primal_breath'], { hp: 28, def: 4, res: 5, skl: 5, spd: 2 }, { size: 2, tone: PRIMAL }),
  wildserpent: boss('XÀ TỔ', 'primal', 'shadow', CHIEF, ['primal_breath'], { hp: 28, def: 4, res: 5, skl: 5, spd: 2 }, { size: 2, tone: PRIMAL }),
  wildqilin: boss('LÂN TỔ', 'primal', 'thunder', CHIEF, ['primal_breath'], { hp: 28, def: 4, res: 5, skl: 5, spd: 2 }, { size: 2, tone: PRIMAL }),
  wildphoenix: boss('PHỤNG TỔ', 'primal', 'demon', CHIEF, ['primal_breath'], { hp: 28, def: 4, res: 5, skl: 5, spd: 2 }, { size: 2, tone: PRIMAL }),
  wildturtle: boss('QUY TỔ', 'primal', 'frost', CHIEF, ['primal_breath'], { hp: 28, def: 4, res: 5, skl: 5, spd: 2 }, { size: 2, tone: PRIMAL }),
  wilddragon: boss('LONG TỔ', 'primal', 'frost', CHIEF, ['primal_breath'], { hp: 28, def: 4, res: 5, skl: 5, spd: 2 }, { size: 2, tone: PRIMAL }),
  huntlord: boss('LÃO THỢ SĂN', 'archer', 'shadow', CHIEF, ['jade_bow'], { hp: 26, def: 8, res: 6, skl: 5, spd: 3 }, { look: 'dean', era: 3, tone: SAND, face: 'face_viking_0' }),
  packwolf: foe('SÓI BA ĐẦU', 'beast', 'frost', FAST, ['wild_claw'], 'advance', {}),
  packfox: foe('CHÓ NGỤC', 'beast', 'demon', FAST, ['wild_claw'], 'advance', {}),
  packturtle: foe('BỌ CẠP SẮT', 'beast', null, HEAVY, ['wild_claw'], 'advance', { bonus: { def: 4, spd: -3 } }),
  packdragon: foe('RỒNG HOANG', 'wyrm', 'demon', MAN, ['fire_breath'], 'advance', {}),
  packbird: foe('DƠI LỬA', 'watcher', 'demon', CASTER, ['fire'], 'advance', {}),
  packmist: foe('NHỆN SƯƠNG', 'cultist', 'shadow', CASTER, ['shadow'], 'advance', {}),
  trapper: foe('THỢ BẪY', 'archer', 'shadow', MAN, ['silver_bow'], 'guard', { look: 'dean', era: 3, tone: SAND, face: 'face_ranger_0' }),
  netter: foe('KẺ LƯỚI', 'halberdier', null, HEAVY, ['beamlance'], 'guard', { look: 'boren', era: 3, tone: SAND, face: 'face_knight_0' }),

  // Nhiệm vụ thần khí (data/maps/trials.js): bóng người xưa và thần linh giữ món đồ
  ghostguard: foe('VỆ BINH XƯA', 'halberdier', null, HEAVY, ['steel_lance'], 'guard', { tone: GHOST }),
  ghostbow: foe('CUNG THỦ XƯA', 'archer', null, MAN, ['steel_bow'], 'guard', { tone: GHOST }),
  ghostmage: foe('PHÁP SƯ XƯA', 'mage', null, CASTER, ['fire'], 'guard', { tone: GHOST }),
  ghostrider: foe('KỴ BINH XƯA', 'cavalier', null, MAN, ['steel_lance'], 'advance', { tone: GHOST }),
  fatherking: boss('VUA CHA', 'lord', 'holy', CHIEF, ['silver_sword', 'javelin'], { hp: 14, def: 4, res: 5, skl: 3 }, { tone: GHOST, face: 'face_era2_accor_0' }),
  goldturtle: boss('KIM QUY', 'primal', 'holy', CHIEF, ['primal_claw'], { hp: 16, def: 5, res: 5, skl: 3 }, { size: 2 }),
  echosage: boss('NGƯỜI GIỮ SÁCH', 'mage', 'shadow', CHIEF, ['shadow', 'thunder'], { hp: 14, def: 5, res: 3, skl: 3 }, { tone: 'light#c0a0ff', face: 'face_era1_silke_0' }),
  anking: boss('ÂN VƯƠNG', 'general', 'demon', CHIEF, ['steel_axe', 'hand_axe'], { hp: 12, skl: 4, res: 5 }, { tone: 'light#ffb090', face: 'face_blackknight_0' }),
  eldersister: boss('NỮ TƯỚNG CHỊ', 'swordsman', 'holy', CHIEF, ['silver_sword'], { hp: 8, def: 5, res: 5 }, { ...era('rina', 2, 'light#ffe0a0'), face: 'face_era2_rina_0' }),
  youngersister: boss('NỮ TƯỚNG EM', 'swordsman', 'demon', CHIEF, ['silver_sword'], { hp: 8, def: 5, res: 5 }, { ...era('rina', 2, 'light#ffa0a0'), face: 'face_era1_rina_0' }),
  ogre: boss('CHẰN TINH', 'primal', 'demon', CHIEF, ['primal_breath'], { hp: 18, def: 5, res: 5, skl: 3 }, { size: 2, tone: 'light#b0c080' }),
  waterlord: boss('THẦN NƯỚC', 'mage', 'frost', CHIEF, ['ice', 'thunder'], { hp: 16, def: 6, res: 4, skl: 3 }, { tone: 'light#70d0ff', face: 'face_sage_0' }),
  warlord12: boss('SỨ QUÂN', 'cavalier', null, CHIEF, ['silver_lance', 'javelin'], { hp: 14, def: 2, res: 6, skl: 3 }, { tone: 'light#ffe0a0', face: 'face_wolf_0' }),
  nightbird: boss('HẮC PHỤNG', 'primal', 'shadow', CHIEF, ['primal_breath'], { hp: 14, def: 4, res: 5, skl: 3 }, { size: 2, tone: 'light#7060a8' }),
  oldvarkas: boss('VARKAS XƯA', 'warlock', 'shadow', CHIEF, ['shadow', 'thunder'], { hp: 18, def: 5, res: 4, skl: 3 }, { face: 'face_prince_0' }),
  oldmother: { name: 'BÀ MẸ', class: 'cleric', level: 5, face: 'face_cleric_0', bonus: { hp: 14, def: 4 }, growth: g(80, 0, 0, 20, 40, 30, 40), bag: [], ai: 'hold', tone: 'light#e8d0b0' },
};
export const FOE_ITEMS = {
  ...TITAN_ITEMS,
  bolt_gun: { name: 'NỎ MÁY', type: 'BOW', might: 6, hit: 85, crit: 0, weight: 6, minRange: 1, maxRange: 3, maxUses: 999, price: 1, icon: 'icon_crossbow_1', fx: 'slash' },
  wild_claw: { name: 'VUỐT HOANG', type: 'CLAW', might: 9, hit: 80, crit: 5, weight: 3, minRange: 1, maxRange: 1, maxUses: 999, price: 1, icon: 'icon_glove_0', fx: 'slash' },
  primal_claw: { name: 'VUỐT TỔ', type: 'CLAW', might: 10, hit: 80, crit: 5, weight: 5, minRange: 1, maxRange: 2, maxUses: 999, price: 1, icon: 'icon_glove_0', fx: 'slash' },
  primal_breath: { name: 'HƠI THỞ TỔ', type: 'BREATH', might: 9, hit: 80, crit: 0, weight: 5, minRange: 1, maxRange: 3, maxUses: 999, price: 1, icon: 'icon_gem_0', fx: 'fire' },
  void_claw: { name: 'VUỐT HƯ VÔ', type: 'SWORD', might: 9, hit: 80, crit: 0, weight: 6, minRange: 1, maxRange: 1, maxUses: 999, price: 1, icon: 'icon_era_void_0', fx: 'dark', magic: true },
};
