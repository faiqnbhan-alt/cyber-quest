// Reads the lines that players copied, and prints the averages.
//   node tools/summarise.mjs results.txt
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function summarise(text) {
  const lines = [...text.matchAll(/CQ1\|pre=([0-5]|-)\|post=([0-5]|-)\|levels=(\d+)/g)].map(m => ({ pre: m[1] === '-' ? null : +m[1], post: m[2] === '-' ? null : +m[2], levels: +m[3] }));
  // Only players with both results count, so "before" and "after" come from the same people.
  const both = lines.filter(p => p.pre != null && p.post != null), avg = f => (both.length ? both.reduce((a, p) => a + f(p), 0) / both.length : null);
  return { lines: lines.length, players: both.length, before: avg(p => p.pre), after: avg(p => p.post), gain: avg(p => p.post - p.pre) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2];
  if (!file) { console.error('Use: node tools/summarise.mjs results.txt'); process.exit(1); }
  const r = summarise(readFileSync(file, 'utf8')), f = n => (n == null ? '-' : n.toFixed(2));
  console.log(`Players with both results: ${r.players}${r.lines > r.players ? ` (${r.lines - r.players} incomplete lines skipped)` : ''}\nAverage before: ${f(r.before)} / 5\nAverage after:  ${f(r.after)} / 5\nAverage gain:   ${r.gain > 0 ? '+' : ''}${f(r.gain)}`);
}
