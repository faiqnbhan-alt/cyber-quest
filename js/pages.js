// My Zoo, Shop, Trophy Room, and Review Mistakes.
import { S, D, Q, TERM, T, tr, $, $$, el, esc, lv, mastery, zooCount, mistakes, revengeList, save, emit, go, liveStreak, rankOf, addCoins, slideTag, breakable } from './core.js';
import { creatureSVG, eggSVG, trophySVG, HATS, buddySVG, BUDDIES } from './art.js';
import { Buddy, COLORS, look } from './buddy.js';
import { sfx, modal, toast, confetti } from './fx.js';
import { explainWrong, rightAnswer, decor } from './battle.js';

/* ---------- My Zoo ---------- */
export function zooPage(root) {
  const total = Object.keys(TERM).length;
  root.innerHTML = `<section class="page"><h1>${T('My Zoo', 'Zoo Saya')}</h1><p class="lead">${T(`You have ${zooCount()} of ${total} creatures. Each egg is a term. Get it right twice to hatch it.`, `Anda ada ${zooCount()} daripada ${total} makhluk. Setiap telur ialah satu istilah. Jawab betul dua kali untuk menetaskannya.`)}</p>
    ${D.levels.map((l, i) => `<div class="zoo-sec"><h2>${i + 1}. ${esc(l.name)} <span>${l.terms.filter(t => mastery(t.id) >= 2).length}/${l.terms.length}</span></h2><div class="meadow">${l.terms.map(t => { const m = mastery(t.id); return `<button class="pet ${m >= 2 ? 'met' : ''}" data-t="${t.id}">${m >= 2 ? creatureSVG(t.creature) : eggSVG(t.creature.color, m === 1)}<em lang="en">${m >= 2 ? breakable(t.term) : m ? T('Almost!', 'Hampir!') : '???'}</em></button>`; }).join('')}</div></div>`).join('')}</section>`;
  $$('.pet', root).forEach(b => b.onclick = () => card(TERM[b.dataset.t]));
}
function card(t) {
  const m = mastery(t.id), l = D.levels[t.level];
  if (m < 2) {
    sfx('tap'); const x = modal(`<div class="zoo-card">${eggSVG(t.creature.color, m === 1)}<h2>${m ? T('This egg is cracking!', 'Telur ini mula retak!') : T('A mystery egg', 'Telur misteri')}</h2><p>${T(`It comes from level ${t.level + 1}, "${esc(l.name)}". ${m ? 'One more right answer hatches it.' : 'Get its term right twice in any game mode.'}`, `Ia dari tahap ${t.level + 1}, "${esc(l.name)}". ${m ? 'Satu lagi jawapan betul akan menetaskannya.' : 'Jawab istilahnya dengan betul dua kali dalam mana-mana mod.'}`)}</p><p><button class="btn go" data-p>${T('Play Match Game', 'Main Match Game')}</button></p></div>`);
    $('[data-p]', x).onclick = () => (t.level === 0 || lv(t.level - 1).quiz ? go('play', { level: t.level, mode: 'match' }) : toast(T('First open that level on the map.', 'Buka tahap itu di peta dahulu.'), '🔒')); return;
  }
  sfx('giggle');
  const x = modal(`<div class="zoo-card"><button class="pet" style="margin:0 auto" aria-label="${T('Play with this creature', 'Main dengan makhluk ini')}">${creatureSVG(t.creature, 'happy')}</button><h2>${esc(t.term)}</h2><p style="font-size:19px">${esc(tr(t.def))}</p><p class="lead" style="color:var(--soft)">${T('Level', 'Tahap')} ${t.level + 1}: ${esc(l.name)}</p></div>`);
  const p = $('.pet', x); $('svg', p).style.width = '170px'; const tricks = [[{ transform: 'none' }, { transform: 'translateY(-34px) rotate(180deg)' }, { transform: 'rotate(360deg)' }], [{ transform: 'none' }, { transform: 'scale(1.25,.7)' }, { transform: 'scale(.8,1.25) translateY(-22px)' }, { transform: 'none' }], [{ transform: 'none' }, { transform: 'translateX(-20px) rotate(-14deg)' }, { transform: 'translateX(20px) rotate(14deg)' }, { transform: 'none' }]]; let n = 0;
  p.onclick = () => { sfx('giggle'); if (!document.documentElement.classList.contains('rm')) $('svg', p).animate(tricks[n++ % 3], { duration: 650, easing: 'ease-in-out' }); };
}

