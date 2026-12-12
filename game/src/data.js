// LANTERNFALL data: every card, enemy, relic and event in the game, as plain tables.
// Card fields: cost, type (attack/skill/power), rarity, target (enemy/self/all),
// and an fx bag the combat engine reads: dmg, hits, block, draw, energy, vuln, weak,
// burn, str, heal, gold, exhaust, retain, thorns. `up` overrides fields when upgraded.
export const CARDS = {
  // --- starter deck ---
  strike:   { name:'Lamp Strike', cost:1, type:'attack', rarity:'starter', target:'enemy', icon:'⚔', fx:{dmg:6}, up:{dmg:9}, text:'Deal {dmg} damage.' },
  guard:    { name:'Oilskin Guard', cost:1, type:'skill', rarity:'starter', target:'self', icon:'🛡', fx:{block:5}, up:{block:8}, text:'Gain {block} Block.' },
  flare:    { name:'Signal Flare', cost:0, type:'skill', rarity:'starter', target:'enemy', icon:'✦', fx:{vuln:1}, up:{vuln:2}, text:'Apply {vuln} Vulnerable.' },
  // --- common ---
  hook:     { name:'Gaff Hook', cost:1, type:'attack', rarity:'common', target:'enemy', icon:'🪝', fx:{dmg:5,weak:1}, up:{dmg:7,weak:2}, text:'Deal {dmg} damage. Apply {weak} Weak.' },
  brace:    { name:'Brace the Door', cost:1, type:'skill', rarity:'common', target:'self', icon:'🚪', fx:{block:7}, up:{block:10}, text:'Gain {block} Block.' },
  embers:   { name:'Banked Embers', cost:1, type:'attack', rarity:'common', target:'enemy', icon:'🔥', fx:{dmg:4,burn:3}, up:{dmg:6,burn:4}, text:'Deal {dmg} damage. Apply {burn} Burn.' },
  trim:     { name:'Trim the Wick', cost:0, type:'skill', rarity:'common', target:'self', icon:'✂', fx:{draw:2}, up:{draw:3}, text:'Draw {draw} cards.' },
  sweep:    { name:'Harbour Sweep', cost:1, type:'attack', rarity:'common', target:'all', icon:'🌊', fx:{dmg:5}, up:{dmg:8}, text:'Deal {dmg} damage to ALL enemies.' },
  ration:   { name:'Salt Ration', cost:1, type:'skill', rarity:'common', target:'self', icon:'🍞', fx:{block:4,heal:3,exhaust:1}, up:{block:6,heal:5}, text:'Gain {block} Block. Heal {heal}. Exhaust.' },
  net:      { name:'Tangle Net', cost:1, type:'skill', rarity:'common', target:'enemy', icon:'🕸', fx:{weak:2,vuln:1}, up:{weak:3,vuln:2}, text:'Apply {weak} Weak and {vuln} Vulnerable.' },
  jab:      { name:'Quick Jab', cost:0, type:'attack', rarity:'common', target:'enemy', icon:'👊', fx:{dmg:4}, up:{dmg:6}, text:'Deal {dmg} damage.' },
  lantern:  { name:'Raise the Lantern', cost:1, type:'skill', rarity:'common', target:'self', icon:'🏮', fx:{block:5,draw:1}, up:{block:7,draw:2}, text:'Gain {block} Block. Draw {draw}.' },
  // --- uncommon ---
  broadside:{ name:'Broadside', cost:2, type:'attack', rarity:'uncommon', target:'enemy', icon:'💥', fx:{dmg:14}, up:{dmg:19}, text:'Deal {dmg} damage.' },
  twin:     { name:'Twin Flares', cost:1, type:'attack', rarity:'uncommon', target:'enemy', icon:'🎇', fx:{dmg:4,hits:2}, up:{dmg:5,hits:3}, text:'Deal {dmg} damage {hits} times.' },
  kerosene: { name:'Kerosene Splash', cost:1, type:'skill', rarity:'uncommon', target:'all', icon:'🛢', fx:{burn:4}, up:{burn:6}, text:'Apply {burn} Burn to ALL enemies.' },
  stoke:    { name:'Stoke the Furnace', cost:1, type:'power', rarity:'uncommon', target:'self', icon:'♨', fx:{str:2}, up:{str:3}, text:'Gain {str} Strength.' },
  bulwark:  { name:'Iron Bulwark', cost:2, type:'skill', rarity:'uncommon', target:'self', icon:'🧱', fx:{block:13}, up:{block:17}, text:'Gain {block} Block.' },
  second:   { name:'Second Wind', cost:1, type:'skill', rarity:'uncommon', target:'self', icon:'🍃', fx:{energy:1,draw:1}, up:{energy:1,draw:2}, text:'Gain {energy} Energy. Draw {draw}.' },
  riposte:  { name:'Riposte', cost:1, type:'attack', rarity:'uncommon', target:'enemy', icon:'🤺', fx:{dmg:7,block:5}, up:{dmg:10,block:7}, text:'Deal {dmg} damage. Gain {block} Block.' },
  gale:     { name:'Gale Warning', cost:2, type:'attack', rarity:'uncommon', target:'all', icon:'🌪', fx:{dmg:8,weak:1}, up:{dmg:11,weak:2}, text:'Deal {dmg} to ALL. Apply {weak} Weak to ALL.' },
  salvage:  { name:'Salvage Rights', cost:1, type:'skill', rarity:'uncommon', target:'self', icon:'⚓', fx:{gold:18,draw:1,exhaust:1}, up:{gold:28,draw:1}, text:'Gain {gold} Gold. Draw {draw}. Exhaust.' },
  vigil:    { name:'Night Vigil', cost:1, type:'power', rarity:'uncommon', target:'self', icon:'🌙', fx:{thorns:3}, up:{thorns:5}, text:'Gain {thorns} Thorns.' },
  // --- rare ---
  beacon:   { name:'Beacon Nova', cost:3, type:'attack', rarity:'rare', target:'all', icon:'☀', fx:{dmg:16,burn:3}, up:{dmg:21,burn:4}, text:'Deal {dmg} to ALL. Apply {burn} Burn to ALL.' },
  execution:{ name:'Harbourmaster’s Verdict', cost:2, type:'attack', rarity:'rare', target:'enemy', icon:'⚖', fx:{dmg:18,vuln:2}, up:{dmg:24,vuln:3}, text:'Deal {dmg} damage. Apply {vuln} Vulnerable.' },
  everburn: { name:'Everburning Heart', cost:2, type:'power', rarity:'rare', target:'self', icon:'❤', fx:{str:3,heal:6}, up:{str:4,heal:9}, text:'Gain {str} Strength. Heal {heal}.' },
  aegis:    { name:'Aegis of the Shoal', cost:2, type:'skill', rarity:'rare', target:'self', icon:'🐚', fx:{block:11,draw:2}, up:{block:15,draw:3}, text:'Gain {block} Block. Draw {draw}.' },
  stormcall:{ name:'Stormcall', cost:1, type:'attack', rarity:'rare', target:'enemy', icon:'⚡', fx:{dmg:3,hits:4}, up:{dmg:4,hits:5}, text:'Deal {dmg} damage {hits} times.' },
  dawn:     { name:'First Dawn', cost:0, type:'skill', rarity:'rare', target:'self', icon:'🌅', fx:{energy:2,draw:2,exhaust:1}, up:{energy:3,draw:2}, text:'Gain {energy} Energy. Draw {draw}. Exhaust.' },
};
export const REWARD_POOL = Object.keys(CARDS).filter(id => CARDS[id].rarity !== 'starter');

