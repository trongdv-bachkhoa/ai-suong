// Bản đồ thế giới 240x320 (phần nhìn thấy: y từ 24 tới 232). Thêm màn mới: thêm một điểm vào NODES theo đúng thứ tự màn.
// path: các điểm uốn của con đường đi từ điểm trước tới đây. art: [sprite, dx, dy] so với (x, y), vẽ theo thứ tự.
export const START = { x: 34, y: 206, art: [['tile_cart_1', -20, -14], ['tile_flag_0', 8, -16]] };
export const NODES = {
  chapter1: { x: 104, y: 178, path: [[52, 212], [78, 206], [96, 194]],
    art: [['tile_tower_top_0', -24, -30], ['tile_tower_base_0', -24, -16], ['tile_tower_top_0', 8, -30], ['tile_tower_base_0', 8, -16], ['tile_gate_iron_0', -8, -18]] },
  chapter2: { x: 182, y: 122, path: [[128, 174], [150, 160], [166, 142]],
    art: [['tile_house_0', -20, -14], ['tile_pine_1', 6, -18], ['tile_pine_0', 16, -12]] },
  chapter3: { x: 86, y: 70, path: [[172, 98], [146, 88], [122, 92], [104, 82]],
    art: [['tile_spire_2', -24, -18], ['tile_spire_1', 10, -20], ['tile_cave_1', -8, -18], ['tile_crystal_0', 18, -8]] },
};
// Cảnh vật rải trên bản đồ: [sprite, x, y] (góc trên trái)
export const DECOR = [
  ...[[14, 128], [24, 120], [34, 130], [44, 122], [26, 134], [54, 132], [40, 142]].map(([x, y], i) => [`tile_mountain_${i % 6}`, x, y]),
  ...[[118, 40], [130, 34], [142, 42], [154, 36], [134, 50], [30, 44], [42, 38], [36, 56], [52, 48]].map(([x, y], i) => [`tile_mountain_${(i + 2) % 6}`, x, y]),
  ...[[186, 60], [198, 66], [206, 56]].map(([x, y], i) => [`tile_spire_${i % 3}`, x, y]),
  ...[[62, 172], [54, 180], [66, 184], [128, 196], [138, 204], [148, 196], [156, 206], [164, 198], [120, 208], [14, 172], [22, 180]].map(([x, y]) => ['tile_pine_3', x, y]),
  ...[[196, 146], [206, 138], [154, 110], [146, 118], [204, 96], [212, 104], [194, 100], [160, 126]].map(([x, y], i) => [`tile_pine_${i % 3}`, x, y]),
  ['tile_house_5', 172, 184], ['tile_house_4', 186, 190], ['tile_house_2', 176, 198],
];
export const LABELS = [['SÔNG LAM', 34, 158, '#bfe4ff'], ['BIỂN ĐÔNG', 206, 214, '#9fd0f8']];
