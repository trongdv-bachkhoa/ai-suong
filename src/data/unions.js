// Tổng lực: cả đội góp một thanh chung, đầy thì tung một đòn vào mọi quân địch, mỗi trận một lần, không mất lượt.
// Mỗi thời đại một kiểu: power nhân sát lực trung bình của đội; heal, chill, freeze, again là tác dụng thêm. Phim ở UniteState.js.
export const FORCE_MAX = 100;
/** Góp vào thanh: đánh, bị đánh, hạ địch, chữa cho nhau. */
export const FORCE = { hit: 4, hurt: 2, kill: 6, heal: 4 };
/** Trùm mất nhiều nhất chừng này phần máu tối đa. */
export const BOSS_CAP = 0.3;
export const UNIONS = {
  1: { name: 'VẠN KIẾM TRẤN QUỐC', cry: 'Một thanh gươm thì gãy. Một vạn thanh thì không!', note: 'Cả đội hồi 30% máu.', power: 1, heal: 0.3, pal: 'holy', col: '#ffe58a', sfx: 'thrust' },
  2: { name: 'HẠM ĐỘI KHAI HỎA', cry: 'Mọi con thuyền, mọi khẩu pháo. Bắn!', note: 'Địch bị chậm, đi ngắn lại.', power: 1.1, chill: 2, pal: 'fire', col: '#ffb04a', sfx: 'boom' },
  3: { name: 'BÃO THÉP TỪ TRỜI', cry: 'Gọi trên cao đi. Bảo họ là cả đội đang ở đây.', note: 'Đau nhất trong năm kiểu.', power: 1.35, pal: 'fire', col: '#ff8a5a', sfx: 'boom' },
  4: { name: 'VỆ TINH PHÁN QUYẾT', cry: 'Bảy mã khóa, một nút bấm. Cùng bấm nào!', note: 'Địch tê liệt, mất lượt tới.', power: 1, freeze: true, pal: 'thunder', col: '#8fdcff', sfx: 'crackle' },
  5: { name: 'TINH HÀ HỘI TỤ', cry: 'Mỗi người là một ngôi sao. Đứng cạnh nhau là cả bầu trời.', note: 'Cả đội được đi thêm lần nữa.', power: 1.1, again: true, pal: 'dark', col: '#d0a0ff', sfx: 'void' },
};
