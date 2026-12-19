// Start-up, HUD, navigation, and screen changes.
import { S, D, T, tr, $, $$, el, esc, loadData, save, resetAll, on, go, RANKS, rankOf, hearts, nextHeartMin, MAX_HEARTS, liveStreak, lv, unlocked, megaOpen, bossOpen, revengeList, DEMO } from './core.js';
import { BUDDIES, buddySVG, monsterSVG, creatureSVG } from './art.js';
import { Buddy, startIdle } from './buddy.js';
import { renderMap, stars } from './map.js';
import { sfx, toast, dropToasts, modal, closeModal, confetti } from './fx.js';
import { battle, megaBattle, revengeBattle } from './battle.js';
import { memoryZoo, matchGame, lesson } from './modes.js';
import { labMode } from './labs.js';
import { checkMode } from './check.js';
import { zooPage, shopPage, trophyPage, mistakesPage, checkTrophies } from './pages.js';

const app = $('#app');
let corner, screen = 'map';

/* Look and feel */
const darkQ = matchMedia('(prefers-color-scheme: dark)'), calmQ = matchMedia('(prefers-reduced-motion: reduce)');
function applyLook() {
  const dark = S.theme === 'auto' ? darkQ.matches : S.theme === 'dark', r = document.documentElement;
  r.dataset.theme = dark ? 'dark' : 'light'; r.lang = S.lang; r.classList.toggle('rm', S.calm || calmQ.matches);
  $('meta[name=theme-color]').content = dark ? '#10183A' : '#8ED8F0';
}
darkQ.addEventListener('change', applyLook); calmQ.addEventListener('change', applyLook);

/* HUD */
let old = {};
function hud() {
  const r = rankOf(S.xp), nx = RANKS[r + 1], a = RANKS[r].xp, pct = nx ? ((S.xp - a) / (nx.xp - a)) * 100 : 100, h = hearts(), st = liveStreak();
  $('#hud').innerHTML = `<div class="rank"><b>${tr(RANKS[r])} <span>${S.xp}<u>${nx ? ' / ' + nx.xp : ''}</u> XP</span></b><div class="bar" role="img" aria-label="XP"><i style="width:${pct}%"></i></div></div>
    <button class="chip" data-k="streak" aria-label="${T('Daily streak', 'Streak harian')}: ${st}">${st >= 3 ? '🔥' : '🗓️'}${st}</button>
    <button class="chip" data-k="coins" aria-label="${T('Coins', 'Syiling')}: ${S.coins}"><i class="coin-i"></i>${S.coins}</button>
    <button class="chip" data-k="hearts" aria-label="${T('Hearts', 'Hati')}: ${h}">❤️${h}</button>
    <button class="icon" data-k="mute" aria-label="${S.mute ? T('Turn sound on', 'Hidupkan bunyi') : T('Mute', 'Senyapkan')}">${S.mute ? '🔇' : '🔊'}</button>
    <button class="icon" data-k="set" aria-label="${T('Settings', 'Tetapan')}">⚙️</button>`;
  const now = { coins: S.coins, hearts: h, streak: st };
  for (const k in now) if (k in old && old[k] !== now[k]) $(`[data-k=${k}]`).classList.add('bump');
  old = now;
}
$('#hud').addEventListener('click', e => {
  const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return;
  if (k === 'mute') { S.mute = !S.mute; save(); hud(); sfx('good'); }
  if (k === 'set') settings();
  if (k === 'coins') toast(T('Catch falling coins and spend them in the shop.', 'Kutip syiling yang jatuh dan belanja di kedai.'), '🪙');
  if (k === 'streak') toast(T(`Your streak is ${liveStreak()}. Answer one question correctly each day. At 3 days your buddy is on fire!`, `Streak anda ialah ${liveStreak()}. Jawab satu soalan dengan betul setiap hari. Pada hari ke-3, rakan anda berapi!`), '🔥');
  if (k === 'hearts') hearts() >= MAX_HEARTS ? toast(T('Your hearts are full.', 'Hati anda penuh.'), '❤️') : toast(T(`Next heart in ${nextHeartMin()} min. Or read a lesson to refill all hearts.`, `Hati seterusnya dalam ${nextHeartMin()} minit. Atau baca pelajaran untuk isi semua.`), '❤️');
});
setInterval(() => { if (S.hearts < MAX_HEARTS && !document.hidden) { const b = S.hearts; if (hearts() !== b) hud(); } }, 20000);

