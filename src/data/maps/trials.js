// Nhiệm vụ thần khí: mỗi tướng một bản đồ riêng, đi cùng hai người thân nhất. Vào từ trại, thua không mất gì.
// Địch mạnh theo đúng đội đang chơi: level là cấp trung bình, n là số thứ tự màn sắp tới. hard: chỉnh sức địch riêng từng màn theo máy tự chơi; shelter: người phải che chở cứng cáp hơn theo sức địch.
// win.type thêm hai kiểu: hold (giữ tới hết `turns` lượt), gather (ghé đủ mọi ô trong events).
import { map, at, force, FORCE } from './kit.js';
import { RELICS } from '../relics.js';

const page = done => ({ type: 'chest', reward: { gold: 300 }, done }), door = done => ({ type: 'village', reward: { gold: 300 }, done });
const FIELD = { base: '.' };

export const TRIALS = {
  accor: {
    name: 'Cầu sông Lam, đêm ấy', hard: 6, spots: [[7, 11], [6, 12], [8, 12]], theme: { tint: 'rgba(10,20,80,.3)' }, music: 'moon',
    grid: ['TT.....G.....TT', 'T....R.R.R....T', '....R..R..R....', '...O...R...O...', 'WWWWWWBBBWWWWWW', 'WWWWWWBBBWWWWWW', 'WWWWWWBBBWWWWWW', 'WWWWWWBBBWWWWWW', 'WWWWWWBBBWWWWWW', 'T..O...R...O..T', '....T..R..T....', '.......R.......', 'T.....RRR.....T', 'TT...........TT'],
    enemies: [...at('fatherking', [7, 4]), ...at('ghostguard', [6, 6], [8, 6], [7, 2]), ...at('ghostbow', [5, 3], [9, 3])],
    reinforcements: [{ turn: 3, text: 'Quân giữ cầu năm ấy nghe tiếng gươm, đứng dậy hết!', units: at('ghostrider', [2, 12], [12, 12]) }],
    win: { type: 'defeat', unit: 'fatherking', text: 'Thắng bóng vua cha' },
    talk: {
      intro: [['', 'Accor nằm mơ thấy cây cầu cũ. Giữa cầu có một người quay lưng, lưỡi gươm chống xuống ván.'], ['fatherking', 'Kẻ nào muốn qua cầu thì bước qua ta.'], ['accor', 'Cha... Là con đây.'], ['fatherking', 'Con ta mới cao tới thắt lưng. Ngươi nói dối thì rút gươm ra!']],
      win: [['fatherking', 'Đòn cuối... Ta dạy đòn đó cho nó hôm sinh nhật bảy tuổi.'], ['accor', 'Con tập suốt mười năm, cha.'], ['fatherking', 'Vậy là cầu có người giữ rồi. Cầm lấy, ta nghỉ một lát.']],
      lose: [['fatherking', 'Về đi. Chưa tới lúc.']],
    },
  },
  dean: {
    name: 'Thành ốc Cổ Loa', hard: 6, spots: [[7, 13], [6, 13], [8, 13]], theme: { tint: 'rgba(60,40,10,.2)' }, scenes: { castle: 'dungeon' }, music: 'crypt', leader: 'goldturtle',
    grid: ['###############', '#CCCCCCCCCCCCC#', '#C###########C#', '#C#CCCCCCCCC#C#', '#C#C#######C#C#', '#C#C#CCCCC#C#C#', '#CCC#CCKCC#CCC#', '#C#C#CCCCC#C#C#', '#C#C###C###C#C#', '#C#CCCCCCCCC#C#', '#C###########C#', '#CCCCCCCCCCCCC#', '#######C#######', '......RRR......', '.T.........T...'],
    enemies: [...at('goldturtle', [6, 5]), ...at('ghostguard', [7, 9], [3, 6], [11, 6]), ...at('ghostbow', [4, 3], [10, 3], [7, 7])],
    win: { type: 'seize', x: 7, y: 6, text: 'Hạ Kim Quy, Dean lên NGAI' },
    talk: {
      intro: [['', 'Thành xoáy như vỏ ốc, ba vòng tường, một cửa vào. Tiếng đẩy bánh xe nỏ vẫn vang trong đất.'], ['goldturtle', 'Ta cho đi một chiếc móng, và một vương quốc mất vì nó. Ta không cho lần nữa.'], ['dean', 'Ta có xin đâu. Ta tới xem cái lẫy thôi.'], ['goldturtle', 'Kẻ trước cũng nói vậy.']],
      win: [['goldturtle', 'Ngươi bắn trượt một mũi. Mũi đó vốn trúng mắt ta.'], ['dean', 'Ngài già rồi. Bắn trúng thì kỳ lắm.'], ['goldturtle', 'Hừm. Cầm lấy. Và đừng để ai mượn, kể cả người mình thương.']],
      lose: [['goldturtle', 'Thành này lại ngủ tiếp.']],
    },
  },
  silke: {
    name: 'Thư viện giấy trắng', leader: 'echosage', hard: 1, spots: [[7, 12], [6, 12], [8, 12]], theme: { tint: 'rgba(40,10,60,.26)' }, music: 'crypt', base: 'd',
    grid: ['wwwwwwwwwwwwwww', 'whdddodddodddhw', 'wdddddddddddddw', 'wwwdwwwpwwwdwww', 'wdddwdddddwdddw', 'wdbddddcddddbdw', 'wdddwdddddwdddw', 'wwwdwwwdwwwdwww', 'wdddddddddddddw', 'whdodddddddodhw', 'wdddddddddddddw', 'wwwwwwwdwwwwwww', 'wdddddddddddddw', 'wwwwwwwwwwwwwww'],
    enemies: [...at('echosage', [7, 6]), ...at('ghostmage', [3, 2], [11, 2], [7, 4]), ...at('ghostguard', [3, 8], [11, 8])],
    events: { '1,1': page('Trang này viết: "Hôm nay có người hỏi tên ta."'), '13,1': page('Trang này viết: "Mẹ thích hoa màu tím."'), '1,9': page('Trang này viết: "Đừng ước nữa."'), '13,9': page('Trang này viết: "Ai đọc tới đây, xin gọi ta là Silke."') },
    win: { type: 'gather', text: 'Nhặt đủ bốn trang sách' },
    talk: {
      intro: [['', 'Kệ sách cao tới trần, cuốn nào cũng trắng tinh. Có tiếng bút sột soạt ở phòng giữa.'], ['echosage', 'Đừng tới gần. Ta đang nhớ ra một chuyện, sắp nhớ ra rồi.'], ['silke', 'Giọng nói đó... là giọng của ta.'], ['echosage', 'Bốn trang cuối bị gió thổi mất. Không có chúng thì ta chẳng là ai cả!']],
      win: [['silke', 'Bốn trang đây. Trang cuối có tên của ngươi. Cũng là tên ta.'], ['echosage', 'Vậy là... ta đã từng ước được quên. Và có người tới nhớ giùm.'], ['silke', 'Giờ thì khép sách lại, ngủ đi. Ta giữ phần còn lại.']],
      lose: [['echosage', 'Lại thêm một trang trắng...']],
    },
  },
  lucas: {
    name: 'Làng Phù Đổng', leader: 'anking', hard: 5, spots: [[7, 8], [6, 7], [8, 7]], music: 'map', turns: 7,
    grid: ['T..M...R...M..T', '...T...R...T...', 'T......R......T', '....,..R..,....', '..T..RRRRR..T..', '.....RRFRR.....', 'RRRRRRRRRRRRRRR', '.....RR.RR.....', '..T..RRRRR..T..', '....,..R..,....', 'T......R......T', '...T...R...T...', 'T..M...R...M..T'],
    guests: [{ unit: 'oldmother', x: 7, y: 5 }], guest: 'oldmother',
    enemies: [...at('ghostrider', [7, 1], [1, 6], [13, 6]), ...at('ghostbow', [4, 2], [10, 2])],
    reinforcements: [{ turn: 3, text: 'Ngựa sắt nhà Ân đổ xuống từ hai đầu làng!', units: at('ghostrider', [0, 6], [14, 6]) }, { turn: 4, text: 'ÂN VƯƠNG tự mình ra trận.', units: at('anking', [7, 0]) }, { turn: 6, text: 'Đợt cuối! Giữ thêm chút nữa thôi.', units: at('ghostbow', [2, 12], [12, 12]) }],
    win: { type: 'hold', turns: 7, text: 'Che cho bà mẹ qua 7 lượt' },
    talk: {
      intro: [['', 'Ngôi làng vắng tanh. Chỉ còn một bà mẹ ngồi bên bếp nguội, vá chiếc áo nhỏ xíu.'], ['oldmother', 'Con tôi ra trận rồi bay về trời. Tôi vá áo, lỡ nó về còn có cái mặc.'], ['lucas', 'Giặc tới kìa bà ơi, bà đi với cháu!'], ['oldmother', 'Tôi đi thì nó biết tìm tôi ở đâu.'], ['lucas', '... Vậy thì cháu ở lại với bà.']],
      win: [['oldmother', 'Cậu run mà vẫn đứng. Thằng bé nhà tôi hôm đó cũng run y như vậy.'], ['lucas', 'Dạ... cháu tưởng bà không thấy.'], ['oldmother', 'Bụi tre sau nhà nó nhổ dở một cây. Cậu cầm lấy mà đi, áo này tôi vá cho cậu.']],
      lose: [['lucas', 'Không được... Phải quay lại!']],
    },
  },
  rina: {
    name: 'Trống đồng Mê Linh', leader: 'eldersister', hard: 8, spots: [[7, 12], [6, 13], [8, 13]], theme: { tint: 'rgba(80,10,20,.18)' }, music: 'boss',
    grid: ['T.M...RRR...M.T', '.....RRRRR.....', '..T..R.F.R..T..', '.....RRRRR.....', 'WWWBBWWWWWBBWWW', 'WWWBBWWWWWBBWWW', '..,...RRR...,..', '.T...RRRRR...T.', '....RR...RR....', '.T...RRRRR...T.', '..,...RRR...,..', 'T......R......T', '....,..R..,....', 'T.............T'],
    enemies: [...at('eldersister', [6, 3]), ...at('youngersister', [8, 3]), ...at('ghostguard', [3, 6], [11, 6]), ...at('ghostbow', [5, 1], [9, 1])],
    win: { type: 'rout', text: 'Thắng hai chị em và quân họ' },
    talk: {
      intro: [['', 'Trống đồng nổi lên hai bên sông. Hai nữ tướng đứng tựa lưng nhau, vạt áo đỏ bay ngược gió.'], ['eldersister', 'Một mình mà dám qua sông à?'], ['rina', 'Hai đứa đi theo ta không nghe lời. Đuổi mãi không về.'], ['youngersister', 'Chị ơi, giống chị em mình hồi đầu ghê.'], ['eldersister', 'Vậy thử xem các ngươi có giữ được lưng cho nhau không!']],
      win: [['youngersister', 'Thua rồi. Mà vui, lâu lắm mới có người đánh thật.'], ['eldersister', 'Gươm này có đôi. Cầm một thanh thì nó chỉ là sắt.'], ['rina', 'Ta biết. Lúc nãy ta suýt trúng tên, có người kéo ta lại.']],
      lose: [['eldersister', 'Về luyện thêm đi, em gái.']],
    },
  },
  boren: {
    name: 'Hang Chằn Tinh', hard: 5, spots: [[7, 13], [6, 12], [8, 12]], theme: { tint: 'rgba(60,20,0,.2)' }, music: 'crypt', base: 'l',
    grid: ['rrrLLLlllLLLrrr', 'rrLLllllllLLLrr', 'rLLlllllllllLLr', 'LLllllLlLllllLL', 'LlllLLLlLLLlllL', 'LllLLLllLLLLllL', 'LlllLLLlLLLlllL', 'LLllllLlLllllLL', 'rLLlllllllllLLr', 'rrlllrlllrlllrr', 'rrllllllllllllr', 'rrrllrlllrllrrr', 'rrrllllllllllrr', 'rrrrrlllllrrrrr'],
    enemies: [...at('ogre', [6, 1]), ...at('packdragon', [3, 3], [11, 3]), ...at('packturtle', [7, 6], [4, 8], [10, 8]), ...at('packbird', [7, 9])],
    win: { type: 'defeat', unit: 'ogre', text: 'Hạ Chằn Tinh' },
    talk: {
      intro: [['', 'Miệng hang chất đầy khiên gãy. Trên vách có một cây búa cắm ngập tới cán.'], ['ogre', 'Lại một đứa tới lấy đầu ta về khoe với vua hả?'], ['boren', 'Vua thì ta ăn cơm chung mỗi tối, khoe gì. Ta tới lấy cây búa.'], ['ogre', 'Tất cả những kẻ này cũng tới lấy cây búa.']],
      win: [['ogre', 'Trăm phép... mà vẫn thua một thằng chỉ biết bổ thẳng.'], ['boren', 'Bổ thẳng thì khỏi phải nhớ. Nào, lên!'], ['', 'Cây búa rời vách đá nhẹ như nhổ một cọng cỏ. Boren cười ầm, cả hang rung theo.']],
      lose: [['ogre', 'Thêm một cái khiên cho bộ sưu tập.']],
    },
  },
  sisa: {
    name: 'Bãi Tự Nhiên', leader: 'waterlord', hard: 2, spots: [[7, 12], [6, 12], [8, 12]], theme: { tint: 'rgba(0,40,60,.2)' }, music: 'map',
    grid: ['WWWWWWWWWWWWWWW', 'WW..WWW.WWW..WW', 'W.V..W...W..V.W', 'W....BB.BB....W', 'WW..WWW.WWW..WW', 'WWBWWWWBWWWWBWW', 'W..T...R...T..W', 'W......R......W', 'W.V....F....V.W', 'W......R......W', 'WW..T..R..T..WW', 'WWWW...R...WWWW', 'WWW.........WWW', 'WWWWWWWWWWWWWWW'],
    enemies: [...at('waterlord', [7, 1]), ...at('ghostmage', [3, 1], [11, 1]), ...at('ghostguard', [3, 8], [11, 8]), ...at('packturtle', [7, 4])],
    reinforcements: [{ turn: 4, text: 'Nước dâng! Lính của Thần Nước bò lên bãi.', units: at('packturtle', [2, 10], [12, 10]) }],
    events: { '2,2': door('Cậu bé mở mắt, hỏi: "Trời sáng chưa cô?"'), '12,2': door('Bà cụ hết sốt, dúi cho một nắm ngô luộc.'), '2,8': door('Anh thuyền chài thở lại được, ôm vợ khóc.'), '12,8': door('Cô gái trẻ tỉnh dậy, nắm chặt tay Sisa.') },
    win: { type: 'gather', text: 'Cứu người ở bốn nhà' },
    talk: {
      intro: [['', 'Nước rút để lại bãi cát trắng và bốn mái nhà im lìm. Giữa bãi cắm một cây gậy hai đầu.'], ['waterlord', 'Người trong bốn nhà kia đã là của nước. Đừng phí công.'], ['sisa', 'Họ còn thở. Yếu thôi, nhưng ta nghe được.'], ['waterlord', 'Đầu tử của cây gậy trỏ một cái là ta tan. Sao ngươi không dùng?'], ['sisa', 'Vì cứu bốn người nhanh hơn giết một người.']],
      win: [['waterlord', 'Ngươi quay lưng lại với ta mà chạy đi cứu họ. Ba lần.'], ['sisa', 'Ngài cũng có đánh đâu. Ba lần.'], ['waterlord', '... Mang cây gậy đi. Nó đợi người biết đếm như ngươi.']],
      lose: [['sisa', 'Xin lỗi... Ta sẽ quay lại, cố thở nhé.']],
    },
  },
  young: {
    name: 'Trận giả thung lũng lau', hard: 9, spots: [[7, 13], [5, 13], [9, 13]], theme: { tint: 'rgba(120,90,20,.14)' }, music: 'map', leader: 'warlord12',
    grid: ['MM..T..F..T..MM', 'M......R......M', '...T..RRR..T...', '..,..T.R.T..,..', 'T......R......T', '..RRRRRRRRRRR..', '..R...T.T...R..', 'M.R..MM.MM..R.M', 'MMR..M...M..RMM', 'M.R..MM.MM..R.M', '..R...T.T...R..', '..RRRRRRRRRRR..', 'T.....,R,.....T', '..T....R....T..'],
    enemies: [...at('warlord12', [7, 1]), ...at('ghostrider', [2, 5], [12, 5]), ...at('ghostguard', [7, 5], [6, 3], [8, 3]), ...at('ghostbow', [7, 8])],
    win: { type: 'seize', x: 7, y: 0, text: 'Hạ Sứ Quân, Accor trẻ cắm cờ' },
    talk: {
      intro: [['', 'Thung lũng trắng xóa bông lau. Lũ trẻ cưỡi trâu dàn trận, đứa nào cũng đòi làm tướng.'], ['young', 'Luật là gì?'], ['warlord12', 'Mười hai phe, một ngọn đồi. Ai cắm cờ lên đỉnh thì cả bọn theo người đó!'], ['young', 'Hồi nhỏ ta thua trò này suốt. Toàn vì mải quay lại đợi mấy đứa chạy chậm.']],
      win: [['warlord12', 'Cậu dừng lại đỡ thằng Tí té ngã. Giữa trận luôn!'], ['young', 'Ừ. Ta biết. Lại suýt thua.'], ['warlord12', 'Vậy tụi này theo cậu. Mười một phe kia cũng nói thế. Cờ đây, đừng làm rơi nha.']],
      lose: [['warlord12', 'Thua thì chăn trâu giùm bọn này một buổi!']],
    },
  },
  mai: {
    name: 'Đêm dài nhất', leader: 'nightbird', hard: 3, spots: [[7, 7], [6, 8], [8, 8]], theme: { tint: 'rgba(4,6,40,.42)' }, music: 'moon', turns: 7, base: '*',
    grid: ['^^***********^^', '^**Y***Y***Y**^', '***************', 'Y***^*****^***Y', '******YYY******', '**Y*********Y**', '***************', '^******F******^', '***************', '**Y*********Y**', '******Y*Y******', 'Y***^*****^***Y', '***************', '^^***Y***Y***^^'],
    enemies: [...at('packbird', [2, 2], [12, 2], [7, 2]), ...at('packmist', [1, 7], [13, 7])],
    reinforcements: [{ turn: 3, text: 'Bóng tối lại dày thêm một lớp.', units: at('packwolf', [2, 12], [12, 12]) }, { turn: 4, text: 'HẮC PHỤNG xòe cánh che hết sao.', units: at('nightbird', [6, 1]) }, { turn: 6, text: 'Trời tối nhất là lúc sắp sáng!', units: at('packbird', [1, 5], [13, 5]) }],
    win: { type: 'hold', turns: 7, text: 'Giữ bếp lửa tới sáng (7 lượt)' },
    talk: {
      intro: [['', 'Trên đỉnh núi tuyết chỉ có một bếp lửa. Bên bếp là chiếc nôi rỗng đan bằng trăm sợi mây.'], ['mai', 'Mẹ kể, đêm trăm đứa con chia tay, mẹ đốt lửa ở đây cho chúng nhìn thấy đường.'], ['mai', 'Lửa sắp tắt rồi. Mình trông giùm mẹ một đêm nha?'], ['', 'Từ trong bóng tối, có thứ gì đó rất lớn đang thở.']],
      win: [['', 'Vệt hồng đầu tiên hiện ở chân trời. Hắc Phụng rụng từng chiếc lông, dưới lớp đen là lông vàng.'], ['mai', 'Ơ... Hóa ra nó cũng chỉ lạnh thôi.'], ['', 'Trong tro bếp có một vỏ trứng còn đỏ. Mai nhặt lên, nó vừa khít cổ cây thương.']],
      lose: [['mai', 'Lửa tắt mất rồi... Cháu nhóm lại ngay đây!']],
    },
  },
  mistking: {
    name: 'Phòng ký lệnh', hard: 9, spots: [[7, 12], [6, 12], [8, 12]], theme: { tint: 'rgba(40,20,80,.3)' }, scenes: { castle: 'throne' }, music: 'boss', base: 'C',
    grid: ['###############', '#CCCC##K##CCCC#', '#CCCCCCCCCCCCC#', '#CC#CCCCCCC#CC#', '#CCCCC#C#CCCCC#', '###CCCCCCCCC###', '#CCCC#CCC#CCCC#', '#CCCCCCCCCCCCC#', '#CC#CCCGCCC#CC#', '#CCCCCCCCCCCCC#', '###CC#CCC#CC###', '#CCCCCCCCCCCCC#', '#CCCCCCCCCCCCC#', '#######G#######'],
    enemies: [...at('oldvarkas', [7, 2]), ...at('ghostmage', [4, 2], [10, 2]), ...at('ghostguard', [6, 5], [8, 5]), ...at('packmist', [2, 7], [12, 7])],
    reinforcements: [{ turn: 3, text: 'Cửa phòng bật mở. Vệ binh năm xưa ùa vào!', units: at('ghostrider', [7, 13], [4, 12]) }],
    win: { type: 'defeat', unit: 'oldvarkas', text: 'Thắng chính mình năm xưa' },
    talk: {
      intro: [['', 'Căn phòng Varkas quen từng viên gạch. Trên bàn là tờ lệnh dựng sương, mực còn ướt.'], ['oldvarkas', 'Ngươi tới để ngăn ta à? Ngoài kia có cả một hạm đội. Ta không còn cách nào khác!'], ['mistking', 'Còn. Ngươi chỉ không chịu hỏi ai.'], ['oldvarkas', 'Hỏi ai? Quanh ta có còn người nào đâu.']],
      win: [['oldvarkas', 'Ngươi có hai người đi cùng... Hèn gì.'], ['mistking', 'Họ ồn lắm. Nhưng mà quen rồi.'], ['', 'Varkas xé tờ lệnh cũ. Ông lấy một tờ giấy trắng, đặt con ấn lên, và lần này không cần tới máu.']],
      lose: [['oldvarkas', 'Thấy chưa. Một mình thì chỉ có thế thôi.']],
    },
  },
};
/** Ghép màn từ trạng thái { id: tướng, team: [tướng, bạn, bạn], level, n, era }. */
export function trialStage({ id, team, level, n, era = 1 }) {
  const t = TRIALS[id], late = Math.max(0, level - 12), s = Math.max(0, t.hard * Math.max(0.3, Math.min(1, (level - 5) / 10)) + (FORCE[n] || 0) * 0.35 + late * 0.15), f = force(s, 0.35);   // địch ở đây toàn đồ thời đầu nên bù thêm sát lực theo cấp
  const boost = { levels: 0, bonus: { ...f.bonus, atk: Math.round(f.bonus.atk + late * 0.35), hp: Math.round(f.bonus.hp + late * 0.4) }, boss: { hp: Math.round(14 + level * 1.3 + s) } };
  return {
    id: `trial_${id}`, gate: true, trial: id, ...(era > 1 ? { era } : {}), title: 'THẦN KHÍ', gold: 0, market: [], shop: [], events: {}, music: t.music, ...FIELD, ...t, grid: map(t.grid), name: t.name,
    partyLevel: level, foeLevel: level, boost, lose: { type: 'death', unit: id, ...(t.guest ? { guest: t.guest } : {}) }, shelter: { hp: Math.round(10 + s), def: Math.round(2 + s * 0.6 + late * 0.25), res: Math.round(s * 0.6 + late * 0.25) },
    players: team.map((unit, i) => ({ unit, x: t.spots[i][0], y: t.spots[i][1] })), relic: RELICS[id].name,
  };
}
