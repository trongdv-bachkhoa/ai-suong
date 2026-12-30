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
  // Truyện từ màn 6, cũng vẽ ở core/EraTiles.js
  'X': { id: 'dune', name: 'VÁCH CÁT', cost: cost(X, X, X), def: 0, avo: 0, scene: 'era2' },
  'J': { id: 'palm', name: 'CỌ', cost: cost(2, 2, 3), def: 1, avo: 20, scene: 'era2' },
  '*': { id: 'snow', name: 'TUYẾT', cost: cost(1, 1, 2), def: 0, avo: 0, scene: 'snow' },
  'Y': { id: 'snowpine', name: 'THÔNG', cost: cost(2, 2, 3), def: 1, avo: 20, scene: 'snow' },
  '^': { id: 'snowpeak', name: 'NÚI BĂNG', cost: cost(X, X, X), def: 0, avo: 0, scene: 'snow' },
  'i': { id: 'ice', name: 'MẶT BĂNG', cost: cost(1, 1, 1), def: 0, avo: -10, scene: 'snow' },
  '=': { id: 'deck', name: 'BOONG TÀU', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'ship' },
  'I': { id: 'mast', name: 'CỘT BUỒM', cost: cost(X, X, X), def: 0, avo: 0, scene: 'ship' },
  '_': { id: 'rail', name: 'RAY TÀU', cost: cost(1, 1, 2), def: 0, avo: -5, scene: 'era3' },
  'U': { id: 'rubble', name: 'ĐỔ NÁT', cost: cost(2, 2, 3), def: 2, avo: 15, scene: 'era3' },
  'D': { id: 'lock', name: 'CỬA KHÓA', cost: cost(X, X, X, X), def: 0, avo: 0, scene: 'era4' },
  't': { id: 'console', name: 'BÀN PHÍM', cost: cost(1, 1, 1), def: 1, avo: 0, scene: 'era4' },
  'e': { id: 'portal', name: 'Ô DỊCH', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'era5' },
  'Q': { id: 'hull', name: 'SÀN TÀU', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'era5' },
  '0': { id: 'barrel', name: 'THÙNG NỔ', cost: cost(X, X, X, X), def: 0, avo: 0, scene: 'field' },   // đặt lúc dựng màn, xem core/Nature.js
  '@': { id: 'titan', name: 'KHỔNG LỒ', cost: cost(X, X, X, X), def: 0, avo: 0, scene: 'field' },   // thân trùm khổng lồ, xem data/maps/hunts.js
  'Z': { id: 'bulkhead', name: 'VÁCH TÀU', cost: cost(X, X, X, X), def: 0, avo: 0, scene: 'era5' },
};
// Kiểu đi của thần thú đang chở người: đất nào đi bộ được thì tốn 1 bước, thêm chỗ riêng của từng kiểu.
const WET = ['river', 'lava'], CRAGS = ['mountain', 'rock', 'spire', 'dune', 'snowpeak', 'alienrock', 'coffin'];
for (const t of Object.values(TERRAIN)) {
  const c = t.cost, walk = (list, n) => (Number.isFinite(c.foot) ? 1 : Number.isFinite(c.fly) && list.includes(t.id) ? n : X);
  Object.assign(c, { cloud: walk(WET, 1), swim: walk(WET, 1), leap: walk(CRAGS, 1), tread: walk(['rock', 'spire', 'alienrock'], 2) });
}
