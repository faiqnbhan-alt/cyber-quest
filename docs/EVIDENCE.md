# Evidence of testing and review

Date: 19 December 2026. The reviewers below were separate AI agents (Claude). They did not write the game. **They do not replace a check by a real lecturer or tests with real players.** Those are still to do.

## Automatic tests

| Command | What it proves |
|---|---|
| `npm test` (75 tests) | Every question has one correct answer and a slide number. Every English text has a Malay text. Sort and order items are used once. Every winning lab setup wins and every losing setup loses. Every possible setup of every lab gives a result. Every lab message can appear in the game. Old saves open without errors |
| `npm run shots` (496 screenshots) | A real browser plays the first run, all 10 labs, one quiz, one boss, the before/after check, the Mega Boss and the other pages, at 1280×720 and 390×844, in English and Malay. It fails on page errors, failed requests, cut text, small buttons and controls off the screen |

The laptop run drags the cards with the mouse. The phone run taps. A third run uses only the keyboard.

## Review 1: strict cybersecurity lecturer (text against slides)

The reviewer read every sentence, question, option and lab result against the text of all 140 slides.
Result: no wrong answer keys; 25 findings (2 errors, 7 misleading, 5 slide numbers, 11 language). All 25 were fixed.

| Finding | Fix |
|---|---|
| The slides do not explain that the CER is the point where both error rates are equal | The lab now says that this is extra knowledge |
| "The sniffer learns nothing" was too strong. A criminal can still see that there is a connection | Now: the sniffer cannot read the password or the file |
| Age 150 could also be stopped by the Size rule, because it has 3 characters | The age is now 99, so only Range stops it |
| The scanner lab suggested that the CER is always the right setting for a door | The result now says that Type II is still the more important error for a secure door |
| A VLAN question gave its answer away | Rewritten |
| "Role does not matter in Zero Trust" was too strong | Now: managers are monitored too |
| The worm lab promised that Zero Trust sees a worm at its first move | Now: the worm cannot move around unseen |
| "WPA fixed its weaknesses" (WEP) was too strong | Now: WPA was the response to them |
| A battery appeared in the disposal lab even when the player chose the normal bin | The event is now "The harmful parts leave the building" |
| 5 incomplete slide numbers | Corrected |
| 11 language points, such as two Malay words for "private network" | Corrected. One Malay word is now used for each idea |

## Review 2: player who sees only screenshots

The reviewer saw only screenshots, never the code or the brief.

| Finding | Fix |
|---|---|
| Trophy messages covered the next button and the titles | One message at a time, in a corner, never over a dialog, and not carried to the next page |
| A fence that failed still looked green | The choice that let the attack through now gets a red border, in every lab |
| On a phone, the button covered the last cards | Cards use two columns, and the button stays at the bottom only when you can press it |
| Icons lost their lines in dark mode | Icons have a light tile in dark mode |
| "HACKED!" appeared for a power problem or bad data | New labels: DAMAGED, POWER LOST, BAD DATA, EXPOSED, STOLEN, READ, SAFE |
| Some messages did not say what to change | The worm, phone and scanner messages now point to it |
| A correct flag looked red | Green after a win |
| The boss covered its own health bar with a speech bubble | The bubble is beside the boss |
| Long labels overlapped on phones | They are now in a strip below the board |
| The moving packet stopped on top of the name | It parks on the corner |
| After the Mega Boss, the button said "Next: Mega Boss" | There is now a real ending |
| The result button was below the screen on a small laptop | Smaller buddy on low screens |
| Grey buttons gave no reason | "Place all the cards first." or "Flag one first." |
| The backup link was hidden, and downtime stayed at 0 after a loss | More space between the rows, and downtime rises after a loss |
| The sticker choice and the way to get 3 stars were not explained | Both are explained |

Not changed, with reasons:

- **Only one mistake is shown at a time.** The attack stops where it gets through, as in real life. The red border shows what to fix for that attack.
- **Questions stay in English in Malay mode.** This is on purpose, because students need the English terms. The check now says so.
- **Boss phase 1 uses a lab that the player knows.** It is a test of what they learned. The boss now appears on the screen.

## Review 3: second lecturer pass

A new reviewer read the corrected text from the beginning. Result: 0 errors, 0 wrong slide numbers, 3 misleading lines and 1 language point. All 4 were fixed.

| Finding | Fix |
|---|---|
| The honeyfile message sounded like a general rule about where to put honeyfiles | It now explains the reason in this lab: the attacker is still outside |
| "Someone opens the HR file" was false when access control worked | Now: "tries to open" |
| A reason said "thousands of devices", but the question says 500 | Now: 500 |
| A Malay line said that an attacker cannot move at all | Now: cannot move freely to every part |

## Still to do by the author

- A real lecturer checks the content. Start with [CONCEPT_AUDIT.md](CONCEPT_AUDIT.md).
- Classmates play and send their result line. Put the averages in [DOKUMENTASI.md](DOKUMENTASI.md).
- Play once on a real phone. The tests only use a phone-sized browser.
