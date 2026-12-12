// LANTERNFALL — a roguelike deckbuilder. You are the last Keeper of a drowning
// lighthouse: climb a 13-floor branching map of rooms, fight tide-born horrors
// with a deck you build card by card, and silence THE DROWNED BELL at the top.
// This file owns game state and rules; data.js holds the tables, art.js the
// SVG art, audio.js the synth, style.css the look.
import { CARDS, REWARD_POOL, ENEMIES, ENCOUNTERS, RELICS, EVENTS } from './data.js';
import { heroArt, enemyArt, NODE_ICON, NODE_LABEL } from './art.js';
import { sfx, toggleMute } from './audio.js';

// ---------- tiny utils ----------
let seed = Number(new URLSearchParams(location.search).get('seed') || 7);
function rng() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
const ri = (a, b) => a + Math.floor(rng() * (b - a + 1));
const pick = arr => arr[Math.floor(rng() * arr.length)];
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let uid = 1;
const inst = id => ({ id, up: false, uid: uid++ });
export function cardFx(c) { const d = CARDS[c.id]; return { ...d.fx, ...(c.up ? d.up : {}) }; }
export function cardText(c) {
  const fx = cardFx(c);
  return CARDS[c.id].text.replace(/\{(\w+)\}/g, (_, k) => `<b>${fx[k] ?? ''}</b>`);
}

// ---------- run state ----------
const G = {
  screen: 'title', hp: 72, maxhp: 72, gold: 99, deck: [], relics: [],
  map: null, pos: null, visited: new Set(), battle: null, reward: null,
  shop: null, event: null, stats: { kills: 0, cards: 0, gold: 0, turns: 0 },
  overlay: null, muted: false, busy: false, log: '',
};
function newRun() {
  G.hp = G.maxhp = 72; G.gold = 99; G.relics = []; G.pos = null; G.visited = new Set();
  G.stats = { kills: 0, cards: 0, gold: 0, turns: 0 }; G.overlay = null;
  G.deck = ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', 'flare', 'trim'].map(inst);
  G.map = genMap();
  G.screen = 'map';
  G.log = 'The tide is rising. Choose your first room.';
}

// ---------- map: 12 floors of branching rooms + the Bell ----------
function genMap() {
  const rows = [];
  const widths = [3, 3, 4, 3, 4, 3, 4, 3, 4, 3, 3, 2];
  for (let r = 0; r < widths.length; r++) {
    const row = [];
    for (let i = 0; i < widths[r]; i++) {
      let type = 'battle';
      const roll = rng();
      if (r === 5) type = i === 1 ? 'rest' : (roll < 0.4 ? 'event' : 'battle');
      else if (r === 6) type = i === 2 ? 'treasure' : (roll < 0.35 ? 'shop' : 'battle');
      else if (r === 10) type = 'rest';
      else if (r >= 3 && roll < 0.16) type = 'elite';
      else if (r >= 2 && roll < 0.34) type = 'event';
      else if (r >= 4 && roll < 0.44) type = 'shop';
      else if (r >= 7 && roll < 0.52) type = 'rest';
      row.push({ row: r, idx: i, type, x: (i + 0.5) / widths[r], next: [] });
    }
    rows.push(row);
  }
  rows.push([{ row: 12, idx: 0, type: 'boss', x: 0.5, next: [] }]);
  for (let r = 0; r < rows.length - 1; r++) {
    for (const n of rows[r]) {
      const below = rows[r + 1];
      const sorted = [...below].sort((a, b) => Math.abs(a.x - n.x) - Math.abs(b.x - n.x));
      n.next = [sorted[0].idx];
      if (sorted[1] && rng() < 0.55) n.next.push(sorted[1].idx);
    }
    // guarantee every node above is reachable from somewhere
    for (const m of rows[r + 1]) {
      if (!rows[r].some(n => n.next.includes(m.idx))) {
        const near = [...rows[r]].sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0];
        near.next.push(m.idx);
      }
    }
  }
  return rows;
}
function reachable() {
  if (!G.pos) return G.map[0].map(n => n.idx);
  const cur = G.map[G.pos.row][G.pos.idx];
  return cur.next;
}
function enterNode(row, idx) {
  const node = G.map[row][idx];
  G.pos = { row, idx }; G.visited.add(row + ':' + idx);
  const tier = row < 4 ? 'early' : row < 8 ? 'mid' : 'late';
  if (node.type === 'battle') startBattle(pick(ENCOUNTERS[tier]), 'battle');
  else if (node.type === 'elite') startBattle(pick(ENCOUNTERS.elite), 'elite');
  else if (node.type === 'boss') startBattle(ENCOUNTERS.boss[0], 'boss');
  else if (node.type === 'rest') { G.screen = 'rest'; G.log = 'A driftwood fire. Rest, or hone a card?'; }
  else if (node.type === 'shop') openShop();
  else if (node.type === 'event') { G.event = pick(EVENTS); G.screen = 'event'; }
  else if (node.type === 'treasure') {
    G.reward = { gold: ri(35, 60), cards: [], relics: relicChoices(), kind: 'treasure' };
    G.gold += G.reward.gold; G.stats.gold += G.reward.gold; G.screen = 'reward'; sfx.coin();
  }
  render();
}

