// Trang bị mặc trên người: mũ, giáp, nhẫn. Mỗi khổng lồ giữ một bộ ba món; mặc hai món rồi ba món cùng bộ thì mở thêm sức.
// p: cộng cho người mặc, cùng tên khóa với nội công của phái (xem perk trong core/Unit.js). price: món thường mua được ở trại.
export const GEAR_SLOTS = ['helm', 'armor', 'ring'];
export const SLOT_NAMES = { helm: 'MŨ', armor: 'GIÁP', ring: 'NHẪN' };
/** Bảng màu vẽ biểu tượng: viền tối, thân, sáng, ngọc. */
export const SETS = {
  titan1: { name: 'BỘ SƠN THẠCH', col: '#ffcf6a', pal: ['#3a332c', '#8a7a66', '#c8b89a', '#ffb02a'], two: { wall: 1 }, three: { regen: 3, wall: 1 }, rebirth: true, note: 'Đủ bộ: mỗi trận một lần, đòn chí mạng chỉ làm còn 1 máu.' },
  titan2: { name: 'BỘ HẢI VƯƠNG', col: '#7ee8f4', pal: ['#0e2a3a', '#2a7a94', '#7ed8e0', '#ffd84a'], two: { hit: 8 }, three: { feast: 8, dmg: 2 }, note: 'Đủ bộ: hạ một quân địch là hồi máu lớn.' },
  titan3: { name: 'BỘ LÒ THÉP', col: '#ff9a5a', pal: ['#24180f', '#5e6a72', '#a8b4bc', '#ff5a1a'], two: { dmg: 1 }, three: { dmg: 2, crit: 6 }, rage: 50, note: 'Đủ bộ: vào trận đã có sẵn nửa thanh nộ.' },
  titan4: { name: 'BỘ ĐIỆN QUANG', col: '#8af0ff', pal: ['#120c34', '#3a3488', '#6ad8ff', '#ff5ac8'], two: { dodge: 6 }, three: { mov: 1, dodge: 6 }, note: 'Đủ bộ: đi xa thêm một ô.' },
  titan5: { name: 'BỘ NUỐT SAO', col: '#d8a8ff', pal: ['#160828', '#5a2a94', '#c8a0ff', '#fff3a8'], two: { feast: 6 }, three: { dmg: 3, wall: 2, crit: 6 }, note: 'Đủ bộ: mạnh nhất, vừa đau vừa cứng.' },
};
const wear = (slot, name, p, o = {}) => ({ slot, name, p, ...o });
export const GEARS = {
  leather_helm: wear('helm', 'MŨ DA', { dodge: 3 }, { price: 500 }), iron_helm: wear('helm', 'MŨ SẮT', { wall: 1 }, { price: 1200 }),
  leather_armor: wear('armor', 'ÁO DA', { dodge: 5 }, { price: 700 }), chain_armor: wear('armor', 'GIÁP XÍCH', { wall: 1, hit: 3 }, { price: 1500 }),
  bronze_ring: wear('ring', 'NHẪN ĐỒNG', { hit: 5 }, { price: 500 }), ruby_ring: wear('ring', 'NHẪN NGỌC', { crit: 4 }, { price: 1200 }),
  titan1_helm: wear('helm', 'MŨ ĐÁ NÚI', { wall: 1, regen: 1 }, { set: 'titan1' }), titan1_armor: wear('armor', 'GIÁP VÁCH ĐÁ', { wall: 2 }, { set: 'titan1' }), titan1_ring: wear('ring', 'NHẪN MẮT ĐÁ', { regen: 2 }, { set: 'titan1' }),
  titan2_helm: wear('helm', 'MŨ VỎ THUYỀN', { hit: 8 }, { set: 'titan2' }), titan2_armor: wear('armor', 'GIÁP VẢY SÓNG', { wall: 1, dodge: 5 }, { set: 'titan2' }), titan2_ring: wear('ring', 'NHẪN XÚC TU', { feast: 5 }, { set: 'titan2' }),
  titan3_helm: wear('helm', 'MŨ ỐNG KHÓI', { crit: 5 }, { set: 'titan3' }), titan3_armor: wear('armor', 'GIÁP LÒ NUNG', { wall: 2 }, { set: 'titan3' }), titan3_ring: wear('ring', 'NHẪN THAN ĐỎ', { dmg: 2 }, { set: 'titan3' }),
  titan4_helm: wear('helm', 'MŨ NEON', { hit: 10 }, { set: 'titan4' }), titan4_armor: wear('armor', 'GIÁP LƯỚI SỐ', { dodge: 9, wall: 1 }, { set: 'titan4' }), titan4_ring: wear('ring', 'NHẪN MẠCH ĐIỆN', { crit: 7 }, { set: 'titan4' }),
  titan5_helm: wear('helm', 'MŨ GAI SAO', { crit: 7, hit: 5 }, { set: 'titan5' }), titan5_armor: wear('armor', 'GIÁP HƯ KHÔNG', { wall: 3 }, { set: 'titan5' }), titan5_ring: wear('ring', 'NHẪN LỖ ĐEN', { dmg: 3 }, { set: 'titan5' }),
};
export const GEAR_IDS = Object.keys(GEARS);
export const SHOP_GEAR = GEAR_IDS.filter(id => GEARS[id].price);
export const PLAIN_PAL = { leather_helm: ['#2e1a10', '#8a5530', '#c88a52', '#e8c88a'], iron_helm: ['#20242e', '#707a90', '#b8c2d4', '#4a8cff'], leather_armor: ['#2e1a10', '#7a4a2a', '#b87a48', '#e8c88a'], chain_armor: ['#20242e', '#667086', '#aab4c8', '#c8d4f4'], bronze_ring: ['#3a200c', '#b06a2a', '#f0b060', '#ffe0a0'], ruby_ring: ['#3a2a08', '#d8a020', '#ffe07a', '#ff3a5a'] };
/** Tên ngắn và giá trị của từng khóa, để chọn đồ tốt nhất và hiện chữ. */
export const GEAR_TEXT = { dmg: 'SÁT LỰC', wall: 'BỚT ĐAU', hit: 'TRÚNG', crit: 'BẠO', dodge: 'NÉ', regen: 'HỒI/LƯỢT', feast: 'HÚT MÁU', mov: 'BƯỚC' };
export const GEAR_WORTH = { dmg: 5, wall: 5, hit: 0.7, crit: 1.2, dodge: 1, regen: 2, feast: 1.2, mov: 12 };

