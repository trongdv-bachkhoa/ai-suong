// Máy tự chơi mỗi chương nhiều trận từ đội hình có sẵn. Chia bốn phần để chạy song song.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS } from '../src/data/maps/index.js';
import { World } from '../src/core/World.js';
import { autoplay } from './bot.js';

export function plays(part) {
  Object.keys(CHAPTERS).filter((_, i) => i % 4 === part).forEach(id => {
    const n = id.length < 9 && id < 'chapter4' ? 200 : 80;   // chương 1-3 giữ 200 trận như cũ
    test(`${id}: ${n} trận tự đánh, không lỗi luật, độ khó vừa phải`, t => {
      let win = 0, stuck = 0, turns = 0;
      for (let i = 0; i < n; i++) {
        const w = autoplay(World.create(id, i * 7919)), r = w.outcome();
        if (!r) stuck++;   // máy tự đánh hết vũ khí thì giằng co, người chơi thật còn cửa hàng
        if (r === 'win') { win++; turns += w.state.turn; }
      }
      t.diagnostic(`${id}: thắng ${win}/${n}, trung bình ${(turns / win).toFixed(1)} lượt, giằng co ${stuck}`);
      assert.ok(stuck <= n * 0.05, `giằng co ${stuck}`);
      assert.ok(win >= n * 0.1 && win <= n * 0.97, `thắng ${win}/${n}`);
    });
  });
}
