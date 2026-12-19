// All characters are drawn here as inline SVG. No image files.
const INK = '#22304A';
const G = (inner, cls = '', extra = '') => `<g class="${cls}" ${extra}>${inner}</g>`;
const OUT = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const C1 = 'var(--c1)', C2 = 'var(--c2)', C3 = 'var(--c3)';

// A thick rounded limb with an outline
const limb = (d, w, color) =>
  `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 8}" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const star = (cx, cy, r, fill = '#FFD23F', extra = '') => {
  let p = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.48 : r;
    p += `${(cx + q * Math.cos(a)).toFixed(1)},${(cy + q * Math.sin(a)).toFixed(1)} `;
  }
  return `<polygon points="${p}" fill="${fill}" ${extra}/>`;
};

/* ---------- Buddies ---------- */
export const BUDDIES = {
  robot: { name: 'Byte', en: 'Robot', ms: 'Robot', colors: ['#5BC8D8', '#E4F8FA', '#2C8C9C'] },
  cat: { name: 'Mochi', en: 'Cat', ms: 'Kucing', colors: ['#FFAE57', '#FFF0D9', '#D97A1F'] },
  dragon: { name: 'Ember', en: 'Dragon', ms: 'Naga', colors: ['#5CC46B', '#FFF1B8', '#2E8A45'] },
  fox: { name: 'Patch', en: 'Fox', ms: 'Musang', colors: ['#F2733A', '#FFF6EC', '#B94A18'] },
  axolotl: { name: 'Loopy', en: 'Axolotl', ms: 'Axolotl', colors: ['#FF9DB8', '#FFE6ED', '#E0527C'] },
};

const eyeBase = (x, y, e, w) => `<g class="eye" stroke="none"><ellipse cx="${x}" cy="${y}" rx="8" ry="10" fill="${e}"/><circle cx="${x + 3}" cy="${y - 4}" r="3.2" fill="${w}"/></g>`;
export function face(type, mood) {
  const robot = type === 'robot', e = robot ? '#8FF7E8' : INK, w = robot ? '#163042' : '#fff';
  const X1 = 79, X2 = 121, Y = 82, MY = type === 'dragon' ? 106 : 100;
  const line = (d, sw = 5) => `<path d="${d}" fill="none" stroke="${e}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const open = (ry = 9) => `<path d="M88 ${MY - 2} Q100 ${MY + ry * 2} 112 ${MY - 2} Z" fill="${robot ? e : '#8C2438'}" stroke="${e}" stroke-width="3" stroke-linejoin="round"/>` + (robot ? '' : `<ellipse cx="100" cy="${MY + ry * 0.75}" rx="6" ry="3" fill="#FF8FA3" stroke="none"/>`);
  const cheeks = robot ? '' : `<g stroke="none" fill="#FF7F92" opacity=".5"><ellipse cx="66" cy="97" rx="8" ry="5"/><ellipse cx="134" cy="97" rx="8" ry="5"/></g>`;
  const arcs = `${line(`M${X1 - 9} ${Y + 3} Q${X1} ${Y - 11} ${X1 + 9} ${Y + 3}`)}${line(`M${X2 - 9} ${Y + 3} Q${X2} ${Y - 11} ${X2 + 9} ${Y + 3}`)}`;
  switch (mood) {
    case 'happy': return cheeks + arcs + open();
    case 'laugh': return cheeks + line(`M${X1 - 8} ${Y - 7} L${X1 + 6} ${Y} L${X1 - 8} ${Y + 7}`) + line(`M${X2 + 8} ${Y - 7} L${X2 - 6} ${Y} L${X2 + 8} ${Y + 7}`) + open(12);
    case 'sad': return eyeBase(X1, Y + 2, e, w) + eyeBase(X2, Y + 2, e, w) + line(`M${X1 - 11} ${Y - 10} L${X1 + 7} ${Y - 17}`, 4) + line(`M${X2 + 11} ${Y - 10} L${X2 - 7} ${Y - 17}`, 4) + line(`M90 ${MY + 5} Q100 ${MY - 4} 110 ${MY + 5}`, 4) + `<path class="tear" d="M67 96 q-6 9 0 12 q6 -3 0 -12Z" fill="#6FC8FF" stroke="none"/>`;
    case 'shocked': return `<circle cx="${X1}" cy="${Y}" r="13" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${X2}" cy="${Y}" r="13" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${X1}" cy="${Y}" r="4" fill="${INK}" stroke="none"/><circle cx="${X2}" cy="${Y}" r="4" fill="${INK}" stroke="none"/><ellipse cx="100" cy="${MY + 4}" rx="6" ry="8" fill="${robot ? e : '#8C2438'}" stroke="${e}" stroke-width="2"/>`;
    case 'proud': return cheeks + line(`M${X1 - 9} ${Y - 2} Q${X1} ${Y + 8} ${X1 + 9} ${Y - 2}`) + line(`M${X2 - 9} ${Y - 2} Q${X2} ${Y + 8} ${X2 + 9} ${Y - 2}`) + line(`M88 ${MY - 1} Q100 ${MY + 11} 112 ${MY - 1}`, 4.5);
    case 'sleep': return line(`M${X1 - 9} ${Y} Q${X1} ${Y + 7} ${X1 + 9} ${Y}`, 4) + line(`M${X2 - 9} ${Y} Q${X2} ${Y + 7} ${X2 + 9} ${Y}`, 4) + `<ellipse cx="100" cy="${MY + 2}" rx="4" ry="5" fill="${e}" stroke="none"/>` + `<g class="zzz" fill="${robot ? '#2C8C9C' : INK}" stroke="none" font-family="Grandstander,sans-serif" font-weight="800"><text x="146" y="40" font-size="20">z</text><text x="160" y="22" font-size="26">Z</text></g>`;
    default: return cheeks + eyeBase(X1, Y, e, w) + eyeBase(X2, Y, e, w) + line(`M91 ${MY} Q100 ${MY + 8} 109 ${MY}`, 4);
  }
}

