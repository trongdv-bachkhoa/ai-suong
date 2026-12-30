// Chinh Phạt Thiên Hạ: các nước, tên đất, giá cả, việc xảy ra mỗi mùa. Luật ở core/Realm.js.
// Nước: ruler là vua (một trùm trong units.js), men là quân của nước đó, col là màu cờ, age là kiểu nhà cửa (1..5).
const nation = (name, ruler, col, age, men, boast) => ({ name, ruler, col, age, men, boast });
export const NATIONS = {
  garm: nation('HỎA QUỐC', 'garm', '#d83a2a', 1, ['guardsman', 'rider', 'bowman', 'hexer'], 'Lửa của ta sẽ nung chảy vương miện của ngươi!'),
  morva: nation('HUYẾT QUỐC', 'morva', '#a02a6a', 1, ['bones', 'corpse', 'acolyte', 'stalker'], 'Đất này uống máu đã quen. Mời đức vua!'),
  sandking: nation('SA QUỐC', 'sandking', '#e0a838', 2, ['camel', 'sandgun', 'dancer'], 'Cát đã chôn mười đời vua. Ngươi là đời thứ mười một!'),
  snowqueen: nation('TUYẾT QUỐC', 'snowqueen', '#9cd8f4', 2, ['bear', 'skywing', 'icewitch'], 'Mùa đông không cúi đầu trước ai cả.'),
  warlord: nation('THÉP QUỐC', 'warlord', '#7a8a4a', 3, ['trooper', 'biker', 'torch'], 'Vua à? Ở đây ai có nhiều đạn hơn thì là vua.'),
  foreman: nation('CƠ QUỐC', 'foreman', '#f07a30', 4, ['porter', 'gunbot', 'biker'], 'KHÔNG NHẬN DIỆN ĐƯỢC VUA. BẮT ĐẦU DỌN DẸP.'),
  legate: nation('HƯ VÔ QUỐC', 'legate', '#7a4ae0', 5, ['voidling', 'spore'], 'Chúng ta đi theo ánh sáng cũ. Nó dẫn tới nhà ngươi.'),
};
export const NATION_IDS = Object.keys(NATIONS);
export const MINE = 'accor', FREE = 'free';
export const COLORS = { [MINE]: '#2f74e8', [FREE]: '#a8a494', ...Object.fromEntries(NATION_IDS.map(id => [id, NATIONS[id].col])) };
export const BANDITS = ['bosun', 'rider', 'marksman', 'agent'];
/** Tên đất theo loại đất; loại đất quyết định màu nền trên bản đồ. */
export const PLACES = {
  grass: ['ĐỒNG LÚA', 'SÔNG LAM', 'LÀNG GIÓ', 'ĐỒI CHÈ', 'BẾN ĐÒ', 'VƯỜN ĐÀO', 'CẦU ĐÁ', 'GÒ MỐI'],
  waste: ['ĐÈO GIÓ', 'NÚI SẮT', 'ẢI SƯƠNG', 'HẺM QUẠ', 'VÁCH ĐEN', 'MỎ THAN', 'THUNG ĐÁ'],
  swamp: ['ĐẦM SEN', 'RỪNG TRÀM', 'BÃI LẦY', 'RỪNG RÊU', 'AO MA', 'LẠCH SÂU'],
  sand: ['CỒN CÁT', 'BÃI MUỐI', 'GIẾNG KHÔ', 'ỐC ĐẢO', 'CHỢ LẠC ĐÀ', 'ĐỤN VÀNG'],
  snow: ['ĐỒI TUYẾT', 'HỒ BĂNG', 'RỪNG BẠC', 'ĐÈO GẤU', 'SƯỜN TRẮNG', 'SÔNG BĂNG'],
};
export const KINDS = Object.keys(PLACES);

export const MAX = { troops: 9, wall: 3, market: 3 };
export const COST = { troops: 300, wall: [600, 1000, 1600], market: [500, 900, 1500], peace: 500, peaceEach: 250 };
export const TAX = { land: 130, market: 90, cap: 250 };
export const TRUCE = 4;          // hòa ước kéo dài mấy mùa
export const ERA_LANDS = [4, 6, 8, 10];   // có chừng này vùng thì vương quốc sang thời đại 2, 3, 4, 5
export const SEASONS = ['XUÂN', 'HẠ', 'THU', 'ĐÔNG'];
export const DAWNS = {
  2: ['Cờ đã cắm khắp miền gần. Những con tàu đầu tiên hạ thủy.', 'Lò rèn đổi khuôn, cả đội thay áo mới.'],
  3: ['Đường sắt nối các thành với nhau. Tin thắng trận chạy bằng dây điện.', 'Thời của gươm giáo khép lại.'],
  4: ['Đêm không còn tối nữa. Mỗi mái nhà là một ngọn đèn màu.', 'Máy móc xin nhập ngũ, có con còn biết đùa.'],
  5: ['Tháp canh cao tới mức chạm vào sao.', 'Từ trên đó nhìn xuống, thiên hạ chỉ còn là một mảnh đất nhỏ.'],
};

