// Sáu chiêu của mỗi môn phái. Chiêu đầu là luật gốc của phái (data/sects.js), năm chiêu sau mở dần theo số lần làm nhiệm vụ.
// Ba loại: pass (tự có tác dụng), hit (đòn đánh, bật bằng Q khi ngắm), field (nút trên bản đồ).
// note tối đa 70 chữ. Người theo phái phụ chỉ dùng được hai chiêu đầu.
import { RELICS } from './relics.js';
import { DIVINE } from './divine.js';
import { FUSIONS } from './fusions.js';
export const UNLOCK = [0, 2, 6, 11, 18, 26];
export const TWIN_ARTS = 2;
/** Bí truyền học muộn thì vào thẳng bậc cao hơn cho kịp dùng. */
export const HEAD_START = { longky: 2, thienco: 6, madao: 6, suongmon: 11 };

const base = (name, note) => ({ kind: 'base', name, note });
/** p: số cộng thêm; when: chỉ có tác dụng lúc nào (xem CASES trong Unit.js). */
const pass = (name, note, p, when) => ({ kind: 'pass', name, note, p, when });
/**
 * power: hệ số sát lực, luôn trúng. style: cách diễn (skills.js). uses: số lần mỗi trận.
 * eff: splash % lan ô cạnh, line [số ô phía sau, %], drain % hút máu, chill chậm, venom tầng độc, shove đẩy lùi, burn cháy, boon tăng sức cho mình.
 */
const hit = (name, note, power, style, eff = {}, uses = 2) => ({ kind: 'hit', name, note, power, style, eff, uses, hits: power < 1.8 ? 3 : 8 });
/**
 * aim: chọn mục tiêu ('foe' | 'ally') trong `range` ô; bỏ trống thì lấy tâm là mình. r: bán kính tác dụng quanh tâm.
 * foe: { hurt % sức đánh, chill, ice, venom, shove, boon }; ally: { heal, wall..., boon, ready, clean }; spawn: gọi quân; burn: đốt đất; ghost: ẩn mình.
 */
const field = (name, note, o, uses = 2) => ({ kind: 'field', name, note, uses, r: 0, ...o });

/** Màu và hiệu ứng khi tung chiêu: [bảng màu Fx, các hiệu ứng phủ lên mục tiêu]. */
export const ART_FX = {
  thienkiem: ['steel', ['cross', 'upslash']], longthuong: ['thunder', ['thrust', 'zap']], cuongphu: ['blood', ['cleave', 'quake']],
  thietve: ['gold', ['quake', 'rays']], quyenmon: ['fire', ['star', 'burst']], thantien: ['wind', ['thrust', 'star']],
  coquan: ['dust', ['blast', 'star']], anhmon: ['dark', ['claw', 'vortex']], nguhanh: ['fire', ['blast', 'ground']],
  thanhy: ['heal', ['halo', 'shafts']], doccoc: ['heal', ['vortex', 'spikes']], nhacphuong: ['gold', ['halo', 'star']],
  nguthu: ['blood', ['claw', 'star']], vonghon: ['dark', ['spikes', 'vortex']], longky: ['ice', ['blast', 'spikes']],
  thienco: ['holy', ['circle', 'rays']], madao: ['thunder', ['zap', 'burst']], suongmon: ['ice', ['vortex', 'spikes']],
};

