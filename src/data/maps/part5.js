// Chương 17 tới 20: Người Ngoài Hành Tinh. Ô dịch chuyển, trọng lực thấp, trùm chiếm bốn ô, và trận cuối ở đúng cây cầu màn 1.
import chapter1 from './chapter1.js';
import { map, at, squad, chapter, spared } from './kit.js';

const team = (...spots) => squad(...spots).map(p => (['lucas', 'silke'].includes(p.unit) ? { ...p, when: spared(p.unit) } : p));
export const chapter17 = chapter(17, 5, {
  name: 'Đêm sao rơi', partyLevel: 24, foeLevel: 25, music: 'siege', base: 'a', rules: { support: true }, theme: { tint: 'rgba(80,20,60,.22)' }, scenes: { field: 'era3', castle: 'era3' },
  years: 'ĐÊM HÔM ĐÓ', dawn: 'Ngôi sao biết đi không phải một ngôi sao. Nó là hàng nghìn con tàu, và chúng tới đúng nơi màn sương vừa tắt.',
  grid: map([
    'qqqUaaaaaaaUqqq', 'qqUaaaaaaaaaUqq', 'aaaaUaaaaaUaaaa', 'aeaaaaaUaaaaaea', 'aaUqqaaaaaqqUaa', 'aaaqqUaaaUqqaaa', 'aaaaaaaUaaaaaaa', 'UaaUaaaaaaaUaaU', 'yyyyyyyyyyyyyyy', 'aaaaUaaaaaUaaaa',
    'qqaaaUaaaUaaaqq', 'qqUaaaaUaaaaUqq', 'aaaaqqaaaqqaaaa', 'aUaaqqaaaqqaaUa', 'yyyyyyyyyyyyyyy', 'aaaUaaaaaaaUaaa', 'aeaaaaaaaaaaaea', 'aaaaaaaaaaaaaaa', 'aSaaaaaaaaaaaHa', 'qqqaaaaaaaaaqqq',
  ]),
  players: team([7, 16], [9, 16], [5, 16], [7, 17], [5, 17], [9, 17], [7, 18]),
  enemies: [...at('legate', [7, 1]), ...at('voidling', [5, 6], [9, 6], [2, 9], [12, 9]), ...at('spore', [7, 7], [3, 3], [11, 3]), ...at('wyrm', [7, 4], [1, 5]), ...at('cloneDean', [5, 2], [9, 2]), ...at('wyrm', [13, 5])],
  reinforcements: [{ turn: 4, text: 'Một con tàu nữa đâm xuống phố!', units: at('voidling', [0, 14], [14, 14]) }],
  events: { '13,18': { type: 'chest', reward: { item: 'charm_spd' } } },
  barrage: { from: 2, every: 2, n: 2, dmg: 12, unit: 'legate' },
  win: { type: 'rout', text: 'Quét sạch quân đổ bộ' },
  talk: {
    intro: [
      ['', 'Thành phố cháy dưới cơn mưa sao băng. Mỗi ngôi sao rơi xuống lại nở ra thứ gì đó biết đi.'],
      ['boren', 'Mấy cái vòng tím trên đường! Bước vào vòng này, ra ở vòng kia.'],
      ['legate', 'Tìm thấy rồi. Một ngàn năm đi theo ánh sáng của nó. Giao Thuyết Ấn ra đây.'],
      ['accor', 'Các ngươi tới vì cái ấn này thôi sao?'],
      ['legate', 'Nhà vua của chúng ta cần nó. Ngài muốn gặp lại bạn bè.'],
    ],
    boss: [['legate', 'Ngươi có khuôn mặt giống hệt bức tượng trong phòng ngài.'], ['accor', 'Phòng của ai?']],
    win: [['legate', 'Ngài ấy... đang đợi trên mặt trăng. Ngài ấy đợi... chính...'], ['dean', 'Hắn bỏ lửng câu kìa. Tớ ghét kiểu đó.'], ['accor', 'Lấy tàu của chúng. Ta lên đó hỏi nốt.']],
    lose: [['accor', 'Trời... rơi rồi...']],
    loop: [['accor', 'Zhul. Lần này ngươi nói cho hết câu đi.'], ['legate', 'Bệ hạ...? Sao ngài lại đứng bên đó?']],
  },
});