/* ---------- Shop ---------- */
const HAT = { none: ['No hat', 'Tiada topi', 0], party: ['Party hat', 'Topi parti', 30], flower: ['Flower', 'Bunga', 30], hard: ['Hard hat', 'Topi keselamatan', 50], propeller: ['Propeller cap', 'Topi kipas', 60], phones: ['Headphones', 'Fon kepala', 80], pirate: ['Pirate hat', 'Topi lanun', 100], wizard: ['Wizard hat', 'Topi ahli sihir', 130], crown: ['Crown', 'Mahkota', 250] };
const BG = { meadow: ['Meadow', 'Padang', 0], beach: ['Beach', 'Pantai', 50], server: ['Server room', 'Bilik server', 70], candy: ['Candy land', 'Dunia gula-gula', 80], castle: ['Castle', 'Istana', 100], space: ['Space', 'Angkasa', 140] };
export function shopPage(root) {
  const tryOn = { ...S.wear }; let last = null;
  root.innerHTML = `<section class="page"><h1>${T('Buddy Shop', 'Kedai Rakan')}</h1><p class="lead">${T('Click an item to try it on. Click your buddy to see the next surprise look.', 'Klik barang untuk mencubanya. Klik rakan anda untuk melihat gaya kejutan seterusnya.')}</p><div class="shop"><div class="stage"><div class="arena"></div><div class="foot"></div></div><div class="shelf"></div></div></section>`;
  const arena = $('.arena', root); arena.innerHTML = '<div class="bgd"></div>';
  const all = [...Object.keys(HAT).map(k => ['hat', k]), ...Object.keys(COLORS).map(k => ['color', k]), ...Object.keys(BG).map(k => ['bg', k])]; let peek = 0;
  const buddy = new Buddy(arena, { onPoke: () => { // live preview: try the next item that is not owned yet
    const rest = all.filter(([c, k]) => !S.own[c].includes(k)); if (!rest.length) return false;
    const [c, k] = rest[peek++ % rest.length]; wear(c, k); buddy.say(T('How do I look?', 'Macam mana gaya saya?'), 1800); return true;
  } });
  const price = (c, k) => (c === 'color' ? COLORS[k].price : (c === 'hat' ? HAT : BG)[k][2]);
  const name = (c, k) => (c === 'color' ? T(COLORS[k].en, COLORS[k].ms) : T(...(c === 'hat' ? HAT : BG)[k].slice(0, 2)));
  const wear = (c, k) => { tryOn[c] = k; last = [c, k]; if (S.own[c].includes(k)) { S.wear[c] = k; save(); emit('look'); } sfx('tap'); draw(); buddy.act('spin'); buddy.set('happy', 1500); };
  const draw = () => {
    arena.dataset.bg = tryOn.bg; $('.bgd', root).innerHTML = decor(tryOn.bg); buddy.draw({ hat: tryOn.hat, colors: COLORS[tryOn.color].c });
    const need = ['hat', 'color', 'bg'].filter(c => !S.own[c].includes(tryOn[c])), k = last && need.includes(last[0]) ? last[0] : need[0], foot = $('.foot', root);
    foot.innerHTML = k ? `<b>${name(k, tryOn[k])}</b><button class="btn gold wide" ${S.coins < price(k, tryOn[k]) ? 'disabled' : ''}>${T('Buy for', 'Beli dengan harga')} ${price(k, tryOn[k])} ${T('coins', 'syiling')}</button>${S.coins < price(k, tryOn[k]) ? `<span>${T(`You need ${price(k, tryOn[k]) - S.coins} more coins. Win a battle!`, `Perlu ${price(k, tryOn[k]) - S.coins} syiling lagi. Menangi pertarungan!`)}</span>` : ''}` : `<b>${T('Your look is saved.', 'Gaya anda disimpan.')}</b>`;
    if (k) $('.btn', foot).onclick = () => { const p = price(k, tryOn[k]); if (S.coins < p) return; S.own[k].push(tryOn[k]); S.wear[k] = tryOn[k]; addCoins(-p); emit('look'); sfx('win'); confetti(innerWidth / 2, innerHeight / 3, 60); buddy.act('jump'); buddy.set('laugh', 2000); buddy.say(T('I love it!', 'Saya suka!')); emit('check'); draw(); };
    const item = (c, key, pic) => { const own = S.own[c].includes(key); return `<button class="item ${S.wear[c] === key ? 'on' : ''} ${tryOn[c] === key && S.wear[c] !== key ? 'try' : ''}" data-c="${c}" data-k="${key}" aria-pressed="${tryOn[c] === key}">${pic}${name(c, key)}<span class="price">${own ? T('Owned', 'Dimiliki') : `<i class="coin-i"></i>${price(c, key)}`}</span></button>`; };
    $('.shelf', root).innerHTML = `<h2>${T('Hats', 'Topi')}</h2><div class="items">${Object.keys(HAT).map(k => item('hat', k, k === 'none' ? '<span style="font-size:40px;line-height:60px">🚫</span>' : `<svg viewBox="${k === 'flower' ? '98 6 72 72' : '24 -22 152 ' + (k === 'phones' ? 130 : 84)}"><g stroke="#22304A" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${HATS[k]}</g></svg>`)).join('')}</div>
      <h2>${T('Colours', 'Warna')}</h2><div class="items">${Object.keys(COLORS).map(k => { const c = COLORS[k].c || BUDDIES[S.buddy].colors; return item('color', k, `<span class="sw" style="background:linear-gradient(135deg,${c[0]} 55%,${c[1]} 55% 78%,${c[2]} 78%)"></span>`); }).join('')}</div>
      <h2>${T('Backgrounds', 'Latar belakang')}</h2><div class="items">${Object.keys(BG).map(k => item('bg', k, `<span class="arena" data-bg="${k}"></span>`)).join('')}</div>`;
    $$('.item', root).forEach(b => b.onclick = () => { const { c, k } = b.dataset; wear(c, k); $(`.item[data-c=${c}][data-k=${k}]`, root)?.focus({ preventScroll: true }); if (innerWidth < 900) scrollTo({ top: 0, behavior: 'smooth' }); });
  };
  draw();
}

