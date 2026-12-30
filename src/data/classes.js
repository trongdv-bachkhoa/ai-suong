// Lớp nhân vật. base là chỉ số ở Lv1; unit trong units.js cộng thêm bonus riêng.
// move: kiểu di chuyển, tra chi phí trong terrain.js
// sprite: tên bộ hình trong manifest (map_<sprite>_idle_0, battle_<sprite>_atk_0)
//   Bảy lớp thăng cấp của phe ta có bộ hình riêng, sinh bởi tools/ascend.py.
// promotesTo + gain: thăng cấp bằng Thuyết Ấn khi đạt PROMOTE_LEVEL
// kind: loại riêng để vũ khí khắc chế (undead); ngoài ra vũ khí còn khắc theo move
// stances: thế đánh đổi theo loại vũ khí trên tay (chỉ phe ta), ghi đè lên lớp; mov là số ô cộng thêm
// battle: seq là thứ tự khung atk, impact là vị trí khung chạm đòn trong seq

import { ERA_CLASSES } from './eras.js';

export const MAX_LEVEL = 35;
export const PROMOTE_LEVEL = 10;
export const BAG_SIZE = 5;

const st = (hp, atk, skl, spd, lck, def, res, mov) => ({ hp, atk, skl, spd, lck, def, res, mov });

const stances = (s, mount) => ({ AXE: { sprite: `${s}_axe` }, LANCE: { name: mount, sprite: `${s}_horse`, move: 'horse', mov: 2 } });

