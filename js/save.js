// The save file format. No page code here, so `npm test` can run it.
// When the format changes: raise SAVE_VERSION and add one step to MIGRATIONS.
export const SAVE_VERSION = 2;

export const fresh = () => ({
  v: SAVE_VERSION,
  buddy: null, lang: 'en', theme: 'auto', mute: false, calm: false,
  xp: 0, coins: 0, hearts: 5, heartAt: 0, streak: { n: 0, last: '', best: 0 },
  levels: {}, q: {}, terms: {}, own: { hat: ['none'], color: ['classic'], bg: ['meadow'] },
  wear: { hat: 'none', color: 'classic', bg: 'meadow' }, trophies: {}, stats: { pokes: 0, revenge: 0, caught: 0, perfect: 0, fastMatch: 0 },
  mega: null, megaBest: null, pos: 0,
  check: { pre: null, post: null },
});
export const freshLevel = () => ({ lab: 0, quiz: 0, boss: 0, mem: 0, match: 0 });

const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o);
// MIGRATIONS[n] changes a save from version n to version n + 1.
const MIGRATIONS = {
  // Version 1 had no version number, no labs and no before/after check.
  1: s => ({ ...s, levels: Object.fromEntries(Object.entries(isObj(s.levels) ? s.levels : {}).map(([id, l]) => [id, { ...freshLevel(), ...(isObj(l) ? l : {}) }])), check: { pre: null, post: null } }),
};

export function migrate(raw) {
  const f = fresh();
  if (!isObj(raw)) return f;
  let s = raw, v = Number.isInteger(raw.v) && raw.v > 0 ? raw.v : 1;
  for (; v < SAVE_VERSION; v++) s = MIGRATIONS[v](s);
  const out = { ...f, ...s, v: Math.max(v, SAVE_VERSION) };
  // Fill in missing parts, and replace parts that have the wrong type.
  for (const k in f) if (isObj(f[k])) out[k] = isObj(s[k]) ? { ...f[k], ...s[k] } : f[k];
  for (const k of ['hat', 'color', 'bg']) if (!Array.isArray(out.own[k])) out.own[k] = f.own[k];
  return out;
}
