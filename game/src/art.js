// Hand-drawn inline SVG art: the Keeper hero and one silhouette per enemy shape.
// Everything is generated from strings here, so the game ships zero image files.
const eye = (x, y, r = 4, c = '#ffe9a3') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="#10131f"/>`;

export function heroArt() {
  return `<svg viewBox="0 0 200 240" class="art" aria-label="The Keeper">
    <defs><radialGradient id="lamp" cx="50%" cy="50%"><stop offset="0%" stop-color="#fff3c4"/><stop offset="45%" stop-color="#ffd76a"/><stop offset="100%" stop-color="#ff9d2e" stop-opacity="0"/></radialGradient></defs>
    <circle cx="148" cy="86" r="52" fill="url(#lamp)" opacity="0.85"/>
    <path d="M70 238 L82 118 Q100 104 118 118 L132 238 Z" fill="#274b63"/>
    <path d="M82 118 Q100 104 118 118 L124 238 L112 238 L104 140 L96 238 L78 238 Z" fill="#1b3648"/>
    <path d="M84 122 L58 176 L70 184 L92 140 Z" fill="#2f5a76"/>
    <path d="M116 122 L142 84 L152 92 L128 134 Z" fill="#2f5a76"/>
    <circle cx="100" cy="88" r="24" fill="#e8b98d"/>
    <path d="M72 84 Q100 52 128 84 L136 90 L64 90 Z" fill="#d8a13a"/>
    <rect x="62" y="88" width="76" height="7" rx="3" fill="#b97f22"/>
    ${eye(91, 90, 3.4, '#fff')}${eye(109, 90, 3.4, '#fff')}
    <path d="M90 104 Q100 110 110 104" stroke="#8a5a33" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M84 108 Q100 128 116 108 L112 132 Q100 140 88 132 Z" fill="#cfd6dd"/>
    <rect x="134" y="66" width="28" height="38" rx="5" fill="#3a2c18"/>
    <rect x="139" y="72" width="18" height="26" rx="3" fill="#ffe9a3"/>
    <path d="M148 58 v8 M138 66 q10 -10 20 0" stroke="#3a2c18" stroke-width="4" fill="none"/>
    <path d="M40 238 q30 -14 60 0 q30 14 60 0 l0 2 l-120 0 Z" fill="#12242f"/>
  </svg>`;
}

const SHAPES = {
  gull: h => `<path d="M20 110 Q60 40 105 78 Q150 30 185 70 Q140 78 122 104 Q150 118 138 140 Q100 118 66 140 Q50 116 20 110Z" fill="hsl(${h} 45% 72%)"/>
    <path d="M96 92 L128 100 L98 112Z" fill="#f4a63a"/>${eye(92, 92, 6)}<path d="M60 140 l-8 34 M84 142 l2 32" stroke="#f4a63a" stroke-width="5"/>`,
  crab: h => `<ellipse cx="100" cy="128" rx="62" ry="42" fill="hsl(${h} 70% 48%)"/>
    <circle cx="34" cy="84" r="26" fill="hsl(${h} 72% 55%)"/><circle cx="166" cy="84" r="26" fill="hsl(${h} 72% 55%)"/>
    <path d="M34 66 l18 14 l-20 8Z M166 66 l-18 14 l20 8Z" fill="#5b3413"/>
    ${eye(84, 96, 7)}${eye(116, 96, 7)}<path d="M78 140 q22 12 44 0" stroke="#5b3413" stroke-width="5" fill="none"/>
    <path d="M48 162 l-26 22 M70 170 l-16 24 M152 162 l26 22 M130 170 l16 24" stroke="hsl(${h} 70% 40%)" stroke-width="8" stroke-linecap="round"/>`,
  eel: h => `<path d="M30 180 Q40 90 90 110 Q140 130 128 70 Q122 36 152 30 Q176 44 162 78 Q196 66 186 110 Q172 168 110 172 Q56 176 30 180Z" fill="hsl(${h} 55% 42%)"/>
    <circle cx="152" cy="30" r="13" fill="#ffe9a3" opacity="0.95"/><path d="M146 42 q-6 14 2 24" stroke="hsl(${h} 55% 42%)" stroke-width="5" fill="none"/>
    ${eye(140, 86, 6)}<path d="M128 106 q16 8 30 -2 l-6 12 l-8 -8 l-7 9Z" fill="#eaf6ff"/>`,
  ghost: h => `<path d="M62 200 L62 92 Q62 42 100 42 Q138 42 138 92 L138 200 L122 182 L108 200 L94 182 L78 200Z" fill="hsl(${h} 40% 78% / .92)"/>
    ${eye(84, 92, 7, '#bfe9ff')}${eye(116, 92, 7, '#bfe9ff')}<ellipse cx="100" cy="122" rx="11" ry="16" fill="#22304a"/>
    <path d="M62 120 L30 156 M138 120 L170 156" stroke="hsl(${h} 40% 78%)" stroke-width="13" stroke-linecap="round"/>
    <path d="M74 58 q26 -14 52 0 l4 10 l-60 0Z" fill="#31435f"/>`,
  brute: h => `<path d="M48 196 Q36 96 72 66 Q100 44 128 66 Q164 96 152 196Z" fill="hsl(${h} 32% 40%)"/>
    <circle cx="70" cy="110" r="15" fill="hsl(${h} 30% 55%)"/><circle cx="128" cy="88" r="18" fill="hsl(${h} 30% 55%)"/><circle cx="112" cy="150" r="13" fill="hsl(${h} 30% 55%)"/>
    ${eye(86, 92, 6)}${eye(116, 92, 6)}<path d="M76 128 q24 14 48 0 l-8 14 l-10 -9 l-10 10 l-10 -10Z" fill="#e8f2e4"/>
    <path d="M50 140 L18 186 M150 140 L182 186" stroke="hsl(${h} 32% 34%)" stroke-width="17" stroke-linecap="round"/>`,
  witch: h => `<path d="M66 198 L86 104 L114 104 L134 198Z" fill="hsl(${h} 48% 34%)"/>
    <circle cx="100" cy="88" r="21" fill="#cfe8d8"/><path d="M58 78 L142 78 L104 26 Q96 44 88 60Z" fill="hsl(${h} 55% 26%)"/>
    ${eye(92, 88, 4.5, '#d8ffd0')}${eye(108, 88, 4.5, '#d8ffd0')}<path d="M92 102 q8 6 16 0" stroke="#4a7a5c" stroke-width="3" fill="none"/>
    <path d="M128 118 L168 62" stroke="#6b4a26" stroke-width="6" stroke-linecap="round"/><circle cx="172" cy="56" r="12" fill="#b6ff9e" opacity="0.9"/>
    <path d="M76 130 q-26 6 -34 30 M124 130 q20 10 24 30" stroke="hsl(${h} 48% 34%)" stroke-width="11" fill="none" stroke-linecap="round"/>`,
  siren: h => `<path d="M84 198 Q78 140 92 116 Q70 96 82 62 Q100 34 122 58 Q138 88 116 112 Q134 142 122 198 Q104 178 84 198Z" fill="hsl(${h} 55% 52%)"/>
    <path d="M82 62 Q60 96 74 132 M122 58 Q146 92 132 130" stroke="hsl(${h} 65% 36%)" stroke-width="12" fill="none" stroke-linecap="round"/>
    ${eye(94, 76, 4.5, '#ffe3f2')}${eye(110, 76, 4.5, '#ffe3f2')}<ellipse cx="102" cy="94" rx="7" ry="10" fill="#571c3d"/>
    <path d="M70 120 q-30 2 -40 -22 M134 120 q30 2 40 -22" stroke="hsl(${h} 55% 52%)" stroke-width="10" fill="none" stroke-linecap="round"/>`,
  hulk: h => `<path d="M26 168 L44 108 L156 108 L176 168 Q100 190 26 168Z" fill="hsl(${h} 38% 30%)"/>
    <rect x="92" y="34" width="9" height="78" fill="#4a3421"/><path d="M101 40 L142 92 L101 92Z" fill="hsl(${h} 30% 62% / .9)"/>
    <path d="M92 52 L58 96 L92 96Z" fill="hsl(${h} 30% 50% / .85)"/>
    ${eye(70, 138, 7)}${eye(128, 138, 7)}<path d="M60 162 q40 14 80 0" stroke="#241708" stroke-width="6" fill="none"/>
    <circle cx="52" cy="126" r="6" fill="#ffd76a"/><circle cx="148" cy="126" r="6" fill="#ffd76a"/>`,
  keeper: h => `<path d="M64 200 L78 112 Q100 98 122 112 L138 200Z" fill="#20242e"/>
    <circle cx="100" cy="82" r="23" fill="#9fb4a8"/><path d="M70 76 Q100 46 130 76 L138 82 L62 82Z" fill="#14171f"/>
    ${eye(91, 84, 4, '#ff5d5d')}${eye(109, 84, 4, '#ff5d5d')}<path d="M88 102 q12 -7 24 0" stroke="#3d4a42" stroke-width="4" fill="none"/>
    <path d="M122 118 L152 84" stroke="#20242e" stroke-width="14" stroke-linecap="round"/>
    <rect x="142" y="52" width="26" height="36" rx="5" fill="#10131a"/><rect x="147" y="58" width="16" height="24" fill="#9fe8ff"/>
    <path d="M78 124 L48 168" stroke="#20242e" stroke-width="14" stroke-linecap="round"/>`,
  levi: h => `<path d="M14 178 Q30 92 92 84 Q150 78 168 40 Q196 58 182 104 Q196 150 150 176 Q80 204 14 178Z" fill="hsl(${h} 58% 38%)"/>
    <path d="M40 168 Q100 196 164 160 Q110 186 52 176Z" fill="hsl(${h} 60% 62%)"/>
    ${eye(152, 92, 8)}<path d="M128 128 q30 16 56 2 l-10 16 l-12 -11 l-12 13 l-12 -12Z" fill="#eaf6ff"/>
    <path d="M66 88 Q52 52 82 38 Q84 70 96 84Z M104 82 Q104 46 132 40 Q126 72 122 84Z" fill="hsl(${h} 58% 30%)"/>`,
  bell: h => `<defs><radialGradient id="bellg" cx="42%" cy="30%"><stop offset="0%" stop-color="#8f7fd6"/><stop offset="60%" stop-color="hsl(${h} 42% 38%)"/><stop offset="100%" stop-color="hsl(${h} 48% 22%)"/></radialGradient></defs>
    <rect x="88" y="14" width="24" height="22" rx="6" fill="#2c2347"/>
    <path d="M100 34 Q148 44 150 118 Q151 152 172 168 L28 168 Q49 152 50 118 Q52 44 100 34Z" fill="url(#bellg)"/>
    <path d="M40 168 h120 l8 18 h-136Z" fill="hsl(${h} 48% 20%)"/>
    <circle cx="100" cy="198" r="15" fill="#1d1733"/>
    ${eye(80, 104, 8, '#ffd76a')}${eye(120, 104, 8, '#ffd76a')}
    <path d="M70 140 q30 18 60 0 l-9 15 l-11 -10 l-10 12 l-11 -12Z" fill="#efe9ff"/>
    <path d="M58 70 q-14 40 -4 84 M142 70 q14 40 4 84" stroke="#cbbcf5" stroke-width="4" fill="none" opacity="0.55"/>`,
};
export function enemyArt(shape, hue) {
  const draw = SHAPES[shape] || SHAPES.ghost;
  return `<svg viewBox="0 0 200 210" class="art">${draw(hue)}</svg>`;
}
export const NODE_ICON = { battle:'⚔', elite:'💀', rest:'🔥', shop:'🪙', event:'❔', treasure:'🎁', boss:'🔔', start:'🏮' };
export const NODE_LABEL = { battle:'Battle', elite:'Elite', rest:'Campfire', shop:'Shop', event:'Mystery', treasure:'Treasure', boss:'THE DROWNED BELL', start:'The Lighthouse' };
