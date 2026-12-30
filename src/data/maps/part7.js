// Phần 2 của truyện, chương 26 tới 30: đi tìm Ngày Mai. Varkas trẻ có thể theo đội, trận cuối là Kẻ Dệt Giờ khổng lồ.
import { map, at, chapter } from './kit.js';
import { team, SEVEN, mixed } from './part6.js';
import { BODY } from './hunts.js';

export const chapter26 = chapter(26, 5, {
  ...mixed, name: 'Thư viện trên biển', partyLevel: 31, foeLevel: 32, music: 'crypt', base: '=', scenes: { field: 'ship', castle: 'ship' }, theme: { tint: 'rgba(10,40,90,.18)' },
  grid: map([
    'WWW=========WWW', 'WW===v===v===WW', 'W====v===v====W', 'W=I==v===v==I=W', 'W=============W', 'W==vv=====vv==W', 'WWWW===I===WWWW', 'WWWWWW===WWWWWW', 'WWWW=======WWWW', 'W=============W',
    'W=v=v=v=v=v=v=W', 'W=============W', 'W=v=v=====v=v=W', 'W=============W', 'WWWW===I===WWWW', 'W=============W', 'W=============W', 'W=============W', 'WS===========HW', 'WWW=========WWW',
  ]),
  players: team(SEVEN, [5, 15], [9, 15]),
  enemies: [...at('blankpage', [7, 0]), ...at('page', [4, 2], [10, 2], [7, 4]), ...at('gunner', [2, 4], [12, 4]), ...at('bosun', [6, 8], [8, 8]), ...at('neonblade4', [3, 9], [11, 9]), ...at('page', [5, 11], [9, 11]), ...at('thread', [7, 9])],
  reinforcements: [{ turn: 4, text: 'Sách tự mở. Những trang chưa viết bay ra khỏi bìa!', units: at('page', [1, 11], [13, 11]) }],
  events: { '13,18': { type: 'chest', reward: { item: 'charm_res' } } },
  win: { type: 'defeat', unit: 'blankpage', text: 'Hạ Trang Trắng' },
  talk: {
    intro: [
      ['', 'Kho sách của Thủ Thư trôi trên một con tàu gỗ. Mọi cuốn đều dừng ở cùng một câu: "Và sáng hôm sau..."'],
      ['mai', 'Có một chương tên là Ngày Mai. Bà cháu đọc cho cháu nghe từ nhỏ. Giờ nó trắng bóc.'],
      ['blankpage', 'Chưa viết thì chưa sai. Chưa viết thì không ai đau. Ta là trang đẹp nhất.'],
      ['silke', 'Tớ từng nghĩ y như thế. Mất đúng một ngàn năm.'],
      ['young', 'Mấy cái kệ này che tên tốt đấy. Đi men theo kệ!'],
    ],
    boss: [['blankpage', 'Ngươi định viết gì lên ta?'], ['accor', 'Chữ xấu cũng được. Miễn là có chữ.']],
    win: [['', 'Trên trang giấy cuối hiện ra một dòng mờ: "Dệt Giờ được se từ sợi chỉ thừa của mỗi vòng lặp. Người đầu tiên buộc nút là Varkas."'], ['accor', 'Vậy thì đi hỏi ông ta. Lúc ông ta còn là người.']],
    lose: [['accor', 'Và sáng hôm sau...']],
  },
});