const body = (belly = true) => `<ellipse cx="82" cy="202" rx="15" ry="8" fill="${C3}"/><ellipse cx="118" cy="202" rx="15" ry="8" fill="${C3}"/><ellipse cx="100" cy="162" rx="37" ry="40" fill="${C1}"/>` + (belly ? `<ellipse cx="100" cy="170" rx="22" ry="26" fill="${C2}" stroke="none"/>` : '');
const PARTS = {
  robot: {
    back: '',
    body: `<rect x="76" y="188" width="16" height="18" rx="6" fill="${C3}"/><rect x="108" y="188" width="16" height="18" rx="6" fill="${C3}"/><rect x="64" y="128" width="72" height="66" rx="20" fill="${C1}"/><rect x="80" y="146" width="40" height="28" rx="9" fill="${C2}"/><circle class="blink-light" cx="92" cy="160" r="5" fill="#FF5C6C" stroke="none"/><circle cx="108" cy="160" r="5" fill="#FFD23F" stroke="none"/>`,
    head: `<path d="M100 46 V26" /><circle class="blink-light" cx="100" cy="21" r="8" fill="#FF5C6C"/><rect x="38" y="70" width="16" height="28" rx="7" fill="${C3}"/><rect x="146" y="70" width="16" height="28" rx="7" fill="${C3}"/><rect x="47" y="44" width="106" height="80" rx="26" fill="${C1}"/><rect x="58" y="56" width="84" height="57" rx="19" fill="#163042"/>`,
  },
  cat: {
    back: limb('M130 186 Q178 190 168 140', 12, C1),
    body: body(),
    head: `<path d="M54 66 L54 18 L92 42 Z" fill="${C1}"/><path d="M146 66 L146 18 L108 42 Z" fill="${C1}"/><path d="M62 48 L62 31 L77 41 Z M138 48 L138 31 L123 41 Z" fill="${C3}" stroke="none"/><ellipse cx="100" cy="84" rx="56" ry="46" fill="${C1}"/><path d="M100 39 V54 M84 42 V52 M116 42 V52" stroke="${C3}" stroke-width="6"/><ellipse cx="100" cy="104" rx="24" ry="16" fill="${C2}" stroke="none"/><path d="M94 91 h12 l-6 7Z" fill="#E0527C" stroke="none"/><path d="M42 92 L24 88 M42 101 L25 105 M158 92 L176 88 M158 101 L175 105" stroke-width="3"/>`,
  },
  dragon: {
    back: G(`<path d="M66 148 Q20 100 12 132 Q24 136 22 150 Q36 148 38 162 Q52 156 66 168 Z" fill="${C3}"/>`, 'wing-l') + G(`<path d="M134 148 Q180 100 188 132 Q176 136 178 150 Q164 148 162 162 Q148 156 134 168 Z" fill="${C3}"/>`, 'wing-r') + limb('M126 188 Q160 200 176 184', 11, C1) + `<path d="M170 190 L192 168 L190 196 Z" fill="${C3}"/>`,
    body: body() + `<path d="M82 160 H118 M80 172 H120 M84 184 H116" stroke="${C3}" stroke-width="3" opacity=".5"/>`,
    head: `<path d="M68 48 Q58 26 66 10 Q80 24 86 42 Z" fill="${C2}"/><path d="M132 48 Q142 26 134 10 Q120 24 114 42 Z" fill="${C2}"/><path d="M92 42 L100 22 L108 42Z" fill="${C3}"/><ellipse cx="100" cy="82" rx="54" ry="45" fill="${C1}"/><ellipse cx="100" cy="107" rx="33" ry="18" fill="${C2}" stroke="none"/><circle cx="90" cy="98" r="2.6" fill="${INK}" stroke="none"/><circle cx="110" cy="98" r="2.6" fill="${INK}" stroke="none"/>`,
  },
  fox: {
    back: `<path d="M124 190 Q196 206 186 130 Q182 108 168 120 Q174 160 128 164 Z" fill="${C1}"/><path d="M187 138 Q184 108 168 120 Q171 134 166 144 Q178 146 187 138Z" fill="${C2}"/>`,
    body: body(),
    head: `<path d="M50 72 L46 10 L90 42 Z" fill="${C1}"/><path d="M150 72 L154 10 L110 42 Z" fill="${C1}"/><path d="M57 46 L55 27 L72 39 Z M143 46 L145 27 L128 39 Z" fill="${INK}" stroke="none"/><path d="M42 76 Q46 40 100 40 Q154 40 158 76 Q152 112 100 132 Q48 112 42 76 Z" fill="${C1}"/><path d="M44 84 Q68 86 82 98 Q100 90 118 98 Q132 86 156 84 Q146 114 100 130 Q54 114 44 84 Z" fill="${C2}" stroke="none"/><path d="M93 90 h14 l-7 8Z" fill="${INK}" stroke="none"/>`,
  },
  axolotl: {
    back: `<path d="M126 184 Q176 186 184 152 Q190 196 150 204 Q134 206 122 198Z" fill="${C1}"/>`,
    body: body(),
    head: G(limb('M50 70 Q26 62 16 44', 7, C3) + limb('M48 84 Q22 84 8 74', 7, C3) + limb('M50 98 Q28 106 14 106', 7, C3), 'gill-l') + G(limb('M150 70 Q174 62 184 44', 7, C3) + limb('M152 84 Q178 84 192 74', 7, C3) + limb('M150 98 Q172 106 186 106', 7, C3), 'gill-r') + `<ellipse cx="100" cy="84" rx="58" ry="43" fill="${C1}"/><g fill="${C3}" stroke="none" opacity=".55"><circle cx="86" cy="52" r="4"/><circle cx="102" cy="48" r="3"/><circle cx="116" cy="54" r="4"/></g>`,
  },
};

