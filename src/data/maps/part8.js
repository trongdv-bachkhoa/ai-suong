// Phần 3 của truyện, chương 31 tới 35: đêm bầy thú nghe tiếng gọi. Trùm là thần thú nguyên thủy hóa dại; đất nhiều sông, núi, rừng để cưỡi thú cho đã.
import { map, at, chapter } from './kit.js';
import { team, SEVEN, mixed } from './part6.js';

const NEWS = [[5, 15], [9, 15], [11, 16]];

export const chapter31 = chapter(31, 5, {
  ...mixed, name: 'Tiếng hú sông Lam', partyLevel: 36, foeLevel: 36, music: 'siege', theme: { tint: 'rgba(20,20,90,.26)' },
  grid: map([
    'TTT..MMMMM..TTT', 'T....MMMMM....T', '...............', '..T...,.,...T..', 'MM..T.....T..MM', 'MMM.........MMM', '...T..T.T..T...', '.......R.......', 'WWWWBWWBWWBWWWW', 'WWWWBWWBWWBWWWW',
    '.......R.......', '.T..,..R..,..T.', '...V...R...V...', '..T....R....T..', '.......R.......', '.......R.......', '...,...R...,...', '.......R.......', '.S.....R.....H.', 'TTT....R....TTT',
  ]),
  players: team(SEVEN, ...NEWS),
  enemies: [...at('wildtiger', [7, 2]), ...at('packwolf', [5, 4], [9, 4], [4, 7], [10, 7]), ...at('packfox', [3, 3], [11, 3], [7, 6]), ...at('packbird', [2, 6], [12, 6]), ...at('packturtle', [7, 10])],
  reinforcements: [{ turn: 4, text: 'Tiếng hú đáp lại từ hai bìa rừng. Cả bầy tràn xuống!', units: at('packwolf', [0, 7], [14, 7]) }],
  events: { '13,18': { type: 'chest', reward: { item: 'elixir' } } },
  win: { type: 'defeat', unit: 'wildtiger', text: 'Hạ Hổ Tổ (chiếm bốn ô)' },
  talk: {
    intro: [
      ['', 'Ngày Mai kéo dài được đúng một trăm ngày yên ổn. Đêm thứ một trăm lẻ một, mọi con thú trên đời cùng ngẩng đầu, nhìn về phía bắc.'],
      ['mai', 'Cháu về tới nhà rồi đấy chứ! Mà con phụng cứ cắp cháu bay ngược lại đây. Nó khóc suốt đường.'],
      ['young', 'Nghê của ta cũng vậy. Nó tha ta qua sông như tha cái chiếu.'],
      ['dean', 'Chó, mèo, ngựa, cả gà nhà Boren. Con nào cũng đòi đi về hướng đó.'],
      ['rina', 'Có con hổ to bằng cái đình đang chặn đầu cầu. Nó... giống con của tớ quá.'],
    ],
    boss: [['wildtiger', 'GRRR... MẸ GỌI... VỀ... CẢ BẦY VỀ...'], ['rina', 'Bạch Hổ, đừng nhìn nó. Nhìn tớ này.']],
    win: [['', 'Con hổ nằm xuống, mắt trong lại. Trên trán nó có một dấu vó tay, cũ hơn mọi ngôi đền.'], ['rina', 'Nó không ác. Có ai đó đang gọi nó bằng một giọng mà nó không cãi được.']],
    lose: [['accor', 'Cả bầy... đông quá...']],
    loop: [['accor', 'Lần này ta nghe được tiếng gọi ấy trước cả rồng.']],
  },
});