const wearing = u => (u.gear && u.team === 'player' && !u.guest ? GEAR_SLOTS.map(s => u.gear[s]).filter(id => GEARS[id]) : []);
/** Đếm số món cùng bộ của một danh sách mã món. */
const tally = ids => ids.reduce((n, id) => { const { set } = GEARS[id]; if (set) n[set] = (n[set] || 0) + 1; return n; }, {});
/** Tổng cộng của một danh sách món, kể cả sức của bộ. */
export function sumOf(ids) {
  const out = {}, add = p => { for (const k in p) out[k] = (out[k] || 0) + p[k]; };
  for (const id of ids) add(GEARS[id].p);
  for (const [set, n] of Object.entries(tally(ids))) { if (n >= 2) add(SETS[set].two); if (n >= 3) add(SETS[set].three); }
  return out;
}
export const gearVal = (u, key) => (u.gear ? sumOf(wearing(u))[key] || 0 : 0);
export const gearSum = u => sumOf(wearing(u));
/** Bộ đang mặc nhiều món nhất: { id, n } hoặc null. */
export function setOf(u) { const [top] = Object.entries(tally(wearing(u))).sort((a, b) => b[1] - a[1]); return top ? { id: top[0], n: top[1] } : null; }
export const fullSet = u => { const s = setOf(u); return s?.n === 3 ? SETS[s.id] : null; };
