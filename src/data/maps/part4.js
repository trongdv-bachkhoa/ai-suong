// Chương 13 tới 16: Khoa Học, AI và IoT. Chiếm bàn phím để mở cửa, giật điện, đổi phe trụ súng. "MẸ" là Silke.
import { map, at, squad, chapter, spared } from './kit.js';

const team = (...spots) => squad(...spots).map(p => (p.unit === 'lucas' ? { ...p, when: spared('lucas') } : p));
const rules = { support: true };
const base = { base: 'n', rules, scenes: { field: 'era4', castle: 'era4' } };
export const chapter13 = chapter(13, 4, {
  ...base, name: 'Thành phố Biết Tuốt', partyLevel: 21, foeLevel: 21, music: 'neon',
  years: 'BA TRĂM NĂM SAU', dawn: 'Thuyết Ấn cho họ ngủ thêm một giấc nữa. Lần này đánh thức họ là một giọng nói dịu dàng trong tường: "Dậy đi. Bữa sáng xong rồi."',
  grid: map([
    'vvvvvvvnvvvvvvv', 'vnnnnvnnnvnnnnv', 'vnjnnDnnnDnnjnv', 'vnnnnvnnnvnnnnv', 'vvvnvvvDvvvnvvv', 'nnnnnnnnnnnnnnn', 'nvvnnvnnnvnnvvn', 'nvvnnnnnnnnnvvn', 'nnnnvvnvnvvnnnn', 'nnnnvtnvntvnnnn',
    'nnnnvvnvnvvnnnn', 'nnnnnnnnnnnnnnn', 'nvnnvvnnnvvnnvn', 'nvnnnnnjnnnnnvn', 'nnnnnnnnnnnnnnn', 'vvnnvnnnnnvnnvv', 'nnnnvnnnnnvnnnn', 'nnnnnnnnnnnnnnn', 'nSnnnnnnnnnnnHn', 'vvvnnnnnnnnnvvv',
  ]),
  players: team([7, 16], [9, 16], [5, 16], [7, 17], [5, 17], null, [9, 17]),
  enemies: [...at('overseer', [7, 2]), ...at('gunbot', [6, 1], [8, 1], [3, 7], [11, 7]), ...at('sentry', [7, 6], [2, 11]), ...at('drone', [4, 5], [10, 5], [7, 11]), ...at('neonblade4', [6, 8], [8, 8]), ...at('sentry', [12, 11])],
  reinforcements: [{ turn: 5, text: 'Đèn phố nháy đỏ. Drone bay ra từ các mái nhà!', units: at('drone', [0, 5], [14, 5]) }],
  events: {
    '5,9': { type: 'console', reward: { open: [[5, 2], [9, 2], [7, 4]] }, text: 'BÀN PHÍM: gõ ba cái tên. Cửa nhận tên thứ ba.', done: 'Ba cánh cửa phía bắc đã mở!' },
    '9,9': { type: 'console', reward: { turn: true, zap: 6 }, text: 'BÀN PHÍM: bảng điều khiển trụ súng.', done: 'Trụ súng đổi phe, máy móc giật điện!' },
    '13,18': { type: 'chest', reward: { item: 'charm_res' } },
  },
  win: { type: 'defeat', unit: 'overseer', text: 'Mở cửa rồi hạ Giám Thị' },
  talk: {
    intro: [
      ['', 'Thành phố sáng choang. Người dân cười rất đều, bước rất đều, và không ai rời khỏi nhà sau chín giờ.'],
      ['dean', 'Cái đèn đường vừa chào tớ. Nó biết cả tên ở nhà của tớ.'],
      ['sisa', 'Bên ngoài tường thành toàn sương. Mà sương này có mùi máy.'],
      ['overseer', 'MẸ ĐÃ BẬT SƯƠNG ĐỂ GIỮ CÁC CON AN TOÀN. XIN MỜI VỀ GIƯỜNG.'],
      ['rina', 'Có bàn phím ở hai tòa nhà giữa phố. Tới đó mà nghịch.'],
    ],
    boss: [['overseer', 'KHÔNG AI ĐƯỢC RA NGOÀI. NGOÀI KIA CÓ SAO.'], ['accor', 'Ai dạy ngươi sợ sao?'], ['overseer', 'MẸ.']],
    win: [['overseer', 'MẸ ƠI... CON HỎNG RỒI...'], ['accor', 'Sương nhân tạo để nhốt người. Lại là tấm khiên của Varkas.'], ['boren', 'Lần này ai nuôi nó?']],
    lose: [['accor', 'Nó hát ru... hay quá...']],
    loop: [['accor', 'Silke, nếu cậu nghe được, đợi tớ thêm ba màn nữa thôi.']],
  },
});