export const chapter32 = chapter(32, 5, {
  ...mixed, name: 'Đàn voi qua phố', partyLevel: 37, foeLevel: 37, music: 'gate', base: 'a', scenes: { field: 'era3', castle: 'era3' }, theme: { tint: 'rgba(255,140,60,.09)' },
  grid: map([
    'qqqaaaaaaaaaqqq', 'qqqaaaaaaaaaqqq', 'aaaaaaaaaaaaaaa', 'yyyyyyyyyyyyyyy', 'aagaUaaaaaUagaa', 'qqaaaaqaqaaaaqq', 'qqaaaaqaqaaaaqq', 'aaaUaaaaaaaUaaa', 'yyyyyyyyyyyyyyy', 'aagaaagagaaagaa',
    'qqaaUaaaaaUaaqq', 'qqaaaaqaqaaaaqq', 'aaaaaaqaqaaaaaa', 'yyyyyyyyyyyyyyy', 'aagaaaaaaaaagaa', 'aaaaaaaaaaaaaaa', 'aaaaaaaaaaaaaaa', 'aaaaaaaaaaaaaaa', 'aSaaaaaaaaaaaHa', 'qqaaaaaaaaaaaqq',
  ]),
  players: team(SEVEN, ...NEWS),
  enemies: [...at('wildelephant', [7, 1]), ...at('packturtle', [5, 3], [9, 3], [7, 8]), ...at('packwolf', [3, 5], [11, 5], [1, 8], [13, 8]), ...at('packdragon', [4, 2], [10, 2]), ...at('packfox', [5, 10], [9, 10])],
  reinforcements: [{ turn: 4, text: 'Mặt đường rung lên. Đàn thứ hai rẽ vào đại lộ!', units: at('packturtle', [0, 8], [14, 8]) }],
  events: { '13,18': { type: 'chest', reward: { item: 'charm_def' } } },
  barrage: { from: 2, every: 2, n: 2, dmg: 13, unit: 'wildelephant' },
  win: { type: 'defeat', unit: 'wildelephant', text: 'Chặn Voi Tổ (chiếm bốn ô)' },
  talk: {
    intro: [
      ['', 'Thành phố đang giờ tan sở thì đất rung. Voi, trâu, tê giác, đi hàng tám, thẳng một hướng, qua luôn cả đèn đỏ.'],
      ['boren', 'Đừng có nhìn con của ta như thế! Nó đứng yên đây này. Nó chỉ... run chút xíu.'],
      ['silke', 'Chúng không tấn công ai. Chúng chỉ không thấy là có người đứng trước mặt.'],
      ['accor', 'Dân còn kẹt trong mấy tòa nhà. Chặn con đầu đàn, cả đàn sẽ dừng.'],
      ['boren', 'Để ta. Voi thì phải nói chuyện bằng vai.'],
    ],
    boss: [['wildelephant', 'ĐƯỜNG... TRÁNH ĐƯỜNG... BẦY ĐANG VỀ...'], ['boren', 'Đường này có người ở, bạn già ơi!']],
    win: [['', 'Voi già quỳ xuống. Dưới lớp bùn trên lưng nó là vết hằn của một chiếc yên, chưa ai từng ngồi.'], ['mai', 'Yên cho ai cơ? Hồi đó làm gì đã có người?']],
    lose: [['accor', 'Chúng đi... qua cả chúng ta...']],
  },
});

export const chapter33 = chapter(33, 5, {
  ...mixed, name: 'Hẻm gió ngược', partyLevel: 37, foeLevel: 38, music: 'gate', theme: { tint: 'rgba(120,150,200,.12)' },
  grid: map([
    'MMMM.......MMMM', 'MMM.........MMM', 'MM....,.,....MM', 'M..MM.....MM..M', '...MMM...MMM...', '..MMMM...MMMM..', '.MMM.......MMM.', '.MM..T.F.T..MM.', '..............,', 'MMMMM..R..MMMMM',
    'MMMMMM.R.MMMMMM', 'MMMMM..R..MMMMM', '..T....R....T..', '....MM.R.MM....', '.......R.......', '.......R.......', '.......R.......', '.......R.......', '.S.....R.....H.', 'MMM....R....MMM',
  ]),
  players: team(SEVEN, ...NEWS),
  enemies: [...at('wildeagle', [7, 1]), ...at('packbird', [4, 2], [10, 2], [2, 4], [12, 4]), ...at('packdragon', [7, 4], [1, 8], [13, 8]), ...at('packwolf', [6, 8], [8, 8]), ...at('packfox', [7, 11])],
  reinforcements: [{ turn: 3, text: 'Bóng cánh che kín khe núi. Chúng tới từ phía sau!', units: at('packbird', [0, 12], [14, 12]) }],
  events: { '13,18': { type: 'chest', reward: { item: 'charm_spd' } } },
  win: { type: 'defeat', unit: 'wildeagle', text: 'Hạ Bàng Tổ (chiếm bốn ô)' },
  talk: {
    intro: [
      ['', 'Phía bắc có một cái hẻm mà gió chỉ thổi một chiều: vào trong. Chim cả thế giới bay qua đó, im phăng phắc.'],
      ['dean', 'Con bàng của tớ chưa bao giờ nhắm mắt. Từ sáng tới giờ nó nhắm mắt, để khỏi nhìn về hướng ấy.'],
      ['sisa', 'Đi vòng khe giữa thì đông lắm. Con nào bay được, nhảy được thì vượt núi luôn đi!'],
      ['accor', 'Lên lưng thú cả đi. Chúng sợ, thì mình ngồi trên lưng cho chúng đỡ sợ.'],
    ],
    boss: [['wildeagle', 'TA THẤY NÓ RỒI. TO LẮM. NÓ CÔ ĐƠN LẮM.'], ['dean', 'Ai cơ? Mày thấy ai?']],
    win: [['', 'Đại bàng già rụng một chiếc lông. Trên lông có khắc chữ, thứ chữ mà chỉ Varkas và rùa của ông đọc được.'], ['silke', '"Mỗi con một người. Còn ta, không ai."'], ['dean', '... Buồn quá vậy.']],
    lose: [['accor', 'Gió... cuốn hết...']],
  },
});