/* ---------- Trophies ---------- */
const labs = () => D.levels.filter((_, i) => lv(i).lab).length;
const bosses = () => D.levels.filter((_, i) => lv(i).boss).length, quizzes = () => D.levels.filter((_, i) => lv(i).quiz).length;
const TROPHIES = [
  ['first', '⚔️', 'First Victory', 'Kemenangan Pertama', 'Win one Monster Quiz.', 'Menangi satu Monster Quiz.', () => quizzes() >= 1],
  ['lab1', '🧪', 'Lab Defender', 'Pembela Makmal', 'Win one Defense Lab.', 'Menangi satu Defense Lab.', () => labs() >= 1],
  ['laball', '🏰', 'Network Architect', 'Arkitek Rangkaian', 'Win all Defense Labs.', 'Menangi semua Defense Lab.', () => labs() >= D.levels.length],
  ['perfect', '💯', 'No Mistakes', 'Tanpa Silap', 'Win a battle with zero mistakes.', 'Menang tanpa sebarang kesilapan.', () => S.stats.perfect >= 1],
  ['hatch1', '🐣', 'Zoo Keeper', 'Penjaga Zoo', 'Hatch your first creature.', 'Tetaskan makhluk pertama.', () => zooCount() >= 1],
  ['hatch25', '🦁', 'Wild Zoo', 'Zoo Meriah', 'Hatch 25 creatures.', 'Tetaskan 25 makhluk.', () => zooCount() >= 25],
  ['hatchall', '🌍', 'Full Zoo', 'Zoo Penuh', 'Hatch every creature.', 'Tetaskan semua makhluk.', () => zooCount() >= Object.keys(TERM).length],
  ['boss1', '👹', 'Boss Breaker', 'Penewas Boss', 'Win one Boss Battle.', 'Menangi satu Boss Battle.', () => bosses() >= 1],
  ['bossall', '👑', 'King of Defense', 'Raja Pertahanan', 'Win all Boss Battles.', 'Menangi semua Boss Battle.', () => bosses() >= D.levels.length],
  ['mega', '🛡️', 'Network Hero', 'Wira Rangkaian', 'Defeat Lord Threat Actor.', 'Kalahkan Lord Threat Actor.', () => S.megaBest != null],
  ['streak3', '🔥', 'On Fire', 'Berapi-api', 'Reach a 3-day streak.', 'Capai streak 3 hari.', () => S.streak.best >= 3],
  ['streak7', '🌋', 'Unstoppable', 'Tak Terhenti', 'Reach a 7-day streak.', 'Capai streak 7 hari.', () => S.streak.best >= 7],
  ['revenge', '😈', 'Sweet Revenge', 'Balas Dendam', 'Beat 10 revenge monsters.', 'Kalahkan 10 monster balas dendam.', () => S.stats.revenge >= 10],
  ['fast', '⚡', 'Fast Hands', 'Tangan Pantas', 'Finish a Match Game in 40 seconds with no mistakes.', 'Siapkan Match Game dalam 40 saat tanpa silap.', () => S.stats.fastMatch],
  ['coins', '🪙', 'Coin Catcher', 'Pengutip Syiling', 'Catch 50 falling coins.', 'Kutip 50 syiling yang jatuh.', () => S.stats.caught >= 50],
  ['poke', '👉', 'Best Friends', 'Kawan Baik', 'Click your buddy 25 times.', 'Klik rakan anda 25 kali.', () => S.stats.pokes >= 25],
  ['style', '🎩', 'Fashion Star', 'Bintang Fesyen', 'Buy 3 things in the shop.', 'Beli 3 barang di kedai.', () => S.own.hat.length + S.own.color.length + S.own.bg.length >= 6],
  ['master', '🎓', 'Master', 'Master', 'Reach the Master rank.', 'Capai pangkat Master.', () => rankOf(S.xp) >= 3],
];
export function checkTrophies() {
  for (const [id, ico, en, ms, , , ok] of TROPHIES) if (!S.trophies[id] && ok()) { S.trophies[id] = Date.now(); save(); setTimeout(() => { sfx('win'); toast(`${T('New trophy:', 'Trofi baharu:')} <b>${T(en, ms)}</b>`, ico, false); }, 700); }
}
export function trophyPage(root) {
  checkTrophies(); const n = Object.keys(S.trophies).length;
  root.innerHTML = `<section class="page"><h1>${T('Trophy Room', 'Bilik Trofi')}</h1><p class="lead">${T(`You have ${n} of ${TROPHIES.length} trophies. Click one to look at it.`, `Anda ada ${n} daripada ${TROPHIES.length} trofi. Klik untuk melihatnya.`)}</p><div class="trophies">${TROPHIES.map(([id, i, en, ms]) => `<button class="trophy ${S.trophies[id] ? 'won' : ''}" data-id="${id}">${trophySVG(i, S.trophies[id])}${T(en, ms)}</button>`).join('')}</div></section>`;
  $$('.trophy', root).forEach(b => b.onclick = e => {
    const [id, i, en, ms, den, dms] = TROPHIES.find(t => t[0] === b.dataset.id), won = S.trophies[id]; sfx(won ? 'win' : 'tap'); if (won) confetti(e.clientX || innerWidth / 2, e.clientY || innerHeight / 2, 40, 7);
    modal(`<div class="center-t"><div class="pic">${trophySVG(i, won)}</div><h2>${T(en, ms)}</h2><p>${T(den, dms)}</p><p>${won ? `✅ ${T('You won this on', 'Anda menang pada')} ${new Date(won).toLocaleDateString(S.lang === 'ms' ? 'ms-MY' : 'en-GB')}` : `🔒 ${T('Not yet. You can do it!', 'Belum lagi. Awak boleh!')}`}</p></div>`);
  });
}

