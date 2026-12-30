// Nhân vật. Chỉ số thật = base của lớp + bonus + phần tăng theo level (growth %).
// face: chân dung 48x48 trong manifest. bag: tối đa 5 món, món vũ khí dùng được đầu tiên là món trang bị.
// element (phe địch): hệ của lính và trùm, luật giống phe ta (data/elements.js). Phe ta lấy ở HOME_ELEMENT rồi đổi được ở trại.
// ai (phe địch): advance = chủ động tiến công, guard = chỉ đánh khi có mục tiêu trong tầm, hold = đứng yên giữ chỗ

import { ERA_UNITS } from './eras.js';
import { FOE_UNITS } from './foes.js';

const g = (hp, atk, skl, spd, lck, def, res) => ({ hp, atk, skl, spd, lck, def, res });

export const UNITS = {
  // ----- Phe ta -----
  accor: { name: 'ACCOR', class: 'lord', level: 9, face: 'face_king_0', bonus: { hp: 1, lck: 2 }, growth: g(85, 50, 55, 60, 50, 35, 25), bag: ['iron_lance', 'rapier', 'iron_axe', 'vulnerary'] },
  sisa:  { name: 'SISA', class: 'cleric', level: 7, face: 'face_cleric_0', bonus: { res: 1 }, growth: g(55, 45, 45, 45, 70, 15, 60), bag: ['heal_staff', 'light', 'sky_staff', 'vulnerary'] },
  dean:  { name: 'DEAN', class: 'archer', level: 8, face: 'face_archer_0', bonus: { skl: 1 }, growth: g(70, 45, 65, 50, 40, 25, 20), bag: ['iron_bow', 'steel_bow', 'vulnerary'] },
  lucas: { name: 'LUCAS', class: 'cavalier', level: 8, face: 'face_knight_0', bonus: { def: 1 }, growth: g(80, 50, 45, 45, 35, 40, 15), bag: ['iron_lance', 'iron_sword', 'javelin', 'vulnerary'] },
  silke: { name: 'SILKE', class: 'mage', level: 8, face: 'face_mage_0', bonus: { atk: 1 }, growth: g(55, 60, 50, 50, 40, 15, 50), bag: ['fire', 'thunder', 'vulnerary'] },

  rina:  { name: 'RINA', class: 'swordsman', level: 9, face: 'face_redhead_0', bonus: { atk: 1 }, growth: g(65, 45, 60, 65, 40, 20, 20), bag: ['killing_edge', 'iron_sword', 'vulnerary'] },
  boren: { name: 'BOREN', class: 'halberdier', level: 11, face: 'face_veteran_0', bonus: { hp: 1 }, growth: g(85, 55, 40, 30, 25, 50, 15), bag: ['steel_axe', 'iron_lance', 'vulnerary'] },

  spirit: { name: 'HỒN VỆ', class: 'spirit', level: 1, face: null, growth: g(60, 40, 45, 45, 20, 30, 25), bag: ['spirit_blade'], ai: 'advance' },

  // ----- Phe địch -----
  garm:    { name: 'GARM', class: 'general', level: 11, element: 'demon', face: 'face_blackknight_0', boss: true, bonus: { hp: 7, skl: 3, spd: 1, res: 2 }, growth: g(80, 45, 45, 25, 20, 40, 20), bag: ['steel_axe', 'javelin'], ai: 'hold' },
  gatekeeper: { name: 'VỆ BINH', class: 'general', level: 7, face: 'face_blackknight_0', growth: g(70, 40, 35, 20, 10, 40, 10), bag: ['iron_lance'], ai: 'hold' },
  vesna:   { name: 'VESNA', class: 'dragon_knight', level: 7, element: 'frost', face: 'face_dragoness_0', growth: g(70, 45, 40, 40, 20, 35, 15), bag: ['iron_lance'], ai: 'guard' },
  rokh:    { name: 'ROKH', class: 'berserker', level: 7, element: 'demon', face: 'face_barbarian_0', growth: g(80, 45, 35, 40, 10, 20, 10), bag: ['iron_axe', 'hand_axe'], ai: 'advance' },
  nyx:     { name: 'NYX', class: 'assassin', level: 8, element: 'shadow', face: 'face_assassin_0', growth: g(55, 40, 50, 55, 20, 20, 15), bag: ['iron_sword'], ai: 'advance' },
  bowman:  { name: 'XẠ THỦ', class: 'archer', level: 5, face: 'face_ranger_0', growth: g(60, 40, 45, 40, 10, 20, 10), bag: ['iron_bow'], ai: 'guard' },
  hexer:   { name: 'PHÁP SƯ', class: 'mage', level: 7, element: 'thunder', face: 'face_cultist_0', growth: g(50, 45, 40, 40, 10, 10, 45), bag: ['fire'], ai: 'guard' },
  watcher: { name: 'MẮT QUỶ', class: 'watcher', level: 7, face: null, growth: g(65, 40, 40, 30, 0, 25, 35), bag: ['shadow'], ai: 'advance' },

  // Màn 2
  bones:   { name: 'XƯƠNG KHÔ', class: 'skeleton', level: 9, face: null, growth: g(60, 45, 40, 45, 0, 25, 10), bag: ['iron_sword'], ai: 'advance' },
  corpse:  { name: 'THÂY MA', class: 'zombie', level: 9, face: null, growth: g(90, 50, 30, 15, 0, 20, 5), bag: ['claw'], ai: 'advance' },
  acolyte: { name: 'TÀ SƯ', class: 'cultist', level: 9, element: 'shadow', face: 'face_cultist_0', growth: g(50, 45, 45, 40, 0, 15, 45), bag: ['shadow'], ai: 'guard' },
  stalker: { name: 'SÁT THỦ', class: 'assassin', level: 9, element: 'shadow', face: 'face_rogue_0', growth: g(55, 45, 50, 55, 20, 20, 15), bag: ['steel_sword'], ai: 'advance' },
  morva:   { name: 'MORVA', class: 'cultist', level: 13, element: 'shadow', face: 'face_vampire_0', boss: true, bonus: { hp: 12, def: 4, skl: 2, spd: 1 }, growth: g(75, 45, 50, 45, 20, 30, 50), bag: ['shadow'], ai: 'hold' },
  // Màn 3
  boneguard: { name: 'VỆ CỐT', class: 'skeleton', level: 11, element: 'frost', face: null, growth: g(70, 45, 45, 45, 0, 35, 15), bag: ['steel_sword'], ai: 'guard' },
  reaver:  { name: 'CỐT PHỦ', class: 'skeleton', level: 10, element: 'demon', face: null, growth: g(70, 50, 40, 40, 0, 25, 10), bag: ['iron_axe', 'hand_axe'], ai: 'advance' },
  priest:  { name: 'TÀ TẾ', class: 'cultist', level: 10, face: 'face_cultist_0', growth: g(55, 50, 45, 40, 0, 15, 50), bag: ['shadow'], ai: 'guard' },
  gazer:   { name: 'MẮT QUỶ', class: 'watcher', level: 11, element: 'thunder', face: null, growth: g(65, 45, 40, 30, 0, 30, 40), bag: ['thunder'], ai: 'guard' },
  wyrm:    { name: 'HẮC LONG', class: 'wyrm', level: 12, face: null, growth: g(80, 45, 45, 35, 0, 35, 25), bag: ['fire_breath'], ai: 'guard' },
  varkas:  { name: 'VARKAS', class: 'warlock', level: 15, element: 'shadow', face: 'face_lich_0', boss: true, bonus: { hp: 9, def: 4, skl: 2, spd: 2, lck: 4 }, growth: g(80, 50, 50, 40, 20, 35, 45), bag: ['shadow', 'thunder'], ai: 'hold' },

  // Cổng Thời Đại
  ...ERA_UNITS,
  ...FOE_UNITS,
};