export const chapter34 = chapter(34, 5, {
  ...mixed, name: 'Đầm rắn chúa', partyLevel: 38, foeLevel: 39, music: 'crypt', theme: { tint: 'rgba(40,90,40,.2)', mist: true },
  grid: map([
    'P~~~.......~~~P', '~~~.........~~~', '~WW.........WW~', '~WWW..P.P..WWW~', '~~WWW.....WWW~~', 'P~~WWW.F.WWW~~P', '~~~~WW...WW~~~~', '~O~~.......~~O~', 'WWWW...B...WWWW', 'WWWWWWWBWWWWWWW',
    'WWWW...B...WWWW', '~~~.........~~~', '~P~..~~.~~..~P~', '~~..~~...~~..~~', '...............', '...............', '...............', '...............', '.S...........H.', 'P~~.........~~P',
  ]),
  players: team(SEVEN, ...NEWS),
  enemies: [...at('wildserpent', [7, 1]), ...at('packmist', [4, 3], [10, 3], [2, 7], [12, 7]), ...at('packturtle', [6, 6], [8, 6]), ...at('packfox', [5, 8], [9, 8], [7, 11]), ...at('packdragon', [3, 1], [11, 1])],
  reinforcements: [{ turn: 4, text: 'Mặt đầm sôi lên. Có thứ gì trườn vòng ra sau lưng!', units: at('packmist', [0, 13], [14, 13]) }],
  events: { '13,18': { type: 'chest', reward: { item: 'charm_res' } } },
  win: { type: 'defeat', unit: 'wildserpent', text: 'Hạ Xà Tổ (chiếm bốn ô)' },
  talk: {
    intro: [
      ['', 'Đầm lầy này nằm trên bản đồ cổ nhất mà Varkas có. Bên cạnh nó, người vẽ ghi một chữ: "Đừng".'],
      ['lucas', 'Đừng gì? Người ta phải ghi cho hết câu chứ.'],
      ['silke', 'Bạch xà vừa kể cho tớ nghe. Hồi trời đất mới có, mọi con thú xếp hàng, và mỗi con được một người gọi tên.'],
      ['silke', 'Con cuối hàng to quá. Người ta sợ, nên người ta về hết.'],
      ['wildserpent', 'IM. ĐỪNG KỂ CHUYỆN CỦA NÓ.'],
    ],
    boss: [['wildserpent', 'TA ĐỨNG NGAY TRƯỚC NÓ TRONG HÀNG. TA KHÔNG QUAY LẠI NHÌN.'], ['silke', 'Vậy giờ mình quay lại nhìn đi.']],
    win: [['', 'Rắn chúa khóc ra những giọt trong vắt. Nước đầm rút, lộ ra dấu bánh xe rất mới và một chiếc lồng sắt.'], ['rina', 'Lồng? Có kẻ đang nhốt thú, đúng lúc này.']],
    lose: [['accor', 'Bùn... ngập tới cổ rồi...']],
  },
});