/* ---------- Review mistakes ---------- */
export function mistakesPage(root) {
  const ids = mistakes(), due = revengeList();
  root.innerHTML = `<section class="page"><h1>${T('Review Mistakes', 'Semak Kesilapan')}</h1>${ids.length ? `<p class="lead">${T('Every question you got wrong is here. Questions you beat come back later to check your memory.', 'Semua soalan yang anda salah ada di sini. Soalan yang sudah dikalahkan akan kembali kemudian untuk menguji ingatan anda.')}</p>
    ${due.length ? `<p style="margin-bottom:18px"><button class="btn bad big" data-go>👹 ${T(`Fight ${Math.min(10, due.length)} revenge monster${due.length > 1 ? 's' : ''}`, `Lawan ${Math.min(10, due.length)} monster balas dendam`)}</button></p>` : ''}
    ${ids.map(id => { const q = Q[id], r = S.q[id]; return `<article class="miss"><div class="meta"><span>${T('Level', 'Tahap')} ${q.level + 1}: ${esc(D.levels[q.level].name)}</span><span class="state ${r.box ? 'ok' : ''}">${r.box ? `✓ ${T('Beaten', 'Dikalahkan')}${r.box < 4 && r.due > Date.now() ? ', ' + T(`back in ${Math.ceil((r.due - Date.now()) / 864e5)} day(s)`, `kembali dalam ${Math.ceil((r.due - Date.now()) / 864e5)} hari`) : ''}` : T('Still to beat', 'Belum dikalahkan')}</span><span>${T(`Wrong ${r.wrong}×`, `Salah ${r.wrong}×`)}</span></div><h3>${esc(q.question)}</h3><div class="why n">${explainWrong(q, r.answer)}</div><div class="why y"><b>✓ ${rightAnswer(q)}</b><br>${esc(tr(q.explain))} ${slideTag(q)}</div></article>`; }).join('')}`
    : `<div class="empty"><div style="width:150px;margin:0 auto">${buddySVG(look({ mood: 'proud' }))}</div><h2>${T('No mistakes yet', 'Belum ada kesilapan')}</h2><p>${T('When you get a question wrong, it appears here with an explanation.', 'Apabila anda salah menjawab, soalan itu muncul di sini dengan penerangan.')}</p><p style="margin-top:14px"><button class="btn go" data-map>${T('Go to the map', 'Pergi ke peta')}</button></p></div>`}</section>`;
  $('[data-go]', root)?.addEventListener('click', () => go('revenge')); $('[data-map]', root)?.addEventListener('click', () => go('map'));
}