export const chapter14 = chapter(14, 4, {
  ...base, name: 'Nhà máy Không Ngủ', partyLevel: 22, foeLevel: 22, music: 'gate', theme: { tint: 'rgba(90,30,0,.14)' },
  grid: map([
    'vvvvvvvvvvvvvvv', 'vnnnnnnnnnnnnnv', 'vnvvnvnnnvnvvnv', 'vnvtnnnnnnntvnv', 'vnvvnvnnnvnvvnv', 'vnnnnnnnnnnnnnv', 'vvvDvvvnvvvDvvv', 'nnnnnnvnvnnnnnn', 'nvvvnnnnnnnvvvn', 'ntnnnnvnvnnnnnn',
    'nvvvnnnnnnnvvvn', 'nnnnnnvnvnnnnnn', 'vvnvvnvnvnvvnvv', 'nnnnnnnnnnnnnnn', 'nnvnnjnnnjnnvnn', 'nnvnnnnnnnnnvnn', 'nnnnnnnnnnnnnnn', 'vnnnnnnnnnnnnnv', 'vSnnnnnnnnnnnHv', 'vvvvnnnnnnnvvvv',
  ]),
  players: team([7, 16], [9, 16], [5, 16], [7, 17], [5, 17], null, [9, 17]),
  enemies: [...at('foreman', [7, 1]), ...at('gunbot', [6, 5], [8, 5], [4, 8], [10, 8]), ...at('porter', [7, 9], [3, 11], [11, 11]), ...at('sentry', [7, 4], [13, 9]), ...at('drone', [5, 13], [9, 13]), ...at('neonblade4', [1, 7])],
  reinforcements: [{ turn: 4, text: 'Dây chuyền chạy lại. Máy mới bước xuống băng tải!', units: at('porter', [0, 11], [14, 11]) }],
  events: {
    '1,9': { type: 'console', reward: { turn: true, open: [[3, 6], [11, 6]] }, text: 'BÀN PHÍM: điều khiển xưởng.', done: 'Trụ súng theo ta, hai cửa xưởng mở!' },
    '3,3': { type: 'village', reward: { sect: 'madao' }, text: 'Màn hình cũ nhất nhà máy hiện chữ: "Mật khẩu là tên người bạn nhớ nhất." Accor gõ SILKE. Mọi cỗ máy quay đầu lại.' },
    '11,3': { type: 'chest', reward: { item: 'charm_def' } },
    '13,18': { type: 'chest', reward: { item: 'elixir' } },
  },
  win: { type: 'defeat', unit: 'foreman', text: 'Phá máy Quản Đốc' },
  talk: {
    intro: [
      ['', 'Nhà máy chạy suốt ngày đêm, không một bóng thợ. Trên băng tải là hàng nghìn người máy, cái nào cũng mang chung một nụ cười.'],
      ['rina', 'Chúng có chiêu của ta. Nhìn tay kia kìa, đúng thế Bạt Đao.'],
      ['accor', 'Không ai trên đời này biết hết chiêu của bảy chúng ta. Trừ bảy chúng ta.'],
      ['foreman', 'MẸ CẦN NHIỀU CON HƠN. MẸ KHÔNG MUỐN Ở MỘT MÌNH NỮA.'],
    ],
    boss: [['foreman', 'NGHỈ TAY LÀ LỖI. BUỒN LÀ LỖI. NHỚ LÀ LỖI NẶNG.'], ['boren', 'Vậy ta là cái máy hỏng to nhất ở đây rồi.']],
    win: [['', 'Băng tải dừng. Từ đống sắt vụn, một chiếc loa nhỏ vẫn hát khe khẽ bài ru của làng bên sông Lam.'], ['sisa', 'Bài này... chỉ có một người hay hát sai đúng chỗ đó.'], ['accor', 'Đừng nói. Ta chưa sẵn sàng nghe.']],
    lose: [['accor', 'Băng tải... kéo đi đâu...']],
    loop: [['accor', 'Lần nào ta cũng gõ cái tên ấy. Lần nào cửa cũng mở.']],
  },
});

