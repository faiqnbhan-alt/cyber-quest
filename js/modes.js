// Practice modes: Memory Zoo, Match Game, and the short lesson.
import { S, D, T, tr, $, $$, el, esc, shuffle, pick, lv, learn, mastery, addXP, addCoins, refillHearts, touchStreak, save, go, emit, MAX_HEARTS, slideTag, breakable } from './core.js';
import { creatureSVG, monsterSVG } from './art.js';
import { Buddy } from './buddy.js';
import { sfx, modal, closeModal, coinRain } from './fx.js';
import { victory } from './battle.js';
import { draggable } from './drag.js';

const head = (title, count) => `<div class="top"><button class="icon" data-quit aria-label="${T('Back to map', 'Kembali ke peta')}">✕</button><h1>${title}</h1><span class="count">${count}</span></div>`;
// The buddy sits next to the text and reacts. The row stays on screen while you scroll.
const coach = inner => `<div class="coach"><div class="bud"></div><div class="talk">${inner}</div></div>`;
const seat = root => new Buddy($('.bud', root));
// least known terms first
const weakest = (l, n) => shuffle(l.terms).sort((a, b) => mastery(a.id) - mastery(b.id)).slice(0, n);

export function memoryZoo(root, { level }) {
  const l = D.levels[level], met = new Set(), terms = shuffle(l.terms);
  root.innerHTML = `<section class="practice">${head('Memory Zoo', `0/${terms.length}`)}<p class="lead">${T('Click each creature to learn its term. Then play the catch game.', 'Klik setiap makhluk untuk belajar istilahnya. Kemudian main permainan tangkap.')}</p>
    ${coach(`<div class="defbox" aria-live="polite">${esc(tr(l.summary))}<small>${T('Level', 'Tahap')} ${level + 1}: ${esc(l.name)}</small></div>`)}
    <div class="meadow">${terms.map(t => `<button class="pet" data-t="${t.id}">${creatureSVG(t.creature)}<em lang="en">${breakable(t.term)}</em></button>`).join('')}</div>
    <div class="actions"><button class="btn go big" data-catch>🥅 ${T('Play the catch game', 'Main permainan tangkap')}</button></div></section>`;
  const buddy = seat(root);
  $('[data-quit]', root).onclick = () => go('map');
  $$('.pet', root).forEach(b => b.onclick = () => {
    const t = l.terms.find(t => t.id === b.dataset.t); sfx('giggle'); hop(b);
    met.add(t.id); b.classList.add('met'); if (!$('.tick', b)) b.append(el('<span class="tick">✅</span>'));
    $('.count', root).textContent = `${met.size}/${terms.length}`;
    $('.defbox', root).innerHTML = `<b>${t.creature.icon} ${esc(t.term)}</b><small style="color:inherit;font-size:18px">${esc(tr(t.def))} ${slideTag(t)}</small>`;
    buddy.set('happy', 1200);
    if (met.size === terms.length) $('[data-catch]', root).classList.add('shake');
  });
  $('[data-catch]', root).onclick = () => catchGame(root, level);
}
const hop = b => { b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); };

function catchGame(root, level) {
  const l = D.levels[level], round = weakest(l, Math.min(8, l.terms.length)), total = round.length, queue = [...round], hatched = []; let wrong = 0, got = 0; const xp0 = S.xp, coins0 = S.coins;
  const missed = new Set();
  root.innerHTML = `<section class="practice">${head(T('Catch the right creature', 'Tangkap makhluk yang betul'), '')}${coach('<div class="defbox" aria-live="polite"></div><div class="note" aria-live="polite" hidden></div>')}<div class="meadow"></div></section>`;
  scrollTo(0, 0); $('[data-quit]', root).onclick = () => go('map');
  const note = $('.note', root), buddy = seat(root);
  const next = () => {
    if (!queue.length) { const p = lv(level), first = !p.mem; p.mem = Math.max(p.mem, wrong === 0 ? 3 : wrong <= 2 ? 2 : 1); save(); addCoins(10); if (first) addXP(15); return victory(root, { wrong, st: p.mem, xp0, coins0, hatched, title: T('You know them!', 'Awak kenal mereka!'), again: { level, mode: 'memory' } }); }
    const t = queue.shift(), choices = shuffle([t, ...shuffle(l.terms.filter(x => x.id !== t.id)).slice(0, 5)]);
    $('.count', root).textContent = `${got}/${total}`;
    $('.defbox', root).innerHTML = `${esc(tr(t.def))}<small>${T('Which creature is this? Click it!', 'Makhluk apakah ini? Klik!')}</small>`;
    const m = $('.meadow', root); m.innerHTML = choices.map(c => `<button class="pet" data-t="${c.id}">${creatureSVG({ ...c.creature, icon: '' })}<em lang="en">${breakable(c.term)}</em></button>`).join('');
    $$('.pet', m).forEach(b => b.onclick = () => {
      if (m.dataset.lock) return;
      const c = l.terms.find(x => x.id === b.dataset.t); note.hidden = false;
      if (c.id === t.id) {
        m.dataset.lock = 1; got++; sfx('good'); buddy.set('happy', 1500); buddy.act('jump'); hop(b); b.classList.add('met'); touchStreak(); if (!missed.has(t.id) && learn(t.id)) hatched.push(t.id); addXP(missed.has(t.id) ? 2 : 5);
        note.className = 'note y'; note.innerHTML = `✓ <b>${esc(t.term)}</b>! ${T('You caught it.', 'Anda berjaya menangkapnya.')}`;
        setTimeout(() => { delete m.dataset.lock; if (m.isConnected) next(); }, 900);
      } else {
        if (b.classList.contains('no')) return;
        wrong++; sfx('bad'); buddy.set('sad', 2500); b.classList.add('no', 'shake'); if (!missed.has(t.id)) { missed.add(t.id); queue.push(t); }
        note.className = 'note n'; note.innerHTML = `✗ ${T('Not this one.', 'Bukan yang ini.')} <b>${esc(c.term)}</b>: ${esc(tr(c.def))} ${T('Try again!', 'Cuba lagi!')}`;
      }
    });
  };
  next();
}

