// Mười tám môn phái. Mỗi tướng theo một phái chính (u.sect); từ thời Đại Hải thêm một phái phụ (u.sect2).
// Phái phụ luôn ở bậc 1. Hoàn thành nhiệm vụ riêng của phái chính thì lên bậc (data TASK_STEPS), số trong `v` lấy theo bậc.
// lines tối đa 3 dòng, 34 chữ. acts: các nút riêng trên bản đồ, xem World.actsOf. arms: vũ khí của phái qua năm thời đại.
const sect = (name, col, lines, task, v, acts, arms, greet, master) => ({ name, col, lines, task, v, acts, arms, greet, master });
export const TASK_STEPS = [6, 18];
export const RANKS = ['ĐỆ TỬ', 'CAO THỦ', 'CHƯỞNG MÔN'];

export const SECTS = {
  thienkiem: sect('THIÊN KIẾM', '#8fd8ff', ['Né được đòn nào thì phản lại', 'chí mạng, chắc chắn trúng.'], 'Phản đòn', { dodge: [5, 10, 15] }, [],
    ['Kiếm', 'Kiếm lưỡi lê', 'Dao chiến đấu', 'Kiếm rung', 'Kiếm ánh sáng'],
    'Kiếm nhanh không bằng mắt nhanh. Đứng yên, đợi nó chém trước đã.', 'Mưa rơi mà áo không ướt. Ta hết thứ để dạy rồi.'),
  longthuong: sect('LONG THƯƠNG', '#5ab0ff', ['Chạy càng xa đánh càng đau, và', 'xuyên sang địch đứng phía sau.'], 'Xuyên hai địch', { dash: [3, 5, 7], rate: [0.4, 0.55, 0.7] }, [],
    ['Thương', 'Kỵ thương', 'Mô tô súng phóng', 'Giáp bay', 'Thương plasma'],
    'Rồng không dừng lại để suy nghĩ. Chạy đi!', 'Một thương hai mạng. Tổ sư mà thấy chắc cũng cười.'),
  cuongphu: sect('CUỒNG PHỦ', '#ff6a3a', ['Càng mất máu càng mạnh.'], 'Đánh khi dưới nửa máu', { rage: [8, 11, 14] }, [],
    ['Rìu', 'Búa công thành', 'Súng máy', 'Tay máy', 'Búa trọng lực'],
    'Đau à? Tốt. Giờ thì trả lại cho nó!', 'Sẹo của con nhiều hơn của ta rồi. Con ngồi ghế này đi.'),
  thietve: sect('THIẾT VỆ', '#c8d0e0', ['Đỡ đòn thay đồng đội đứng cạnh:', 'họ nhận bớt sát lực, bạn mất 2 máu', 'mỗi nhát.'], 'Đỡ đòn cho bạn', { guard: [4, 5, 7] }, [],
    ['Khiên tháp', 'Giáp thép', 'Khiên chống đạn', 'Khiên từ', 'Vòm năng lượng'],
    'Khiên không phải để giữ mạng mình. Nhớ lấy câu đó.', 'Sau lưng con không còn ai phải sợ nữa.'),
  quyenmon: sect('QUYỀN MÔN', '#ffb04a', ['Đánh trúng thì đẩy địch lùi một ô.', 'Đập vào tường, nước hay kẻ khác', 'thì đau thêm.'], 'Đẩy lùi địch', { wall: [5, 7, 10] }, [],
    ['Găng sắt', 'Côn thép', 'Súng ngắn', 'Tay thủy lực', 'Quyền sóng xung'],
    'Tường kia đứng đó để làm gì? Để đập địch vào!', 'Con đấm một cái, cả võ đường rung.'),
  thantien: sect('THẦN TIỄN', '#a8f07a', ['Lượt nào không đánh thì canh sẵn:', 'địch bước vào tầm là ăn một phát.'], 'Bắn địch bước vào tầm', { shot: [0.5, 0.65, 0.8] }, [],
    ['Cung', 'Hỏa mai', 'Súng bắn tỉa', 'Súng điện từ', 'Súng xuyên không'],
    'Thở chậm lại. Người vội luôn bước vào tầm trước.', 'Chim còn không dám bay qua đầu con nữa.'),
  coquan: sect('CƠ QUAN MÔN', '#e0a050', ['Dựng một trụ bắn tự động và gài', 'bẫy vào bốn ô quanh mình.'], 'Bẫy hoặc trụ gây sát thương', { trap: [7, 10, 13], turret: [1, 1, 2], traps: [1, 2, 2] }, ['turret', 'trap'],
    ['Nỏ máy', 'Đại bác', 'Trụ súng', 'Drone', 'Người máy chiến'],
    'Người lười mới nghĩ ra máy móc. Con trông cũng đủ lười đấy.', 'Bẫy này ta cũng dính. Giỏi!'),
  anhmon: sect('ẢNH MÔN', '#b07aff', ['Để lại hình nộm lừa địch. Đánh khi', 'đang ẩn thì BẠO tăng.'], 'Lừa địch đánh hình nộm', { decoy: [1, 2, 3], crit: [15, 25, 35] }, ['decoy'],
    ['Đoản kiếm', 'Bom khói', 'Dao đặc nhiệm', 'Ảnh ba chiều', 'Dao dịch chuyển'],
    'Con vừa chào cái bóng của ta. Ta ở sau lưng con.', 'Giờ thì đến ta cũng không biết con nào là thật.'),
  nguhanh: sect('NGŨ HÀNH', '#4ae0a0', ['Đóng băng sông, đầm, dung nham làm', 'cầu, hoặc phóng hỏa quanh mình đốt', 'địch.'], 'Đổi đất hoặc đốt địch', { land: [2, 3, 4], fire: [5, 7, 9] }, ['freeze', 'blaze'],
    ['Phép', 'Thuốc nổ', 'Súng phun lửa', 'Laser', 'Hố đen'],
    'Đất không chọn phe. Ai hiểu nó thì nó theo.', 'Con bước tới đâu, bản đồ phải vẽ lại tới đó.'),
  thanhy: sect('THÁNH Y', '#ffe07a', ['Chữa thêm máu. Mỗi trận gọi dậy', 'được một đồng đội đã ngã.'], 'Chữa thương', { mend: [4, 6, 9], life: [0.3, 0.5, 0.8] }, ['revive'],
    ['Trượng', 'Thuốc súc', 'Túi quân y', 'Robot nano', 'Trường hồi phục'],
    'Tay run cũng được. Tim đừng run.', 'Thần chết vừa gửi thư than phiền về con.'),
  doccoc: sect('ĐỘC CỐC', '#9adf3a', ['Đánh trúng thì cộng dồn độc, mỗi lượt', 'mất 2 máu một tầng. Địch chết thì', 'lây sang kẻ đứng cạnh.'], 'Hạ độc', { stack: [3, 4, 6] }, [],
    ['Phi tiêu', 'Khói độc', 'Bom hóa học', 'Virus máy', 'Bào tử lạ'],
    'Đừng chạm vào cái chén đó. Cả cái ghế nữa.', 'Con không sợ độc nữa. Độc sợ con.'),
  nhacphuong: sect('NHẠC PHƯỜNG', '#ff8ac8', ['Tấu nhạc cho một đồng đội đứng cạnh', 'được đi thêm một lượt.'], 'Tấu nhạc', { song: [2, 3, 4] }, ['song'],
    ['Trống trận', 'Kèn lệnh', 'Loa phóng thanh', 'Sóng âm', 'Nhạc của các vì sao'],
    'Quân mỏi chân thì đánh trống. Quân mỏi lòng thì hát.', 'Khúc này ta chưa từng dạy. Của con đấy.'),
  // ----- Bí truyền: phải học được trong truyện -----
  nguthu: sect('NGỰ THÚ', '#d0a070', ['Mỗi trận gọi một con sói cùng đánh.'], 'Sói ra đòn', { level: [0, 2, 4] }, ['beast'],
    ['Sói', 'Sói biển', 'Quân khuyển', 'Sói máy', 'Quái thú vũ trụ'],
    'Đừng nhìn thẳng mắt nó. Để nó ngửi tay con trước.', 'Cả đầm lầy im tiếng khi con đi qua.'),
  vonghon: sect('VONG HỒN', '#7af0d0', ['Dựng kẻ vừa ngã gần đó dậy đánh cho', 'mình ba lượt.'], 'Gọi hồn', { raise: [1, 2, 3] }, ['raise'],
    ['Hồn lính', 'Hồn thủy thủ', 'Hồn chiến sĩ', 'Bóng dữ liệu', 'Đội quân bóng ma'],
    'Nhật ký Varkas, trang cuối: người chết chỉ muốn được gọi tên.', 'Họ đi theo ngươi không vì sợ nữa.'),
  longky: sect('LONG KỴ', '#6ad0ff', ['Bay qua mọi địa hình. Đòn đánh phun', 'thẳng tới hai ô phía sau.'], 'Phun trúng địch phía sau', { rate: [0.35, 0.5, 0.65], mov: [0, 1, 1] }, [],
    ['Rồng non', 'Rồng băng', 'Phi cơ', 'Rồng máy', 'Rồng sao'],
    'Rồng không có chủ. Nó chỉ có bạn.', 'Mây tự rẽ lối cho con rồi.'),
  thienco: sect('THIÊN CƠ', '#ffd860', ['Quay ngược về đầu lượt này. Mỗi trận', 'một lần.'], 'Quay ngược thời gian', { back: [1, 1, 2] }, ['rewind'],
    ['Đồng hồ cát', 'La bàn sao', 'Đồng hồ hầm ngủ', 'Mã nhân quả', 'Bẻ cong thời gian'],
    'Kim đồng hồ trong hầm chạy lùi. Từ lúc nào thì không ai nhớ.', 'Con đã nghe câu này rồi. Phải không?'),
  madao: sect('MÃ ĐẠO', '#3ae8ff', ['Chiếm quyền một cỗ máy địch trong 3', 'ô, nó theo ta tới hết trận.'], 'Chiếm quyền máy', { hack: [1, 2, 3] }, ['hack'],
    ['Ổ khóa', 'Mật mã', 'Sóng vô tuyến', 'Mã nguồn', 'Hạm đội con'],
    'XIN CHÀO. MẬT KHẨU LÀ TÊN NGƯỜI BẠN NHỚ NHẤT.', 'QUYỀN QUẢN TRỊ: ĐÃ TRAO.'),
  suongmon: sect('SƯƠNG MÔN', '#d8e4f0', ['Bạn đứng trong 2 ô được cộng NÉ. Đổi', 'chỗ được với đồng đội.'], 'Đổi chỗ trong sương', { avo: [10, 15, 20], swap: [2, 3, 4] }, ['swap'],
    ['Màn sương', 'Khói biển', 'Màn khói', 'Mây dữ liệu', 'Hóa thành sương'],
    'Ba trăm năm người ta sợ sương. Không ai hỏi sương đang giấu gì.', 'Sương giờ là hơi thở của con.'),
};
export const SECT_IDS = Object.keys(SECTS);
/** Bí truyền học ở màn nào. */
export const SECRET_AT = { nguthu: 'chapter2', vonghon: 'chapter5', longky: 'chapter7', thienco: 'chapter12', madao: 'chapter14', suongmon: 'chapter18' };
export const HOME_SECT = { accor: 'longthuong', silke: 'nguhanh', dean: 'thantien', sisa: 'thanhy', lucas: 'thietve', rina: 'thienkiem', boren: 'cuongphu', young: 'quyenmon', mai: 'longky', mistking: 'suongmon' };
/** Ghép phái chính với phái phụ thì mở hợp kích. note tối đa 34 chữ. */
export const DUOS = [
  { pair: ['nguhanh', 'thantien'], id: 'firerain', name: 'MƯA HỎA TIỄN', note: 'Phát bắn canh để lại lửa quanh địch' },
  { pair: ['longky', 'longthuong'], id: 'skyfall', name: 'LONG GIÁNG', note: 'Đòn đánh hất văng địch đứng quanh' },
  { pair: ['nhacphuong', 'vonghon'], id: 'requiem', name: 'KHÚC GỌI HỒN', note: 'Tấu nhạc thì hồn đứng thêm 2 lượt' },
  { pair: ['quyenmon', 'coquan'], id: 'trapfist', name: 'QUYỀN BẪY', note: 'Đấm địch bay vào bẫy đặt sẵn' },
];
/** Nút riêng trên bản đồ: nhãn; aim là phải chọn mục tiêu. */
export const ACTS = {
  turret: { label: 'DỰNG TRỤ' }, trap: { label: 'GÀI BẪY' }, decoy: { label: 'PHÂN THÂN' }, freeze: { label: 'ĐÓNG BĂNG ĐẤT' }, blaze: { label: 'PHÓNG HỎA' },
  revive: { label: 'HỒI SINH' }, song: { label: 'TẤU NHẠC', aim: 'ally' }, beast: { label: 'GỌI SÓI' }, raise: { label: 'GỌI HỒN' }, rewind: { label: 'QUAY NGƯỢC' },
  hack: { label: 'CHIẾM QUYỀN', aim: 'foe' }, swap: { label: 'ĐỔI CHỖ', aim: 'ally' },
};
