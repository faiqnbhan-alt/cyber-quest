// Monster Quiz, Boss Battle, Revenge, and the final "Recheck all" Mega Boss.
import { S, D, Q, TERM, T, tr, $, $$, el, esc, shuffle, pick, lv, hearts, loseHeart, MAX_HEARTS, addXP, addCoins, record, learn, revengeList, save, go, emit, unlocked, reduced, slideTag } from './core.js';
import { monsterSVG, buddySVG, neutralCreature, creatureSVG } from './art.js';
import { Buddy, look } from './buddy.js';
import { sfx, confetti, coinRain, modal } from './fx.js';
import { stars, nextUp } from './map.js';
import { sortUI, orderUI } from './drag.js';
import { playWave } from './labs.js';

const XP = { easy: 10, medium: 15, hard: 20 };
const ORDER = { easy: 0, medium: 1, hard: 2 };

/* Choose questions: wrong and due first, then new, then weak, then the rest */
function choose(level, n) {
  const now = Date.now();
  const score = q => { const r = S.q[q.id]; return (!r ? 1 : r.wrong && r.due <= now && r.box < 4 ? 0 : 2 + r.box) + Math.random() * 0.9; };
  const list = [...D.levels[level].questions].map(q => [score(q), q]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
  return list.sort((a, b) => ORDER[a.difficulty] - ORDER[b.difficulty]);
}

export function battle(root, { level, mode, hit }) {
  const l = D.levels[level], boss = mode === 'boss';
  if (boss && hit == null) { // phase 1: the boss attacks the network, and the player defends it in the lab
    return playWave(root, {
      level, wave: l.lab.waves[l.lab.boss], boss: true, intro: T(`${l.monster.name} attacks the network!`, `${l.monster.name} menyerang rangkaian!`),
      onWin: ({ fails }) => { scrollTo(0, 0); battle(root, { level, mode, hit: fails ? 2 : 4 }); },
    });
  }
  const main = boss ? shuffle(l.questions) : choose(level, 8);
  const queue = main.map(q => ({ q, rev: !!(S.q[q.id]?.wrong && S.q[q.id].box < 2) }));
  if (!boss) { // up to 2 old mistakes from other levels come back as revenge monsters
    const ids = new Set(main.map(q => q.id));
    revengeList().filter(id => !ids.has(id) && Q[id].level !== level && unlocked(Q[id].level)).slice(0, 2)
      .forEach((id, i) => queue.splice(3 + i * 3, 0, { q: Q[id], rev: true }));
  }
  run(root, {
    queue, boss, art: l.monster.art, name: l.monster.name, taunts: l.monster.taunts, useHearts: true, time: boss ? 30 : 0, level, hit: hit || 0,
    title: boss ? 'Boss Battle' : 'Monster Quiz',
    onWin: r => {
      const st = r.wrong === 0 ? 3 : r.wrong <= 2 ? 2 : 1, p = lv(level), first = !p[mode];
      const opened = !boss && !p.quiz && level + 1 < D.levels.length;
      p[mode] = Math.max(p[mode], st); if (!r.wrong) S.stats.perfect++;
      save(); addCoins(boss ? 40 : 20); addXP(boss ? 80 : 30); if (first) emit('look');
      victory(root, { ...r, st, art: l.monster.art, title: T(`${l.monster.name} is defeated!`, `${l.monster.name} telah dikalahkan!`), note: opened ? T(`Level ${level + 2} is open: ${D.levels[level + 1].name}`, `Tahap ${level + 2} dibuka: ${D.levels[level + 1].name}`) : '', again: { level, mode } });
    },
  });
}

export function revengeBattle(root, arg) {
  const ids = (arg?.ids || revengeList()).slice(0, 10);
  if (!ids.length) return go('mistakes');
  run(root, {
    queue: shuffle(ids).map(id => ({ q: Q[id], rev: true })), art: D.levels[Q[ids[0]].level].monster.art, multi: true, useHearts: true, time: 0, title: T('Revenge monsters', 'Monster balas dendam'),
    name: T('Revenge monster', 'Monster balas dendam'), taunts: [{ en: 'Remember me? You got me wrong before!', ms: 'Ingat saya? Awak pernah silap dengan saya!' }],
    onWin: r => { S.stats.revenge += ids.length; save(); addCoins(20); addXP(25); victory(root, { ...r, st: r.wrong === 0 ? 3 : r.wrong <= 2 ? 2 : 1, title: T('Revenge complete!', 'Dendam terbalas!') }); },
  });
}

export function megaBattle(root) {
  const all = Object.keys(Q);
  if (S.mega) S.mega.left = S.mega.left.filter(id => Q[id]);
  if (!S.mega?.left.length) S.mega = { left: shuffle(all), missed: [], total: all.length };
  save();
  run(root, {
    queue: S.mega.left.map(id => ({ q: Q[id], rev: S.mega.missed.includes(id) })), boss: true, mega: true, art: 'actor', name: 'Lord Threat Actor', useHearts: false, time: 0, hpMax: S.mega.total, title: T('Recheck all', 'Semak semua'),
    taunts: [{ en: 'I know every mistake you ever made!', ms: 'Saya tahu setiap kesilapan awak!' }, { en: 'My botnet never sleeps. Do you?', ms: 'Botnet saya tak pernah tidur. Awak?' }],
    onWin: r => {
      const miss = S.mega.missed.length, pct = Math.round((1 - miss / S.mega.total) * 100); S.megaBest = Math.max(S.megaBest || 0, pct); S.mega = null; save(); addCoins(200); addXP(300);
      victory(root, { ...r, wrong: miss, st: pct >= 90 ? 3 : pct >= 70 ? 2 : 1, art: 'actor', check: S.check.post == null, done: true, title: T('You finished Cyber Quest!', 'Anda tamatkan Cyber Quest!'), note: T(`Lord Threat Actor is defeated. You answered ${pct}% of all questions right the first time.`, `Lord Threat Actor telah dikalahkan. Anda menjawab ${pct}% soalan dengan betul pada kali pertama.`) });
    },
  });
}

const BGS = { meadow: '', server: '💾🖥️', beach: '🌴🐚', space: '🪐⭐', candy: '🍭🍬', castle: '🏰🚩' };
export const decor = bg => `<div class="bg-decor" aria-hidden="true">${[...new Intl.Segmenter().segment(BGS[bg] || '')].map((s, i) => `<span style="left:${i ? 72 : 22}%;top:${i ? 24 : 34}%">${s.segment}</span>`).join('')}</div>`;

const CHEER = [['Nice hit!', 'Pukulan padu!'], ['You got it!', 'Betul tu!'], ['Boom! Correct!', 'Boom! Betul!'], ['So smart!', 'Bijaknya!']];
const OOPS = [['Not quite, but we can fix it!', 'Belum tepat, tapi kita boleh baiki!'], ['Ouch! Let us look at it together.', 'Aduh! Jom kita tengok sama-sama.'], ['Close! Here is the trick.', 'Hampir! Ini rahsianya.']];

// Explain a wrong answer, in the current language. Also used on the Mistakes page.
export function explainWrong(q, a) {
  if (a === 'time') return `<p>${T('Time ran out before you answered.', 'Masa tamat sebelum anda menjawab.')}</p>`;
  if (q.type === 'choice') {
    const o = q.options.find(o => o.text === a); if (!o) return '';
    const t = o.term && TERM[o.term];
    const why = o.why ? esc(tr(o.why)) : t ? `<b>${esc(t.term)}</b> ${T('means something else:', 'mempunyai maksud lain:')} ${esc(tr(t.def))}` : '';
    return `<p class="tagline">✗ ${T('You chose', 'Anda pilih')}: ${esc(a)}</p><p>${why}</p>`;
  }
  if (q.type === 'sort') return (a || []).map(([item, bad]) => { const g = q.groups.find(g => g.items.includes(item)); return g ? `<p>✗ <b>${esc(item)}</b> ${T('is not', 'bukan')} ${esc(bad)}. ${T('It belongs to', 'Ia milik')} <b>${esc(g.name)}</b>.</p>` : ''; }).join('');
  return (a || []).map(([i, bad]) => `<p>✗ ${T('Step', 'Langkah')} ${i + 1}: ${T('you put', 'anda letak')} "${esc(bad)}". ${T('It should be', 'Sepatutnya')} <b>${esc(q.steps[i])}</b>.</p>`).join('');
}
export const rightAnswer = q => q.type === 'choice' ? esc(q.options.find(o => o.correct).text) : q.type === 'order' ? q.steps.map(esc).join(' → ') : q.groups.map(g => `${esc(g.name)}: ${g.items.map(esc).join(', ')}`).join('; ');

function run(root, cfg) {
  document.body.classList.add('in-battle');
  const hpMax = cfg.hpMax || cfg.queue.length; let hp = cfg.queue.length - (cfg.hit || 0), combo = 0, wrong = 0, right = 0, xp0 = S.xp, coins0 = S.coins, cur, timer, ended = false, hinted = false, live = null;
  const hatched = []; const tried = new Set();
  root.innerHTML = `<section class="battle ${cfg.boss ? 'boss' : ''}"><div class="arena" data-bg="${S.wear.bg}">${decor(S.wear.bg)}
    <div class="plate"><button class="icon" data-quit aria-label="${T('Leave the battle', 'Keluar dari pertarungan')}">✕</button><div class="hp"><b><span class="fname">${esc(cfg.name)}</span><span class="n"></span></b><div class="bar"><i></i></div></div></div>
    <div class="foe"><div class="say" hidden></div><button class="b-btn" aria-label="${esc(cfg.name)}">${monsterSVG(cfg.art)}</button></div></div>
    ${cfg.time ? '<div class="timer"><i></i></div>' : ''}<div class="ask"></div></section>`;
  const arena = $('.arena', root), foe = $('.foe', root), ask = $('.ask', root);
  const buddy = new Buddy(arena, { onPoke: hint });
  const stop = () => { ended = true; clearInterval(timer); document.removeEventListener('keydown', keys); };
  root._stop = stop;
  document.addEventListener('keydown', keys);
  $('[data-quit]', root).onclick = () => { // ask first, because progress in this battle is lost (not in the mega boss)
    if (cfg.mega) return go('map');
    const m = modal(`<div class="center-t"><h2>${T('Leave this battle?', 'Keluar dari pertarungan ini?')}</h2><p>${T('The monster will get its health back. Your XP is safe.', 'Monster akan pulih semula. XP anda selamat.')}</p><p class="row center"><button class="btn go" data-close>${T('Keep fighting', 'Terus lawan')}</button><button class="btn" data-out>${T('Leave', 'Keluar')}</button></p></div>`);
    $('[data-out]', m).onclick = () => go('map');
  };
  $('.b-btn', foe).onclick = () => { sfx('growl'); anim(foe, 'poked', 600); foeSay(tr(pick(cfg.taunts))); };
  const foeSay = t => { const s = $('.say', foe); s.textContent = t; s.hidden = false; clearTimeout(s._t); s._t = setTimeout(() => { s.hidden = true; }, 3200); };
  const hpBar = () => { const p = Math.max(0, hp / hpMax); $('.hp .bar i', root).style.width = p * 100 + '%'; $('.hp .n', root).textContent = `${Math.max(0, hp)} HP`; if (cfg.art === 'onion') foe.className = foe.className.replace(/ ?peel\d/g, '') + (p <= 0.25 ? ' peel3' : p <= 0.5 ? ' peel2' : p <= 0.75 ? ' peel1' : ''); };
  hpBar(); setTimeout(() => !ended && foeSay(cfg.hit ? T(`Ouch! Your defense cost me ${cfg.hit} HP!`, `Aduh! Pertahanan awak buat saya hilang ${cfg.hit} HP!`) : tr(cfg.taunts[0])), 500);
  setTimeout(() => !ended && !S.stats.hintSeen && buddy.say(T('Click me if you need a hint!', 'Klik saya kalau perlukan petunjuk!'), 5000), 3400);

  function keys(e) {
    if ($('#modals .modal')) return;
    const n = Number(e.key); if (n >= 1 && n <= 4) $$('.opt', ask)[n - 1]?.click();
  }

  function next() {
    if (ended) return;
    if (hp <= 0 || !cfg.queue.length) return win();
    cur = cfg.queue.shift(); hinted = false; const { q, rev } = cur;
    if (cfg.multi) { const a = D.levels[q.level].monster; if (foe.dataset.a !== a.art) { foe.dataset.a = a.art; $('.b-btn', foe).innerHTML = monsterSVG(a.art); } $('.fname', root).textContent = a.name; }
    foe.classList.toggle('revenge', rev); buddy.set('idle');
    const diff = { easy: T('Easy', 'Mudah'), medium: T('Medium', 'Sederhana'), hard: T('Hard', 'Sukar') }[q.difficulty];
    ask.innerHTML = `<div class="meta"><span class="lvl">${diff}</span>${rev ? `<span class="revtag">👹 ${T('Revenge monster', 'Monster balas dendam')}</span>` : ''}${cfg.mega ? `<span>${esc(D.levels[q.level].name)}</span>` : ''}${combo > 1 ? `<span>🔥 Combo ×${combo}</span>` : ''}</div><h2>${esc(q.question)}</h2><div class="zone"></div>`;
    root.firstElementChild.classList.toggle('compact', q.type !== 'choice');
    const zone = $('.zone', ask);
    if (q.type === 'choice') live = choiceUI(zone, q, answer);
    else if (q.type === 'sort') live = sortUI(zone, q, answer);
    else live = orderUI(zone, q, answer);
    if (cfg.time) startTimer(q.type === 'choice' ? cfg.time : cfg.time * 2);
  }

  function startTimer(sec) {
    clearInterval(timer); let left = sec * 1000, last = performance.now(); const bar = $('.timer', root), i = $('i', bar); bar.classList.remove('low'); i.style.transform = 'none';
    timer = setInterval(() => {
      const n = performance.now(); if (!document.hidden && !$('#modals .modal')) left -= n - last; last = n;
      i.style.transform = `scaleX(${Math.max(0, left / (sec * 1000))})`; if (left < 8000 && !bar.classList.contains('low')) { bar.classList.add('low'); buddy.say(T('Hurry!', 'Cepat!'), 1500); sfx('tick'); }
      if (left <= 0) { live.lock(); answer(false, 'time'); }
    }, 100);
  }

  function hint() {
    if (!live || live.done) return false; // normal reaction
    if (hinted) { buddy.say(T('One hint per question. You can do it!', 'Satu petunjuk bagi setiap soalan. Awak boleh!')); buddy.act('jump'); return true; }
    hinted = true; S.stats.hintSeen = 1; save(); sfx('giggle'); buddy.set('happy', 1500); buddy.act('wave');
    buddy.say(live.hint(), 6000); return true;
  }

  function answer(ok, given) {
    if (ended || live.done) return; live.done = true; clearInterval(timer); buddy.hush(); $('.say', foe).hidden = true;
    const { q, rev } = cur; const firstTry = !tried.has(q.id); tried.add(q.id);
    record(q.id, ok, given);
    if (ok) {
      right++; combo++; const crit = cfg.boss && !cfg.mega && combo % 3 === 0; hp -= crit ? 2 : 1;
      if (cfg.mega) { S.mega.left = S.mega.left.filter(x => x !== q.id); save(); }
      else if (rev) S.stats.revenge++;
      if (learn(q.term)) hatched.push(q.term);
      addXP(Math.round(XP[q.difficulty] * (hinted ? 0.5 : 1) * (firstTry ? 1 : 0.5))); addCoins(1);
      sfx('good'); setTimeout(() => sfx('hit'), 160); buddy.set('happy'); buddy.act('lunge', 450); anim(foe, 'hit', 500);
      arena.append(Object.assign(el('<span class="dmg"></span>'), { textContent: crit ? T('Critical! -2', 'Kritikal! -2') : '-1' })); setTimeout(() => $('.dmg', arena)?.remove(), 950);
      coinRain(arena, crit ? 6 : 3); hpBar();
    } else {
      wrong++; combo = 0; if (cfg.useHearts) loseHeart();
      if (cfg.mega) { if (!S.mega.missed.includes(q.id)) S.mega.missed.push(q.id); S.mega.left = [...S.mega.left.filter(x => x !== q.id), q.id]; save(); cfg.queue.push({ q, rev: true }); }
      else cfg.queue.splice(Math.min(cfg.queue.length, 3), 0, { q, rev: true }); // it comes back soon
      sfx('bad'); anim(foe, 'attack', 500); buddy.act('hurt', 500); buddy.set('shocked'); setTimeout(() => buddy.mood === 'shocked' && buddy.set('sad'), 700);
    }
    emit('check'); feedback(ok, q, given);
  }

  function feedback(ok, q, given) {
    const dead = cfg.useHearts && hearts() === 0, end = ok && (hp <= 0 || !cfg.queue.length), head = pick(ok ? CHEER : OOPS);
    const f = el(`<div class="fb ${ok ? '' : 'no'}" role="alertdialog" aria-label="${ok ? T('Correct', 'Betul') : T('Wrong', 'Salah')}"><div class="fb-in">${buddySVG(look({ mood: ok ? 'happy' : 'sad' }))}<div><h3>${T(head[0], head[1])}</h3>
      ${ok ? '' : `<div class="why n">${explainWrong(q, given)}</div>`}
      <div class="why y"><p class="tagline">✓ ${T('Right answer', 'Jawapan betul')}: ${rightAnswer(q)}</p><p>${esc(tr(q.explain))} ${slideTag(q)}</p></div>
      ${ok ? '' : `<p>${T('This question will come back as a revenge monster. We will be ready!', 'Soalan ini akan kembali sebagai monster balas dendam. Kita akan bersedia!')}</p>`}</div>
      <button class="btn ${ok ? 'go' : 'bad'} big">${dead ? T('Oh no...', 'Alamak...') : end ? T('Finish it!', 'Tamatkan!') : T('Next', 'Seterusnya')}</button></div></div>`);
    document.querySelector('.battle').append(f);
    const b = $('.btn', f); b.onclick = () => { f.remove(); dead ? defeat() : next(); }; b.focus({ preventScroll: true });
    ask.style.paddingBottom = f.offsetHeight + 30 + 'px';
  }

  async function win() {
    stop(); buddy.set('laugh'); buddy.act('dance', 0); foe.classList.add('dead'); sfx('boom');
    const r = foe.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height / 2, cfg.boss ? 140 : 80, cfg.boss ? 13 : 9);
    if (cfg.boss) for (let i = 1; i < 4; i++) setTimeout(() => { confetti(innerWidth * (0.2 + 0.3 * i - 0.1), innerHeight * 0.25, 45, 10); sfx('boom'); }, i * 260);
    ask.innerHTML = ''; coinRain(arena, 6); const mine = root.firstElementChild;
    setTimeout(() => { if (mine.isConnected) cfg.onWin({ wrong, right, xp0, coins0, hatched }); }, reduced() ? 500 : 1900);
  }

  function defeat() {
    stop(); sfx('lose'); const i = cfg.level ?? cur.q.level;
    root.innerHTML = `<section class="result"><h1>${T('The monster won this time', 'Monster menang kali ini')}</h1></section>`;
    const s = $('.result', root), b = new Buddy(s); b.set('sad'); setTimeout(() => b.say(T('It is okay! Let us read, then fight again.', 'Tak apa! Jom baca, kemudian lawan semula.'), 0), 400);
    s.append(el(`<div><p>${T(`You have no hearts. Read the lesson and get all ${MAX_HEARTS} back.`, `Hati anda habis. Baca pelajaran dan dapatkan semula semua ${MAX_HEARTS} hati.`)}</p><div class="row center" style="margin-top:18px"><button class="btn go big" data-l>📖 ${T('Read the lesson', 'Baca pelajaran')}</button><button class="btn" data-m>${T('Back to map', 'Kembali ke peta')}</button></div></div>`));
    $('[data-l]', s).onclick = () => go('lesson', { level: i, then: () => go(cfg.multi ? 'revenge' : 'play', { level: i, mode: cfg.boss ? 'boss' : 'quiz', hit: cfg.hit || undefined }) }); $('[data-m]', s).onclick = () => go('map');
  }
  next();
}

