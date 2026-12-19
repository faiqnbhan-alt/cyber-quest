// Small icons for the Defense Labs, drawn as inline SVG (64 x 64). No image files.
const INK = '#22304A';
const r = (x, y, w, h, f, q = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}"/>`;
const c = (x, y, q, f) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"/>`;
const p = (d, f = 'none') => `<path d="${d}" fill="${f}"/>`;
const dot = (x, y, f = INK) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${f}" stroke="none"/>`;
const rack = f => r(14, 6, 36, 52, f) + p('M14 23H50M14 40H50') + dot(22, 15, '#2FC79E') + dot(22, 32, '#2FC79E') + dot(22, 49, '#FFB627') + p('M30 15H43M30 32H43M30 49H43');
const monitor = (f, s) => r(6, 10, 52, 34, f) + p('M24 54H40M32 44V54') + s;
const paper = (f, s = '') => p('M14 6H40L50 17V58H14Z', f) + p('M40 6V17H50') + s;
const person = (f, hair = '#6B4A35') => p('M12 58Q12 38 32 38Q52 38 52 58Z', f) + c(32, 23, 13, '#FFD9B0') + p('M19 22Q20 8 32 8Q44 8 45 22Q38 15 32 16Q26 15 19 22Z', hair) + dot(27, 24) + dot(37, 24);
const fence = h => [14, 26, 38, 50].map(x => p(`M${x - 5} 58V${58 - h}L${x} ${52 - h}L${x + 5} ${58 - h}V58Z`, '#E7B777')).join('') + p(`M6 ${58 - h * 0.35}H58M6 ${58 - h * 0.75}H58`);
const lockBody = s => p('M20 28V20Q20 8 32 8Q44 8 44 20V28') + r(12, 27, 40, 31, '#FFC83D', 7) + s;

