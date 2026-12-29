// Chương 4 và 5: khép lại phần Vua Cứu Nước. Kinh thành làm phản, nhật ký Varkas, ngôi sao biết đi.
import { map, at, squad, chapter } from './kit.js';

export const chapter4 = chapter(4, 1, {
  name: 'Kinh thành làm phản', partyLevel: 11, foeLevel: 12, music: 'siege', theme: { tint: 'rgba(24,20,70,.34)' },
  grid: map([
    '#######G#######', '#CCCCCCCCCCCCC#', '#C#CC#CCC#CC#C#', '#CCCCCCCCCCCCC#', '####CC#G#CC####', 'T..RRRRRRRRR..T', '.V.R.#.R.#.R.V.', '...R.#.R.#.R...', 'RRRRRRRRRRRRRRR', '.#.R..F.F..R.#.',
    '.#.R.......R.#.', 'V..R.#...#.R..V', 'RRRRRRRRRRRRRRR', '.T.#...R...#.T.', '...#.,.R.,.#...', 'S..RRRRRRRRR..H', '.#.R.T.R.T.R.#.', '...R...R...R...', 'T..RRRRRRRRR..T', 'MM.....R.....MM',
  ]),
  players: squad([7, 17], [9, 17], [5, 17], [7, 18], [5, 18], [9, 18], [7, 19]),
  enemies: [...at('hanphong', [7, 1]), ...at('guardsman', [7, 4], [4, 8], [10, 8]), ...at('marksman', [6, 9], [8, 9], [5, 3]), ...at('rider', [2, 12], [12, 12]), ...at('magister', [9, 3], [7, 6]), ...at('agent', [1, 7])],
  reinforcements: [{ turn: 4, text: 'Chuông thành đổ dồn. Phản quân tràn ra từ hai ngõ!', units: at('rider', [0, 8], [14, 8]) }],
  events: {
    '1,6': { type: 'village', reward: { item: 'charm_def' }, text: 'Bệ hạ còn sống! Tể tướng bảo ngài đã chết dưới lăng. Xin cầm lấy cái này, của cha tôi để lại.' },
    '13,6': { type: 'village', reward: { gold: 1500 }, text: 'Lính của tể tướng thu hết bạc trong phố. Chúng tôi giấu được một ít, giờ xin góp cho nhà vua thật.' },
    '0,11': { type: 'village', reward: { item: 'elixir' }, text: 'Tướng Hàn Phong không phải người xấu. Ông ấy chỉ nghe lệnh. Mà lệnh thì tới từ ngai trống.' },
    '14,11': { type: 'village', reward: { item: 'charm_spd' }, text: 'Đêm nào tể tướng cũng đứng trên tháp nhìn trời. Ông ta đếm sao, và lần nào cũng đếm hụt một ngôi.' },
    '14,15': { type: 'chest', reward: { item: 'brave_lance' } },
  },
  win: { type: 'defeat', unit: 'hanphong', text: 'Hạ tướng giữ cổng Hàn Phong' },
  talk: {
    intro: [
      ['', 'Sương tan được bảy ngày. Đoàn quân về tới kinh thành và thấy cổng đóng chặt, trên tường treo một lá cờ lạ.'],
      ['lucas', 'Cờ của tể tướng Mạc Sầu. Ông ta báo tang cậu từ ba hôm trước.'],
      ['accor', 'Ta chưa chết mà ngai đã có người ngồi thử.'],
      ['silke', 'Mạc Sầu dạy cả hai chúng ta đọc chữ. Ông ấy không làm gì mà không có lý do.'],
      ['hanphong', 'Người đứng dưới kia là kẻ giả mạo! Bắn!'],
    ],
    boss: [['hanphong', 'Giọng nói này... Không. Tể tướng bảo ngài đã chết.'], ['accor', 'Vậy ngươi nghe lệnh người sống hay người chết?']],
    win: [['hanphong', 'Bệ hạ... Là thần mù. Ông ấy đợi ngài trong điện. Không có lính canh.'], ['accor', 'Không lính canh?'], ['hanphong', 'Ông ấy nói: người mang tin xấu thì không cần khiên.']],
    lose: [['accor', 'Ngay trước cửa nhà mình...']],
    loop: [['accor', 'Lạ thật. Ta nhớ cả tiếng chuông sắp đổ.']],
  },
});