export const chapter18 = chapter(18, 5, {
  name: 'Mặt trăng gãy cánh', partyLevel: 25, foeLevel: 26, music: 'moon', base: 's', rules: { support: true, gravity: true }, theme: { tint: 'rgba(40,10,80,.12)' }, scenes: { field: 'era5', castle: 'era5' },
  grid: map([
    'kkkkssssssskkkk', 'kkssssssssssskk', 'ksssukssskusssk', 'sssssssssssssss', 'ssksssusussskss', 'skkssssssssskks', 'sssseusssuessss', 'sssssssssssssss', 'kksssksssskssdk', 'ksssssssssssssk',
    'sssusssssssusss', 'szsssskskssssss', 'sssssssssssssss', 'ssussekkkessuss', 'sssssssssssssss', 'kssusssssssussk', 'sssssssssssssss', 'sssssssssssssss', 'sSsssssssssssHs', 'kkssssssssssskk',
  ].map(r => r.replace('d', 'k'))),
  players: team([7, 16], [9, 16], [5, 16], [7, 17], [5, 17], [9, 17], [7, 18]),
  enemies: [...at('moonlord', [7, 1]), ...at('cloneRina', [4, 9], [10, 9]), ...at('cloneLucas', [2, 7], [12, 7]), ...at('cloneDean', [5, 3], [9, 3], [7, 9]), ...at('spore', [3, 12], [11, 12]), ...at('voidling', [7, 5]), ...at('spore', [7, 11])],
  reinforcements: [{ turn: 5, text: 'Từ miệng hố, những cái bóng quen thuộc bò lên.', units: at('cloneRina', [0, 10], [14, 10]) }],
  events: {
    '1,11': { type: 'village', reward: { sect: 'suongmon' }, text: 'Trạm sao cũ còn giữ một ngụm sương trong bình kín, nhãn đề: VARKAS. Nắp bật ra. Sương quấn quanh tay người mở, hiền như khói bếp.' },
    '13,18': { type: 'chest', reward: { item: 'charm_def' } },
  },
  leader: 'moonlord', win: { type: 'rout', text: 'Tiễn mọi cái bóng về yên nghỉ' },
  talk: {
    intro: [
      ['', 'Trên mặt trăng, một bước chân đi được hai ô. Khắp nơi là những bộ giáp gãy, và bộ nào cũng khắc tên người trong đội.'],
      ['rina', 'Đây là kiếm của tôi. Tôi vẫn đang cầm nó mà.'],
      ['sisa', 'Họ là chúng ta. Của một lần khác.'],
      ['moonlord', 'Accor? Ngài về đón ta sao? Ta giữ chỗ này... lâu lắm rồi...'],
    ],
    boss: [['moonlord', 'Ngài hứa sẽ quay lại. Ngài hứa. Ngài hứa. Ngài hứa.'], ['accor', 'Lần này ta quay lại rồi. Nghỉ đi.']],
    win: [['moonlord', 'Trận nào ngài cũng thắng. Chỉ là... mỗi trận lại mất một người.'], ['', 'Bóng của Lucas tan thành bụi trắng. Trên cao, tàu mẹ mở cửa, như thể đã đợi sẵn.']],
    lose: [['accor', 'Không có... tiếng động nào cả...']],
    loop: [['accor', 'Ta xin lỗi. Ta đã để cậu ở lại đây một lần rồi.']],
  },
});

export const chapter19 = chapter(19, 5, {
  name: 'Trong lòng tàu mẹ', partyLevel: 26, foeLevel: 27, music: 'gate', base: 'Q', rules: { support: true }, scenes: { field: 'era5', castle: 'era5' },
  grid: map([
    'ZZZZZZZZZZZZZZZ', 'ZQQQZQQQQQZQQQZ', 'ZQeQZQQQQQZQeQZ', 'ZQQQQQQQQQQQQQZ', 'ZZZQZZQQQZZQZZZ', 'ZQQQQQQQQQQQQQZ', 'ZQZZQQZQZQQZZQZ', 'ZQZQQQQQQQQQZQZ', 'ZQQQZQQQQQZQQQZ', 'ZZQZZQZZZQZZQZZ',
    'ZQQQQQQQQQQQQQZ', 'ZQZZQQQzQQQZZQZ', 'ZQQQQQQQQQQQQQZ', 'ZZZQZZQQQZZQZZZ', 'ZQQQQQQQQQQQQQZ', 'ZQeQQQQQQQQQeQZ', 'ZQQQQQQQQQQQQQZ', 'ZQQQQQQQQQQQQQZ', 'ZQSQQQQQQQQQHQZ', 'ZZZQQQQQQQQQZZZ',
  ]),
  players: team([7, 16], [9, 16], [5, 16], [7, 17], [5, 17], [9, 17], [7, 18]),
  enemies: [...at('mothership', [7, 1]), ...at('voidling', [5, 5], [9, 5], [7, 8]), ...at('cloneRina', [3, 7], [11, 7]), ...at('cloneDean', [2, 3], [12, 3]), ...at('cloneLucas', [4, 10], [10, 10]), ...at('spore', [7, 12], [2, 8]), ...at('spore', [12, 8])],
  reinforcements: [{ turn: 4, text: 'Vách tàu mở ra như mí mắt.', units: at('voidling', [1, 14], [13, 14]) }],
  events: { '12,18': { type: 'chest', reward: { item: 'elixir' } } },
  barrage: { from: 2, every: 2, n: 3, dmg: 12, unit: 'mothership' },
  win: { type: 'defeat', unit: 'mothership', text: 'Phá Hạm Tâm (chiếm bốn ô)' },
  talk: {
    intro: [
      ['', 'Hành lang tàu mẹ lót đá, treo đuốc, có cả mùi cỏ sau mưa. Ai đó đã dựng lại tòa thành bên sông Lam trong lòng một con tàu.'],
      ['oldking', 'Các cậu tới rồi. Vẫn đủ người. Các cậu không biết điều đó quý thế nào đâu.'],
      ['accor', 'Bỏ mặt nạ ra.'],
      ['oldking', 'Khi nào ngươi đập xong trái tim con tàu này. Lần nào ngươi cũng đập nó trước.'],
    ],
    boss: [['mothership', 'THUYẾT ẤN: MỘT MẢNH CỦA TÀU NÀY. MỜI TRẢ LẠI.'], ['accor', 'Vậy là nó chưa từng thuộc về ai trong chúng ta.']],
    win: [
      ['', 'Hạm Tâm nổ tung. Một mảnh lõi văng ngược vào khe nứt thời gian, rơi về ba trăm năm trước màn 1, xuống chân một vị vua trẻ tên Varkas.'],
      ['silke', 'Mảnh đó... chính là Thuyết Ấn.'],
      ['oldking', 'Đúng vậy. Giờ thì đi theo ta. Ta muốn kết thúc ở nơi nó bắt đầu.'],
      ['', 'Khe nứt nuốt lấy cả đội. Khi mở mắt ra, trời vừa rạng sáng, và có tiếng nước chảy dưới hai cây cầu.'],
    ],
    lose: [['accor', 'Hành lang này... ta từng đi rồi...']],
    loop: [['oldking', 'Ngươi mang gương mặt của ta sớm hơn mọi lần.']],
  },
});

