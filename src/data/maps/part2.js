// Chương 6 tới 9: Thống Nhất Thế Giới. Đại bác bắn theo vùng, thành chiếm được thì đóng thuế, và Lucas đứng bên kia chiến tuyến.
import { map, at, squad, chapter } from './kit.js';

const CANNON = (n, unit) => ({ from: 2, every: 2, n, dmg: 9, unit });
export const chapter6 = chapter(6, 2, {
  name: 'Ốc đảo lửa', partyLevel: 13, foeLevel: 14, music: 'desert', base: 'x', scenes: { era2: 'desert', field: 'desert', castle: 'desert' },
  years: 'MƯỜI NĂM SAU', dawn: 'Accor nay là hoàng đế. Ngôi sao biết đi mỗi năm một sáng hơn, và chỉ một thế giới chung một lá cờ mới đủ sức đón nó.',
  grid: map([
    'XXXXxxxxxxxXXXX', 'XXxxx#CKC#xxxXX', 'Xxxxx#CCC#xxxxX', 'xxJxx##G##xxJxx', 'xxxxxxxxxxxxxxx', 'xFxxXXxxxXXxxFx', 'xxxxXxxxxxXxxxx', 'JxxxxxxxxxxxxxJ', 'xxxJxWWBWWJxxxx', 'xxxxWWWBWWWxxxx',
    'xxxJWWWBWWWJxxx', 'xxxxxWWBWWxxxxx', 'xXXxxxxxxxxxXXx', 'xXxxxxxxxxxxxXx', 'xxxxFxxxxxFxxxx', 'xxxxxxxxxxxxxxx', 'xxJxxxxxxxxxJxx', 'xxxxxxxxxxxxxxx', 'XxxSxxxxxxxHxxX', 'XXxxxxxxxxxxxXX',
  ]),
  players: squad([7, 16], [9, 16], [5, 16], [7, 17], [5, 17], [9, 17], [7, 18]),
  enemies: [...at('sandking', [7, 1]), ...at('camel', [4, 7], [10, 7], [2, 9], [12, 9]), ...at('sandgun', [6, 6], [8, 6], [1, 5], [13, 5]), ...at('dancer', [7, 7], [3, 11]), ...at('dancer', [11, 11])],
  reinforcements: [{ turn: 4, text: 'Bụi mù phía tây! Kỵ lạc đà vòng ra sau lưng!', units: at('camel', [0, 13], [14, 13]) }],
  events: { '11,18': { type: 'chest', reward: { item: 'charm_atk' } } },
  towns: { at: ['4,14', '10,14', '1,5', '13,5'], tax: 120 }, barrage: CANNON(1, 'sandking'),
  win: { type: 'defeat', unit: 'sandking', text: 'Hạ Sa Vương trong thành cát' },
  talk: {
    intro: [
      ['', 'Bụi vàng che kín mặt trời. Quanh ốc đảo, đại bác đồng xếp hàng chờ sẵn, nòng còn nóng.'],
      ['dean', 'Súng! Bắn xong nhớ há miệng ra cho khỏi điếc nhé cả nhà.'],
      ['silke', 'Ô nào đỏ lên là chỗ đạn sắp rơi. Đi khỏi đó trước khi hết lượt.'],
      ['accor', 'Chiếm được đồn nào thì cắm cờ đồn đó. Lính ta cần lương, dân họ cần yên.'],
      ['sandking', 'Vua xứ sương mù đòi dạy cát cách nằm yên ư?'],
    ],
    boss: [['sandking', 'Mười đời vua đến đây. Ta uống trà trong sọ của họ!'], ['accor', 'Vậy pha thêm một ấm. Ta tới bàn chuyện mười một.']],
    win: [['sandking', 'Ngươi thắng... Nói ta nghe, hoàng đế. Sau sa mạc là gì? Sau biển là gì? Bao giờ thì ngươi đủ?'], ['lucas', 'Câu đó tớ cũng muốn hỏi, Accor.'], ['accor', 'Khi ngôi sao kia dừng lại.']],
    lose: [['accor', 'Nước... cho mọi người... nước...']],
    loop: [['sandking', 'Ngươi bước đúng vào chỗ an toàn. Ai chỉ cho ngươi?']],
  },
});