// Enemy moves cycle in order; intent text is built from the move so the player can plan.
// move kinds: atk (dmg x hits), block, buff (str), debuff (weak/vuln on player), burnself is never used.
export const ENEMIES = {
  gull:     { name:'Razor Gull', hp:22, hue:200, shape:'gull', moves:[{k:'atk',dmg:5},{k:'atk',dmg:3,hits:2},{k:'buff',str:1}] },
  crab:     { name:'Brass Crab', hp:34, hue:28, shape:'crab', moves:[{k:'block',block:8},{k:'atk',dmg:8},{k:'atk',dmg:11}] },
  eel:      { name:'Lantern Eel', hp:28, hue:150, shape:'eel', moves:[{k:'atk',dmg:7},{k:'debuff',weak:1},{k:'atk',dmg:4,hits:2}] },
  drowned:  { name:'Drowned Sailor', hp:40, hue:220, shape:'ghost', moves:[{k:'atk',dmg:9},{k:'debuff',vuln:1},{k:'atk',dmg:13}] },
  barnacle: { name:'Barnacle Brute', hp:52, hue:95, shape:'brute', moves:[{k:'atk',dmg:10},{k:'block',block:12},{k:'atk',dmg:7,hits:2}] },
  witch:    { name:'Tide Witch', hp:36, hue:275, shape:'witch', moves:[{k:'debuff',weak:2},{k:'atk',dmg:12},{k:'buff',str:2}] },
  siren:    { name:'Siren of the Shoal', hp:44, hue:320, shape:'siren', moves:[{k:'atk',dmg:6,hits:2},{k:'debuff',vuln:2},{k:'atk',dmg:15}] },
  hulk:     { name:'Sunken Hulk', hp:68, hue:35, shape:'hulk', moves:[{k:'block',block:14},{k:'atk',dmg:14},{k:'atk',dmg:9,hits:2}] },
  // elites
  keeper:   { name:'The False Keeper', hp:92, hue:45, shape:'keeper', elite:true, moves:[{k:'atk',dmg:11},{k:'buff',str:2},{k:'atk',dmg:6,hits:3},{k:'block',block:16}] },
  levi:     { name:'Young Leviathan', hp:110, hue:185, shape:'levi', elite:true, moves:[{k:'atk',dmg:16},{k:'debuff',weak:1,vuln:1},{k:'atk',dmg:8,hits:2},{k:'buff',str:2}] },
  // boss
  bell:     { name:'THE DROWNED BELL', hp:185, hue:255, shape:'bell', boss:true, moves:[{k:'atk',dmg:13},{k:'debuff',weak:1,vuln:1},{k:'atk',dmg:7,hits:3},{k:'buff',str:3},{k:'atk',dmg:20}] },
};
export const ENCOUNTERS = {
  early: [['gull'],['gull','gull'],['crab'],['eel','gull']],
  mid:   [['drowned'],['crab','eel'],['witch'],['barnacle'],['siren','gull']],
  late:  [['hulk'],['siren','eel'],['barnacle','witch'],['drowned','drowned']],
  elite: [['keeper'],['levi']],
  boss:  [['bell']],
};