export const CLASSES = {
  lord:          { name: 'LÃNH CHÚA', base: st(19, 5, 6, 7, 5, 5, 2, 5), weapons: ['SWORD', 'AXE', 'LANCE'], move: 'foot', sprite: 'lord', promotesTo: 'great_lord', stances: stances('lord', 'BẠCH MÃ') },
  great_lord:    { name: 'ĐẠI LÃNH CHÚA', weapons: ['SWORD', 'AXE', 'LANCE'], move: 'foot', sprite: 'great_lord', stances: stances('great_lord', 'KIM MÃ VƯƠNG'), gain: st(4, 2, 2, 2, 1, 2, 3, 1) },

  dragon_knight: { name: 'KỴ SĨ RỒNG', base: st(20, 6, 5, 5, 2, 7, 1, 7), weapons: ['LANCE'], move: 'fly', sprite: 'dragon', promotesTo: 'dragon_lord', battle: { seq: [0, 1, 2, 4], impact: 2 } },
  dragon_lord:   { name: 'LONG VƯƠNG', weapons: ['LANCE', 'AXE'], move: 'fly', sprite: 'dragon', gain: st(4, 2, 2, 2, 0, 2, 2, 1), battle: { seq: [0, 1, 2, 4], impact: 2 } },

  mage:          { name: 'PHÁP SƯ', base: st(16, 5, 5, 6, 3, 2, 6, 5), weapons: ['MAGIC'], move: 'foot', sprite: 'mage', promotesTo: 'sage' },
  sage:          { name: 'HIỀN GIẢ', weapons: ['MAGIC', 'STAFF'], move: 'foot', sprite: 'sage', gain: st(3, 3, 2, 2, 0, 2, 3, 1) },

  archer:        { name: 'CUNG THỦ', base: st(17, 5, 7, 6, 3, 4, 2, 5), weapons: ['BOW', 'SWORD'], move: 'foot', sprite: 'archer', promotesTo: 'sniper' },
  sniper:        { name: 'THẦN XẠ', weapons: ['BOW', 'SWORD'], move: 'foot', sprite: 'sniper', gain: st(4, 3, 3, 1, 1, 2, 2, 1) },

  assassin:      { name: 'SÁT THỦ', base: st(16, 4, 8, 9, 2, 3, 2, 6), weapons: ['SWORD'], move: 'foot', sprite: 'assassin', promotesTo: 'shadow' },
  shadow:        { name: 'BÓNG ĐÊM', weapons: ['SWORD', 'BOW'], move: 'foot', sprite: 'assassin', gain: st(3, 2, 3, 3, 0, 2, 2, 1) },

  cleric:        { name: 'TU SĨ', base: st(15, 3, 4, 6, 6, 2, 7, 5), weapons: ['STAFF', 'MAGIC'], move: 'foot', sprite: 'cleric', promotesTo: 'bishop' },
  bishop:        { name: 'GIÁM MỤC', weapons: ['STAFF', 'MAGIC'], move: 'foot', sprite: 'bishop', gain: st(4, 3, 2, 2, 1, 2, 3, 1) },

  cavalier:      { name: 'KỴ SĨ', base: st(20, 6, 5, 6, 3, 6, 1, 7), weapons: ['LANCE', 'SWORD', 'AXE'], move: 'horse', sprite: 'cavalier', promotesTo: 'paladin' },
  paladin:       { name: 'THÁNH KỴ SĨ', weapons: ['LANCE', 'SWORD', 'AXE'], move: 'horse', sprite: 'paladin', gain: st(4, 2, 2, 2, 0, 2, 3, 1) },

  general:       { name: 'TRỌNG GIÁP', base: st(22, 7, 4, 2, 2, 9, 1, 4), weapons: ['LANCE', 'AXE'], move: 'armor', sprite: 'general', promotesTo: 'warden' },
  warden:        { name: 'HỘ THÀNH', weapons: ['LANCE', 'AXE', 'SWORD'], move: 'armor', sprite: 'general', gain: st(5, 2, 2, 1, 0, 3, 3, 1) },

  berserker:     { name: 'CUỒNG CHIẾN', base: st(22, 7, 4, 5, 1, 4, 0, 5), weapons: ['AXE'], move: 'foot', sprite: 'berserker', promotesTo: 'warlord' },
  warlord:       { name: 'CHIẾN VƯƠNG', weapons: ['AXE', 'LANCE'], move: 'foot', sprite: 'berserker', gain: st(5, 3, 2, 2, 0, 2, 2, 1) },

  swordsman:     { name: 'KIẾM SĨ', base: st(18, 5, 8, 9, 3, 4, 2, 5), weapons: ['SWORD'], move: 'foot', sprite: 'samurai', promotesTo: 'swordmaster' },
  swordmaster:   { name: 'KIẾM THÁNH', weapons: ['SWORD'], move: 'foot', sprite: 'swordmaster', gain: st(4, 2, 3, 3, 1, 2, 2, 1) },

  halberdier:    { name: 'KÍCH BINH', base: st(21, 7, 5, 4, 2, 7, 1, 5), weapons: ['LANCE', 'AXE'], move: 'armor', sprite: 'halberd', promotesTo: 'sentinel' },
  sentinel:      { name: 'THẦN VỆ', weapons: ['LANCE', 'AXE'], move: 'armor', sprite: 'sentinel', gain: st(5, 2, 2, 2, 0, 3, 3, 1) },

  mistlord:      { name: 'VUA SƯƠNG', base: st(18, 6, 5, 5, 3, 4, 7, 5), weapons: ['MAGIC', 'STAFF'], move: 'foot', sprite: 'mage', promotesTo: 'mistsage' },
  mistsage:      { name: 'SƯƠNG ĐẾ', weapons: ['MAGIC', 'STAFF'], move: 'foot', sprite: 'mage', gain: st(4, 3, 2, 2, 0, 3, 3, 1) },

  // Hồn binh do hệ Triệu Hồi gọi ra
  spirit:        { name: 'CẬN VỆ HỒN', base: st(17, 5, 6, 6, 2, 4, 3, 5), weapons: ['SWORD'], move: 'foot', sprite: 'spirit' },

  ...ERA_CLASSES,

  // Quái vật
  skeleton:      { name: 'XƯƠNG KHÔ', kind: 'undead', base: st(17, 5, 5, 6, 0, 4, 1, 5), weapons: ['SWORD', 'AXE'], move: 'foot', sprite: 'skeleton' },
  zombie:        { name: 'THÂY MA', kind: 'undead', base: st(24, 6, 3, 1, 0, 3, 0, 4), weapons: ['CLAW'], move: 'foot', sprite: 'zombie' },
  cultist:       { name: 'TÀ SƯ', kind: 'dark', base: st(16, 5, 5, 5, 0, 2, 6, 5), weapons: ['MAGIC'], move: 'foot', sprite: 'cultist' },
  wyrm:          { name: 'RỒNG QUỶ', kind: 'dark', base: st(26, 7, 5, 4, 0, 7, 3, 6), weapons: ['BREATH'], move: 'fly', sprite: 'wyrm' },
  watcher:       { name: 'QUỶ NHÃN', kind: 'dark', base: st(18, 4, 4, 4, 0, 4, 5, 4), weapons: ['MAGIC'], move: 'fly', sprite: 'watcher' },
  warlock:       { name: 'YÊU THUẬT SƯ', kind: 'undead', base: st(17, 5, 5, 4, 0, 3, 6, 5), weapons: ['MAGIC'], move: 'foot', sprite: 'lich' },
};
