// Địa hình. cost theo kiểu di chuyển; Infinity là không vào được.
// def, avo cộng cho quân đứng trên ô; heal là % HP hồi đầu lượt; scene là cảnh nền giao tranh.
const X = Infinity;
const cost = (foot, armor, horse, fly = 1) => ({ foot, armor, horse, fly });

export const TERRAIN = {
  '.': { id: 'grass', name: 'PLAIN', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'field' },
  ',': { id: 'flower', name: 'PLAIN', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'field' },
  'R': { id: 'road', name: 'ROAD', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'field' },
  'T': { id: 'forest', name: 'FOREST', cost: cost(2, 2, 3), def: 1, avo: 20, scene: 'forest' },
  'B': { id: 'bridge', name: 'BRIDGE', cost: cost(1, 1, 1), def: 1, avo: 10, scene: 'field' },
  'M': { id: 'mountain', name: 'MOUNTAIN', cost: cost(X, X, X), def: 0, avo: 0, scene: 'field' },
  'W': { id: 'river', name: 'RIVER', cost: cost(X, X, X), def: 0, avo: 0, scene: 'field' },
  '#': { id: 'wall', name: 'WALL', cost: cost(X, X, X, X), def: 0, avo: 0, scene: 'castle' },
  'C': { id: 'floor', name: 'FLOOR', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'castle' },
  'G': { id: 'gate', name: 'GATE', cost: cost(1, 1, 1), def: 2, avo: 20, heal: 10, scene: 'castle' },
  'F': { id: 'fort', name: 'FORT', cost: cost(1, 1, 1), def: 2, avo: 20, heal: 10, scene: 'castle' },
  'K': { id: 'throne', name: 'THRONE', cost: cost(1, 1, 1), def: 2, avo: 20, heal: 10, scene: 'throne' },
  'V': { id: 'village', name: 'VILLAGE', cost: cost(1, 1, 1), def: 1, avo: 10, scene: 'field' },
  'S': { id: 'shop', name: 'SHOP', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'field' },
  'H': { id: 'chest', name: 'CHEST', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'castle' },
};
