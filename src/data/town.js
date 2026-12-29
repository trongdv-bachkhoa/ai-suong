// Kinh thành: mở từ màn 6, sau khi Accor lấy lại ngai. Sáu công trình, mỗi cái ba tầng, xây bằng vàng ở trại.
// v: số liệu theo tầng. note: %n là số của tầng đó. say: lời dân trong thành khi xây xong từng tầng.
const work = (name, icon, note, v, say) => ({ name, icon, note, v, say });
export const TOWN = {
  forge: work('LÒ RÈN', 'icon_hammer_0', 'Cả đội vào trận thêm %n sát lực, mỗi màn thêm %n thép sao.', [1, 2, 3], ['Búa gõ cả đêm. Không ai phàn nàn.', 'Thợ rèn khắc tên từng người lên lưỡi kiếm.', 'Lò này chưa tắt lửa ngày nào.']),
  wall: work('TƯỜNG THÀNH', 'icon_shield_0', 'Cả đội vào trận bớt %n đau.', [1, 2, 3], ['Bọn trẻ đã trèo lên chơi rồi.', 'Tường cao hơn, hoa vẫn mọc ở kẽ đá.', 'Đêm nay cả thành ngủ không khóa cửa.']),
  arena: work('VÕ ĐÀI', 'icon_medal_0', 'Cả đội vào trận với sẵn %n nộ.', [20, 40, 60], ['Trận mở màn: Boren đấu với một con bò.', 'Con bò đòi đấu lại.', 'Khán đài hô tên từng người một.']),
  stable: work('VƯỜN THÚ', 'icon_feather_0', 'Thần thú thêm %n máu khi đấu tay đôi, pet mau lớn.', [15, 30, 45], ['Rồng nằm chật cả vườn, không ai dám nhắc.', 'Trẻ con xếp hàng xin sờ vảy rồng.', 'Bảy thần thú ngủ chung một gốc cây.']),
  school: work('HỌC VIỆN', 'icon_tome_0', 'Thắng một màn, ai cũng học thêm %n điểm môn phái.', [1, 2, 3], ['Lớp đầu tiên có chín học trò và một con mèo.', 'Mười tám phái dạy chung một sân.', 'Tấm bảng ghi: hỏi gì cũng được.']),
  market: work('CHỢ LỚN', 'icon_gold_coin_0', 'Thắng một màn, thu thêm %n vàng thuế.', [500, 1200, 2200], ['Có bán cả bánh nướng làng sông Lam.', 'Lái buôn sa mạc và thợ săn tuyết cãi nhau về giá muối.', 'Tiếng rao vang tới tận cung vua.']),
};
export const TOWN_IDS = Object.keys(TOWN);
export const TOWN_FROM = 6;
export const TOWN_COST = [1500, 4000, 8000];
/** Tầng cao nhất xây được ở mỗi thời đại. */
export const TOWN_CAP = [0, 2, 3, 3, 3];
export const TOWN_NAMES = ['', 'KINH THÀNH ĐẠI HẢI', 'THỦ ĐÔ MỚI', 'THÀNH PHỐ SÁNG', 'THÀNH TRÊN SAO'];
/** Số liệu của một công trình; 0 nếu chưa xây. */
export const townVal = (town, id) => (town?.[id] ? TOWN[id].v[town[id] - 1] : 0);