// ---------- combat ----------
function startBattle(ids, kind) {
  const row = G.pos ? G.pos.row : 0;
  const scale = 1 + row * 0.045;
  const enemies = ids.map(id => {
    const d = ENEMIES[id];
    const hp = Math.round(d.hp * (d.boss || d.elite ? 1 : scale) * (0.92 + rng() * 0.16));
    return { id, name: d.name, shape: d.shape, hue: d.hue, hp, maxhp: hp, block: 0,
      str: 0, weak: 0, vuln: 0, burn: 0, moveIdx: ri(0, d.moves.length - 1), elite: !!d.elite, boss: !!d.boss };
  });
  G.battle = {
    kind, enemies, draw: shuffle(G.deck.map(c => ({ ...c }))), hand: [], discard: [], exhaust: [],
    energy: 3, maxEnergy: 3, turn: 1, block: 0, str: 0, thorns: 0, weak: 0, vuln: 0, selected: -1, target: 0,
  };
  const B = G.battle;
  if (G.relics.includes('lens')) B.block += 8;
  if (G.relics.includes('whet')) B.str += 1;
  if (G.relics.includes('barn')) B.thorns += 3;
  if (G.relics.includes('coil')) B.energy += 1;
  drawCards(5 + (G.relics.includes('charts') ? 1 : 0));
  G.screen = 'battle';
  G.log = kind === 'boss' ? 'The Bell tolls under the water. Silence it, Keeper.' :
          kind === 'elite' ? 'An elite horror blocks the stair!' : 'The tide sends its servants.';
}
function drawCards(n) {
  const B = G.battle;
  for (let i = 0; i < n; i++) {
    if (!B.draw.length) { if (!B.discard.length) break; B.draw = shuffle(B.discard); B.discard = []; }
    if (B.hand.length < 10) B.hand.push(B.draw.pop());
  }
}
function intentOf(e) {
  const m = ENEMIES[e.id].moves[e.moveIdx % ENEMIES[e.id].moves.length];
  if (m.k === 'atk') {
    let d = m.dmg + e.str; if (e.weak > 0) d = Math.floor(d * 0.75);
    return { icon: '⚔', label: `Attack ${d}${m.hits > 1 ? '×' + m.hits : ''}`, cls: 'atk' };
  }
  if (m.k === 'block') return { icon: '🛡', label: `Block ${m.block}`, cls: 'def' };
  if (m.k === 'buff') return { icon: '⬆', label: `Strength +${m.str}`, cls: 'buff' };
  return { icon: '☠', label: [m.weak ? `Weak ${m.weak}` : '', m.vuln ? `Vulnerable ${m.vuln}` : ''].filter(Boolean).join(' · '), cls: 'deb' };
}
function damageEnemy(e, raw) {
  let d = raw; if (e.vuln > 0) d = Math.floor(d * 1.5);
  const absorbed = Math.min(e.block, d); e.block -= absorbed; d -= absorbed;
  e.hp -= d; floater(e, d > 0 ? `-${d}` : 'Blocked', d > 0 ? 'dmg' : 'blk');
  if (d > 0) sfx.hit();
  if (e.hp <= 0 && !e.dead) { e.dead = true; G.stats.kills++; }
}
function damagePlayer(raw) {
  const B = G.battle;
  let d = raw; if (B.vuln > 0) d = Math.floor(d * 1.5);
  const absorbed = Math.min(B.block, d); B.block -= absorbed; d -= absorbed;
  G.hp -= d; floater('hero', d > 0 ? `-${d}` : 'Blocked', d > 0 ? 'dmg' : 'blk');
  if (d > 0) sfx.hurt(); else sfx.block();
}
function playCard(handIdx, targetIdx) {
  const B = G.battle; if (!B || G.busy) return;
  const c = B.hand[handIdx]; if (!c) return;
  const def = CARDS[c.id], fx = cardFx(c);
  if (def.cost > B.energy) { G.log = 'Not enough Energy.'; render(); return; }
  const alive = B.enemies.filter(e => !e.dead);
  if (def.target === 'enemy' && (targetIdx == null || !B.enemies[targetIdx] || B.enemies[targetIdx].dead)) {
    B.selected = handIdx; G.log = `Choose a target for ${def.name} (click an enemy, or ←/→ + Enter).`; render(); return;
  }
  B.energy -= def.cost; B.hand.splice(handIdx, 1); B.selected = -1; G.stats.cards++;
  sfx.play();
  const targets = def.target === 'all' ? alive : def.target === 'enemy' ? [B.enemies[targetIdx]] : [];
  if (fx.dmg) {
    let d = fx.dmg + B.str; if (B.weak > 0) d = Math.floor(d * 0.75);
    for (const e of targets) for (let h = 0; h < (fx.hits || 1); h++) if (!e.dead) damageEnemy(e, d);
  }
  for (const e of targets) {
    if (fx.vuln) e.vuln += fx.vuln;
    if (fx.weak) e.weak += fx.weak;
    if (fx.burn) e.burn += fx.burn;
  }
  if (fx.block) { B.block += fx.block; floater('hero', `+${fx.block} 🛡`, 'blk'); sfx.block(); }
  if (fx.str) B.str += fx.str;
  if (fx.thorns) B.thorns += fx.thorns;
  if (fx.heal) { G.hp = Math.min(G.maxhp, G.hp + fx.heal); floater('hero', `+${fx.heal} HP`, 'heal'); }
  if (fx.gold) { G.gold += fx.gold; G.stats.gold += fx.gold; sfx.coin(); }
  if (fx.energy) B.energy += fx.energy;
  if (fx.draw) { drawCards(fx.draw); sfx.draw(); }
  if (def.type === 'power' || fx.exhaust) B.exhaust.push(c); else B.discard.push(c);
  G.log = `Played ${def.name}${c.up ? '+' : ''}.`;
  if (checkBattleEnd()) return;
  render();
}
function checkBattleEnd() {
  const B = G.battle;
  if (G.hp <= 0) { G.screen = 'defeat'; sfx.lose(); render(); return true; }
  if (B.enemies.every(e => e.dead)) {
    if (B.kind === 'boss') { G.screen = 'victory'; sfx.win(); render(); return true; }
    let gold = B.kind === 'elite' ? ri(38, 55) : ri(14, 26);
    if (G.relics.includes('purse')) gold += 12;
    if (G.relics.includes('kettle')) G.hp = Math.min(G.maxhp, G.hp + 4);
    G.gold += gold; G.stats.gold += gold;
    G.reward = { gold, cards: cardChoices(B.kind === 'elite'), relics: B.kind === 'elite' ? relicChoices() : null, kind: B.kind };
    G.screen = 'reward'; sfx.coin(); render(); return true;
  }
  return false;
}
async function endTurn() {
  const B = G.battle; if (!B || G.busy) return;
  G.busy = true; B.selected = -1;
  B.discard.push(...B.hand); B.hand = []; G.stats.turns++;
  render();
  for (const e of B.enemies) {
    if (e.dead) continue;
    await wait(520);
    if (e.burn > 0) { e.hp -= e.burn; floater(e, `🔥-${e.burn}`, 'burn'); e.burn--; if (e.hp <= 0) { e.dead = true; G.stats.kills++; } render(); await wait(320); if (e.dead) continue; }
    const m = ENEMIES[e.id].moves[e.moveIdx % ENEMIES[e.id].moves.length];
    if (m.k === 'atk') {
      let d = m.dmg + e.str; if (e.weak > 0) d = Math.floor(d * 0.75);
      for (let h = 0; h < (m.hits || 1); h++) {
        damagePlayer(d);
        if (B.thorns > 0 && !e.dead) { e.hp -= B.thorns; floater(e, `🌵-${B.thorns}`, 'dmg'); if (e.hp <= 0) { e.dead = true; G.stats.kills++; } }
        render(); await wait(300);
      }
    } else if (m.k === 'block') { e.block += m.block; floater(e, `+${m.block} 🛡`, 'blk'); }
    else if (m.k === 'buff') { e.str += m.str; floater(e, `⬆ +${m.str} Str`, 'buff'); }
    else { if (m.weak) B.weak += m.weak; if (m.vuln) B.vuln += m.vuln; floater('hero', '☠ Debuffed', 'deb'); }
    e.moveIdx++;
    if (e.weak > 0) e.weak--; if (e.vuln > 0) e.vuln--;
    render();
    if (G.hp <= 0) break;
  }
  G.busy = false;
  if (checkBattleEnd()) return;
  B.turn++; B.energy = B.maxEnergy; B.block = 0;
  if (B.weak > 0) B.weak--; if (B.vuln > 0) B.vuln--;
  drawCards(5); sfx.turn();
  G.log = `Turn ${B.turn}. The lantern burns on.`;
  render();
}
const wait = ms => new Promise(r => setTimeout(r, ms));

