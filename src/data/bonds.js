// Tình đồng đội: mười hai cặp tướng, mỗi cặp ba bậc thân.
// Đứng cạnh nhau hoặc đánh cùng nhau thì được điểm thân; đủ điểm là lên bậc, mở một chuyện riêng ở trại.
// name: tên đòn đánh đôi. fx: [bảng màu, các hiệu ứng]. talks: chuyện riêng của bậc 1, 2, 3 (mỗi câu tối đa 4 dòng 27 chữ).
export const BOND_AT = [4, 12, 24];        // điểm cần cho từng bậc
export const BOND_CAP = 8;                 // điểm tối đa một cặp nhận được trong một màn
export const BOND_NAMES = ['CHƯA THÂN', 'MỚI QUEN', 'BẠN BÈ', 'TRI KỶ'];
/** Sức có thêm khi đứng cạnh nhau, theo bậc. odds: phần trăm người kia xông ra đánh đôi, power: phần sát lực của đòn ấy. */
export const BOND_EDGE = [null,
  { dmg: 0, def: 0, hit: 5, avo: 5, odds: 0, power: 0 },
  { dmg: 1, def: 1, hit: 8, avo: 8, odds: 35, power: 0.6 },
  { dmg: 2, def: 2, hit: 12, avo: 12, odds: 60, power: 0.8 },
];
const bond = (a, b, name, col, fx, note, talks) => ({ pair: [a, b], name, col, fx, note, talks });

