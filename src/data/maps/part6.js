// Phần 2 của truyện, chương 21 tới 25: thời gian vỡ, năm thời đại dính vào nhau. Hai tướng mới: Accor trẻ và Mai.
import { map, at, squad, chapter, spared } from './kit.js';

/** Bảy người cũ rồi tới Accor trẻ, Mai, Varkas. Ai bị bỏ lại ở truyện trước thì vẫn vắng. */
export const team = (seven, ...news) => [...squad(...seven).map(p => (['lucas', 'silke'].includes(p.unit) ? { ...p, when: spared(p.unit) } : p)),
  ...news.map(([x, y], i) => ({ unit: ['young', 'mai', 'mistking'][i], x, y, ...(i === 2 ? { when: s => s.varkas !== 'banish' } : {}) }))];
export const SEVEN = [[7, 16], [9, 16], [5, 16], [7, 17], [5, 17], [9, 17], [7, 18]];
export const mixed = { rules: { support: true } };

export const chapter21 = chapter(21, 5, {
  ...mixed, name: 'Sáng hôm sau', partyLevel: 27, foeLevel: 28, music: 'siege', theme: { tint: 'rgba(255,120,60,.07)' },
  grid: map([
    '..qq..RRR..qq..', '.Tqq..RRR..qqT.', '......RRR......', '..U....R....U..', 'yyyyyyyyyyyyyyy', '..T....R....T..', '.....qqRqq.....', '.....qqRqq.....', '.......R.......', 'WWWWBWWBWWBWWWW',
    'WWWWBWWBWWBWWWW', '.......R.......', '..T.n..R..n.T..', '....n..R..n....', '.v.....R.....v.', '.......R.......', '..,....R....,..', '.......R.......', '.S.....R.....H.', 'TTT....R....TTT',
  ]),
  players: team(SEVEN),
  enemies: [...at('collector', [7, 1]), ...at('neonbones', [5, 5], [9, 5], [7, 8]), ...at('starcamel', [1, 7], [13, 7]), ...at('thread', [4, 8], [10, 8], [7, 4]), ...at('sentry', [3, 3], [11, 3]), ...at('skywing', [2, 11])],
  reinforcements: [{ turn: 4, text: 'Một góc phố rơi từ trên trời xuống, còn nguyên cả đèn!', units: at('neonbones', [0, 4], [14, 4]) }],
  events: { '13,18': { type: 'chest', reward: { item: 'elixir' } } },
  win: { type: 'defeat', unit: 'collector', text: 'Hạ Kẻ Thu Giờ' },
  talk: {
    intro: [
      ['', 'Accor mở mắt. Vẫn sông Lam, vẫn cây cầu. Nhưng giữa đồng lúa mọc lên một tòa nhà sáng đèn, và con lạc đà đang ăn cỏ dưới cột điện.'],
      ['boren', 'Ta uống có một ly thôi. Một ly!'],
      ['sisa', 'Mặt trời mọc ba lần rồi. Lần nào cũng ở cùng một chỗ.'],
      ['collector', 'Đừng cử động. Hôm nay đã được cất vào kho. Ngày mai thì bị hủy rồi.'],
      ['accor', 'Ai cho ngươi hủy ngày mai của chúng ta?'],
    ],
    boss: [['collector', 'Câu chuyện hay thì không nên kết thúc. Ngài ấy bảo thế.'], ['accor', 'Ngài ấy nào?']],
    win: [['collector', 'Tích... tắc... tích...'], ['', 'Trong lồng ngực hắn là một chiếc đồng hồ không kim. Bên trong có ai đó đang đập cửa.'], ['young', 'Cho ta ra! Ta còn phải qua sông!'], ['accor', '... Là ta. Hồi mười bảy tuổi.']],
    lose: [['accor', 'Lại là... buổi sáng ấy...']],
    loop: [['accor', 'Lần này ta đã buông tay rồi. Sao vẫn còn buổi sáng này?']],
  },
});

