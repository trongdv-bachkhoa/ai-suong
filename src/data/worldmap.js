// Bản đồ thế giới 240x320 (phần nhìn thấy: y từ 24 tới 232). Địa hình giữ nguyên qua năm thời đại, chỉ thành trì và bầu trời đổi.
// Mỗi phần truyện là một trang (page). Thêm màn mới: thêm một điểm vào NODES theo đúng thứ tự màn.
// path: các điểm uốn của con đường đi từ điểm trước tới đây. art: [sprite, dx, dy] so với (x, y), vẽ theo thứ tự.
export const START = { x: 34, y: 206, art: [['tile_cart_1', -20, -14], ['tile_flag_0', 8, -16]] };
export const NODES = {
  chapter1: { x: 104, y: 178, path: [[52, 212], [78, 206], [96, 194]],
    art: [['tile_tower_top_0', -24, -30], ['tile_tower_base_0', -24, -16], ['tile_tower_top_0', 8, -30], ['tile_tower_base_0', 8, -16], ['tile_gate_iron_0', -8, -18]] },
  chapter2: { x: 182, y: 122, path: [[128, 174], [150, 160], [166, 142]],
    art: [['tile_house_0', -20, -14], ['tile_pine_1', 6, -18], ['tile_pine_0', 16, -12]] },
  chapter3: { x: 86, y: 70, path: [[172, 98], [146, 88], [122, 92], [104, 82]],
    art: [['tile_spire_2', -24, -18], ['tile_spire_1', 10, -20], ['tile_cave_1', -8, -18], ['tile_crystal_0', 18, -8]] },
  chapter4: { x: 48, y: 118, path: [[70, 78], [58, 92], [50, 104]], art: [['tile_wall_4', -24, -16], ['tile_wall_4', 8, -16], ['tile_gate_iron_0', -8, -18], ['tile_flag_1', -24, -34]] },
  chapter5: { x: 146, y: 62, path: [[70, 124], [100, 120], [124, 96], [138, 78]], art: [['tile_tower_top_0', -16, -30], ['tile_tower_base_0', -16, -16], ['tile_tower_top_0', 0, -30], ['tile_tower_base_0', 0, -16], ['tile_flag_1', -7, -46]] },

  chapter6: { x: 190, y: 172, page: 1, path: [[84, 170], [120, 186], [160, 184]], art: [['castle', -14, -28]] },
  chapter7: { x: 118, y: 62, page: 1, path: [[196, 140], [176, 104], [146, 80]], art: [['tile_mountain_2', -22, -20], ['tile_mountain_3', 8, -20], ['castle', -14, -28]] },
  chapter8: { x: 34, y: 100, page: 1, path: [[92, 60], [64, 70], [44, 84]], art: [['ship', -16, -26]] },
  chapter9: { x: 128, y: 134, page: 1, path: [[56, 116], [84, 128], [108, 136]], art: [['castle', -28, -28], ['castle', 0, -28]] },

  chapter10: { x: 60, y: 172, page: 2, path: [[40, 196], [50, 186]], art: [['city', -20, -34]] },
  chapter11: { x: 126, y: 128, page: 2, path: [[78, 160], [100, 142]], art: [['city', -20, -34]] },
  chapter12: { x: 188, y: 72, page: 2, path: [[150, 116], [170, 92]], art: [['bunker', -18, -26]] },

  chapter13: { x: 54, y: 82, page: 3, path: [[36, 170], [40, 120], [46, 98]], art: [['neon', -20, -40]] },
  chapter14: { x: 122, y: 62, page: 3, path: [[80, 72], [100, 62]], art: [['factory', -20, -34]] },
  chapter15: { x: 188, y: 100, page: 3, path: [[148, 70], [172, 82]], art: [['neon', -20, -40]] },
  chapter16: { x: 122, y: 152, page: 3, path: [[182, 128], [154, 146]], art: [['core', -20, -44]] },

  chapter17: { x: 74, y: 176, page: 4, path: [[50, 200]], art: [['ruin', -20, -30]] },
  chapter18: { x: 186, y: 62, page: 4, path: [[96, 150], [132, 112], [162, 84]], art: [['moon', -22, -40]] },
  chapter19: { x: 96, y: 74, page: 4, path: [[158, 48], [126, 52]], art: [['saucer', -30, -34]] },
  chapter20: { x: 150, y: 178, page: 4, path: [[88, 100], [104, 134], [126, 160]], art: [['tile_bridge_v_0', -8, -24], ['tile_bridge_v_0', -8, -8]] },

  chapter21: { x: 88, y: 184, page: 5, path: [[52, 200], [70, 192]], art: [['castle', -26, -28], ['city', 0, -34]] },
  chapter22: { x: 186, y: 170, page: 5, path: [[112, 196], [150, 186]], art: [['neon', -34, -40], ['castle', 4, -28]] },
  chapter23: { x: 130, y: 126, page: 5, path: [[196, 148], [160, 138]], art: [['ship', -30, -26], ['bunker', -2, -26]] },
  chapter24: { x: 52, y: 112, page: 5, path: [[104, 132], [76, 126]], art: [['neon', -20, -40]] },
  chapter25: { x: 122, y: 62, page: 5, path: [[56, 88], [80, 70], [100, 64]], art: [['ruin', -20, -30]] },

  chapter26: { x: 40, y: 158, page: 6, path: [[34, 184]], art: [['ship', -16, -26]] },
  chapter27: { x: 118, y: 184, page: 6, path: [[60, 172], [88, 184]], art: [['castle', -28, -28], ['castle', 0, -28]] },
  chapter28: { x: 192, y: 136, page: 6, path: [[150, 186], [180, 166]], art: [['moon', -22, -40]] },
  chapter29: { x: 114, y: 112, page: 6, path: [[170, 122], [144, 112]], art: [['core', -20, -44]] },
  chapter30: { x: 176, y: 62, page: 6, path: [[126, 88], [150, 74]], art: [['saucer', -30, -40]] },

  chapter31: { x: 84, y: 188, page: 7, path: [[56, 202]], art: [['tile_house_0', -20, -14], ['tile_pine_1', 6, -18], ['tile_pine_0', 16, -12]] },
  chapter32: { x: 184, y: 176, page: 7, path: [[112, 194], [150, 188]], art: [['city', -20, -34]] },
  chapter33: { x: 140, y: 122, page: 7, path: [[196, 152], [168, 134]], art: [['tile_mountain_2', -24, -20], ['tile_mountain_3', 8, -20], ['tile_mountain_0', -8, -26]] },
  chapter34: { x: 56, y: 122, page: 7, path: [[112, 134], [84, 130]], art: [['ruin', -20, -30]] },
  chapter35: { x: 118, y: 62, page: 7, path: [[54, 92], [76, 72], [98, 64]], art: [['neon', -34, -40], ['neon', 0, -40]] },

  chapter36: { x: 92, y: 182, page: 8, path: [[56, 200]], art: [['tile_mountain_4', -24, -20], ['castle', -14, -28]] },
  chapter37: { x: 186, y: 158, page: 8, path: [[124, 188], [160, 176]], art: [['tile_spire_2', -24, -18], ['tile_spire_1', 10, -20], ['tile_spire_0', -8, -26]] },
  chapter38: { x: 124, y: 126, page: 8, path: [[178, 134], [152, 128]], art: [['tile_tower_top_0', -16, -30], ['tile_tower_base_0', -16, -16], ['tile_tower_top_0', 0, -30], ['tile_tower_base_0', 0, -16]] },
  chapter39: { x: 52, y: 98, page: 8, path: [[96, 126], [70, 116]], art: [['moon', -22, -40]] },
  chapter40: { x: 140, y: 60, page: 8, path: [[60, 76], [88, 62], [114, 58]], art: [['tile_mountain_1', -30, -18], ['tile_mountain_5', 14, -18], ['core', -20, -48]] },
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
/** Các trang: start là chỗ xuất phát, tone phủ màu cả bản đồ, extra là cảnh vật thêm, night là trời đầy sao. */
export const PAGES = [
  { start: START },
  { start: { x: 48, y: 156, art: [['castle', -14, -28]] }, tone: 'rgba(255,190,90,.10)', extra: [['ship', 206, 196], ['ship', 6, 60], ['castle', 90, 196]] },
  { start: { x: 32, y: 206, art: [['bunker', -18, -26]] }, tone: 'rgba(60,66,90,.34)', extra: [['city', 150, 176], ['city', 190, 150], ['city', 86, 66], ['city', 30, 96], ['ship', 208, 200]] },
  { start: { x: 32, y: 200, art: [['bunker', -18, -26]] }, tone: 'rgba(30,10,80,.5)', extra: [['neon', 20, 130], ['neon', 176, 160], ['neon', 76, 180], ['factory', 180, 30]], night: true },
  { start: { x: 34, y: 208, art: [['ruin', -20, -30]] }, tone: 'rgba(70,0,50,.5)', extra: [['ruin', 14, 120], ['ruin', 190, 160], ['ruin', 60, 110], ['saucer', 24, 40], ['saucer', 150, 122]], night: true },
  { start: { x: 34, y: 208, art: [['castle', -14, -28]] }, tone: 'rgba(255,90,140,.14)', extra: [['saucer', 180, 40], ['factory', 16, 48], ['ship', 208, 206], ['city', 196, 96], ['ruin', 20, 146]] },
  { start: { x: 36, y: 208, art: [['city', -20, -34]] }, tone: 'rgba(120,20,110,.4)', extra: [['neon', 70, 40], ['castle', 18, 70], ['ship', 210, 196], ['bunker', 66, 140], ['moon', 24, 20]], night: true },
  { start: { x: 34, y: 208, art: [['castle', -14, -28]] }, tone: 'rgba(20,50,90,.36)', extra: [['ruin', 196, 40], ['ship', 208, 206], ['tile_pine_0', 20, 84], ['tile_pine_1', 34, 78], ['tile_mountain_1', 200, 96]], night: true },
  { start: { x: 34, y: 208, art: [['tile_mountain_3', -14, -20]] }, tone: 'rgba(90,30,70,.44)', extra: [['tile_mountain_0', 20, 146], ['tile_mountain_2', 200, 196], ['tile_spire_1', 206, 80], ['tile_mountain_4', 190, 34], ['ruin', 14, 40]], night: true },
];
export const LABELS = [['SÔNG LAM', 34, 158, '#bfe4ff'], ['BIỂN ĐÔNG', 206, 214, '#9fd0f8']];