export const HATS = {
  none: '',
  party: `<path d="M74 50 L102 -8 L126 48 Q100 58 74 50Z" fill="#FF5C8A"/><path d="M84 30 L115 24 M92 12 L108 9" stroke="#FFE27A" stroke-width="6"/><circle cx="102" cy="-8" r="8" fill="#FFD23F"/>`,
  hard: `<path d="M64 48 Q64 12 100 12 Q136 12 136 48Z" fill="#FFC72E"/><path d="M92 13 h16 v34 h-16Z" fill="#FFE27A"/><rect x="54" y="44" width="92" height="10" rx="5" fill="#FFC72E"/>`,
  wizard: `<path d="M72 48 Q92 10 124 -10 Q116 16 130 48Z" fill="#5B4BD6"/><ellipse cx="100" cy="49" rx="50" ry="9" fill="#5B4BD6"/>` + star(101, 28, 9, '#FFD23F', 'stroke="none"') + star(114, 8, 5, '#FFD23F', 'stroke="none"'),
  crown: `<path d="M66 50 L60 14 L82 30 L100 6 L118 30 L140 14 L134 50 Z" fill="#FFC72E"/><circle cx="100" cy="38" r="5" fill="#FF5C6C" stroke="none"/><circle cx="80" cy="41" r="4" fill="#4BB8F0" stroke="none"/><circle cx="120" cy="41" r="4" fill="#4BB8F0" stroke="none"/>`,
  pirate: `<path d="M44 50 Q60 4 100 6 Q140 4 156 50 Q128 34 100 36 Q72 34 44 50Z" fill="#2B3350"/><rect x="92" y="20" width="16" height="12" rx="3" fill="#fff" stroke="none"/><path d="M95 20 v-4 a5 5 0 0 1 10 0 v4" stroke="#fff" stroke-width="3" fill="none"/>`,
  phones: `<path d="M46 84 Q44 30 100 30 Q156 30 154 84" fill="none" stroke-width="13"/><path d="M46 84 Q44 30 100 30 Q156 30 154 84" fill="none" stroke="#FF5C6C" stroke-width="6"/><rect x="34" y="70" width="20" height="32" rx="9" fill="#FF5C6C"/><rect x="146" y="70" width="20" height="32" rx="9" fill="#FF5C6C"/>`,
  flower: `<g transform="translate(134 42)"><g fill="#FF8FC2"><circle cx="0" cy="-13" r="9"/><circle cx="12" cy="-4" r="9"/><circle cx="8" cy="10" r="9"/><circle cx="-8" cy="10" r="9"/><circle cx="-12" cy="-4" r="9"/></g><circle r="8" fill="#FFD23F"/></g>`,
  propeller: `<path d="M64 50 Q64 18 100 18 Q136 18 136 50 Q100 58 64 50Z" fill="#4BB8F0"/><path d="M84 52 Q84 22 100 18 Q116 22 116 52Z" fill="#FFD23F"/><path d="M100 18 V4"/><g class="prop"><ellipse cx="82" cy="4" rx="18" ry="6" fill="#FF5C6C"/><ellipse cx="118" cy="4" rx="18" ry="6" fill="#FF5C6C"/></g>`,
};

// opts: {type, mood, stage 0-3, hat, colors, fire}
export function buddySVG({ type = 'robot', mood = 'idle', stage = 0, hat = 'none', colors, fire = false } = {}) {
  const p = PARTS[type], c = colors || BUDDIES[type].colors;
  const cape = stage >= 2 ? `<path class="cape" d="M70 136 Q34 176 44 206 Q100 190 156 206 Q166 176 130 136Z" fill="${stage >= 3 ? '#7B4DE0' : '#E5484D'}"/>` : '';
  const scarf = stage >= 1 ? `<path d="M112 136 L126 164 L112 160 L106 138Z" fill="#FFC72E"/><path d="M68 130 Q100 148 132 130 Q136 140 128 145 Q100 157 72 145 Q64 140 68 130Z" fill="#FFC72E"/>` : '';
  const badge = stage >= 2 ? `<g transform="translate(100 168)"><path d="M-13 -13 Q0 -10 0 -17 Q0 -10 13 -13 V2 Q12 13 0 18 Q-12 13 -13 2Z" fill="#4BB8F0"/>${star(0, 0, 7, '#FFF3B8', 'stroke="none"')}</g>` : '';
  const halo = stage >= 3 ? `<g class="halo" stroke-width="3">${star(40, 22, 10)}${star(160, 22, 10)}${star(24, 130, 8)}${star(176, 120, 8)}</g>` : '';
  const flames = fire ? `<g class="fire" stroke="none"><path d="M36 206 Q2 150 34 106 Q38 128 52 124 Q44 70 88 34 Q88 70 108 76 Q116 46 138 40 Q134 78 160 100 Q166 112 170 98 Q196 156 164 206Z" fill="#FF7A1A"/><path d="M54 206 Q32 166 58 132 Q64 150 76 142 Q76 108 102 88 Q108 122 128 132 Q138 136 142 126 Q166 168 146 206Z" fill="#FFD23F"/></g>` : '';
  return `<svg class="buddy-svg" viewBox="-4 -22 208 238" style="--c1:${c[0]};--c2:${c[1]};--c3:${c[2]}" aria-hidden="true">
  <ellipse class="b-shadow" cx="100" cy="209" rx="50" ry="7" fill="#0B1226" opacity=".22"/>${flames}
  <g class="b-all" ${OUT}>${cape}${G(p.back, 'b-back')}
  ${G(limb('M70 150 L50 172', 13, C1), 'b-arm-l')}${G(p.body + badge, 'b-body')}${G(limb('M130 150 L152 168', 13, C1), 'b-arm-r')}${scarf}
  ${G(p.head + G(face(type, mood), 'face') + G(HATS[hat] || '', 'hat'), 'b-head')}</g>${G(halo, '', OUT)}</svg>`;
}