export const chapter27 = chapter(27, 5, {
  ...mixed, name: 'Ba trăm năm trước', partyLevel: 32, foeLevel: 33, music: 'gate', scenes: { castle: 'throne' }, theme: { tint: 'rgba(255,190,90,.09)' },
  grid: map([
    '###############', '#CCCCCCKCCCCCC#', '#C#CCCCCCCCC#C#', '#CCCCCCCCCCCCC#', '####CCCCCCC####', '.T##CC#C#CC##T.', '....CCCCCCC....', 'RRRRCCCCCCCRRRR', '....###G###....', '.T.....R.....T.',
    '...,...R...,...', 'WWWWBWWBWWBWWWW', '.......R.......', '.T..,..R..,..T.', '.......R.......', 'RRRRRRRRRRRRRRR', '.......R.......', '.......R.......', '.S.....R.....H.', 'TTT....R....TTT',
  ]),
  players: team(SEVEN, [5, 15], [9, 15]),
  enemies: [...at('varkasyoung', [7, 1]), ...at('guardsman', [5, 6], [9, 6], [7, 4]), ...at('knightbot', [2, 7], [12, 7]), ...at('magister', [4, 3], [10, 3]), ...at('marksman', [5, 9], [9, 9]), ...at('thread', [7, 10], [3, 12], [11, 12])],
  reinforcements: [{ turn: 5, text: 'Kèn thành vang lên. Đội cận vệ cuối cùng xông ra!', units: at('guardsman', [0, 7], [14, 7]) }],
  events: { '13,18': { type: 'chest', reward: { item: 'elixir' } } },
  win: { type: 'defeat', unit: 'varkasyoung', text: 'Hạ vua Varkas thời trẻ' },
  choice: {
    key: 'varkas', who: 'varkasyoung', text: 'Varkas trẻ buông trượng. Ông chưa đổi mạng ai lấy sương cả. Chưa.',
    options: [['trust', 'MỜI ÔNG ĐI CÙNG', [['accor', 'Ta biết ông sẽ làm gì. Đi với ta thì ông khỏi phải làm.'], ['varkasyoung', 'Ngươi tin một kẻ mà cả sử sách gọi là quỷ sao?'], ['accor', 'Sử cũng viết ta ăn thịt trẻ con.']]],
      ['banish', 'ĐỂ ÔNG Ở LẠI', [['accor', 'Ở lại với dân của ông. Trời có sập cũng đừng lấy mạng họ che.'], ['varkasyoung', 'Vậy lấy gì mà che?'], ['accor', 'Chúng ta sẽ lo.']]]],
  },
  talk: {
    intro: [
      ['', 'Thành phố dưới đáy đầm lầy, hồi chưa có đầm lầy. Trẻ con thả diều. Trên ngai là một vị vua trẻ, tay nắm mảnh sao còn ấm.'],
      ['varkasyoung', 'Ta thấy trong mảnh sao này cả ngàn con tàu. Và thấy các ngươi. Ngươi là kẻ sẽ giết ta.'],
      ['sisa', 'Ông ấy có quầng thâm mắt. Ông ấy lo tới mất ngủ, Accor ạ.'],
      ['accor', 'Ta tới để hỏi, không phải để đánh.'],
      ['varkasyoung', 'Vua nào cũng nói thế trước khi đánh.'],
    ],
    boss: [['varkasyoung', 'Sợi chỉ đầu tiên là ta buộc. Ta muốn dân ta có thêm một ngày. Chỉ một ngày!'], ['accor', 'Rồi thêm một ngày nữa. Ta hiểu mà.']],
    win: [['varkasyoung', 'Nút thắt nằm sau mặt trăng, nơi mọi ngày bị cất đi. Ta... buộc hơi chặt.']],
    lose: [['accor', 'Vị vua này... giống ta quá...']],
  },
});

