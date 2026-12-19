// Defense Labs: the player builds the defense, then an attack plays out on the board.
// Everything comes from `lab` in data.json. The rules live in labrules.js.
import { S, D, T, tr, $, $$, el, esc, lv, learn, TERM, addXP, addCoins, touchStreak, save, go, emit, wait, reduced, slideTag } from './core.js';
import { monsterSVG } from './art.js';
import { labIcon } from './labart.js';
import { Buddy } from './buddy.js';
import { sfx, confetti } from './fx.js';
import { draggable } from './drag.js';
import { victory } from './battle.js';
import { startSetup, evaluate, ready, firstDifference, cells, cellId, matches } from './labrules.js';

/* ---------- One wave on the board ---------- */
// opts: { level, wave, count, index, total, first, onWin({ fails }), onQuit, quitLabel }
export function playWave(root, { level, wave, index = 0, total = 1, intro, boss, onWin, onQuit }) {
  const l = D.levels[level], foe = monsterSVG(l.monster.art), icon = n => (n === 'foe' ? foe : labIcon(n));
  const setup = startSetup(wave), all = cells(wave), zones = all.filter(c => c.zone), items = wave.items || [];
  const strip = () => $('.strip', root);
  let fails = 0, busy = false, done = false, sel = null, alive = true;
  const put = T('Drag each card to a place. Or tap a card, then tap a place.', 'Seret setiap kad ke tempatnya. Atau ketik kad, kemudian ketik tempat.'), how = !items.length ? (all.some(c => c.flag) ? T('Tap one to flag it. Tap again to remove the flag.', 'Ketik satu untuk menandakannya. Ketik semula untuk membuang tanda.') : '') : put + (wave.extra ? ' ' + T('You do not need every card.', 'Anda tidak perlukan semua kad.') : '');

  const cell = c => {
    const id = cellId(c), nm = `<b>${esc(tr(c.name))}</b>`;
    if (c.node) return `<div class="lc node-c" data-id="${id}">${icon(c.icon)}${nm}</div>`;
    if (c.zone) return `<div class="lc zone-c ${c.wide ? 'wide' : ''} ${c.max === 1 ? 'one' : ''}" data-id="${id}" data-z="${id}" role="button" tabindex="0" aria-label="${esc(tr(c.name))}">${nm}${c.sub ? `<small>${esc(tr(c.sub))}</small>` : ''}<div class="hold"></div></div>`;
    if (c.switch) return `<div class="lc sw-c ${c.small ? 'small' : ''} ${c.options.length > 3 || tr(c.name).split(/\s/).some(w => w.length > 12) ? 'long' : ''}" data-id="${id}">${icon(c.icon)}${nm}<div class="sw" role="group" aria-label="${esc(tr(c.name))}">${c.options.map(o => `<button data-sw="${id}" data-v="${o.v}">${esc(tr(o.name))}</button>`).join('')}</div></div>`;
    if (c.cycle) return `<button class="lc cy-c" data-id="${id}" data-cy="${id}">${icon(c.icon)}${nm}<span class="cy"></span></button>`;
    if (c.flag) return `<button class="lc fl-c ${c.log ? 'logline' : ''}" data-id="${id}" data-fl="${id}" aria-pressed="false">${c.icon ? icon(c.icon) : ''}<span class="fl-t">${nm}${c.code.map(x => `<code>${esc(tr(x))}</code>`).join('')}</span><i class="flag">🚩</i></button>`;
    return sliderHTML(c);
  };

  const rows = wave.scene.length, big = !wave.meter && !wave.note && !all.some(c => c.slider) && (rows === 1 || (rows === 2 && !items.length)); // room for bigger parts
  root.innerHTML = `<section class="lab t-${wave.template} ${big ? 'big' : ''}" data-wave="${wave.id}">
    <div class="top"><button class="icon" data-quit aria-label="${T('Leave the lab', 'Keluar dari makmal')}">✕</button>${boss ? `<span class="boss-mini">${foe}</span>` : ''}<h1>${boss ? `${T('Boss phase 1', 'Boss fasa 1')}: ${esc(tr(wave.title))}` : esc(tr(wave.title))}</h1>${total > 1 ? `<span class="waves" role="img" aria-label="${T('Wave', 'Pusingan')} ${index + 1}/${total}">${Array.from({ length: total }, (_, i) => `<i class="${i < index ? 'done' : i === index ? 'on' : ''}"></i>`).join('')}</span>` : ''}</div>
    <div class="coach"><div class="bud"></div><div class="talk"><div class="defbox" aria-live="polite"></div></div></div>
    ${wave.note ? `<div class="lab-note"><b>${esc(tr(wave.note.title))}</b>${wave.note.lines.map(x => `<span>${esc(tr(x))}</span>`).join('')}</div>` : ''}
    <div class="board"><svg class="wires" aria-hidden="true"></svg>${wave.scene.map(r => `<div class="lr ${r.stack ? 'stack' : ''} ${r.list ? 'list' : ''}" style="--n:${r.cells.length}">${r.cells.map(cell).join('')}</div>`).join('')}<div class="fxs" aria-hidden="true"></div></div><div class="strip"></div>
    ${wave.meter ? `<div class="meter"><b>${esc(tr(wave.meter.name))}: <span>0 min</span></b><div class="bar"><i></i></div><small>${esc(tr(wave.meter.goal))} · Slide 96</small></div>` : ''}
    ${items.length ? `<div class="tray" data-z="" aria-label="${T('Cards', 'Kad')}"></div>` : ''}
    <div class="lab-go"><button class="btn bad big" data-run>▶ ${esc(tr(wave.run))}</button><small class="need"></small></div></section>`;
  const box = $('.lab', root), board = $('.board', root), fxs = $('.fxs', root), tray = $('.tray', root), say = $('.defbox', root), run = $('[data-run]', root);
  const buddy = new Buddy($('.bud', root), { onPoke: hint });
  const at = id => board.querySelector(`[data-id="${id}"]`);
  const brief = () => { say.className = 'defbox'; say.innerHTML = `${intro ? `<b>${esc(intro)}</b> ` : ''}${esc(tr(wave.task))}${how ? `<small>${how}</small>` : ''}`; };
  brief();

  /* --- cards and places --- */
  const toks = {};
  const place = (id, zone) => {
    if (busy || done) return;
    const z = zones.find(x => x.zone === zone);
    if (z?.max === 1) items.forEach(o => { if (o.id !== id && setup[o.id] === zone) { setup[o.id] = null; tray.append(toks[o.id]); } });
    setup[id] = zone || null; (zone ? $('.hold', at(zone)) : tray).append(toks[id]); pick(null); sfx('tap'); changed();
  };
  const pick = id => { sel = id; Object.entries(toks).forEach(([k, t]) => { t.classList.toggle('sel', k === id); t.setAttribute('aria-pressed', k === id); }); box.classList.toggle('armed', !!id); };
  items.forEach(i => {
    const t = toks[i.id] = el(`<button class="tok card" data-id="${i.id}" aria-pressed="false">${icon(i.icon)}<span>${esc(tr(i.name))}</span></button>`); tray.append(t);
    draggable(t, { over: '[data-z]', drop: z => place(i.id, z.dataset.z), tap: () => { if (busy || done) return; if (sel && sel !== i.id && setup[i.id]) return place(sel, setup[i.id]); sfx('tap'); pick(sel === i.id ? null : i.id); } });
  });
  $$('[data-z]', root).forEach(z => {
    z.addEventListener('click', () => sel && place(sel, z.dataset.z));
    z.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === z) { e.preventDefault(); if (sel) { const k = sel; place(k, z.dataset.z); const rest = $('.tok', tray); (rest || run).focus(); } } });
  });

  /* --- switches, locks, flags and sliders --- */
  board.addEventListener('click', e => {
    if (busy || done) return;
    const s = e.target.closest('[data-sw]'), c = e.target.closest('[data-cy]'), f = e.target.closest('[data-fl]');
    if (s) setup[s.dataset.sw] = s.dataset.v;
    else if (c) { const o = all.find(x => x.cycle === c.dataset.cy).options, i = o.findIndex(x => x.v === setup[c.dataset.cy]); setup[c.dataset.cy] = o[(i + 1) % o.length].v; }
    else if (f) setup[f.dataset.fl] = !setup[f.dataset.fl];
    else return;
    sfx('tap'); changed();
  });
  $$('input[type=range]', board).forEach(r => r.addEventListener('input', () => { if (busy || done) return; setup[r.dataset.sl] = Number(r.value); changed(); }));

  function draw() {
    $$('[data-sw]', board).forEach(b => { const on = setup[b.dataset.sw] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $$('[data-cy]', board).forEach(b => { const c = all.find(x => x.cycle === b.dataset.cy), o = c.options.find(x => x.v === setup[c.cycle]); $('.cy', b).innerHTML = labIcon(o.icon); b.setAttribute('aria-label', `${tr(c.name)}: ${tr(o.name)}. ${T('Tap to change.', 'Ketik untuk menukar.')}`); });
    $$('[data-fl]', board).forEach(b => { b.classList.toggle('on', setup[b.dataset.fl]); b.setAttribute('aria-pressed', setup[b.dataset.fl]); });
    all.filter(c => c.slider).forEach(c => drawSlider(at(c.slider), c, setup[c.slider]));
    run.disabled = busy || !ready(wave, setup); $('.need', root).textContent = !busy && run.disabled ? (items.length ? T('Place all the cards first.', 'Letak semua kad dahulu.') : T('Flag one first.', 'Tandakan satu dahulu.')) : '';
  }
  function changed() { clean(); buddy.set('idle'); brief(); run.innerHTML = `▶ ${esc(tr(wave.run))}`; draw(); wires(); }
  function clean() { fxs.innerHTML = ''; strip().innerHTML = ''; links = {}; $$('.hacked,.safe,.cracked,.wrongc,.guilty', board).forEach(x => x.classList.remove('hacked', 'safe', 'cracked', 'wrongc', 'guilty')); meter(0); }

  /* --- links between the parts --- */
  let links = {};
  const centre = e => { const b = board.getBoundingClientRect(), r = e.getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2]; };
  function wires() {
    const svg = $('.wires', board); svg.setAttribute('width', board.clientWidth); svg.setAttribute('height', board.clientHeight);
    svg.innerHTML = (wave.links || []).filter(k => !k.needs || matches(k.needs, setup)).map(k => {
      const [x1, y1] = centre(at(k.a)), [x2, y2] = centre(at(k.b)), state = links[k.id] || (k.blockedBy && matches(k.blockedBy, setup) ? 'blocked' : '');
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, badge = { blocked: '🔒', cut: '✂️' }[state];
      return `<path class="w0" d="M${x1} ${y1}L${x2} ${y2}"/><path class="w1 ${state}" d="M${x1} ${y1}L${x2} ${y2}"/>${badge ? `<text x="${mx}" y="${my + 7}" text-anchor="middle" font-size="20">${badge}</text>` : ''}`;
    }).join('');
  }
  function meter(v) { if (!wave.meter) return; const m = $('.meter', root), p = Math.min(100, (v / wave.meter.max) * 100); $('i', m).style.width = p + '%'; $('span', m).textContent = `${v} min`; m.classList.toggle('over', v > wave.meter.max); }

  /* --- the attack --- */
  const ok = () => alive && box.isConnected;
  async function fly(node, a, b, ms) {
    const [x2, y2] = centre(b), [x1, y1] = a ? centre(a) : [x2, y2];
    node.style.transform = `translate(${x2}px,${y2}px)`;
    if (reduced() || !a) return wait(ms);
    const h = x1 === x2 && y1 === y2 ? 0 : Math.min(34, Math.hypot(x2 - x1, y2 - y1) * 0.18);
    const an = node.animate([{ transform: `translate(${x1}px,${y1}px)` }, { transform: `translate(${(x1 + x2) / 2}px,${(y1 + y2) / 2 - h}px)`, easing: 'ease-in' }, { transform: `translate(${x2}px,${y2}px)` }], { duration: ms, easing: 'ease-out' });
    await Promise.race([an.finished.catch(() => {}), new Promise(r => setTimeout(r, ms + 400))]);
  }
  let floats = []; // the space each label takes, so that labels never cover each other
  const float = (id, text, cls = '') => {
    if (innerWidth <= 760) return void strip().append(el(`<span class="leak ${cls}">${esc(text)}</span>`)); // no room on the board of a phone
    const [x] = centre(at(id)), w = board.clientWidth; let y = at(id).getBoundingClientRect().top - board.getBoundingClientRect().top + 12;
    const f = el(`<span class="leak ${cls}">${esc(text)}</span>`); fxs.append(f); const half = f.offsetWidth / 2 + 4;
    const l = Math.max(half, Math.min(w - half, x)), h = f.offsetHeight + 4;
    while (floats.some(o => Math.abs(o.l - l) < o.half + half && Math.abs(o.y - y) < h)) y += h;
    floats.push({ l, half, y }); f.style.left = l + 'px'; f.style.top = y + 'px';
  };
  const stamp = (id, good, text) => { const [x] = centre(at(id)), y = at(id).getBoundingClientRect().bottom - board.getBoundingClientRect().top; fxs.append(el(`<span class="stamp ${good ? 'y' : 'n'}" style="left:${Math.max(52, Math.min(board.clientWidth - 52, x))}px;top:${y}px">${text}</span>`)); };

  async function play(event, rule) {
    floats = []; strip().innerHTML = '';
    say.className = 'defbox'; say.innerHTML = `<b>${event.friend ? '📦' : '⚠️'} ${esc(tr(event.name))}</b>`;
    if (event.cut) { links[event.cut] = 'cut'; (rule.open || []).forEach(k => { links[k] = 'open'; }); wires(); sfx('boom'); await wait(500); if (!ok()) return; }
    const key = event.iconOf ? setup[event.iconOf] : null, path = rule.path || event.path;
    const pk = el(`<span class="packet ${event.friend ? 'friend' : 'evil'}">${key ? `<span class="keyed">${labIcon('key')}<i class="k-${key}"></i></span>` : icon(event.icon)}${event.label ? `<code>${esc(tr2(event.label))}</code>` : ''}</span>`);
    fxs.append(pk);
    const step = path.length > 6 ? 230 : path.length > 3 ? 430 : 560; let prev = null;
    for (const [i, id] of path.entries()) {
      await fly(pk, prev && at(prev), at(id), i ? step : 260); if (!ok()) return; prev = id;
      (rule.text || []).filter(t => t.at === id).forEach(t => float(id, tr2(t.t), rule.ok ? 'y' : 'n'));
      if (rule.crack?.includes(id)) { at(id).classList.add('cracked'); sfx('hit'); await wait(140); } else if (i && i < path.length - 1) sfx('step');
      if (!ok()) return;
    }
    (rule.text || []).filter(t => !path.includes(t.at)).forEach(t => float(t.at, tr2(t.t), rule.ok ? 'y' : 'n'));
    const end = rule.end || (rule.ok ? 'ok' : 'lost'), last = path.at(-1), word = { block: T('BLOCKED', 'DIHALANG'), hack: T('HACKED!', 'DIGODAM!'), ok: '✓', lost: '✗', loop: T('LOOP!', 'LOOP!'), log: T('LOGGED', 'DIREKOD'), damage: T('DAMAGED!', 'ROSAK!'), power: T('POWER LOST!', 'KUASA HILANG!'), bad: T('BAD DATA!', 'DATA ROSAK!'), open: T('EXPOSED!', 'TERDEDAH!'), stolen: T('STOLEN!', 'DICURI!'), read: T('READ!', 'DIBACA!'), safe: T('SAFE', 'SELAMAT') }[rule.stamp || end], where = rule.stampAt || last;
    at(last).classList.add(rule.ok ? 'safe' : end === 'hack' ? 'hacked' : 'wrongc'); if (rule.mark) at(rule.mark)?.classList.add(rule.ok ? 'wrongc' : 'hacked');
    if (rule.ok) path.forEach(id => at(id).matches('.sw-c') && at(id).classList.add('safe')); else guilty(event, rule);
    stamp(where, rule.ok, word); pk.classList.add(end === 'block' ? 'bounce' : end === 'lost' || end === 'loop' ? 'drop' : 'land');
    if (rule.meter != null) meter(rule.meter);
    const [cx, cy] = centre(at(last)), r0 = at(last).getBoundingClientRect(); pk.style.transition = 'transform .25s'; pk.style.transform = `translate(${cx - r0.width / 2 + 6}px,${cy - r0.height / 2 + 6}px)`; pk.classList.add('parked'); // park it on the corner, so the label stays readable
    sfx(rule.ok ? 'good' : end === 'hack' ? 'boom' : 'bad'); if (end === 'hack') { board.classList.add('quake'); setTimeout(() => board.classList.remove('quake'), 500); }
    buddy.set(rule.ok ? 'happy' : 'shocked'); if (rule.ok) buddy.act('jump');
    say.className = `defbox ${rule.ok ? 'y' : 'n'}`; say.innerHTML = `${esc(tr(rule.say))} ${slideTag(rule)}`;
  }

  // Marks the choices that let this attack through, so the player knows what to change.
  function guilty(event, rule) {
    const keys = r => Object.keys(r.when || {}).flatMap(k => (k === 'same' ? r.when.same : [k])), list = keys(rule).length ? keys(rule) : event.rules.flatMap(keys);
    const best = [...wave.wins].sort((a, b) => Object.keys(a).filter(k => a[k] !== setup[k]).length - Object.keys(b).filter(k => b[k] !== setup[k]).length)[0];
    new Set(list.filter(k => setup[k] !== best[k])).forEach(k => { const place = k in toks ? setup[k] || best[k] : k, e = place && at(place); e?.classList.remove('safe'); e?.classList.add('guilty'); });
  }

  async function start() {
    if (busy || done) return; busy = true; pick(null); clean(); wires(); buddy.hush(); box.classList.add('running'); draw();
    box.scrollIntoView({ block: 'start', behavior: 'auto' }); scrollTo(0, 0);
    const r = evaluate(wave, setup);
    for (const [i, { event, rule }] of r.events.entries()) {
      await play(event, rule); if (!ok()) return;
      if (!rule.ok) {
        fails++; busy = false; box.classList.remove('running'); buddy.set('sad', 3000); run.innerHTML = `↻ ${T('Change it and try again', 'Ubah dan cuba lagi')}`; draw(); run.focus({ preventScroll: true });
        if (fails >= 2) buddy.say(T('Click me for a hint!', 'Klik saya untuk petunjuk!'), 4000); return;
      }
      if (i < r.events.length - 1) { await wait(reduced() ? 900 : 1500); if (!ok()) return; fxs.innerHTML = ''; }
    }
    done = true; busy = false; box.classList.remove('running'); box.classList.add('won'); buddy.set('laugh'); sfx('win');
    const b = board.getBoundingClientRect(); confetti(b.left + b.width / 2, b.top + b.height / 2, 50, 8);
    run.className = 'btn go big'; run.disabled = false; run.innerHTML = index + 1 < total ? `▶ ${T('Next wave', 'Pusingan seterusnya')}` : boss ? `⚔️ ${T('Fight the boss', 'Lawan boss')}` : `⭐ ${T('Finish the lab', 'Tamatkan makmal')}`;
    run.onclick = () => { stop(); onWin({ fails }); }; run.focus({ preventScroll: true });
  }

  function hint() {
    if (busy || done) return false;
    const d = firstDifference(wave, setup); sfx('giggle'); buddy.set('happy', 1500); buddy.act('wave');
    if (!d) { buddy.say(T('It looks good. Press the red button!', 'Nampak bagus. Tekan butang merah!')); return true; }
    const it = items.find(i => i.id === d.id), c = all.find(x => cellId(x) === d.id), z = zones.find(x => x.zone === d.value), o = c?.options?.find(x => x.v === d.value);
    buddy.say(it ? (z ? T(`Put "${tr(it.name)}" in "${tr(z.name)}".`, `Letak "${tr(it.name)}" di "${tr(z.name)}".`) : T(`We do not need "${tr(it.name)}".`, `Kita tidak perlukan "${tr(it.name)}".`))
      : c.flag ? (d.value ? T(`Look at "${tr(c.name)}" again.`, `Lihat "${tr(c.name)}" sekali lagi.`) : T(`"${tr(c.name)}" looks normal to me.`, `"${tr(c.name)}" nampak biasa.`))
      : c.slider ? (setup[d.id] < d.value ? T('Make it a little more relaxed.', 'Longgarkan sedikit.') : T('Make it a little more strict.', 'Ketatkan sedikit.'))
      : T(`For "${tr(c.name)}", choose "${tr(o.name)}".`, `Untuk "${tr(c.name)}", pilih "${tr(o.name)}".`), 6000);
    return true;
  }

  const stop = () => { alive = false; ro.disconnect(); };
  root._stop = stop; run.onclick = start; $('[data-quit]', root).onclick = () => { stop(); onQuit ? onQuit() : go('map'); };
  const ro = new ResizeObserver(() => { if (!board.isConnected) return ro.disconnect(); if (!busy && !done) wires(); }); ro.observe(board);
  clean(); draw(); wires();
}
const tr2 = t => (typeof t === 'string' ? t : tr(t));

