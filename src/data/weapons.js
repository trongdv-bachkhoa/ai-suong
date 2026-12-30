// Vũ khí và vật phẩm. Thêm món mới: chép một dòng, đổi ID và chỉ số.
// type: SWORD | LANCE | AXE | BOW | MAGIC | STAFF | ITEM | CLAW, BREATH (chỉ quái vật dùng)
// icon: tên trong assets/manifest.json
// Trường tùy chọn:
//   fx: hiệu ứng khi trúng đòn (slash, fire, thunder, ice, wind, dark, holy, heal)
//   brave: đánh hai nhát liền mỗi lần ra đòn     slay: khắc chế, nhân đôi sức mạnh khi gặp loại đó (xem SLAY)
//   magic: vũ khí phép, so với KHÁNG thay vì THỦ     drain: % sát thương hút lại thành máu
//   note: dòng giải thích ở cửa hàng

import { ERA_ITEMS } from './eras.js';
import { FOE_ITEMS } from './foes.js';

/** Tầm phủ kín mọi bản đồ. */
export const ANYWHERE = 99;
const weapon = (name, type, might, hit, crit, weight, minRange, maxRange, maxUses, price, icon, extra = {}) =>
  ({ name, type, might, hit, crit, weight, minRange, maxRange, maxUses, price, icon, fx: 'slash', ...extra });
// Vũ khí của các thời đại sau nằm ở eras.js
const BRAVE = { brave: true, note: 'Đánh hai nhát liền' };
const ANTI_AIR = { slay: 'fly', note: 'Khắc quân bay' };