const anim = (e, c, ms) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); setTimeout(() => e.classList.remove(c), ms); };

function choiceUI(zone, q, done) {
  const opts = shuffle(q.options), crew = q.show === 'creatures', off = Math.floor(Math.random() * 6);
  zone.innerHTML = `<div class="opts ${crew ? 'crew' : ''}">${opts.map((o, i) => `<button class="opt" data-i="${i}">${crew ? neutralCreature(i + off) : ''}<kbd>${i + 1}</kbd>${crew ? `<em>${esc(o.text)}</em>` : `<span>${esc(o.text)}</span>`}</button>`).join('')}</div>`;
  const bs = $$('.opt', zone), lock = () => bs.forEach((b, i) => { b.disabled = true; if (opts[i].correct) b.classList.add('right'); });
  bs.forEach((b, i) => b.onclick = () => { if (b.disabled) return; if (!opts[i].correct) b.classList.add('wrong'); lock(); done(!!opts[i].correct, opts[i].text); });
  return { lock, hint() { const k = pick(opts.map((o, i) => (o.correct ? -1 : i)).filter(i => i >= 0)); bs[k].disabled = true; bs[k].classList.add('out'); return T(`I am sure it is not "${opts[k].text}".`, `Saya pasti bukan "${opts[k].text}".`); } };
}

