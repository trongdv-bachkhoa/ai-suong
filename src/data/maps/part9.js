// Phần 3 của truyện, chương 36 tới 40: leo Núi Trụ Trời tới chỗ Hỗn Độn, con thú đầu tiên, con duy nhất không ai chọn.
import { map, at, chapter } from './kit.js';
import { team, SEVEN, mixed } from './part6.js';
import { BODY } from './hunts.js';

const NEWS = [[5, 15], [9, 15], [11, 16]];

export const chapter36 = chapter(36, 5, {
  ...mixed, name: 'Bậc thang mây', partyLevel: 40, foeLevel: 41, music: 'moon', base: '*', scenes: { field: 'snow', castle: 'snow' }, theme: { tint: 'rgba(255,150,200,.14)', mist: true },
  grid: map([
    'WWWW*******WWWW', 'WWW*********WWW', 'WW***********WW', 'WWW**Y***Y**WWW', 'WWWWW*****WWWWW', 'WWWWWW***WWWWWW', '***WWW***WWW***', '****WWWBWWW****', '*Y**WWWBWWW**Y*', '****BBBBBBB****',
    '***WWWWBWWWW***', '**WWWWWBWWWWW**', 'WWWWW**B**WWWWW', 'WWW*********WWW', '***************', '***************', '***************', '***************', '*S***********H*', '^^***********^^',
  ]),
  players: team(SEVEN, ...NEWS),
  enemies: [...at('wildqilin', [7, 1]), ...at('packbird', [4, 2], [10, 2], [7, 5]), ...at('icewitch', [5, 1], [10, 1]), ...at('packdragon', [1, 7], [13, 7]), ...at('packwolf', [2, 9], [12, 9], [7, 9]), ...at('packmist', [6, 4], [8, 4])],
  reinforcements: [{ turn: 4, text: 'Mây tách ra. Cả đàn phi trên không trung lao xuống!', units: at('packdragon', [0, 14], [14, 14]) }],
  events: { '13,18': { type: 'chest', reward: { item: 'elixir' } } },
  win: { type: 'defeat', unit: 'wildqilin', text: 'Hạ Lân Tổ (chiếm bốn ô)' },
  talk: {
    intro: [
      ['', 'Bậc thang lên núi xây bằng mây. Bước chậm thì đứng được, bước nhanh thì cũng đứng được, chỉ có đứng lại mà nghĩ là rơi.'],
      ['lucas', 'Vậy là tớ rơi chắc rồi. Tớ nghĩ nhiều lắm.'],
      ['sisa', 'Kỳ lân đi được trên mây. Rùa, rắn cũng lội được. Đừng dồn hết lên cầu giữa!'],
      ['wildqilin', 'Kỳ lân chỉ hiện ra khi còn người trung nghĩa. Ta đã đợi ngàn năm. Rồi thôi đợi.'],
    ],
    boss: [['wildqilin', 'Người nào rồi cũng bỏ chạy.'], ['lucas', 'Tớ từng chạy rồi. Tớ quay lại được. Mệt lắm, nhưng được.']],
    win: [['wildqilin', 'Cậu bé... cậu còn sợ không?'], ['lucas', 'Sợ chứ. Đi cùng nhé?'], ['', 'Kỳ lân già không đi cùng. Nó nằm chắn ngang bậc thang, để không con thú nào phía dưới lên thêm nữa.']],
    lose: [['accor', 'Đứng lại mà nghĩ... mất rồi...']],
  },
});