/* ---------- The threshold slider ---------- */
const sliderHTML = c => `<div class="lc sl-c" data-id="${c.slider}"><svg viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true"></svg>
  <div class="sl-n"><span class="a"><i></i>${esc(tr(c.a.name))}: <b></b></span><span class="b"><i></i>${esc(tr(c.b.name))}: <b></b></span></div>
  <input type="range" data-sl="${c.slider}" min="${c.min}" max="${c.max}" step="1" aria-label="${esc(tr(c.name))}"><div class="sl-e"><span>${esc(tr(c.low))}</span><em>${esc(tr(c.note))}</em><span>${esc(tr(c.high))}</span></div></div>`;
function drawSlider(e, c, v) {
  const k = v - c.min, n = c.a.v.length - 1, top = Math.max(...c.a.v, ...c.b.v), X = i => 8 + (i / n) * 284, Y = y => 112 - (y / top) * 102, line = a => a.map((y, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(y)}`).join('');
  $('svg', e).innerHTML = `<path class="ca" d="${line(c.a.v)}"/><path class="cb" d="${line(c.b.v)}"/><path class="cx" d="M${X(k)} 4V116"/>`;
  $('.a b', e).textContent = c.a.v[k] + '%'; $('.b b', e).textContent = c.b.v[k] + '%'; const r = $('input', e); r.value = v; r.setAttribute('aria-valuetext', `Type I ${c.a.v[k]}%, Type II ${c.b.v[k]}%`);
}

/* ---------- A full lab: all waves, then the reward ---------- */
export function labMode(root, { level, first }) {
  const l = D.levels[level], lab = l.lab, xp0 = S.xp, coins0 = S.coins; let i = 0, fails = 0;
  const next = () => {
    if (i >= lab.waves.length) return finish();
    playWave(root, {
      level, wave: lab.waves[i], index: i, total: lab.waves.length, intro: first && i === 0 ? T('Help! Someone is attacking our network!', 'Tolong! Ada orang menyerang rangkaian kita!') : '',
      onWin: r => { fails += r.fails; i++; document.querySelector('#app').scrollTo?.(0, 0); scrollTo(0, 0); next(); },
    });
  };
  const finish = () => {
    const st = fails === 0 ? 3 : fails <= 2 ? 2 : 1, p = lv(level), isNew = !p.lab, hatched = [];
    p.lab = Math.max(p.lab, st); if (isNew) lab.reward.forEach(id => { learn(id); if (learn(id)) hatched.push(id); });
    save(); touchStreak(); addCoins(isNew ? 25 : 10); addXP(isNew ? 40 : 15); emit('check');
    victory(root, { st, xp0, coins0, hatched, tries: fails, title: T('Defense Lab complete!', 'Defense Lab selesai!'), again: { level, mode: 'lab' }, toMap: first });
  };
  next();
}
