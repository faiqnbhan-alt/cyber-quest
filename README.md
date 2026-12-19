# Cyber Quest

A game-style study guide for **Cybersecurity Week 4** (Module 11: Understanding Defense, Module 12: System and Network Defense).
10 levels, 122 questions and 124 terms. Plain HTML, CSS and JavaScript, with no backend and nothing to install except Node.js.

## Run it

Open a terminal in this folder and run:

```
node serve.js
```

Then open <http://localhost:8080>. Press `Ctrl+C` to stop.

Do not double-click `index.html`. Browsers block a page from reading `data.json` that way.

**On your phone** (same Wi-Fi as the computer): run `node serve.js --phone` and open the address it prints. Windows may ask you to allow Node through the firewall. Anyone on the same Wi-Fi can open the game while it runs.

**If port 8080 is busy:** `node serve.js 8090`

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
  "creature": { "shape": "blob", "color": "#5AC8E8", "feature": "ears", "icon": "🔑" }
}
```

- Shapes: `blob` `drop` `cube` `star` `ghost` `egg` `cloud` `bell`
- Features: `ears` `horns` `antenna` `leaf` `tuft` `fins` `bow` `spikes`

If the game does not start after an edit, the page shows where the mistake in `data.json` is.

## Put it online

All links are relative, so the folder works on GitHub Pages as it is. `serve.js` is only for your own computer.

## Files

| File | What it does |
|---|---|
| `data.json` | Levels, lessons, terms, creatures, questions |
| `index.html`, `css/style.css` | Page and design |
| `js/art.js` | All characters, drawn in SVG |
| `js/core.js` | Saving, XP, hearts, streak, spaced repetition |
| `js/map.js` | Level map |
| `js/battle.js`, `js/drag.js` | Quiz, Boss Battle, revenge monsters, Mega Boss, drag answers |
| `js/modes.js` | Memory Zoo, Match Game, lessons |
| `js/pages.js` | My Zoo, Shop, Trophy Room, Mistakes |
| `js/buddy.js`, `js/fx.js`, `js/main.js` | Buddy, sound and effects, menus |

Progress is saved in the browser (localStorage), so each device has its own progress. Fonts load from Google Fonts. Offline, the game uses your system fonts.
