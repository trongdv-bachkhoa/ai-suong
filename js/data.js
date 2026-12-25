// Dữ liệu của game: địa hình, vũ khí, nhân vật, lời thoại. Muốn cân bằng hay thêm màn thì sửa ở đây.

export const TERRAIN = {
  '.': { name: 'Đồng cỏ', foot: 1, horse: 1, avo: 0, def: 0 },
  ',': { name: 'Hoa dại', foot: 1, horse: 1, avo: 5, def: 0 },
  '=': { name: 'Đường mòn', foot: 1, horse: 1, avo: 0, def: 0 },
  '#': { name: 'Cầu gỗ', foot: 1, horse: 1, avo: 0, def: 0 },
  'T': { name: 'Rừng tre', foot: 2, horse: 3, avo: 20, def: 1 },
  '^': { name: 'Núi đá', foot: 3, horse: 99, avo: 30, def: 2 },
  'F': { name: 'Đồn gác', foot: 1, horse: 1, avo: 15, def: 2, heal: 0.15 },
  '~': { name: 'Sông', foot: 99, horse: 99, avo: 0, def: 0 },
};

// Kiếm khắc rìu, rìu khắc giáo, giáo khắc kiếm.
export const BEATS = { sword: 'axe', axe: 'spear', spear: 'sword' };
export const KIND = { sword: 'Kiếm', axe: 'Rìu', spear: 'Giáo', bow: 'Cung', magic: 'Bùa' };

export const WEAPONS = {
  suongkiem: { name: 'Sương Kiếm', kind: 'sword', mt: 5, hit: 90, crit: 10, min: 1, max: 1 },
  truonggiao: { name: 'Trường giáo', kind: 'spear', mt: 7, hit: 80, crit: 0, min: 1, max: 1 },
  cungtre: { name: 'Cung tre', kind: 'bow', mt: 6, hit: 85, crit: 5, min: 2, max: 2 },
  bualoi: { name: 'Bùa lôi', kind: 'magic', mt: 4, hit: 90, crit: 0, min: 1, max: 2 },
  riuchien: { name: 'Rìu chiến', kind: 'axe', mt: 8, hit: 75, crit: 0, min: 1, max: 1 },
  kiemsat: { name: 'Kiếm sắt', kind: 'sword', mt: 4, hit: 80, crit: 0, min: 1, max: 1 },
  giaosat: { name: 'Giáo sắt', kind: 'spear', mt: 5, hit: 75, crit: 0, min: 1, max: 1 },
  riusat: { name: 'Rìu sắt', kind: 'axe', mt: 6, hit: 70, crit: 0, min: 1, max: 1 },
  cungsat: { name: 'Cung ngắn', kind: 'bow', mt: 4, hit: 75, crit: 0, min: 2, max: 2 },
  daiphu: { name: 'Đại phủ', kind: 'axe', mt: 8, hit: 75, crit: 5, min: 1, max: 1 },
};

const foe = (id, name, look, weapon, x, y, ai, st) => ({
  id, name, look, weapon, x, y, ai, team: 'enemy', cls: name, lv: 1, potions: 0, move: 'foot', mov: 5, ...st,
});
const KIEM = { hp: 17, str: 6, skl: 6, spd: 5, def: 3, res: 0 };
const GIAO = { hp: 18, str: 6, skl: 6, spd: 4, def: 4, res: 0 };
const RIU = { hp: 20, str: 6, skl: 5, spd: 3, def: 3, res: 0 };
const CUNG = { hp: 16, str: 6, skl: 6, spd: 4, def: 3, res: 0 };