/* Navigation */
const NAV = [['map', '🗺️', 'Map', 'Peta'], ['zoo', '🦁', 'My Zoo', 'Zoo Saya'], ['shop', '🎩', 'Shop', 'Kedai'], ['trophies', '🏆', 'Trophies', 'Trofi'], ['mistakes', '📝', 'Mistakes', 'Kesilapan']];
function nav() {
  const r = revengeList().length;
  $('#nav').innerHTML = NAV.map(([k, i, en, ms]) => `<button data-s="${k}" class="${screen === k ? 'on' : ''}" ${screen === k ? 'aria-current="page"' : ''}><span>${i}</span>${T(en, ms)}${k === 'mistakes' && r ? `<i class="dot" style="font-style:normal">${r}</i>` : ''}</button>`).join('');
}
$('#nav').addEventListener('click', e => { const s = e.target.closest('[data-s]')?.dataset.s; if (s) { sfx('tap'); go(s); } });

const PLAY = ['play', 'check', 'mega', 'revenge', 'lessonPage'];
function show(name, arg) {
  closeModal(true); dropToasts();
  app._stop?.(); app._stop = null;
  screen = name; document.body.className = '';
  document.body.classList.add(name === 'map' ? 'on-map' : 's-' + name);
  if (PLAY.includes(name)) document.body.classList.add('playing');
  app.innerHTML = ''; scrollTo(0, 0); corner?.hush(); corner?.set('idle');
  ({
    map: () => renderMap(app), zoo: () => zooPage(app), shop: () => shopPage(app), trophies: () => trophyPage(app), mistakes: () => mistakesPage(app),
    mega: () => megaBattle(app), revenge: () => revengeBattle(app, arg),
    check: () => checkMode(app, arg), play: () => ({ lab: labMode, memory: memoryZoo, match: matchGame }[arg.mode] || battle)(app, arg),
  })[name]?.();
  hud(); nav();
  if (name !== 'map') app.focus({ preventScroll: true });
}

on('go', ({ screen: s, arg }) => {
  if (s === 'theme') { S.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; save(); applyLook(); return; }
  if (s === 'locked') return void modal(`<div class="center-t"><div class="pic" style="font-size:80px">🔒</div><h2>${T('This place is locked', 'Tempat ini berkunci')}</h2><p>${esc(arg)}</p><p><button class="btn go" data-close>OK</button></p></div>`);
  if (s === 'level') return levelSheet(arg);
  if (s === 'megaInfo') return megaSheet();
  if (s === 'lesson') return lesson(arg.level, arg.then);
  if (s === 'play' && ['quiz', 'boss'].includes(arg.mode) && hearts() === 0) return noHearts(arg.level);
  if (s === 'revenge' && hearts() === 0) return noHearts(0);
  show(s, arg);
});

function noHearts(level) {
  const m = modal(`<div class="center-t"><div class="pic">${buddySVG({ type: S.buddy, mood: 'sad' })}</div><h2>${T('No hearts left', 'Hati sudah habis')}</h2><p>${T(`Read a short lesson to refill all ${MAX_HEARTS} hearts now. Or wait ${nextHeartMin()} min for one heart.`, `Baca pelajaran ringkas untuk isi semua ${MAX_HEARTS} hati sekarang. Atau tunggu ${nextHeartMin()} minit untuk satu hati.`)}</p><p><button class="btn go big" data-l>📖 ${T('Read the lesson', 'Baca pelajaran')}</button></p></div>`);
  $('[data-l]', m).onclick = () => lesson(level);
}

function levelSheet(i) {
  const l = D.levels[i], p = lv(i), boss = bossOpen(i);
  const modes = [
    ['lab', '🧪', 'Defense Lab', `${esc(tr(l.lab.name)).replace(/([^.?!])$/, '$1.')} ${T('Build the defense, then watch the attack.', 'Bina pertahanan, kemudian lihat serangannya.')}`, p.lab],
    ['memory', '🐣', 'Memory Zoo', T('Click creatures and learn the terms', 'Klik makhluk dan belajar istilah'), p.mem],
    ['quiz', '⚔️', 'Monster Quiz', T('Beat the monster with right answers', 'Kalahkan monster dengan jawapan betul'), p.quiz],
    ['match', '🧲', 'Match Game', T('Drag creatures to their meanings', 'Seret makhluk ke maksudnya'), p.match],
    ['boss', boss ? '👹' : '🔒', 'Boss Battle', boss ? T('Defend the network, then beat the timer!', 'Pertahankan rangkaian, kemudian lawan masa!') : T('Win the Monster Quiz first', 'Menangi Monster Quiz dahulu'), p.boss],
  ];
  const pickme = !p.lab ? 'lab' : !p.mem ? 'memory' : !p.quiz ? 'quiz' : !p.boss ? 'boss' : '';
  const m = modal(`<div class="lv-head"><button class="pic foe-pic" aria-label="${esc(l.monster.name)}">${monsterSVG(l.monster.art)}</button><div><h2>${i + 1}. ${esc(l.name)}</h2><p>${esc(tr(l.summary))}</p></div></div>
    <p class="taunt" hidden></p>
    <div class="modes">${modes.map(([k, ic, n, t, s]) => `<button class="mode ${k === pickme ? 'pickme' : ''} ${k === 'boss' && !boss ? 'off' : ''}" data-m="${k}"><span>${ic}</span><b>${n}</b>${t}${s ? stars(s) : ''}</button>`).join('')}</div>
    <p><button class="btn wide" data-l>📖 ${T('Read the lesson (refills hearts)', 'Baca pelajaran (isi semula hati)')}</button></p>`);
  $('.foe-pic', m).onclick = e => { sfx('growl'); const t = l.monster.taunts[Math.floor(Math.random() * l.monster.taunts.length)], b = $('.taunt', m); b.hidden = false; b.innerHTML = `<b>${esc(l.monster.name)}:</b> ${esc(tr(t))}`; const x = e.currentTarget; x.classList.remove('foe', 'poked'); $('svg', x).animate?.([{ transform: 'none' }, { transform: 'translateY(-16px) rotate(-6deg)' }, { transform: 'none' }], { duration: document.documentElement.classList.contains('rm') ? 0 : 420 }); };
  $$('[data-m]', m).forEach(b => b.onclick = () => { sfx('tap'); if (b.dataset.m === 'boss' && !boss) { b.classList.add('shake'); toast(T('The boss is asleep. Win the Monster Quiz to wake it up.', 'Boss sedang tidur. Menangi Monster Quiz untuk mengejutkannya.'), '🔒'); return; } go('play', { level: i, mode: b.dataset.m }); });
  $('[data-l]', m).onclick = () => lesson(i);
}