/** Việc trong mùa. opts: [chữ trên nút, tác dụng, lời kết]. Tác dụng: gold, all (quân mọi vùng), one (quân vùng yếu nhất), gear, seal, exp, join, war, peace.
 *  need: điều kiện xem ở core/Realm.js. */
export const EVENTS = [
  { id: 'crop', text: 'Được mùa lớn! Thóc chất cao hơn mái nhà. Quan kho hỏi nên làm gì.', opts: [['BÁN LẤY VÀNG', { gold: 900 }, 'Xe thóc nối nhau ra bến. Kho vàng đầy thêm.'], ['CHIA CHO DÂN', { all: 1 }, 'Dân ăn no, trai tráng khắp nơi xin nhập ngũ.']] },
  { id: 'plague', text: 'Dịch bệnh lan qua các làng. Sisa xin mở kho thuốc.', opts: [['MỞ KHO THUỐC', { gold: -500 }, 'Sisa đi suốt bảy đêm. Không làng nào mất người.'], ['ĐÓNG CỔNG THÀNH', { all: -1 }, 'Bệnh qua đi, nhưng doanh trại nào cũng vắng hơn.']] },
  { id: 'smith', text: 'Một thợ rèn mù gõ cửa. Ông nói cần chỗ ngủ và một cái đe.', opts: [['CHO Ở LẠI (400 G)', { gold: -400, gear: 1 }, 'Sáng ra ông đã đi. Trên đe có một món đồ còn ấm.'], ['TỪ CHỐI', {}, 'Ông gật đầu rồi đi. Tiếng búa còn vọng rất lâu.']] },
  { id: 'duel', text: 'Một võ sĩ lạ thách cả đội đấu tập. Thua thì mời rượu.', opts: [['NHẬN LỜI', { exp: 1, gold: -200 }, 'Cả đội bầm dập, tốn một chầu rượu, nhưng ai cũng khá lên.'], ['ĐỂ KHI KHÁC', {}, 'Võ sĩ nhún vai, để lại bầu rượu rỗng.']] },
  { id: 'elders', need: 'join', text: 'Già làng %p dâng nắm đất: họ mệt vì cướp, muốn về dưới cờ của Accor.', opts: [['NHẬN DÂN (600 G)', { gold: -600, join: 1 }, 'Cờ xanh treo lên trong tiếng trống. Không ai phải rút gươm.'], ['CHƯA PHẢI LÚC', {}, 'Già làng cúi đầu, đem nắm đất về.']] },
  { id: 'spy', need: 'foe', text: 'Bắt được mật thám của %n. Hắn run như lá.', opts: [['TRẢ VỀ LÀM QUÀ', { peace: 2 }, 'Nước kia ngượng ngùng, hứa yên ổn hai mùa.'], ['THU TIỀN CHUỘC', { gold: 700 }, 'Túi vàng tới ngay trong đêm, kèm một lá thư rất hằn học.']] },
  { id: 'deserters', need: 'foe', text: 'Lính %n bỏ trốn sang, xin cơm và xin áo.', opts: [['NHẬN HẾT', { one: 3, gold: -300 }, 'Họ canh vùng yếu nhất, hăng hơn cả lính cũ.'], ['PHÁT CƠM RỒI TIỄN', { gold: -50 }, 'Họ ăn xong, lạy một lạy rồi đi về phía biển.']] },
  { id: 'caravan', text: 'Đoàn buôn xin mượn đường. Chủ đoàn cười nhiều hơn mức cần thiết.', opts: [['LẤY THUẾ ĐƯỜNG', { gold: 500 }, 'Chủ đoàn vẫn cười, nhưng ít răng hơn.'], ['MUA ẤN CỦA HỌ', { gold: -900, seal: 1 }, 'Một Thuyết Ấn bọc trong vải thô. Hàng thật.']] },
  { id: 'quake', text: 'Đất rung lúc nửa đêm. Vài đoạn tường thành nứt toác.', opts: [['SỬA NGAY (400 G)', { gold: -400 }, 'Boren vác đá cùng thợ tới sáng.'], ['ĐỂ ĐẤY', { crack: 1 }, 'Một đoạn tường đổ xuống trước bữa sáng.']] },
  { id: 'festival', text: 'Dân xin mở hội đèn. Boren đã nếm thử rượu, chỉ để kiểm tra.', opts: [['MỞ HỘI (300 G)', { gold: -300, one: 1, exp: 1 }, 'Đèn thả đầy sông. Sáng hôm sau cả đội đánh hăng hẳn.'], ['TIẾT KIỆM', { gold: 100 }, 'Boren thở dài thật to, ba lần.']] },
];