export const chapter35 = chapter(35, 5, {
  ...mixed, name: 'Trại lồng sắt', partyLevel: 39, foeLevel: 40, music: 'neon', base: 'n', scenes: { field: 'era4', castle: 'era4' }, theme: { tint: 'rgba(90,0,60,.14)' },
  grid: map([
    'vvvvnnnnnnnvvvv', 'vnnnnnnnnnnnnnv', 'vnjnnnnnnnnnjnv', 'vnnnvvnnnvvnnnv', 'nnnnvvnnnvvnnnn', 'nnnnnnnnnnnnnnn', 'aaaaaaaaaaaaaaa', 'agaagaaaaagaaga', 'aaaaaaaaaaaaaaa', 'nvvnnvnnnvnnvvn',
    'nvvnnnnnnnnnvvn', 'nnnnnvnnnvnnnnn', 'aaaaaaaaaaaaaaa', 'agaaaaaaaaaaaga', 'aaaaaaaaaaaaaaa', '...............', '...............', '...............', '.S...........H.', 'TTT.........TTT',
  ]),
  players: team(SEVEN, ...NEWS),
  enemies: [...at('huntlord', [7, 1]), ...at('trapper', [4, 5], [10, 5], [2, 7], [12, 7]), ...at('gunbot', [5, 2], [9, 2]), ...at('netter', [6, 6], [8, 6], [7, 9]), ...at('drone', [3, 10], [11, 10])],
  reinforcements: [{ turn: 4, text: 'Cửa lồng bật mở. Thú bị nhốt lao ra, không phân biệt ai với ai!', units: at('packwolf', [0, 5], [14, 5], [7, 5]) }],
  events: { '13,18': { type: 'chest', reward: { item: 'charm_atk' } } },
  win: { type: 'defeat', unit: 'huntlord', text: 'Hạ Lão Thợ Săn' },
  choice: {
    key: 'hunter', who: 'huntlord', text: 'Lão thợ săn ngồi bệt giữa những cái lồng trống. Trong tay lão là một cuốn sổ ghi tên từng con thú.',
    options: [['spare', 'NGHE LÃO KỂ HẾT', [['huntlord', 'Tổ tiên ta đứng cuối hàng người. Ông bỏ chạy, để lại chiếc yên. Nhà ta nhốt thú là để con đó khỏi thấy chúng có đôi.'], ['accor', 'Vậy ông biết tên người đã chạy.'], ['huntlord', 'Biết. Cả dòng họ ta mang cái tên đó.']]],
      ['jail', 'NHỐT LÃO VÀO LỒNG', [['huntlord', 'Rồi ngươi sẽ cần ta đấy, vua ạ.'], ['rina', 'Lồng này ông tự hàn. Chắc là êm.']]]],
  },
  talk: {
    intro: [
      ['', 'Hàng ngàn cái lồng xếp như tổ ong, đèn neon nhấp nháy. Một ông lão chống nỏ đứng giữa, miệng ngậm que diêm.'],
      ['huntlord', 'Giao mấy con thú ra đây. Ta nhốt chúng lại thì nó không gọi được. Đơn giản vậy thôi.'],
      ['mai', 'Phụng của cháu không ở lồng! Nó còn không chịu ngủ trong nhà!'],
      ['huntlord', 'Thứ trên núi kia thức dậy là vì thấy thú của các ngươi được cưng quá đấy.'],
      ['accor', 'Nó ghen à?'], ['huntlord', 'Không. Nó nhớ. Tệ hơn nhiều.'],
    ],
    boss: [['huntlord', 'Bốn mươi đời nhà ta canh chuyện này. Đừng phá!'], ['boren', 'Bốn mươi đời mà không ai nghĩ ra cách nào tử tế hơn cái lồng à?']],
    win: [['', 'Cửa lồng mở hết. Thú chạy ra, dụi đầu vào người mở khóa, rồi lại quay về phía bắc. Ở đó, sau mây, có một ngọn núi không có đỉnh.'], ['accor', 'Núi Trụ Trời. Đi thôi.']],
    lose: [['accor', 'Lồng này... chật thật...']],
  },
});