/* ---------- Monsters ---------- */
const mEye = (x, y, r = 13, look = -3, angry = 1) => `<g class="m-eye"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + look}" cy="${y + 2}" r="${r * 0.45}" fill="${INK}" stroke="none"/></g>` + (angry ? `<path d="M${x - r} ${y - r - (angry > 0 ? 6 : -1)} L${x + r} ${y - r + (angry > 0 ? 1 : -6)}" stroke-width="6"/>` : '');
const teeth = (x1, x2, y, n, h) => { const w = (x2 - x1) / n; let d = `M${x1} ${y}`; for (let i = 0; i < n; i++) d += ` l${w / 2} ${h} l${w / 2} ${-h}`; return `<path d="${d}Z" fill="#fff" stroke-width="3"/>`; };
const brow2 = (x1, x2, y, r) => mEye(x1, y, r, -3, 1) + mEye(x2, y, r, -3, -1);

const onionLayer = (k, color, cls) => G(`<path d="M110 ${24 + (1 - k) * 70} C ${110 - 34 * k} ${66 + (1 - k) * 50} ${110 - 82 * k} ${92 + (1 - k) * 30} ${110 - 76 * k} 142 C ${110 - 66 * k} ${142 + 52 * k} ${110 + 66 * k} ${142 + 52 * k} ${110 + 76 * k} 142 C ${110 + 82 * k} ${92 + (1 - k) * 30} ${110 + 34 * k} ${66 + (1 - k) * 50} 110 ${24 + (1 - k) * 70}Z" fill="${color}"/><path d="M${110 - 40 * k} ${100 + (1 - k) * 28} Q${110 - 54 * k} 140 ${110 - 38 * k} ${142 + 24 * k} M${110 + 40 * k} ${100 + (1 - k) * 28} Q${110 + 54 * k} 140 ${110 + 38 * k} ${142 + 24 * k}" fill="none" stroke-width="3" opacity=".35"/>`, cls);

