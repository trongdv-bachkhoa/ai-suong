// Đo độ khó khi chơi nối tiếp cả truyện (giữ cấp và đồ), thua thì đánh lại màn đó: node tests/balance.js [số ván] [hard]
import { CHAPTERS } from '../src/data/maps/index.js';
import { World } from '../src/core/World.js';
import { autoplay, shopping } from './bot.js';

const games = Number(process.argv[2]) || 100, hard = process.argv[3] === 'hard', rows = Object.fromEntries(Object.keys(CHAPTERS).map(k => [k, { tries: 0, wins: 0, level: 0, gold: 0, turns: 0 }]));
for (let i = 0; i < games; i++) {
  let w = World.create('chapter1', i * 104729, { hard });
  while (w) {
    const row = rows[w.chapter.id], start = JSON.stringify(w.state);
    let done = null;
    for (let t = 0; t < 12 && !done; t++) {
      const trial = new World({ ...JSON.parse(start), seed: i * 31 + t * 977 });
      if (t === 0) { row.level += trial.team('player').reduce((s, u) => s + u.level, 0) / trial.team('player').length; row.gold += trial.state.gold; }
      row.tries++;
      if (w.chapter.id !== 'chapter1') shopping(trial);
      autoplay(trial);
      if (trial.outcome() === 'win') { done = trial; row.wins++; row.turns += trial.state.turn; }
    }
    w = done?.next();
  }
}
for (const [id, r] of Object.entries(rows)) console.log(`${id}: thắng ${(100 * r.wins / r.tries).toFixed(0)}% số lần thử, ${(r.turns / r.wins).toFixed(1)} lượt, vào màn ở cấp ${(r.level / games).toFixed(1)} với ${Math.round(r.gold / games)} G`);
