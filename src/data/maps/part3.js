// Chương 10 tới 12: Hiện Đại. Lịch sử gọi Accor là bạo chúa, Silke không có trong hầm ngủ. Có bắn yểm trợ, bao cát để núp.
import { map, at, squad, chapter, spared } from './kit.js';

const team = (...spots) => squad(...spots).map(p => (p.unit === 'lucas' ? { ...p, when: spared('lucas') } : p));
const rules = { support: true };
export const chapter10 = chapter(10, 3, {
  name: 'Phố Không Tượng', partyLevel: 17, foeLevel: 18, music: 'city', base: 'a', rules, theme: { tint: 'rgba(20,24,60,.2)' }, scenes: { field: 'era3', forest: 'era3', castle: 'era3' },
  years: 'BẢY TRĂM NĂM SAU', dawn: 'Thuyết Ấn cho cả đội ngủ tới ngày hạm đội gần tới. Khi hầm mở ra, thế giới đã có đèn điện, xe tăng, và một cuốn sách giáo khoa.',
  grid: map([
    'qqqqqqaaaqqqqqq', 'qaaaqqaaaqqaaaq', 'qaVaqqaaaqqaHaq', 'qaaaaaagaaaaaaq', 'qqaqqqaaaqqqaqq', 'yyyyyyyyyyyyyyy', 'agaaaaaaaaaaaga', 'qqqaqqqgqqqaqqq', 'qqqaqqqaqqqaqqq', 'qaaaaqaaaqaaaaq',
    'qaTTaaaUaaaTTaq', 'qaTTaaaaaaaTTaq', 'qaaaaqaaaqaaaaq', 'qqqaqqqaqqqaqqq', 'aaaaaagagaaaaaa', 'yyyyyyyyyyyyyyy', 'aagaaaaaaaaagaa', 'qqqaaaaaaaaaqqq', 'qqSaaaaaaaaaqqq', 'qqqqaaaaaaaqqqq',
  ]),
  players: team([7, 16], [9, 16], [5, 16], [7, 17], [5, 17], null, [9, 17]),
  enemies: [...at('major', [7, 1]), ...at('sniper3', [7, 3], [1, 6], [13, 6]), ...at('raider', [3, 9], [11, 9]), ...at('trooper', [7, 7], [4, 14], [10, 14]), ...at('biker', [3, 5], [11, 5]), ...at('torch', [7, 11])],
  reinforcements: [{ turn: 4, text: 'Còi hụ! Mô tô quân cảnh chặn hai đầu phố!', units: at('biker', [0, 15], [14, 15]) }],
  events: {
    '2,2': { type: 'village', reward: { item: 'charm_hp' }, text: 'Cháu học ở trường là Accor ăn thịt trẻ con. Nhưng chú vừa che đạn cho cháu. Cháu sẽ gạch trang đó đi.' },
    '12,2': { type: 'chest', reward: { item: 'elixir' } },
  },
  win: { type: 'rout', text: 'Quét sạch quân cảnh trên phố' },
  talk: {
    intro: [
      ['', 'Giữa quảng trường, bức tượng Accor nằm úp mặt, dây cáp còn quấn quanh cổ. Trên bệ đá khắc: BẠO CHÚA ĐẦU TIÊN.'],
      ['rina', 'Ngủ một giấc dậy thành quái vật trong truyện dọa trẻ con. Hay đấy.'],
      ['sisa', 'Khoan đã. Đếm lại đi... Khoang ngủ của Silke trống không. Chăn còn gấp nguyên.'],
      ['accor', 'Không thể nào. Cô ấy là người đóng cửa hầm sau cùng.'],
      ['major', 'Bọn hóa trang kia! Đội vương miện là phạm luật. Bắn!'],
    ],
    boss: [['major', 'Mặt giống trong sách thật. Để ta sửa cho khớp cả đoạn kết!'], ['accor', 'Sách ấy ai viết?'], ['major', 'Người thắng, chứ ai!']],
    win: [['major', 'Ngài Rục... mới là vua thật... Ngài ấy có vương miện của ngươi...'], ['accor', 'Vương miện của ta?'], ['dean', 'Có bản đồ ga tàu trong túi hắn. Chúng chuyển quân dưới lòng đất.']],
    lose: [['accor', 'Sách... viết đúng rồi sao...']],
    loop: [['accor', 'Lần này ta sẽ tự tay viết lại trang đó.']],
  },
});