const MON = {
  mimic: () => G(limb('M52 186 L46 204', 10, '#8A4E20') + limb('M168 186 L174 204', 10, '#8A4E20')) +
    `<rect x="42" y="92" width="136" height="60" rx="8" fill="#3A1636"/><g stroke="none"><circle cx="76" cy="130" r="9" fill="#FFD23F"/><circle cx="146" cy="128" r="9" fill="#FFD23F"/><circle cx="62" cy="136" r="8" fill="#FFC12E"/></g>` +
    G(`<path d="M34 98 Q34 34 110 34 Q186 34 186 98Z" fill="#B9702F"/><path d="M60 46 V97 M160 46 V97" stroke="#FFC72E" stroke-width="12"/>${brow2(88, 134, 70, 15)}${teeth(44, 176, 98, 8, 16)}`, 'm-lid') +
    `<path class="m-tongue" d="M92 136 Q88 196 112 198 Q134 196 126 136Z" fill="#FF7F9C"/><rect x="38" y="136" width="144" height="54" rx="10" fill="#A9602A"/><path d="M62 138 V188 M158 138 V188" stroke="#FFC72E" stroke-width="12"/>${teeth(46, 174, 138, 8, -15)}<rect x="96" y="148" width="28" height="28" rx="7" fill="#FFC72E"/><path d="M110 158 v9" stroke-width="6"/><path d="M97 140 Q96 150 104 156 Q116 158 122 150 L122 140Z" fill="#FF7F9C" stroke="none"/>`,
  onion: () => G(limb('M40 140 Q14 150 18 178', 12, '#9E4FC2'), 'm-arm-l') + G(limb('M180 140 Q206 150 202 178', 12, '#9E4FC2'), 'm-arm-r') + limb('M88 186 V204', 12, '#9E4FC2') + limb('M132 186 V204', 12, '#9E4FC2') +
    onionLayer(0.62, '#FFF3FF', 'lay l1') + onionLayer(0.78, '#EBC6F8', 'lay l2') + onionLayer(0.9, '#D391EC', 'lay l3') + onionLayer(1.04, '#B262D6', 'lay l4') +
    `<path d="M110 34 Q96 14 82 10 M110 34 Q108 10 116 -2 M110 34 Q126 18 140 18" stroke="${INK}" stroke-width="15"/><path d="M110 34 Q96 14 82 10 M110 34 Q108 10 116 -2 M110 34 Q126 18 140 18" stroke="#6CC04A" stroke-width="8"/>` +
    brow2(92, 130, 122, 13) + `<path d="M86 156 Q110 138 134 156 Q110 166 86 156Z" fill="#5A1846"/><path d="M96 152 l5 9 l5 -10 M116 151 l5 9 l4 -8" fill="#fff" stroke-width="2"/><path class="tear" d="M84 136 q-6 9 0 12 q6 -3 0 -12Z" fill="#6FC8FF" stroke="none"/>`,
  scroll: () => limb('M36 194 Q4 160 52 152 Q130 152 112 108', 34, '#F7E6BC') + `<path d="M40 192 Q14 162 54 153 Q126 152 113 112" fill="none" stroke="#C49A55" stroke-width="3" stroke-dasharray="10 7"/><circle cx="38" cy="192" r="15" fill="#E8CE94"/><path d="M38 192 m-6 0 a6 6 0 1 1 6 6" fill="none" stroke-width="3"/>` +
    G(`<path d="M60 42 h104 q12 0 12 14 v46 q0 14 -14 14 h-96 q-16 0 -16 -14 v-46 q0 -14 10 -14Z" fill="#FBEFD0"/><rect x="44" y="30" width="136" height="18" rx="9" fill="#E8CE94"/><rect x="44" y="110" width="136" height="18" rx="9" fill="#E8CE94"/><path d="M150 34 Q176 -6 196 2 Q196 22 160 36Z" fill="#5FB8F0"/><path d="M152 34 L188 8" stroke-width="3"/>${brow2(92, 136, 74, 15)}<path d="M107 74 H121" stroke-width="4"/><path d="M92 100 H136" stroke-width="4"/>${teeth(96, 132, 100, 4, 8)}`, 'm-headbob') + `<path d="M120 152 h52 v34 h-52Z" fill="#fff"/><path d="M128 162 h34 M128 170 h26 M128 178 h30" stroke="#E5484D" stroke-width="3"/>`,
  crab: () => limb('M62 168 L34 196', 9, '#D8443C') + limb('M74 176 L58 204', 9, '#D8443C') + limb('M158 168 L186 196', 9, '#D8443C') + limb('M146 176 L162 204', 9, '#D8443C') +
    G(limb('M58 124 Q22 118 28 84', 11, '#D8443C') + `<path d="M28 88 Q-2 70 14 36 Q22 54 30 56 Q32 38 46 34 Q62 66 28 88Z" fill="#F0584E"/>`, 'm-arm-l') + G(limb('M162 124 Q198 118 192 84', 11, '#D8443C') + `<path d="M192 88 Q222 70 206 36 Q198 54 190 56 Q188 38 174 34 Q158 66 192 88Z" fill="#F0584E"/>`, 'm-arm-r') +
    G(`<path d="M78 96 V68 a32 32 0 0 1 64 0 V96" fill="none" stroke-width="24"/><path d="M78 96 V68 a32 32 0 0 1 64 0 V96" fill="none" stroke="#C3CEDD" stroke-width="15"/>`, 'm-lid') +
    `<rect x="52" y="90" width="116" height="94" rx="24" fill="#FFBE2E"/><path d="M62 108 Q110 96 158 108" stroke="#FFE08A" stroke-width="6" fill="none"/>${brow2(86, 134, 126, 15)}<circle cx="110" cy="150" r="8" fill="${INK}" stroke="none"/><path d="M110 150 L102 172 H118Z" fill="${INK}" stroke="none"/>`,
  beetle: () => ['M52 120 Q22 108 14 124', 'M48 144 Q18 144 10 164', 'M58 168 Q34 180 34 200', 'M168 120 Q198 108 206 124', 'M172 144 Q202 144 210 164', 'M162 168 Q186 180 186 200'].map(d => limb(d, 7, '#2F3A66')).join('') +
    `<ellipse cx="110" cy="142" rx="68" ry="56" fill="#22B08C"/><path d="M110 88 V198" /><path d="M62 112 Q72 98 90 94" stroke="#8CEBD0" stroke-width="6" fill="none"/><g fill="#E9FFF7" stroke="none" font-family="Consolas,monospace" font-weight="700" font-size="44"><text x="66" y="158">{</text><text x="130" y="158">}</text></g>` +
    G(`<path d="M88 46 Q74 14 52 16 M132 46 Q146 14 168 16" fill="none"/><circle cx="52" cy="16" r="7" fill="#FFD23F"/><circle cx="168" cy="16" r="7" fill="#FFD23F"/><ellipse cx="110" cy="74" rx="46" ry="38" fill="#3D4A80"/>${brow2(90, 130, 66, 14)}<path d="M84 98 Q76 116 96 116 M136 98 Q144 116 124 116" stroke-width="9"/><path d="M98 92 Q110 100 122 92" stroke="#fff" fill="none"/>`, 'm-headbob'),
  octopus: () => { const port = (x, y, t, c) => `<g stroke-width="3"><circle cx="${x}" cy="${y}" r="15" fill="${c}"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="${t.length > 2 ? 12 : 15}" font-weight="800" font-family="Grandstander,sans-serif" fill="#fff" stroke="none">${t}</text></g>`; return G(limb('M66 128 Q20 130 26 176', 15, '#E5588C') + port(27, 178, '22', '#1C8A57'), 'm-arm-l') + G(limb('M154 128 Q200 130 194 176', 15, '#E5588C') + port(193, 178, '23', '#D63B4B'), 'm-arm-r') + limb('M84 138 Q62 160 68 190', 15, '#E5588C') + limb('M136 138 Q158 160 152 190', 15, '#E5588C') + port(70, 192, '80', '#E08A00') + port(150, 192, '110', '#7B4DE0') + limb('M100 142 Q96 172 104 188', 14, '#E5588C') + limb('M120 142 Q126 172 117 188', 14, '#E5588C') + `<path d="M48 96 Q48 24 110 24 Q172 24 172 96 Q172 148 110 148 Q48 148 48 96Z" fill="#F277A4"/><g fill="#FBB2CB" stroke="none"><circle cx="74" cy="56" r="9"/><circle cx="92" cy="42" r="6"/><circle cx="146" cy="60" r="7"/></g>${brow2(88, 134, 88, 17)}<path d="M90 122 Q110 136 132 120" fill="none" stroke-width="5"/><path d="M102 127 l4 9 l5 -8" fill="#fff" stroke-width="3"/>`; },
  golem: () => G(`<rect x="6" y="98" width="40" height="74" rx="12" fill="#8C9AB5"/><path d="M8 134 H44"/>`, 'm-arm-l') + G(`<rect x="174" y="98" width="40" height="74" rx="12" fill="#8C9AB5"/><path d="M176 134 H212"/>`, 'm-arm-r') + `<rect x="62" y="178" width="36" height="28" rx="7" fill="#74829E"/><rect x="122" y="178" width="36" height="28" rx="7" fill="#74829E"/><rect x="48" y="84" width="124" height="34" rx="6" fill="#4CB97A"/><rect x="48" y="118" width="124" height="34" fill="#F2B233"/><rect x="48" y="152" width="124" height="34" rx="6" fill="#E5584E"/><path d="M88 84 V118 M134 84 V118 M70 118 V152 M112 118 V152 M152 118 V152 M88 152 V186 M134 152 V186" stroke-width="3"/><g fill="#fff" stroke="none" font-family="Grandstander,sans-serif" font-weight="800" font-size="17" text-anchor="middle"><text x="111" y="107">LAN</text><text x="91" y="141" fill="${INK}">D</text><text x="132" y="141" fill="${INK}">MZ</text><text x="111" y="175">NET</text></g>` + G(`<rect x="66" y="20" width="88" height="62" rx="12" fill="#A5B2CB"/><path d="M66 40 H154 M96 20 V40 M130 20 V40" stroke-width="3"/><rect x="78" y="48" width="64" height="18" rx="9" fill="${INK}"/><g class="m-eye" stroke="none" fill="#7CF5D4"><circle cx="94" cy="57" r="6"/><circle cx="126" cy="57" r="6"/></g><path d="M146 16 q16 -10 12 6 q-4 10 -14 6" fill="#6CC04A" stroke-width="3"/>`, 'm-headbob'),
  bat: () => `<g class="m-wifi" fill="none" stroke="#FF5C6C" stroke-width="7"><path d="M92 26 Q110 10 128 26"/><path d="M80 12 Q110 -14 140 12"/></g>` + G(`<path d="M80 112 Q40 50 2 72 Q18 92 10 118 Q30 110 38 132 Q54 120 64 146Z" fill="#4B3FA8"/><path d="M72 112 Q42 84 14 78 M66 128 Q44 112 24 112" stroke-width="3" fill="none"/>`, 'wing-l') + G(`<path d="M140 112 Q180 50 218 72 Q202 92 210 118 Q190 110 182 132 Q166 120 156 146Z" fill="#4B3FA8"/><path d="M148 112 Q178 84 206 78 M154 128 Q176 112 196 112" stroke-width="3" fill="none"/>`, 'wing-r') + `<path d="M74 84 L66 34 L100 66Z M146 84 L154 34 L120 66Z" fill="#6A5BD8"/><path d="M78 70 L76 52 L90 66Z M142 70 L144 52 L130 66Z" fill="#FF8FA3" stroke="none"/><path d="M96 170 l-6 22 M124 170 l6 22" stroke-width="7"/><ellipse cx="110" cy="122" rx="50" ry="54" fill="#6A5BD8"/><ellipse cx="110" cy="144" rx="28" ry="26" fill="#9A8DF2" stroke="none"/>${brow2(90, 130, 104, 15)}<path d="M92 134 Q110 148 128 134 Z" fill="#3A1636"/><path d="M97 136 l4 11 l5 -8 M123 136 l-4 11 l-5 -8" fill="#fff" stroke-width="2.5"/>`,
  hydra: () => { const head = (x, y, t, c, dash) => `<g ${dash ? 'opacity=".96"' : ''}><path d="M${x - 14} ${y - 22} l-4 -16 l14 8 M${x + 14} ${y - 22} l4 -16 l-14 8" fill="#FFE27A"/><ellipse cx="${x}" cy="${y}" rx="29" ry="25" fill="${c}" ${dash ? 'stroke-dasharray="8 6"' : ''}/><g class="m-eye"><circle cx="${x - 10}" cy="${y - 4}" r="8" fill="#fff"/><circle cx="${x + 10}" cy="${y - 4}" r="8" fill="#fff"/><circle cx="${x - 12}" cy="${y - 3}" r="3.5" fill="${INK}" stroke="none"/><circle cx="${x + 8}" cy="${y - 3}" r="3.5" fill="${INK}" stroke="none"/></g><path d="M${x - 14} ${y + 10} q14 9 28 0" fill="none"/><path d="M${x - 8} ${y + 13} l3 7 l4 -6" fill="#fff" stroke-width="2.5"/></g>`; const c = '#2FB0A0'; return G(limb('M84 150 Q34 130 40 76', 18, c) + head(40, 66, 'N', c), 'm-arm-l') + G(limb('M136 150 Q186 130 180 76', 18, '#9ADFD5') + head(180, 66, '+1', '#9ADFD5', 1) + `<g transform="translate(196 28)" stroke-width="3"><circle r="16" fill="#FFC72E"/><text y="6" text-anchor="middle" font-size="17" font-weight="800" font-family="Grandstander,sans-serif" fill="${INK}" stroke="none">+1</text></g>`, 'm-arm-r') + limb('M150 184 Q190 206 208 178', 12, c) + G(limb('M110 150 V70', 20, c) + head(110, 48, 'N', c), 'm-headbob') + `<ellipse cx="82" cy="200" rx="17" ry="9" fill="#1F8578"/><ellipse cx="138" cy="200" rx="17" ry="9" fill="#1F8578"/><ellipse cx="110" cy="162" rx="50" ry="38" fill="${c}"/><ellipse cx="110" cy="170" rx="30" ry="25" fill="#D6F7EF" stroke="none"/><path d="M86 162 H134 M84 173 H136 M90 184 H130" stroke="#1F8578" stroke-width="3" opacity=".6"/>`; },
  toaster: () => `<path d="M176 150 Q212 150 204 186 Q200 206 214 204" fill="none" stroke-width="6"/>` + G(`<path d="M70 92 V48 Q62 30 80 26 H100 Q118 30 110 48 V92Z" fill="#E9B872"/><path d="M78 84 V50 Q74 38 84 35 H96 Q106 38 102 50 V84Z" fill="#FFE2AE" stroke="none"/><path d="M83 52 l7 5 M98 52 l-7 5 M85 68 q5 -5 11 0" stroke-width="3" fill="none"/>`, 'm-toast') + G(`<path d="M118 92 V58 Q110 42 128 38 H146 Q164 42 156 58 V92Z" fill="#C58B45"/><path d="M130 62 l7 5 M146 62 l-7 5 M132 78 q6 -5 12 0" stroke-width="3" fill="none"/>`, 'm-toast t2') + `<rect x="60" y="186" width="24" height="18" rx="5" fill="#5A6784"/><rect x="138" y="186" width="24" height="18" rx="5" fill="#5A6784"/><rect x="38" y="84" width="144" height="106" rx="30" fill="#C6D2E4"/><path d="M56 104 Q60 96 72 95" stroke="#fff" stroke-width="7" fill="none"/><rect x="62" y="88" width="98" height="9" rx="4" fill="${INK}" stroke="none"/><g class="m-eye"><circle cx="84" cy="128" r="16" fill="#FF5C6C"/><circle cx="136" cy="128" r="16" fill="#FF5C6C"/><circle cx="81" cy="130" r="6" fill="#fff" stroke="none"/><circle cx="133" cy="130" r="6" fill="#fff" stroke="none"/></g><path d="M66 108 L100 118 M154 108 L120 118" stroke-width="7"/><path d="M80 160 H140 V172 H80Z" fill="${INK}"/><path d="M90 160 V172 M100 160 V172 M110 160 V172 M120 160 V172 M130 160 V172" stroke="#FF9E3D" stroke-width="4"/><rect x="180" y="112" width="14" height="24" rx="5" fill="#5A6784"/>`,
  actor: () => `<path class="cape" d="M40 206 Q22 120 64 78 H156 Q198 120 180 206 Q160 190 144 206 Q126 190 110 206 Q94 190 76 206 Q60 190 40 206Z" fill="#37235E"/>` + G(`<path d="M66 40 Q40 22 44 -4 Q66 8 84 26Z M154 40 Q180 22 176 -4 Q154 8 136 26Z" fill="#E5484D"/><path d="M52 104 Q44 22 110 16 Q176 22 168 104 Q140 124 110 124 Q80 124 52 104Z" fill="#553A8E"/><ellipse cx="110" cy="78" rx="42" ry="38" fill="#160C2B"/><g class="m-eye" stroke="none" fill="#FF4D5E"><path d="M78 68 L102 78 Q90 92 80 84Z"/><path d="M142 68 L118 78 Q130 92 140 84Z"/></g><path d="M86 98 Q110 114 134 98" fill="none" stroke="#FF4D5E" stroke-width="4"/><path d="M92 101 l4 7 l5 -4 l5 7 l5 -6 l5 6 l5 -7 l5 4 l3 -7" fill="none" stroke="#fff" stroke-width="3"/><path d="M76 22 L72 -8 L92 6 L110 -16 L128 6 L148 -8 L144 22 Q110 10 76 22Z" fill="#FFC72E"/>`, 'm-headbob') + G(limb('M58 136 Q40 160 74 164', 13, '#553A8E'), 'm-arm-l') + G(limb('M162 136 Q180 160 146 164', 13, '#553A8E'), 'm-arm-r') + `<path d="M66 176 L74 138 H146 L154 176Z" fill="#2B3350"/><path d="M100 158 a10 10 0 1 1 20 0 M110 150 v14" stroke="#7CF5D4" stroke-width="4" fill="none"/><rect x="56" y="174" width="108" height="11" rx="5" fill="#8C9AB5"/>`,
};
export const monsterSVG = art => `<svg class="monster-svg m-${art}" viewBox="-6 -22 232 236" aria-hidden="true"><ellipse cx="110" cy="206" rx="66" ry="8" fill="#0B1226" opacity=".2"/><g class="m-all" ${OUT}>${(MON[art] || MON.mimic)()}</g></svg>`;