export const chapter7 = chapter(7, 2, {
  name: 'Đỉnh Rồng Ngủ', partyLevel: 14, foeLevel: 15, music: 'swamp', base: '*', scenes: { field: 'snow', castle: 'snow', swamp: 'snow', throne: 'snow' }, theme: { mist: true },
  grid: map([
    '^^^^^^***^^^^^^', '^^^**##K##**^^^', '^^***#CCC#***^^', '^****##G##****^', '^*Y*********Y*^', '^***^^***^^***^', '**^^^*****^^^**', 'E*^*********^*V', '***Y*iiiii*Y***', '^***iiiiiii***^',
    '^*F*iiiiiii*F*^', '^***iiiiiii***^', '***Y*iiiii*Y***', '*^***********^*', '*^^**Y***Y**^^*', '****F*****F****', '**Y*********Y**', '***************', '^**S*******H**^', '^^***********^^',
  ]),
  players: squad([7, 16], [9, 16], [5, 16], [7, 17], [5, 17], [9, 17], [7, 18]),
  enemies: [...at('snowqueen', [7, 1]), ...at('skywing', [5, 5, { ai: 'guard' }], [9, 4], [1, 9]), ...at('bear', [6, 9], [8, 9], [2, 12]), ...at('icewitch', [2, 10], [12, 10], [7, 6]), ...at('bear', [12, 12]), ...at('skywing', [13, 9])],
  reinforcements: [{ turn: 5, text: 'Tiếng cánh vỗ trên đầu. Long kỵ từ hai sườn núi!', units: at('skywing', [0, 6], [14, 6]) }],
  events: {
    '0,7': { type: 'village', reward: { sect: 'longky' }, text: 'Trong hang, một con rồng băng nằm cuộn quanh vết thương. Không ai rút kiếm. Tới sáng, nó gục đầu lên tay người vừa băng bó cho nó.' },
    '14,7': { type: 'village', reward: { item: 'charm_res' }, text: 'Hậu của chúng tôi khóc mỗi lần thắng trận. Xin đừng để bà ấy phải thắng thêm lần nào nữa.' },
    '11,18': { type: 'chest', reward: { item: 'elixir' } },
  },
  towns: { at: ['4,15', '10,15', '2,10', '12,10'], tax: 120 },
  win: { type: 'defeat', unit: 'snowqueen', text: 'Hạ Tuyết Hậu trên đỉnh núi' },
  talk: {
    intro: [
      ['', 'Vương quốc phía bắc sống trên lưng núi. Ở đây người ta nuôi rồng thay vì nuôi ngựa, và chưa từng cúi đầu trước ai.'],
      ['lucas', 'Họ không gây chiến với ta, Accor. Họ chỉ không muốn vào liên minh.'],
      ['accor', 'Khi hạm đội tới, không ai được đứng ngoài.'],
      ['lucas', 'Cậu có nghe chính mình vừa nói gì không?'],
      ['snowqueen', 'Mặt băng này mỏng lắm, hoàng đế. Giống như lời hứa của ông.'],
    ],
    boss: [['snowqueen', 'Ông nói nhân danh cả thế giới. Đã ai hỏi thế giới chưa?'], ['accor', 'Không còn thời gian để hỏi.']],
    win: [['snowqueen', 'Dân ta sẽ treo cờ của ông. Nhưng họ sẽ dạy con cháu gọi ông bằng một cái tên khác.'], ['', 'Đêm đó Lucas không ngồi bên đống lửa chung. Anh đứng ngoài gió, nhìn về phía những ngôi nhà không thắp đèn.']],
    lose: [['accor', 'Lạnh... giống sương quá...']],
    loop: [['lucas', 'Cậu gọi tên tớ trong mơ suốt đêm qua. Cậu xin lỗi chuyện gì vậy?']],
  },
});

