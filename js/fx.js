// Sound effects (WebAudio), confetti, falling coins, toasts.
import { S, $, el, reduced, addCoins, save, emit, T } from './core.js';

let ctx;
function tone(freq, t0, dur, type = 'triangle', vol = 0.12, slide = 0) {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.03);
}
const SFX = {
  tap: () => tone(520, 0, 0.07, 'triangle', 0.07),
  good: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.08, 0.16)),
  bad: () => { tone(220, 0, 0.18, 'sawtooth', 0.06, -90); tone(160, 0.12, 0.25, 'sawtooth', 0.06, -70); },
  hit: () => tone(180, 0, 0.14, 'square', 0.07, -120),
  coin: () => { tone(988, 0, 0.07, 'square', 0.05); tone(1319, 0.06, 0.16, 'square', 0.05); },
  giggle: () => [700, 880, 760, 940].forEach((f, i) => tone(f, i * 0.07, 0.07, 'sine', 0.1)),
  growl: () => tone(130, 0, 0.35, 'sawtooth', 0.07, -50),
  hatch: () => [440, 587, 740, 988].forEach((f, i) => tone(f, i * 0.09, 0.2, 'sine', 0.12)),
  win: () => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.22)),
  lose: () => [392, 349, 311, 262].forEach((f, i) => tone(f, i * 0.18, 0.28, 'triangle', 0.09)),
  boom: () => { tone(120, 0, 0.5, 'sawtooth', 0.12, -90); tone(70, 0.05, 0.6, 'square', 0.08, -40); },
  step: () => tone(330, 0, 0.05, 'sine', 0.05),
  tick: () => tone(900, 0, 0.04, 'square', 0.03),
};
export function sfx(name) {
  if (S.mute) return;
  try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); SFX[name]?.(); } catch { /* no audio on this device */ }
}

/* Confetti on one shared canvas */
let cv, bits = [], raf = 0;
const COL = ['#FFB627', '#FF5C6C', '#4BB8F0', '#6CC04A', '#A98BF0', '#FF8FC2'];
export function confetti(x = innerWidth / 2, y = innerHeight / 3, n = 90, power = 9) {
  if (reduced()) return;
  cv ||= $('#confetti'); cv.width = innerWidth; cv.height = innerHeight;
  for (let i = 0; i < Math.min(n, 140); i++) {
    const a = Math.random() * Math.PI * 2, v = power * (0.35 + Math.random());
    bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * 0.6, r: Math.random() * 6, s: 5 + Math.random() * 7, c: COL[i % 6], star: i % 4 === 0, life: 110 + Math.random() * 40 });
  }
  if (!raf) raf = requestAnimationFrame(frame);
}
function frame() {
  const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height);
  bits = bits.filter(b => b.life-- > 0 && b.y < cv.height + 20);
  for (const b of bits) {
    b.x += b.vx; b.y += b.vy; b.vy += 0.28; b.vx *= 0.985; b.r += 0.12;
    c.save(); c.translate(b.x, b.y); c.rotate(b.r); c.globalAlpha = Math.min(1, b.life / 30); c.fillStyle = b.c;
    if (b.star) { c.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? b.s * 0.45 : b.s; c.lineTo(Math.sin(i * Math.PI / 5) * q, -Math.cos(i * Math.PI / 5) * q); } c.fill(); }
    else c.fillRect(-b.s / 2, -b.s / 3, b.s, b.s * 0.66);
    c.restore();
  }
  raf = bits.length ? requestAnimationFrame(frame) : (c.clearRect(0, 0, cv.width, cv.height), 0);
}

/* Coins fall inside a host element. Tap them to collect. */
export function coinRain(host, n = 4, value = 2) {
  n = Math.min(n, 12 - host.querySelectorAll('.coin').length);
  for (let i = 0; i < n; i++) {
    const c = el(`<button class="coin" aria-label="${T('Collect coin', 'Kutip syiling')}" style="left:${14 + Math.random() * 68}%;--d:${(i * 0.12).toFixed(2)}s;--land:${58 + Math.random() * 24}%"><span>¢</span></button>`);
    const take = e => {
      e?.stopPropagation(); if (c.dataset.done) return; c.dataset.done = 1;
      S.stats.caught++; addCoins(value); sfx('coin'); emit('check');
      c.classList.add('got'); c.insertAdjacentHTML('beforeend', `<b>+${value}</b>`); setTimeout(() => c.remove(), 450);
    };
    c.addEventListener('pointerdown', take); c.addEventListener('click', take);
    host.append(c); setTimeout(() => { if (!c.dataset.done) { c.classList.add('fade'); setTimeout(() => c.remove(), 400); } }, 9000);
  }
  save();
}

// News (trophies, streaks, new creatures) waits in a line: one message at a time, and never over a dialog.
// An answer to something the player just tapped (now = true) shows at once.
let line = [], showing = null;
export function toast(html, icon = '', now = true) { if (now) showing?.remove(), showing = null, line.unshift([html, icon]); else line.push([html, icon]); nextToast(); }
export const dropToasts = () => { line = []; showing?.remove(); showing = null; };
function nextToast() {
  if (showing || !line.length) return;
  if ($('#modals .modal')) return void setTimeout(nextToast, 500);
  const [html, icon] = line.shift(), t = showing = el(`<div class="toast" role="status">${icon ? `<span class="t-ico">${icon}</span>` : ''}<span>${html}</span></div>`);
  $('#toasts').append(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => { t.remove(); if (showing === t) showing = null; nextToast(); }, 350); }, line.length ? 1900 : 3200);
}

/* One modal at a time, with focus handling */
export function modal(html, { cls = '', onClose, closable = true } = {}) {
  closeModal(true);
  const back = document.activeElement;
  const m = el(`<div class="modal ${cls}" role="dialog" aria-modal="true"><div class="sheet" tabindex="-1">${closable ? `<button class="x" data-close aria-label="${T('Close', 'Tutup')}">✕</button>` : ''}${html}</div></div>`);
  m._close = () => { document.removeEventListener('keydown', key); m.remove(); back?.focus?.({ preventScroll: true }); onClose?.(); };
  const key = e => {
    if (e.key === 'Escape' && closable) m._close();
    if (e.key === 'Tab') { const f = [...m.querySelectorAll('button:not([disabled]),select,input,a[href]')]; if (!f.length) return; if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); } }
  };
  document.addEventListener('keydown', key);
  m.addEventListener('click', e => { if (closable && (e.target === m || e.target.closest('[data-close]'))) m._close(); });
  $('#modals').append(m); m.querySelector('.sheet').focus({ preventScroll: true });
  return m;
}
export function closeModal(silent) { const m = $('#modals .modal'); if (!m) return; if (silent) { m.remove(); } else m._close(); }
