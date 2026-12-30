import chapter1 from './chapter1.js';
import chapter2 from './chapter2.js';
import chapter3 from './chapter3.js';
import * as part1 from './part1.js';
import * as part2 from './part2.js';
import * as part3 from './part3.js';
import * as part4 from './part4.js';
import * as part5 from './part5.js';
import { GATES } from './gates.js';

import { HUNTS } from './hunts.js';

export { GATES, HUNTS };
// Chơi theo đúng thứ tự khai báo ở đây.
const later = Object.fromEntries(Object.values({ ...part1, ...part2, ...part3, ...part4, ...part5 }).sort((a, b) => a.id.slice(7) - b.id.slice(7)).map(c => [c.id, c]));
export const CHAPTERS = { chapter1, chapter2, chapter3, ...later };
/** Năm phần của truyện: [tên, màn đầu, màn cuối]. */
export const PARTS = [['VUA CỨU NƯỚC', 1, 5], ['THỐNG NHẤT', 6, 9], ['HIỆN ĐẠI', 10, 12], ['MÁY MÓC', 13, 16], ['HẠM ĐỘI SAO', 17, 20]];
export const partOf = id => PARTS.findIndex(([, a, b]) => { const n = Number(id.replace('chapter', '')); return n >= a && n <= b; });
/** Mọi màn đánh được, kể cả Cổng Thời Đại. */
export const STAGES = { ...CHAPTERS, ...GATES, ...HUNTS };
export const nextChapter = id => { const ids = Object.keys(CHAPTERS); return ids[ids.indexOf(id) + 1] || null; };
