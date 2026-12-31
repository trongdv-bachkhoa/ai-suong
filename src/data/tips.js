// Lời nhắc cho người mới, hiện ngay trên bản đồ. Mỗi lời hiện một lần, xong một hành động là không nhắc lại.
// Thứ tự là độ ưu tiên. when(m): m là MapState; at(m): ô cần chỉ mũi tên; text tối đa 3 dòng, 36 chữ mỗi dòng.
import { UNITS } from './units.js';
import { distance } from '../core/Grid.js';
import { forecast } from '../core/Combat.js';
import { sealOf, staffOf } from '../core/Unit.js';
import { beastOf } from './divine.js';

export const TIP_COLS = 36;

const idle = m => m.mode === 'idle' && m.world.state.phase === 'player';
const ours = m => m.world.team('player');
const hurt = m => ours(m).find(u => u.hp < u.stats.hp * 0.5);
const rager = m => m.world.team('enemy').find(u => u.fury);
const healer = m => ours(m).find(staffOf);
const waiting = m => ours(m).find(u => !u.acted);
const ready = m => ours(m).find(u => !u.acted && sealOf(u));
const house = m => {
  const e = Object.entries(m.world.chapter.events).find(([k, e]) => e.type === 'village' && !m.world.state.done[k]);
  if (!e) return null;
  const [x, y] = e[0].split(',').map(Number);
  return { x, y };
};
const aiming = m => m.mode === 'target' && m.targetKind === 'attack';
const versus = m => {
  const u = m.selected, t = m.targets[m.targetIndex];
  return forecast(u, t, m.world.ground(u), m.world.ground(t), distance(u, t)).a;
};

export const TIPS = [
  // Ba bước đầu tiên
  { id: 'pick', when: m => idle(m) && waiting(m), at: waiting, text: m => `Bấm vào ${waiting(m).name} để chọn. Dùng bàn phím thì phím mũi tên để tới, Z để chọn.` },
  { id: 'reach', when: m => m.mode === 'move' && m.lens, text: () => 'Ô ĐỎ là chỗ món này đánh tới được sau khi đi. Ô VÀNG là tầm đánh nếu đứng tại ô đang trỏ.' },
  { id: 'step', when: m => m.mode === 'move', text: () => 'Ô XANH là chỗ đi được, ô ĐỎ là chỗ đánh tới. Chọn ô xanh để đi. Bấm vũ khí ở trên (Q) để xem tầm.' },
  { id: 'act', when: m => m.mode === 'menu' && m.selected, text: m => (m.foesInRange(m.selected).length ? 'Có địch trong tầm! Chọn TẤN CÔNG. Muốn đi lại thì bấm X.' : 'Chưa có địch trong tầm thì chọn ĐỢI. Muốn đi lại thì bấm X.') },
  { id: 'stance', when: m => m.mode === 'move' && m.selected && !m.selected.guest && m.arms?.length > 1 && m.world.state.turn > 1, text: () => 'Đổi vũ khí là đổi thế đánh, ai cũng có thế riêng. Bấm món khác ở trên (Q), luật của thế ghi ngay dưới.' },
  { id: 'ride', when: m => m.mode === 'move' && m.selected && !m.selected.ride && m.world.state.turn > 1 && m.world.canRide(m.selected), text: m => `Bấm nút CƯỠI ${beastOf(m.selected).ride.mount} bên trái: ra trận trên lưng thần thú, đi xa hơn và có thêm chiêu riêng.` },
  { id: 'fuse', when: m => m.mode === 'menu' && m.selected && m.world.canFuse(m.selected), text: m => `Nộ đã đầy! Chọn HỢP THỂ để ${m.selected.name} nhập với thần thú trong 3 lượt, mà vẫn được đánh tiếp.` },
  { id: 'barrel', when: m => m.mode === 'menu' && m.selected && m.menu?.items.some(i => i.value === 'blast'), text: () => 'Thùng nổ trong tầm! Chọn BẮN NỔ THÙNG để hất cả đám đứng sát nó. Coi chừng người mình.' },
  // Khi ngắm
  { id: 'skill', when: m => aiming(m) && m.canSkill() && !m.useSkill, text: () => 'Thanh nộ đã đầy! Bấm Q (TAB) hoặc bấm vào thanh đỏ để BẬT tuyệt chiêu, rồi Z để đánh.' },
  { id: 'art', when: m => aiming(m) && m.moves().length && !m.useSkill, text: () => 'Ô màu có số là chiêu môn phái, số là lượt còn lại. Bấm vào ô (hoặc Q) để bật, rồi Z để đánh.' },
  { id: 'aim', when: aiming, text: () => 'SÁT LỰC là máu sẽ mất, TRÚNG là tỉ lệ đánh trúng. Bấm biểu tượng hoặc ◄ ► đổi vũ khí, Z để đánh.' },
  { id: 'triangle', when: m => aiming(m) && versus(m)?.tri, text: () => '▲ là lợi thế, ▼ là bất lợi: KIẾM thắng RÌU, RÌU thắng THƯƠNG, THƯƠNG thắng KIẾM.' },
  // Chuyện gấp
  { id: 'fury', when: m => idle(m) && rager(m), at: rager, text: m => `${rager(m).name} sẽ tung tuyệt chiêu ở đòn kế tiếp. Lùi người yếu ra xa, ai đứng gần thì hồi đầy máu.` },
  { id: 'hurt', when: m => idle(m) && hurt(m), at: hurt, text: m => {
    const u = hurt(m), h = healer(m);
    return h && h !== u ? `${u.name} sắp gục! Đưa ${h.name} tới cạnh rồi chọn CHỮA TRỊ, hoặc uống thuốc trong TÚI ĐỒ.` : `${u.name} sắp gục! Lùi ra xa địch, hoặc uống thuốc trong TÚI ĐỒ.`;
  } },
  { id: 'seal', when: m => idle(m) && ready(m), at: ready, text: m => `${ready(m).name} dùng được THUYẾT ẤN. Chọn người này rồi chọn THĂNG CẤP để đổi hình dạng.` },
  // Nhịp của một lượt
  { id: 'next', when: idle, at: waiting, text: () => 'Mỗi lượt ai cũng được đi một lần, đi rồi thì xám màu. Bấm Q (TAB) để tới người kế tiếp.' },
  { id: 'end', when: idle, text: () => 'Bấm vào ô trống để mở menu: HẾT LƯỢT, xem vùng nguy hiểm, tua nhanh, tắt tiếng.' },
  { id: 'goal', when: m => idle(m) && m.world.state.turn > 1, text: m => `Mục tiêu: ${m.world.chapter.win.text}. ${UNITS[m.world.chapter.lose.unit]?.name || 'ACCOR'} ngã là thua, đừng để đi một mình!` },
  { id: 'inspect', when: m => idle(m) && m.world.state.turn > 1, text: () => 'Bấm vào một tên địch để xem nó đi và đánh tới đâu. Bấm lần nữa để xem chỉ số.' },
  { id: 'village', when: m => idle(m) && m.world.state.turn > 1 && house(m), at: house, text: () => 'Đưa một người vào đứng trên ô này rồi chọn GHÉ THĂM, sẽ có quà.' },
];

