// Checks data.json: questions, slide numbers, translations and the before/after check.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const D = JSON.parse(read('data.json')), terms = new Set(D.levels.flatMap(l => l.terms.map(t => t.id)));
const isSlide = (o, where) => [o.slide, ...(o.also || [])].forEach(n => assert.ok(Number.isInteger(n) && n >= 1 && n <= 140, `${where}: slide is ${n}`));
const unique = (list, where) => assert.equal(new Set(list).size, list.length, `${where}: used twice`);

test('every question has one clear answer and a slide number', () => {
  unique(D.levels.flatMap(l => l.questions.map(q => q.id)), 'question ids');
  for (const l of D.levels) for (const q of l.questions) {
    isSlide(q, q.id); assert.ok(terms.has(q.term), `${q.id}: unknown term ${q.term}`); assert.ok(q.explain, q.id);
    if (q.type === 'choice') {
      assert.equal(q.options.length, 4, q.id); assert.equal(q.options.filter(o => o.correct).length, 1, q.id); unique(q.options.map(o => o.text), q.id);
      for (const o of q.options) if (!o.correct) assert.ok(o.why || terms.has(o.term), `${q.id}: "${o.text}" does not say why it is wrong`);
    } else if (q.type === 'sort') { assert.ok(q.groups.length >= 2); unique(q.groups.flatMap(g => g.items), q.id); } else if (q.type === 'order') unique(q.steps, q.id); else assert.fail(q.type);
  }
});

test('every level has at least 4 workplace scenarios', () => {
  for (const l of D.levels) assert.ok(l.questions.filter(q => q.scenario).length >= 4, l.id);
});

test('every lesson line and every term has a slide number', () => {
  for (const l of D.levels) { l.lesson.forEach((x, i) => isSlide(x, `${l.id} lesson ${i}`)); l.terms.forEach(t => isSlide(t, t.id)); }
});

test('every English text has a Malay text', () => {
  (function walk(o, path) {
    if (!o || typeof o !== 'object') return;
    if ('en' in o || 'ms' in o) { for (const k of ['en', 'ms']) assert.ok(typeof o[k] === 'string' && o[k].trim(), `${path}.${k} is empty`); return; }
    for (const [k, v] of Object.entries(o)) walk(v, `${path}.${k}`);
  })(D, 'data');
  // In the code, T('English', 'Malay') must always get two texts.
  for (const f of readdirSync(new URL('../js', import.meta.url))) {
    const s = read('js/' + f);
    for (const m of s.matchAll(/(?<![\w.$])T\((['`])((?:\\.|(?!\1).)*)\1\s*(.)/g)) assert.equal(m[3], ',', `${f}: T('${m[2]}') has no Malay text`);
  }
});

test('the before/after check has 5 parallel questions from 5 levels', () => {
  const { pre, post } = D.check; assert.equal(pre.length, 5); assert.equal(post.length, 5);
  const topic = q => q.id.replace(/^(pre|post)-/, ''); assert.deepEqual(pre.map(topic), post.map(topic)); unique(pre.map(q => q.slide), 'check slides');
  for (const q of [...pre, ...post]) { isSlide(q, q.id); assert.equal(q.options.length, 4); assert.equal(q.options.filter(o => o.correct).length, 1, q.id); unique(q.options.map(o => o.text), q.id); }
});

test('all paths are relative, so the game works on GitHub Pages', () => {
  for (const f of ['index.html', 'css/style.css', ...readdirSync(new URL('../js', import.meta.url)).map(x => 'js/' + x)]) assert.doesNotMatch(read(f), /(?:src|href)="\/|from '\/|fetch\('\/|url\(\//, f);
});