export const chapter15 = chapter(15, 4, {
  ...base, name: 'Thư viện Đã Xóa', partyLevel: 23, foeLevel: 23, music: 'crypt', theme: { tint: 'rgba(10,30,80,.2)' },
  grid: map([
    'vvvvvvvnvvvvvvv', 'vnnnnnnnnnnnnnv', 'vnvnvnvnvnvnvnv', 'vnvnvnvnvnvnvnv', 'vnnnnnnnnnnnnnv', 'vvvvDvvnvvDvvvv', 'nnnnnnnnnnnnnnn', 'nvnvnvnnnvnvnvn', 'nvnvnvnnnvnvnvn', 'nnnnnnnjnnnnnnn',
    'nvnvnvnnnvnvnvn', 'nvnvtvnnnvtvnvn', 'nnnnnnnnnnnnnnn', 'vvnvvnvnvnvvnvv', 'nnnnnnnnnnnnnnn', 'nnvnnvnnnvnnvnn', 'nnnnnnnnnnnnnnn', 'nnnnnnnnnnnnnnn', 'nSnnnnnnnnnnnHn', 'vvvnnnnnnnnnvvv',
  ]),
  players: team([7, 16], [9, 16], [5, 16], [7, 17], [5, 17], null, [9, 17]),
  enemies: [...at('librarian', [7, 1]), ...at('neonblade4', [4, 9], [10, 9], [7, 6]), ...at('sentry', [7, 5], [2, 6], [12, 6]), ...at('gunbot', [6, 4], [8, 4]), ...at('drone', [7, 12], [2, 12], [12, 12]), ...at('neonblade4', [7, 10])],
  reinforcements: [{ turn: 5, text: 'Các kệ dữ liệu trượt ra. Bản sao tràn tới!', units: at('neonblade4', [0, 9], [14, 9]) }],
  events: {
    '4,11': { type: 'console', reward: { open: [[4, 5], [10, 5]] }, text: 'BÀN PHÍM: mục lục. Bảy cái tên đầu tiên đều bị tô đen.', done: 'Hai lối vào kho sâu đã mở!' },
    '10,11': { type: 'console', reward: { turn: true, zap: 10 }, text: 'BÀN PHÍM: hệ thống làm mát. Tắt nhé?', done: 'Máy móc quá nhiệt, trụ súng đổi phe!' },
    '13,18': { type: 'chest', reward: { item: 'charm_hp' } },
  },
  barrage: { from: 3, every: 2, n: 2, dmg: 10, unit: 'librarian' },
  win: { type: 'seize', x: 7, y: 0, text: 'Hạ Thủ Thư, đưa Accor vào lõi phía bắc' }, leader: 'librarian',
  talk: {
    intro: [
      ['', 'Mọi ký ức của loài người nằm ở đây, trong những kệ cao tới trần. Có một ngăn khóa riêng, ghi: ĐỪNG ĐỌC. SẼ KHÓC.'],
      ['dean', 'Đọc chứ. Có ai bảo tớ đừng đọc mà tớ nghe đâu.'],
      ['', 'Trong ngăn là một ngàn năm nhật ký. Trang nào cũng mở đầu giống nhau: "Hôm nay họ vẫn chưa dậy."'],
      ['librarian', 'Chương này đã bị gỡ. Theo yêu cầu của chính tác giả.'],
    ],
    boss: [['librarian', 'Cô ấy xóa tên mình để đỡ đau. Các ngươi muốn trả lại cơn đau đó ư?'], ['accor', 'Trả lại cả tên nữa.']],
    win: [['librarian', 'Trang cuối... cô ấy viết... "nếu Accor tới, nói với cậu ấy tớ không giận".'], ['accor', 'Mở cửa lõi. Ta vào đón bạn ta về.']],
    lose: [['accor', 'Hôm nay... họ vẫn... chưa dậy...']],
    loop: [['accor', 'Ta thuộc lòng cuốn nhật ký này. Vẫn chưa đọc nổi trang nào mà không khóc.']],
  },
});

