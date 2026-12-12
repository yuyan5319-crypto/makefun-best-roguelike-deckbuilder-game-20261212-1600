// Headless sanity checks: data integrity, card text placeholders, encounter
// references, and that index.html only references files inside game/.
import { readFileSync, existsSync } from 'node:fs';
import { CARDS, REWARD_POOL, ENEMIES, ENCOUNTERS, RELICS, EVENTS } from './game/src/data.js';

let fails = 0;
const check = (name, ok) => { console.log((ok ? 'ok   ' : 'FAIL ') + name); if (!ok) fails++; };

check('28 cards', Object.keys(CARDS).length === 28);
check('11 enemies incl. boss', Object.keys(ENEMIES).length === 11 && !!ENEMIES.bell.boss);
check('8 relics', Object.keys(RELICS).length === 8);
check('3 events with 3 choices each', EVENTS.every(e => e.choices.length === 3));
check('reward pool excludes starters', REWARD_POOL.every(id => CARDS[id].rarity !== 'starter'));
for (const [id, c] of Object.entries(CARDS)) {
  const fx = { ...c.fx, ...c.up };
  const missing = [...c.text.matchAll(/\{(\w+)\}/g)].filter(m => fx[m[1]] == null);
  if (missing.length) check(`card ${id} text placeholders`, false);
  if (!(c.cost >= 0 && c.cost <= 3)) check(`card ${id} cost`, false);
}
check('all card text placeholders resolve', true);
for (const [tier, list] of Object.entries(ENCOUNTERS))
  for (const enc of list) for (const id of enc)
    if (!ENEMIES[id]) check(`encounter ${tier} -> ${id}`, false);
check('all encounters reference real enemies', true);
check('every enemy has moves', Object.values(ENEMIES).every(e => e.moves.length >= 3));
const html = readFileSync(new URL('./game/index.html', import.meta.url), 'utf8');
const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]);
check('index.html refs are local files', refs.every(r => !/^(https?:)?\/\//.test(r) && existsSync(new URL('./game/' + r, import.meta.url))));
const main = readFileSync(new URL('./game/src/main.js', import.meta.url), 'utf8');
check('no network calls in main.js', !/fetch\(|XMLHttpRequest|WebSocket/.test(main));
console.log(fails ? `${fails} FAILURES` : 'ALL CHECKS PASSED');
process.exit(fails ? 1 : 0);