function megaSheet() {
  const left = S.mega?.left?.length, total = D.levels.reduce((a, l) => a + l.questions.length, 0);
  const m = modal(`<div class="center-t"><div class="pic" style="width:190px">${monsterSVG('actor')}</div><h2>Lord Threat Actor</h2><p>${T(`"Recheck all": all ${total} questions from every level. You do not lose hearts here, and you can stop and continue later.`, `"Semak semua": semua ${total} soalan daripada setiap tahap. Anda tidak hilang hati di sini, dan boleh berhenti lalu sambung kemudian.`)}</p>${S.megaBest != null ? `<p>${T('Best score', 'Skor terbaik')}: <b>${S.megaBest}%</b></p>` : ''}<p><button class="btn bad big" data-go>${left ? T(`Continue (${left} left)`, `Sambung (tinggal ${left})`) : T('Fight!', 'Lawan!')}</button></p></div>`);
  $('[data-go]', m).onclick = () => go('mega');
}

function settings() {
  const seg = (k, opts) => `<div class="seg" data-g="${k}">${opts.map(([v, t]) => `<button data-v="${v}" class="${String(S[k]) === String(v) ? 'on' : ''}" aria-pressed="${String(S[k]) === String(v)}">${t}</button>`).join('')}</div>`;
  const playing = document.body.classList.contains('playing');
  const m = modal(`<h2>${T('Settings', 'Tetapan')}</h2><div class="set">
    <div><span>${T('Language of explanations', 'Bahasa penerangan')}</span>${seg('lang', [['en', 'English'], ['ms', 'Bahasa Melayu']])}</div>
    <div><span>${T('Theme', 'Tema')}</span>${seg('theme', [['auto', 'Auto'], ['light', '☀️ ' + T('Day', 'Siang')], ['dark', '🌙 ' + T('Night', 'Malam')]])}</div>
    <div><span>${T('Calm mode (less motion)', 'Mod tenang (kurang gerakan)')}</span>${seg('calm', [[false, T('Off', 'Tutup')], [true, T('On', 'Hidup')]])}</div>
    <div><span>${T('Buddy', 'Rakan')}</span><span class="row">${Object.keys(BUDDIES).map(k => `<button data-b="${k}" aria-label="${BUDDIES[k].name}" style="width:52px;${S.buddy === k ? 'background:var(--gold);border-radius:12px' : ''}">${buddySVG({ type: k })}</button>`).join('')}</span></div>
    ${S.check.pre != null || D.levels.some((_, i) => lv(i).quiz) ? `<div><span>${T('Before/after check', 'Semakan awal/akhir')}</span><button class="btn" data-check>📋 ${S.check.post == null ? T('Take the after-check', 'Ambil semakan akhir') : T('See my result', 'Lihat keputusan saya')}</button></div>` : ''}
    <div><span>${T('Erase all progress', 'Padam semua kemajuan')}</span><button class="btn bad" data-reset>${T('Reset', 'Padam')}</button></div></div>`);
  m.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const g = b.closest('[data-g]')?.dataset.g;
    if (g) { let v = b.dataset.v; if (g === 'calm') v = v === 'true'; S[g] = v; save(); applyLook(); redraw(); settings(); }
    else if (b.dataset.b) { S.buddy = b.dataset.b; save(); corner.draw(); redraw(); settings(); }
    else if ('check' in b.dataset) go('check', { phase: 'post' });
    else if ('reset' in b.dataset) { if (b.dataset.sure) resetAll(); else { b.dataset.sure = 1; b.textContent = T('Click again to erase', 'Klik lagi untuk padam'); } }
  });
  function redraw() { corner.draw(); hud(); nav(); if (!playing) show(screen); }
}