export function victory(root, r) {
  root._stop?.(); document.body.classList.add('in-battle');
  root.innerHTML = `<section class="result"><h1>${esc(r.title)}</h1></section>`;
  const s = $('.result', root), b = new Buddy(s); b.set('proud'); b.act('dance', 0); sfx('win'); confetti(innerWidth / 2, innerHeight * 0.3, 120, 12);
  setTimeout(() => b.say(T(pick(['We did it! High five!', 'I knew you could do it!', 'Best. Team. Ever.']), pick(['Kita berjaya! High five!', 'Saya tahu awak boleh!', 'Pasukan terbaik!'])), 5000), 500);
  s.append(el(`<div><div class="bigstars" role="img" aria-label="${r.st}/3">${[1, 2, 3].map(i => `<span class="${i <= r.st ? 'on' : ''}">★</span>`).join('')}</div>
    ${r.note ? `<p><b>${esc(r.note)}</b></p>` : ''}${r.tries ? `<p><small>${T('To get 3 stars, win every wave without a failed try.', 'Untuk 3 bintang, menangi setiap pusingan tanpa gagal.')}</small></p>` : ''}<div class="tally"><div><b>+${S.xp - r.xp0}</b>XP</div><div><b>+${S.coins - r.coins0}</b>${T('coins', 'syiling')}</div>${r.wrong != null ? `<div><b>${r.wrong}</b>${T('mistakes', 'kesilapan')}</div>` : ''}</div>
    ${r.hatched?.length ? `<p>${T('New in your zoo:', 'Baharu di zoo anda:')}</p><div class="newbies">${[...new Set(r.hatched)].slice(0, 12).map(id => `<div>${creatureSVG(TERM[id].creature, 'happy')}${esc(TERM[id].term)}</div>`).join('')}</div>${r.hatched.length > 12 ? `<p style="margin-bottom:18px">${T(`and ${r.hatched.length - 12} more!`, `dan ${r.hatched.length - 12} lagi!`)}</p>` : ''}` : ''}
    <div class="row center">${r.check ? `<button class="btn gold big" data-c>📋 ${T('Take the after-check', 'Ambil semakan akhir')}</button>` : ''}<button class="btn go big" data-n></button>${r.again ? `<button class="btn" data-a>↻ ${T('Play again', 'Main lagi')}</button>` : ''}<button class="btn" data-m>🗺️ ${T('Map', 'Peta')}</button></div></div>`));
  const nx = nextUp(), nb = $('[data-n]', s);
  nb.textContent = (r.toMap || r.done) ? '🗺️ ' + T('Go to the map', 'Pergi ke peta') : '▶ ' + { lab: T('Next: Defense Lab', 'Seterusnya: Defense Lab'), memory: T('Next: meet the creatures', 'Seterusnya: kenali makhluk'), quiz: T('Next: Monster Quiz', 'Seterusnya: Monster Quiz'), boss: T('Next: Boss Battle', 'Seterusnya: Boss Battle'), mega: T('Next: Mega Boss', 'Seterusnya: Mega Boss') }[nx.mode];
  nb.onclick = () => { if ((r.toMap || r.done)) return go('map'); if (nx.i != null) { S.pos = nx.i; save(); } nx.mode === 'mega' ? go('mega') : go('play', { level: nx.i, mode: nx.mode }); };
  if (r.check) $('[data-c]', s).onclick = () => go('check', { phase: 'post' });
  if ((r.toMap || r.done)) $('[data-m]', s).remove();
  if (r.again) $('[data-a]', s).onclick = () => go('play', r.again);
  $('[data-m]', s)?.addEventListener('click', () => go('map')); nb.focus({ preventScroll: true }); emit('check');
}
