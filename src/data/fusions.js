// Hợp thể: tướng đầy nộ nhập làm một với thần thú của mình trong FUSE_TURNS lượt, mỗi màn một lần, không mất lượt đi.
// forms: tên năm dáng theo thời đại (tối đa 16 chữ), cùng thứ tự với hàng trong assets/era/f<e>.png (tools/era/fusesheet.py).
// p: sức cộng khi đang hợp thể (tên khóa như nội công), mỗi thời đại sau mạnh thêm FUSE_GROW. gain: hai dòng ngắn cho cảnh hợp thể.
// art: chiêu riêng, dùng một lần trong lúc hợp thể, cùng cách khai với chiêu `hit` trong arts.js. note tối đa 3 dòng 36 chữ.
import { beastOf } from './divine.js';

export const FUSE_TURNS = 3, FUSE_HEAL = 0.3, FUSE_GROW = 0.15;
const art = (name, note, power, style, fx, eff) => ({ kind: 'hit', uses: 1, hits: 8, name, note, power, style, fx, eff });

export const FUSIONS = {
  accor: {
    forms: ['LONG ĐẾ TẬP SỰ', 'LONG VƯƠNG BIỂN', 'CHIẾN LONG THÉP', 'LONG ĐẾ SỐ', 'THIÊN LONG ĐẾ'], p: { dmg: 4, wall: 3 },
    cry: 'Một mình ta là vua. Có ngươi, ta là bão.',
    art: art('LONG ĐẾ TRẢM TRỜI', 'Sát lực ×2,2, lan 50% sang địch đứng cạnh.', 2.2, 'flurry', ['thunder', ['zap', 'cross']], { splash: 0.5 }),
  },
  dean: {
    forms: ['XẠ THỦ LÔNG VŨ', 'VUA GIÓ BIỂN', 'ĐẠI BÀNG THÉP', 'THIÊN NHÃN SỐ', 'THIÊN VŨ THẦN'], p: { hit: 20, crit: 10, dmg: 2 },
    cry: 'Ngươi là cánh, ta là mắt. Bắn thôi.',
    art: art('VẠN VŨ XUYÊN MÂY', 'Sát lực ×2,2, xuyên 60% qua ba ô phía sau.', 2.2, 'rain', ['wind', ['star', 'thrust']], { line: [3, 0.6] }),
  },
  silke: {
    forms: ['NỮ HOÀNG RẮN', 'XÀ HẬU BIỂN SÂU', 'XÀ HẬU ĐỘC KHÍ', 'XÀ HẬU DỮ LIỆU', 'CỬU XÀ HẬU'], p: { dmg: 3, feast: 8 },
    cry: 'Chín cái đầu, chín cuốn sách. Đọc cùng lúc nhé.',
    art: art('CỬU XÀ PHỆ NHẬT', 'Sát lực ×2, bốn tầng độc, làm chậm, lan 40%.', 2, 'spell', ['dark', ['vortex', 'spikes']], { venom: 4, chill: true, splash: 0.4 }),
  },
  lucas: {
    forms: ['NHÂN MÃ XANH', 'NHÂN MÃ SÓNG', 'NHÂN MÃ LỬA', 'NHÂN MÃ QUANG', 'NHÂN MÃ SAO'], p: { dodge: 15, dmg: 2, mov: 1 },
    cry: 'Khoan, chân của ta đâu? À, giờ có bốn cái rồi!',
    art: art('KỲ LÂN ĐẠP LÔI', 'Sát lực ×2,2, xuyên 60% qua hai ô, làm chậm.', 2.2, 'charge', ['holy', ['thrust', 'rays']], { line: [2, 0.6], chill: true }),
  },
  rina: {
    forms: ['BẠCH HỔ NỮ', 'HỔ TƯỚNG BIỂN', 'HỔ CƯA MÁY', 'HỔ BÓNG ĐÊM', 'CỬU KIẾM HỔ'], p: { crit: 20, dmg: 3 },
    cry: 'Vồ trước, chém sau. Lần này là cùng lúc.',
    art: art('NGHÌN VUỐT HỔ THẦN', 'Sát lực ×2,5, hút lại 40% thành máu.', 2.5, 'flurry', ['blood', ['claw', 'cross']], { drain: 40 }),
  },
  boren: {
    forms: ['TƯỢNG VƯƠNG ĐÁ', 'TƯỢNG VƯƠNG', 'TƯỢNG XA THÉP', 'TƯỢNG CƠ GIÁP', 'TƯỢNG THẦN'], p: { wall: 6, dmg: 2 },
    cry: 'Giờ thì ai xô ai nào?',
    art: art('TƯỢNG THẦN SẬP TRỜI', 'Sát lực ×2,2, lan 60%, đẩy lùi kẻ đứng gần.', 2.2, 'smash', ['dust', ['quake', 'blast']], { splash: 0.6, shove: 6 }),
  },
  sisa: {
    forms: ['LẠC NỮ', 'LẠC NỮ VÀNG', 'LẠC NỮ CỨU HỘ', 'LẠC NỮ QUANG', 'NHẬT NỮ THẦN'], p: { mend: 8, regen: 5, wall: 3 },
    cry: 'Trống đã điểm. Mọi người đứng gần ta nào.',
    art: art('LẠC HỒNG RỌI SÁNG', 'Sát lực ×1,8, bạn trong 3 ô hồi 12 máu.', 1.8, 'spell', ['heal', ['shafts', 'halo']], { mend: 12 }),
  },
  young: {
    forms: ['NGHÊ TƯỚNG', 'NGHÊ VƯƠNG', 'NGHÊ PHÁO', 'NGHÊ QUANG ĐẾ', 'NGHÊ THẦN'], p: { dmg: 3, wall: 4 },
    cry: 'Ngươi giữ cổng. Ta giữ người. Ai qua nổi?',
    art: art('NGHÊ THẦN ĐẠP CỔNG', 'Sát lực ×2,3, lan 40%, làm chậm kẻ trúng.', 2.3, 'flurry', ['ice', ['cross', 'quake']], { splash: 0.4, chill: true }),
  },
  mai: {
    forms: ['PHỤNG NHI', 'PHỤNG NỮ', 'PHỤNG CƠ', 'PHỤNG NEON NỮ', 'MINH PHỤNG HẬU'], p: { dodge: 12, dmg: 3, crit: 8 },
    cry: 'Cháu lên trước nhé! Ai mỏi thì bám đuôi!',
    art: art('PHỤNG HOÀNG LAO NHẬT', 'Sát lực ×2,3, xuyên 60% qua ba ô phía sau.', 2.3, 'charge', ['fire', ['burst', 'thrust']], { line: [3, 0.6] }),
  },
  mistking: {
    forms: ['RÙA NHÂN', 'QUY VƯƠNG', 'PHÁO ĐÀI SƯƠNG', 'QUY GIÁP SỐ', 'THIÊN THU VƯƠNG'], p: { wall: 5, regen: 4, dmg: 2 },
    cry: 'Ba trăm năm. Giờ mới có người chờ ta.',
    art: art('THIÊN THU VÙI LẤP', 'Sát lực ×2, ba tầng độc, chậm, hút lại 30%.', 2, 'spell', ['dark', ['vortex', 'spikes']], { venom: 3, chill: true, drain: 30 }),
  },
};
/** Dạng hợp thể đang mang của u ({...FUSIONS, id, form 0..4, col}), null nếu không hợp thể. */
export const fuseOf = u => { const b = u.fused > 0 ? beastOf(u) : null; return b && { ...FUSIONS[b.id], id: b.id, form: b.form, col: b.col }; };
/** Dạng sẽ có nếu u hợp thể lúc này. */
export const fusionOf = u => fuseOf({ ...u, fused: 1 });
export const fuseVal = (f, key) => (f?.p[key] ? Math.floor(f.p[key] * (key === 'mov' ? 1 : 1 + FUSE_GROW * f.form)) : 0);