/* ---------- Zoo creatures ---------- */
const SH = {
  blob: 'M18 62 Q14 24 50 22 Q86 24 82 62 Q82 86 50 86 Q18 86 18 62Z',
  drop: 'M50 14 Q84 50 80 66 Q76 88 50 88 Q24 88 20 66 Q16 50 50 14Z',
  cube: 'M30 26 H70 Q82 26 82 38 V74 Q82 86 70 86 H30 Q18 86 18 74 V38 Q18 26 30 26Z',
  star: 'M50 16 Q58 34 62 34 Q84 30 86 38 Q78 54 76 58 Q84 78 76 84 Q60 80 50 86 Q40 80 24 84 Q16 78 24 58 Q22 54 14 38 Q16 30 38 34 Q42 34 50 16Z',
  ghost: 'M20 86 V50 Q20 20 50 20 Q80 20 80 50 V86 Q72 78 65 86 Q57 78 50 86 Q43 78 35 86 Q28 78 20 86Z',
  egg: 'M50 18 Q78 24 80 58 Q80 88 50 88 Q20 88 20 58 Q22 24 50 18Z',
  cloud: 'M28 82 Q8 80 14 60 Q14 46 28 46 Q32 24 52 26 Q70 24 74 44 Q90 46 87 64 Q88 82 70 82Z',
  bell: 'M50 18 Q74 20 76 50 Q78 72 88 82 Q50 92 12 82 Q22 72 24 50 Q26 20 50 18Z',
};
const FT = {
  ears: c => `<circle cx="28" cy="27" r="11" fill="${c}"/><circle cx="72" cy="27" r="11" fill="${c}"/>`,
  horns: () => `<path d="M30 32 Q20 20 24 8 Q36 14 42 26Z M70 32 Q80 20 76 8 Q64 14 58 26Z" fill="#FFF3D0"/>`,
  antenna: c => `<path d="M40 26 Q36 12 28 8 M60 26 Q64 12 72 8" fill="none"/><circle cx="27" cy="8" r="5" fill="${c}"/><circle cx="73" cy="8" r="5" fill="${c}"/>`,
  leaf: () => `<path d="M50 24 Q48 14 52 6" fill="none"/><path d="M52 8 Q68 -4 74 8 Q64 18 52 8Z" fill="#6CC04A"/>`,
  tuft: c => `<path d="M40 26 Q36 10 46 14 Q50 2 56 13 Q66 10 61 26Z" fill="${c}"/>`,
  fins: c => `<path d="M22 52 Q4 44 6 62 Q12 72 22 66Z M78 52 Q96 44 94 62 Q88 72 78 66Z" fill="${c}"/>`,
  bow: () => `<path d="M50 20 L34 10 V28Z M50 20 L66 10 V28Z" fill="#FF5C8A"/><circle cx="50" cy="20" r="5" fill="#FFD23F"/>`,
  spikes: c => `<path d="M24 34 L20 18 L36 24 L42 8 L52 20 L64 8 L68 24 L82 20 L76 36Z" fill="${c}"/>`,
};
export function creatureSVG(c, mood = 'idle') {
  const eyes = mood === 'happy' ? `<path d="M34 46 q5 -7 10 0 M56 46 q5 -7 10 0" fill="none"/>` : `<g class="eye" stroke="none"><ellipse cx="39" cy="44" rx="4.6" ry="6" fill="${INK}"/><ellipse cx="61" cy="44" rx="4.6" ry="6" fill="${INK}"/><circle cx="40.6" cy="41.6" r="1.8" fill="#fff"/><circle cx="62.6" cy="41.6" r="1.8" fill="#fff"/></g>`;
  return `<svg class="creature-svg" viewBox="-2 -6 104 104" aria-hidden="true"><ellipse cx="50" cy="92" rx="26" ry="4" fill="#0B1226" opacity=".2"/><g class="c-all" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">${(FT[c.feature] || FT.ears)(c.color)}<ellipse cx="38" cy="88" rx="8" ry="4.5" fill="${c.color}"/><ellipse cx="62" cy="88" rx="8" ry="4.5" fill="${c.color}"/><path d="${SH[c.shape] || SH.blob}" fill="${c.color}"/>${eyes}<path d="M45 52 q5 5 10 0" fill="none" stroke-width="2.6"/>${c.icon ? `<circle cx="50" cy="69" r="13.5" fill="#fff" opacity=".92" stroke="none"/><text x="50" y="75" text-anchor="middle" font-size="17" stroke="none">${c.icon}</text>` : ''}</g></svg>`;
}
export const eggSVG = (color, cracked) => `<svg class="creature-svg egg" viewBox="-2 -6 104 104" aria-hidden="true"><ellipse cx="50" cy="90" rx="26" ry="4" fill="#0B1226" opacity=".2"/><g class="c-all" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"><path d="M50 14 Q78 24 79 58 Q79 88 50 88 Q21 88 21 58 Q22 24 50 14Z" fill="#FFF6E3"/><g fill="${color}" stroke="none" opacity=".75"><circle cx="38" cy="38" r="6"/><circle cx="62" cy="50" r="8"/><circle cx="40" cy="68" r="7"/><circle cx="63" cy="74" r="4"/></g>${cracked ? `<path d="M22 54 L34 46 L42 58 L52 44 L62 58 L70 48 L78 54" fill="none"/>` : ''}</g></svg>`;
const NEUTRAL = ['#FFB627', '#5BC8D8', '#FF8FA3', '#9CCB3B', '#A98BF0', '#F28C38'];
const SHK = Object.keys(SH), FTK = Object.keys(FT);
export const neutralCreature = i => creatureSVG({ shape: SHK[(i * 3 + 1) % 8], color: NEUTRAL[i % 6], feature: FTK[(i * 5 + 2) % 8] });