export const RELICS = {
  lens:    { name:'Fresnel Lens', icon:'🔆', text:'Start each battle with 8 Block.' },
  kettle:  { name:'Keeper’s Kettle', icon:'🫖', text:'Heal 4 HP after every battle.' },
  coil:    { name:'Copper Coil', icon:'🧲', text:'Gain 1 extra Energy on turn 1.' },
  whet:    { name:'Whetstone Charm', icon:'🪨', text:'Start each battle with 1 Strength.' },
  charts:  { name:'Smuggler’s Charts', icon:'🗺', text:'Draw 1 extra card on turn 1.' },
  purse:   { name:'Pearl Purse', icon:'👛', text:'Battles pay 12 extra Gold.' },
  barn:    { name:'Barnacle Armour', icon:'🦪', text:'Start each battle with 3 Thorns.' },
  heart:   { name:'Whale Heart', icon:'🐋', text:'+14 Max HP (heal 14 now).' },
};

export const EVENTS = [
  { title:'A Bottle on the Tide', icon:'🍾', body:'A sealed bottle bumps against the rocks. Inside, a chart drawn in luminous ink — and something that scratches.',
    choices:[{label:'Open it: gain a random card', fx:'card'},{label:'Sell it unopened: +45 Gold', fx:'gold'},{label:'Throw it back: heal 8', fx:'heal'}] },
  { title:'The Stowaway', icon:'🐈', body:'A one-eyed cat has been living in the oil store. It stares at your deck like it knows every card by smell.',
    choices:[{label:'Feed it: heal 12 HP', fx:'heal12'},{label:'Let it sharpen your blade: upgrade a random card', fx:'upgrade'},{label:'Shut the door: +30 Gold in stolen fish money', fx:'gold30'}] },
  { title:'Shrine of the Ninth Wave', icon:'⛩', body:'Every ninth wave breaks a little higher here. The shrine accepts blood, gold, or promises.',
    choices:[{label:'Offer blood: lose 7 HP, gain a relic', fx:'bloodrelic'},{label:'Offer gold: pay 60, heal to full', fx:'payheal'},{label:'Promise nothing: walk away', fx:'none'}] },
];
