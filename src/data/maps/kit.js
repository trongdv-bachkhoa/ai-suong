// Đồ dùng chung để viết màn từ chương 4. Mẫu các trường: xem chapter1.js, chapter2.js.
// Trường thêm: era (thời đại), base (ô lót dưới nhà, đồn, rương), foeLevel (cấp địch), boost (chỉ số cộng cho địch),
// teach (bí truyền học được khi thắng), towns {at, tax} (thành chiếm được, đóng thuế mỗi lượt), barrage (pháo ngắm trước một lượt),
// rules {support: bắn yểm trợ, gravity: trọng lực thấp}, choice (lựa chọn sau trận), guests (người phải bảo vệ), talk.loop (lời mở màn thêm khi chơi vòng lặp 2).
export const map = rows => rows.map(r => [...r]);
export const at = (unit, ...xy) => xy.map(([x, y, extra]) => ({ unit, x, y, ...extra }));
const TEAM = ['accor', 'lucas', 'rina', 'boren', 'dean', 'silke', 'sisa'];
/** Đội hình theo thứ tự accor, lucas, rina, boren, dean, silke, sisa; null là vắng mặt. Lucas, Silke chỉ có mặt nếu đã được tha. */
export const squad = (...spots) => TEAM.flatMap((unit, i) => (spots[i] ? [{ unit, x: spots[i][0], y: spots[i][1], ...(unit === 'rina' ? { optional: true } : {}) }] : []));
export const spared = who => s => s[who] !== 'kill';
const DEATH = { type: 'death', unit: 'accor' };
const POTIONS = ['vulnerary', 'elixir', 'promo_seal', 'charm_hp', 'charm_atk', 'charm_spd', 'charm_def', 'charm_res'];
const ARMS = {
  1: ['silver_sword', 'killing_edge', 'brave_sword', 'fire_sword', 'ice_sword', 'blood_sword', 'armor_sword', 'silver_lance', 'spear', 'trident', 'brave_lance', 'bolt_lance', 'gold_lance', 'silver_axe', 'hammer', 'killer_axe', 'brave_axe', 'gold_axe', 'silver_bow', 'crossbow', 'long_bow', 'killer_bow', 'brave_bow', 'jade_bow', 'ice', 'light', 'leech', 'long_bolt', 'inferno', 'great_staff', 'far_staff', 'sky_staff'],
  2: ['saber', 'tachi', 'pike', 'handcannon', 'musket', 'flask', 'lamplight', 'brave_sword', 'gold_lance', 'gold_axe', 'jade_bow', 'inferno', 'long_bolt', 'great_staff', 'far_staff', 'sky_staff'],
  3: ['tacblade', 'monoblade', 'bikelance', 'minigun', 'sniper', 'flamer', 'syringe', 'brave_sword', 'gold_lance', 'gold_axe', 'jade_bow', 'inferno', 'long_bolt', 'great_staff', 'far_staff', 'sky_staff'],
  4: ['beamsword', 'neonblade', 'beamlance', 'rocketfist', 'railgun', 'chip', 'nanolight', 'brave_bow', 'gold_axe', 'inferno', 'long_bolt', 'great_staff', 'far_staff', 'sky_staff'],
  5: ['starsword', 'oniblade', 'dragonlance', 'moonhammer', 'starbow', 'blackhole', 'sunlight', 'inferno', 'long_bolt', 'great_staff', 'far_staff', 'sky_staff'],
};
const FIELD = { 1: ['silver_sword', 'silver_lance', 'silver_axe', 'silver_bow'], 2: ['pike', 'handcannon', 'musket', 'flask'], 3: ['bikelance', 'minigun', 'sniper', 'flamer'], 4: ['beamlance', 'rocketfist', 'railgun', 'chip'], 5: ['dragonlance', 'moonhammer', 'starbow', 'blackhole'] };
/** Sức cộng thêm cho địch từng màn, chỉnh bằng máy tự chơi (tests/balance.js) để càng về sau càng khó. */
export const FORCE = { 3: 1.9, 4: 0.4, 5: 3.0, 6: 9.4, 7: 9.6, 8: 11.5, 9: 11.2, 10: 9.5, 11: 9.1, 12: 11.8, 13: 12.6, 14: 13.6, 15: 12.4, 16: 11.8, 17: 12, 18: 11.2, 19: 9.4, 20: 10.6, 21: 13.5, 22: 16, 23: 22, 24: 18, 25: 16, 26: 19, 27: 20.5, 28: 17, 29: 15, 30: 12, 31: 25.5, 32: 24.3, 33: 29.2, 34: 23.5, 35: 19.5, 36: 25, 37: 25, 38: 24.5, 39: 21, 40: 17 };
export const force = (s, wall = 0.5) => ({ levels: Math.round(s * 0.4), bonus: { hp: Math.round(s * (wall < 0.5 ? 1.9 : 1.6)), atk: Math.round(s * 0.8), skl: Math.round(s * 0.8), spd: Math.round(s * 0.3), def: Math.round(s * wall), res: Math.round(s * wall) }, boss: { hp: Math.round(s * 1.5) } });
/** Dựng một màn: n là số thứ tự, era là thời đại (1 thì không ghi vào màn). */
export function chapter(n, era, o) {
  return {
    id: `chapter${n}`, title: `CHƯƠNG ${n}`, gold: 4000 + n * 600, music: 'map', events: {}, lose: DEATH, ...(era > 1 ? { era } : {}), boost: force(FORCE[n] || 0, n > 20 ? 0.28 : 0.5),   // Phần 2: địch dày máu hơn, bớt giáp, để đòn nào cũng thấy đã
    market: [...ARMS[era], ...POTIONS], shop: [...FIELD[era], 'great_staff', 'vulnerary', 'elixir'], ...o,
  };
}
