// Địa hình. cost theo kiểu di chuyển; Infinity là không vào được.
// def, avo cộng cho quân đứng trên ô; heal là % HP hồi đầu lượt; scene là cảnh nền giao tranh.
const X = Infinity;
const cost = (foot, armor, horse, fly = 1) => ({ foot, armor, horse, fly });

export const TERRAIN = {
  '.': { id: 'grass', name: 'ĐỒNG CỎ', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'field' },
  ',': { id: 'flower', name: 'ĐỒNG CỎ', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'field' },
  'R': { id: 'road', name: 'ĐƯỜNG', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'field' },
  'T': { id: 'forest', name: 'RỪNG', cost: cost(2, 2, 3), def: 1, avo: 20, scene: 'forest' },
  'B': { id: 'bridge', name: 'CẦU', cost: cost(1, 1, 1), def: 1, avo: 10, scene: 'field' },
  'M': { id: 'mountain', name: 'NÚI', cost: cost(X, X, X), def: 0, avo: 0, scene: 'field' },
  'W': { id: 'river', name: 'SÔNG', cost: cost(X, X, X), def: 0, avo: 0, scene: 'field' },
  '#': { id: 'wall', name: 'TƯỜNG', cost: cost(X, X, X, X), def: 0, avo: 0, scene: 'castle' },
  'C': { id: 'floor', name: 'SÀN ĐÁ', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'castle' },
  'G': { id: 'gate', name: 'CỔNG', cost: cost(1, 1, 1), def: 2, avo: 20, heal: 10, scene: 'castle' },
  'F': { id: 'fort', name: 'ĐỒN', cost: cost(1, 1, 1), def: 2, avo: 20, heal: 10, scene: 'castle' },
  'K': { id: 'throne', name: 'NGAI', cost: cost(1, 1, 1), def: 2, avo: 20, heal: 10, scene: 'throne' },
  'V': { id: 'village', name: 'LÀNG', cost: cost(1, 1, 1), def: 1, avo: 10, scene: 'field' },
  'S': { id: 'shop', name: 'CỬA HÀNG', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'field' },
  // Đầm lầy (màn 2)
  '~': { id: 'marsh', name: 'ĐẦM LẦY', cost: cost(2, 3, 3), def: 0, avo: 0, scene: 'swamp' },
  'P': { id: 'pine', name: 'THÔNG', cost: cost(2, 2, 3), def: 1, avo: 20, scene: 'forest' },
  'O': { id: 'rock', name: 'TẢNG ĐÁ', cost: cost(X, X, X), def: 0, avo: 0, scene: 'swamp' },
  'E': { id: 'cave', name: 'HANG', cost: cost(1, 1, 1), def: 1, avo: 10, scene: 'dungeon' },
  // Hầm ngục (màn 3)
  'w': { id: 'cryptwall', name: 'TƯỜNG', cost: cost(X, X, X, X), def: 0, avo: 0, scene: 'dungeon' },
  'd': { id: 'crypt', name: 'SÀN ĐÁ', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'dungeon' },
  'p': { id: 'rune', name: 'VÒNG PHÉP', cost: cost(1, 1, 1), def: 1, avo: 10, heal: 10, scene: 'dungeon' },
  'o': { id: 'column', name: 'CỘT', cost: cost(X, X, X, X), def: 0, avo: 0, scene: 'dungeon' },
  'b': { id: 'brazier', name: 'LÒ LỬA', cost: cost(X, X, X, X), def: 0, avo: 0, scene: 'dungeon' },
  'c': { id: 'coffin', name: 'QUAN TÀI', cost: cost(X, X, X), def: 0, avo: 0, scene: 'dungeon' },
  'A': { id: 'altar', name: 'BỆ THỜ', cost: cost(1, 1, 1), def: 2, avo: 10, heal: 10, scene: 'dungeon' },
  'L': { id: 'lava', name: 'DUNG NHAM', cost: cost(X, X, X), def: 0, avo: 0, scene: 'lava' },
  'l': { id: 'basalt', name: 'ĐÁ NÓNG', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'lava' },
  'r': { id: 'spire', name: 'MỎM ĐÁ', cost: cost(X, X, X), def: 0, avo: 0, scene: 'lava' },
  'h': { id: 'cryptchest', name: 'RƯƠNG', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'dungeon' },
  'm': { id: 'shop', name: 'CỬA HÀNG', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'dungeon' },
  'H': { id: 'chest', name: 'RƯƠNG', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'castle' },
  // Các thời đại sau (Cổng Thời Đại), vẽ ở core/EraTiles.js
  'x': { id: 'sand', name: 'BÃI CÁT', cost: cost(1, 1, 2), def: 0, avo: 0, scene: 'era2' },
  'a': { id: 'asphalt', name: 'MẶT PHỐ', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'era3' },
  'y': { id: 'lane', name: 'ĐẠI LỘ', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'era3' },
  'q': { id: 'building', name: 'TÒA NHÀ', cost: cost(X, X, X, X), def: 0, avo: 0, scene: 'era3' },
  'g': { id: 'sandbag', name: 'BAO CÁT', cost: cost(2, 2, 3), def: 2, avo: 15, scene: 'era3' },
  'n': { id: 'neon', name: 'SÀN NEON', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'era4' },
  'v': { id: 'server', name: 'MÁY CHỦ', cost: cost(X, X, X, X), def: 0, avo: 0, scene: 'era4' },
  'j': { id: 'pad', name: 'BỆ NANO', cost: cost(1, 1, 1), def: 1, avo: 10, heal: 15, scene: 'era4' },
  's': { id: 'moon', name: 'ĐẤT TRĂNG', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'era5' },
  'u': { id: 'crater', name: 'HỐ TRĂNG', cost: cost(2, 2, 3), def: 1, avo: 20, scene: 'era5' },
  'k': { id: 'alienrock', name: 'ĐÁ LẠ', cost: cost(X, X, X), def: 0, avo: 0, scene: 'era5' },
  'z': { id: 'beacon', name: 'TRẠM SAO', cost: cost(1, 1, 1), def: 1, avo: 10, heal: 15, scene: 'era5' },
};
