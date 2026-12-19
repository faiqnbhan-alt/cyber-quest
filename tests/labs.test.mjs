// Plays every possible setup of every lab with the same rules as the game.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cells, cellId, startSetup, ready, evaluate, allSetups, firstDifference } from '../js/labrules.js';
import { ICON_NAMES } from '../js/labart.js';

const D = JSON.parse(readFileSync(new URL('../data.json', import.meta.url), 'utf8'));
const waves = D.levels.flatMap(l => l.lab.waves.map(w => ({ name: `${l.id}/${w.id}`, w })));
const same = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());

test('every level has a lab, a boss wave and creatures to win', () => {
  for (const l of D.levels) { assert.ok(l.lab.waves[l.lab.boss], l.id); assert.ok(l.lab.reward.length); for (const r of l.lab.reward) assert.ok(l.terms.some(t => t.id === r), `${l.id}: reward ${r}`); }
  assert.ok(D.levels.some(l => l.id === D.firstLab));
});

for (const { name, w } of waves) {
  const ids = new Set([...cells(w).map(cellId), ...(w.items || []).map(i => i.id)]), all = allSetups(w);
  test(`${name}: winning setups win, losing setups lose`, () => {
    const keys = Object.keys(startSetup(w)).sort();
    for (const s of [...w.wins, ...w.loses]) assert.deepEqual(Object.keys(s).sort(), keys, 'setup lists every part');
    for (const s of w.wins) { assert.ok(evaluate(w, s).win, 'should win: ' + JSON.stringify(s)); assert.ok(ready(w, s)); }
    for (const s of w.loses) assert.ok(!evaluate(w, s).win, 'should lose: ' + JSON.stringify(s));
    assert.ok(!(ready(w, startSetup(w)) && evaluate(w, startSetup(w)).win), 'the start setup must not win');
  });
  test(`${name}: every setup has a result, and only the listed setups win`, () => {
    const used = new Set();
    for (const s of all) {
      const r = evaluate(w, s); for (const { event, rule } of r.events) { assert.ok(rule, `${event.id} has no rule for ${JSON.stringify(s)}`); if (ready(w, s)) used.add(rule); if (!rule.ok) break; }
      if (r.win && ready(w, s)) { const listed = w.wins.some(x => same(x, s)); assert.ok(listed || w.openWins, 'unlisted win: ' + JSON.stringify(s)); }
      if (!r.win) assert.ok(firstDifference(w, s), 'a hint is possible');
    }
    for (const e of w.events) for (const rule of e.rules) assert.ok(used.has(rule), `${e.id}: this line can never show: ${rule.say.en}`);
  });
  test(`${name}: every reference and slide number is valid`, () => {
    const has = (id, what) => assert.ok(ids.has(id), `${what}: unknown part ${id}`);
    (w.links || []).forEach(k => { has(k.a, 'link'); has(k.b, 'link'); });
    for (const e of w.events) {
      e.path.forEach(id => has(id, e.id));
      for (const r of e.rules) { (r.path || []).forEach(id => has(id, e.id)); (r.crack || []).forEach(id => has(id, e.id)); (r.text || []).forEach(t => has(t.at, e.id)); if (r.mark) has(r.mark, e.id); Object.keys(r.when || {}).filter(k => k !== 'same').forEach(k => has(k, e.id)); for (const n of [r.slide, ...(r.also || [])]) assert.ok(n >= 1 && n <= 140, 'slide'); }
    }
    for (const x of [...cells(w), ...(w.items || []), ...w.events]) if (x.icon) assert.ok(ICON_NAMES.includes(x.icon), 'icon ' + x.icon);
  });
}