export const trophySVG = (icon, won, color = '#FFC72E') => `<svg class="trophy-svg" viewBox="0 0 120 130" aria-hidden="true"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M28 28 Q4 26 10 48 Q16 66 38 64 M92 28 Q116 26 110 48 Q104 66 82 64" fill="none" stroke-width="7"/><path d="M26 16 H94 Q96 74 66 84 V100 H54 V84 Q24 74 26 16Z" fill="${won ? color : '#8E99B3'}"/><rect x="34" y="100" width="52" height="18" rx="5" fill="${won ? '#A9602A' : '#6B7793'}"/></g><text x="60" y="60" text-anchor="middle" font-size="32">${won ? icon : '🔒'}</text></svg>`;

/* ---------- Map scenery ---------- */
export const SCENE = {
  tree: `<svg viewBox="0 0 60 80"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><rect x="25" y="50" width="10" height="26" rx="4" fill="#A9602A"/><circle cx="30" cy="32" r="24" fill="#3FA65A"/><circle cx="20" cy="26" r="6" fill="#7CD08A" stroke="none"/></g></svg>`,
  server: `<svg viewBox="0 0 60 80"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><rect x="10" y="10" width="40" height="64" rx="6" fill="#5A6E96"/><rect x="16" y="18" width="28" height="11" rx="3" fill="#2B3350"/><rect x="16" y="34" width="28" height="11" rx="3" fill="#2B3350"/><rect x="16" y="50" width="28" height="11" rx="3" fill="#2B3350"/><g stroke="none"><circle class="blink-light" cx="22" cy="23.5" r="2.5" fill="#7CF5A4"/><circle cx="22" cy="39.5" r="2.5" fill="#FFD23F"/><circle class="blink-light" cx="22" cy="55.5" r="2.5" fill="#FF5C6C"/></g></g></svg>`,
  dish: `<svg viewBox="0 0 70 80"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M34 46 L22 76 M34 46 L46 76 M27 64 H41" fill="none"/><path d="M12 18 Q16 54 56 46 Z" fill="#E7EDF7"/><path d="M34 33 L50 16"/><circle class="blink-light" cx="51" cy="15" r="5" fill="#FF5C6C"/></g></svg>`,
  bush: `<svg viewBox="0 0 70 50"><g stroke="${INK}" stroke-width="3"><path d="M8 44 Q0 26 18 24 Q22 6 38 12 Q54 8 54 26 Q70 28 62 44Z" fill="#56B56A"/><g stroke="none" fill="#FF8FC2"><circle cx="24" cy="32" r="3.5"/><circle cx="42" cy="24" r="3.5"/><circle cx="50" cy="36" r="3.5"/></g></g></svg>`,
  cloud: `<svg viewBox="0 0 120 50"><path d="M22 44 Q2 42 8 28 Q14 18 28 22 Q36 2 58 10 Q78 2 86 20 Q110 16 112 32 Q112 44 96 44Z" fill="#fff"/></svg>`,
  lock: `<svg viewBox="0 0 60 70"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round"><path d="M16 34 V22 a14 14 0 0 1 28 0 V34" fill="none" stroke-width="9"/><path d="M16 34 V22 a14 14 0 0 1 28 0 V34" fill="none" stroke="#DDE5F0" stroke-width="4"/><rect x="8" y="32" width="44" height="34" rx="9" fill="#FFC72E"/><path d="M30 44 v10" stroke-width="6" stroke-linecap="round"/></g></svg>`,
};