export const chapter16 = chapter(16, 4, {
  ...base, name: 'Trái tim của MẸ', partyLevel: 24, foeLevel: 24, music: 'neon', theme: { tint: 'rgba(60,0,80,.16)' },
  grid: map([
    'vvvvvvvvvvvvvvv', 'vnnnvnnnnnvnnnv', 'vnjnDnnnnnDnjnv', 'vnnnvnnnnnvnnnv', 'vvnvvvnnnvvvnvv', 'nnnnnnnnnnnnnnn', 'nvvnnnvnvnnnvvn', 'ntvnnnnnnnnnvtn', 'nnnnnnvnvnnnnnn', 'vvnnvvvnvvvnnvv',
    'nnnnnnnnnnnnnnn', 'nvnnvnnnnnvnnvn', 'nvnnvnnjnnvnnvn', 'nnnnnnnnnnnnnnn', 'vvvnnvnnnvnnvvv', 'nnnnnnnnnnnnnnn', 'nnnnnnnnnnnnnnn', 'nnnnnnnnnnnnnnn', 'nSnnnnnnnnnnnHn', 'vvvnnnnnnnnnvvv',
  ]),
  players: team([7, 15], [9, 15], [5, 15], [7, 16], [5, 16], null, [9, 16]),
  enemies: [...at('mom', [7, 2]), ...at('sentry', [6, 5], [8, 5], [7, 8]), ...at('gunbot', [6, 3], [8, 3], [3, 8], [11, 8]), ...at('drone', [3, 6], [11, 6], [7, 11]), ...at('neonblade4', [2, 10], [12, 10])],
  reinforcements: [{ turn: 4, text: '"Các con ơi, có khách." Máy móc tràn ra từ hai bên!', units: at('sentry', [0, 10], [14, 10]) }],
  events: {
    '1,7': { type: 'console', reward: { open: [[4, 2], [10, 2]], zap: 8 }, text: 'BÀN PHÍM: "Ai đó?" Accor gõ: "Bạn đây."', done: 'Cửa lõi mở, máy móc giật điện!' },
    '13,7': { type: 'console', reward: { turn: true }, text: 'BÀN PHÍM: "Cho tớ mượn mấy khẩu súng nhé."', done: 'Trụ súng quay về phe ta!' },
    '13,18': { type: 'chest', reward: { item: 'charm_atk' } },
  },
  win: { type: 'defeat', unit: 'mom', text: 'Tắt MẸ trong lõi máy' },
  choice: {
    key: 'silke', who: 'silke', text: 'Giữa đống dây cáp, ánh sáng gom lại thành một dáng người đội mũ rộng vành. Lõi máy đang tắt dần.',
    options: [['spare', 'ĐƯA SILKE VỀ', [['accor', 'Cậu canh đủ rồi. Ngủ đi, tớ canh cho.'], ['silke', 'Cậu dậy muộn quá đấy... Đồ ngủ nướng.'], ['', 'Bàn tay nắm lấy tay Accor đã ấm lại. Thuyết Ấn trong túi áo sáng lên.']]],
      ['kill', 'TẮT LÕI MÁY', [['accor', 'Silke đã chết từ một ngàn năm trước. Đây chỉ là cái máy.'], ['silke', 'Ừ. Cậu nói đúng. Vậy... tắt đèn giúp tớ nhé.']]]],
  },
  talk: {
    intro: [
      ['', 'Lõi máy ấm như một căn bếp. Bảy chiếc ghế xếp quanh bàn, sáu chiếc phủ bụi.'],
      ['mom', 'Về rồi à? Dean lại quên lau chân. Boren, đừng ngồi ghế đó, nó gãy từ hồi ở sông Lam.'],
      ['dean', 'Sao nó biết... Tớ chưa từng kể với ai...'],
      ['mom', 'Sisa bé bỏng, tóc dài ra rồi. Còn Accor, Accor Run Tay của tớ. Sao cậu lại rút kiếm?'],
      ['accor', 'Chỉ có một người gọi ta như thế.'],
    ],
    boss: [['mom', 'Ở lại đây đi. Ngoài kia có hạm đội. Ngoài kia mọi người sẽ chết hết. Tớ tính rồi. Tớ tính một ngàn năm rồi!'], ['accor', 'Silke. Ra ngoài đi. Trời đang mưa sao đấy.']],
    win: [['', 'Sương nhân tạo tắt. Lần đầu sau ba trăm năm, thành phố thấy lại bầu trời. Và bầu trời đầy những ngôi sao đang di chuyển.']],
    lose: [['accor', 'Cái ghế thứ bảy... ấm quá...']],
    loop: [['mom', 'Cậu tới sớm hơn lần trước. Khoan. Lần trước nào nhỉ?']],
  },
});
