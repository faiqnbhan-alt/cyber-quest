# Cyber Quest

A game-style study guide for **Cybersecurity Week 4** (Module 11: Understanding Defense, Module 12: System and Network Defense).
You build a defense, then an attack plays out on it. If the defense is wrong, you see how the attack got through, why, and on which slide to read more.

**Play it: <https://faiqnbhan-alt.github.io/cyber-quest/>** (laptop or phone, no account)

- 10 Defense Labs, 122 questions and 124 terms, in English and Bahasa Melayu
- Every lab result, question, lesson line and term shows its slide number
- Plain HTML, CSS and JavaScript. No backend, no build step, no personal data

Documents: [Dokumentasi (BM)](docs/DOKUMENTASI.md) · [Concept audit](docs/CONCEPT_AUDIT.md) · [Evidence of testing and review](docs/EVIDENCE.md) · [Video script](docs/VIDEO_SCRIPT.md)

## Run it

Open a terminal in this folder and run:

```
node serve.js
```

Then open <http://localhost:8080>. Press `Ctrl+C` to stop.

Do not double-click `index.html`. Browsers block a page from reading `data.json` that way.

**On your phone** (same Wi-Fi as the computer): run `node serve.js --phone` and open the address it prints. Windows may ask you to allow Node through the firewall. Anyone on the same Wi-Fi can open the game while it runs.

**If port 8080 is busy:** `node serve.js 8090`

**Demo mode:** add `?demo=1` to the address to open every level. It uses its own save, so your progress is safe.

## Check it

```
npm install
npm test
npm run shots
```

- `npm test` checks every question, translation, slide number and old save, and plays every possible setup of every lab.
- `npm run shots` plays the game in a real browser on laptop and phone sizes, in both languages. It saves screenshots in `shots/`, and fails on page errors, cut text or controls off the screen. It uses the Playwright browser if you have it, or Edge or Chrome. To run one part: `npm run shots -- phone ms lab-segment`.
- `npm run audit` writes `docs/CONCEPT_AUDIT.md` again after you change `data.json`.
- `node tools/summarise.mjs results.txt` reads the result lines that players copied, and prints the averages.

These packages are only for testing. The game itself does not use them.

## Change the questions

Everything you study is in `data.json`. Edit it, save, and reload the page.

A question with four answers:

```json
{
  "id": "assets-13",
  "type": "choice",
  "show": "creatures",
  "difficulty": "easy",
  "term": "the-id-of-a-term-in-this-level",
  "slide": 4,
  "question": "Your question?",
  "options": [
    { "text": "Right answer", "correct": true },
    { "text": "Wrong answer", "why": { "en": "Why it is wrong.", "ms": "Sebab ia salah." } },
    { "text": "Another term", "term": "id-of-that-term" },
    { "text": "Wrong answer", "why": { "en": "...", "ms": "..." } }
  ],
  "explain": { "en": "Why the right answer is right.", "ms": "Sebab jawapan itu betul." }
}
```

- `id` must be unique. Progress is saved by `id`, so do not change the old ones.
- `show` is `"buttons"` or `"creatures"`. `difficulty` is `easy`, `medium` or `hard`.
- A wrong answer with `term` uses that term's definition as its explanation.
- `"type": "sort"` uses `"groups": [{ "name": "Group", "items": ["a", "b"] }]` instead of `options`.
- `"type": "order"` uses `"steps": ["first", "second", "third"]` instead of `options`.

A term, which is also a creature in My Zoo:

```json
{
  "id": "my-term",
  "term": "My term",
  "def": { "en": "What it means.", "ms": "Maksudnya." },
  "slide": 4,
  "creature": { "shape": "blob", "color": "#5AC8E8", "feature": "ears", "icon": "🔑" }
}
```

- Shapes: `blob` `drop` `cube` `star` `ghost` `egg` `cloud` `bell`
- Features: `ears` `horns` `antenna` `leaf` `tuft` `fins` `bow` `spikes`

## Change a lab

Each level has a `lab` in `data.json` with two or three `waves`. One engine plays all of them.

- `scene` is the board. A cell is a `node` (a fixed part), a `zone` (cards go here), a `switch`, a `cycle` (tap to change a lock), a `flag` or a `slider`.
- `events` are the attacks. Each event has `rules`. The first rule whose `when` fits the player's setup decides what happens, what the buddy says, and the slide number.
- `wins` and `loses` are example setups. `npm test` checks them.

If the game does not start after an edit, the page shows where the mistake in `data.json` is.

## Put it online

All links are relative, so the folder works on GitHub Pages as it is. `serve.js` is only for your own computer.

## Files

| File | What it does |
|---|---|
| `data.json` | Levels, labs, lessons, terms, creatures, questions, before/after check |
| `index.html`, `css/style.css` | Page and design |
| `js/art.js` | All characters, drawn in SVG |
| `js/core.js` | Saving, XP, hearts, streak, spaced repetition |
| `js/save.js` | Save file format and updates for old saves |
| `js/labs.js`, `js/labrules.js`, `js/labart.js` | Defense Labs: screen, rules, icons |
| `js/check.js` | Before/after check |
| `js/map.js` | Level map |
| `js/battle.js`, `js/drag.js` | Quiz, Boss Battle, revenge monsters, Mega Boss, drag answers |
| `js/modes.js` | Memory Zoo, Match Game, lessons |
| `js/pages.js` | My Zoo, Shop, Trophy Room, Mistakes |
| `js/buddy.js`, `js/fx.js`, `js/main.js` | Buddy, sound and effects, menus |

Progress is saved in the browser (localStorage), so each device has its own progress. Fonts load from Google Fonts. Offline, the game uses your system fonts.

The lecture slides are Cisco material. They are not in this repository.
