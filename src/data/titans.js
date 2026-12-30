// Trùm khổng lồ: mỗi thời đại một con, đánh ở mục SĂN KHỔNG LỒ trong trại. Hình do tools/titans.py vẽ.
// Mỗi con gồm tay trái, tay phải (2x2 ô) và lõi (3x3 ô). Tay còn thì lõi được che; gãy hết tay thì nó choáng, lõi lộ ra.
// moves: chiêu báo trước một lượt của từng phần, xem PATTERNS trong core/Titan.js.
const titan = (era, name, title, pal, moves, intro, win, o = {}) => ({ era, name, title, pal, moves, intro, win, ...o });

export const TITANS = {
  titan1: titan(1, 'THẠCH NHÂN', 'Núi Biết Đi', 'dust', { arm: ['slam', 'NẮM ĐẤM NÚI'], core: ['cross', 'NỨT ĐẤT'] },
    [['', 'Ngọn núi sau làng cựa mình. Đất đá lăn xuống, và hai đốm vàng mở ra trên vách đá.'], ['boren', 'Ta tưởng đó là ngọn núi!'], ['dean', 'Nó cũng tưởng vậy. Tới lúc ta gõ vào chân nó.'], ['sisa', 'Nhìn ô đỏ dưới đất! Nó giơ tay ở đâu thì tránh chỗ đó.']],
    [['accor', 'Ngủ đi, ông núi. Lần này ngủ cho ngon.'], ['rina', 'Mai mốt đừng ai trồng khoai trên đầu ông ấy nữa.']]),
  titan2: titan(2, 'HẢI QUÁI VƯƠNG', 'Kẻ Đội Thuyền', 'ice', { arm: ['sweep', 'XÚC TU QUÉT'], core: ['slam', 'NUỐT CHỬNG'] },
    [['', 'Mặt biển phồng lên như có ai thở bên dưới. Một con thuyền trồi lên, và dưới con thuyền là một cái đầu.'], ['dean', 'Nó đội thuyền làm mũ kìa.'], ['lucas', 'Thuyền của ta đấy. Trả đây!'], ['silke', 'Xúc tu quét ngang cả hàng. Đứng lệch hàng ra!']],
    [['lucas', 'Thuyền thủng mười bảy lỗ. Vẫn là thuyền của ta.'], ['accor', 'Từ nay ngư dân ra khơi không phải cúng ai nữa.']]),
  titan3: titan(3, 'PHÁO ĐÀI ĐI BỘ', 'Lò Thép Biết Giận', 'fire', { arm: ['shells', 'PHÁO DẬP'], core: ['column', 'LỬA LÒ PHUN'] },
    [['', 'Bốn ống khói nhô lên sau dãy nhà, rồi cả dãy nhà đổ xuống. Thứ đó bước qua như bước qua hàng rào.'], ['boren', 'Ai lắp chân cho cái lò luyện thép vậy?'], ['rina', 'Pháo ở hai tay. Chặt tay trước!']],
    [['boren', 'Đống này đủ thép làm cầu cho ba thành phố.'], ['accor', 'Vậy thì làm cầu.']]),
  titan4: titan(4, 'TITAN LƯỚI', 'Người Khổng Lồ Neon', 'thunder', { arm: ['column', 'VUỐT LASER'], core: ['grid', 'LƯỚI ĐIỆN'] },
    [['', 'Đèn cả thành phố tắt cùng lúc. Rồi chúng sáng lại, tất cả, trên người một thứ cao hơn tòa nhà cao nhất.'], ['silke', 'Nó hút điện của mười triệu người để đứng dậy.'], ['dean', 'Vậy mình rút phích cắm.'], ['silke', 'Ô đỏ xếp như bàn cờ. Nhớ đứng ô còn lại!']],
    [['silke', 'Đèn sáng rồi. Mười triệu cái đèn.'], ['accor', 'Đẹp hơn trên trời.']]),
  titan5: titan(5, 'KẺ NUỐT SAO', 'Miệng Của Bầu Trời', 'dark', { arm: ['slam', 'BÀN TAY HƯ KHÔNG'], core: ['ring', 'HỐ ĐEN'] },
    [['', 'Từng ngôi sao tắt đi, đều đặn, như ai đang đếm. Cái bóng ngồi giữa khoảng tối quay đầu lại.'], ['rina', 'Tớ ghét khi mấy thứ to như vậy biết nhìn.'], ['lucas', 'Lúc nó mở hố đen thì chạy sát vào nó. Nghe điên, nhưng sát nó là chỗ duy nhất không bị hút.']],
    [['', 'Các ngôi sao sáng lại, lần lượt, như ai đó đếm ngược.'], ['accor', 'Đếm đủ chưa, Lucas?'], ['lucas', 'Thừa một ngôi. Chắc là của mình.']]),
  // Trùm cuối Phần 2: đánh trong truyện (màn 30), không săn được ở trại
  titan6: titan(6, 'KẺ DỆT GIỜ', 'Ngàn Sợi Chỉ Thừa', 'blood', { arm: ['column', 'KIM KHÂU'], core: ['grid', 'KHÂU KÍN TRỜI'] }, [], [], { story: true }),
  // Trùm cuối Phần 3 (màn 40)
  titan7: titan(7, 'HỖN ĐỘN', 'Con Thú Cuối Hàng', 'dark', { arm: ['slam', 'VUỐT ĐẦU TIÊN'], core: ['ring', 'TIẾNG GỌI BẦY'] }, [], [], { story: true }),
};
export const TITAN_IDS = Object.keys(TITANS).filter(id => !TITANS[id].story);
/** Phần sát lực còn vào lõi theo số tay đang che. */
export const SHIELD = [1, 0.65, 0.4];
/** % máu tối đa mất khi đứng trong ô đỏ. */
export const HURT = { arm: 0.34, core: 0.42 };
export const REGROW = { at: 0.5, hp: 0.55 };   // lõi còn chừng này máu thì mọc lại tay một lần
/** Thưởng khi hạ được: lần đầu nhiều, các lần sau ít hơn. */
export const PRIZE = [{ gold: 2500, ore: 3 }, { gold: 1000, ore: 1 }];