export const ITEMS = {
  //                         tên               loại    MẠNH TRÚNG BẠO NẶNG tầm bền giá   icon
  dagger:       weapon('ĐOẢN KIẾM',    'SWORD', 3, 105, 5, 2, 1, 1, 40, 300, 'icon_dagger_8', { note: 'Nhẹ tay, hiếm khi trượt' }),
  iron_sword:   weapon('KIẾM SẮT',     'SWORD', 5, 90, 0, 5, 1, 1, 46, 460, 'icon_sword_iron_0'),
  steel_sword:  weapon('KIẾM THÉP',    'SWORD', 8, 75, 0, 10, 1, 1, 35, 600, 'icon_sword_steel_0'),
  silver_sword: weapon('KIẾM BẠC',     'SWORD', 12, 80, 0, 8, 1, 1, 30, 1200, 'icon_sword_silver_0'),
  rapier:       weapon('LIỄU KIẾM',    'SWORD', 7, 95, 10, 5, 1, 1, 40, 1000, 'icon_rapier_1'),
  killing_edge: weapon('KIẾM TỬ THẦN', 'SWORD', 9, 75, 30, 7, 1, 1, 20, 1300, 'icon_saber_1', { note: 'Rất dễ bạo kích' }),
  armor_sword:  weapon('KIẾM PHÁ GIÁP', 'SWORD', 8, 80, 0, 11, 1, 1, 20, 1400, 'icon_sword_12', { slay: 'armor', note: 'Khắc quân mặc giáp nặng' }),
  dragon_sword: weapon('TRẢM LONG', 'SWORD', 9, 80, 0, 9, 1, 1, 20, 1500, 'icon_sword_jade_0', { slay: 'fly', note: 'Khắc rồng và quân bay' }),
  brave_sword:  weapon('SONG KIẾM',    'SWORD', 7, 75, 0, 9, 1, 1, 30, 2600, 'icon_sword_twin_2', BRAVE),
  fire_sword:   weapon('HỎA KIẾM',     'SWORD', 8, 75, 0, 8, 1, 2, 25, 2000, 'icon_sword_fire_1', { fx: 'fire', magic: true, note: 'Chém ra lửa, so với KHÁNG' }),
  ice_sword:    weapon('BĂNG KIẾM',    'SWORD', 10, 80, 5, 8, 1, 2, 20, 2600, 'icon_sword_ice_1', { fx: 'ice', magic: true, note: 'Chém ra băng, so với KHÁNG' }),
  blood_sword:  weapon('HUYẾT KIẾM',   'SWORD', 8, 75, 0, 8, 1, 1, 25, 2400, 'icon_sword_dark_0', { drain: 50, note: 'Hút nửa sát lực thành máu' }),
  holy_sword:   weapon('THÁNH KIẾM',   'SWORD', 15, 90, 10, 8, 1, 1, 30, 6000, 'icon_sword_light_0', { slay: 'undead', note: 'Khắc xương khô, thây ma, xác sống' }),

  iron_lance:   weapon('THƯƠNG SẮT',   'LANCE', 7, 80, 0, 8, 1, 1, 45, 360, 'icon_lance_iron_0'),
  steel_lance:  weapon('THƯƠNG THÉP',  'LANCE', 10, 70, 0, 13, 1, 1, 30, 480, 'icon_lance_steel_0'),
  silver_lance: weapon('THƯƠNG BẠC',   'LANCE', 13, 75, 0, 10, 1, 1, 30, 1300, 'icon_lance_silver_0'),
  javelin:      weapon('LAO NÉM',      'LANCE', 6, 65, 0, 11, 1, 2, 20, 400, 'icon_javelin_1'),
  spear:        weapon('LAO BẠC',      'LANCE', 10, 75, 5, 10, 1, 2, 20, 1900, 'icon_javelin_3', { note: 'Ném xa mà vẫn nặng đòn' }),
  trident:      weapon('ĐINH BA',      'LANCE', 9, 75, 25, 9, 1, 1, 20, 1400, 'icon_trident_1', { note: 'Rất dễ bạo kích' }),
  heavy_lance:  weapon('PHÁ GIÁP KÍCH', 'LANCE', 8, 75, 0, 13, 1, 1, 20, 1200, 'icon_halberd_2', { slay: 'armor', note: 'Khắc quân mặc giáp nặng' }),
  brave_lance:  weapon('SONG THƯƠNG',  'LANCE', 8, 70, 0, 14, 1, 1, 30, 2800, 'icon_lance_7', BRAVE),
  bolt_lance:   weapon('LÔI THƯƠNG',   'LANCE', 9, 75, 5, 9, 1, 2, 20, 2400, 'icon_staff_19', { fx: 'thunder', magic: true, note: 'Phóng ra sét, so với KHÁNG' }),
  gold_lance:   weapon('LONG THƯƠNG',  'LANCE', 16, 85, 10, 10, 1, 1, 30, 6000, 'icon_lance_gold_0', { slay: 'fly', note: 'Khắc rồng và quân bay' }),

  iron_axe:     weapon('RÌU SẮT',      'AXE', 8, 75, 0, 10, 1, 1, 45, 270, 'icon_axe_iron_0'),
  steel_axe:    weapon('RÌU THÉP',     'AXE', 11, 65, 0, 15, 1, 1, 30, 360, 'icon_axe_steel_0'),
  silver_axe:   weapon('RÌU BẠC',      'AXE', 15, 70, 0, 12, 1, 1, 30, 1300, 'icon_axe_great_3'),
  hand_axe:     weapon('RÌU NÉM',      'AXE', 7, 60, 0, 12, 1, 2, 20, 300, 'icon_axe_hand_0'),
  hammer:       weapon('BÚA CHIẾN',    'AXE', 10, 65, 0, 15, 1, 1, 20, 900, 'icon_hammer_1', { slay: 'armor', note: 'Khắc quân mặc giáp nặng' }),
  killer_axe:   weapon('RÌU TỬ THẦN',  'AXE', 11, 65, 30, 11, 1, 1, 20, 1400, 'icon_axe_red_1', { note: 'Rất dễ bạo kích' }),
  brave_axe:    weapon('SONG PHỦ',     'AXE', 9, 65, 0, 16, 1, 1, 30, 2800, 'icon_axe_great_8', BRAVE),
  gold_axe:     weapon('HOÀNG KIM PHỦ', 'AXE', 18, 75, 5, 14, 1, 1, 30, 6000, 'icon_axe_gold_0', { drain: 30, note: 'Hút một phần sát lực thành máu' }),

  iron_bow:     weapon('CUNG SẮT',     'BOW', 6, 85, 0, 5, 2, 2, 45, 540, 'icon_bow_iron_0', ANTI_AIR),
  steel_bow:    weapon('CUNG THÉP',    'BOW', 9, 70, 0, 9, 2, 2, 30, 720, 'icon_bow_steel_0', ANTI_AIR),
  silver_bow:   weapon('CUNG BẠC',     'BOW', 12, 75, 0, 7, 2, 2, 30, 1300, 'icon_bow_silver_0', ANTI_AIR),
  crossbow:     weapon('NỎ',           'BOW', 8, 80, 5, 8, 1, 2, 25, 1500, 'icon_crossbow_1', { slay: 'fly', note: 'Bắn được cả địch đứng sát' }),
  long_bow:     weapon('TRƯỜNG CUNG',  'BOW', 7, 75, 0, 10, 2, 3, 20, 1700, 'icon_bow_4', { slay: 'fly', note: 'Bắn xa ba ô' }),
  killer_bow:   weapon('CUNG TỬ THẦN', 'BOW', 9, 75, 30, 7, 2, 2, 20, 1500, 'icon_bow_2', { slay: 'fly', note: 'Rất dễ bạo kích' }),
  brave_bow:    weapon('LIÊN CHÂU', 'BOW', 7, 75, 0, 12, 2, 2, 30, 2800, 'icon_bow_1', { slay: 'fly', note: 'Bắn hai mũi liền' , brave: true }),
  jade_bow:     weapon('THẦN CUNG',    'BOW', 13, 85, 10, 8, 2, 3, 30, 6000, 'icon_bow_6', { slay: 'fly', note: 'Bắn xa ba ô, sức mạnh lớn' }),

  fire:         weapon('HỎA THUẬT',    'MAGIC', 5, 90, 0, 4, 1, 2, 40, 560, 'icon_tome_fire_0', { fx: 'fire' }),
  thunder:      weapon('LÔI THUẬT',    'MAGIC', 8, 80, 5, 6, 1, 2, 35, 700, 'icon_tome_thunder_0', { fx: 'thunder' }),
  ice:          weapon('BĂNG THUẬT',   'MAGIC', 7, 85, 15, 6, 1, 2, 25, 1100, 'icon_tome_ice_0', { fx: 'ice', note: 'Dễ bạo kích' }),
  wind:         weapon('PHONG THUẬT',  'MAGIC', 6, 95, 0, 3, 1, 2, 30, 1000, 'icon_tome_wind_0', { fx: 'wind', slay: 'fly', note: 'Khắc quân bay' }),
  shadow:       weapon('ÁM THUẬT',     'MAGIC', 7, 75, 0, 8, 1, 2, 30, 900, 'icon_tome_dark_0', { fx: 'dark' }),
  light:        weapon('QUANG THUẬT',  'MAGIC', 5, 95, 5, 4, 1, 2, 35, 800, 'icon_tome_light_0', { fx: 'holy', slay: 'undead', note: 'Khắc xương khô, thây ma, xác sống' }),
  leech:        weapon('HẤP HUYẾT',    'MAGIC', 6, 80, 0, 7, 1, 2, 20, 1900, 'icon_tome_dark_4', { fx: 'dark', drain: 50, note: 'Hút nửa sát lực thành máu' }),
  long_bolt:    weapon('THIÊN LÔI',    'MAGIC', 6, 70, 0, 12, 2, 4, 8, 1800, 'icon_scroll_3', { fx: 'thunder', note: 'Đánh xa bốn ô, ít lần dùng' }),
  inferno:      weapon('HỎA NGỤC',     'MAGIC', 13, 80, 5, 10, 1, 2, 20, 2800, 'icon_scroll_1', { fx: 'fire' }),

  spirit_blade: weapon('HỒN KIẾM', 'SWORD', 7, 90, 5, 4, 1, 1, 999, 1, 'icon_sword_light_0'),

  ...ERA_ITEMS,
  ...FOE_ITEMS,

  // Đòn của quái vật: không bị hao mòn trong thực tế vì số lần rất lớn.
  claw:         weapon('MÓNG VUỐT',         'CLAW', 6, 75, 0, 1, 1, 1, 999, 1, 'icon_glove_0'),
  fire_breath:  weapon('HƠI LỬA',  'BREATH', 7, 80, 0, 1, 1, 2, 999, 1, 'icon_gem_0', { fx: 'fire' }),

  // Trượng: might là lượng máu hồi cơ bản, cộng thêm ATK của người dùng.
  heal_staff:   weapon('TRƯỢNG CHỮA',  'STAFF', 8, 100, 0, 2, 1, 1, 30, 600, 'icon_staff_heal_1', { fx: 'heal' }),
  great_staff:  weapon('ĐẠI TRƯỢNG',   'STAFF', 18, 100, 0, 4, 1, 1, 20, 1500, 'icon_staff_20', { fx: 'heal', note: 'Hồi rất nhiều máu' }),
  far_staff:    weapon('VIỄN TRƯỢNG',  'STAFF', 6, 100, 0, 4, 1, 4, 15, 1800, 'icon_staff_21', { fx: 'heal', note: 'Chữa được người cách bốn ô' }),
  sky_staff:    weapon('THIÊN TRƯỢNG', 'STAFF', 0, 100, 0, 3, 1, ANYWHERE, 12, 2400, 'icon_staff_22', { fx: 'heal', note: 'Chữa được người ở khắp bản đồ' }),

  // Vật phẩm: use mô tả tác dụng, InventoryState và Unit.useItem đọc trường này.
  vulnerary:    { name: 'THUỐC HỒI MÁU', type: 'ITEM', maxUses: 3, price: 300, icon: 'icon_potion_amber_0', use: { heal: 10 }, note: 'Hồi 10 máu' },
  elixir:       { name: 'TIÊN DƯỢC', type: 'ITEM', maxUses: 1, price: 900, icon: 'icon_potion_purple_0', use: { heal: 99 }, note: 'Hồi đầy máu' },
  promo_seal:   { name: 'THUYẾT ẤN', type: 'ITEM', maxUses: 1, price: 2500, icon: 'icon_master_seal_0', use: { promote: true }, note: 'Đủ cấp thì thăng cấp, đổi hình dạng. Mỗi thời đại một lần' },

  // Bùa tăng chỉ số vĩnh viễn
  charm_hp:     { name: 'BÙA MÁU', type: 'ITEM', maxUses: 1, price: 2500, icon: 'icon_charm_6', use: { stat: { hp: 4 } }, note: 'Vĩnh viễn: MÁU +4' },
  charm_atk:    { name: 'BÙA CÔNG', type: 'ITEM', maxUses: 1, price: 2500, icon: 'icon_gem_3', use: { stat: { atk: 2 } }, note: 'Vĩnh viễn: CÔNG +2' },
  charm_spd:    { name: 'BÙA TỐC', type: 'ITEM', maxUses: 1, price: 2500, icon: 'icon_gem_5', use: { stat: { spd: 2 } }, note: 'Vĩnh viễn: TỐC +2' },
  charm_def:    { name: 'BÙA THỦ', type: 'ITEM', maxUses: 1, price: 2500, icon: 'icon_gem_4', use: { stat: { def: 2 } }, note: 'Vĩnh viễn: THỦ +2' },
  charm_res:    { name: 'BÙA KHÁNG', type: 'ITEM', maxUses: 1, price: 2500, icon: 'icon_gem_7', use: { stat: { res: 2 } }, note: 'Vĩnh viễn: KHÁNG +2' },
};

// Tam giác vũ khí: khóa thắng giá trị.
export const TRIANGLE = { SWORD: 'AXE', AXE: 'LANCE', LANCE: 'SWORD' };
export const TRIANGLE_BONUS = { hit: 15, dmg: 1 };
// Vũ khí khắc chế được cộng thêm chừng này lần sức mạnh.
export const SLAY_BONUS = 1;
export const SLAY = { fly: 'quân bay', armor: 'giáp nặng', undead: 'xác sống' };
