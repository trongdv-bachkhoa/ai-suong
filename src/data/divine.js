// Thần thú: mỗi tướng chỉ có một con, không đổi chủ được. Quy phục sau khi thắng màn `from`, rồi tự tiến hóa mỗi khi chủ sang thời đại mới.
// forms: tên theo năm thời đại, cùng thứ tự với năm hình trong assets/divine.png. p: sức cộng cho chủ theo thời đại (tên khóa như nội công, xem perk trong Unit.js).
// art: chiêu giáng thế, mỗi màn một lần, cùng cách khai với chiêu phái trong arts.js; foe.hurt mạnh thêm GROW_HURT mỗi thời đại. fx: [bảng màu, [hai hiệu ứng]].
// grow: ba tướng của Phần 2 sống trọn trong một thời, nên con của họ lớn theo màn đã qua: thắng xong màn thứ i trong danh sách thì sang hình i + 2.
// ride: cưỡi thú ra trận. mount: chữ trên nút CƯỠI; style, look: tên và tóm tắt thế cưỡi; how: lời dặn trong menu; move: kiểu đi (terrain.js), mov: bước thêm,
//   through: luồn qua địch, p: số cộng trừ khi cưỡi. Phần còn lại là chiêu khi cưỡi, khai như chiêu phái: `line` là trúng thẳng hàng, nghỉ `rest` lượt mới dùng lại.
// vow: lời dẫn lúc quy phục, mỗi câu tối đa 4 dòng 35 chữ. oath: câu tướng nói. note tối đa 3 dòng 36 chữ.
export const DIVINE = {
  accor: {
    from: 'chapter1', name: 'RỒNG THẦN', forms: ['RỒNG SÔNG LAM', 'RỒNG ĐẠI HẢI', 'RỒNG THÉP', 'RỒNG ĐIỆN TỬ', 'RỒNG NGÂN HÀ'], col: '#6fe0e8', sfx: 'roar',
    p: { dmg: [1, 1, 2, 2, 3] }, gain: 'Sát lực',
    art: { name: 'LONG THẦN GIÁNG THẾ', r: 3, foe: { hurt: 0.5 }, ally: { boon: { dmg: 3 } }, fx: ['thunder', ['zap', 'blast']], note: 'Trong 3 ô: địch mất máu nặng, bạn thêm 3 sát lực lượt này.' },
    ride: { mount: 'RỒNG', style: 'LONG KỴ', look: 'Bay, BƯỚC +2, phun lửa', title: 'LONG KỴ VƯƠNG', name: 'LONG HỎA', move: 'fly', mov: 2, how: 'Bay qua sông núi, bước thêm 2 ô, phun lửa được. Coi chừng cung, nỏ và phép gió.', col: '#ff9a3a', aim: 'foe', line: 4, range: 4, r: 0, rest: 3, foe: { hurt: 0.5 }, fx: ['fire', ['burst', 'blast']], note: 'Lửa cháy thẳng một hàng 4 ô, trúng mọi địch trên đường. Ba lượt phun một lần.' },
    vow: ['Nước sông Lam rẽ làm đôi. Con rồng đã ngủ dưới chân cầu từ đời vua đầu tiên mở mắt.', 'Nó từng thấy một vị vua ngã xuống giữa cầu mà không lùi. Hôm nay nó thấy con của người ấy.'],
    oath: 'Ta không xin sức mạnh. Ta xin ngươi giữ cây cầu này cùng ta.', bow: 'Rồng cúi đầu. Từ nay vua đi đến đâu, rồng bay đến đó.',
  },
  dean: {
    from: 'chapter2', name: 'ĐẠI BÀNG THẦN', forms: ['ĐẠI BÀNG NÚI', 'ĐẠI BÀNG BIỂN', 'ĐẠI BÀNG SẮT', 'ĐẠI BÀNG SỐ', 'ĐẠI BÀNG SAO'], col: '#ffc060', sfx: 'slice',
    p: { hit: [4, 6, 8, 10, 12] }, gain: 'Trúng',
    art: { name: 'CÁNH CUỒNG PHONG', r: 3, foe: { hurt: 0.35, shove: 4 }, ally: { boon: { hit: 20 } }, fx: ['wind', ['star', 'thrust']], note: 'Trong 3 ô: địch mất máu và bị thổi lùi, bạn thêm 20 trúng lượt này.' },
    ride: { mount: 'BÀNG', style: 'BÀNG KỴ', look: 'Bay, BƯỚC +3, mưa lông', title: 'THẦN BÀNG KỴ', name: 'MƯA LÔNG ĐAO', move: 'fly', mov: 3, how: 'Bay qua sông núi, bước thêm 3 ô, trút mưa lông được. Coi chừng cung, nỏ và phép gió.', col: '#ffd07a', aim: 'foe', range: 5, r: 1, rest: 3, foe: { hurt: 0.4 }, fx: ['wind', ['star', 'thrust']], note: 'Nhắm xa 5 ô, trúng cả địch đứng sát bên. Ba lượt dùng một lần.' },
    vow: ['Trên ngọn cây khô giữa đầm lầy có một bóng cánh che nửa bầu trời.', 'Dean giương cung. Đại bàng không bay. Hai bên nhìn nhau suốt một nén nhang.'],
    oath: 'Mắt ngươi tinh hơn ta. Vậy ngươi nhìn, còn ta bắn.', bow: 'Đại bàng đáp xuống, đặt một chiếc lông vào ống tên của Dean.',
  },
  silke: {
    from: 'chapter3', name: 'BẠCH XÀ', forms: ['RẮN TRẮNG', 'RẮN HẢI LƯU', 'RẮN THỦY NGÂN', 'RẮN DỮ LIỆU', 'RẮN HƯ KHÔNG'], col: '#d0a0ff', sfx: 'void',
    p: { feast: [2, 3, 4, 5, 6] }, gain: 'Hạ địch hồi',
    art: { name: 'BẠCH XÀ QUẤN TRỜI', r: 3, foe: { hurt: 0.25, venom: 3, chill: true }, fx: ['dark', ['vortex', 'spikes']], note: 'Địch trong 3 ô mất máu, trúng 3 lớp độc và bị chậm.' },
    ride: { mount: 'RẮN', style: 'XÀ KỴ', look: 'Luồn qua địch, phun độc', title: 'BẠCH XÀ NỮ', name: 'PHUN NỌC', move: 'swim', mov: 2, through: true, p: { dodge: -10 }, how: 'Trườn qua nước, luồn qua chân địch, bước thêm 2 ô, phun nọc được. NÉ -10.', col: '#c8f060', aim: 'foe', range: 4, r: 1, rest: 3, foe: { hurt: 0.25, venom: 3 }, fx: ['dark', ['vortex', 'spikes']], note: 'Nhắm xa 4 ô: địch ở đó và sát bên mất máu, trúng 3 lớp độc.' },
    vow: ['Dưới nắp quan tài của Varkas không có hài cốt. Chỉ có một con rắn trắng cuộn quanh cuốn sách cũ.', 'Nó đã đọc hết sách trong lăng. Ba trăm năm nay không ai vào để nói chuyện cùng.'],
    oath: 'Trang cuối ngươi đọc chưa? Đi với ta, ta kể cho nghe.', bow: 'Bạch xà cuộn mình dưới chân Silke, nhẹ như một dải lụa.',
  },
  lucas: {
    from: 'chapter4', name: 'KỲ LÂN', forms: ['KỲ LÂN XANH', 'KỲ LÂN SÓNG', 'KỲ LÂN GIÁP', 'KỲ LÂN ĐIỆN', 'KỲ LÂN THIÊN HÀ'], col: '#90b0ff', sfx: 'chime',
    p: { dodge: [3, 4, 6, 8, 10] }, gain: 'Né',
    art: { name: 'KỲ LÂN HỘ GIÁ', r: 3, ally: { heal: 8, clean: true, boon: { dmg: 2, wall: 2 } }, fx: ['holy', ['halo', 'star']], note: 'Bạn trong 3 ô hồi 8 máu, hết độc, thêm 2 sát lực, bớt 2 đau.' },
    ride: { mount: 'KỲ LÂN', style: 'LÂN KỴ', look: 'Đạp mây, BƯỚC +2, lao', title: 'KỲ LÂN KỴ SĨ', name: 'LÔI ĐẠP', move: 'cloud', mov: 2, p: { dodge: -5 }, how: 'Đạp mây qua sông và dung nham, rừng cũng như đồng cỏ, bước thêm 2 ô, không sợ cung. NÉ -5.', col: '#9ac0ff', aim: 'foe', line: 3, range: 3, r: 0, rest: 3, foe: { hurt: 0.4, chill: true }, fx: ['thunder', ['zap', 'burst']], note: 'Sét chạy thẳng một hàng 3 ô: mọi địch trên đường mất máu, bị chậm.' },
    vow: ['Người ta kể kỳ lân chỉ hiện ra khi trong thành còn một người trung nghĩa.', 'Đêm kinh thành làm phản, nó đứng ở cổng, nhìn từng kỵ sĩ bỏ chạy đi qua.'],
    oath: 'Ta không chạy. Nhưng ta cũng sợ lắm, nói thật đấy.', bow: 'Kỳ lân quỳ hai chân trước. Nó chọn người biết sợ mà vẫn ở lại.',
  },
  rina: {
    from: 'chapter5', name: 'BẠCH HỔ', forms: ['HỔ TRẮNG', 'HỔ HỔ PHÁCH', 'HỔ THÉP', 'HỔ BÓNG ĐÊM', 'HỔ SAO CHỔI'], col: '#ff9a9a', sfx: 'roar',
    p: { crit: [3, 4, 5, 6, 8] }, gain: 'Bạo kích',
    art: { name: 'BẠCH HỔ GẦM', r: 2, foe: { hurt: 0.6, boon: { wall: -3 } }, fx: ['blood', ['claw', 'cross']], note: 'Địch trong 2 ô mất máu nặng và chịu thêm 3 sát lực lượt này.' },
    ride: { mount: 'HỔ', style: 'HỔ KỴ', look: 'Nhảy qua núi, BƯỚC +2', title: 'BẠCH HỔ KIẾM', name: 'HỔ VỒ', move: 'leap', mov: 2, p: { dodge: -10, crit: 5 }, how: 'Nhảy qua núi đá, bước thêm 2 ô, BẠO KÍCH +5, vồ được. NÉ -10.', col: '#ff8a7a', aim: 'foe', range: 2, r: 0, rest: 3, foe: { hurt: 0.8 }, fx: ['blood', ['claw', 'cross']], note: 'Vồ một địch trong 2 ô, mất máu rất nặng. Ba lượt dùng một lần.' },
    vow: ['Trong vườn thượng uyển có dấu chân to bằng cái mâm. Lính gác không ai dám vào.', 'Rina vào một mình. Bạch hổ ngồi chờ sẵn, như thể đã hẹn từ trước.'],
    oath: 'Ngươi vồ trước hay ta chém trước? Hay là cùng lúc?', bow: 'Hổ ngáp một cái, rồi đi sau lưng Rina đúng một bước chân.',
  },
  boren: {
    from: 'chapter6', name: 'VOI CHÍN NGÀ', forms: ['VOI BA NGÀ', 'VOI NĂM NGÀ', 'VOI BẢY NGÀ', 'VOI CHÍN NGÀ', 'VOI ĐỘI TRỜI'], col: '#ffb080', sfx: 'heavy',
    p: { wall: [1, 1, 2, 2, 3] }, gain: 'Bớt đau',
    art: { name: 'VOI THẦN DẬM ĐẤT', r: 2, foe: { hurt: 0.35, chill: true }, ally: { boon: { wall: 4 } }, fx: ['dust', ['quake', 'blast']], note: 'Trong 2 ô: địch mất máu và bị chậm, bạn bớt 4 đau lượt này.' },
    ride: { mount: 'VOI', style: 'TƯỢNG BINH', look: 'BƯỚC +1, bớt 2 đau, dậm', title: 'VUA TƯỢNG BINH', name: 'DẬM ĐẤT', move: 'tread', mov: 1, p: { dodge: -15, wall: 2 }, how: 'Đạp phẳng rừng, bao cát, trèo qua tảng đá, bước thêm 1 ô, bớt 2 đau, dậm đất được. NÉ -15.', col: '#ffb080', r: 1, rest: 3, foe: { hurt: 0.4, shove: 2 }, fx: ['dust', ['quake', 'blast']], note: 'Địch đứng sát bốn phía mất máu và văng ra 2 ô. Ba lượt dùng một lần.' },
    vow: ['Cả ốc đảo rung lên. Từ sau bức tường lửa bước ra con voi mà sách cổ ghi là sính lễ của vua Hùng.', 'Nó húc đổ mọi cánh cổng nó gặp. Lần này nó gặp Boren.'],
    oath: 'Đẩy nữa đi! Ta đứng đây từ sáng rồi, chưa mỏi đâu.', bow: 'Voi thôi đẩy. Nó dùng vòi nhấc Boren đặt lên lưng.',
  },
  sisa: {
    from: 'chapter7', name: 'CHIM LẠC', forms: ['CHIM LẠC ĐỒNG', 'CHIM LẠC VÀNG', 'CHIM LẠC THÉP', 'CHIM LẠC QUANG', 'CHIM LẠC MẶT TRỜI'], col: '#ffb45a', sfx: 'rise',
    p: { regen: [1, 1, 2, 3, 3] }, gain: 'Mỗi lượt hồi',
    art: { name: 'TIẾNG TRỐNG ĐỒNG', r: 4, ally: { heal: 14, clean: true, boon: { wall: 2 } }, fx: ['heal', ['halo', 'shafts']], note: 'Bạn trong 4 ô hồi 14 máu, hết độc và chậm, bớt 2 đau.' },
    ride: { mount: 'LẠC', style: 'LẠC KỴ', look: 'Bay, BƯỚC +2, rải nắng', title: 'LẠC THẦN NỮ', name: 'RẢI NẮNG', move: 'fly', mov: 2, how: 'Bay qua sông núi, bước thêm 2 ô, rải nắng chữa cả nhóm. Coi chừng cung, nỏ và phép gió.', col: '#ffe08a', r: 2, rest: 3, ally: { heal: 7, clean: true }, fx: ['heal', ['halo', 'shafts']], note: 'Mình và bạn trong 2 ô hồi 7 máu, hết độc và chậm. Ba lượt một lần.' },
    vow: ['Trên đỉnh núi tuyết có một mặt trống đồng vùi trong băng. Sisa đặt tay lên, băng tan.', 'Hình con chim khắc trên mặt trống chớp mắt, rồi vỗ cánh bay ra.'],
    oath: 'Bay lâu như vậy chắc mỏi lắm. Xuống đây nghỉ với bọn ta.', bow: 'Chim lạc đậu xuống vai Sisa. Trống đồng tự ngân lên một tiếng.',
  },
  young: {
    from: 'chapter22', grow: ['chapter23', 'chapter25', 'chapter27', 'chapter29'], name: 'NGHÊ ĐÁ', forms: ['NGHÊ GIỮ CỔNG', 'NGHÊ VÀNG', 'NGHÊ THÉP', 'NGHÊ QUANG', 'NGHÊ TINH TÚ'], col: '#8fd0ff', sfx: 'roar',
    p: { wall: [1, 1, 2, 2, 3] }, gain: 'Bớt đau',
    art: { name: 'NGHÊ GẦM GIỮ CỔNG', r: 3, foe: { hurt: 0.4, chill: true }, ally: { boon: { dmg: 2, wall: 3 } }, fx: ['ice', ['quake', 'halo']], note: 'Trong 3 ô: địch mất máu, bị chậm. Bạn thêm 2 sát lực, bớt 3 đau.' },
    ride: { mount: 'NGHÊ', style: 'NGHÊ KỴ', look: 'BƯỚC +2, bớt 1 đau, gầm', title: 'NGHÊ KỴ SĨ', name: 'NGHÊ GẦM', move: 'tread', mov: 2, p: { dodge: -10, wall: 1 }, how: 'Băng rừng, trèo qua tảng đá, bước thêm 2 ô, bớt 1 đau, gầm được. NÉ -10.', col: '#a8e0ff', r: 2, rest: 3, foe: { hurt: 0.2, chill: true, boon: { wall: -2 } }, fx: ['ice', ['quake', 'halo']], note: 'Địch trong 2 ô mất máu, bị chậm và chịu thêm 2 sát lực lượt này.' },
    vow: ['Trước cổng thành cũ có con nghê đá. Hồi nhỏ, ngày nào cậu cũng xoa đầu nó rồi mới đi học.', 'Đêm nước mất, cổng sập. Con nghê bị vùi dưới gạch, mắt vẫn mở, chờ tiếng chân quen.'],
    oath: 'Ta về trễ quá phải không? Đi thôi. Lần này ta không bỏ ngươi lại.', bow: 'Đá nứt ra từng mảng. Nghê hắt hơi một cái, rồi đặt quả cầu dưới chân cậu.',
  },
  mai: {
    from: 'chapter23', grow: ['chapter24', 'chapter26', 'chapter28', 'chapter29'], name: 'PHỤNG HOÀNG', forms: ['PHỤNG LỬA', 'PHỤNG VÀNG', 'PHỤNG BẠC', 'PHỤNG NEON', 'PHỤNG BÌNH MINH'], col: '#ffb45a', sfx: 'rise',
    p: { dodge: [3, 4, 6, 8, 10] }, gain: 'Né',
    art: { name: 'PHỤNG VŨ BÌNH MINH', r: 3, foe: { hurt: 0.4 }, ally: { heal: 8, boon: { hit: 15 } }, fx: ['fire', ['burst', 'shafts']], note: 'Trong 3 ô: địch mất máu nặng, bạn hồi 8 máu và thêm 15 trúng.' },
    ride: { mount: 'PHỤNG', style: 'PHỤNG KỴ', look: 'Bay, BƯỚC +2, lửa lành', title: 'PHỤNG HOÀNG KỴ', name: 'LỬA TÁI SINH', move: 'fly', mov: 2, how: 'Bay qua sông núi, bước thêm 2 ô, tung lửa vừa đốt địch vừa chữa bạn. Coi chừng cung, nỏ.', col: '#ffb45a', r: 2, rest: 3, foe: { hurt: 0.3 }, ally: { heal: 5 }, fx: ['fire', ['burst', 'shafts']], note: 'Trong 2 ô: địch mất máu, bạn hồi 5 máu. Ba lượt dùng một lần.' },
    vow: ['Bà của Mai để lại một quả trứng nguội ngắt, dặn: nó chỉ nở vào buổi sáng đầu tiên của ngày mai.', 'Ngày mai bị lấy mất rồi. Vậy mà đêm nay, trong túi áo cháu, vỏ trứng ấm dần lên.'],
    oath: 'Suỵt, đừng khóc. Chưa có sáng thì mình tự làm ra một buổi.', bow: 'Phụng hoàng xòe cánh. Con rồng vàng nhích sang một bên, nhường nó nửa chỗ nằm.',
  },
  mistking: {
    from: 'chapter28', grow: ['chapter28', 'chapter28', 'chapter29', 'chapter29'], name: 'RÙA SƯƠNG', forms: ['RÙA CÕNG BIA', 'RÙA CÕNG CHÙA', 'RÙA PHÁO ĐÀI', 'RÙA QUANG', 'RÙA THIÊN THU'], col: '#b8a0ff', sfx: 'heavy',
    p: { regen: [1, 1, 2, 3, 3] }, gain: 'Mỗi lượt hồi',
    art: { name: 'NGÀN NĂM SƯƠNG PHỦ', r: 3, foe: { hurt: 0.3, venom: 2, chill: true }, ally: { boon: { wall: 4 } }, fx: ['dark', ['vortex', 'quake']], note: 'Trong 3 ô: địch mất máu, 2 lớp độc, bị chậm. Bạn bớt 4 đau.' },
    ride: { mount: 'RÙA', style: 'QUY KỴ', look: 'Lội nước, bớt 3 đau', title: 'QUY SƯƠNG VƯƠNG', name: 'MÀN SƯƠNG', move: 'swim', mov: 1, p: { dodge: -15, wall: 3 }, how: 'Lội qua sông và dung nham, bước thêm 1 ô, bớt 3 đau, tỏa màn sương được. NÉ -15.', col: '#c0b0ff', r: 2, rest: 3, foe: { chill: true, boon: { hit: -20 } }, ally: { boon: { dodge: 15 } }, fx: ['dark', ['vortex', 'halo']], note: 'Trong 2 ô: địch bị chậm, TRÚNG -20. Bạn thêm 15 NÉ lượt này.' },
    vow: ['Rồng của Varkas ở lại giữ dân. Ông xuống hồ một mình, và mặt hồ tự nhô lên thành cái mai.', 'Con rùa đã sống lâu hơn mọi triều vua. Trên lưng nó khắc tên những người bị quên.'],
    oath: 'Khắc tên ta sau cùng thôi nhé. Ta còn vài việc phải sửa.', bow: 'Rùa gật đầu, chậm đến mức sương tan rồi nó mới gật xong.',
  },
};
/** Ba tướng của Phần 2. */
export const LATE_IDS = Object.keys(DIVINE).filter(id => DIVINE[id].grow);
export const DIVINE_IDS = Object.keys(DIVINE);
export const GROW_HURT = 0.05;
/** Thần thú đang theo u ({...DIVINE, id, form 0..4}), null nếu chưa có. u.divine do World.bind đặt theo màn: true, hoặc số thứ tự của hình với ba tướng Phần 2. */
export const beastOf = u => (u.divine && u.team === 'player' && !u.guest && DIVINE[u.defId] ? { ...DIVINE[u.defId], id: u.defId, form: DIVINE[u.defId].grow ? (+u.divine || 1) - 1 : Math.max(0, (u.era || 1) - 1) } : null);