// Ba phần của mỗi con là ba quân địch: titan1, titan1L, titan1R
const g = (hp, atk, skl, spd, lck, def, res) => ({ hp, atk, skl, spd, lck, def, res });
const CORE = { 1: 5.4, 2: 5.6, 3: 6.6, 4: 6.8, 5: 6.8, 6: 7, 7: 7 }, ARM = { 1: 3.6, 2: 3.5, 3: 4.4, 4: 4.6, 5: 4.6, 6: 4.6, 7: 4.6 }, POWER = { 1: 11, 2: 12, 3: 12, 4: 16, 5: 13, 6: 14, 7: 14 };   // nhân máu, chỉnh bằng máy tự chơi
export const TITAN_UNITS = Object.fromEntries(Object.keys(TITANS).flatMap(id => {
  const { era, name } = TITANS[id], part = (key, label, o) => [`${id}${key}`, { name: label, class: 'titan', level: 8, face: null, growth: g(100, 42, 45, 42, 10, 30, 28), bag: ['titan_fist'], ai: 'hold', look: id, era, ...o }];
  return [
    part('', name, { size: 3, boss: true, titan: 'core', bulk: CORE[era], bonus: { hp: 34, def: 4, res: 4, atk: POWER[era], skl: 6 }, bag: ['titan_eye'] }),
    part('L', 'TAY TRÁI', { size: 2, titan: 'left', bulk: ARM[era], bonus: { def: 3, res: 3, atk: POWER[era], skl: 6 } }), part('R', 'TAY PHẢI', { size: 2, titan: 'right', bulk: ARM[era], bonus: { def: 3, res: 3, atk: POWER[era], skl: 6 } }),
  ];
}));
export const TITAN_ITEMS = {
  titan_fist: { name: 'NẮM ĐẤM LỚN', type: 'CLAW', might: 6, hit: 75, crit: 0, weight: 8, minRange: 1, maxRange: 2, maxUses: 999, price: 1, icon: 'icon_glove_0', fx: 'slash' },
  titan_eye: { name: 'ÁNH MẮT LÕI', type: 'BREATH', might: 6, hit: 75, crit: 0, weight: 8, minRange: 1, maxRange: 3, maxUses: 999, price: 1, icon: 'icon_gem_0', fx: 'fire' },
};
export const TITAN_CLASS = { titan: { name: 'KHỔNG LỒ', fixed: true, base: { hp: 28, atk: 6, skl: 6, spd: 5, lck: 2, def: 5, res: 4, mov: 0 }, weapons: ['CLAW', 'BREATH'], move: 'armor', sprite: 'watcher' } };
/** Bớt cho địch ở trận săn khi cả đội còn chưa ai thăng cấp. */
export const SOFT = { hp: 0.5, atk: 7, def: 4, res: 4, skl: 5 };