export const chapter37 = chapter(37, 5, {
  ...mixed, name: 'Hồ tro phụng', partyLevel: 41, foeLevel: 42, music: 'siege', base: 'l', scenes: { field: 'lava', castle: 'lava', forest: 'lava' }, theme: { tint: 'rgba(255,60,0,.1)' },
  grid: map([
    'LLLLlllllllLLLL', 'LLLlllllllllLLL', 'LLlllllllllllLL', 'LLlrlllllllrlLL', 'LLLLLlllllLLLLL', 'LLLLLLlllLLLLLL', 'lllLLLlllLLLlll', 'llllLLlllLLllll', 'lrllllllllllrll', 'llllLLlllLLllll',
    'LLllLLlllLLllLL', 'LLLllllrllllLLL', 'LLLLllllllLLLLL', 'lllllllllllllll', 'lllllllllllllll', 'lllllllllllllll', 'lllllllllllllll', 'lllllllllllllll', 'lSlllllllllllHl', 'rrlllllllllllrr',
  ]),
  players: team(SEVEN, ...NEWS),
  enemies: [...at('wildphoenix', [7, 1]), ...at('packbird', [4, 2], [10, 2], [1, 7], [13, 7]), ...at('packdragon', [7, 5], [5, 8], [9, 8]), ...at('packfox', [3, 9], [11, 9]), ...at('packturtle', [6, 11], [8, 11])],
  reinforcements: [{ turn: 4, text: 'Tro bay lên, xếp lại thành hình. Chúng cháy lần nữa!', units: at('packbird', [0, 8], [14, 8]) }],
  events: { '13,18': { type: 'chest', reward: { item: 'charm_hp' } } },
  barrage: { from: 2, every: 2, n: 3, dmg: 14, unit: 'wildphoenix' },
  win: { type: 'defeat', unit: 'wildphoenix', text: 'Hạ Phụng Tổ (chiếm bốn ô)' },
  talk: {
    intro: [
      ['', 'Giữa sườn núi là một hồ lửa. Trên mặt hồ nổi đầy tro, và tro nào cũng còn giữ hình một chiếc lông.'],
      ['mai', 'Bà cháu nói phụng hoàng chết rồi sống lại là để nhớ thêm được một đời người nữa.'],
      ['wildphoenix', 'Bà cháu nói đúng. Ta nhớ chín trăm người rồi. Ta không muốn nhớ thêm ai nữa.'],
      ['young', 'Tôi với Mai rồi cũng mỗi người một ngả. Thú của bọn tôi biết hết. Chúng vẫn đi theo.'],
    ],
    boss: [['wildphoenix', 'Đừng để nó thương cháu. Rồi nó sẽ sống lâu hơn cháu.'], ['mai', 'Thì cháu sẽ sống cho đáng để nó nhớ!']],
    win: [['', 'Phụng già cháy thêm một lần, rất khẽ. Trong đống tro là một quả trứng còn ấm, đặt ngay dưới chân Mai.'], ['wildphoenix', 'Cầm lấy. Cho con thú trên đỉnh. Nó chưa từng được ai tặng gì.']],
    lose: [['accor', 'Nóng quá... khoai chắc chín rồi...']],
  },
});