/** Các trang của màn CÁCH CHƠI. Dòng bắt đầu bằng # là tiêu đề. */
export const PAGES = [
  ['# ĐIỀU KHIỂN',
    'Chuột hoặc ngón tay: bấm để chọn. Bấm thẳng vào địch để tự tới và ngắm.',
    'Mũi tên: di chuyển con trỏ', 'Z / Enter: chọn', 'X / Esc: quay lại', 'Q / TAB: người kế tiếp, bật tuyệt chiêu khi ngắm',
    '# MỘT LƯỢT', 'Trước khi đi, bấm vào vũ khí ở góc trên để xem tầm của nó.', 'Mỗi người đi rồi làm một việc: đánh, chữa trị, dùng đồ hoặc đợi. Đi hết thì tới lượt địch.', 'Người cầm trượng chữa được cho bạn và cho chính mình.'],
  ['# TRÊN ĐIỆN THOẠI', 'Chạm vào đâu là chọn đó. Trượt ngón tay trên bản đồ để kéo xem chỗ khác.', 'Trên bảng lệnh: đặt ngón tay xuống, trượt tới dòng cần chọn rồi nhấc lên.',
    'OK là chọn, X là quay lại, TAB là người kế tiếp hoặc bật tuyệt chiêu.', '# CÀI RA MÀN HÌNH CHÍNH', 'Ở màn hình đầu, chọn CÀI GAME để cài và tải trọn game. Mất mạng vẫn chơi được.'],
  ['# GIAO TRANH',
    'KIẾM > RÌU > THƯƠNG > KIẾM. Bên thắng thế đánh đau và trúng hơn.',
    'Bên bị đánh sẽ đánh trả nếu với tới. Cung và phép đánh được từ xa.',
    'TỐC cao hơn nhiều thì đánh hai lần.',
    '# TUYỆT CHIÊU', 'Đánh và bị đánh làm đầy thanh nộ. Đầy rồi thì bật khi ngắm.',
    'Trùm còn nửa máu sẽ cuồng nộ và cũng có tuyệt chiêu.', 'Từ lượt 2, mỗi lính có một chiêu. Bấm vào địch để xem.'],
  ['# CHỈ SỐ',
    'CÔNG: sức đánh. BẠO: tỉ lệ bạo kích', 'THỦ: đỡ vũ khí. KHÁNG: đỡ phép', 'KHÉO: dễ trúng. NÉ: dễ tránh đòn', 'TỐC: đánh hai lần. MAY: tránh bạo kích', 'BƯỚC: số ô đi được',
    '# TRẠI QUÂN', 'Giữa các màn: mua bán, cất đồ vào kho, đổi đồ cho nhau.',
    '# LỚN MẠNH', 'Đánh và chữa trị để lên cấp. Từ Lv10, dùng THUYẾT ẤN để thăng cấp, có hình dạng và tuyệt chiêu mới.',
    'Đứng trên RỪNG, ĐỒN, CỔNG để đỡ đòn tốt hơn.'],
  ['# THĂNG BẬC', 'Sang mỗi thời đại mới, từng tướng thăng thêm được một bậc bằng THUYẾT ẤN.', 'Cần Lv14 ở thời Đại Hải, Lv18 thời Hiện Đại, Lv21 thời Máy Móc, Lv24 thời Tinh Tú.', 'Lên bậc thì có vương miện và hào quang của thời đó, chỉ số tăng, tuyệt chiêu mạnh hơn.', 'Ở trại, dòng THĂNG BẬC hiện ra khi có người đủ cấp. Chưa có ấn thì mua luôn tại đó.'],
  ['# THẾ ĐÁNH', 'Lúc chọn chỗ đi, bấm vũ khí ở góc trên (hoặc Q) là đổi thế.',
    'ACCOR: KIẾM né là phản đòn, RÌU xuyên giáp, THƯƠNG lên ngựa.', 'LUCAS: THƯƠNG lao xa, KIẾM né, RÌU phá giáp.', 'DEAN: cung thường, bắn tỉa, bắn gần, đoản đao.',
    'SILKE: lửa lan, sét bạo kích, phép khác đỡ đòn.', 'SISA: sách phép hút máu, trượng thêm giáp.', 'RINA: kiếm sắc BẠT ĐAO, kiếm khác LIÊN ĐAO.', 'BOREN: RÌU xuyên giáp, THƯƠNG đỡ, KIẾM chắc tay.'],
  ['# SÁU HỆ', 'SƯƠNG: làm chậm rồi đóng băng.', 'LÔI: sét nhảy sang địch bên cạnh.', 'BÓNG TỐI: khó trúng, hút máu, tàng hình khi không giao tranh.', 'ÁC MA: rất đau nhưng tự mất máu, tung tuyệt chiêu thì hóa quỷ.', 'THÁNH QUANG: đỡ đau, hồi máu cho cả nhóm.', 'TRIỆU HỒI: gọi cận vệ hồn, mỗi trận một lần.',
    '# CỔNG THỜI ĐẠI', 'Bốn trận ở bốn thời đại sau, vào từ THỬ THÁCH. Không ảnh hưởng ván đang chơi.'],
  ['# MƯỜI TÁM MÔN PHÁI', 'Vào trại, chọn HỆ & PHÁI, bấm trang MÔN PHÁI. Đổi tự do.',
    'Mỗi phái có sáu chiêu: nội công tự có tác dụng, đòn đánh bật khi ngắm (Q), phép nằm trên menu.', 'Làm nhiệm vụ của phái, tung chiêu và thắng trận để học thêm chiêu. Bấm vào phái để xem cả sáu.', 'Sáu bí truyền phải học được trong truyện.', 'Từ phần Thống Nhất, mỗi người có thêm một phái phụ. Có cặp phái mở ra hợp kích.'],
  ['# BẢN ĐỒ SỐNG', 'Thùng nổ: bắn từ xa hoặc đánh lửa, sét bên cạnh. Ai đứng sát đều đau, địch cũng biết bắn.', 'Lửa: đốt cây và cầu, lan sang ô bên cạnh mỗi lượt. Lửa rừng không chừa ai.',
    'Cầu cháy hết thì sập, bốn lượt sau mới dựng lại. Ai đứng trên cầu sẽ rơi.', 'Băng: nước đóng băng ba lượt, đi qua được. Băng cũng dập lửa.', 'Sét: truyền sang mọi kẻ địch gần đó cùng đứng cạnh nước hoặc trên sàn neon.', 'Đẩy lùi địch xuống nước, dung nham hay vào thùng nổ thì đau hơn nhiều.'],
  ['# CHIẾN TRƯỜNG MỚI', 'Thành: đứng lên để chiếm, mỗi lượt thu thuế.', 'Ô đỏ nhấp nháy: pháo sắp rơi, tránh ra trước khi hết lượt.', 'Bàn phím máy: đứng lên rồi CHIẾM QUYỀN MÁY để mở cửa hoặc đổi phe trụ bắn.',
    'Cổng tím: bước vào cổng này, ra ở cổng kia.', '# LỰA CHỌN', 'Tha hay giết một kẻ thua trận sẽ đổi đội hình và cái kết. Phần 1 có ba kết, Phần 2 và 3 có hai.'],
  ['# THẦN THÚ', 'Bảy thần thú quy phục bảy tướng, từ màn 1 tới màn 7. Rồng Thần theo Accor trước tiên.', 'Mỗi con chỉ theo một chủ, cộng sức cho chủ và tự tiến hóa khi sang thời đại mới.',
    'Chọn THẦN THÚ trong bảng lệnh để gọi nó giáng thế, mỗi màn một lần cho mỗi tướng.', 'Vào trại, chọn ĐỒNG HÀNH để xem đủ năm hình dạng.'],
  ['# ĐẤU THẦN THÚ', 'Từ màn 2, trùm cuồng nộ sẽ thả thú khổng lồ ra thách đấu, mỗi màn một lần.', 'Hai con ra miếng cùng lúc: VỒ thắng GẦM, GẦM thắng THỦ, THỦ thắng VỒ.', 'Nhìn điệu bộ con thú để đoán miếng của nó. Thỉnh thoảng nó lừa.',
    'Bấm đúng lúc hai vòng tròn khít nhau: đánh đau hơn, bị đánh nhẹ hơn. Ô có ▲ là miếng sở trường.', 'Thắng thì trùm choáng, mất lượt kế. Thua thì chủ bị thương, thần thú nghỉ hết màn.'],
  ['# TRỢ TƯỚNG', 'Hạ trùm xong, có người xin theo. Thu nhận hay để đi lấy vàng là tùy bạn. Tất cả có chín người.', 'Vào trại, chọn ĐỒNG HÀNH rồi TRỢ TƯỚNG để mang một người theo trận tới.',
    'Mỗi người có sức riêng và mang theo tuyệt chiêu của mình. Đánh xong một màn thì nghỉ một màn.', 'Cùng đánh và còn đứng vững thì thân thiết hơn: chiêu mạnh thêm, có chuyện để kể ở trại.'],
  ['# TÌNH ĐỒNG ĐỘI', 'Có mười hai cặp tướng. Đứng sát nhau lúc hết lượt, chữa cho nhau, hoặc đánh khi có nhau bên cạnh thì thân hơn.',
    'Ba bậc: MỚI QUEN dễ trúng, dễ né. BẠN BÈ mở đòn đánh đôi. TRI KỶ thì xông ra thường hơn, đau hơn.', 'Trái tim trên đầu ai là người đó đang sát cánh với tướng bạn chọn.', 'Mỗi lần lên bậc có một chuyện riêng. Vào trại, chọn ĐỒNG HÀNH rồi ĐỒNG ĐỘI để nghe.'],
  ['# KINH THÀNH', 'Từ màn 6, vào trại chọn KINH THÀNH để xây sáu công trình bằng vàng, mỗi cái ba tầng.', 'LÒ RÈN và TƯỜNG THÀNH: cả đội đánh đau hơn, chịu đòn tốt hơn. VÕ ĐÀI: vào trận có sẵn nộ.',
    'VƯỜN THÚ: thần thú khỏe hơn khi đấu tay đôi. HỌC VIỆN: học chiêu nhanh hơn. CHỢ LỚN: thu thuế sau mỗi màn.', 'Tầng 3 mở từ thời Hiện Đại. Thành thay hình dạng theo từng thời đại.'],
  ['# TỔNG LỰC', 'Thanh vàng dưới số lượt đầy dần khi cả đội đánh, đỡ đòn và chữa cho nhau. Đầy rồi thì bấm vào nó, hoặc bấm ô trống rồi chọn TỔNG LỰC.',
    'Cả đội cùng tung một đòn vào mọi quân địch, mỗi trận một lần, không mất lượt của ai. Trùm chỉ mất nhiều nhất ba phần mười máu và không gục vì nó.', 'Mỗi thời đại một kiểu: hồi máu, làm chậm, đánh đau hơn, làm tê liệt, hoặc cho cả đội đi thêm lần nữa.'],
  ['# KHỔNG LỒ', 'Từ màn 2, vào trại chọn KHỔNG LỒ. Mỗi thời đại có một con, mỗi con săn được một lần trước mỗi màn. Thua thì về trại, không mất gì.',
    'Còn tay thì lõi được che, đánh vào ít đau. Chặt cả hai tay thì nó choáng một lượt và lõi lộ ra.', 'Ô ĐỎ là chỗ nó sắp giáng xuống khi hết lượt bạn. Đưa tướng ra khỏi đó, hoặc chặt đúng cái tay đang giơ lên để hủy đòn.',
    'Lõi còn nửa máu thì tay mọc lại và quân tới thêm. Chặt lần nữa là xong.'],
  ['# TRANG BỊ', 'Mỗi tướng mặc một mũ, một giáp, một nhẫn. Vào trại chọn TRANG BỊ. Bấm TỰ MẶC thì game chọn món tốt nhất đội đang có.',
    'Đồ thường mua bằng vàng. Mỗi lần hạ một con KHỔNG LỒ thì chắc chắn rơi một món trong bộ của nó.', 'Hai món cùng bộ thì được cộng thêm, đủ ba món thì mở sức riêng và người tỏa sáng khi giao tranh.'],
  ['# LÒ RÈN', 'Thắng mỗi màn nhặt được thép sao. Vào trại chọn LÒ RÈN để rèn vũ khí lên ba bậc: mạnh hơn, trúng hơn, không hao mòn nữa.',
    'Đủ ba bậc thì gọi một trong sáu linh: HỎA mạnh thêm, LÔI dễ bạo kích, BĂNG làm chậm, HUYẾT hút máu, PHONG đánh xa hơn, KIM xuyên giáp.', 'Sang thời đại mới, bậc rèn và linh truyền sang vũ khí mới.'],
  ['# CHINH PHẠT THIÊN HẠ', 'Vào từ màn hình đầu, ván riêng. Bản đồ và bốn nước thù mỗi ván một khác. Hạ hết bốn vua là thống nhất.', 'Mỗi mùa đánh được một vùng giáp đất ta, vùng có dấu !. THÂN CHINH là tự ra trận, SAI QUÂN thì may rủi theo số phần trăm.',
    'Gọi quân, xây tường, mở chợ bằng vàng thuế. Quân đóng gần đó còn cử người theo Accor.'],
  ['# GIẶC TỚI', 'Hết mùa, nước địch cũng đi quân. Chúng đánh ta thì chọn ra trận, để quân giữ, hoặc nộp cống. GIẢNG HÒA để yên được vài mùa.', 'Hạ vua ở thủ phủ thì cả nước đó về với ta và nhặt được một món đồ hiếm.', 'Có 4, 6, 8, 10 vùng thì vương quốc sang thời đại mới.'],
  ['# THÁP VÔ TẬN', 'Vào từ THỬ THÁCH ở màn hình đầu, không đụng tới ván truyện. Cứ ba tầng gặp một trùm, hạ xong thì cả đội sang thời đại mới.',
    'Qua mỗi tầng chọn một phúc lành, chồng được nhiều lần. Máu và vũ khí hồi đầy khi lên tầng.', 'Ai ngã thì nghỉ tới khi hạ trùm hoặc nhận TIẾNG GỌI. Accor ngã là hết lượt leo, kỷ lục vẫn giữ.'],
  ['# PET', 'Thắng vài màn sẽ có một con pet xin theo. Tất cả có bảy con.', 'Pet cộng sức cho chủ. Nhiều con còn tự lao ra đánh thêm một đòn sau mỗi trận.',
    'Đánh trận cùng chủ thì thân hơn. Đủ thân thiết thì tiến hóa, tất cả ba bậc.', 'Vào trại, chọn ĐỒNG HÀNH, PET: giao cho ai tùy ý, hoặc cho ăn tối đa ba bữa mỗi màn.', 'RÙA NÚI đỡ đòn, PHƯỢNG HOÀNG bậc 3 cứu chủ khỏi ngã.'],
];
