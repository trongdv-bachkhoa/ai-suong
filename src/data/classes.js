// Lớp nhân vật. base là chỉ số ở Lv1; unit trong units.js cộng thêm bonus riêng.
// move: kiểu di chuyển, tra chi phí trong terrain.js
// sprite: tên bộ hình trong manifest (map_<sprite>_idle_0, battle_<sprite>_atk_0)
//   Bảy lớp thăng cấp của phe ta có bộ hình riêng, sinh bởi tools/ascend.py.
// promotesTo + gain: thăng cấp bằng Thuyết Ấn khi đạt PROMOTE_LEVEL
// battle: seq là thứ tự khung atk, impact là vị trí khung chạm đòn trong seq

export const MAX_LEVEL = 35;
export const PROMOTE_LEVEL = 10;
export const BAG_SIZE = 5;

const st = (hp, atk, skl, spd, lck, def, res, mov) => ({ hp, atk, skl, spd, lck, def, res, mov });

export const CLASSES = {
  lord:          { name: 'LORD', base: st(19, 5, 6, 7, 5, 5, 2, 5), weapons: ['SWORD'], move: 'foot', sprite: 'lord', promotesTo: 'great_lord' },
  great_lord:    { name: 'GREAT LORD', weapons: ['SWORD', 'LANCE'], move: 'foot', sprite: 'great_lord', gain: st(4, 2, 2, 2, 1, 2, 3, 1) },

  dragon_knight: { name: 'DRAGON KNIGHT', base: st(20, 6, 5, 5, 2, 7, 1, 7), weapons: ['LANCE'], move: 'fly', sprite: 'dragon', promotesTo: 'dragon_lord', battle: { seq: [0, 1, 2, 4], impact: 2 } },
  dragon_lord:   { name: 'DRAGON LORD', weapons: ['LANCE', 'AXE'], move: 'fly', sprite: 'dragon', gain: st(4, 2, 2, 2, 0, 2, 2, 1), battle: { seq: [0, 1, 2, 4], impact: 2 } },

  mage:          { name: 'MAGE', base: st(16, 5, 5, 6, 3, 2, 6, 5), weapons: ['MAGIC'], move: 'foot', sprite: 'mage', promotesTo: 'sage' },
  sage:          { name: 'SAGE', weapons: ['MAGIC', 'STAFF'], move: 'foot', sprite: 'sage', gain: st(3, 3, 2, 2, 0, 2, 3, 1) },

  archer:        { name: 'ARCHER', base: st(17, 5, 7, 6, 3, 4, 2, 5), weapons: ['BOW'], move: 'foot', sprite: 'archer', promotesTo: 'sniper' },
  sniper:        { name: 'SNIPER', weapons: ['BOW'], move: 'foot', sprite: 'sniper', gain: st(4, 3, 3, 1, 1, 2, 2, 1) },

  assassin:      { name: 'ASSASSIN', base: st(16, 4, 8, 9, 2, 3, 2, 6), weapons: ['SWORD'], move: 'foot', sprite: 'assassin', promotesTo: 'shadow' },
  shadow:        { name: 'SHADOW', weapons: ['SWORD', 'BOW'], move: 'foot', sprite: 'assassin', gain: st(3, 2, 3, 3, 0, 2, 2, 1) },

  cleric:        { name: 'CLERIC', base: st(15, 3, 4, 6, 6, 2, 7, 5), weapons: ['STAFF'], move: 'foot', sprite: 'cleric', promotesTo: 'bishop' },
  bishop:        { name: 'BISHOP', weapons: ['STAFF', 'MAGIC'], move: 'foot', sprite: 'bishop', gain: st(4, 3, 2, 2, 1, 2, 3, 1) },

  cavalier:      { name: 'CAVALIER', base: st(20, 6, 5, 6, 3, 6, 1, 7), weapons: ['LANCE', 'SWORD'], move: 'horse', sprite: 'cavalier', promotesTo: 'paladin' },
  paladin:       { name: 'PALADIN', weapons: ['LANCE', 'SWORD', 'AXE'], move: 'horse', sprite: 'paladin', gain: st(4, 2, 2, 2, 0, 2, 3, 1) },

  general:       { name: 'GENERAL', base: st(22, 7, 4, 2, 2, 9, 1, 4), weapons: ['LANCE', 'AXE'], move: 'armor', sprite: 'general', promotesTo: 'warden' },
  warden:        { name: 'WARDEN', weapons: ['LANCE', 'AXE', 'SWORD'], move: 'armor', sprite: 'general', gain: st(5, 2, 2, 1, 0, 3, 3, 1) },

  berserker:     { name: 'BERSERKER', base: st(22, 7, 4, 5, 1, 4, 0, 5), weapons: ['AXE'], move: 'foot', sprite: 'berserker', promotesTo: 'warlord' },
  warlord:       { name: 'WARLORD', weapons: ['AXE', 'LANCE'], move: 'foot', sprite: 'berserker', gain: st(5, 3, 2, 2, 0, 2, 2, 1) },

  swordsman:     { name: 'SWORDSMAN', base: st(18, 5, 8, 9, 3, 4, 2, 5), weapons: ['SWORD'], move: 'foot', sprite: 'samurai', promotesTo: 'swordmaster' },
  swordmaster:   { name: 'SWORDMASTER', weapons: ['SWORD'], move: 'foot', sprite: 'swordmaster', gain: st(4, 2, 3, 3, 1, 2, 2, 1) },

  halberdier:    { name: 'HALBERDIER', base: st(21, 7, 5, 4, 2, 7, 1, 5), weapons: ['LANCE', 'AXE'], move: 'armor', sprite: 'halberd', promotesTo: 'sentinel' },
  sentinel:      { name: 'SENTINEL', weapons: ['LANCE', 'AXE'], move: 'armor', sprite: 'sentinel', gain: st(5, 2, 2, 2, 0, 3, 3, 1) },

  // Quái vật
  skeleton:      { name: 'SKELETON', base: st(17, 5, 5, 6, 0, 4, 1, 5), weapons: ['SWORD', 'AXE'], move: 'foot', sprite: 'skeleton' },
  zombie:        { name: 'REVENANT', base: st(24, 6, 3, 1, 0, 3, 0, 4), weapons: ['CLAW'], move: 'foot', sprite: 'zombie' },
  cultist:       { name: 'CULTIST', base: st(16, 5, 5, 5, 0, 2, 6, 5), weapons: ['MAGIC'], move: 'foot', sprite: 'cultist' },
  wyrm:          { name: 'WYRM', base: st(26, 7, 5, 4, 0, 7, 3, 6), weapons: ['BREATH'], move: 'fly', sprite: 'wyrm' },
  watcher:       { name: 'WATCHER', base: st(18, 4, 4, 4, 0, 4, 5, 4), weapons: ['MAGIC'], move: 'fly', sprite: 'watcher' },
  warlock:       { name: 'WARLOCK', base: st(17, 5, 5, 4, 0, 3, 6, 5), weapons: ['MAGIC'], move: 'foot', sprite: 'lich' },
};