export const chapter28 = chapter(28, 5, {
  ...mixed, name: 'Mặt trăng trong giếng', partyLevel: 33, foeLevel: 34, music: 'moon', base: 's', rules: { support: true, gravity: true }, scenes: { field: 'era5', castle: 'era5' }, theme: { tint: 'rgba(20,20,80,.16)', mist: true },
  grid: map([
    'kkksssssssssskk', 'ksssssssssssssk', 'ssssusssssussss', 'sssssssssssssss', 'sskssssssssskss', '~~~sssusssss~~~', '~~~~sssssss~~~~', '~O~~~sssss~~~O~', '~~~~~~sss~~~~~~', '~P~~~~sss~~~~P~',
    '~~~~ssssss~~~~~', 'ssssssszsssssss', '~~~~sssssss~~~~', '~P~~~sssss~~~P~', 'sssssssssssssss', 'sssssssssssssss', 'sssssssssssssss', 'sssssssssssssss', 'sSsssssssssssHs', 'kkssssssssssskk',
  ]),
  players: team(SEVEN, [5, 15], [9, 15], [11, 16]),
  enemies: [...at('moondragon', [7, 1]), ...at('wyrm', [3, 3], [11, 3]), ...at('acolyte', [5, 5], [9, 5]), ...at('voidling', [7, 8], [2, 11], [12, 11]), ...at('stalker', [5, 10], [9, 10]), ...at('thread', [7, 6], [4, 4], [10, 4])],
  reinforcements: [{ turn: 4, text: 'Mặt giếng gợn sóng. Có thứ gì bơi lên từ phía bên kia trăng!', units: at('wyrm', [0, 6], [14, 6]) }],
  events: { '13,18': { type: 'chest', reward: { item: 'elixir' } } },
  leader: 'moondragon', win: { type: 'defeat', unit: 'moondragon', text: 'Hạ Nguyệt Long (chiếm bốn ô)' },
  talk: {
    intro: [
      ['', 'Đáy giếng làng sông Lam có một mặt trăng. Nhảy xuống thì không ướt, chỉ thấy mình nhẹ bẫng.'],
      ['lucas', 'Hồi nhỏ mẹ dặn đừng cúi xuống giếng. Giờ thì tớ hiểu vì sao.'],
      ['mai', 'Con rồng của cháu run kìa. Nó gọi thứ dưới đó là... bà nội.'],
      ['moondragon', 'TA NUỐT NHỮNG NGÀY KHÔNG AI NHỚ. CÁC NGƯƠI CÓ NHIỀU NGÀY LẮM.'],
    ],
    boss: [['moondragon', 'ĐỂ TA GIỮ NỖI ĐAU GIÚP CÁC NGƯƠI.'], ['accor', 'Cảm ơn. Nhưng nó là của chúng ta.']],
    win: [['moondragon', 'CẦM LẤY... NẶNG ĐẤY...'], ['', 'Rồng há miệng, và một ngàn buổi sáng bay ra như đom đóm. Phía sau nó là một cánh cửa dệt bằng chỉ.']],
    lose: [['accor', 'Sâu... quá...']],
  },
});

export const chapter29 = chapter(29, 5, {
  ...mixed, name: 'Khung cửi thời gian', partyLevel: 34, foeLevel: 35, music: 'gate', base: 'Q', scenes: { field: 'era5', castle: 'era5' }, theme: { tint: 'rgba(120,20,90,.12)' },
  grid: map([
    'ZZZZZZZZZZZZZZZ', 'ZQQQQQQQQQQQQQZ', 'ZQeQQQQQQQQQeQZ', 'ZQQZQQZQZQQZQQZ', 'ZQQZQQQQQQQZQQZ', 'ZQQQQQQQQQQQQQZ', 'ZZZQZZQQQZZQZZZ', 'ZQQQQZQQQZQQQQZ', 'ZQZQQQQQQQQQZQZ', 'ZQQQQZQQQZQQQQZ',
    'ZZZQZZQQQZZQZZZ', 'ZQQQQQQQQQQQQQZ', 'ZQQZQQZQZQQZQQZ', 'ZQeQQQQQQQQQeQZ', 'ZQQQQQQQQQQQQQZ', 'ZQQQQQQQQQQQQQZ', 'ZQQQQQQQQQQQQQZ', 'ZQQQQQQQQQQQQQZ', 'ZQSQQQQQQQQQHQZ', 'ZZZQQQQQQQQQZZZ',
  ]),
  players: team(SEVEN, [5, 15], [9, 15], [11, 16]),
  enemies: [...at('shuttle', [7, 1]), ...at('shadeAccor', [7, 5]), ...at('knightbot', [4, 5], [10, 5]), ...at('neonbones', [3, 8], [11, 8]), ...at('starcamel', [2, 11], [12, 11]), ...at('page', [5, 2], [9, 2]), ...at('thread', [7, 7], [6, 9], [8, 9], [7, 11])],
  reinforcements: [{ turn: 3, text: 'Khung cửi kêu lách cách. Thêm chỉ!', units: at('thread', [1, 7], [13, 7]) }, { turn: 5, text: 'Khung cửi kêu lách cách, nhanh hơn trước!', units: at('neonbones', [1, 11], [13, 11]) }],
  events: { '12,18': { type: 'chest', reward: { item: 'elixir' } } },
  barrage: { from: 2, every: 2, n: 3, dmg: 13, unit: 'shuttle' },
  win: { type: 'defeat', unit: 'shuttle', text: 'Phá Con Thoi (chiếm bốn ô)' },
  talk: {
    intro: [
      ['', 'Một khung cửi lớn bằng cả thành phố. Mỗi sợi chỉ là một đời người, và con thoi chạy qua chạy lại, không nghỉ, không nghe ai gọi.'],
      ['silke', 'Nó đan năm thời đại vào nhau để không chỗ nào còn mép. Không có mép thì không có kết thúc.'],
      ['young', 'Vậy mình tìm chỗ nào nó đan lỗi.'],
      ['accor', 'Chỗ đan lỗi là chúng ta.'],
    ],
    boss: [['shuttle', 'LÊN. XUỐNG. LÊN. XUỐNG. ĐỪNG AI RỜI KHỎI TẤM VẢI.'], ['rina', 'Cắt.']],
    win: [['', 'Con thoi gãy. Cả tấm vải chùng xuống, và ở giữa nó có thứ gì đó rất lớn ngẩng đầu lên.'], ['mai', 'Nó... đang khóc à?']],
    lose: [['accor', 'Mắc... vào chỉ rồi...']],
  },
});