export const chapter22 = chapter(22, 5, {
  ...mixed, name: 'Chợ của năm thời', partyLevel: 28, foeLevel: 29, music: 'map', scenes: { castle: 'era2' },
  grid: map([
    'xxxxxxxyaaaaaaa', 'xJxxxxxyaqqaaaa', 'xxxxxxxyaqqaaaa', 'xxxxxJxyaaaaaga', 'xxxxxxxyaaagaaa', 'xxJxxxxyaaaaaaa', 'yyyyyyyyyyyyyyy', '***Y***ynnnnnvn', '*******ynvnnnnn', '*Y**^**ynnnnjnn',
    '*******ynnvnnnn', '*******ynnnnnnn', 'yyyyyyyyyyyyyyy', '.......R.......', '.T.....R.....T.', '...,...R...,...', '.......R.......', '.......R.......', '.S.....R.....H.', 'TTT....R....TTT',
  ]),
  players: team(SEVEN, [5, 15]),
  enemies: [...at('peddler', [7, 2]), ...at('starcamel', [3, 4], [2, 8]), ...at('dancer', [5, 1], [4, 7]), ...at('trooper', [10, 4], [12, 6]), ...at('neonblade4', [10, 9], [12, 8]), ...at('bear', [5, 10]), ...at('thread', [7, 7], [9, 11])],
  reinforcements: [{ turn: 5, text: 'Lái Buôn huýt sáo. Thêm bảo vệ chạy tới từ năm phía!', units: at('neonblade4', [14, 12], [0, 12]) }],
  events: { '13,18': { type: 'chest', reward: { item: 'charm_spd' } } },
  towns: { at: ['3,2', '12,2', '2,10', '12,10'], tax: 250 },
  win: { type: 'defeat', unit: 'peddler', text: 'Hạ Lái Buôn Giờ, đứng lên cờ để giành sạp' },
  talk: {
    intro: [
      ['', 'Năm con phố của năm thời đại đâm vào nhau thành một cái chợ. Người ta bán lại từng giờ đồng hồ, đựng trong lọ.'],
      ['young', 'Anh là ta thật à? Sao trông anh... mệt thế?'],
      ['accor', 'Vì có người lúc nào cũng muốn chạy qua sông trước cả đội.'],
      ['peddler', 'Mua đi, mua đi! Một buổi chiều có mẹ, giá rẻ thôi: đổi lấy cả tuần sau!'],
      ['rina', 'Dân ở đây bán hết ngày mai của họ rồi.'],
    ],
    boss: [['peddler', 'Vua à? Ngài có một ngàn năm trong người. Bán không?'], ['accor', 'Ta chỉ còn đúng một buổi sáng. Không bán.']],
    win: [['peddler', 'Hàng... trả lại hàng... đừng méc Ngài ấy...'], ['', 'Các lọ vỡ ra. Mọi người trong chợ bỗng nhớ ra mình định làm gì vào ngày mai.'], ['dean', 'Tớ nhớ ra rồi! Tớ định ngủ nướng.']],
    lose: [['accor', 'Hết giờ... thật rồi sao...']],
  },
});

export const chapter23 = chapter(23, 5, {
  ...mixed, name: 'Đoàn tàu trên băng', partyLevel: 29, foeLevel: 30, music: 'moon', base: '*', scenes: { field: 'snow', castle: 'snow' }, theme: { tint: 'rgba(60,90,160,.12)' },
  grid: map([
    '^^*****_*****^^', '^******_******^', '**Y****_****Y**', '*****UU_UU*****', '*****UU_UU*****', 'iii****_****iii', 'iiii***_***iiii', '**i****_****i**', '*Y***qq_qq***Y*', '*****qq_qq*****',
    '*******_*******', '**Y****_****Y**', 'iii****_****iii', 'iiiii**_**iiiii', '*******_*******', '*Y*****_*****Y*', '*******_*******', '*******_*******', '*S*****_*****H*', '^^*****_*****^^',
  ]),
  players: team(SEVEN, [5, 15], [9, 15]),
  enemies: [...at('conductor', [7, 1]), ...at('trooper', [5, 5], [9, 5]), ...at('icewitch', [4, 2], [10, 2]), ...at('skywing', [2, 6], [12, 6]), ...at('biker', [7, 10], [4, 10], [10, 10]), ...at('thread', [7, 7]), ...at('bear', [3, 8], [11, 8])],
  reinforcements: [{ turn: 4, text: 'Tiếng còi tàu. Lính nhảy xuống từ toa cuối!', units: at('biker', [0, 10], [14, 10]) }],
  events: { '13,18': { type: 'chest', reward: { item: 'charm_def' } } },
  barrage: { from: 2, every: 2, n: 2, dmg: 12, unit: 'conductor' },
  win: { type: 'defeat', unit: 'conductor', text: 'Chặn Trưởng Tàu' },
  talk: {
    intro: [
      ['', 'Con tàu chạy qua tuyết mà không có ga nào. Trên toa là những người đã bán ngày mai, ngủ say, mặt ai cũng cười.'],
      ['mai', 'Tránh đường! Con rồng này chưa học cách dừng lại đâu!'],
      ['', 'Một cô gái cưỡi rồng rơi xuống giữa đường ray, phủi tuyết, rồi nhìn cả đội như nhìn người trong sách.'],
      ['mai', 'Cháu tên Mai. Cháu tới từ ngày mai. Cái ngày mà mọi người đánh mất ấy.'],
      ['boren', 'Cháu gọi ta là gì? Ông à?! Ta mới có một ngàn lẻ bốn mươi!'],
    ],
    boss: [['conductor', 'Vé một chiều, thưa ngài. Tàu này không tới đâu cả, nên không ai bị lạc.'], ['mai', 'Bà cháu nói: đi lạc còn hơn đứng yên!']],
    win: [['conductor', 'Vậy là... tới ga rồi à...'], ['mai', 'Kẻ lấy cắp ngày mai tự gọi mình là Dệt Giờ. Cháu đi với mọi người. Cháu không còn chỗ nào để về cả.'], ['sisa', 'Vậy thì đi cùng. Đội này toàn người như thế.']],
    lose: [['accor', 'Lạnh... như ngày hôm qua...']],
  },
});