export const chapter8 = chapter(8, 2, {
  name: 'Hải chiến Buồm Đỏ', partyLevel: 15, foeLevel: 16, music: 'gate', base: '=', scenes: { field: 'ship', throne: 'ship', castle: 'ship' },
  grid: map([
    'WWWW=======WWWW', 'WWW====K====WWW', 'WWW==I===I==WWW', 'WWW=========WWW', 'WWWWWBWWWBWWWWW', 'WWWWWBWWWBWWWWW', '==WW=======WW==', '==IB=======BI==', '===W==I=I==W===', '===W=======W===',
    '=S=WWWBWBWWW=H=', 'WBWWWWBWBWWWWBW', 'WBWWWWBWBWWWWBW', 'W====W===W====W', 'W=I==B===B==I=W', 'W====W===W====W', 'W====B===B====W', 'WW==WW===WW==WW', 'WWWWWW=I=WWWWWW', 'WWWWWWW=WWWWWWW',
  ].map(r => r.replace('=I=WWWWWW', '===WWWWWW'))),
  players: squad([7, 14], [7, 15], [3, 13], [6, 13], [8, 15], [6, 16], [7, 17]),
  enemies: [...at('admiral', [7, 1]), ...at('bosun', [6, 9], [8, 9], [1, 8], [13, 8]), ...at('gunner', [5, 6], [9, 6], [7, 3]), ...at('duelist', [7, 7], [2, 9]), ...at('gunner', [12, 9])],
  reinforcements: [{ turn: 4, text: 'Hai chiếc thuyền áp mạn. Hải tặc nhảy sang!', units: at('bosun', [1, 13], [13, 13]) }],
  events: { '13,10': { type: 'chest', reward: { item: 'brave_bow' } } },
  barrage: CANNON(2, 'admiral'),
  win: { type: 'defeat', unit: 'admiral', text: 'Hạ Đô Đốc trên tàu chỉ huy' },
  talk: {
    intro: [
      ['', 'Hạm đội Buồm Đỏ là vương quốc cuối cùng chưa quy phục. Hai đoàn tàu móc câu vào nhau giữa biển động.'],
      ['boren', 'Ta già rồi, ghét biển. Đất mà biết lắc lư thì gọi gì là đất!'],
      ['silke', 'Pháo của họ ngắm từ tàu chỉ huy. Hạ Đô Đốc là pháo câm.'],
      ['lucas', 'Sau trận này là xong, đúng không? Cậu hứa rồi đấy.'],
      ['admiral', 'Biển này không có vua! Đốt buồm chúng nó!'],
    ],
    boss: [['admiral', 'Ta sinh ra đã tự do, sẽ chìm trong tự do!'], ['accor', 'Vậy hãy chìm cho nhanh.'], ['lucas', '...Accor?']],
    win: [
      ['', 'Buồm đỏ chìm dần. Hàng trăm thủy thủ bám ván trôi giữa sóng, gọi tên mẹ bằng một thứ tiếng lạ.'],
      ['lucas', 'Thả thuyền xuống vớt họ đi!'], ['accor', 'Không kịp. Ngôi sao đã sáng gấp đôi. Nhổ neo.'],
      ['lucas', 'Tớ theo một người biết run tay trước khi rút kiếm. Tớ không biết người này.'],
      ['', 'Sáng hôm sau, chỗ của Lucas trống không. Trên bàn chỉ còn huy hiệu cận vệ, lau sạch bóng.'],
    ],
    lose: [['accor', 'Nước... tràn vào rồi...']],
    loop: [['accor', 'Lucas, dù ta có nói gì sau trận này, cậu đừng đi.'], ['lucas', 'Đi đâu cơ?']],
  },
});