export const chapter38 = chapter(38, 5, {
  ...mixed, name: 'Chùa trên lưng rùa', partyLevel: 42, foeLevel: 43, music: 'crypt', base: 'd', scenes: { field: 'dungeon', castle: 'dungeon' }, theme: { tint: 'rgba(40,60,120,.18)', mist: true },
  grid: map([
    'wwwwwwwwwwwwwww', 'wdddodddddodddw', 'wdpddddddddddpw', 'wdddodddddodddw', 'wwdwwddddwwwdww', 'wdddwddddwddddw', 'wdbddddddddbddw', 'wdddwddddwddddw', 'wwdwwwddwwwwdww', 'wdddddddddddddw',
    'wdoddodddoddodw', 'wdddddddddddddw', 'wdcddddddddddcw', 'wwwwwdddddwwwww', '...............', '...............', '...............', '...............', '.S...........H.', 'TTT.........TTT',
  ]),
  players: team(SEVEN, ...NEWS),
  enemies: [...at('wildturtle', [6, 1]), ...at('packturtle', [6, 5], [7, 5], [6, 9]), ...at('packmist', [2, 5], [12, 5], [3, 9], [11, 9]), ...at('page', [2, 2], [12, 2]), ...at('packwolf', [5, 11], [9, 11]), ...at('packfox', [7, 7])],
  reinforcements: [{ turn: 5, text: 'Chuông chùa tự đánh. Tượng đá quanh sân cựa mình!', units: at('packturtle', [1, 9], [13, 9]) }],
  events: { '13,18': { type: 'chest', reward: { item: 'elixir' } } },
  win: { type: 'defeat', unit: 'wildturtle', text: 'Hạ Quy Tổ (chiếm bốn ô)' },
  talk: {
    intro: [
      ['', 'Ngôi chùa dời chỗ mỗi năm một gang tay. Không ai để ý, trừ mấy cái cây phải nghiêng theo.'],
      ['boren', 'Khoan. Vậy là nãy giờ mình đang đứng trên...'],
      ['wildturtle', 'TRÊN... LƯNG... TA... ĐÚNG... RỒI...'],
      ['dean', 'Cả đội ngồi đợi đi, nó nói xong câu này chắc phải tới trưa.'],
      ['wildturtle', 'TA... GIỮ... CỬA... KHÔNG... AI... ĐƯỢC... LÊN... LÀM... NÓ... ĐAU... NỮA...'],
    ],
    boss: [['wildturtle', 'NGƯƠI... TỚI... ĐỂ... ĐÁNH... NÓ...?'], ['accor', 'Tới để xin lỗi nó. Đánh thì chắc cũng phải đánh.']],
    win: [['wildturtle', 'XIN... LỖI... À...'], ['', 'Rùa nghĩ rất lâu. Rồi cả ngôi chùa từ từ nghiêng sang một bên, nhường ra con đường lên đỉnh.'], ['wildturtle', 'NHỚ... GỌI... TÊN... NÓ...']],
    lose: [['accor', 'Chậm... mà chắc thật...']],
  },
});

export const chapter39 = chapter(39, 5, {
  ...mixed, name: 'Người chạy đầu tiên', partyLevel: 43, foeLevel: 44, music: 'finale', base: 's', rules: { support: true, gravity: true }, scenes: { field: 'era5', castle: 'era5' }, theme: { tint: 'rgba(60,20,120,.18)' },
  grid: map([
    'kkkkssssssskkkk', 'kkssssssssssskk', 'ksssssssssssssk', 'sssukssssskusss', 'ssskksssssskkss', 'sssssssusssssss', 'kkkssssssssskkk', 'kkkkksssssskkkk', 'ssskkkszskkksss', 'sssskksssskksss',
    'ssssssssssssssss'.slice(0, 15), 'ssuuskksskksuus', 'sssskkksskkksss', 'sssssssssssssss', 'sssssssssssssss', 'sssssssssssssss', 'sssssssssssssss', 'sssssssssssssss', 'sSsssssssssssHs', 'kksssssssssssskk'.slice(0, 15),
  ]),
  players: team(SEVEN, ...NEWS),
  enemies: [...at('wilddragon', [7, 1]), ...at('shadeAccor', [5, 5], [9, 5]), ...at('wyrm', [2, 5], [12, 5]), ...at('packdragon', [7, 7], [4, 2], [10, 2]), ...at('packmist', [1, 9], [13, 9]), ...at('packwolf', [6, 10], [8, 10]), ...at('starcamel', [7, 5])],
  reinforcements: [{ turn: 4, text: 'Bóng những người đã bỏ chạy đi ngược lên núi!', units: at('shadeAccor', [0, 10], [14, 10]) }],
  events: { '13,18': { type: 'chest', reward: { item: 'elixir' } } },
  leader: 'wilddragon', win: { type: 'defeat', unit: 'wilddragon', text: 'Hạ Long Tổ (chiếm bốn ô)' },
  talk: {
    intro: [
      ['', 'Gần đỉnh núi, sao treo ngang vai. Con rồng cuộn quanh bậc cửa cuối cùng là con đầu tiên trong hàng năm ấy.'],
      ['wilddragon', 'TA ĐƯỢC CHỌN TRƯỚC HẾT. VUA ĐẦU TIÊN GỌI TÊN TA, VÀ TA KHÔNG NHÌN LẠI PHÍA SAU LẦN NÀO.'],
      ['accor', 'Ta cũng thế. Có một con thuyền ta không quay lại vớt. Ta nhớ mặt từng người.'],
      ['wilddragon', 'VẬY NGƯƠI BIẾT VÌ SAO TA CANH Ở ĐÂY MÀ KHÔNG DÁM GÕ CỬA.'],
    ],
    boss: [['wilddragon', 'NẾU NGƯƠI THẮNG TA, NGƯƠI GÕ CỬA THAY TA.'], ['accor', 'Hai ta cùng gõ.']],
    win: [['wilddragon', 'NÓ ĐỨNG CUỐI HÀNG. NÓ CÒN VẪY ĐUÔI NỮA. TA NHỚ RÕ LẮM.'], ['', 'Accor đặt tay lên cánh cửa đá. Bên trong có tiếng thở, đều và rất to, như một người giả vờ ngủ.']],
    lose: [['accor', 'Cửa... còn chưa kịp gõ...']],
  },
});

