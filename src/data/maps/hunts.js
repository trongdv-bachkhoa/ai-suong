// Năm trận săn khổng lồ, vào từ trại. Bảy hàng đầu là chỗ con khổng lồ đứng ('@' không ai vào được).
import { map, at } from './kit.js';
import { TITANS } from '../titans.js';
import { ERA_ARMS } from '../eras.js';

const TEAM = [['accor', 7, 15], ['lucas', 9, 15], ['rina', 5, 15], ['boren', 6, 14], ['dean', 4, 16], ['silke', 10, 16], ['sisa', 7, 16]];
const LEVEL = [10, 15, 19, 22, 25];
export const BODY = (c, a) => [...Array.from({ length: 5 }, () => '@'.repeat(15)), ...Array.from({ length: 2 }, () => `${a}${c}@@@@@@@@@@@${c}${a}`)];

const hunt = (id, sky, side, rows, foes, boost, o) => {
  const { era, name, title, intro, win } = TITANS[id];
  return [id, {
    id, era: era > 1 ? era : undefined, gate: true, hunt: id, under: sky, title: 'SĂN KHỔNG LỒ', name: title, rage: 30, gold: 0, music: 'gate', market: [], shop: [], events: {}, lose: { type: 'death', unit: 'accor' },
    partyLevel: LEVEL[era - 1], foeLevel: LEVEL[era - 1], boost: { levels: 0, bonus: boost, boss: {} }, grid: map([...BODY(sky, side), ...rows]),
    players: TEAM.map(([unit, x, y]) => ({ unit, x, y, optional: unit !== 'accor', ...(era > 1 ? { bag: [...ERA_ARMS[unit][era - 2], 'elixir'] } : {}) })),
    enemies: [{ unit: id, x: 6, y: 4, key: true }, { unit: `${id}L`, x: 2, y: 5, key: true }, { unit: `${id}R`, x: 11, y: 5, key: true }, ...foes],
    guards: [[foes[0].unit, 1, 8], [foes[0].unit, 13, 8], [foes[2].unit, 4, 8], [foes[2].unit, 10, 8]], win: { type: 'defeat', unit: id, text: `Hạ ${name}` }, talk: { intro, win, lose: [['accor', 'Rút lui! Nó không đuổi theo đâu, nó to quá mà.']] }, ...o,
  }];
};
export const HUNTS = Object.fromEntries([
  hunt('titan1', '.', 'T', ['....,.......,..', '.T..RRRRRRR..T.', '....R.....R....', '..O.R..,..R.O..', '....RRRRRRR....', '.T.....R.....T.', '...,...R...,...', '.......R.......', '..T....R....T..', '....F..R..F....', '.,.....R.....,.'],
    [...at('guardsman', [5, 9], [9, 9]), ...at('marksman', [3, 10], [11, 10])], { hp: 2, atk: 1, skl: 1 }, { scenes: {} }),
  hunt('titan2', 'x', 'W', ['xxxxxxxxxxxxxxx', 'xJ..xxxxxxx..Jx', '....xxxxxxx....', 'xxO.xxxxxxx.Oxx', 'xxxxxxx.xxxxxxx', 'xJ....xxx....Jx', 'xx..xxxxxxx..xx', 'xxxxxxxxxxxxxxx', 'xxJxxxxxxxxxJxx', '..xxFxxxxxFxx..', 'xxxxxxxxxxxxxxx'],
    [...at('bosun', [5, 9], [9, 9]), ...at('gunner', [3, 10], [11, 10])], { hp: 5, atk: 3, skl: 3 }, { base: 'x', scenes: { field: 'era2', forest: 'era2', castle: 'era2', swamp: 'era2' } }),
  hunt('titan3', 'a', 'q', ['aaaaaaaaaaaaaaa', 'agaayyyyyyyaaga', 'aaaaaaaaaaaaaaa', 'aaUaaaaaaaaaUaa', 'yyyyyyyyyyyyyyy', 'agaaaaaaaaaaaga', 'aaaaaUaaaUaaaaa', 'aaaaaaaaaaaaaaa', 'aagaaaaaaaaagaa', 'yyyyyyyyyyyyyyy', 'aaaaaaaaaaaaaaa'],
    [...at('trooper', [5, 9], [9, 9]), ...at('sniper3', [3, 10], [11, 10])], { hp: 7, atk: 4, skl: 4 }, { scenes: { field: 'era3' } }),
  hunt('titan4', 'n', 'v', ['nnnnnnnnnnnnnnn', 'nvnnnnnnnnnnnvn', 'nnnnnnnnnnnnnnn', 'nnjnnnnnnnnnjnn', 'nnnnnnnnnnnnnnn', 'nvnnnnnjnnnnnvn', 'nnnnnnnnnnnnnnn', 'nnnnvnnnnnvnnnn', 'nnnnnnnnnnnnnnn', 'nnjnnnnnnnnnjnn', 'nnnnnnnnnnnnnnn'],
    [...at('sentry', [5, 9], [9, 9]), ...at('drone', [3, 10], [11, 10])], { hp: 8, atk: 5, skl: 5 }, { scenes: { field: 'era4' } }),
  hunt('titan5', 's', 'k', ['sssssssssssssss', 'suusssssssssuus', 'sssssssssssssss', 'sskssssssssskss', 'sssssssusssssss', 'suusssssssssuus', 'sssssssssssssss', 'sssssksssksssss', 'ssussssssssssus', 'sszsssssssssszs', 'sssssssssssssss'].map(r => r.slice(0, 15)),
    [...at('voidling', [5, 9], [9, 9]), ...at('spore', [3, 10], [11, 10])], { hp: 10, atk: 6, skl: 5 }, { scenes: { field: 'era5' } }),
]);