export const chapter9 = chapter(9, 2, {
  name: 'Người bên kia chiến tuyến', partyLevel: 16, foeLevel: 17, music: 'siege', theme: { tint: 'rgba(120,50,10,.16)' },
  grid: map([
    '###############', '#CCCC#CKC#CCCC#', '#C##CCCCCCC##C#', '#C#HC#CCC#CH#C#', '#CCCC##G##CCCC#', '##G###,R,###G##', '.....T.R.T.....', '.F..RRRRRRR..F.', '....R.....R....', '.TT.R.,T,.R.TT.',
    '....R.T#T.R....', '.F..R.,T,.R..F.', '....R.....R....', '.T..RRRRRRR..T.', '...T...R...T...', 'WWWWBWWBWWBWWWW', 'WWWWBWWBWWBWWWW', '..T.R..R..R.T..', '.V..RRRRRRR..S.', 'T..T...R...T..T',
  ]),
  players: squad([7, 17], null, [4, 17], [10, 17], [5, 18], [9, 18], [7, 19]),
  enemies: [{ unit: 'lucasfoe', x: 7, y: 1, mold: 'lucas', key: true }, ...at('legion', [7, 4], [7, 14], [2, 5]), ...at('lancer2', [4, 11], [10, 11]), ...at('gunner', [5, 7], [9, 7], [6, 3]), ...at('duelist', [2, 10], [12, 10]), ...at('legion', [12, 5])],
  reinforcements: [{ turn: 5, text: 'Kỵ binh liên minh giương cờ của Lucas!', units: at('lancer2', [0, 8], [14, 8]) }],
  events: {
    '1,18': { type: 'village', reward: { item: 'charm_def' }, text: 'Tướng Lucas bảo chúng tôi đừng chạy. Ông ấy nói hoàng đế từng là người tốt nhất ông ấy biết.' },
    '3,3': { type: 'chest', reward: { item: 'elixir' } }, '11,3': { type: 'chest', reward: { item: 'charm_atk' } },
  },
  towns: { at: ['1,7', '13,7', '1,11', '13,11'], tax: 150 }, barrage: CANNON(1, 'lucasfoe'),
  win: { type: 'defeat', unit: 'lucasfoe', text: 'Hạ Lucas' },
  choice: {
    key: 'lucas', who: 'lucasfoe', text: 'Lucas ngã xuống bậc thềm, tay vẫn nắm cây thương hai người từng đẽo chung hồi nhỏ.',
    options: [['spare', 'KÉO CẬU ẤY DẬY', [['accor', 'Cậu đúng. Từ sông Lam tới giờ, lần nào cậu cũng đúng.'], ['lucasfoe', 'Tay cậu... đang run kìa. Tốt. Tớ tưởng cậu quên cách rồi.']]],
      ['kill', 'KẾT LIỄU', [['accor', 'Một thế giới, một lá cờ. Không có ngoại lệ.'], ['lucasfoe', 'Vậy thì... đừng quên tên tớ. Ít nhất là vậy.']]]],
  },
  talk: {
    intro: [
      ['', 'Liên minh các xứ thua trận nổi dậy ở thủ đô cũ. Người cầm quân của họ cưỡi ngựa trắng và biết mọi thói quen của Accor.'],
      ['dean', 'Đó là chiến thuật đầu cầu sông Lam. Cậu ấy đang dùng bài của chúng ta.'],
      ['sisa', 'Em từng băng tay cho anh ấy. Giờ em phải chuẩn bị băng cho cả hai phía.'],
      ['accor', 'Lucas! Mở cổng ra!'],
      ['lucasfoe', 'Tớ sẽ mở. Khi nào người đứng dưới kia là cậu.'],
    ],
    boss: [['lucasfoe', 'Cậu chạy đà bên trái, vì chân phải cậu từng gãy. Tớ cõng cậu về mà.'], ['accor', 'Đừng nói nữa.'], ['lucasfoe', 'Tớ phải nói. Không ai khác dám.']],
    win: [['', 'Cổng thành mở. Không ai reo hò. Thế giới đã về một mối, và im lặng như một nấm mồ.']],
    lose: [['accor', 'Cậu thắng rồi... Lucas...']],
    loop: [['lucasfoe', 'Cậu khóc trước cả khi trận đánh bắt đầu. Chuyện gì đã xảy ra với cậu vậy?']],
  },
});