export const ARTS = {
  thienkiem: [
    base('NGHE GIÓ', 'Né được đòn nào thì phản lại chí mạng.'),
    hit('NHẤT TỰ KIẾM', 'Một đường chắc trúng, sát lực ×1,4.', 1.4, 'flurry'),
    pass('TÂM KIẾM', 'TRÚNG +10, BẠO +5.', { hit: 10, crit: 5 }),
    field('KIẾM VỰC', 'NÉ +25 tới đầu lượt sau, chờ địch lao vào.', { ally: { boon: { dodge: 25 } } }),
    pass('VÔ ẢNH', 'Máu còn đầy thì sát lực +4.', { dmg: 4 }, 'full'),
    hit('VẠN KIẾM QUY TÔNG', 'Sát lực ×2,1, kiếm khí lan 50% quanh địch.', 2.1, 'flurry', { splash: 0.5 }, 1),
  ],
  longthuong: [
    base('XUYÊN LONG', 'Chạy càng xa càng đau, xuyên sang địch phía sau.'),
    hit('LONG ĐỘT', 'Sát lực ×1,3 và hất địch lùi một ô.', 1.3, 'charge', { shove: 4 }),
    pass('NGỰA KHÔNG MỎI', 'BƯỚC +1.', { mov: 1 }),
    hit('HỒI MÃ THƯƠNG', 'Sát lực ×1,3, hút 40% thành máu.', 1.3, 'charge', { drain: 40 }),
    pass('LONG UY', 'Chạy từ 3 ô trở lên thì BẠO +15.', { crit: 15 }, 'ran'),
    hit('BÁCH LONG XUYÊN', 'Sát lực ×2,1, xuyên ba ô phía sau 60%.', 2.1, 'charge', { line: [3, 0.6] }, 1),
  ],
  cuongphu: [
    base('MÁU NÓNG', 'Càng mất máu càng mạnh.'),
    hit('BỔ ĐÔI', 'Một nhát từ trên xuống, sát lực ×1,5.', 1.5, 'smash'),
    pass('KHÁT MÁU', 'Hạ được địch thì hồi 6 máu.', { feast: 6 }),
    field('GẦM THÉT', 'Địch trong 2 ô bị chậm và giảm 3 sát lực.', { r: 2, foe: { chill: true, boon: { dmg: -3 } } }),
    pass('KHÔNG NGÃ', 'Dưới nửa máu thì bớt 4 sát lực phải nhận.', { wall: 4 }, 'low'),
    hit('ĐẠI KHAI SÁT GIỚI', 'Sát lực ×2, lan 70% ra quanh địch.', 2, 'smash', { splash: 0.7 }, 1),
  ],
  thietve: [
    base('CHE CHỞ', 'Đỡ đòn thay đồng đội đứng cạnh.'),
    field('DỰNG KHIÊN', 'Mình và bạn đứng cạnh bớt 4 sát lực tới lượt sau.', { r: 1, ally: { boon: { wall: 4 } } }),
    pass('DA SẮT', 'Bớt 2 sát lực phải nhận.', { wall: 2 }),
    hit('HẤT KHIÊN', 'Sát lực ×1,2, hất lùi và làm chậm.', 1.2, 'smash', { shove: 5, chill: true }),
    pass('TƯỜNG THÀNH', 'Đầu mỗi lượt hồi 3 máu.', { regen: 3 }),
    field('THÀNH ĐỒNG', 'Cả đội trong 3 ô hồi 5 máu, bớt 6 sát lực phải nhận.', { r: 3, ally: { heal: 5, boon: { wall: 6 } } }, 1),
  ],
  quyenmon: [
    base('BĂNG QUYỀN', 'Đánh trúng thì đẩy lùi; đập vào tường đau thêm.'),
    hit('LIÊN HOÀN QUYỀN', 'Một tràng đấm, sát lực ×1,3.', 1.3, 'flurry'),
    pass('NỘI CÔNG', 'Bớt 1 sát lực phải nhận, mỗi lượt hồi 2 máu.', { wall: 1, regen: 2 }),
    field('KHÍ CÔNG', 'Địch trong 2 ô mất máu và bị thổi bay ra xa.', { r: 2, foe: { hurt: 0.4, shove: 4 } }),
    pass('QUYỀN Ý', 'BẠO +10.', { crit: 10 }),
    hit('THIÊN QUYỀN', 'Sát lực ×2,1, sóng xung lan 40% quanh địch.', 2.1, 'smash', { splash: 0.4 }, 1),
  ],
  thantien: [
    base('CANH TÊN', 'Lượt không đánh thì canh, địch vào tầm là bắn.'),
    hit('XUYÊN VÂN TIỄN', 'Sát lực ×1,3, xuyên hai ô phía sau 50%.', 1.3, 'rain', { line: [2, 0.5] }),
    pass('MẮT ƯNG', 'TRÚNG +15.', { hit: 15 }),
    field('ĐÁNH DẤU', 'Chọn một địch trong 5 ô: nhận thêm 5 sát lực lượt này.', { aim: 'foe', range: 5, foe: { boon: { wall: -5 } } }),
    pass('DỨT ĐIỂM', 'Địch dưới nửa máu thì sát lực +4.', { dmg: 4 }, 'prey'),
    hit('MƯA SAO', 'Sát lực ×2, tên rơi lan 60% quanh địch.', 2, 'rain', { splash: 0.6 }, 1),
  ],
  coquan: [
    base('TRỤ VÀ BẪY', 'Dựng trụ bắn, gài bẫy vào bốn ô quanh mình.'),
    hit('LIÊN CHÂU', 'Bắn cả ống tên, sát lực ×1,3.', 1.3, 'rain'),
    pass('GIÁP MÁY', 'Bớt 2 sát lực phải nhận.', { wall: 2 }),
    field('BOM KHÓI', 'Ném vào địch trong 4 ô: cả đám chậm và TRÚNG -20.', { aim: 'foe', range: 4, r: 1, foe: { chill: true, boon: { hit: -20 } } }),
    pass('DẦU MỠ TỐT', 'BƯỚC +1.', { mov: 1 }),
    field('PHÁO ĐÀI', 'Dựng một trụ bắn hạng nặng, hơn mình 4 cấp.', { spawn: { unit: 'gunpost', n: 1, level: 4, still: true } }, 1),
  ],
  anhmon: [
    base('PHÂN THÂN', 'Để lại hình nộm, đánh khi đang ẩn thì BẠO tăng.'),
    hit('ĐOẠT ẢNH', 'Đâm từ sau lưng, sát lực ×1,3, hút 30% máu.', 1.3, 'flurry', { drain: 30 }),
    pass('BƯỚC NHẸ', 'NÉ +10.', { dodge: 10 }),
    field('TÀNG HÌNH', 'Ẩn mình, đòn kế tiếp BẠO +30.', { ghost: true, ally: { boon: { crit: 30 }, turns: 2 } }),
    pass('SÁT Ý', 'Ra đòn trước thì sát lực +3.', { dmg: 3 }, 'first'),
    hit('VẠN ẢNH SÁT', 'Mười cái bóng cùng đâm, sát lực ×2,2.', 2.2, 'flurry', {}, 1),
  ],
  nguhanh: [
    base('ĐỔI ĐẤT', 'Đóng băng sông đầm làm cầu, hoặc phóng hỏa quanh mình.'),
    hit('HỎA LONG', 'Sát lực ×1,3, đất quanh địch bốc cháy.', 1.3, 'spell', { burn: 1 }),
    pass('ĐẤT MẸ', 'Đầu mỗi lượt hồi 3 máu.', { regen: 3 }),
    field('BĂNG PHONG', 'Chọn địch trong 4 ô: cả đám mất máu và bị chậm.', { aim: 'foe', range: 4, r: 1, foe: { hurt: 0.4, chill: true } }),
    pass('NGŨ KHÍ', 'Sát lực +2.', { dmg: 2 }),
    field('THIÊN ĐỊA BIẾN', 'Địch trong 3 ô mất nhiều máu, bị chậm, đất bốc cháy.', { r: 3, foe: { hurt: 0.7, chill: true }, burn: 2 }, 1),
  ],
  thanhy: [
    base('DIỆU THỦ', 'Chữa thêm máu, mỗi trận gọi dậy một người đã ngã.'),
    field('CAM LỘ', 'Mình và bạn trong 2 ô hồi 8 máu.', { r: 2, ally: { heal: 8 } }),
    pass('TÂM TỪ', 'Đầu mỗi lượt hồi 3 máu.', { regen: 3 }),
    field('GIẢI ĐỘC TÁN', 'Bạn trong 3 ô hết độc, hết chậm, bớt 3 sát lực phải nhận.', { r: 3, ally: { clean: true, boon: { wall: 3 } } }),
    pass('THÁNH THỂ', 'Bớt 3 sát lực phải nhận.', { wall: 3 }),
    field('VẠN HOA HỒI XUÂN', 'Cả đội ở bất cứ đâu hồi 20 máu, hết độc và chậm.', { r: 99, ally: { heal: 20, clean: true } }, 1),
  ],
  doccoc: [
    base('HẠ ĐỘC', 'Đánh trúng thì cộng dồn độc, chết thì lây.'),
    hit('ĐỘC CHÂM', 'Sát lực ×1,2, thêm hai tầng độc.', 1.2, 'rain', { venom: 2 }),
    pass('MÁU ĐỘC', 'Đánh kẻ đang trúng độc thì sát lực +3.', { dmg: 3 }, 'venom'),
    field('SƯƠNG ĐỘC', 'Chọn địch trong 4 ô: cả đám trúng hai tầng độc.', { aim: 'foe', range: 4, r: 1, foe: { venom: 2 } }),
    pass('BÁCH ĐỘC BẤT XÂM', 'Bớt 1 sát lực phải nhận, mỗi lượt hồi 2 máu.', { wall: 1, regen: 2 }),
    hit('VẠN ĐỘC XUYÊN TÂM', 'Sát lực ×1,9, bốn tầng độc, lan 30%.', 1.9, 'spell', { venom: 4, splash: 0.3 }, 1),
  ],
  nhacphuong: [
    base('TẤU NHẠC', 'Cho một đồng đội đứng cạnh đi thêm một lượt.'),
    field('CHIẾN KHÚC', 'Mình và bạn trong 2 ô sát lực +3 tới hết lượt sau.', { r: 2, ally: { boon: { dmg: 3 }, turns: 2 } }),
    pass('NHỊP CHÂN', 'BƯỚC +1.', { mov: 1 }),
    hit('SÓNG ÂM', 'Sát lực ×1,3, dội sang hai ô phía sau 50%.', 1.3, 'spell', { line: [2, 0.5] }),
    pass('HÒA ÂM', 'Bạn trong 2 ô được NÉ +10.', { aura: 10 }),
    field('THIÊN NHẠC', 'Mọi đồng đội đứng cạnh được đi thêm một lượt.', { r: 1, ally: { ready: true } }, 1),
  ],
  nguthu: [
    base('GỌI SÓI', 'Mỗi trận gọi một con sói cùng đánh.'),
    hit('NANH SÓI', 'Sát lực ×1,3, hút 30% thành máu.', 1.3, 'flurry', { drain: 30 }),
    pass('BẢN NĂNG', 'NÉ +8, BẠO +5.', { dodge: 8, crit: 5 }),
    field('TRU TRĂNG', 'Địch trong 3 ô khiếp sợ: chậm và giảm 2 sát lực.', { r: 3, foe: { chill: true, boon: { dmg: -2 } } }),
    pass('ĐẦU ĐÀN', 'Thú gọi ra mạnh hơn 3 cấp.', { pet: 3 }),
    field('BẦY SÓI', 'Gọi thêm hai con sói.', { spawn: { unit: 'wolf', n: 2, level: 0 } }, 1),
  ],
  vonghon: [
    base('GỌI HỒN', 'Dựng kẻ vừa ngã gần đó dậy đánh cho mình.'),
    hit('HỒN TRẢO', 'Sát lực ×1,3, hút 40% thành máu.', 1.3, 'spell', { drain: 40 }),
    pass('ÁO VONG', 'NÉ +8.', { dodge: 8 }),
    field('HÚT HỒN', 'Địch trong 2 ô mất máu, mình hồi 8 máu.', { r: 2, foe: { hurt: 0.4 }, self: { heal: 8 } }),
    pass('LỜI TRỐI', 'Hạ được địch thì hồi 8 máu.', { feast: 8 }),
    field('QUỶ MÔN QUAN', 'Mở cổng âm, hai hồn vệ ra đánh ba lượt.', { spawn: { unit: 'spirit', n: 2, level: 2, life: 4 } }, 1),
  ],
  longky: [
    base('CƯỠI RỒNG', 'Bay qua mọi địa hình, đòn phun tới hai ô sau.'),
    hit('BỔ NHÀO', 'Lao từ trên cao, sát lực ×1,4.', 1.4, 'charge'),
    pass('VẢY RỒNG', 'Bớt 2 sát lực phải nhận.', { wall: 2 }),
    field('PHONG BÃO', 'Vỗ cánh: địch trong 2 ô mất máu và bị thổi bay.', { r: 2, foe: { hurt: 0.4, shove: 4 } }),
    pass('MẮT RỒNG', 'TRÚNG +8, BẠO +8.', { hit: 8, crit: 8 }),
    hit('LONG TỨC', 'Sát lực ×2,1, xuyên ba ô 60%, đất cháy.', 2.1, 'spell', { line: [3, 0.6], burn: 1 }, 1),
  ],
  thienco: [
    base('QUAY NGƯỢC', 'Quay về đầu lượt này, mỗi trận một lần.'),
    hit('ĐOÁN TRƯỚC', 'Sát lực ×1,3, sau đó NÉ +20 tới lượt sau.', 1.3, 'flurry', { boon: { dodge: 20 } }),
    pass('BIẾT TRƯỚC', 'NÉ +10.', { dodge: 10 }),
    field('NGƯNG GIÂY', 'Một địch trong 3 ô đứng khựng, mất lượt. Trùm chỉ bị chậm.', { aim: 'foe', range: 3, foe: { ice: true } }),
    pass('VẬN MAY', 'BẠO +10.', { crit: 10 }),
    field('XOAY KIM', 'Một bạn trong 4 ô hồi 10 máu và được đi thêm lượt.', { aim: 'ally', range: 4, ally: { heal: 10, ready: true } }),
  ],
  madao: [
    base('CHIẾM QUYỀN', 'Chiếm một cỗ máy địch trong 3 ô tới hết trận.'),
    hit('SÉT MÃ', 'Sát lực ×1,3, giật chậm địch.', 1.3, 'spell', { chill: true }),
    pass('TƯỜNG LỬA', 'Bớt 2 sát lực phải nhận.', { wall: 2 }),
    field('NHIỄU SÓNG', 'Địch trong 3 ô bị chậm, TRÚNG -15.', { r: 3, foe: { chill: true, boon: { hit: -15 } } }),
    pass('TỐI ƯU', 'Đánh máy móc thì sát lực +5.', { dmg: 5 }, 'machine'),
    field('QUÁ TẢI', 'Địch trong 3 ô bị giật mất rất nhiều máu.', { r: 3, foe: { hurt: 0.8 } }, 1),
  ],
  suongmon: [
    base('SƯƠNG CHE', 'Bạn trong 2 ô được NÉ, đổi chỗ được với đồng đội.'),
    hit('SƯƠNG NHẬN', 'Sát lực ×1,3, làm chậm địch.', 1.3, 'flurry', { chill: true }),
    pass('SƯƠNG ẨN', 'NÉ +10.', { dodge: 10 }),
    field('GIĂNG SƯƠNG', 'Mình và bạn trong 2 ô NÉ +20 tới lượt sau.', { r: 2, ally: { boon: { dodge: 20 } } }),
    pass('HƠI LẠNH', 'Đánh kẻ đang chậm hay đóng băng thì sát lực +4.', { dmg: 4 }, 'cold'),
    field('SƯƠNG NUỐT', 'Địch trong 3 ô mất máu, bị chậm và TRÚNG -20.', { r: 3, foe: { hurt: 0.5, chill: true, boon: { hit: -20 } } }, 1),
  ],
};
/** Chiêu theo mã 'phái:số', 'divine:tướng', 'fuse:tướng', 'ride:tướng' (chiêu khi đang cưỡi thần thú), 'relic:tướng' (chiêu thần khí), hoặc null. */
export const artOf = id => { const [sect, i] = String(id).split(':'); if (sect === 'divine' && DIVINE[i]) return { kind: 'field', uses: 1, ...DIVINE[i].art, id, col: DIVINE[i].col, divine: i }; if (sect === 'ride' && DIVINE[i]?.ride) return { kind: 'field', uses: 1, ...DIVINE[i].ride, id, ride: i }; if (sect === 'fuse' && FUSIONS[i]) return { ...FUSIONS[i].art, id, col: DIVINE[i].col, fuse: i }; if (sect === 'relic' && RELICS[i]) return { ...RELICS[i].art, id, col: RELICS[i].col, relic: i }; const a = i && ARTS[sect]?.[i]; return a ? { ...a, id, sect, i: +i } : null; };