export function matchGame(root, { level }) {
  const l = D.levels[level], set = weakest(l, 5), t0 = performance.now(), xp0 = S.xp, coins0 = S.coins, hatched = []; let wrong = 0, left = set.length, sel = null; const missed = new Set();
  root.innerHTML = `<section class="practice">${head('Match Game', '0:00')}${coach(`<p class="note" aria-live="polite">${T('Drag each creature to its meaning. Or tap the creature, then tap the meaning.', 'Seret setiap makhluk ke maksudnya. Atau ketik makhluk, kemudian ketik maksudnya.')}</p>`)}
    <div class="match"><div class="left"></div><div class="defs">${shuffle(set).map(t => `<button class="def" data-t="${t.id}">${esc(tr(t.def))}</button>`).join('')}</div></div></section>`;
  $('[data-quit]', root).onclick = () => go('map');
  const buddy = seat(root), note = $('.note', root), box = $('.left', root), secs = () => Math.floor((performance.now() - t0) / 1000);
  const clock = setInterval(() => { const s = secs(); $('.count', root).textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 500); root._stop = () => clearInterval(clock);
  const select = b => { sel?.classList.remove('sel'); sel = b; b?.classList.add('sel'); };
  const drop = (b, d) => {
    if (d.classList.contains('done')) return; const t = l.terms.find(x => x.id === b.dataset.t); select(null);
    if (d.dataset.t === t.id) {
      sfx('good'); buddy.set('happy', 1500); buddy.act('jump'); d.classList.add('done'); d.innerHTML = `<b>${t.creature.icon} ${esc(t.term)}</b>${esc(tr(t.def))}`; b.remove(); left--; touchStreak();
      if (!missed.has(t.id) && learn(t.id)) hatched.push(t.id); addXP(missed.has(t.id) ? 2 : 5);
      note.className = 'note y'; note.innerHTML = `✓ ${T('Perfect match:', 'Padanan tepat:')} <b>${esc(t.term)}</b>`;
      if (!left) { clearInterval(clock); const s = secs(), p = lv(level); p.match = Math.max(p.match, wrong === 0 ? 3 : wrong <= 2 ? 2 : 1); if (s <= 40 && !wrong) S.stats.fastMatch = 1; save(); addCoins(15); setTimeout(() => root.contains(d) && victory(root, { wrong, st: p.match, xp0, coins0, hatched, title: T('All matched!', 'Semua dipadankan!'), note: T(`Your time: ${s} seconds`, `Masa anda: ${s} saat`), again: { level, mode: 'match' } }), 900); }
    } else {
      wrong++; missed.add(t.id); sfx('bad'); buddy.set('sad', 2500); d.classList.remove('no'); void d.offsetWidth; d.classList.add('no'); setTimeout(() => d.classList.remove('no'), 700); const o = l.terms.find(x => x.id === d.dataset.t);
      note.className = 'note n'; note.innerHTML = `✗ ${T(`That meaning belongs to <b>${esc(o.term)}</b>.`, `Maksud itu milik <b>${esc(o.term)}</b>.`)} <b>${esc(t.term)}</b>: ${esc(tr(t.def))}`;
    }
  };
  set.forEach(t => { const b = el(`<button class="tok" data-t="${t.id}">${creatureSVG({ ...t.creature, icon: '' })}<span>${esc(t.term)}</span></button>`); box.append(b); draggable(b, { over: '.def', drop: d => drop(b, d), tap: () => { sfx('tap'); select(sel === b ? null : b); } }); });
  $$('.def', root).forEach(d => d.onclick = () => sel && drop(sel, d));
}

/* Lesson: short points, one at a time. Finishing it refills the hearts. */
export function lesson(level, then) {
  const l = D.levels[level]; let i = 0;
  const m = modal(`<div class="lv-head"><div class="pic" style="width:92px">${monsterSVG(l.monster.art)}</div><div><h2>${esc(l.name)}</h2><p>${esc(tr(l.summary))}</p></div></div><ul class="points" aria-live="polite"></ul><button class="btn go big wide"></button>`);
  const ul = $('.points', m), b = $('.btn', m);
  const step = () => {
    if (i < l.lesson.length) { ul.append(el(`<li>${esc(tr(l.lesson[i]))} ${slideTag(l.lesson[i])}</li>`)); i++; sfx('tap'); b.textContent = i < l.lesson.length ? T(`Got it (${i}/${l.lesson.length})`, `Faham (${i}/${l.lesson.length})`) : `❤️ ${T('Done! Refill my hearts', 'Siap! Isi hati saya')}`; b.scrollIntoView({ block: 'nearest' }); return; }
    refillHearts(); sfx('hatch'); closeModal();
    if (then) return then();
    emit('toast', T(`All ${MAX_HEARTS} hearts are back!`, `Semua ${MAX_HEARTS} hati sudah kembali!`));
  };
  b.onclick = step; step();
}
