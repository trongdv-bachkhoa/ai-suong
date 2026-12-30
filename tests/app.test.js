// Bản cài lên điện thoại: đủ tệp để chơi khi mất mạng, biểu tượng đúng cỡ, mã ván chép đi nạp lại còn nguyên.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { packSave, openSave } from '../src/app.js';
import { World } from '../src/core/World.js';

const root = new URL('..', import.meta.url).pathname;
test('ứng dụng: bản dựng có đủ tệp, sw.js kê đúng từng tệp', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-suong-'));
  execFileSync(process.execPath, [path.join(root, 'tools/build.mjs'), out]);
  const sw = fs.readFileSync(path.join(out, 'sw.js'), 'utf8'), files = JSON.parse(sw.match(/const FILES = (\{.*\});/)[1]);
  for (const p of fs.readdirSync(path.join(root, 'src'), { recursive: true })) if (p.endsWith('.js')) assert.ok(files[`src/${p}`] && !files[`src/${p}`][1], p);
  for (const p of ['index.html', 'style.css', 'app.webmanifest', 'assets/atlas.png', 'assets/era/v1.png']) assert.equal(files[p]?.[1], 0, p);
  const boot = [...fs.readFileSync(path.join(root, 'src/core/Assets.js'), 'utf8').matchAll(/Promise\.all\(\[([^\]]+)\]\.map\(n => loadImage\(`\$\{root\}assets\/\$\{n\}/g)].flatMap(m => m[1].match(/[\w/]+/g));
  assert.ok(boot.length >= 4); for (const n of boot) assert.equal(files[`assets/${n}.png`]?.[1], 0, `game cần ${n}.png ngay lúc mở`);
  assert.equal(files['assets/era/s5.png'][1], 1); assert.ok(!files['sw.js']);
  assert.match(fs.readFileSync(path.join(out, 'index.html'), 'utf8'), /data-offline="sw.js"/); assert.ok(!/data-offline/.test(fs.readFileSync(path.join(root, 'index.html'), 'utf8')));
  const page = JSON.parse(fs.readFileSync(path.join(out, 'app.webmanifest'), 'utf8'));
  for (const i of page.icons) { const b = fs.readFileSync(path.join(out, i.src)); assert.equal(`${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`, i.sizes); }
  fs.rmSync(out, { recursive: true });
});
test('ứng dụng: chép ván rồi nạp lại còn nguyên, mã hỏng thì từ chối', async () => {
  const data = { 'ai-suong-j2me': JSON.stringify(World.create('chapter9', 3).state), 'ai-suong-tips': '{"off":true}', khac: 'x' }, keys = Object.keys(data);
  const code = await packSave({ length: 3, key: i => keys[i], getItem: k => data[k] }), back = await openSave(` ${code.slice(0, 40)}\n${code.slice(40)} `);
  assert.deepEqual(Object.keys(back).sort(), ['ai-suong-j2me', 'ai-suong-tips']); assert.equal(back['ai-suong-j2me'], data['ai-suong-j2me']);
  assert.equal(await packSave({ length: 0 }), '');
  for (const bad of ['', 'xin chào', code.slice(0, -30), 'AISUONG1:abcd']) await assert.rejects(openSave(bad));
});
test('ứng dụng: không dùng cú pháp mà trình duyệt trong Android 11 chưa hiểu', () => {
  for (const p of fs.readdirSync(path.join(root, 'src'), { recursive: true })) if (p.endsWith('.js')) assert.ok(!/(\|\||\?\?|&&)=|\.replaceAll\(|structuredClone|Object\.hasOwn|\.findLast|\.at\(-/.test(fs.readFileSync(path.join(root, 'src', p), 'utf8')), p);
});
