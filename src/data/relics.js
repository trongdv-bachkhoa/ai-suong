// Thần khí: mỗi tướng một món, nhận được khi xong nhiệm vụ riêng (data/maps/trials.js), theo chủ suốt đời và tự đổi dáng cùng lúc với thần thú.
// Không nằm trong túi, không hao mòn, cầm vũ khí nào thì sức của nó cũng có tác dụng.
// forms: tên theo năm thời đại, tối đa 18 chữ, cùng thứ tự với năm ô trong assets/relics.png (tools/relics.py).
// p: sức cộng theo dáng (tên khóa như nội công, xem perk trong Unit.js). gain: chữ cho từng khóa.
// art: chiêu thần khí, khai như chiêu `hit` trong arts.js, dùng xong nghỉ RELIC_REST lượt. note tối đa 3 dòng 36 chữ.
// lore: chuyện của món này, mỗi câu tối đa 4 dòng 35 chữ. oath: câu tướng nói lúc cầm lên.
import { DIVINE, beastOf } from './divine.js';

export const RELIC_REST = 4;
export const RELIC_GAIN = { dmg: 'Sát lực', hit: 'Trúng', crit: 'Bạo', dodge: 'Né', wall: 'Bớt đau', mend: 'Chữa thêm', regen: 'Mỗi lượt hồi', feast: 'Hạ địch hồi', aura: 'Bạn gần né' };
const art = (name, note, power, eff) => ({ kind: 'hit', uses: 1, hits: 8, style: 'flurry', name, note, power, eff });

