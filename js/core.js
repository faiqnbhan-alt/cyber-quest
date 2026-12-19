// Saved progress, language, XP, hearts, streak and spaced repetition.
import { fresh, freshLevel, migrate } from './save.js';
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const reduced = () => document.documentElement.classList.contains('rm');
export const wait = ms => new Promise(r => setTimeout(r, reduced() ? Math.min(ms, 120) : ms));

/* Small event bus */
const subs = {};
export const on = (e, f) => (subs[e] ||= []).push(f);
export const emit = (e, d) => (subs[e] || []).forEach(f => f(d));
export const go = (screen, arg) => emit('go', { screen, arg });

/* Save file */
// ?demo=1 opens every level for a video. It uses its own save, so your real progress is safe.
export const DEMO = new URLSearchParams(location.search).get('demo') === '1';
const KEY = DEMO ? 'cyber-quest-demo' : 'cyber-quest-save-v1'; // the key stays the same; the version is inside (see save.js)
const store = () => (DEMO ? sessionStorage : localStorage);
export let S = fresh();
try { S = migrate(JSON.parse(store().getItem(KEY) || 'null')); } catch { /* broken or blocked storage: start fresh */ }
let storageOk = true;
export const save = () => { try { store().setItem(KEY, JSON.stringify(S)); } catch { if (storageOk) { storageOk = false; emit('toast', T('This browser blocks saving. Progress will be lost when you close the page.', 'Browser ini menghalang simpanan. Kemajuan akan hilang apabila halaman ditutup.')); } } };
export const resetAll = () => { try { store().removeItem(KEY); } catch { /* nothing to remove */ } location.reload(); };

/* Language */
export const T = (en, ms) => (S.lang === 'ms' ? ms : en);
export const tr = o => (o ? o[S.lang] || o.en : '');
// Shows where a fact comes from, so a teacher can check it.
export const slideTag = o => (o?.slide ? `<span class="slide">Slide ${[o.slide, ...(o.also || [])].join(', ')}</span>` : '');

/* Content */
export let D = null;
export const Q = {}, TERM = {};
export async function loadData() {
  const res = await fetch('data.json', { cache: 'no-cache' });
  if (!res.ok) throw new Error('data.json: ' + res.status);
  D = JSON.parse(await res.text());
  D.levels.forEach((l, i) => {
    l.index = i;
    l.questions.forEach(q => { q.level = i; Q[q.id] = q; });
    l.terms.forEach(t => { t.level = i; TERM[t.id] = t; });
  });
}

/* Level progress */
export const lv = i => (S.levels[D.levels[i].id] ||= freshLevel());
export const bossOpen = i => DEMO || lv(i).quiz > 0;
export const unlocked = i => DEMO || i === 0 || (i < D.levels.length ? lv(i - 1).quiz > 0 || lv(i).quiz > 0 : megaOpen());
export const megaOpen = () => DEMO || D.levels.every((_, i) => lv(i).quiz > 0);

/* Ranks */
export const RANKS = [
  { en: 'Beginner', ms: 'Beginner', xp: 0 }, { en: 'Learner', ms: 'Learner', xp: 300 },
  { en: 'Pro', ms: 'Pro', xp: 1000 }, { en: 'Master', ms: 'Master', xp: 2500 },
];
export const rankOf = xp => RANKS.reduce((a, r, i) => (xp >= r.xp ? i : a), 0);
export function addXP(n) { const a = rankOf(S.xp); S.xp += n; const b = rankOf(S.xp); save(); emit('hud'); if (b > a) emit('rank', b); }
export function addCoins(n) { S.coins += n; save(); emit('hud'); }

/* Hearts: one comes back every 8 minutes */
export const MAX_HEARTS = 5;
const HEART_MS = 8 * 60e3;
export function hearts() {
  if (S.hearts < MAX_HEARTS && S.heartAt) {
    const got = Math.floor((Date.now() - S.heartAt) / HEART_MS);
    if (got > 0) { S.hearts = Math.min(MAX_HEARTS, S.hearts + got); S.heartAt = S.hearts < MAX_HEARTS ? S.heartAt + got * HEART_MS : 0; save(); }
  }
  return S.hearts;
}
export const nextHeartMin = () => Math.max(1, Math.ceil((HEART_MS - (Date.now() - S.heartAt)) / 60e3));
export function loseHeart() { hearts(); S.hearts = Math.max(0, S.hearts - 1); if (!S.heartAt) S.heartAt = Date.now(); save(); emit('hud'); }
export function refillHearts() { S.hearts = MAX_HEARTS; S.heartAt = 0; save(); emit('hud'); }

/* Daily streak: counts on the first correct answer of the day */
const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export function liveStreak() { const y = new Date(); y.setDate(y.getDate() - 1); return S.streak.last === dayKey() || S.streak.last === dayKey(y) ? S.streak.n : 0; }
export function touchStreak() {
  if (S.streak.last === dayKey()) return;
  S.streak.n = liveStreak() + 1; S.streak.last = dayKey(); S.streak.best = Math.max(S.streak.best, S.streak.n);
  const gift = Math.min(60, 10 + S.streak.n * 5); S.coins += gift; save(); emit('hud'); emit('streak', { n: S.streak.n, gift });
}

/* Spaced repetition. box 0 = just failed, box 4 = well known */
const DAYS = [0, 1, 3, 7, 14];
export function record(id, ok, answer) {
  const r = (S.q[id] ||= { box: 0, due: 0, right: 0, wrong: 0 });
  if (ok) { r.right++; r.box = Math.min(4, r.box + 1); r.due = Date.now() + DAYS[r.box] * 864e5; touchStreak(); }
  else { r.wrong++; r.box = 0; r.due = Date.now(); r.answer = answer; r.at = Date.now(); }
  save();
}
export const revengeList = () => Object.keys(S.q).filter(id => Q[id] && S.q[id].wrong && S.q[id].box < 4 && S.q[id].due <= Date.now());
export const mistakes = () => Object.keys(S.q).filter(id => Q[id] && S.q[id].wrong).sort((a, b) => S.q[a].box - S.q[b].box || S.q[b].at - S.q[a].at);

/* Creature mastery: 0 egg, 1 cracked egg, 2 hatched */
export const mastery = id => S.terms[id] || 0;
export const zooCount = () => Object.keys(TERM).filter(id => mastery(id) >= 2).length;
export function learn(id) {
  const m = mastery(id); if (m >= 2) return false;
  S.terms[id] = m + 1; save();
  if (m + 1 === 2) { emit('hatch', TERM[id]); return true; }
  return false;
}

// Long words get a soft break point, so a label never breaks in the middle of a syllable.
const SOFT = { classification: 'classi\u00ADfication', vulnerability: 'vulner\u00ADability', configuration: 'configu\u00ADration', management: 'manage\u00ADment', authentication: 'authenti\u00ADcation', containerization: 'container\u00ADization', normalization: 'normal\u00ADization', provisioning: 'provi\u00ADsioning', procurement: 'procure\u00ADment', surveillance: 'surveil\u00ADlance', synchronous: 'synchro\u00ADnous', asynchronous: 'asyn\u00ADchronous', replication: 'repli\u00ADcation', redundancy: 'redun\u00ADdancy', availability: 'avail\u00ADability', jailbreaking: 'jail\u00ADbreaking', maintenance: 'mainte\u00ADnance', obfuscation: 'obfus\u00ADcation' };
export const breakable = s => esc(s).replace(/[A-Za-z]{11,}/g, w => { const b = SOFT[w.toLowerCase()]; return b ? w[0] + b.slice(1) : w; });
