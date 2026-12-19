// The study buddy: moods, speech, sleep, and shop looks.
import { S, T, $, el, pick, rankOf, liveStreak, save, emit, on, reduced } from './core.js';
import { buddySVG, face, BUDDIES } from './art.js';
import { sfx } from './fx.js';

export const COLORS = {
  classic: { en: 'Classic', ms: 'Klasik', price: 0 },
  mint: { en: 'Mint', ms: 'Pudina', price: 40, c: ['#6FD9B5', '#EDFFF8', '#2C9C78'] },
  grape: { en: 'Grape', ms: 'Anggur', price: 40, c: ['#A98BF0', '#F3EDFF', '#6A49C4'] },
  cherry: { en: 'Cherry', ms: 'Ceri', price: 60, c: ['#FF6B78', '#FFE9EC', '#C22F40'] },
  ocean: { en: 'Ocean', ms: 'Lautan', price: 60, c: ['#4C9DF0', '#E6F2FF', '#215FA8'] },
  midnight: { en: 'Midnight', ms: 'Tengah malam', price: 90, c: ['#56618C', '#DDE3FA', '#2F385C'] },
  gold: { en: 'Gold', ms: 'Emas', price: 150, c: ['#FFC83D', '#FFF7DB', '#C98A00'] },
};

const LINES = {
  poke: [
    ['Hehe, that tickles!', 'Hehe, geli lah!'], ['Boop! I felt that.', 'Boop! Terasa tu.'],
    ['I only eat cookies. Secure cookies.', 'Saya makan cookies sahaja. Secure cookies.'],
    ['Why did the packet cross the road? The router told it to.', 'Kenapa packet lintas jalan? Router yang suruh.'],
    ['My password is... nice try!', 'Password saya ialah... cubaan yang baik!'],
    ['I rest only 5.26 minutes a year. Five nines, baby!', 'Saya rehat 5.26 minit setahun sahaja. Five nines!'],
    ['One more click and I become a trophy.', 'Satu klik lagi, saya jadi trofi.'],
    ['Are you peeling my layers? I am not an onion!', 'Awak kupas lapisan saya ke? Saya bukan bawang!'],
  ],
  tip: [
    ['Tip: click an egg in the zoo to see how it hatches.', 'Tip: klik telur di zoo untuk tahu cara ia menetas.'],
    ['Tip: read a lesson to get all your hearts back.', 'Tip: baca pelajaran untuk dapat semula semua hati.'],
    ['Tip: in a battle, click me for a hint.', 'Tip: semasa berlawan, klik saya untuk petunjuk.'],
    ['Tip: click the sun or the moon on the map.', 'Tip: klik matahari atau bulan pada peta.'],
  ],
  wake: [['I was not sleeping. I was in low-power mode.', 'Saya tak tidur. Saya dalam mod jimat kuasa.'], ['Oh! You are back!', 'Eh! Awak dah balik!']],
};
export const line = k => { const l = pick(LINES[k]); return T(l[0], l[1]); };

export const look = (o = {}) => ({ type: S.buddy || 'robot', stage: rankOf(S.xp), hat: S.wear.hat, colors: COLORS[S.wear.color]?.c, fire: liveStreak() >= 3, ...o });

const all = new Set();
export class Buddy {
  constructor(host, { onPoke, cls = '', opts = {} } = {}) {
    this.opts = opts; this.mood = 'idle'; this.onPoke = onPoke;
    this.el = el(`<div class="buddy ${cls}"><div class="say" role="status" hidden></div><button class="b-btn"></button></div>`);
    this.btn = $('.b-btn', this.el); this.draw(); host.append(this.el); all.add(this);
    this.btn.addEventListener('click', e => { e.stopPropagation(); this.poke(); });
  }
  draw(opts) {
    if (opts) this.opts = { ...this.opts, ...opts };
    const o = look(this.opts);
    this.type = o.type;
    this.btn.setAttribute('aria-label', T(`${BUDDIES[o.type].name}, your study buddy. Click to play.`, `${BUDDIES[o.type].name}, rakan belajar anda. Klik untuk bermain.`));
    this.btn.innerHTML = buddySVG({ ...o, mood: this.mood });
  }
  set(mood, ms = 0) {
    if (!this.el.isConnected) { all.delete(this); return; }
    clearTimeout(this.t); this.mood = mood; this.el.dataset.mood = mood;
    const f = $('.face', this.el); if (f) f.innerHTML = face(this.type, mood);
    if (ms) this.t = setTimeout(() => this.set('idle'), ms);
  }
  act(name, ms = 800) { this.el.classList.remove('jump', 'spin', 'wave', 'hurt', 'dance', 'lunge'); void this.el.offsetWidth; this.el.classList.add(name); clearTimeout(this.a); if (ms) this.a = setTimeout(() => this.el.classList.remove(name), ms); }
  say(text, ms = 4200) {
    const s = $('.say', this.el); s.textContent = text; s.hidden = false; clearTimeout(this.s);
    if (ms) this.s = setTimeout(() => { s.hidden = true; }, ms);
  }
  hush() { $('.say', this.el).hidden = true; }
  poke() {
    S.stats.pokes++; save(); emit('check');
    if (this.onPoke && this.onPoke() !== false) return;
    sfx('giggle'); this.set(pick(['laugh', 'happy', 'laugh', 'shocked']), 1800); this.act(pick(['jump', 'spin', 'wave', 'jump']));
    this.say(line(Math.random() < 0.7 ? 'poke' : 'tip'));
  }
  remove() { all.delete(this); this.el.remove(); }
}

/* Sleep after 30 quiet seconds. Wave now and then. */
let idle, asleep = false;
const live = () => [...all].filter(b => b.el.isConnected || !all.delete(b));
function awake() {
  clearTimeout(idle);
  if (asleep) { asleep = false; live().forEach(b => { b.set('happy', 1200); b.act('jump'); }); const v = live().find(b => b.el.offsetParent); v?.say(line('wake'), 2600); }
  idle = setTimeout(() => { asleep = true; live().forEach(b => { b.hush(); b.set('sleep'); }); }, 30000);
}
export function startIdle() {
  ['pointerdown', 'keydown', 'pointermove', 'scroll'].forEach(e => addEventListener(e, awake, { passive: true })); awake();
  setInterval(() => { if (!asleep && !reduced() && !document.hidden) live().forEach(b => b.mood === 'idle' && Math.random() < 0.5 && b.act('wave', 1300)); }, 6000);
}
on('look', () => live().forEach(b => b.draw()));
