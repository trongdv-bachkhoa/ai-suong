// Màn 1. grid là 20 hàng x 15 cột, mỗi ký tự là một ô 16x16 (bảng ký hiệu ở terrain.js).
// Thêm màn mới: chép file này, đổi nội dung rồi thêm vào CHAPTERS trong maps/index.js.
// Trường tùy chọn (xem chapter2.js, chapter3.js): partyLevel, theme, scenes, music, reinforcements.

export default {
  id: 'chapter1',
  title: 'CHƯƠNG 1',
  name: 'Cầu qua sông Lam',
  gold: 1500,
  grid: [
    'M#############M',
    'MM#CCCHCHCCC#MM',
    'MT#CCCCKCCCC#TM',
    'TT#CC#CCC#CC#MM',
    'T.#CCCCCCCCC#M.',
    '..#####G#####..',
    '.T....TRT...T..',
    '..,....R....MM.',
    'RRRRRRRRRRR..MM',
    'R.VT......R.TMM',
    'R.......T.R..TT',
    'RRRRRR....RR..T',
    '.T..TR.,...R...',
    'WWWWWBWWWWWBWWW',
    '.T...R..T..R.T.',
    '..T..RRRRRRR...',
    'T......R...,..T',
    'TT..S..R..T..TT',
    '.TF....R.....T.',
    'M..T...R..T..MM',
  ].map(row => [...row]),

  players: [
    { unit: 'accor', x: 6, y: 15 },
    { unit: 'lucas', x: 8, y: 15 },
    { unit: 'dean', x: 5, y: 16 },
    { unit: 'silke', x: 8, y: 16 },
    { unit: 'sisa', x: 6, y: 17 },
  ],
  enemies: [
    { unit: 'garm', x: 7, y: 2 },
    { unit: 'gatekeeper', x: 7, y: 5 },
    { unit: 'vesna', x: 10, y: 3 },
    { unit: 'hexer', x: 5, y: 4 },
    { unit: 'bowman', x: 8, y: 9 },
    { unit: 'nyx', x: 10, y: 7 },
    { unit: 'rokh', x: 3, y: 8 },
    { unit: 'watcher', x: 9, y: 11 },
  ],

  // Rương và làng: đứng lên ô rồi chọn MỞ RƯƠNG / GHÉ THĂM. reward: { item } hoặc { gold }.
  events: {
    '6,1': { type: 'chest', reward: { item: 'promo_seal' } },
    '8,1': { type: 'chest', reward: { item: 'silver_sword' } },
    '2,9': { type: 'village', reward: { item: 'elixir' }, text: 'Cảm ơn các vị đã tới! Tướng Garm sợ phép thuật, giáp hắn chỉ chặn được gươm giáo. Hãy cầm lấy thứ này.' },
  },
  market: ['dagger', 'iron_sword', 'steel_sword', 'iron_lance', 'steel_lance', 'javelin', 'iron_bow', 'steel_bow', 'fire', 'thunder', 'wind', 'heal_staff', 'sky_staff', 'vulnerary', 'elixir'],   // cửa hàng ở trại trước khi vào màn
  shop: ['iron_sword', 'steel_sword', 'iron_lance', 'iron_bow', 'fire', 'heal_staff', 'vulnerary', 'promo_seal'],

  // reward còn có { recruit } để tướng gia nhập.
  // win: defeat (hạ unit), rout (diệt sạch địch), seize (Accor chiếm ô x,y). lose: death (unit ngã).
  win: { type: 'defeat', unit: 'garm', text: 'Hạ tướng giữ thành Garm' },
  lose: { type: 'death', unit: 'accor' },

  // [người nói, câu thoại]; để trống người nói là lời dẫn.
  talk: {
    intro: [
      ['', 'Rạng sáng, đoàn quân của Accor dừng lại bên bờ nam sông Lam. Bên kia là tòa thành vừa rơi vào tay giặc.'],
      ['lucas', 'Hai cây cầu còn nguyên. Chúng muốn dụ ta qua sông.'],
      ['accor', 'Vậy ta chọn chỗ để đánh. Giữ đầu cầu trước, đợi chúng tràn sang rồi hãy tiến.'],
      ['dean', 'Này, bên kia sông có ai đeo mặt nạ đứng nhìn mình. Ơ... biến mất rồi.'],
      ['silke', 'Trong thành có một Thuyết Ấn. Lấy được nó, sức mạnh của cậu sẽ thức tỉnh.'],
      ['garm', 'Một lũ trẻ con! Ai bước qua cổng thành này, ta chém!'],
    ],
    boss: [
      ['garm', 'Tới được đây cũng khá. Nhưng giáp của ta chưa từng thủng!'],
      ['accor', 'Vậy hôm nay sẽ là lần đầu.'],
    ],
    win: [
      ['garm', 'Không thể nào... Tòa thành... của ta...'],
      ['accor', 'Mở cổng, treo lại cờ của dân làng. Sáng mai ta đi tiếp về phương bắc.'],
    ],
    lose: [['accor', 'Mọi người... rút lui đi...']],
    loop: [['', 'Bờ sông này, giọng nói này. Accor đưa tay lên mặt và chạm vào một vết hằn, như của một chiếc mặt nạ.'], ['accor', 'Lần này ta sẽ làm khác.']],
  },
};