export const LEVEL = {
  name: 'Màn 1: Ải Vân Môn',
  goal: 'Hạ Mặc Sa, giữ Lạc Vân sống',
  map: [
    '^^^^T..~..^^^^',
    '^^T...,~..T.F^',
    '^T....T~..===.',
    '.......~..=..T',
    '..T.,.=#===..T',
    '.T....=~~..T..',
    '..,..==.~~....',
    'T...==..T~~.T.',
    '...=======#==.',
    '.F==...T..~.=T',
    'T==..T.^^.~^^^',
  ],
  units: [
    { id: 'van', name: 'Lạc Vân', look: 'van', cls: 'Kiếm sĩ', team: 'player', lord: true, x: 4, y: 8, move: 'foot', mov: 5, lv: 1, hp: 20, str: 6, skl: 8, spd: 9, def: 5, res: 3, weapon: 'suongkiem', potions: 2, grow: { hp: 80, str: 50, skl: 60, spd: 65, def: 30, res: 30 } },
    { id: 'thach', name: 'Thạch', look: 'thach', cls: 'Giáp binh', team: 'player', x: 3, y: 7, move: 'foot', mov: 4, lv: 1, hp: 24, str: 8, skl: 5, spd: 3, def: 10, res: 1, weapon: 'truonggiao', potions: 1, grow: { hp: 90, str: 55, skl: 35, spd: 20, def: 60, res: 15 } },
    { id: 'mien', name: 'Miên', look: 'mien', cls: 'Cung thủ', team: 'player', x: 2, y: 8, move: 'foot', mov: 5, lv: 1, hp: 17, str: 6, skl: 9, spd: 7, def: 4, res: 2, weapon: 'cungtre', potions: 1, grow: { hp: 65, str: 50, skl: 65, spd: 50, def: 20, res: 25 } },
    { id: 'dieu', name: 'Diệu', look: 'dieu', cls: 'Thầy bùa', team: 'player', healer: true, x: 2, y: 9, move: 'foot', mov: 5, lv: 1, hp: 16, str: 5, skl: 6, spd: 6, def: 2, res: 7, weapon: 'bualoi', potions: 1, grow: { hp: 55, str: 60, skl: 45, spd: 40, def: 15, res: 60 } },
    { id: 'khai', name: 'Khải', look: 'khai', cls: 'Kỵ binh', team: 'player', x: 3, y: 9, move: 'horse', mov: 7, lv: 1, hp: 22, str: 8, skl: 6, spd: 6, def: 7, res: 2, weapon: 'riuchien', potions: 1, grow: { hp: 80, str: 55, skl: 40, spd: 40, def: 40, res: 15 } },
    foe('e1', 'Lính rìu', 'e_axe', 'riusat', 6, 3, 'charge', RIU),
    foe('e2', 'Lính giáo', 'e_spear', 'giaosat', 8, 4, 'charge', GIAO),
    foe('e3', 'Lính kiếm', 'e_sword', 'kiemsat', 11, 8, 'charge', KIEM),
    foe('e4', 'Lính cung', 'e_bow', 'cungsat', 9, 4, 'guard', CUNG),
    foe('e5', 'Lính giáo', 'e_spear', 'giaosat', 11, 3, 'guard', GIAO),
    foe('e6', 'Lính rìu', 'e_axe', 'riusat', 10, 2, 'guard', RIU),
    foe('boss', 'Mặc Sa', 'macsa', 'daiphu', 12, 1, 'hold', { cls: 'Đô úy', boss: true, lv: 4, hp: 30, str: 8, skl: 7, spd: 5, def: 6, res: 3 }),
  ],
  // Viện binh địch xuất hiện đầu lượt 4 của quân ta, nên người chơi kịp trở tay.
  waves: [{ turn: 4, talk: 'wave', units: [
    foe('r1', 'Lính kiếm', 'e_sword', 'kiemsat', 13, 6, 'charge', KIEM),
    foe('r2', 'Lính cung', 'e_bow', 'cungsat', 13, 5, 'charge', CUNG),
  ] }],
};

// [người nói, câu thoại]; người nói rỗng là lời dẫn.
export const TALK = {
  open: [
    ['', 'Ải Vân Môn, canh cuối. Sương dày đến mức từ chân thành không còn thấy ngọn cờ trên lầu gác.'],
    ['dieu', 'Vân, có khói bên kia sông. Đồn bắc của ta vừa đổi cờ rồi.'],
    ['van', 'Cờ màu gì?'],
    ['dieu', 'Đỏ. Là quân Xích Triều.'],
    ['macsa', 'Đám giữ ải nghe đây! Hạ vũ khí, mở cổng, ta cho các ngươi sống tới sáng.'],
    ['thach', 'Chúng đông hơn ta. Để tôi chặn đầu cầu, tên nào qua thì mọi người lo giúp.'],
    ['khai', 'Ngựa tôi chạy một mạch là tới đồn bắc. Chỉ cần ai đó dọn đường.'],
    ['van', 'Sau lưng ta là cả làng dưới chân ải. Không ai lùi hết. Hạ được Mặc Sa, đám còn lại sẽ tự tan.'],
  ],
  wave: [
    ['mien', 'Phía đông có tiếng chân! Thêm hai tên nữa đang tới!'],
    ['van', 'Giữ đội hình, đừng để chúng vòng ra sau.'],
  ],
  boss: [
    ['macsa', 'Con nhóc cầm thanh Sương Kiếm… Ra là chủ tướng của ải này còn trẻ đến vậy.'],
    ['van', 'Trẻ, nhưng chưa từng đổi cờ.'],
  ],
  win: [
    ['macsa', 'Ngươi giữ được một đêm thôi… Xích Triều còn dâng…'],
    ['van', 'Vậy thì đêm mai ta lại giữ.'],
    ['', 'Sương tan. Trên lầu gác, lá cờ xanh lại được kéo lên. Nhưng dưới lòng sông, nước đã bắt đầu ngả màu đỏ.'],
  ],
  lose: [
    ['van', 'Ta… vẫn chưa… kéo cờ xuống…'],
    ['', 'Lạc Vân ngã xuống. Cổng ải mở ra trong sương.'],
  ],
};
export const SPEAKER = { van: 'Lạc Vân', thach: 'Thạch', mien: 'Miên', dieu: 'Diệu', khai: 'Khải', macsa: 'Mặc Sa' };
