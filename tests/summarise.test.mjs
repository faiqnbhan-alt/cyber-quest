import test from 'node:test';
import assert from 'node:assert/strict';
import { summarise } from '../tools/summarise.mjs';

test('averages use only players with both results', () => {
  const r = summarise('Ali: CQ1|pre=2|post=5|levels=10\r\nCQ1|pre=3|post=4|levels=2\nhello\nCQ1|pre=-|post=5|levels=1\nCQ1|pre=9|post=5|levels=1');
  assert.deepEqual(r, { lines: 3, players: 2, before: 2.5, after: 4.5, gain: 2 });
});
test('an empty file does not crash', () => assert.equal(summarise('').players, 0));
