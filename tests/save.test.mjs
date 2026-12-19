// Old saved games must keep working.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SAVE_VERSION, fresh, migrate } from '../js/save.js';

const OLD = { buddy: 'cat', lang: 'ms', theme: 'dark', mute: true, calm: false, xp: 1234, coins: 88, hearts: 3, heartAt: 5, streak: { n: 4, last: '2026-12-18', best: 6 }, levels: { assets: { quiz: 3, boss: 2, mem: 1, match: 0 } },
  q: { 'assets-01': { box: 2, due: 1, right: 2, wrong: 1 } }, terms: { asset: 2 }, own: { hat: ['none', 'party'], color: ['classic'], bg: ['meadow'] }, wear: { hat: 'party', color: 'classic', bg: 'meadow' }, trophies: { first: 1 }, stats: { pokes: 9 }, mega: null, megaBest: 70, pos: 2 };

test('a version 1 save keeps all progress and gets the new parts', () => {
  const s = migrate(structuredClone(OLD));
  for (const k of ['buddy', 'lang', 'xp', 'coins', 'streak', 'q', 'terms', 'own', 'wear', 'trophies', 'megaBest', 'pos']) assert.deepEqual(s[k], OLD[k], k);
  assert.equal(s.v, SAVE_VERSION); assert.deepEqual(s.levels.assets, { lab: 0, quiz: 3, boss: 2, mem: 1, match: 0 }); assert.deepEqual(s.check, { pre: null, post: null }); assert.equal(s.stats.pokes, 9); assert.equal(s.stats.revenge, 0);
});
test('a new save does not change', () => { const s = { ...fresh(), xp: 5, check: { pre: 2, post: 4 } }; assert.deepEqual(migrate(structuredClone(s)), s); });
test('empty, broken or strange saves never crash', () => {
  for (const x of [null, undefined, 5, 'x', [], {}, { levels: null }, { levels: { assets: null }, own: 'x', wear: [], q: 4 }, { v: 'x' }]) { const s = migrate(x); assert.equal(s.v, SAVE_VERSION); assert.ok(Array.isArray(s.own.hat)); assert.equal(typeof s.q, 'object'); }
  assert.equal(migrate({ v: 99, xp: 7 }).xp, 7, 'a save from a newer version still opens');
});