// ---------- rewards / shop / rest / events ----------
function cardChoices(elite) {
  const out = [];
  for (let i = 0; i < 3; i++) {
    const roll = rng();
    const want = elite && i === 0 ? 'rare' : roll < 0.08 ? 'rare' : roll < 0.42 ? 'uncommon' : 'common';
    const pool = REWARD_POOL.filter(id => CARDS[id].rarity === want && !out.includes(id));
    out.push(pick(pool.length ? pool : REWARD_POOL));
  }
  return out;
}
function relicChoices() {
  const left = Object.keys(RELICS).filter(id => !G.relics.includes(id));
  return shuffle([...left]).slice(0, 3);
}
function gainRelic(id) {
  G.relics.push(id);
  if (id === 'heart') { G.maxhp += 14; G.hp = Math.min(G.maxhp, G.hp + 14); }
}
function openShop() {
  const cards = cardChoices(false).concat(cardChoices(false)[0]);
  G.shop = {
    cards: cards.map(id => ({ id, price: CARDS[id].rarity === 'rare' ? 150 : CARDS[id].rarity === 'uncommon' ? 82 : 52, sold: false })),
    relic: relicChoices()[0] || null, relicPrice: 165, removePrice: 75, removing: false,
  };
  G.screen = 'shop'; G.log = 'A gull in a waistcoat runs this shop. Prices are firm.';
}
function applyEventFx(fx) {
  if (fx === 'card') { const id = pick(REWARD_POOL); G.deck.push(inst(id)); return `The chart becomes a card: ${CARDS[id].name} joins your deck.`; }
  if (fx === 'gold') { G.gold += 45; return 'Sold, unopened, for 45 Gold.'; }
  if (fx === 'gold30') { G.gold += 30; return 'The cat keeps the fish. You keep 30 Gold.'; }
  if (fx === 'heal') { G.hp = Math.min(G.maxhp, G.hp + 8); return 'The tide thanks you. Heal 8.'; }
  if (fx === 'heal12') { G.hp = Math.min(G.maxhp, G.hp + 12); return 'It purrs like a foghorn. Heal 12.'; }
  if (fx === 'upgrade') { const c = pick(G.deck.filter(c => !c.up)) || G.deck[0]; c.up = true; return `${CARDS[c.id].name} is now upgraded (+).`; }
  if (fx === 'bloodrelic') { G.hp -= 7; const r = relicChoices()[0]; if (r) { gainRelic(r); return `The wave takes its due. Gained relic: ${RELICS[r].name}.`; } return 'The wave takes its due.'; }
  if (fx === 'payheal') { if (G.gold >= 60) { G.gold -= 60; G.hp = G.maxhp; return 'You rise from the foam whole. Healed to full.'; } return 'You cannot pay. The shrine turns away.'; }
  return 'You walk on, dry-shod and unpromised.';
}