export const chapter5 = chapter(5, 1, {
  name: 'Ngai vàng trống', partyLevel: 12, foeLevel: 13, music: 'crypt', teach: 'vonghon', theme: { tint: 'rgba(40,10,50,.24)' }, scenes: { castle: 'throne' },
  grid: map([
    '###############', '#H#CCCCKCCCC#H#', '#C#CC#CCC#CC#C#', '#C#CCCCCCCCC#C#', '#CGCC#CCC#CCGC#', '#C#CCCCCCCCC#C#', '#C####CGC####C#', '#CCCCCCCCCCCCC#', '#C##C#CCC#C##C#', '#C#CCCCCCCCC#C#',
    '#C#C#CCCCC#C#C#', '#CGCCCCCCCCCGC#', '#C#C#CCCCC#C#C#', '#C#CCCCCCCCC#C#', '#C##C#CCC#C##C#', '#CCCCCCCCCCCCC#', '####CC#G#CC####', '#CCCCCCCCCCCCC#', '#CCCCCCCCCCCCH#', '####CCCCCCC####',
  ]),
  players: squad([7, 17], [9, 17], [5, 17], [7, 18], [5, 18], [9, 18], [7, 19]),
  enemies: [...at('chancellor', [7, 1]), ...at('guardsman', [7, 6], [7, 16], [4, 5], [10, 5]), ...at('magister', [5, 3], [9, 3], [7, 9]), ...at('agent', [1, 9], [13, 9]), ...at('marksman', [3, 11], [11, 11])],
  reinforcements: [{ turn: 5, text: 'Cửa ngầm sau tượng mở ra. Mật thám của tể tướng!', units: at('agent', [1, 15], [13, 15]) }],
  events: {
    '1,1': { type: 'chest', reward: { item: 'gold_axe' }, text: 'Rìu của ông nội Accor, vẫn còn vết mẻ từ trận đầu tiên.' },
    '13,1': { type: 'chest', reward: { item: 'promo_seal' } },
    '13,18': { type: 'chest', reward: { item: 'charm_hp' } },
  },
  win: { type: 'defeat', unit: 'chancellor', text: 'Hạ tể tướng Mạc Sầu' },
  choice: {
    key: 'chancellor', who: 'chancellor', text: 'Mạc Sầu quỳ dưới chân ngai, vẫn ôm chặt cuốn nhật ký. Ông ta không xin tha.',
    options: [['spare', 'THA MẠC SẦU', [['accor', 'Thầy đã dạy ta đọc. Giờ thầy sống mà đọc nốt cuốn này cho ta.'], ['chancellor', 'Một vị vua biết nghe tin xấu... Có lẽ lần này sẽ khác.']]],
      ['kill', 'XỬ TỬ', [['accor', 'Phản quốc thì chỉ có một án.'], ['chancellor', 'Phải. Lần nào... ngài cũng nói đúng câu đó.']]]],
  },
  talk: {
    intro: [
      ['', 'Điện ngai vàng tối om. Mạc Sầu đứng bên ngai, không ngồi. Trên tay ông ta là một cuốn sổ bọc da cháy sém.'],
      ['chancellor', 'Con đã giết Varkas. Con có biết ông ta canh cái gì không?'],
      ['accor', 'Ông ta canh sự bất tử của mình.'],
      ['chancellor', 'Ba trăm năm trước Varkas chạm vào Thuyết Ấn và thấy một hạm đội đang tìm nơi này.'],
      ['chancellor', 'Sương là tấm khiên ông ta dựng lên để che cả thế giới.'],
      ['silke', 'Vậy nên phải nuôi sương bằng mạng người...'],
      ['chancellor', 'Con đã đập vỡ tấm khiên, Accor. Ta chỉ còn cách dựng nó lại. Bằng máu ta, máu con, máu cả thành này!'],
    ],
    boss: [['chancellor', 'Ta ước gì mình nói dối.'], ['accor', 'Ta cũng ước vậy.']],
    win: [['chancellor', 'Trang cuối... Đọc trang cuối đi. Có một cái tên trong đó.'], ['', 'Đêm đăng quang, cả thành ngước nhìn trời. Giữa muôn vì sao đứng yên, có một ngôi sao bắt đầu di chuyển.']],
    lose: [['accor', 'Ông ta... nói thật sao...']],
    loop: [['chancellor', 'Con nhìn ta như đã nghe hết rồi. Vậy là con nhớ, đúng không?']],
  },
});