export const chapter30 = chapter(30, 5, {
  name: 'Ngày Mai', partyLevel: 35, foeLevel: 34, music: 'finale', hunt: 'titan6', under: 's', rage: 30, scenes: { field: 'era5' },
  grid: map([...BODY('s', 'k'), '...xxxaaannnsss', 'T..xxxaaannnsus', '...xJxaaannjsss', '.,.xxxagannnsss', 'yyyyyyyyyyyyyyy', '...xxxaaannnsss', '.T.xxxaUannnsss', '...xJxaaannnsus', '...xxxaaannjsss', '..,xxxaaannnsss', '...xxxaaannnsss', '..xxxxaaannnssu', 'T..xxxaaannnsss']),
  players: team([[7, 14], [9, 14], [5, 14], [6, 13], [4, 15], [10, 15], [7, 15]], [8, 13], [11, 14], [8, 16]),
  enemies: [{ unit: 'titan6', x: 6, y: 4, key: true }, { unit: 'titan6L', x: 2, y: 5, key: true }, { unit: 'titan6R', x: 11, y: 5, key: true }, ...at('neonbones', [5, 9]), ...at('knightbot', [9, 9]), ...at('starcamel', [2, 10], [12, 10]), ...at('thread', [4, 8], [10, 8])],
  guards: [['thread', 1, 8], ['thread', 13, 8], ['knightbot', 4, 8], ['neonbones', 10, 8]],
  win: { type: 'defeat', unit: 'titan6', text: 'Hạ Kẻ Dệt Giờ, giành lại Ngày Mai' },
  ending: { text: 'Ngày Mai nằm trong tay Accor, ấm như một hạt thóc. Dệt Giờ ngồi thụp giữa đống chỉ rối, chờ.', from: 'part2' },
  talk: {
    intro: [
      ['', 'Kẻ Dệt Giờ cao hơn mọi ngọn tháp. Mặt nó là một chiếc đồng hồ, và mười hai con số là mười hai lần Accor nói "chỉ một lần nữa".'],
      ['titan6', 'Ta sinh ra từ mỗi lần ngươi quay lại. Ngươi buông ta. Vậy ta phải làm gì bây giờ? Hết chuyện thì ta hết.'],
      ['young', 'Nó sợ. Giống ta hồi đứng ở đầu cầu.'],
      ['accor', 'Ta biết. Cả đội nghe đây: chặt hai tay nó, tránh ô đỏ, rồi đánh vào mặt đồng hồ.'],
      ['mai', 'Và đừng ai chết nhé. Cháu còn phải được sinh ra nữa!'],
    ],
    win: [['', 'Kim đồng hồ rung lên, rồi lần đầu tiên từ rất lâu, nhích sang con số tiếp theo.'], ['titan6', '... Tiếng gì vậy?'], ['accor', 'Tiếng của ngày mai. Nghe quen dần đi.']],
    lose: [['accor', 'Chỉ... một lần nữa...']],
    loop: [['accor', 'Ngươi được se từ nỗi nhớ của ta. Ta tới đón nó về.']],
  },
});