export const RELICS = {
  accor: {
    name: 'GƯƠM THUẬN THIÊN', forms: ['GƯƠM THUẬN THIÊN', 'GƯƠM VUA BIỂN', 'GƯƠM RỒNG THÉP', 'GƯƠM QUANG TỬ', 'GƯƠM NGÂN HÀ'], col: '#6fd0ff', sfx: 'roar',
    p: { dmg: [1, 2, 2, 3, 4], crit: [3, 4, 5, 6, 8] },
    art: art('THUẬN THIÊN TRẢM', 'Sát lực ×1,9, kiếm khí xuyên 50% qua ba ô phía sau.', 1.9, { line: [3, 0.5] }),
    lore: ['Lưỡi gươm kéo lên từ lưới một người đánh cá, chuôi gươm nằm trên ngọn đa. Ghép lại thì vừa như in.', 'Vị vua đầu tiên mượn nó để giữ nước. Mượn thì phải trả, nên không ai được giữ nó cho riêng mình.'],
    oath: 'Cha giữ cây cầu này đủ rồi. Từ đây để con.',
  },
  dean: {
    name: 'NỎ LIÊN CHÂU', forms: ['NỎ LIÊN CHÂU', 'NỎ CÁNH VÀNG', 'NỎ ĐẠN LỬA', 'NỎ LƯỢNG TỬ', 'NỎ BẢY SAO'], col: '#ffc060', sfx: 'slice',
    p: { hit: [5, 8, 10, 12, 15], crit: [3, 4, 6, 8, 10] },
    art: art('MƯA TÊN CỔ LOA', 'Sát lực ×1,7, tên rơi 60% lên mọi địch đứng cạnh.', 1.7, { splash: 0.6 }),
    lore: ['Rùa Vàng cho vua một chiếc móng để làm lẫy. Một phát bắn ra, trăm mũi tên bay.', 'Rồi lẫy nỏ bị đánh tráo, thành mất trong một đêm. Từ đó Rùa Vàng canh chiếc móng thật, chờ một người biết giữ.'],
    oath: 'Ta chẳng có gì để khoe. Nên cũng chẳng ai lừa được ta.',
  },
  silke: {
    name: 'SÁCH ƯỚC', forms: ['SÁCH ƯỚC', 'SÁCH TRĂNG BẠC', 'SÁCH THÉP ĐEN', 'SÁCH MẠNG LƯỚI', 'SÁCH TINH TÚ'], col: '#c890ff', sfx: 'void',
    p: { dmg: [1, 2, 2, 3, 4], regen: [1, 1, 1, 2, 2] },
    art: art('TRANG CUỐI CÙNG', 'Sát lực ×1,7, ba tầng độc và làm chậm.', 1.7, { venom: 3, chill: true }),
    lore: ['Cuốn sách mở ra toàn giấy trắng. Người ta bảo ước gì thì chữ hiện lên điều ấy.', 'Nhưng mỗi điều ước lấy đi một trang ký ức. Người viết gần hết sách đã quên mất tên mình.'],
    oath: 'Ta không ước gì cả. Ta chỉ muốn đọc xem ngươi là ai.',
  },
  lucas: {
    name: 'GIÁO TRE NGÀ', forms: ['GIÁO TRE NGÀ', 'GIÁO TRE BẠC', 'GIÁO NGỰA SẮT', 'GIÁO TIA CHỚP', 'GIÁO TRỜI XANH'], col: '#ff9a5a', sfx: 'boom',
    p: { wall: [1, 1, 2, 2, 3], dmg: [1, 1, 1, 2, 2] },
    art: art('NHỔ TRE PHÁ GIẶC', 'Sát lực ×1,8, xuyên 50% qua hai ô, hất địch lùi.', 1.8, { line: [2, 0.5], shove: 4 }),
    lore: ['Cậu bé làng Phù Đổng ba tuổi chưa nói một câu. Câu đầu tiên của cậu là xin đi đánh giặc.', 'Roi sắt gãy, cậu nhổ bụi tre bên đường đánh tiếp. Tre ấy cháy sém mà không chết, đến giờ vẫn vàng.'],
    oath: 'Nếu giáo gãy thì ta cũng nhổ tre. Miễn là không chạy.',
  },
  rina: {
    name: 'SONG GƯƠM MÊ LINH', forms: ['SONG GƯƠM MÊ LINH', 'SONG GƯƠM SÓNG ĐỎ', 'SONG GƯƠM VUỐT HỔ', 'SONG GƯƠM NEON', 'SONG GƯƠM SAO ĐÔI'], col: '#ff6a7a', sfx: 'claw',
    p: { crit: [5, 6, 8, 10, 12], dodge: [3, 4, 5, 6, 8] },
    art: art('MÊ LINH TRẢM', 'Sát lực ×2,1, hút 30% thành máu.', 2.1, { drain: 30 }),
    lore: ['Hai chị em phất cờ ở Mê Linh, sáu mươi lăm thành cùng đứng dậy trong một mùa trăng.', 'Hai thanh gươm rèn chung một lò. Tách ra thì chúng im lặng, đặt cạnh nhau thì chúng ngân.'],
    oath: 'Ta quen đánh một mình. Từ nay chắc phải học lại.',
  },
  boren: {
    name: 'BÚA THẠCH SANH', forms: ['BÚA THẠCH SANH', 'BÚA GỐC ĐA VÀNG', 'BÚA LÒ THÉP', 'BÚA PHẢN LỰC', 'BÚA ĐỘI TRỜI'], col: '#ffb060', sfx: 'heavy',
    p: { dmg: [1, 2, 2, 3, 4], wall: [1, 1, 1, 2, 2] },
    art: art('BÚA BỔ CHẰN TINH', 'Sát lực ×1,9, chấn động lan 50% quanh địch, đẩy lùi.', 1.9, { splash: 0.5, shove: 5 }),
    lore: ['Chàng đốn củi dưới gốc đa chỉ có một cây búa cha để lại. Chằn tinh trăm phép, vẫn thua cây búa ấy.', 'Công thì người khác nhận, chàng chỉ cười rồi về gốc đa. Cây búa nằm lại trong hang, chưa ai nhấc nổi.'],
    oath: 'Không cần ai kể công. Ta với ngươi biết là đủ.',
  },
  sisa: {
    name: 'GẬY SINH TỬ', forms: ['GẬY SINH TỬ', 'GẬY MẶT TRỜI', 'GẬY THÉP TRẮNG', 'GẬY QUANG PHỔ', 'GẬY THÁI DƯƠNG'], col: '#ffe08a', sfx: 'rise',
    p: { mend: [3, 4, 5, 7, 9], regen: [1, 1, 2, 2, 3] },
    art: art('MỘT GẬY SINH TỬ', 'Sát lực ×1,6. Bạn trong 3 ô hồi 8 máu.', 1.6, { mend: 8 }),
    lore: ['Cây gậy có hai đầu. Trỏ đầu sinh thì người chết sống lại, trỏ đầu tử thì kẻ sống lìa đời.', 'Chàng trai nghèo ở bãi Tự Nhiên đi khắp nơi cứu người, và chỉ dùng đầu tử đúng một lần.'],
    oath: 'Ta mong cả đời không phải xoay đầu bên kia.',
  },
  young: {
    name: 'CỜ LAU', forms: ['CỜ LAU TẬP TRẬN', 'CỜ XANH VƯỢT SÔNG', 'CỜ THÉP', 'CỜ ÁNH SÁNG', 'CỜ MỘT NHÀ'], col: '#8fd0ff', sfx: 'rise',
    p: { aura: [5, 6, 8, 10, 12], dmg: [1, 1, 2, 2, 3] },
    art: art('PHẤT CỜ LAU', 'Sát lực ×1,8, làm chậm. Mình thêm 3 sát lực, bớt 3 đau.', 1.8, { chill: true, boon: { dmg: 3, wall: 3 } }),
    lore: ['Bọn trẻ chăn trâu bẻ bông lau làm cờ, lấy thung lũng làm trận địa. Đứa cầm cờ sau này gom mười hai sứ quân về một mối.', 'Lá cờ ấy không dọa được ai. Nó chỉ cho người đi lạc biết phải chạy về phía nào.'],
    oath: 'Ai lạc thì cứ nhìn lên. Ta đứng dưới lá cờ này.',
  },
  mai: {
    name: 'THƯƠNG LẠC HỒNG', forms: ['THƯƠNG LẠC HỒNG', 'THƯƠNG CÁNH VÀNG', 'THƯƠNG LÒ LỬA', 'THƯƠNG HỒNG NGOẠI', 'THƯƠNG BÌNH MINH'], col: '#ffa05a', sfx: 'rise',
    p: { dmg: [1, 1, 2, 3, 3], feast: [3, 4, 5, 6, 8] },
    art: art('LỬA LẠC HỒNG', 'Sát lực ×1,8, đốt cháy quanh địch. Bạn trong 3 ô hồi 5.', 1.8, { burn: 1, mend: 5 }),
    lore: ['Trăm quả trứng nở ra trăm người con, nửa lên núi, nửa xuống biển. Mẹ giữ lại một vỏ trứng còn ấm.', 'Vỏ trứng ấy khảm vào cổ thương. Đêm nào dài quá, nó tự đỏ lên như gọi mặt trời dậy.'],
    oath: 'Con đi xa lắm rồi mẹ ơi. Mà vẫn thấy ấm.',
  },
  mistking: {
    name: 'ẤN NGÀN NĂM', forms: ['ẤN NGÀN NĂM', 'ẤN VÀNG RÙA NGỌC', 'ẤN PHÁO ĐÀI', 'ẤN MÃ KHÓA', 'ẤN THIÊN THU'], col: '#b89aff', sfx: 'heavy',
    p: { wall: [1, 2, 2, 3, 3], dmg: [1, 1, 2, 2, 3] },
    art: art('ĐÓNG ẤN NGÀN NĂM', 'Sát lực ×1,8, hai tầng độc, làm chậm, lan 40%.', 1.8, { venom: 2, chill: true, splash: 0.4 }),
    lore: ['Con ấn này đóng lên lệnh dựng sương. Mực đỏ là máu của chính người ra lệnh.', 'Ba trăm năm sau, mặt ấn vẫn còn ướt. Nó chờ một mệnh lệnh khác để đóng lên.'],
    oath: 'Lệnh cuối cùng của ta: trả lại trời xanh.',
  },
};
export const RELIC_IDS = Object.keys(RELICS);
/** Dáng của thần khí theo chủ: cùng nhịp với thần thú; vào màn lẻ mà chưa có thần thú thì theo thời đại. */
const formOf = u => beastOf(u)?.form ?? (DIVINE[u.defId].grow ? 4 : Math.max(0, (u.era || 1) - 1));
/** Thần khí đang theo u ({...RELICS, id, form 0..4}), null nếu chưa có. */
export const relicOf = u => (u.relic && u.team === 'player' && !u.guest && RELICS[u.defId] ? { ...RELICS[u.defId], id: u.defId, form: formOf(u) } : null);
export const relicVal = (u, key) => { const r = relicOf(u); return r?.p[key]?.[r.form] || 0; };
export const gainText = (r, form) => Object.entries(r.p).map(([k, v]) => `${RELIC_GAIN[k]} +${v[form]}`).join(', ');