export const chapter11 = chapter(11, 3, {
  name: 'Ga ngầm số 9', partyLevel: 18, foeLevel: 19, music: 'crypt', base: 'a', rules, theme: { tint: 'rgba(10,14,30,.3)' }, scenes: { field: 'era3', castle: 'era3' },
  grid: map([
    'qqqqqqqaqqqqqqq', 'qaaaaaaaaaaaaaq', 'qagaaagagaaagaq', '_______________', '_______________', 'aaaaqqaaaqqaaaa', 'aagaqqagaqqagaa', 'aaaaqqaaaqqaaaa', '_______________', '_______________',
    'aaaagaaaaagaaaa', 'aqqaaaqaqaaaqqa', 'aqqagaqaqagaqqa', 'aaaaaaaaaaaaaaa', '_______________', '_______________', 'qaaagaaaaagaaaq', 'qaaaaaaaaaaaaaq', 'qSaaaaaaaaaaaHq', 'qqqqaaaaaaaqqqq',
  ]),
  players: team([7, 16], [9, 16], [5, 16], [7, 17], [5, 17], null, [9, 17]),
  enemies: [...at('ironking', [7, 1]), ...at('tank', [3, 4], [11, 4]), ...at('sniper3', [2, 6], [12, 6], [7, 6]), ...at('trooper', [4, 10], [10, 10]), ...at('raider', [7, 9], [1, 13]), ...at('torch', [7, 12]), ...at('raider', [13, 13])],
  reinforcements: [{ turn: 5, text: 'Đoàn tàu thứ hai vào ga. Lính nhảy xuống ray!', units: at('raider', [0, 8], [14, 8]) }],
  events: { '13,18': { type: 'chest', reward: { item: 'charm_spd' } } },
  barrage: { from: 2, every: 2, n: 2, dmg: 10, unit: 'ironking' },
  win: { type: 'defeat', unit: 'ironking', text: 'Phá tàu bọc thép Xích Vương' },
  talk: {
    intro: [
      ['', 'Dưới lòng phố, một đoàn tàu bọc thép nằm chắn đường hầm. Nó to như một tòa thành, và nó đang ngắm.'],
      ['boren', 'Hồi ta còn trẻ, thành trì đứng yên cho người ta đánh. Giờ nó chạy bằng bánh xích!'],
      ['dean', 'Ai có súng thì đứng sau yểm trợ. Tớ bắn theo cậu, cậu đánh theo tớ.'],
      ['ironking', 'PHÁT HIỆN BẢY TRĂM NĂM NỢ MÁU. BẮT ĐẦU THU HỒI.'],
    ],
    boss: [['ironking', 'GIÁP DÀY BA GANG. XÁC SUẤT THỦNG: KHÔNG.'], ['boren', 'Garm cũng nói y vậy. Ta còn giữ mảnh giáp của hắn làm chặn giấy.']],
    win: [['', 'Trong toa cuối có một bức ảnh cũ: lễ mở căn cứ, bốn mươi năm trước. Đứng góc ảnh là một cô gái đội mũ rộng vành, không già đi chút nào.'], ['sisa', 'Đó là Silke.'], ['accor', 'Cô ấy đã sống qua hết những năm đó. Một mình.']],
    lose: [['accor', 'Đèn hầm... tắt hết rồi...']],
    loop: [['accor', 'Bức ảnh ở toa cuối. Lần này ta phải nhìn kỹ mắt cô ấy.']],
  },
});

export const chapter12 = chapter(12, 3, {
  name: 'Căn cứ Vương Miện', partyLevel: 19, foeLevel: 20, music: 'siege', base: 'a', rules, scenes: { field: 'era3', castle: 'era3', throne: 'era3', era4: 'era3' },
  grid: map([
    'qqqqqqqqqqqqqqq', 'qaaaaqaaaqaaaaq', 'qataaqaKaqaaHaq', 'qaaaaaaaaaaaaaq', 'qqqaqqagaqqaqqq', 'aaaaaaaaaaaaaaa', 'agaagaaaaagaaga', 'aaaaaqqaqqaaaaa', 'yyyyyyyyyyyyyyy', 'aaaagaaaaagaaaa',
    'qqaaaaqaqaaaaqq', 'qqaagaqaqagaaqq', 'aaaaaaaaaaaaaaa', 'yyyyyyyyyyyyyyy', 'aagaaagagaaagaa', 'aqqqaaaaaaaqqqa', 'aqqqaaaaaaaqqqa', 'aaaaaagagaaaaaa', 'aSaaaaaaaaaaaaa', 'qqqaaaaaaaaaqqq',
  ]),
  players: team([7, 16], [9, 16], [5, 16], [7, 17], [5, 17], null, [9, 17]),
  enemies: [...at('warlord', [7, 2]), ...at('tank', [5, 5], [9, 5]), ...at('trooper', [7, 4], [4, 9], [10, 9]), ...at('sniper3', [1, 6], [13, 6], [7, 9]), ...at('torch', [4, 11], [10, 11]), ...at('biker', [2, 12], [12, 12])],
  reinforcements: [{ turn: 4, text: 'Cửa hầm xe mở ra. Thêm xe tăng!', units: at('tank', [0, 8], [14, 8]) }],
  events: {
    '2,2': { type: 'village', reward: { sect: 'thienco' }, text: 'Sau cánh cửa ghi tên Silke là một hầm ngủ thứ hai. Bên khoang trống có một chiếc đồng hồ chạy lùi, và dòng chữ khắc tay: "Tớ đi trước nhé."' },
    '12,2': { type: 'chest', reward: { item: 'charm_atk' } },
  },
  barrage: { from: 3, every: 2, n: 2, dmg: 10, unit: 'warlord' },
  win: { type: 'defeat', unit: 'warlord', text: 'Hạ quân phiệt đội vương miện' },
  talk: {
    intro: [
      ['', 'Quân phiệt Rục đứng trên ban công, đầu đội chính chiếc vương miện Accor để lại trong hầm. Dưới sân, đoàn quân hô vang tên Accor.'],
      ['warlord', 'Bạo chúa đầu tiên đã dạy ta: một thế giới, một lá cờ, không có ngoại lệ!'],
      ['accor', 'Đó... là lời của ta.'],
      ['rina', 'Vậy thì xuống mà xin lại, bệ hạ.'],
    ],
    boss: [['warlord', 'Ngươi là ai mà dám đội thứ rẻ tiền kia?'], ['accor', 'Là người ước gì ngươi đã chép sai bài.']],
    win: [
      ['warlord', 'Ta chỉ... làm đúng như sách... viết...'],
      ['', 'Accor nhặt vương miện lên, rồi đặt lại xuống đất. Trong phòng máy, một màn hình tự bật sáng.'],
      ['', '"CHÀO ACCOR. ĐỪNG LÀM ỒN NỮA. MẸ SẼ LO CHO MỌI NGƯỜI."'],
    ],
    lose: [['accor', 'Vương miện... nặng quá...']],
    loop: [['accor', 'Ta biết ai đang ở sau cái màn hình đó.']],
  },
});
