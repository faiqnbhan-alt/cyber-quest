// The 1-minute check: 5 questions before playing and 5 parallel questions after.
// The answers stay on this device. The player can copy one anonymous line.
import { S, D, T, tr, $, $$, el, esc, shuffle, lv, save, go, slideTag } from './core.js';
import { Buddy } from './buddy.js';
import { sfx, confetti, toast } from './fx.js';

export const resultLine = () => `CQ1|pre=${S.check.pre ?? '-'}|post=${S.check.post ?? '-'}|levels=${D.levels.filter((_, i) => lv(i).quiz).length}`;

export function checkMode(root, { phase = 'post', then }) {
  const list = D.check[phase], given = []; let i = 0;
  if (S.check[phase] != null) return phase === 'post' ? result() : then();

  const ask = () => {
    if (i >= list.length) return finish();
    const q = list[i], opts = shuffle(q.options);
    root.innerHTML = `<section class="practice check"><div class="top"><button class="icon" data-quit aria-label="${T('Leave the check', 'Keluar dari semakan')}">✕</button><h1>${phase === 'pre' ? T('Before you play', 'Sebelum bermain') : T('After you play', 'Selepas bermain')}</h1><span class="count">${i + 1}/${list.length}</span></div>
      <div class="coach"><div class="bud"></div><div class="talk"><div class="defbox">${T('Choose the best answer. If you are not sure, just guess.', 'Pilih jawapan terbaik. Kalau tidak pasti, teka sahaja. Soalan dan jawapan kekal dalam bahasa Inggeris.')}</div></div></div>
      <h2 class="cq" lang="en">${esc(q.question)}</h2><div class="opts" lang="en">${opts.map((o, k) => `<button class="opt"><kbd>${k + 1}</kbd><span>${esc(o.text)}</span></button>`).join('')}</div></section>`;
    new Buddy($('.bud', root)); scrollTo(0, 0);
    $('[data-quit]', root).onclick = () => go('map');
    // No "right" or "wrong" here: it would teach the answer and change the result.
    $$('.opt', root).forEach((b, k) => b.onclick = () => { if (given.length > i) return; given.push(opts[k].text); sfx('tap'); i++; ask(); });
  };
  const keys = e => { const n = Number(e.key); if (n >= 1 && n <= 4 && !$('#modals .modal')) $$('.opt', root)[n - 1]?.click(); };
  document.addEventListener('keydown', keys); root._stop = () => document.removeEventListener('keydown', keys);

  function finish() {
    root._stop(); S.check[phase] = list.filter((q, k) => q.options.find(o => o.correct).text === given[k]).length; save();
    if (phase === 'post') return result(given);
    root.innerHTML = `<section class="result"><h1>${T('Thank you!', 'Terima kasih!')}</h1></section>`; const s = $('.result', root), b = new Buddy(s); b.set('happy'); sfx('win');
    s.append(el(`<div><p>${T('Your answers are saved on this device. After you play, you get 5 new questions, and we compare the two.', 'Jawapan anda disimpan pada peranti ini. Selepas bermain, anda dapat 5 soalan baharu, dan kita bandingkan kedua-duanya.')}</p><div class="row center" style="margin-top:18px"><button class="btn go big" data-n>▶ ${T('Start the first lab', 'Mulakan makmal pertama')}</button></div></div>`));
    $('[data-n]', s).onclick = then || (() => go('map')); $('[data-n]', s).focus({ preventScroll: true });
  }

  function result(answers) {
    const { pre, post } = S.check, up = pre != null && post > pre;
    root.innerHTML = `<section class="result"><h1>${T('Your result', 'Keputusan anda')}</h1></section>`; const s = $('.result', root), b = new Buddy(s);
    b.set(up || post === 5 ? 'proud' : 'happy'); if (answers && (up || post === 5)) { confetti(); sfx('win'); }
    s.append(el(`<div><div class="ba">${pre != null ? `<div><small>${T('Before', 'Sebelum')}</small><b>${pre}/5</b></div><span aria-hidden="true">→</span>` : ''}<div class="aft"><small>${T('After', 'Selepas')}</small><b>${post}/5</b></div></div>
      <p>${T('This line has no name in it. You can send it to the person who shared the game with you.', 'Baris ini tiada nama. Anda boleh menghantarnya kepada orang yang berkongsi permainan ini.')}</p><code class="line">${resultLine()}</code>
      <div class="row center" style="margin:14px 0 20px"><button class="btn gold big" data-copy>📋 ${T('Copy my result', 'Salin keputusan saya')}</button><button class="btn go big" data-m>🗺️ ${T('Map', 'Peta')}</button></div>
      ${answers ? `<div class="rev">${list.map((q, k) => { const ok = q.options.find(o => o.correct).text; return `<article class="miss"><h3 lang="en">${esc(q.question)}</h3>${given[k] === ok ? '' : `<div class="why n">✗ ${T('You chose', 'Anda pilih')}: ${esc(given[k])}</div>`}<div class="why y"><b>✓ ${esc(ok)}</b><br>${esc(tr(q.explain))} ${slideTag(q)}</div></article>`; }).join('')}</div>` : ''}</div>`));
    $('[data-m]', s).onclick = () => go('map'); $('[data-copy]', s).onclick = async () => { await copy(resultLine()); sfx('good'); toast(T('Copied! Paste it in a message.', 'Disalin! Tampal dalam mesej.'), '📋'); };
  }
  ask();
}

async function copy(text) {
  try { await navigator.clipboard.writeText(text); } catch { // old browsers, or a page without https
    const t = Object.assign(document.createElement('textarea'), { value: text }); t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); document.execCommand('copy'); t.remove();
  }
}
