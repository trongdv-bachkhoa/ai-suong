// Thế đánh: đổi vũ khí trên tay là đổi thế. Mỗi tướng có bộ thế riêng; luật nằm ở Combat.js và World.js.
// key(món) cho biết món đó thuộc thế nào. Trường luật: dodge né, riposte né là phản, pierce xuyên giáp, cleave lan ô cạnh,
// dash sát lực tối đa nhờ chạy đà, wall giáp thêm, crit bạo khi ra đòn trước, hit trúng, dmg sát lực, quick bớt mức TỐC cần để đánh đúp,
// drain % hút máu, mend máu hồi thêm khi dùng trượng. note tối đa 24 chữ.
const type = i => i.type;
const s = (name, note, rule) => ({ name, note, ...rule });

export const STYLES = {
  accor: { key: type, set: {
    SWORD: s('THẾ KIẾM', 'NÉ +10, né là phản đòn', { dodge: 10, riposte: true }),
    AXE: s('THẾ RÌU', 'Xuyên giáp, lan ô cạnh', { pierce: 0.4, cleave: 0.4 }),
    LANCE: s('KỴ BINH', 'BƯỚC +2, GIÁP +2, lao đau', { dash: 5, wall: 2 }),
  } },
  lucas: { key: type, set: {
    LANCE: s('XUNG KÍCH', 'Chạy xa đánh đau, tới +5', { dash: 5 }),
    SWORD: s('KỴ KIẾM', 'NÉ +10, TRÚNG +15', { dodge: 10, hit: 15 }),
    AXE: s('PHÁ TRẬN', 'Xuyên 30% giáp', { pierce: 0.3 }),
  } },
  dean: { key: i => (i.type === 'SWORD' ? 'KNIFE' : i.minRange < 2 ? 'QUICK' : i.maxRange > 2 ? 'FAR' : 'BOW'), set: {
    BOW: s('CUNG THẾ', 'SÁT LỰC +2', { dmg: 2 }),
    FAR: s('PHỤC KÍCH', 'TRÚNG +15, BẠO +15', { hit: 15, crit: 15 }),
    QUICK: s('XẠ CẬN', 'Hơn 2 TỐC là bắn đúp', { quick: 2 }),
    KNIFE: s('ĐOẢN ĐAO', 'NÉ +15, né là phản đòn', { dodge: 15, riposte: true }),
  } },
  silke: { key: i => (i.fx === 'fire' ? 'FIRE' : i.fx === 'thunder' ? 'BOLT' : 'CALM'), set: {
    FIRE: s('HỎA PHÁP', 'Lửa lan 30% ô cạnh', { cleave: 0.3 }),
    BOLT: s('LÔI PHÁP', 'BẠO +15, TRÚNG +10', { crit: 15, hit: 10 }),
    CALM: s('TĨNH PHÁP', 'Bớt 3 sát lực phải nhận', { wall: 3 }),
  } },
  sisa: { key: i => (i.type === 'STAFF' ? 'STAFF' : 'LIGHT'), set: {
    STAFF: s('HỘ PHÁP', 'Giáp +3, chữa thêm 5', { wall: 3, mend: 5 }),
    LIGHT: s('KHAI QUANG', 'Hút 30% sát lực', { drain: 30 }),
  } },
  rina: { key: i => (i.crit >= 15 ? 'DRAW' : 'FLOW'), set: {
    DRAW: s('BẠT ĐAO', 'Ra đòn trước BẠO +15', { crit: 15 }),
    FLOW: s('LIÊN ĐAO', 'Hơn 2 TỐC là chém đúp', { quick: 2 }),
  } },
  boren: { key: i => (i.type === 'LANCE' ? 'LANCE' : i.type === 'AXE' ? 'AXE' : 'SWORD'), set: {
    AXE: s('PHÁ SƠN', 'Xuyên 30% giáp', { pierce: 0.3 }),
    LANCE: s('THỦ THÀNH', 'Bớt 3 sát lực phải nhận', { wall: 3 }),
    SWORD: s('TRẤN ẢI', 'TRÚNG +20', { hit: 20 }),
  } },
};
