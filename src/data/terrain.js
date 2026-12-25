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
  // Đầm lầy (màn 2)
  '~': { id: 'marsh', name: 'MARSH', cost: cost(2, 3, 3), def: 0, avo: 0, scene: 'swamp' },
  'P': { id: 'pine', name: 'PINES', cost: cost(2, 2, 3), def: 1, avo: 20, scene: 'forest' },
  'O': { id: 'rock', name: 'ROCK', cost: cost(X, X, X), def: 0, avo: 0, scene: 'swamp' },
  'E': { id: 'cave', name: 'CAVE', cost: cost(1, 1, 1), def: 1, avo: 10, scene: 'dungeon' },
  // Hầm ngục (màn 3)
  'w': { id: 'cryptwall', name: 'WALL', cost: cost(X, X, X, X), def: 0, avo: 0, scene: 'dungeon' },
  'd': { id: 'crypt', name: 'FLOOR', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'dungeon' },
  'p': { id: 'rune', name: 'RUNE', cost: cost(1, 1, 1), def: 1, avo: 10, heal: 10, scene: 'dungeon' },
  'o': { id: 'column', name: 'COLUMN', cost: cost(X, X, X, X), def: 0, avo: 0, scene: 'dungeon' },
  'b': { id: 'brazier', name: 'BRAZIER', cost: cost(X, X, X, X), def: 0, avo: 0, scene: 'dungeon' },
  'c': { id: 'coffin', name: 'COFFIN', cost: cost(X, X, X), def: 0, avo: 0, scene: 'dungeon' },
  'A': { id: 'altar', name: 'ALTAR', cost: cost(1, 1, 1), def: 2, avo: 10, heal: 10, scene: 'dungeon' },
  'L': { id: 'lava', name: 'LAVA', cost: cost(X, X, X), def: 0, avo: 0, scene: 'lava' },
  'l': { id: 'basalt', name: 'BASALT', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'lava' },
  'r': { id: 'spire', name: 'SPIRE', cost: cost(X, X, X), def: 0, avo: 0, scene: 'lava' },
  'h': { id: 'cryptchest', name: 'CHEST', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'dungeon' },
  'm': { id: 'shop', name: 'SHOP', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'dungeon' },
  'H': { id: 'chest', name: 'CHEST', cost: cost(1, 1, 1), def: 0, avo: 0, scene: 'castle' },
};