// ---------- rendering ----------
const app = document.getElementById('app');
function floater(who, text, cls) {
  requestAnimationFrame(() => {
    const el = document.querySelector(who === 'hero' ? '#hero-slot' : `[data-enemy="${G.battle.enemies.indexOf(who)}"]`);
    if (!el) return;
    const f = document.createElement('div');
    f.className = 'floater ' + cls; f.textContent = text;
    f.style.left = (38 + Math.random() * 24) + '%';
    el.appendChild(f); setTimeout(() => f.remove(), 1150);
  });
}
function statusChips(o, isPlayer) {
  const chips = [];
  if (o.block > 0) chips.push(`<span class="chip blk">🛡 Block ${o.block}</span>`);
  if (o.str > 0) chips.push(`<span class="chip buff">💪 Strength ${o.str}</span>`);
  if (o.thorns > 0) chips.push(`<span class="chip buff">🌵 Thorns ${o.thorns}</span>`);
  if (o.weak > 0) chips.push(`<span class="chip deb">🥀 Weak ${o.weak}</span>`);
  if (o.vuln > 0) chips.push(`<span class="chip deb">🎯 Vulnerable ${o.vuln}</span>`);
  if (o.burn > 0) chips.push(`<span class="chip burn">🔥 Burn ${o.burn}</span>`);
  return chips.join('');
}
function cardHTML(c, opts = {}) {
  const d = CARDS[c.id], fx = cardFx(c);
  const afford = opts.energy == null || d.cost <= opts.energy;
  return `<button class="card rar-${d.rarity} type-${d.type} ${afford ? '' : 'cant'} ${opts.selected ? 'selected' : ''}"
    ${opts.act ? `data-act="${opts.act}" data-i="${opts.i}"` : ''} ${opts.disabled ? 'disabled' : ''}>
    <span class="cost">${d.cost}</span>
    ${opts.key ? `<span class="keyhint">${opts.key}</span>` : ''}
    <span class="cname">${esc(d.name)}${c.up ? '+' : ''}</span>
    <span class="cicon">${d.icon}</span>
    <span class="ctype">${d.type} · ${d.rarity}${fx.exhaust ? ' · exhaust' : ''}</span>
    <span class="ctext">${cardText(c)}</span>
  </button>`;
}
function topBar() {
  const floor = G.pos ? G.pos.row + 1 : 0;
  return `<header id="topbar">
    <span class="brand">🏮 LANTERNFALL</span>
    <span class="tb hp">❤ ${G.hp}/${G.maxhp}</span>
    <span class="tb gold">🪙 ${G.gold} Gold</span>
    <span class="tb">🗼 Floor ${floor}/13</span>
    <button class="tb btn" data-act="deck">🂠 Deck (${G.deck.length})</button>
    <span class="tb relics">${G.relics.map(id => `<span title="${esc(RELICS[id].name)}: ${esc(RELICS[id].text)}">${RELICS[id].icon}</span>`).join('') || '<span class="dim">no relics yet</span>'}</span>
    <button class="tb btn" data-act="mute">${G.muted ? '🔇' : '🔊'} M</button>
  </header>`;
}
function render() {
  let html = '';
  if (G.screen === 'title') html = titleHTML();
  else {
    html = topBar();
    if (G.screen === 'map') html += mapHTML();
    else if (G.screen === 'battle') html += battleHTML();
    else if (G.screen === 'reward') html += rewardHTML();
    else if (G.screen === 'rest') html += restHTML();
    else if (G.screen === 'shop') html += shopHTML();
    else if (G.screen === 'event') html += eventHTML();
    else if (G.screen === 'victory') html += endHTML(true);
    else if (G.screen === 'defeat') html += endHTML(false);
  }
  if (G.overlay === 'deck') html += deckOverlay();
  app.innerHTML = html;
}
function titleHTML() {
  return `<section class="title-screen">
    <div class="title-hero">${heroArt()}</div>
    <div class="title-copy">
      <h1>LANTERNFALL</h1>
      <p class="tag">Tend the last lighthouse. Build your deck. Silence the Drowned Bell.</p>
      <p class="counts">13 floors · 28 cards · 11 tide-born enemies · 8 relics · 1 boss</p>
      <p class="how">🖱 Click a glowing room, then click cards (or keys <b>1–9</b>) and click an enemy to strike.
      Watch each enemy's <b>intent</b> above its head. <b>Enter</b> ends your turn. <b>D</b> views your deck.</p>
      <button class="big-btn" data-act="start">▶ Begin the climb</button>
      <p class="dim">Every run reshuffles the map, the rewards and the tide.</p>
    </div>
  </section>`;
}
function mapHTML() {
  const reach = reachable();
  const nextRow = G.pos ? G.pos.row + 1 : 0;
  let edges = '', nodes = '';
  const W = 880, H = 560, top = 34, rowH = (H - 70) / 12;
  const xy = n => [70 + n.x * (W - 140), H - 36 - n.row * rowH];
  for (const row of G.map) for (const n of row) for (const j of n.next) {
    const [x1, y1] = xy(n), [x2, y2] = xy(G.map[n.row + 1][j]);
    const hot = G.pos && G.pos.row === n.row && G.pos.idx === n.idx;
    edges += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="edge ${hot ? 'hot' : ''}"/>`;
  }
  for (const row of G.map) for (const n of row) {
    const [x, y] = xy(n);
    const isReach = n.row === nextRow && reach.includes(n.idx);
    const isHere = G.pos && G.pos.row === n.row && G.pos.idx === n.idx;
    const done = G.visited.has(n.row + ':' + n.idx);
    nodes += `<g class="node ${n.type} ${isReach ? 'reach' : ''} ${isHere ? 'here' : ''} ${done ? 'done' : ''}"
      ${isReach ? `data-act="node" data-row="${n.row}" data-i="${n.idx}" tabindex="0"` : ''} transform="translate(${x},${y})">
      <circle r="${n.type === 'boss' ? 23 : 16}"/><text class="nicon" y="6">${NODE_ICON[n.type]}</text>
      <text class="nlabel" y="${n.type === 'boss' ? 38 : 29}">${n.type === 'boss' ? 'THE DROWNED BELL' : NODE_LABEL[n.type]}</text>
    </g>`;
  }
  return `<section class="map-screen">
    <div class="map-side">
      <h2>🗺 The Drowning Stair</h2>
      <p class="log">${esc(G.log)}</p>
      <ul class="legend">
        <li>⚔ Battle — win Gold + a card</li><li>💀 Elite — card + relic</li>
        <li>🔥 Campfire — heal or upgrade</li><li>🪙 Shop — cards, relic, removal</li>
        <li>❔ Mystery — risk and reward</li><li>🎁 Treasure — Gold + relic</li>
        <li>🔔 Floor 13 — THE DROWNED BELL</li>
      </ul>
      <p class="dim">Glowing rooms are reachable. The run ends at the Bell — or when your light goes out.</p>
    </div>
    <svg class="map-svg" viewBox="0 0 ${W} ${H}">${edges}${nodes}</svg>
  </section>`;
}
function battleHTML() {
  const B = G.battle;
  const enemies = B.enemies.map((e, i) => {
    if (e.dead) return `<div class="enemy dead" data-enemy="${i}"><div class="ghost">💀</div><div class="ename">${esc(e.name)}</div><div class="dim">slain</div></div>`;
    const intent = intentOf(e);
    return `<div class="enemy ${e.boss ? 'boss' : ''} ${B.selected >= 0 ? 'targetable' : ''} ${B.target === i && B.selected >= 0 ? 'aimed' : ''}"
        data-act="enemy" data-i="${i}" data-enemy="${i}">
      <div class="intent ${intent.cls}">${intent.icon} ${intent.label}</div>
      ${enemyArt(e.shape, e.hue)}
      <div class="ename">${e.elite ? '💀 ' : ''}${esc(e.name)}</div>
      <div class="hpbar"><div class="hpfill" style="width:${Math.max(0, e.hp / e.maxhp * 100)}%"></div><span>❤ ${e.hp}/${e.maxhp}</span></div>
      <div class="chips">${statusChips(e)}</div>
    </div>`;
  }).join('');
  const hand = B.hand.map((c, i) => cardHTML(c, { act: 'card', i, energy: B.energy, selected: B.selected === i, key: i + 1 })).join('');
  return `<section class="battle-screen">
    <div class="arena">
      <div class="hero" id="hero-slot">
        ${heroArt()}
        <div class="ename">The Keeper</div>
        <div class="hpbar hero-hp"><div class="hpfill" style="width:${Math.max(0, G.hp / G.maxhp * 100)}%"></div><span>❤ ${G.hp}/${G.maxhp}</span></div>
        <div class="chips">${statusChips(B, true)}</div>
      </div>
      <div class="enemies">${enemies}</div>
    </div>
    <div class="log-line">${esc(G.log)}</div>
    <div class="hand-row">
      <div class="pile">🂠<b>${B.draw.length}</b><span>Draw pile</span></div>
      <div class="energy" title="Energy"><span class="orb">${B.energy}/${B.maxEnergy}</span><span>ENERGY</span></div>
      <div class="hand">${hand || '<div class="dim hand-empty">Hand empty — end your turn.</div>'}</div>
      <div class="pile">🗑<b>${B.discard.length}</b><span>Discard</span></div>
      <button class="end-turn" data-act="end" ${G.busy ? 'disabled' : ''}>END TURN ⏎<span>Turn ${B.turn}</span></button>
    </div>
  </section>`;
}
function rewardHTML() {
  const R = G.reward;
  const cards = R.cards.length ? `<h3>Choose a card for your deck</h3><div class="choice-row">
    ${R.cards.map((id, i) => cardHTML(inst(id), { act: 'reward-card', i })).join('')}
    <button class="skip-card" data-act="reward-skip">Skip card</button></div>` : '';
  const relics = R.relics && R.relics.length ? `<h3>Choose a relic</h3><div class="choice-row">
    ${R.relics.map((id, i) => `<button class="relic-card" data-act="reward-relic" data-i="${i}">
      <span class="ricon">${RELICS[id].icon}</span><b>${esc(RELICS[id].name)}</b><span>${esc(RELICS[id].text)}</span></button>`).join('')}</div>` : '';
  const done = !R.cards.length && !(R.relics && R.relics.length);
  return `<section class="panel-screen"><h2>${R.kind === 'treasure' ? '🎁 Treasure!' : '🏆 Victory!'}</h2>
    <p class="loot">🪙 +${R.gold} Gold &nbsp;·&nbsp; ❤ ${G.hp}/${G.maxhp} &nbsp;·&nbsp; 🂠 Deck ${G.deck.length} cards</p>
    ${cards}${relics}
    <button class="big-btn" data-act="continue" ${done ? '' : ''}>${done ? '▶ Back to the map' : 'Skip remaining & continue ▶'}</button>
  </section>`;
}
function restHTML() {
  return `<section class="panel-screen"><h2>🔥 Campfire</h2>
    <p class="log">${esc(G.log)}</p>
    <div class="choice-row">
      <button class="relic-card" data-act="rest-heal"><span class="ricon">🍲</span><b>Rest</b><span>Heal ${Math.round(G.maxhp * 0.3)} HP (now ${G.hp}/${G.maxhp})</span></button>
      <button class="relic-card" data-act="rest-upgrade"><span class="ricon">🔨</span><b>Hone a card</b><span>Upgrade one card in your deck (+)</span></button>
    </div><div id="rest-list"></div></section>`;
}
function shopHTML() {
  const S = G.shop;
  return `<section class="panel-screen"><h2>🪙 The Gull's Emporium</h2>
    <p class="log">${esc(G.log)} &nbsp;·&nbsp; You have 🪙 ${G.gold}</p>
    <div class="choice-row">${S.cards.map((s, i) => s.sold
      ? '<div class="skip-card">SOLD</div>'
      : `<div class="shop-item">${cardHTML(inst(s.id), { act: 'buy-card', i })}<span class="price ${G.gold < s.price ? 'cant' : ''}">🪙 ${s.price}</span></div>`).join('')}
    </div>
    <div class="choice-row">
      ${S.relic ? `<button class="relic-card" data-act="buy-relic"><span class="ricon">${RELICS[S.relic].icon}</span><b>${esc(RELICS[S.relic].name)}</b><span>${esc(RELICS[S.relic].text)}</span><span class="price ${G.gold < S.relicPrice ? 'cant' : ''}">🪙 ${S.relicPrice}</span></button>` : ''}
      <button class="relic-card" data-act="buy-remove"><span class="ricon">✂</span><b>Card removal</b><span>Remove one card from your deck</span><span class="price ${G.gold < S.removePrice ? 'cant' : ''}">🪙 ${S.removePrice}</span></button>
    </div>
    <div id="shop-list"></div>
    <button class="big-btn" data-act="continue">Leave shop ▶</button></section>`;
}
function eventHTML() {
  const E = G.event;
  return `<section class="panel-screen"><div class="event-icon">${E.icon}</div><h2>${esc(E.title)}</h2>
    <p class="event-body">${esc(E.body)}</p>
    <div class="choice-col">${E.choices.map((c, i) =>
      `<button class="choice-btn" data-act="event" data-i="${i}">${esc(c.label)}</button>`).join('')}</div>
  </section>`;
}
function endHTML(won) {
  const s = G.stats;
  return `<section class="panel-screen end">
    <div class="event-icon">${won ? '🌅' : '🌊'}</div>
    <h2>${won ? 'DAWN BREAKS — THE BELL IS SILENT' : 'THE LIGHT GOES OUT'}</h2>
    <p class="event-body">${won
      ? 'The Drowned Bell cracks, and for the first time in a century the harbour sees sunrise. Ships will find their way home tonight.'
      : 'The tide takes the stair, the lamp, and the Keeper. Somewhere below, a bell tolls once.'}</p>
    <p class="loot">Floors climbed ${G.pos ? G.pos.row + 1 : 0}/13 · Enemies slain ${s.kills} · Cards played ${s.cards} · Gold earned ${s.gold} · Deck ${G.deck.length} cards · Relics ${G.relics.length}</p>
    <button class="big-btn" data-act="start">↻ New run (R)</button>
  </section>`;
}
function deckOverlay() {
  const sorted = [...G.deck].sort((a, b) => CARDS[a.id].cost - CARDS[b.id].cost || CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  return `<div class="overlay" data-act="close-overlay"><div class="overlay-box">
    <h2>🂠 Your deck (${G.deck.length} cards)</h2>
    <div class="deck-grid">${sorted.map(c => cardHTML(c)).join('')}</div>
    <button class="big-btn" data-act="close-overlay">Close (Esc)</button></div></div>`;
}
function pickFromDeck(title, act) {
  const host = document.getElementById('rest-list') || document.getElementById('shop-list');
  if (!host) return;
  host.innerHTML = `<h3>${title}</h3><div class="deck-grid">${G.deck.map((c, i) =>
    cardHTML(c, { act, i })).join('')}</div>`;
}

// ---------- input ----------
app.addEventListener('click', ev => {
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act, i = Number(el.dataset.i);
  if (act === 'start') { seed = (Date.now() % 100000) + 1; newRun(); render(); }
  else if (act === 'mute') { G.muted = toggleMute(); render(); }
  else if (act === 'deck') { G.overlay = 'deck'; render(); }
  else if (act === 'close-overlay') { if (ev.target === el || el.tagName === 'BUTTON') { G.overlay = null; render(); } }
  else if (act === 'node') enterNode(Number(el.dataset.row), i);
  else if (act === 'card') {
    const c = G.battle.hand[i];
    if (CARDS[c.id].target === 'enemy') playCard(i, null);
    else playCard(i, null);
  }
  else if (act === 'enemy') {
    const B = G.battle;
    if (B.selected >= 0) playCard(B.selected, i);
    else { B.target = i; G.log = `${B.enemies[i].name}: intent ${intentOf(B.enemies[i]).label}. Pick a card, then click the enemy.`; render(); }
  }
  else if (act === 'end') endTurn();
  else if (act === 'reward-card') { G.deck.push(inst(G.reward.cards[i])); G.reward.cards = []; sfx.draw(); render(); }
  else if (act === 'reward-skip') { G.reward.cards = []; render(); }
  else if (act === 'reward-relic') { gainRelic(G.reward.relics[i]); G.reward.relics = []; sfx.coin(); render(); }
  else if (act === 'continue') { G.screen = 'map'; G.log = 'Choose the next room. The tide waits for no Keeper.'; render(); }
  else if (act === 'rest-heal') { G.hp = Math.min(G.maxhp, G.hp + Math.round(G.maxhp * 0.3)); G.screen = 'map'; G.log = 'Warm stew, dry socks. Onward.'; render(); }
  else if (act === 'rest-upgrade') pickFromDeck('Choose a card to upgrade', 'upgrade-card');
  else if (act === 'upgrade-card') { G.deck[i].up = true; G.screen = 'map'; G.log = `${CARDS[G.deck[i].id].name}+ honed by firelight.`; render(); }
  else if (act === 'buy-card') {
    const s = G.shop.cards[i];
    if (G.gold >= s.price && !s.sold) { G.gold -= s.price; s.sold = true; G.deck.push(inst(s.id)); sfx.coin(); }
    else G.log = 'Not enough Gold.';
    render();
  }
  else if (act === 'buy-relic') {
    if (G.gold >= G.shop.relicPrice) { G.gold -= G.shop.relicPrice; gainRelic(G.shop.relic); G.shop.relic = null; sfx.coin(); }
    else G.log = 'Not enough Gold.';
    render();
  }
  else if (act === 'buy-remove') {
    if (G.gold < G.shop.removePrice) { G.log = 'Not enough Gold.'; render(); }
    else pickFromDeck('Choose a card to remove (🪙 ' + G.shop.removePrice + ')', 'remove-card');
  }
  else if (act === 'remove-card') { G.gold -= G.shop.removePrice; G.deck.splice(i, 1); G.shop.removePrice += 25; render(); }
  else if (act === 'event') {
    G.log = applyEventFx(G.event.choices[i].fx);
    if (G.hp <= 0) { G.screen = 'defeat'; sfx.lose(); }
    else G.screen = 'map';
    render();
  }
});
document.addEventListener('keydown', ev => {
  const k = ev.key;
  if (k === 'm' || k === 'M') { G.muted = toggleMute(); render(); return; }
  if (k === 'Escape') { G.overlay = null; if (G.battle) G.battle.selected = -1; render(); return; }
  if ((k === 'd' || k === 'D') && G.screen !== 'title') { G.overlay = G.overlay ? null : 'deck'; render(); return; }
  if ((k === 'r' || k === 'R') && (G.screen === 'victory' || G.screen === 'defeat')) { seed = (Date.now() % 100000) + 1; newRun(); render(); return; }
  if (G.screen === 'title' && (k === 'Enter' || k === ' ')) { newRun(); render(); return; }
  if (G.screen !== 'battle' || G.busy) return;
  const B = G.battle;
  if (/^[1-9]$/.test(k)) {
    const i = Number(k) - 1, c = B.hand[i];
    if (c) { if (CARDS[c.id].target === 'enemy') { B.selected = i; G.log = `Target for ${CARDS[c.id].name}: ←/→ then Enter, or click an enemy.`; render(); } else playCard(i, null); }
  } else if (k === 'ArrowLeft' || k === 'ArrowRight') {
    const alive = B.enemies.map((e, i) => e.dead ? -1 : i).filter(i => i >= 0);
    let pos = alive.indexOf(B.target); if (pos < 0) pos = 0;
    pos = (pos + (k === 'ArrowRight' ? 1 : alive.length - 1)) % alive.length;
    B.target = alive[pos]; render();
  } else if (k === 'Enter') {
    if (B.selected >= 0) playCard(B.selected, B.target);
    else endTurn();
  }
});

// ---------- deterministic screenshot states (?shot=battle|map|reward|boss) ----------
// These build real mid-run states through the same constructors the game uses,
// so screenshots are honest renders of the game's own code.
function demoState(kind) {
  newRun();
  G.hp = 54; G.gold = 137;
  G.deck.push(inst('broadside'), inst('embers'), inst('stoke'), inst('twin'));
  G.deck[0].up = true;
  gainRelic('lens'); gainRelic('kettle');
  if (kind === 'map') {
    G.pos = { row: 4, idx: 1 };
    for (let r = 0; r <= 4; r++) G.visited.add(r + ':' + Math.min(1, G.map[r].length - 1));
    G.screen = 'map';
    G.log = 'Floor 5 cleared. An elite guards the east stair — or rest by the fire?';
  } else if (kind === 'reward') {
    G.pos = { row: 4, idx: 1 };
    G.reward = { gold: 47, cards: ['beacon', 'twin', 'aegis'], relics: ['coil', 'whet', 'charts'], kind: 'elite' };
    G.screen = 'reward';
  } else if (kind === 'boss') {
    G.pos = { row: 12, idx: 0 }; G.hp = 61;
    G.deck.push(inst('beacon'), inst('execution'));
    startBattle(['bell'], 'boss');
    G.battle.enemies[0].hp = 142; G.battle.enemies[0].vuln = 2; G.battle.enemies[0].burn = 4;
    G.battle.hand = [inst('beacon'), inst('guard'), inst('twin'), inst('flare'), inst('second')];
    G.battle.energy = 3; G.battle.turn = 4; G.battle.block = 9; G.battle.str = 2;
    G.log = 'Turn 4. The Bell is Vulnerable and Burning — strike now, Keeper!';
  } else { // battle, the cover shot
    G.pos = { row: 3, idx: 1 };
    startBattle(['siren', 'eel'], 'battle');
    const B = G.battle;
    B.enemies[0].hp = 31; B.enemies[0].vuln = 2; B.enemies[1].burn = 3; B.enemies[1].hp = 19;
    B.hand = [inst('broadside'), inst('guard'), inst('embers'), inst('trim'), inst('twin')];
    B.hand[0].up = true;
    B.energy = 2; B.turn = 3; B.block = 5; B.str = 1;
    B.discard = [inst('strike'), inst('flare'), inst('guard')];
    G.log = 'Turn 3. Siren is Vulnerable — Broadside+ would hit for 30. Watch her intent: Attack 6×2.';
  }
  render();
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot) demoState(shot); else render();
