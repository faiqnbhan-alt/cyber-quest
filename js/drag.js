// Tap or drag: sort creatures into groups, and put creatures in order.
import { T, $, $$, el, esc, shuffle } from './core.js';
import { neutralCreature } from './art.js';
import { sfx } from './fx.js';

// Makes an element draggable. A short press counts as a tap.
export function draggable(node, { drop, tap, over }) {
  let sx, sy, ghost, hot;
  const find = e => { const t = document.elementFromPoint(e.clientX, e.clientY)?.closest(over); return t || null; };
  node.addEventListener('pointerdown', e => {
    if (e.button || node.dataset.lock) return; sx = e.clientX; sy = e.clientY; try { node.setPointerCapture(e.pointerId); } catch { /* old browser */ }
    const move = ev => {
      if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 8) return;
      if (!ghost) { ghost = node.cloneNode(true); ghost.classList.add('ghost'); ghost.classList.add('tok'); document.body.append(ghost); node.classList.add('lifted'); }
      ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
      const t = find(ev); if (t !== hot) { hot?.classList.remove('over'); t?.classList.add('over'); hot = t; }
      if (ev.clientY > innerHeight - 60) scrollBy(0, 9); else if (ev.clientY < 110) scrollBy(0, -9);
    };
    const end = ev => {
      node.removeEventListener('pointermove', move); node.removeEventListener('pointerup', end); node.removeEventListener('pointercancel', end);
      const was = ghost; ghost?.remove(); ghost = null; node.classList.remove('lifted'); hot?.classList.remove('over'); hot = null;
      if (was && ev.type === 'pointerup') { node.dataset.moved = 1; setTimeout(() => delete node.dataset.moved, 60); const t = find(ev); if (t) drop(t); }
    };
    node.addEventListener('pointermove', move); node.addEventListener('pointerup', end); node.addEventListener('pointercancel', end);
  });
  node.addEventListener('click', e => { e.stopPropagation(); if (!node.dataset.moved && !node.dataset.lock) tap(); });
}

const token = (text, i) => { const b = el(`<button class="tok">${neutralCreature(i)}<span>${esc(text)}</span></button>`); b._t = text; return b; };

export function sortUI(zone, q, done) {
  zone.innerHTML = `<p class="help">${T('Drag each creature to its home. Or tap a creature, then tap a home.', 'Seret setiap makhluk ke rumahnya. Atau ketik makhluk, kemudian ketik rumah.')}</p><div class="tray"></div><div class="bins">${q.groups.map((g, i) => `<div class="bin" data-i="${i}" role="button" tabindex="0"><b>${esc(g.name)}</b></div>`).join('')}</div><button class="btn go big check" disabled>${T('Check', 'Semak')}</button>`;
  const tray = $('.tray', zone), bins = $$('.bin', zone), box = $('.bins', zone), check = $('.check', zone);
  let sel = null; const items = shuffle(q.groups.flatMap(g => g.items)).map(token);
  const select = t => { sel?.classList.remove('sel'); sel = t; t?.classList.add('sel'); box.classList.toggle('armed', !!t); };
  const put = (t, where) => { where.append(t); select(null); sfx('tap'); check.disabled = tray.children.length > 0; };
  items.forEach(t => { tray.append(t); draggable(t, { over: '.bin,.tray', drop: w => put(t, w), tap: () => (sel === t ? select(null) : select(t)) }); });
  bins.forEach(b => { b.onclick = () => sel && put(sel, b); b.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === b && sel) { e.preventDefault(); put(sel, b); } }; });
  tray.onclick = () => sel && put(sel, tray);
  const lock = () => { items.forEach(t => { t.dataset.lock = 1; }); check.hidden = true; };
  check.onclick = () => {
    const bad = []; lock();
    items.forEach(t => { const g = q.groups[t.parentElement.dataset.i], ok = g.items.includes(t._t); t.classList.add(ok ? 'ok' : 'no'); if (!ok) bad.push([t._t, g.name]); });
    done(!bad.length, bad);
  };
  return { lock, hint() { const g0 = t => q.groups.findIndex(g => g.items.includes(t._t)); const t = items.find(t => t.parentElement.dataset.i !== String(g0(t))); if (!t) return T('It looks good to me. Press Check!', 'Nampak betul. Tekan Semak!'); put(t, bins[g0(t)]); return T(`"${t._t}" goes to ${q.groups[g0(t)].name}.`, `"${t._t}" pergi ke ${q.groups[g0(t)].name}.`); } };
}

export function orderUI(zone, q, done) {
  zone.innerHTML = `<p class="help">${T('Tap the creatures in the right order, first to last. Tap again to take one back.', 'Ketik makhluk mengikut urutan, dari pertama hingga akhir. Ketik semula untuk mengeluarkannya.')}</p><div class="slots">${q.steps.map((_, i) => `<div class="slot" data-i="${i}"><b>${i + 1}</b></div>`).join('')}</div><div class="tray"></div><button class="btn go big check" disabled>${T('Check', 'Semak')}</button>`;
  const tray = $('.tray', zone), slots = $$('.slot', zone), check = $('.check', zone); let mix = shuffle(q.steps);
  if (mix.every((s, i) => s === q.steps[i])) mix = [...mix.slice(1), mix[0]];
  const items = mix.map(token), inside = s => $('.tok', s), update = () => { check.disabled = tray.children.length > 0; };
  const put = (t, w) => { sfx('tap'); if (w.classList.contains('slot')) { const o = inside(w); if (o && o !== t) t.parentElement.append(o); } w.append(t); update(); };
  items.forEach(t => { tray.append(t); draggable(t, { over: '.slot,.tray', drop: w => put(t, w), tap: () => put(t, t.parentElement === tray ? slots.find(s => !inside(s)) : tray) }); });
  const lock = () => { items.forEach(t => { t.dataset.lock = 1; }); check.hidden = true; };
  check.onclick = () => { const bad = []; lock(); slots.forEach((s, i) => { const t = inside(s), ok = t._t === q.steps[i]; t.classList.add(ok ? 'ok' : 'no'); if (!ok) bad.push([i, t._t]); }); done(!bad.length, bad); };
  return { lock, hint() { const i = slots.findIndex((s, k) => inside(s)?._t !== q.steps[k]); if (i < 0) return T('It looks good to me. Press Check!', 'Nampak betul. Tekan Semak!'); put(items.find(t => t._t === q.steps[i]), slots[i]); return T(`Number ${i + 1} is "${q.steps[i]}".`, `Nombor ${i + 1} ialah "${q.steps[i]}".`); } };
}
