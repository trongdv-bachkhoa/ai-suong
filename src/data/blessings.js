// Phúc lành của Tháp vô tận: qua mỗi tầng chọn một trong ba. p: cộng cho cả đội (khóa như perk trong Unit.js), chồng được nhiều lần.
// now: dùng một lần, xem World.bless. max: số lần nhận tối đa. need: chỉ hiện khi có lý do.
const gift = (name, icon, note, o) => ({ name, icon, note, max: 9, ...o });
export const BLESSINGS = {
  blade: gift('LỬA TRÊN LƯỠI', 'icon_sword_fire_0', 'Cả đội thêm 2 sát lực.', { p: { dmg: 2 } }),
  scale: gift('VẢY RỒNG', 'icon_shield_0', 'Cả đội bớt 2 đau mỗi đòn.', { p: { wall: 2 } }),
  hawk: gift('MẮT ƯNG', 'icon_ring_0', 'Trúng +10, bạo kích +8.', { p: { hit: 10, crit: 8 }, max: 5 }),
  wind: gift('CHÂN GIÓ', 'icon_feather_0', 'Đi thêm 1 ô, né +5.', { p: { mov: 1, dodge: 5 }, max: 2 }),
  spring: gift('SUỐI NGẦM', 'icon_potion_blue_0', 'Đầu mỗi lượt hồi 4 máu.', { p: { regen: 4 }, max: 4 }),
  hunger: gift('KHÁT CHIẾN', 'icon_axe_red_0', 'Hạ gục một địch thì hồi 7 máu.', { p: { feast: 7 }, max: 4 }),
  ember: gift('THAN HỒNG', 'icon_torch_0', 'Vào tầng có sẵn thêm 25 nộ.', { rage: 25, max: 4 }),
  heart: gift('TIM SẮT', 'icon_charm_0', 'Mỗi người thêm 6 máu tối đa.', { now: 'hp' }),
  drill: gift('THẦY NGHIÊM', 'icon_scroll_0', 'Mỗi người lên ngay 1 cấp.', { now: 'level' }),
  purse: gift('KHO CŨ', 'icon_gold_bag_0', 'Mỗi người 1 thuốc, +2000 vàng.', { now: 'loot' }),
  recall: gift('TIẾNG GỌI', 'icon_medal_0', 'Mọi người đã ngã quay lại đội.', { now: 'recall', need: w => (w.state.fallen || []).length > 0 }),
};
export const BLESS_IDS = Object.keys(BLESSINGS);