/* Big moments */
on('hud', hud);
on('toast', t => toast(t, '', false));
on('check', () => checkTrophies());
on('hatch', t => { sfx('hatch'); toast(`<b>${esc(t.term)}</b> ${T('joined your zoo!', 'menyertai zoo anda!')}`, creatureSVG(t.creature), false); checkTrophies(); });
on('streak', ({ n, gift }) => { toast(T(`Day ${n} streak! +${gift} coins`, `Streak hari ke-${n}! +${gift} syiling`), '🔥', false); checkTrophies(); corner.draw(); });
on('rank', r => setTimeout(() => {
  corner.draw(); confetti(); sfx('win'); checkTrophies();
  const gear = [null, T('a scarf', 'skarf'), T('a cape and a shield', 'jubah dan perisai'), T('a purple cape and magic stars', 'jubah ungu dan bintang ajaib')][r];
  modal(`<div class="center-t"><div class="pic" style="width:190px">${buddySVG({ type: S.buddy, stage: r, mood: 'proud', hat: S.wear.hat })}</div><h2>${BUDDIES[S.buddy].name} ${T('evolved!', 'berevolusi!')}</h2><p>${T(`You are now a ${RANKS[r].en}. Your buddy got ${gear}.`, `Anda kini ${RANKS[r].ms}. Rakan anda mendapat ${gear}.`)}</p><p><button class="btn go" data-close>${T('Amazing!', 'Hebat!')}</button></p></div>`);
}, 900));

/* First visit: choose a buddy, then start */
function intro() {
  document.body.className = 'intro'; let sel = 'robot';
  const draw = () => {
    app.innerHTML = `<section class="intro-wrap"><button class="btn lang">${S.lang === 'en' ? 'Bahasa Melayu' : 'English'}</button><h1>Cyber Quest</h1><p class="lead">${T('Choose your study buddy. Then build defenses, stop attacks and fight monsters.', 'Pilih rakan belajar anda. Kemudian bina pertahanan, halang serangan dan lawan monster.')}</p>
      <div class="picks">${Object.entries(BUDDIES).map(([k, b]) => `<button class="choice ${k === sel ? 'on' : ''}" data-b="${k}" aria-pressed="${k === sel}">${buddySVG({ type: k, mood: k === sel ? 'happy' : 'idle' })}${b.name}<small>${T(b.en, b.ms)}</small></button>`).join('')}</div>
      <button class="btn go big" data-start>▶ ${T(`Start with ${BUDDIES[sel].name}`, `Mula dengan ${BUDDIES[sel].name}`)}</button><button class="btn" data-check>📋 ${T('Take the 1-minute check first', 'Ambil semakan 1 minit dahulu')}</button><button class="link" data-map>${T('Skip to the map', 'Terus ke peta')}</button></section>`;
    $$('[data-b]', app).forEach(b => b.onclick = () => { sel = b.dataset.b; sfx('giggle'); draw(); $(`[data-b=${sel}]`, app).focus(); });
    $('.lang', app).onclick = () => { S.lang = S.lang === 'en' ? 'ms' : 'en'; save(); applyLook(); draw(); };
    const begin = f => () => { S.buddy = sel; save(); corner = new Buddy($('#corner')); sfx('win'); f(); };
    const firstLab = () => show('play', { level: Math.max(0, D.levels.findIndex(l => l.id === D.firstLab)), mode: 'lab', first: true });
    $('[data-start]', app).onclick = begin(firstLab);
    $('[data-check]', app).onclick = begin(() => show('check', { phase: 'pre', then: firstLab }));
    $('[data-map]', app).onclick = begin(() => show('map'));
  };
  draw();
}

applyLook(); if (DEMO) document.title += ' (demo)';
try {
  await loadData();
  if (S.buddy && BUDDIES[S.buddy]) { corner = new Buddy($('#corner')); show('map'); } else intro();
  startIdle();
} catch (e) {
  console.error(e);
  const local = location.protocol === 'file:';
  document.body.className = 'intro';
  app.innerHTML = `<div class="fail"><h1>${local ? 'One small step' : 'The game could not start'}</h1><p>${local ? 'Browsers do not let a page read data.json from a double-clicked file. Open a terminal in this folder and run:' : 'There is a problem with data.json. If you edited it, check for a missing comma or quote.'}</p><p><code>${local ? 'node serve.js' : esc(e.message)}</code></p></div>`;
}
