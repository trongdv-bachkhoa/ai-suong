import chapter1 from './chapter1.js';
import chapter2 from './chapter2.js';
import chapter3 from './chapter3.js';
import { GATES } from './gates.js';

export { GATES };
// Chơi theo đúng thứ tự khai báo ở đây.
export const CHAPTERS = { chapter1, chapter2, chapter3 };
/** Mọi màn đánh được, kể cả Cổng Thời Đại. */
export const STAGES = { ...CHAPTERS, ...GATES };
export const nextChapter = id => { const ids = Object.keys(CHAPTERS); return ids[ids.indexOf(id) + 1] || null; };
