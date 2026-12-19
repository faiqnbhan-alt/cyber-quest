// Level map: the buddy walks on the path from node to node.
import { S, D, T, tr, $, el, esc, lv, unlocked, megaOpen, save, go, on, revengeList, reduced, hearts } from './core.js';
import { monsterSVG, SCENE } from './art.js';
import { Buddy } from './buddy.js';
import { sfx } from './fx.js';

const stars = n => `<span class="stars" aria-label="${n}/3">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('')}</span>`;
export { stars };

// What should the player do next? Used for the one-tap button.
export function nextUp() {
  const i = D.levels.findIndex((_, k) => !lv(k).quiz);
  if (i >= 0) return { i, mode: !lv(i).lab ? 'lab' : !lv(i).mem ? 'memory' : 'quiz' };
  const a = D.levels.findIndex((_, k) => !lv(k).lab);
  if (a >= 0) return { i: a, mode: 'lab' };
  const b = D.levels.findIndex((_, k) => !lv(k).boss);
  if (b >= 0) return { i: b, mode: 'boss' };
  return { mode: 'mega' };
}

let walking = false, ro;
export function renderMap(root) {
  const N = D.levels.length, nx = nextUp(), rev = revengeList().length;
  const modeName = { lab: 'Defense Lab', memory: T('Meet the creatures', 'Kenali makhluk'), quiz: 'Monster Quiz', boss: 'Boss Battle', mega: T('Final Mega Boss', 'Mega Boss Terakhir') }[nx.mode];
  root.innerHTML = `<section class="map">
    <header class="sky"><button class="sun" aria-label="${T('Change between day and night', 'Tukar siang dan malam')}"></button>
      <span class="cloud c1">${SCENE.cloud}</span><span class="cloud c2">${SCENE.cloud}</span><span class="cloud c3">${SCENE.cloud}</span>
      <svg class="hills" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true"><path class="h1" d="M0 160 V90 Q150 10 330 84 Q470 20 640 90 Q820 6 980 80 Q1100 40 1200 84 V160Z"/><path class="h2" d="M0 160 V120 Q200 60 420 122 Q640 66 840 124 Q1040 74 1200 118 V160Z"/></svg>
      <div class="next"><button class="btn big go" data-next><small>${nx.i == null ? T('Every level', 'Semua tahap') : `${T('Level', 'Tahap')} ${nx.i + 1}: ${esc(D.levels[nx.i].name)}`}</small>▶ ${modeName}</button>
      ${rev ? `<button class="btn bad" data-rev>👹 ${T('Revenge monsters', 'Monster balas dendam')} <b class="pill">${rev}</b></button>` : ''}</div></header>
    <div class="trail"></div></section>`;
  const trail = $('.trail', root);
  const buddy = new Buddy(trail, { cls: 'walker' });

  $('.sun', root).onclick = () => { sfx('tap'); go('theme'); };
  $('[data-next]', root).onclick = () => { sfx('tap'); nx.mode === 'mega' ? go('mega') : go('play', { level: nx.i, mode: nx.mode }); };
  $('[data-rev]', root)?.addEventListener('click', () => go('revenge'));

  let pts = [], segs = [];
  const layout = () => {
    const w = trail.clientWidth; if (!w) return;
    const cols = w >= 900 ? 5 : w >= 600 ? 3 : 2, rowH = w >= 900 ? 200 : 208, pad = w >= 900 ? 50 : 8;
    pts = [];
    for (let i = 0; i <= N; i++) {
      const r = Math.floor(i / cols), k = i % cols, c = r % 2 ? cols - 1 - k : k;
      const x = i === N && cols === 5 ? w / 2 : pad + ((c + 0.5) * (w - 2 * pad)) / cols;
      pts.push([x, 92 + r * rowH + (c % 2 ? 26 : -8)]);
    }
    const H = pts.at(-1)[1] + 130; trail.style.height = H + 'px';
    const P = k => pts[Math.max(0, Math.min(N, k))];
    segs = [];
    for (let i = 0; i < N; i++) {
      const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)], f = 0.19, cl = v => Math.max(16, Math.min(w - 16, v));
      segs.push(`M${b} C${cl(b[0] + (c[0] - a[0]) * f)},${b[1] + (c[1] - a[1]) * f} ${cl(c[0] - (d[0] - b[0]) * f)},${c[1] - (d[1] - b[1]) * f} ${c}`);
    }
    trail.querySelectorAll('svg.road,.node,.deco').forEach(x => x.remove());
    const doneTo = D.levels.findIndex((_, k) => !lv(k).quiz), upto = doneTo < 0 ? N : doneTo;
    const road = el(`<svg class="road" width="${w}" height="${H}" aria-hidden="true">${segs.map(d => `<path class="r0" d="${d}"/>`).join('')}${segs.map(d => `<path class="r1" d="${d}"/>`).join('')}${segs.map((d, i) => `<path class="r2 ${i < upto ? 'on' : ''}" d="${d}"/>`).join('')}</svg>`);
    trail.prepend(road);
    // scenery between the rows
    const kinds = ['tree', 'server', 'bush', 'dish', 'tree', 'bush', 'server', 'tree'];
    for (let i = 0; i < N; i++) {
      const [a, b] = [pts[i], pts[i + 1]], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, flat = Math.abs(a[1] - b[1]) < 80;
      const x = flat ? mx : a[0] > w / 2 ? w - 24 : 24, y = flat ? my + (i % 2 ? 62 : -62) : my;
      trail.append(el(`<span class="deco d-${kinds[i % 8]}" style="left:${x}px;top:${y}px">${SCENE[kinds[i % 8]]}</span>`));
    }
    pts.forEach(([x, y], i) => {
      const mega = i === N, l = D.levels[i], open = unlocked(i), p = mega ? null : lv(i);
      const name = mega ? T('Mega Boss', 'Mega Boss') : l.name;
      const n = el(`<button class="node ${open ? '' : 'locked'} ${mega ? 'mega' : ''} ${p?.boss ? 'beaten' : ''}" style="left:${x}px;top:${y}px" data-i="${i}" aria-label="${mega ? '' : T('Level', 'Tahap') + ' ' + (i + 1) + ': '}${esc(name)}${open ? '' : ', ' + T('locked', 'berkunci')}">
        <span class="disc">${monsterSVG(mega ? 'actor' : l.monster.art)}${open ? '' : `<span class="lock">${SCENE.lock}</span>`}${p?.boss ? '<span class="crownlet">👑</span>' : ''}</span>
        <span class="tag">${mega ? '★' : i + 1}. ${esc(name)}${!mega && open ? stars(p.quiz) : ''}</span></button>`);
      n.onclick = () => (open ? walkTo(i) : lockInfo(i, n));
      trail.append(n);
    });
    place(Math.min(S.pos, N));
  };
  const place = i => { const [x, y] = pts[i]; buddy.el.style.transform = `translate(${x}px,${y}px)`; };

  function lockInfo(i, n) {
    sfx('bad'); n.classList.remove('shake'); void n.offsetWidth; n.classList.add('shake');
    const left = D.levels.filter((_, k) => !lv(k).quiz).length;
    buddy.set('shocked', 1800);
    go('locked', i === N
      ? T(`Win the Monster Quiz in all ${N} levels to open the Mega Boss. You have ${left} left.`, `Menangi Monster Quiz dalam semua ${N} tahap untuk membuka Mega Boss. Tinggal ${left} lagi.`)
      : T(`Win the Monster Quiz in level ${i}, "${D.levels[i - 1].name}", to open this level.`, `Menangi Monster Quiz tahap ${i}, "${D.levels[i - 1].name}", untuk membuka tahap ini.`));
  }

  async function walkTo(i) {
    if (walking) return; walking = true; sfx('tap'); buddy.hush();
    const from = Math.min(S.pos, N);
    if (from !== i && !reduced()) {
      const dir = i > from ? 1 : -1, list = [];
      for (let k = from; k !== i; k += dir) list.push(dir > 0 ? [k, false] : [k - 1, true]);
      const paths = $('svg.road', trail).querySelectorAll('.r1');
      const lens = list.map(([k]) => paths[k].getTotalLength()), total = lens.reduce((a, b) => a + b, 0), ms = Math.min(1700, 380 + total * 1.7);
      buddy.el.classList.add('walking'); let st = 0;
      await new Promise(done => {
        const t0 = performance.now();
        const stepFn = now => {
          if (!buddy.el.isConnected) return done();
          const u = Math.min(1, Math.max(0, (now - t0) / ms)); let dist = total * (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2), j = 0;
          while (j < lens.length - 1 && dist > lens[j]) dist -= lens[j++];
          const [k, back] = list[j], p = paths[k].getPointAtLength(back ? lens[j] - Math.min(dist, lens[j]) : dist);
          buddy.el.style.transform = `translate(${p.x}px,${p.y}px)`;
          if (Math.floor(u * 9) > st) { st++; sfx('step'); }
          u < 1 ? requestAnimationFrame(stepFn) : done();
        };
        requestAnimationFrame(stepFn);
        setTimeout(done, ms + 600); // safety when the tab is in the background
      });
      buddy.el.classList.remove('walking');
    }
    S.pos = i; save(); walking = false;
    if (!buddy.el.isConnected) return;
    place(i); buddy.act('jump');
    i === N ? go('megaInfo') : go('level', i);
  }

  layout();
  ro?.disconnect(); ro = new ResizeObserver(() => { if (!trail.isConnected) return ro.disconnect(); if (trail.clientWidth !== ro.w) { ro.w = trail.clientWidth; layout(); } }); ro.w = trail.clientWidth; ro.observe(trail);

  // Show the corner buddy only when the walking buddy is off screen
  const io = new IntersectionObserver(([e]) => { if (!trail.isConnected) return io.disconnect(); document.body.classList.toggle('walker-visible', e.isIntersecting); }, { threshold: 0.3 });
  io.observe(buddy.btn);
  setTimeout(() => { if (!buddy.el.isConnected) return; const n = trail.querySelector(`.node[data-i="${Math.min(S.pos, N)}"]`); const r = n?.getBoundingClientRect(); if (r && r.bottom > innerHeight - 90) n.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' }); }, 60);
  if (hearts() === 0) buddy.say(T('We have no hearts. Read a lesson to get them back!', 'Hati dah habis. Baca pelajaran untuk dapatkan semula!'), 6000);
  return buddy;
}
