// Màn 3: lăng mộ. Phòng ngoài, vòng dung nham (đi vòng hai bên), rồi điện thờ của trùm cuối.
import { force, FORCE } from './kit.js';
export default {
  boost: force(FORCE[3]),
  id: 'chapter3',
  title: 'CHƯƠNG 3',
  name: 'Lăng vua Varkas',
  gold: 5500,
  partyLevel: 10,
  theme: { dark: true },
  music: 'crypt',
  grid: [
    'wwwwwwwwwwwwwww',
    'whdbddoAoddbdhw',
    'wdddddddddddddw',
    'wdcdddpppdddcdw',
    'wdddddpppdddddw',
    'wwwwwdddddwwwww',
    'wLLLwwdddwwLLLw',
    'wLlllllllllllLw',
    'wLllrLLLLLrllLw',
    'wLllLLLlLLLllLw',
    'wLllLLLlLLLllLw',
    'wLlllllllllllLw',
    'wwwwwwdddwwwwww',
    'wcdddwdddwdddcw',
    'wddodddddddoddw',
    'wdddddddddddddw',
    'wdmdwdddddwdhdw',
    'wwwwwbdddbwwwww',
    'wwwwwdddddwwwww',
    'wwwwwwdddwwwwww',
  ].map(row => [...row]),

  // bag: đồ mang theo khi bắt đầu thẳng từ màn này; chơi nối tiếp thì giữ túi đồ cũ.
  players: [
    { unit: 'accor', x: 7, y: 18, bag: ['steel_lance', 'silver_sword', 'rapier', 'elixir', 'promo_seal'] },
    { unit: 'lucas', x: 6, y: 17, bag: ['silver_lance', 'javelin', 'steel_sword', 'vulnerary'] },
    { unit: 'dean', x: 6, y: 18, bag: ['silver_bow', 'steel_bow', 'vulnerary'] },
    { unit: 'silke', x: 8, y: 18, bag: ['thunder', 'fire', 'vulnerary'] },
    { unit: 'sisa', x: 7, y: 19 },
    { unit: 'rina', x: 8, y: 17, optional: true },   // chỉ có mặt nếu đã gia nhập ở màn 2
    { unit: 'boren', x: 7, y: 17 },                  // gia nhập đầu màn này
  ],
  enemies: [
    { unit: 'varkas', x: 7, y: 1 },
    { unit: 'priest', x: 5, y: 3 },
    { unit: 'priest', x: 9, y: 3 },
    { unit: 'boneguard', x: 6, y: 5 },
    { unit: 'boneguard', x: 8, y: 5 },
    { unit: 'wyrm', x: 7, y: 9 },
    { unit: 'gazer', x: 2, y: 7 },
    { unit: 'gazer', x: 12, y: 7 },
    { unit: 'reaver', x: 4, y: 14 },
    { unit: 'reaver', x: 10, y: 14 },
    { unit: 'boneguard', x: 7, y: 12 },
  ],
  reinforcements: [
    { turn: 5, text: 'Nắp quan tài bật tung ở hai góc phòng ngoài!', units: [{ unit: 'reaver', x: 2, y: 13 }, { unit: 'reaver', x: 12, y: 13 }] },
  ],

  events: {
    '1,1': { type: 'chest', reward: { item: 'holy_sword' }, text: 'Dưới lớp bụi ba trăm năm, lưỡi kiếm vẫn sáng. Xác sống sợ nhất là thứ này.' },
    '13,1': { type: 'chest', reward: { item: 'elixir' } },
    '12,16': { type: 'chest', reward: { item: 'promo_seal' } },
  },
  market: ['silver_sword', 'killing_edge', 'brave_sword', 'fire_sword', 'ice_sword', 'blood_sword', 'silver_lance', 'spear', 'trident', 'brave_lance', 'bolt_lance', 'gold_lance', 'silver_axe', 'hand_axe', 'hammer', 'killer_axe', 'brave_axe', 'gold_axe', 'silver_bow', 'crossbow', 'long_bow', 'killer_bow', 'brave_bow', 'jade_bow', 'ice', 'light', 'leech', 'long_bolt', 'inferno', 'great_staff', 'far_staff', 'sky_staff', 'vulnerary', 'elixir', 'promo_seal', 'charm_hp', 'charm_atk', 'charm_spd', 'charm_def', 'charm_res'],   // cửa hàng ở trại trước khi vào màn
  shop: ['silver_sword', 'silver_lance', 'silver_bow', 'thunder', 'light', 'heal_staff', 'vulnerary', 'elixir', 'promo_seal'],

  win: { type: 'defeat', unit: 'varkas', text: 'Hạ vua xác sống Varkas' },
  lose: { type: 'death', unit: 'accor' },

  talk: {
    intro: [
      ['', 'Dưới lòng đầm lầy, bậc đá dẫn xuống một đại sảnh còn cháy đèn. Một người lính già đứng chờ, tựa vào cây kích.'],
      ['boren', 'Đời ông cố ta đã canh cửa này. Ta là người cuối cùng, và ta không giữ nổi nữa.'],
      ['accor', 'Vậy đừng giữ. Đi cùng bọn ta, mở nó ra và làm cho xong.'],
      ['boren', 'Ha! Lâu lắm mới có người nói câu đó. Coi chừng con rồng giữa hồ lửa, nó phun xa hai ô.'],
      ['varkas', 'Ba trăm năm... Cuối cùng cũng có một vị vua trẻ mang vương miện đến cho ta.'],
    ],
    boss: [
      ['varkas', 'Ngươi chém được thân xác này, nhưng sương phải còn mãi. Phải còn mãi!'],
      ['accor', 'Sương nào rồi cũng tan khi trời sáng.'],
    ],
    win: [
      ['varkas', 'Ánh sáng... Ta đã quên mất... nó ấm thế nào...'],
      ['varkas', 'Vua trẻ... giờ thì đến lượt ngươi canh trời...'],
      ['silke', 'Sương đang rút. Cậu nghe không? Có tiếng chim.'],
      ['accor', 'Canh trời? Thôi, về đã. Kinh thành đang đợi tin vui.'],
    ],
    lose: [['accor', 'Ta... chưa thể... dừng ở đây...']],
    loop: [['accor', 'Varkas. Ta biết ông đang che cho chúng ta khỏi cái gì.'], ['varkas', 'Vậy sao ngươi vẫn tới?']],
  },
};