export const chapter24 = chapter(24, 5, {
  ...mixed, name: 'Lâu đài neon', partyLevel: 30, foeLevel: 31, music: 'neon', scenes: { castle: 'throne' }, theme: { tint: 'rgba(40,0,90,.16)' },
  grid: map([
    '###############', '#CCC#CCKCC#CCC#', '#CjC#CCCCC#CjC#', '#CCC#CCCCC#CCC#', '##C####D####C##', 'nnnnnnnnnnnnnnn', 'nvvnnvnnnvnnvvn', 'nvvnnnnnnnnnvvn', 'nnnnvvnvnvvnnnn', 'nnnnvtnvntvnnnn',
    'nnnnvvnvnvvnnnn', 'CCCCCCCCCCCCCCC', 'C#C##CCCCC##C#C', 'C#CCCCCCCCCCC#C', 'CCCCC#CCC#CCCCC', 'CCCCCCCCCCCCCCC', 'C#CCCCCCCCCCC#C', 'CCCCCCCCCCCCCCC', 'CSCCCCCCCCCCCHC', '###CCCCCCCCC###',
  ]),
  players: team(SEVEN, [5, 15], [9, 15]),
  enemies: [...at('neonking', [7, 1]), ...at('knightbot', [6, 3], [8, 3], [7, 6]), ...at('gunbot', [2, 2], [12, 2]), ...at('neonblade4', [4, 5], [10, 5]), ...at('drone', [3, 8], [11, 8]), ...at('guardsman', [6, 11], [8, 11]), ...at('thread', [7, 12])],
  reinforcements: [{ turn: 5, text: 'Áo giáp treo tường mở mắt, đèn xanh chạy dọc cánh tay!', units: at('knightbot', [0, 11], [14, 11]) }],
  events: {
    '5,9': { type: 'console', reward: { open: [[7, 4]] }, text: 'BÀN PHÍM khảm trên ngai cũ: "Tên bạn thân nhất?"', done: 'Cổng ngai vàng mở ra!' },
    '9,9': { type: 'console', reward: { turn: true, zap: 8 }, text: 'BÀN PHÍM: hệ thống bảo vệ lâu đài.', done: 'Trụ súng đổi phe, máy móc giật điện!' },
    '13,18': { type: 'chest', reward: { item: 'charm_atk' } },
  },
  win: { type: 'defeat', unit: 'neonking', text: 'Mở cổng rồi hạ Vua Neon' },
  talk: {
    intro: [
      ['', 'Tường đá, cờ thêu, và dây điện chạy như thường xuân. Trên ngai là một người có gương mặt của Accor, đèn neon trong mắt.'],
      ['neonking', 'Ta là người đã ở lại. Ở vòng lặp thứ bốn trăm, ta mệt quá, nên ta ngồi xuống đây.'],
      ['young', 'Thêm một ta nữa à? Có ai trong số chúng ta sống bình thường không?'],
      ['dean', 'Có bàn phím ở hai tòa nhà giữa sân. Như hồi ở Thành phố Biết Tuốt!'],
    ],
    boss: [['neonking', 'Ngồi xuống đi. Ở đây không ai già, không ai chết.'], ['accor', 'Cũng không ai cãi nhau xem ai nấu cơm.'], ['neonking', '... Ta quên mất chuyện đó.']],
    win: [['neonking', 'Bốn trăm vòng. Ta chưa từng hỏi Boren hôm nay ăn gì.'], ['boren', 'Khoai nướng. Lần nào cũng là khoai nướng.'], ['neonking', 'Nghe... ngon đấy.']],
    lose: [['accor', 'Cái ngai này... êm quá...']],
  },
});

