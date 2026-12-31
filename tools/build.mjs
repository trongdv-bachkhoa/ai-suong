// Dựng thư mục để đưa lên web: node tools/build.mjs [thư mục]. Chép tệp cần dùng và điền danh sách vào sw.js.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), out = path.resolve(process.argv[2] || path.join(root, '_site'));
const COPY = ['index.html', 'app.webmanifest', 'style.css', 'src', 'assets/atlas.png', 'assets/manifest.json', 'assets/pets.png', 'assets/divine.png', 'assets/divine2.png', 'assets/dragon.png', 'assets/wild.png', 'assets/ride.png', 'assets/mounts.png', 'assets/relics.png', 'assets/font', 'assets/era', 'assets/icon'];
/** Hình của từng thời đại nặng nên chỉ tải khi cần, hoặc khi người chơi cài game. Màn 1 cần v1 và foebeasts ngay. */
const LATER = /^assets\/era\/(?!v1|foebeasts)/;
for (const p of COPY) fs.cpSync(path.join(root, p), path.join(out, p), { recursive: true });
const page = path.join(out, 'index.html');
fs.writeFileSync(page, fs.readFileSync(page, 'utf8').replace('<html lang="vi">', '<html lang="vi" data-offline="sw.js">'));
const list = fs.readdirSync(out, { recursive: true }).map(p => p.split(path.sep).join('/')).filter(p => p !== 'sw.js' && fs.statSync(path.join(out, p)).isFile()).sort();
const files = Object.fromEntries(list.map(p => [p, [createHash('sha256').update(fs.readFileSync(path.join(out, p))).digest('hex').slice(0, 12), LATER.test(p) ? 1 : 0]]));
fs.writeFileSync(path.join(out, 'sw.js'), fs.readFileSync(path.join(root, 'tools/sw.js'), 'utf8').replace('{/*FILES*/}', JSON.stringify(files)));
const size = f => list.filter(f).reduce((n, p) => n + fs.statSync(path.join(out, p)).size, 0) / 1048576;
console.log(`${list.length} tệp, tải ngay ${size(p => !LATER.test(p)).toFixed(1)} MB, tải sau ${size(p => LATER.test(p)).toFixed(1)} MB`);