export const chapter20 = chapter(20, 5, {
  name: 'Cầu qua sông Lam', partyLevel: 26, foeLevel: 28, music: 'finale', theme: { tint: 'rgba(60,20,110,.16)', mist: true },
  grid: chapter1.grid,
  players: team([6, 15], [8, 15], [4, 15], [7, 15], [5, 16], [9, 15], [6, 17]),
  guests: [{ unit: 'young', x: 7, y: 18 }],
  enemies: [...at('oldking', [7, 2]), ...at('cloneRina', [5, 4], [9, 4]), ...at('cloneLucas', [2, 8], [9, 8]), ...at('cloneDean', [7, 7], [4, 3]), ...at('voidling', [6, 8], [10, 9]), ...at('spore', [3, 10], [9, 11]), ...at('wyrm', [11, 6])],
  reinforcements: [{ turn: 4, text: 'Khe nứt rách rộng thêm. Quá khứ đang bị kéo vào!', units: at('voidling', [0, 8], [10, 7]) }],
  events: { '6,1': { type: 'chest', reward: { item: 'elixir' } }, '8,1': { type: 'chest', reward: { item: 'elixir' } }, '2,9': { type: 'village', reward: { item: 'elixir' }, text: 'Các vị là... quân của vua Accor? Sao ai cũng nhìn cái làng này như sắp khóc vậy?' } },
  barrage: { from: 3, every: 2, n: 2, dmg: 12, unit: 'oldking' },
  win: { type: 'defeat', unit: 'oldking', text: 'Chặn Vua Không Mặt, giữ Accor trẻ còn sống' },
  lose: { type: 'death', unit: 'accor', guest: 'young' },
  ending: { text: 'Thuyết Ấn nằm giữa cây cầu, ấm như còn hơi người. Accor cúi xuống nhặt nó lên.', from: 'part1' },
  talk: {
    intro: [
      ['', 'Rạng sáng. Sông Lam. Bên bờ nam, một đám trẻ cầm kiếm sắt đang cãi nhau xem có nên qua cầu không.'],
      ['young', 'Đằng kia có ai đứng chắn đường mình kìa. Họ mặc gì lạ thế?'],
      ['boren', 'Trời ạ. Hồi đó cậu gầy nhom.'],
      ['accor', 'Chắn kín hai cây cầu. Không để thứ gì chạm tới bọn trẻ.'],
      ['oldking', 'Tránh ra. Ta chỉ cần nói với nó một câu: đừng qua sông.'],
    ],
    boss: [
      ['oldking', 'Ngươi biết ta là ai rồi. Ta thắng mọi trận, và chôn từng người bạn. Rồi sống thêm một ngàn năm.'],
      ['accor', 'Và ngươi quay lại, hết lần này tới lần khác, để cướp cái ấn.'],
      ['oldking', 'Để cứu họ!'], ['accor', 'Chính ngươi là hạm đội mà Varkas nhìn thấy.'],
    ],
    win: [
      ['oldking', 'Tay ta... lại run rồi. Ta quên mất nó run thế nào.'],
      ['accor', 'Run là còn sợ mất ai đó. Vậy là tốt.'],
      ['', 'Vua Không Mặt tan vào nắng sớm. Trên mặt cầu chỉ còn Thuyết Ấn, và một chiếc mặt nạ rỗng.'],
    ],
    lose: [['accor', 'Lại một vòng... nữa sao...']],
    loop: [['oldking', 'Hai chúng ta gặp nhau ở đây bao nhiêu lần rồi?'], ['accor', 'Đủ để lần này là lần cuối.']],
  },
});