export const chapter25 = chapter(25, 5, {
  ...mixed, name: 'Bảy người kia', partyLevel: 31, foeLevel: 32, music: 'finale', base: 'a', scenes: { field: 'era3', castle: 'era3' }, theme: { tint: 'rgba(60,20,110,.18)', mist: true },
  grid: map([
    'aaaaaaaaaaaaaaa', 'aUaaaaaaaaaaaUa', 'aaaaUaaaaaUaaaa', 'aaaaaaaaaaaaaaa', 'qqaaaUaaaUaaaqq', 'qqaaaaaaaaaaaqq', 'aaaaaaaUaaaaaaa', 'yyyyyyyyyyyyyyy', 'aagaaagagaaagaa', 'aaaaaaaaaaaaaaa',
    'aagaaagagaaagaa', 'yyyyyyyyyyyyyyy', 'aaaaaaaUaaaaaaa', 'qqaaaaaaaaaaaqq', 'qqaaaUaaaUaaaqq', 'aaaaaaaaaaaaaaa', 'aaaaaaaaaaaaaaa', 'aaaaaaaaaaaaaaa', 'aSaaaaaaaaaaaHa', 'aaaaaaaaaaaaaaa',
  ]),
  players: team(SEVEN, [5, 15], [9, 15]),
  enemies: [...at('lastboren', [7, 1]), ...at('shadeAccor', [7, 3]), ...at('cloneRina', [5, 3], [11, 6]), ...at('cloneLucas', [9, 3], [3, 6]), ...at('cloneDean', [5, 1], [12, 3]), ...at('shadeSilke', [9, 1]), ...at('shadeSisa', [7, 0]), ...at('thread', [5, 7], [9, 7]), ...at('shadeSilke', [2, 3])],
  reinforcements: [{ turn: 4, text: 'Thêm những cái bóng nữa đi ra từ các vòng lặp cũ.', units: at('cloneRina', [0, 9], [14, 9]) }],
  events: { '13,18': { type: 'chest', reward: { item: 'charm_hp' } } },
  win: { type: 'defeat', unit: 'lastboren', text: 'Hạ Boren Cuối Cùng' },
  talk: {
    intro: [
      ['', 'Sương tím phủ con phố đổ nát. Phía bên kia, bảy cái bóng bước ra, đi đúng đội hình mà Accor vẫn xếp.'],
      ['lastboren', 'Ở vòng của ta, chỉ mình ta về. Ta khiêng từng người một. Bảy chuyến. À, sáu.'],
      ['boren', '...'],
      ['lastboren', 'Dệt Giờ trả lại họ cho ta. Họ không nói gì, nhưng họ đứng đủ. Ngươi có hiểu không?'],
      ['boren', 'Hiểu. Nên để ta đánh trận này.'],
    ],
    boss: [['lastboren', 'Đừng bắt ta khiêng họ thêm lần nữa.'], ['boren', 'Đặt xuống đi, anh bạn. Lưng ngươi còng rồi kìa.']],
    win: [['lastboren', 'Nhẹ quá... Ta quên mất nhẹ là thế nào.'], ['', 'Bảy cái bóng cúi chào, rồi tan. Boren đứng im rất lâu, và hôm ấy không ai trêu ông câu nào.'], ['mai', 'Bà cháu kể ông Boren hay khóc lắm. Cháu cứ tưởng bà nói đùa.']],
    lose: [['accor', 'Bảy... chỉ còn...']],
  },
});
