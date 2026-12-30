// Màn 2: đầm lầy. Đường khô ở giữa đi nhanh nhưng lộ; vòng qua bìa rừng thì chậm mà kín.
export default {
  id: 'chapter2',
  title: 'CHƯƠNG 2',
  name: 'Đầm lầy Sương Đen',
  gold: 3500,            // chỉ dùng khi bắt đầu thẳng từ màn này
  partyLevel: 10,        // cấp tối thiểu của quân ta khi bắt đầu thẳng từ màn này
  theme: { tint: 'rgba(58,78,104,.38)', mist: true },
  scenes: { field: 'swamp', castle: 'swamp' },
  music: 'swamp',
  grid: [
    'OOOPOOOEOOOPOOO',
    'OOP..P.R.P..POO',
    'OP....FRF....PO',
    'P..~~..R..~~..P',
    '..~~~~.R.~~~~..',
    '.P~~P~~B~~P~~P.',
    '..~~~~~B~~~~~..',
    'P..~~~~B~~~~..P',
    '.P..~~~B~~~..P.',
    '....P..R..P....',
    '.V...RRR....P..',
    'P....R..~~~...P',
    '..P..R.~~~~~..P',
    '~~...R..~~~.V.P',
    '~~~..RRRR...P..',
    'P~~.....R......',
    '..P..,..R..P..~',
    'P....P..R.....~',
    '.S.....RR..P..P',
    'OP..,..R...P..O',
  ].map(row => [...row]),

  players: [
    { unit: 'accor', x: 7, y: 17 },
    { unit: 'lucas', x: 9, y: 16 },
    { unit: 'dean', x: 6, y: 18 },
    { unit: 'silke', x: 9, y: 18 },
    { unit: 'sisa', x: 8, y: 18 },
  ],
  enemies: [
    { unit: 'morva', x: 7, y: 1 },
    { unit: 'acolyte', x: 6, y: 3 },
    { unit: 'acolyte', x: 11, y: 5 },
    { unit: 'bones', x: 7, y: 7 },
    { unit: 'bones', x: 4, y: 9 },
    { unit: 'bones', x: 9, y: 9 },
    { unit: 'corpse', x: 3, y: 5 },
    { unit: 'corpse', x: 11, y: 11 },
    { unit: 'stalker', x: 13, y: 9 },
  ],
  // Viện binh hiện ra đầu lượt `turn` của phe ta, đi được từ lượt địch kế tiếp.
  reinforcements: [
    { turn: 4, text: 'Mặt đầm sủi bọt. Có thứ gì đó đang bò lên!', units: [{ unit: 'corpse', x: 0, y: 13 }, { unit: 'corpse', x: 10, y: 13 }] },
  ],

  events: {
    '1,10': { type: 'village', reward: { recruit: 'rina' }, who: 'rina', text: 'Dân làng đã rút hết, chỉ còn tôi giữ chỗ này. Lũ xương ấy giết thầy tôi. Cho tôi đi cùng!' },
    '12,13': { type: 'village', reward: { sect: 'nguthu' }, text: 'Người thợ săn kẹt chân dưới gốc cây đổ, một con sói xám nằm canh bên cạnh. Được kéo ra, ông huýt sáo, và con sói bước tới ngửi tay bạn.' },
    '6,2': { type: 'chest', reward: { item: 'silver_lance' }, text: 'Dưới lớp rêu trong đồn canh là một cây thương bạc còn nguyên.' },
  },
  market: ['dagger', 'steel_sword', 'silver_sword', 'killing_edge', 'armor_sword', 'dragon_sword', 'fire_sword', 'steel_lance', 'javelin', 'trident', 'heavy_lance', 'spear', 'steel_axe', 'hand_axe', 'hammer', 'steel_bow', 'crossbow', 'long_bow', 'killer_bow', 'thunder', 'ice', 'wind', 'light', 'leech', 'heal_staff', 'great_staff', 'sky_staff', 'vulnerary', 'elixir', 'promo_seal', 'charm_hp'],   // cửa hàng ở trại trước khi vào màn
  shop: ['steel_sword', 'steel_lance', 'steel_bow', 'fire', 'thunder', 'heal_staff', 'vulnerary', 'elixir', 'promo_seal'],

  win: { type: 'seize', x: 7, y: 0, text: 'Đưa Accor vào cửa hang phía bắc' },
  lose: { type: 'death', unit: 'accor' },

  talk: {
    intro: [
      ['', 'Hai ngày sau trận sông Lam, đoàn quân tới rìa đầm lầy. Sương dày đến mức đuốc cũng không soi quá mười bước.'],
      ['dean', 'Dấu chân đi vào thì nhiều. Dấu chân đi ra thì không có.'],
      ['silke', 'Garm chỉ là con tốt. Kẻ gọi sương lên nằm ở đâu đó dưới cái hang phía bắc.'],
      ['sisa', 'Có khói bếp ở căn nhà phía tây. Vẫn còn người sống trong đó!'],
      ['accor', 'Ghé qua đón họ, rồi tiến thẳng tới cửa hang. Đừng đứng lâu dưới bùn.'],
      ['morva', 'Cứ vào đi. Đầm này đang thiếu xác mới.'],
    ],
    boss: [
      ['morva', 'Chủ nhân ta đã ngủ ba trăm năm. Máu của ngươi sẽ đánh thức ngài.'],
      ['accor', 'Vậy ta sẽ xuống tận nơi, và ru ông ta ngủ lại.'],
    ],
    win: [
      ['accor', 'Hang sâu hơn ta tưởng. Có bậc đá, có cả đèn... Đây là một lăng mộ.'],
      ['silke', 'Lăng của Varkas. Vị vua đã đổi cả vương quốc lấy sự bất tử.'],
      ['accor', 'Nghỉ một đêm. Sáng mai ta kết thúc chuyện này.'],
    ],
    lose: [['accor', 'Sương... lạnh quá...']],
    loop: [['accor', 'Căn nhà phía tây có Rina. Người thợ săn ở phía đông. Đi thôi, lần này không bỏ sót ai.'], ['dean', 'Rina nào?']],
  },
};