const ICONS = {
  net: () => p('M17 48Q5 48 6 37Q7 28 17 28Q19 13 33 13Q46 13 48 26Q59 27 59 38Q59 48 48 48Z', '#BFE6FF') + p('M22 38H42M36 32L42 38L36 44M28 32L22 38L28 44'),
  server: () => rack('#B9C8E6'), hr: () => rack('#F6B7CB') + c(47, 46, 11, '#FFD9B0') + p('M38 45Q38 35 47 35Q56 35 56 45Q50 41 47 41Q43 41 38 45Z', '#6B4A35') + dot(44, 48) + dot(50, 48),
  web: () => rack('#B9C8E6') + c(46, 45, 12, '#7CCBF2') + p('M34 45H58M46 33Q39 45 46 57Q53 45 46 33'),
  mail: () => rack('#B9C8E6') + r(32, 35, 27, 20, '#FFF6DC', 3) + p('M32 38L45.5 47L59 38'),
  db: () => p('M12 15V49Q12 57 32 57Q52 57 52 49V15Z', '#9BDDB8') + `<ellipse cx="32" cy="15" rx="20" ry="8" fill="#C9F2DA"/>` + p('M12 27Q12 35 32 35Q52 35 52 27M12 38Q12 46 32 46Q52 46 52 38'),
  pc: () => monitor('#CFE7FF', p('M14 20H34M14 28H44M14 36H28')), laptop: () => r(12, 12, 40, 28, '#CFE7FF') + p('M4 48H60L55 40H9Z', '#B9C8E6') + p('M20 22H36M20 30H44'),
  term: () => monitor('#31426B', `<path d="M15 20L23 27L15 34M28 35H42" fill="none" stroke="#8CF0C8"/>`),
  phone: () => r(18, 5, 28, 54, '#B8F0D8', 7) + p('M18 14H46M18 48H46') + dot(32, 53.5) + p('M26 28H38M26 35H34'),
  camera: () => r(8, 20, 36, 24, '#E4ECF8', 8) + c(26, 32, 8, '#7CCBF2') + p('M44 28L57 22V42L44 36Z', '#B9C8E6') + p('M26 44V56M16 56H36') + dot(38, 25, '#E5484D'),
  router: () => p('M6 36Q6 28 14 28H50Q58 28 58 36V44Q58 52 50 52H14Q6 52 6 44Z', '#A9D4F5') + p('M18 28L13 10M46 28L51 10') + dot(16, 40, '#2FC79E') + dot(24, 40, '#FFB627') + p('M34 40H50'),
  router2: () => p('M6 36Q6 28 14 28H50Q58 28 58 36V44Q58 52 50 52H14Q6 52 6 44Z', '#FFCF86') + p('M18 28L13 10M46 28L51 10') + p('M32 22V8M26 14L32 8L38 14') + dot(16, 40, '#2FC79E') + p('M26 40H50'),
  switch: () => r(4, 22, 56, 24, '#A9D4F5', 5) + r(11, 30, 8, 8, '#22304A', 1) + r(23, 30, 8, 8, '#22304A', 1) + r(35, 30, 8, 8, '#22304A', 1) + dot(51, 30, '#2FC79E') + dot(51, 38, '#FFB627'),
  firewall: () => r(8, 14, 48, 44, '#F2896B', 3) + p('M8 29H56M8 43H56M24 14V29M42 14V29M16 29V43M34 29V43M50 29V43M24 43V58M42 43V58') + p('M32 2Q42 12 36 18Q32 22 27 17Q22 11 32 2Z', '#FFC83D'),
  ap: () => r(10, 40, 44, 16, '#E4ECF8', 6) + dot(20, 48, '#2FC79E') + p('M32 40V32M22 26Q32 16 42 26M14 18Q32 2 50 18') + p('M28 48H46'),
  dns: () => p('M8 12Q20 6 32 13Q44 6 56 12V54Q44 48 32 55Q20 48 8 54Z', '#FFF6DC') + p('M32 13V55M14 22H26M14 31H26M14 40H26M38 22H50M38 31H50M38 40H50'),
  cable: () => p('M8 50Q8 20 28 32Q48 46 50 20') + r(43, 6, 14, 16, '#7CCBF2', 3) + r(2, 46, 13, 13, '#7CCBF2', 3) + p('M47 6V2M53 6V2'),
  stp: () => c(32, 12, 8, '#9BDDB8') + c(13, 48, 8, '#9BDDB8') + c(51, 48, 8, '#9BDDB8') + p('M27 18L17 41M37 18L47 41') + `<path d="M21 48H43" stroke-dasharray="4 6"/><path d="M27 43L37 53M37 43L27 53" stroke="#E5484D"/>`,
  bolt: () => p('M36 4L12 36H29L25 60L52 26H34Z', '#FFC83D'), moon: () => c(32, 32, 27, '#31426B') + p('M40 14A20 20 0 1 0 50 40A16 16 0 0 1 40 14Z', '#FFE893'),
  wave: () => r(6, 12, 52, 40, '#CFE7FF', 7) + p('M13 32Q19 14 25 32T37 32T49 32'), ups: () => r(10, 14, 44, 44, '#B8F0D8', 6) + r(24, 6, 16, 8, '#B9C8E6', 2) + p('M34 22L24 38H32L29 50L41 33H33Z', '#FFC83D'),
  battery: () => r(8, 18, 44, 30, '#9BDDB8', 5) + r(52, 27, 6, 12, '#B9C8E6', 2) + p('M18 33H28M23 28V38M36 33H44'), tower: () => p('M22 58L29 10H35L42 58M14 20H50M18 32H46M26 32L39 46M38 32L25 46') + dot(14, 24) + dot(50, 24),
  clock: () => c(32, 32, 25, '#FFF6DC') + p('M32 16V33L43 40'), calendar: () => r(8, 12, 48, 44, '#FFF6DC', 6) + p('M8 24H56', '#F2896B') + p('M20 6V17M44 6V17M19 34H25M30 34H36M41 34H47M19 45H25M30 45H36'),
  cake: () => p('M8 56V40Q8 34 16 34H48Q56 34 56 40V56Z', '#F6B7CB') + p('M8 45Q14 51 20 45T32 45T44 45T56 45M32 34V20') + p('M32 6Q38 13 32 18Q26 13 32 6Z', '#FFC83D'),
  user: () => person('#6FC3A8'), badge: () => r(12, 12, 40, 46, '#FFF6DC', 6) + r(25, 6, 14, 10, '#7CCBF2', 3) + c(32, 30, 8, '#FFD9B0') + p('M20 50Q22 40 32 40Q42 40 44 50'),
  thief: () => person('#44506E', '#31426B') + r(18, 19, 28, 10, '#31426B', 4) + dot(27, 24, '#fff') + dot(37, 24, '#fff'),
  bug: () => `<path d="M14 20L22 26M50 20L42 26M8 36H20M56 36H44M14 54L22 46M50 54L42 46"/>` + `<ellipse cx="32" cy="37" rx="15" ry="19" fill="#F26D7A"/>` + p('M32 18V56') + p('M22 19Q24 8 32 8Q40 8 42 19Z', '#44506E') + dot(25, 34) + dot(39, 34) + dot(25, 45) + dot(39, 45),
  worm: () => `<path d="M8 50Q16 26 26 42T46 26" stroke="${INK}" stroke-width="19"/><path d="M8 50Q16 26 26 42T46 26" stroke="#B48BF0" stroke-width="13"/>` + c(47, 22, 12, '#B48BF0') + dot(44, 20) + dot(52, 20) + p('M43 27Q48 31 52 27'),
  letter: () => r(6, 14, 52, 36, '#FFF6DC', 5) + p('M6 19L32 36L58 19'), lens: () => p('M42 42L57 57') + c(27, 27, 19, '#CFE7FF') + p('M17 25Q19 17 27 16'),
  eye: () => p('M4 32Q18 12 32 12Q46 12 60 32Q46 52 32 52Q18 52 4 32Z', '#fff') + c(32, 32, 11, '#4BB8F0') + c(32, 32, 4.5, INK), heart: () => p('M32 56Q4 36 8 20Q13 6 26 12Q30 14 32 19Q34 14 38 12Q51 6 56 20Q60 36 32 56Z', '#F26D7A') + p('M17 24Q18 18 24 18'),
  shield: () => p('M32 5L55 13V31Q55 49 32 60Q9 49 9 31V13Z', '#7CCBF2') + p('M21 32L29 41L44 23'), hands: () => c(20, 32, 14, '#FFCF86') + c(44, 32, 14, '#9BDDB8') + p('M14 32L19 37L27 27M38 32L43 37L51 27'),
  key: () => c(20, 24, 13, '#FFC83D') + c(17, 21, 3.5, '#fff') + p('M29 33L54 58M43 47L50 40M50 54L57 47'), pin: () => r(12, 6, 40, 52, '#E4ECF8', 6) + [20, 32, 44].map(x => [20, 32, 44].map(y => dot(x, y)).join('')).join(''),
  door: () => p('M10 58H54') + r(16, 6, 32, 52, '#E7B777', 3) + r(22, 13, 20, 14, '#FFDFA8', 2) + dot(42, 36),
  tri: () => lockBody(p('M32 34L42 51H22Z', '#E5484D')), cir: () => lockBody(c(32, 43, 9, '#4BB8F0')), sqr: () => lockBody(r(23, 34, 18, 18, '#6CC04A', 2)),
  file: () => paper('#FFF6DC', p('M21 28H43M21 37H43M21 46H35')), honeyfile: () => paper('#FFE38F', p('M24 27H40L46 37L40 47H24L18 37Z', '#FFB627')),
  honeypot: () => p('M12 22H52Q58 40 48 56H16Q6 40 12 22Z', '#FFC83D') + r(9, 12, 46, 11, '#E7B777', 5) + p('M18 23V32Q18 37 22 37Q26 37 26 32V29Q26 26 30 26Q34 26 34 30V40Q34 45 38 45Q42 45 42 40V23', '#FF9F1C') + dot(22, 46) + dot(46, 50),
  disk: () => r(8, 10, 48, 44, '#B9C8E6', 6) + c(29, 32, 14, '#E4ECF8') + c(29, 32, 4, INK) + p('M48 18V34L38 42'), tag: () => p('M6 8H30L58 36L36 58L6 30Z', '#FFCF86') + c(17, 19, 4, '#fff'),
  bin: () => p('M14 20H50L46 58H18Z', '#9BDDB8') + r(9, 11, 46, 9, '#6CC04A', 3) + p('M26 11V5H38V11M26 28V50M38 28V50'), cart: () => p('M4 10H13L21 42H49L56 18H15', '#FFCF86') + c(26, 52, 5, '#E4ECF8') + c(45, 52, 5, '#E4ECF8'),
  barcode: () => r(6, 12, 52, 40, '#fff', 4) + `<path d="M15 20V44M22 20V44M34 20V44M49 20V44" stroke-width="4"/><path d="M28 20V44M41 20V44" stroke-width="2"/>`, chart: () => r(6, 8, 52, 44, '#fff', 5) + p('M14 40L25 28L35 35L50 17') + dot(50, 17, '#2FC79E'),
  wrench: () => p('M50 8Q40 4 33 12Q27 19 31 28L8 50Q6 56 11 58Q15 59 18 56L40 35Q49 38 55 31Q61 24 57 15L47 24L40 19Z', '#B9C8E6'), finger: () => r(8, 6, 48, 52, '#31426B', 8) + `<path d="M20 46V34Q20 20 32 20Q44 20 44 34V44M27 48V35Q27 27 32 27Q37 27 37 35V48M32 36V49" stroke="#8CF0C8"/>`,
  fence1: () => fence(18), fence2: () => fence(30), fence3: () => fence(44), barbed: () => p('M4 40Q12 14 20 40T36 40T52 40T62 30M4 50H60') + p('M10 22L18 30M18 22L10 30M28 22L36 30M36 22L28 30M46 22L54 30M54 22L46 30'),
  bollard: () => [16, 46].map(x => r(x - 8, 16, 16, 42, '#FFC83D', 7) + p(`M${x - 8} 30H${x + 8}M${x - 8} 40H${x + 8}`)).join('') + p('M2 58H62'), car: () => p('M4 44V34Q4 30 10 29L18 16H42L52 29Q60 30 60 36V44Z', '#F26D7A') + p('M18 29L23 20H30V29ZM35 29V20H40L46 29Z', '#CFE7FF') + c(17, 46, 7, '#44506E') + c(47, 46, 7, '#44506E'),
};
export const ICON_NAMES = [...Object.keys(ICONS), 'foe'];
export const labIcon = name => `<svg class="lab-ic i-${name}" viewBox="0 0 64 64" aria-hidden="true"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none">${(ICONS[name] || ICONS.file)()}</g></svg>`;