export const BONDS = {
  sword: bond('accor', 'lucas', 'SONG KIẾM THỀ', '#7ab8ff', ['steel', ['cross', 'slash']], 'Lớn lên trong cùng một sân tập, chung một lời thề.', [
    [['lucas', 'Cậu vẫn hạ vai trái trước khi chém. Mười năm rồi không sửa.'], ['accor', 'Để cậu còn có cái mà nhắc.'], ['lucas', 'Kẻ thù cũng thấy đấy. Từ mai tớ đứng bên trái cậu.']],
    [['accor', 'Ngày bé ta với cậu đánh nhau vì chuyện gì nhỉ?'], ['lucas', 'Vì ai được làm hiệp sĩ. Cậu không chịu làm vua.'], ['accor', 'Giờ ta vẫn không chịu.'], ['lucas', 'Tớ biết. Nên tớ mới theo cậu.']],
    [['lucas', 'Hứa với tớ một chuyện. Nếu có ngày cậu sai, đừng bắt tớ im lặng.'], ['accor', 'Nếu có ngày cậu im lặng, ta mới thật sự sợ.'], ['lucas', 'Vậy là thề nhé. Kiếm cậu, kiếm tớ.'], ['accor', 'Chung một đường chém.']]]),
  star: bond('accor', 'silke', 'SAO ĐÊM TUỔI THƠ', '#b08aff', ['ice', ['shafts', 'vortex']], 'Hai đứa trẻ từng đếm sao trên nóc tháp chuông.', [
    [['silke', 'Tớ đếm được một nghìn hai trăm ngôi sao. Cậu ngủ từ ngôi thứ bốn mươi.'], ['accor', 'Ba mươi chín. Ngôi bốn mươi là ta giả vờ.'], ['silke', 'Đồ ngủ nướng.']],
    [['accor', 'Sao cậu không bao giờ nói là cậu mệt?'], ['silke', 'Nói ra thì cậu sẽ dừng lại chờ tớ.'], ['accor', 'Đúng rồi. Vậy lần sau nói đi.'], ['silke', '... Tớ mệt.'], ['accor', 'Nghỉ thôi. Cả đội, nghỉ!']],
    [['silke', 'Nếu một ngày tớ quên hết, cậu sẽ làm gì?'], ['accor', 'Ta dắt cậu lên nóc tháp chuông, đếm lại từ ngôi thứ nhất.'], ['silke', 'Tháp chuông đổ rồi mà.'], ['accor', 'Ta xây lại. Cao hơn một chút, cho gần sao.']]]),
  crown: bond('accor', 'rina', 'HỎA KIẾM VƯƠNG MIỆN', '#ff7a4a', ['fire', ['burst', 'cleave']], 'Một vị vua và người không chịu cúi đầu trước vua.', [
    [['rina', 'Tôi không quỳ đâu nhé, bệ hạ. Đầu gối tôi dành để leo mái nhà.'], ['accor', 'Ta có bảo quỳ bao giờ đâu.'], ['rina', 'Tốt. Nói trước cho đỡ ngại.']],
    [['accor', 'Chỗ này chém thế nào cho nhanh hơn?'], ['rina', 'Bớt nghĩ đi. Ngài chém như đang viết chiếu chỉ.'], ['accor', '... Còn cô chém như đang trốn nợ.'], ['rina', 'Thì đang trốn thật mà.']],
    [['rina', 'Tôi từng nghĩ vua nào cũng như nhau.'], ['accor', 'Giờ thì sao?'], ['rina', 'Giờ tôi biết một người vá áo giáp dở tệ mà vẫn tự vá.'], ['accor', 'Cô thấy rồi à?'], ['rina', 'Đưa đây. Tôi khâu cho. Đừng kể ai.']]]),
  mountain: bond('accor', 'boren', 'NÚI ĐỔ', '#d6b070', ['dust', ['quake', 'burst']], 'Lão tướng đã dạy ba đời vua cách đứng vững.', [
    [['boren', 'Bệ hạ đứng chụm chân thế kia, gió thổi cũng ngã.'], ['accor', 'Vậy đứng thế nào?'], ['boren', 'Như ta này. Chân rộng, bụng no. Quan trọng nhất là bụng no.']],
    [['accor', 'Ông có bao giờ muốn nghỉ không, Boren?'], ['boren', 'Sáng nào cũng muốn. Rồi nghe mùi cháo, lại dậy.'], ['accor', 'Vậy ta sẽ bảo nhà bếp nấu cháo mỗi sáng.'], ['boren', 'Bệ hạ hiểu lòng quân lắm!']],
    [['boren', 'Đêm mất nước, ta đứng sai cổng. Ta giữ cổng nam, giặc vào cổng bắc.'], ['accor', 'Ông giữ đúng cổng ông được giao.'], ['boren', 'Từ nay ta chỉ giữ một cổng thôi. Là cái chỗ ngay trước mặt bệ hạ.']]]),
  guide: bond('accor', 'dean', 'MŨI TÊN DẪN ĐƯỜNG', '#ffe08a', ['holy', ['rays', 'thrust']], 'Kiếm đi trước, tên chỉ đường.', [
    [['dean', 'Cậu cứ chạy thẳng, tớ bắn vòng qua tai cậu.'], ['accor', 'Vòng qua tai nào?'], ['dean', 'Cậu nghe thấy vù bên nào thì là bên đó.'], ['accor', 'Dean.'], ['dean', 'Đùa thôi. Chắc thế.']],
    [['accor', 'Mắt cậu tinh thế, sao hồi đó không đi lính?'], ['dean', 'Đi rồi. Bị đuổi vì bắn trúng mũ ông tướng.'], ['accor', 'Lỡ tay à?'], ['dean', 'Không. Mũ ông ấy xấu quá.']],
    [['dean', 'Có lúc tớ thấy cậu nhỏ xíu ở đầu mũi tên, xung quanh toàn giặc.'], ['accor', 'Lúc đó cậu nghĩ gì?'], ['dean', 'Không nghĩ. Tay tớ tự bắn. Nó sợ mất cậu hơn tớ.'], ['accor', 'Bảo tay cậu là ta cũng vậy.']]]),
  lantern: bond('accor', 'sisa', 'ÁNH ĐÈN KHÔNG TẮT', '#fff0a0', ['holy', ['halo', 'shafts']], 'Người giữ đèn cho cả đội tìm đường về.', [
    [['sisa', 'Bệ hạ lại giấu vết thương sau áo choàng ạ.'], ['accor', 'Xước nhẹ thôi.'], ['sisa', 'Xước nhẹ mà nhỏ giọt từ cổng vào tới đây ạ. Ngài ngồi xuống đi.']],
    [['accor', 'Em cầu nguyện cho ai mà lâu thế?'], ['sisa', 'Cho cả hai bên ạ. Bên kia cũng có người chờ ở nhà.'], ['accor', '... Lần sau cho ta quỳ cùng.']],
    [['sisa', 'Em sợ máu lắm ạ. Từ trước tới giờ vẫn sợ.'], ['accor', 'Vậy sao em vẫn ở đây?'], ['sisa', 'Vì mọi người chảy máu ở đây ạ.'], ['accor', 'Sisa, em là người gan nhất trong đội này.']]]),
  shield: bond('lucas', 'sisa', 'KHIÊN ÁNH SÁNG', '#ffe9b0', ['holy', ['cross', 'halo']], 'Người đỡ đòn và người băng bó.', [
    [['sisa', 'Anh Lucas, tuần này anh hết suất bị thương rồi ạ.'], ['lucas', 'Có cả suất nữa à?'], ['sisa', 'Mỗi người ba lần. Anh dùng hết từ hôm thứ hai.']],
    [['lucas', 'Anh nấu cháo cho em này. Hôm nay em thức cả đêm rồi.'], ['sisa', 'Cháo... có cát ạ?'], ['lucas', 'Đó là tiêu.'], ['sisa', 'Dạ, tiêu ngon lắm ạ. Em xin thêm nước.']],
    [['sisa', 'Nếu có ngày anh đi xa, anh mang theo cái này nhé. Bùa bình an, em tự khâu.'], ['lucas', 'Sao em nghĩ anh sẽ đi?'], ['sisa', 'Em không nghĩ ạ. Em chỉ khâu sẵn thôi.'], ['lucas', 'Đi đâu thì anh cũng mang nó về.']]]),
  moon: bond('silke', 'sisa', 'TRĂNG ĐÔI', '#9ad8ff', ['ice', ['vortex', 'spikes']], 'Một người tin sách, một người tin trời.', [
    [['sisa', 'Chị Silke ơi, phép của chị từ đâu tới ạ?'], ['silke', 'Từ sách. Còn của em?'], ['sisa', 'Từ xin ạ.'], ['silke', 'Xin mà được á? Chị học mười năm đấy!']],
    [['silke', 'Chị thử cầu nguyện rồi. Chẳng thấy gì cả.'], ['sisa', 'Chị cầu gì ạ?'], ['silke', 'Cho em bớt lo cho chị.'], ['sisa', 'Vậy là linh rồi đấy ạ. Tối qua em ngủ ngon lắm.']],
    [['sisa', 'Chị đang ghi gì vậy ạ?'], ['silke', 'Tên mọi người, món mọi người thích. Phòng khi trí nhớ hỏng.'], ['sisa', 'Để em giữ một bản. Có hai người nhớ thì khó quên lắm ạ.'], ['silke', 'Ừ. Trang đầu là em đấy.']]]),
  wager: bond('dean', 'rina', 'TÊN LỬA KIẾM GIÓ', '#ff9a5a', ['fire', ['slash', 'burst']], 'Cá cược từ trận đầu tới giờ chưa ai trả nợ.', [
    [['dean', 'Ai hạ ít hơn thì rửa bát nhé?'], ['rina', 'Được. Ta hạ tám. Ngươi?'], ['dean', 'Bảy rưỡi.'], ['rina', 'Nửa là nửa nào?'], ['dean', 'Nửa kia tự ngã.']],
    [['rina', 'Ngươi nợ ta bốn mươi hai lần rửa bát.'], ['dean', 'Còn ngươi nợ ta mười chín mạng.'], ['rina', 'Mười tám. Lần ở cầu ta tự né được.'], ['dean', 'Né trúng mũi tên của tớ thì có!']],
    [['dean', 'Hòa bình rồi thì ngươi làm gì?'], ['rina', 'Mở quán rượu. Ngươi rửa bát.'], ['dean', 'Suốt đời à?'], ['rina', 'Bốn mươi hai lần thôi. Rồi tính tiếp.'], ['dean', 'Tớ sẽ rửa thật chậm.']]]),
  feast: bond('dean', 'boren', 'RÌU TRƯỚC TÊN SAU', '#ffb84a', ['gold', ['cleave', 'thrust']], 'Hội ăn khuya của doanh trại.', [
    [['boren', 'Này cung thủ, bắn con vịt trời kia xuống được không?'], ['dean', 'Được, nhưng nó đang bay trên đầu trạm gác.'], ['boren', 'Thì sao?'], ['dean', 'Thì vịt rơi vào nồi của trạm gác.']],
    [['dean', 'Ông cầm rìu đi trước, tớ nấp sau lưng ông. Rộng rãi, thoáng mát.'], ['boren', 'Ngươi coi ta là cái tường à?'], ['dean', 'Tường không biết kể chuyện cười.'], ['boren', '... Được, nấp đi.']],
    [['boren', 'Con trai ta mà còn, chắc cũng cỡ tuổi ngươi. Cũng lắm mồm.'], ['dean', 'Ông chưa kể bao giờ.'], ['boren', 'Ta kể giờ đây. Ăn đi, nguội.'], ['dean', 'Vâng. Còn ông kể tiếp đi, tớ nghe.']]]),
  storm: bond('silke', 'dean', 'SÉT RÓT MŨI TÊN', '#8fdcff', ['thunder', ['zap', 'blast']], 'Thí nghiệm nguy hiểm nhất doanh trại.', [
    [['silke', 'Cầm chắc mũi tên. Tớ truyền sét vào.'], ['dean', 'Có đau không?'], ['silke', 'Tớ không biết. Nên mới cần cậu cầm.'], ['dean', 'Khoan, Silke, khoan đã...']],
    [['dean', 'Tóc tớ dựng ngược ba ngày rồi.'], ['silke', 'Đẹp mà. Trông cao hơn hẳn.'], ['dean', 'Thật à?'], ['silke', 'Thật. Cho tớ thử thêm lần nữa nhé?'], ['dean', '... Cao thêm chút nữa cũng được.']],
    [['silke', 'Lần nào cậu cũng đùa trước trận đánh. Cậu sợ à?'], ['dean', 'Sợ chứ. Đùa thì tay đỡ run.'], ['silke', 'Tớ đọc sách để đỡ run.'], ['dean', 'Vậy lần sau cậu đọc, tớ đùa. Chắc hết run luôn.']]]),
  sparrow: bond('boren', 'sisa', 'GẤU VÀ CHIM SẺ', '#a8f07a', ['wind', ['claw', 'halo']], 'Người to nhất đội sợ người nhỏ nhất đội.', [
    [['sisa', 'Bác Boren, há miệng ra ạ. Thuốc đắng một chút thôi.'], ['boren', 'Ta từng đánh nhau với gấu đấy, cô bé.'], ['sisa', 'Dạ, gấu có uống thuốc không ạ?'], ['boren', '... Đưa đây.']],
    [['boren', 'Trời lạnh, sao cháu đưa áo choàng cho tù binh?'], ['sisa', 'Họ run mà bác. Cháu chạy đi chạy lại là ấm.'], ['boren', 'Đứng yên. Áo ta trùm được ba đứa như cháu.']],
    [['sisa', 'Bác hay ngồi canh ngoài lều cháu, đúng không ạ?'], ['boren', 'Ai nói? Ta ra hóng gió.'], ['sisa', 'Gió đêm nào cũng ngáy to thế ạ?'], ['boren', 'Ngủ đi, chim sẻ. Có gấu ở đây rồi.']]]),
};
export const BOND_IDS = Object.keys(BONDS);
/** Mã của cặp hai tướng này, null nếu họ không phải một cặp. */
export const bondOf = (a, b) => BOND_IDS.find(id => BONDS[id].pair.includes(a) && BONDS[id].pair.includes(b) && a !== b) || null;
export const bondLevel = pts => BOND_AT.filter(n => (pts || 0) >= n).length;
