// Plays the game in a real browser, saves screenshots, and fails on layout or page errors.
//   npm run shots                 all sizes and languages
//   npm run shots -- phone ms     only one size and language
//   npm run shots -- laptop en lab-depth   only the parts that match a name
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, readdirSync, rmSync, mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { availableParallelism } from 'node:os';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), out = path.join(root, 'shots'), args = process.argv.slice(2);
const D = JSON.parse(readFileSync(path.join(root, 'data.json'), 'utf8'));
const SIZES = { laptop: { width: 1280, height: 720 }, phone: { width: 390, height: 844 } };
const sizes = Object.keys(SIZES).filter(s => !args.some(a => SIZES[a]) || args.includes(s)), langs = ['en', 'ms'].filter(l => !args.some(a => ['en', 'ms'].includes(a)) || args.includes(l)), only = args.find(a => !SIZES[a] && !['en', 'ms'].includes(a));
const port = await new Promise(r => { const s = createServer().listen(0, () => { const p = s.address().port; s.close(() => r(p)); }); });
const server = spawn(process.execPath, [path.join(root, 'serve.js'), String(port)], { stdio: 'ignore' }), base = `http://localhost:${port}/`;
mkdirSync(out, { recursive: true }); if (!only) for (const f of readdirSync(out)) if (sizes.some(s => langs.some(l => f.startsWith(`${s}-${l}-`)))) rmSync(path.join(out, f));
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'msedge' })).catch(() => chromium.launch({ channel: 'chrome' }));
const problems = []; let count = 0;

// Runs inside the page: finds cut text, things off the screen, and small buttons.
const audit = () => {
  const bad = [], W = document.documentElement.clientWidth, vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.opacity !== '0'; };
  const name = e => `<${e.tagName.toLowerCase()} class="${e.className?.baseVal ?? e.className}"> "${(e.textContent || '').trim().slice(0, 40)}"`;
  if (document.documentElement.scrollWidth > W + 1) bad.push(`the page is ${document.documentElement.scrollWidth - W}px too wide`);
  const modal = document.querySelector('#modals .modal'), top = modal || document.body;
  for (const e of top.querySelectorAll('button, a, input, [role=button]')) {
    if (!vis(e) || e.closest('.map-scroll, .map, svg, .ghost, [hidden]')) continue;
    const r = e.getBoundingClientRect(); if (r.left < -1 || r.right > W + 1) bad.push('off the screen: ' + name(e)); if (r.height < 39.5 && !e.closest('p')) bad.push(`only ${Math.round(r.height)}px high: ` + name(e));
  }
  for (const e of top.querySelectorAll('button, b, span, small, em, code, h1, h2, h3, p, li, div')) {
    if (!vis(e) || e.closest('svg, .map, [hidden], .bar, .fxs') || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    const range = document.createRange(); range.selectNodeContents(e); const t = range.getBoundingClientRect(); if (t.right > W + 1 || t.left < -1) bad.push('text off the screen: ' + name(e));
    const box = e.closest('button, .lc, .defbox, .btn, .opt, .mode, .pet, .tok'); if (box && box !== e || e.matches('button')) { const b = (box || e).getBoundingClientRect(); if (t.right > b.right + 1.5 || t.left < b.left - 1.5 || t.bottom > b.bottom + 3) bad.push('text outside its box: ' + name(e)); }
  }
  for (const f of document.querySelectorAll('.fxs .leak, .fxs .stamp')) { const r = f.getBoundingClientRect(); if (r.left < -2 || r.right > W + 2) bad.push('label off the screen: ' + name(f)); }
  const go = document.querySelector('.lab [data-run]'); if (go) { const r = go.getBoundingClientRect(); if (r.bottom > innerHeight + 1 && innerWidth > 760 || r.top > innerHeight) bad.push('the Run button is below the screen'); }
  return bad;
};

