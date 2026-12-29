// Sáu hệ. Mỗi tướng mang một hệ (u.element), chọn ở trại; môn phái là nơi dạy hệ đó. Luật nằm ở Combat.js, World.js và AI.js.
// col: màu chính, màu sáng. fx: bảng màu của Fx.js cho đòn thường. short: tối đa 34 chữ mỗi dòng.
const el = (name, sect, col, fx, lines) => ({ name, sect, col, fx, lines });

export const ELEMENTS = {
  frost: el('SƯƠNG', 'SƯƠNG KIẾM CÁC', ['#8fd8ff', '#ffffff'], 'ice', ['Đánh trúng làm địch chậm: BƯỚC -2.', 'Trúng lần nữa thì đóng băng, địch mất', 'một lượt. Trùm chỉ bị làm chậm.']),
  thunder: el('LÔI', 'THIÊN LÔI ĐÀI', ['#7ad8ff', '#ffe86a'], 'thunder', ['Đánh trúng thì sét nhảy sang địch', 'gần nhất trong 2 ô, gây 40% sát lực.']),
  shadow: el('BÓNG TỐI', 'DẠ ẢNH LÂU', ['#9a5af0', '#e0c0ff'], 'dark', ['NÉ +15, chủ động đánh thì BẠO +20,', 'hút 25% sát lực thành máu. Lượt nào', 'không giao tranh thì tàng hình.']),
  demon: el('ÁC MA', 'HUYẾT MA GIÁO', ['#ff2a3a', '#ff9a2a'], 'blood', ['SÁT LỰC +4, mỗi đòn trúng tự mất 2', 'máu. Tung tuyệt chiêu thì hóa quỷ', '3 lượt: SÁT LỰC thêm +4.']),
  holy: el('THÁNH QUANG', 'QUANG MINH TỰ', ['#ffd860', '#fffbe0'], 'holy', ['Bớt 2 sát lực phải nhận. Đầu lượt hồi', '3 máu cho mình và bạn trong 2 ô.', 'Khắc xác sống và quân bóng tối: +4.']),
  summon: el('TRIỆU HỒI', 'LINH THÚ CỐC', ['#4ae0c8', '#d0fff4'], 'heal', ['Mỗi trận gọi được một cận vệ hồn.', 'Cận vệ do bạn điều khiển, tan khi', 'hết trận. Chọn TRIỆU HỒI khi đứng yên.']),
};
export const ELEMENT_IDS = Object.keys(ELEMENTS);
export const HOME_ELEMENT = { accor: 'frost', silke: 'thunder', dean: 'shadow', sisa: 'holy', lucas: 'holy', rina: 'shadow', boren: 'demon' };

export const EL = {
  chill: { mov: 2 }, bolt: { range: 2, rate: 0.4 }, shadow: { avo: 15, crit: 20, drain: 25 },
  demon: { dmg: 4, cost: 2, form: 3, formDmg: 4 }, holy: { guard: 2, heal: 3, range: 2, slay: 4 },
};
// Thế đánh của Accor đổi theo loại vũ khí trên tay
export const STANCE = {
  SWORD: { name: 'THẾ KIẾM', note: 'NÉ +10, né là phản đòn' },
  AXE: { name: 'THẾ RÌU', note: 'Xuyên giáp, lan ô cạnh' },
  LANCE: { name: 'KỴ BINH', note: 'BƯỚC +2, GIÁP +2, lao đau' },
};
export const POWER = { dodge: 10, pierce: 0.4, cleave: 0.4, dash: 5 };

// Tuyệt chiêu ghép của Accor: vũ khí x hệ. Hoạt cảnh ở show/combos.js
export const COMBO = {
  SWORD: { frost: 'SƯƠNG TRẢM', thunder: 'LÔI KIẾM QUYẾT', shadow: 'ẢNH SÁT KIẾM', demon: 'QUỶ VƯƠNG TRẢM', holy: 'THÁNH KIẾM GIÁNG', summon: 'KIẾM HỒN TRẬN' },
  AXE: { frost: 'BĂNG PHÁ SƠN', thunder: 'THIÊN LÔI PHỦ', shadow: 'DIỆT ẢNH PHỦ', demon: 'ĐỊA NGỤC THỦ', holy: 'PHÁN QUYẾT PHỦ', summon: 'TRIỆU CỔ BINH' },
  LANCE: { frost: 'TUYẾT KỴ PHÁ', thunder: 'LÔI KỴ XUYÊN', shadow: 'U LINH KỴ', demon: 'HỎA NGỤC KỴ', holy: 'QUANG MINH KỴ', summon: 'VẠN KỴ MA BINH' },
};
