// The rules of the Defense Labs. No page code here, so `npm test` can run every lab.
//
// A wave has cells (nodes, zones, switches, locks to cycle, flags, sliders), items and events.
// `setup` is what the player did: { itemId: zoneId | null, switchId: value, flagId: true | false, sliderId: number }
// Each event has rules. The first rule that fits the setup decides what happens.

const fits = (want, got) => {
  if (Array.isArray(want)) return want.includes(got);
  if (want && typeof want === 'object') {
    if ('not' in want) return got !== want.not;
    if ('lt' in want) return got < want.lt;
    if ('gt' in want) return got > want.gt;
  }
  return got === want;
};
// `when: { same: ['a', 'b'] }` is true when the player gave a and b the same value.
export const matches = (when, setup) => Object.entries(when || {}).every(([k, want]) => (k === 'same' ? want.every(id => setup[id] === setup[want[0]]) : fits(want, setup[k])));

export const cells = wave => wave.scene.flatMap(r => r.cells);
export const cellId = c => c.node || c.zone || c.switch || c.cycle || c.flag || c.slider;

/* The setup before the player does anything */
export function startSetup(wave) {
  const s = {};
  (wave.items || []).forEach(i => { s[i.id] = null; });
  cells(wave).forEach(c => {
    if (c.switch || c.cycle) s[cellId(c)] = wave.start?.[cellId(c)] ?? c.options[0].v;
    if (c.flag) s[c.flag] = false;
    if (c.slider) s[c.slider] = wave.start?.[c.slider] ?? c.min;
  });
  return s;
}

/* Can the player press Run? Every item must be placed, unless the wave has extra items. */
export function ready(wave, setup) {
  if (wave.items && !wave.extra && !wave.items.every(i => setup[i.id])) return false;
  const flags = cells(wave).filter(c => c.flag);
  return !flags.length || flags.some(c => setup[c.flag]);
}

export function evaluate(wave, setup) {
  const events = wave.events.map(event => ({ event, rule: event.rules.find(r => matches(r.when, setup)) }));
  return { events, win: events.every(e => e.rule?.ok) };
}

/* The first thing that is different from a winning setup (used for hints) */
const diff = (a, b) => Object.keys(a).filter(k => a[k] !== b[k]);
export function firstDifference(wave, setup) {
  const best = [...wave.wins].sort((a, b) => diff(a, setup).length - diff(b, setup).length)[0], k = diff(best, setup)[0];
  return k ? { id: k, value: best[k] } : null;
}

/* Every possible setup of a wave (used by the tests) */
export function allSetups(wave) {
  const axes = [], zones = cells(wave).filter(c => c.zone);
  (wave.items || []).forEach(i => axes.push([i.id, [null, ...zones.map(z => z.zone)]]));
  cells(wave).forEach(c => {
    if (c.switch || c.cycle) axes.push([cellId(c), c.options.map(o => o.v)]);
    if (c.flag) axes.push([c.flag, [false, true]]);
    if (c.slider) axes.push([c.slider, Array.from({ length: c.max - c.min + 1 }, (_, i) => c.min + i)]);
  });
  let out = [{}];
  for (const [k, vs] of axes) out = out.flatMap(s => vs.map(v => ({ ...s, [k]: v })));
  return out.filter(s => zones.every(z => !z.max || (wave.items || []).filter(i => s[i.id] === z.zone).length <= z.max));
}