async function journey(size, lang, want) {
  const ctx = await browser.newContext({ viewport: SIZES[size], hasTouch: size === 'phone', isMobile: size === 'phone', deviceScaleFactor: 1, locale: 'en-GB', permissions: ['clipboard-read', 'clipboard-write'] });
  ctx.setDefaultTimeout(12000); const tag = `${size}-${lang}`, page = await ctx.newPage(); await page.route('**/favicon.ico', r => r.fulfill({ status: 204 })); // the browser asks for it on README.md only
  let n = 0, part = '', t0;
  const fail = m => problems.push(`[${tag} ${part}] ${m}`);
  page.on('console', m => { if (m.type() === 'error') fail('console: ' + m.text()); }); page.on('pageerror', e => fail('page error: ' + e.message));
  page.on('requestfailed', r => fail('request failed: ' + r.url())); page.on('response', r => { if (r.status() >= 400) fail(`${r.status()}: ${r.url()}`); });
  const shot = async name => { await page.waitForTimeout(90); await page.waitForFunction(() => !document.querySelector('#modals .modal')?.getAnimations({ subtree: true }).some(a => a.playState === 'running' && a.effect.getTiming().iterations !== Infinity)).catch(() => {}); (await page.evaluate(audit)).forEach(b => fail(`${name}: ${b}`)); await page.screenshot({ path: path.join(out, `${tag}-${part}-${String(++n).padStart(2, '0')}-${name}.png`) }); count++; };
  const run = async (name, f) => { if (name !== want) return; part = name; try { await f(); } catch (e) { fail(e.message.split('\n').slice(0, 4).join(' | ')); await page.screenshot({ path: path.join(out, `${tag}-FAIL-${name}.png`) }).catch(() => {}); } };
  const tap = s => (size === 'phone' ? page.tap(s) : page.click(s));
  const open = async (save, q = '') => { await page.goto(base + 'README.md'); await page.evaluate(s => { localStorage.clear(); sessionStorage.clear(); if (s) { localStorage.setItem('cyber-quest-save-v1', JSON.stringify(s)); sessionStorage.setItem('cyber-quest-demo', JSON.stringify(s)); } }, save); await page.goto(base + q); await page.waitForSelector(save ? '.map' : '.intro-wrap'); };
  const SAVE = { v: 2, buddy: 'cat', lang, mute: true, stats: { hintSeen: 1 } };
  const toLevel = async i => { await page.evaluate(() => document.querySelector('#nav [data-s=map]').click()); await page.evaluate(async i => { (await import('./js/core.js')).go('level', i); }, i); await page.waitForSelector('.modes'); };

  // Sets up the board like a player: tap on phones; drag with the mouse on laptops.
  async function setUp(w, s) {
    const cur = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.lab .tok')].map(t => [t.dataset.id, t.closest('[data-z]').dataset.z || null])));
    for (const i of w.items || []) if (cur[i.id] !== s[i.id]) {
      const from = `.tok[data-id="${i.id}"]`, to = s[i.id] ? `[data-z="${s[i.id]}"]` : '.tray';
      if (size === 'laptop') { const a = await page.locator(from).boundingBox(), b = await page.locator(to).boundingBox(); await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2 + 6, b.y + 18, { steps: 4 }); await page.mouse.up(); await page.waitForTimeout(70); }
      else { await page.tap(from); await page.locator(to).tap({ position: { x: 12, y: 12 } }); }
    }
    for (const c of w.scene.flatMap(r => r.cells)) {
      if (c.switch) await tap(`[data-sw="${c.switch}"][data-v="${s[c.switch]}"]`);
      if (c.flag && (await page.getAttribute(`[data-fl="${c.flag}"]`, 'aria-pressed') === 'true') !== s[c.flag]) await tap(`[data-fl="${c.flag}"]`);
      if (c.cycle) { const o = c.options.map(x => x.v), name = c.options.find(x => x.v === s[c.cycle]).name[lang]; for (let k = 0; k < o.length && !(await page.getAttribute(`[data-cy="${c.cycle}"]`, 'aria-label')).includes(name); k++) await tap(`[data-cy="${c.cycle}"]`); }
      if (c.slider) { await page.focus(`[data-sl="${c.slider}"]`); await page.keyboard.press('Home'); for (let k = c.min; k < s[c.slider]; k++) await page.keyboard.press('ArrowRight'); }
    }
  }
  const go = async () => { await tap('.lab [data-run]'); };
  async function wave(w, name, full) {
    await page.waitForSelector(`.lab[data-wave="${w.id}"]`); await shot(name + '-start');
    if (full) { await setUp(w, w.loses[0]); await go(); await page.waitForSelector('.lab .defbox.n', { timeout: 15000 }); await page.waitForTimeout(350); await shot(name + '-lose'); }
    await setUp(w, w.wins[0]); if (full) await shot(name + '-ready'); await go(); await page.waitForSelector('.lab.won', { timeout: 30000 }); await page.waitForTimeout(450); await shot(name + '-win'); await go();
  }
  const answerAll = async (qs, pickRight) => { for (const q of qs) { const t = q.options.find(o => !!o.correct === pickRight(q)).text; await page.waitForFunction(x => document.querySelector('.cq')?.textContent === x, q.question); await page.locator('.opt', { has: page.getByText(t, { exact: true }) }).click({ force: true }); } };
  const solve = async (right = true) => { // answers the question on the screen
    const text = await page.textContent('.ask h2'), q = D.levels.flatMap(l => l.questions).find(x => x.question === text), put = async (a, b) => { await page.locator('.ask .tok', { has: page.getByText(a, { exact: true }) }).first().click(); if (b) await page.locator('.bin', { has: page.locator('b', { hasText: b }) }).first().click({ position: { x: 20, y: 12 } }); };
    if (q.type === 'choice') await page.locator('.ask .opt', { has: page.getByText(q.options.find(o => !!o.correct === right).text, { exact: true }) }).click({ force: true });
    else { if (q.type === 'order') for (const s of q.steps) await put(s); else for (const g of q.groups) for (const i of g.items) await put(i, g.name); await page.click('.ask .check'); }
    await page.waitForSelector('.fb');
  };

  await run('first-run', async () => {
    await open(null); if (lang === 'ms') await tap('.intro-wrap .lang'); await shot('title'); t0 = Date.now(); await tap('[data-start]');
    const i = D.levels.findIndex(l => l.id === D.firstLab), lab = D.levels[i].lab; await page.waitForSelector('.lab'); if (Date.now() - t0 > 5000) fail('the first lab took too long');
    for (const w of lab.waves) await wave(w, 'first-' + w.id, false);
    await page.waitForSelector('.result'); await page.waitForTimeout(700); await shot('first-result'); await tap('[data-n]'); await page.waitForSelector('.map'); await page.waitForTimeout(400); await shot('map');
  });
  await run('check', async () => {
    await open(null); if (lang === 'ms') await tap('.intro-wrap .lang'); await tap('[data-check]'); await page.waitForSelector('.cq'); await shot('check-question');
    await answerAll(D.check.pre, q => ['pre-diversity', 'pre-dmz'].includes(q.id)); await page.waitForSelector('.result'); await shot('check-thanks'); await tap('[data-n]'); await page.waitForSelector('.lab'); await tap('[data-quit]'); await page.waitForSelector('.map');
    await page.evaluate(() => document.querySelector('[data-k=set]').click()); await page.waitForSelector('.modal [data-check]'); await shot('settings'); await tap('.modal [data-check]');
    await answerAll(D.check.post, () => true); await page.waitForSelector('.ba'); await page.waitForTimeout(500); await shot('check-result'); await tap('[data-copy]');
    const line = await page.evaluate(() => navigator.clipboard.readText()); if (line !== 'CQ1|pre=2|post=5|levels=0') fail('copied line: ' + line);
  });
  for (const [i, l] of D.levels.entries()) await run('lab-' + l.id, async () => {
    await open({ ...SAVE, pos: i }, '?demo=1'); await toLevel(i); if (i === 0 || i === 6) await shot('level-sheet'); await tap('[data-m=lab]');
    for (const w of l.lab.waves) await wave(w, `${l.id}-${w.id}`, true);
    await page.waitForSelector('.result'); await page.waitForTimeout(500); if (i < 2) await shot(`${l.id}-result`);
  });
  await run('keyboard', async () => {
    if (size === 'phone') return; const i = D.levels.findIndex(l => l.id === 'segment'), w = D.levels[i].lab.waves[0];
    await open(SAVE, '?demo=1'); await toLevel(i); await page.focus('[data-m=lab]'); await page.keyboard.press('Enter'); await page.waitForSelector('.lab');
    for (const [id, z] of Object.entries(w.wins[0])) { await page.focus(`.tok[data-id="${id}"]`); await page.keyboard.press('Enter'); await page.focus(`[data-z="${z}"]`); await page.keyboard.press('Enter'); }
    await page.focus('[data-run]'); await page.keyboard.press('Enter'); await page.waitForSelector('.lab.won', { timeout: 20000 });
  });
  await run('quiz', async () => {
    await open(SAVE, '?demo=1'); await toLevel(6); await tap('[data-m=quiz]'); await page.waitForSelector('.ask h2'); await shot('quiz-question'); await solve(false).catch(() => {}); await page.waitForTimeout(300); await shot('quiz-wrong'); await tap('.fb .btn');
    let k = 0; while (!(await page.$('.result')) && k++ < 20) { if (await page.$('.ask h2')) { await solve(); if (k === 1) { await page.waitForTimeout(300); await shot('quiz-right'); } await page.click('.fb .btn'); } await page.waitForTimeout(80); if (!(await page.$('.ask h2'))) await page.waitForSelector('.result', { timeout: 6000 }); }
    await shot('quiz-result');
  });
  await run('boss', async () => { await open(SAVE, '?demo=1'); await toLevel(6); await tap('[data-m=boss]'); const l = D.levels[6]; await wave(l.lab.waves[l.lab.boss], 'boss-phase1', false); await page.waitForSelector('.battle.boss'); await page.waitForTimeout(800); await shot('boss-phase2'); });
  await run('mega', async () => {
    const q = D.levels.flatMap(l => l.questions.map(x => x.id)); await open({ ...SAVE, check: { pre: 2, post: null }, mega: { left: q.slice(0, 2), missed: [], total: q.length }, levels: Object.fromEntries(D.levels.map(l => [l.id, { lab: 3, quiz: 3, boss: 3, mem: 3, match: 3 }])) });
    await page.evaluate(async () => { (await import('./js/core.js')).go('megaInfo'); }); await page.waitForSelector('.modal [data-go]'); await shot('mega-info'); await tap('.modal [data-go]'); await page.waitForSelector('.ask h2'); await shot('mega-battle');
    for (let k = 0; k < 2; k++) { await solve(); await page.click('.fb .btn'); await page.waitForTimeout(100); } await page.waitForSelector('[data-c]', { timeout: 8000 }); await page.waitForTimeout(400); await shot('mega-result'); await page.waitForTimeout(900); if (await page.$('.modal [data-close]')) { await shot('mega-rank-up'); await page.click('.modal .btn[data-close]'); } await tap('[data-c]'); await page.waitForSelector('.cq');
  });
  await run('pages', async () => {
    await open({ ...SAVE, levels: { assets: { quiz: 3 } }, terms: Object.fromEntries(D.levels.flatMap(l => l.terms.map(t => [t.id, 2]))) }, '?demo=1');
    for (const s of ['zoo', 'trophies', 'mistakes', 'shop']) { await tap(`#nav [data-s=${s}]`); await page.waitForTimeout(250); await shot('page-' + s); }
    for (const i of [0, 2, 7]) { await toLevel(i); await tap('[data-m=memory]'); await page.waitForSelector('.pet'); await shot('memory-' + D.levels[i].id); await page.evaluate(() => document.querySelector('#nav [data-s=map]').click()); }
    await toLevel(0); await tap('[data-l]'); await page.waitForTimeout(400); await shot('lesson');
  });
  await run('calm', async () => { await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' }); await open(SAVE, '?demo=1'); await toLevel(8); await tap('[data-m=lab]'); await wave(D.levels[8].lab.waves[0], 'calm-dark-stp', true); await page.emulateMedia({ reducedMotion: null, colorScheme: null }); });
  await run('old-save', async () => { await open({ buddy: 'robot', lang, xp: 500, coins: 9, levels: { assets: { quiz: 2, boss: 0, mem: 1, match: 0 } }, q: {}, terms: { asset: 2 } }); const s = await page.evaluate(() => document.querySelector('#hud').textContent); if (!s.includes('500')) fail('the old XP is gone: ' + s); });
  await ctx.close();
}

const t = Date.now();
const PARTS = ['first-run', 'check', ...D.levels.map(l => 'lab-' + l.id), 'keyboard', 'quiz', 'boss', 'mega', 'pages', 'calm', 'old-save'].filter(p => !only || p.includes(only));
const jobs = PARTS.flatMap(p => sizes.flatMap(s => langs.map(l => [s, l, p])));
await Promise.all(Array.from({ length: Math.max(2, Math.min(10, availableParallelism() - 2)) }, async () => { for (let j; (j = jobs.shift());) await journey(...j); }));
await browser.close(); server.kill();
console.log(`${count} screenshots in shots/ (${Math.round((Date.now() - t) / 1000)} s)`);
const uniq = [...new Set(problems)]; if (uniq.length) { console.error(`${uniq.length} problems:\n` + uniq.join('\n')); process.exit(1); } console.log('No problems found.');
