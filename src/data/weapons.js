// Vũ khí và vật phẩm. Thêm món mới: chép một dòng, đổi ID và chỉ số.
// type: SWORD | LANCE | AXE | BOW | MAGIC | STAFF | ITEM | CLAW, BREATH (chỉ quái vật dùng)
// icon: tên trong assets/manifest.json; fx: hiệu ứng khi trúng đòn (slash, fire, thunder, dark, holy, heal)

const weapon = (name, type, might, hit, crit, weight, minRange, maxRange, maxUses, price, icon, fx = 'slash') =>
  ({ name, type, might, hit, crit, weight, minRange, maxRange, maxUses, price, icon, fx });

export const ITEMS = {
  //                         tên            loại    MT  HIT CRT WT  tầm  bền giá   icon
  iron_sword:   weapon('KIẾM SẮT',   'SWORD', 5, 90, 0, 5, 1, 1, 46, 460, 'icon_sword_iron_0'),
  steel_sword:  weapon('KIẾM THÉP',  'SWORD', 8, 75, 0, 10, 1, 1, 35, 600, 'icon_sword_steel_0'),
  silver_sword: weapon('KIẾM BẠC', 'SWORD', 12, 80, 0, 8, 1, 1, 30, 1200, 'icon_sword_silver_0'),
  rapier:       weapon('LIỄU KIẾM',       'SWORD', 7, 95, 10, 5, 1, 1, 40, 1000, 'icon_rapier_1'),
  killing_edge: weapon('KIẾM TỬ THẦN', 'SWORD', 9, 75, 30, 7, 1, 1, 20, 1300, 'icon_saber_1'),

  iron_lance:   weapon('THƯƠNG SẮT',   'LANCE', 7, 80, 0, 8, 1, 1, 45, 360, 'icon_lance_iron_0'),
  steel_lance:  weapon('THƯƠNG THÉP',  'LANCE', 10, 70, 0, 13, 1, 1, 30, 480, 'icon_lance_steel_0'),
  javelin:      weapon('LAO NÉM',      'LANCE', 6, 65, 0, 11, 1, 2, 20, 400, 'icon_javelin_1'),

  iron_axe:     weapon('RÌU SẮT',     'AXE', 8, 75, 0, 10, 1, 1, 45, 270, 'icon_axe_iron_0'),
  steel_axe:    weapon('RÌU THÉP',    'AXE', 11, 65, 0, 15, 1, 1, 30, 360, 'icon_axe_steel_0'),
  hand_axe:     weapon('RÌU NÉM',     'AXE', 7, 60, 0, 12, 1, 2, 20, 300, 'icon_axe_hand_0'),

  iron_bow:     weapon('CUNG SẮT',     'BOW', 6, 85, 0, 5, 2, 2, 45, 540, 'icon_bow_iron_0'),
  steel_bow:    weapon('CUNG THÉP',    'BOW', 9, 70, 0, 9, 2, 2, 30, 720, 'icon_bow_steel_0'),

  fire:         weapon('HỎA THUẬT',         'MAGIC', 5, 90, 0, 4, 1, 2, 40, 560, 'icon_tome_fire_0', 'fire'),
  thunder:      weapon('LÔI THUẬT',      'MAGIC', 8, 80, 5, 6, 1, 2, 35, 700, 'icon_tome_thunder_0', 'thunder'),
  shadow:       weapon('ÁM THUẬT',       'MAGIC', 7, 75, 0, 8, 1, 2, 30, 900, 'icon_tome_dark_0', 'dark'),
  light:        weapon('QUANG THUẬT',        'MAGIC', 4, 95, 5, 4, 1, 2, 35, 600, 'icon_tome_light_0', 'holy'),

  silver_lance: weapon('THƯƠNG BẠC', 'LANCE', 13, 75, 0, 10, 1, 1, 30, 1300, 'icon_lance_silver_0'),
  silver_bow:   weapon('CUNG BẠC',   'BOW', 12, 75, 0, 7, 2, 2, 30, 1300, 'icon_bow_silver_0'),

  // Đòn của quái vật: không bị hao mòn trong thực tế vì số lần rất lớn.
  claw:         weapon('MÓNG VUỐT',         'CLAW', 6, 75, 0, 1, 1, 1, 999, 1, 'icon_glove_0'),
  fire_breath:  weapon('HƠI LỬA',  'BREATH', 7, 80, 0, 1, 1, 2, 999, 1, 'icon_gem_0', 'fire'),

  // Trượng: might là lượng máu hồi cơ bản, cộng thêm ATK của người dùng.
  heal_staff:   weapon('TRƯỢNG CHỮA',   'STAFF', 8, 100, 0, 2, 1, 1, 30, 600, 'icon_staff_heal_1', 'heal'),

  // Vật phẩm: use mô tả tác dụng, InventoryState và Unit.useItem đọc trường này.
  vulnerary:    { name: 'THUỐC HỒI MÁU', type: 'ITEM', maxUses: 3, price: 300, icon: 'icon_potion_amber_0', use: { heal: 10 }, note: 'Hồi 10 máu' },
  elixir:       { name: 'TIÊN DƯỢC', type: 'ITEM', maxUses: 1, price: 900, icon: 'icon_potion_purple_0', use: { heal: 99 }, note: 'Hồi đầy máu' },
  promo_seal:   { name: 'THUYẾT ẤN', type: 'ITEM', maxUses: 1, price: 2500, icon: 'icon_master_seal_0', use: { promote: true }, note: 'Dùng từ Lv10: thăng cấp, đổi hình dạng, thêm tuyệt chiêu mới' },
};

// Tam giác vũ khí: khóa thắng giá trị.
export const TRIANGLE = { SWORD: 'AXE', AXE: 'LANCE', LANCE: 'SWORD' };
export const TRIANGLE_BONUS = { hit: 15, dmg: 1 };