export const chapter40 = chapter(40, 5, {
  name: 'Con thú cuối hàng', partyLevel: 44, foeLevel: 41, music: 'finale', hunt: 'titan7', under: 's', rage: 30, scenes: { field: 'era5' },
  grid: map([...BODY('s', 'k'), 'sssssssssssssss', 'suusssssssssuus', 'ssskssssssskkss'.slice(0, 15), 'sssssssssssssss', 'ssssssszsssssss', 'suusssssssssuus', 'sssssksssksssss', 'sssssssssssssss', 'sszsssssssssszs', 'sssssssssssssss', 'ssussssssssssus', 'sssssssssssssss', 'kkssssssssssskk']),
  players: team([[7, 14], [9, 14], [5, 14], [6, 13], [4, 15], [10, 15], [7, 15]], [8, 13], [11, 14], [8, 16]),
  enemies: [{ unit: 'titan7', x: 6, y: 4, key: true }, { unit: 'titan7L', x: 2, y: 5, key: true }, { unit: 'titan7R', x: 11, y: 5, key: true }, ...at('packwolf', [5, 9]), ...at('packturtle', [9, 10]), ...at('packdragon', [2, 10], [12, 11]), ...at('packmist', [4, 8], [10, 8])],
  guards: [['packwolf', 1, 8], ['packwolf', 13, 8], ['packturtle', 4, 8], ['packdragon', 10, 8]],
  win: { type: 'defeat', unit: 'titan7', text: 'Đánh thức Hỗn Độn' },
  ending: { text: 'Hỗn Độn nằm úp mặt xuống đất như một con cún bị mắng. Trên lưng nó, chiếc yên vẫn trống.', from: 'part3' },
  talk: {
    intro: [
      ['', 'Nó có sừng của trâu, vuốt của hổ, vảy của rồng. Trời đất lấy mỗi con thú một ít, làm ra nó sau cùng, và để dành cho nó cái tên đẹp nhất.'],
      ['titan7', 'CÁC NGƯƠI TỚI ĐÒI LẠI THÚ. AI CŨNG CÓ. AI CŨNG CÓ ĐÔI.'],
      ['titan7', 'TA CHỈ MUỐN CHÚNG VỀ NẰM CẠNH TA MỘT ĐÊM.'],
      ['mai', 'Nó còn đeo cái yên... Nó đeo từ hồi đó tới giờ luôn hả?'],
      ['accor', 'Hai tay nó đang ôm chặt lắm. Gỡ ra từng bên một. Tránh ô đỏ. Và đừng ai bỏ chạy.'],
    ],
    win: [['titan7', 'ĐAU... SAO CÁC NGƯƠI... VẪN CÒN ĐỨNG ĐÓ?'], ['accor', 'Vì lần này không ai chạy cả.'], ['', 'Chín con thú bước lên. Chúng xếp hàng, từ con nhỏ tới con lớn, và chừa ra một chỗ.']],
    lose: [['accor', 'Đừng... chạy...']],
    loop: [['accor', 'Ta đã đứng ở đây rồi. Lần này ta nhớ mang theo một cái tên.']],
  },
});
