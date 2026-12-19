# Cyber Quest upgrade: tasks

Goal: put the security concepts into the gameplay, with facts that a lecturer can check by slide number.
Source: `reference/Cybersecurity Week 4.pdf` (local only, never committed). PDF page N = printed slide N.

## Phase 1: foundations
- [x] Read the code, `data.json` and all 140 slides
- [x] Ignore `reference/`
- [ ] Save version and migration (`js/save.js`)
- [ ] `slide` on every question, lesson line and term; `Slide N` in feedback

## Phase 2: lab engine and the first four labs
- [ ] Rules engine with no page code (`js/labrules.js`), so tests can run it
- [ ] Lab screen: zone, toggle and path boards (`js/labs.js`), icons (`js/labart.js`)
- [ ] Labs: Defense-in-Depth, Segmentation, Assets, Application Security
- [ ] First 60 seconds: title, buddy, Lab 1, map

## Phase 3: the other labs
- [ ] Labs: Services, Physical, Resilience, IoT, Policies, Wireless
- [ ] Boss Battle phase 1 is the lab

## Phase 4: questions and evidence
- [ ] At least 4 scenario rewrites per level
- [ ] Before/after check, `Copy my result`, `tools/summarise.mjs`

## Phase 5: polish and review
- [ ] Memory Zoo labels, reduced motion, tap + drag + keyboard
- [ ] Lecturer review (twice) and screenshot-only review, recorded in `docs/EVIDENCE.md`
- [ ] README, DOKUMENTASI, CONCEPT_AUDIT, VIDEO_SCRIPT, `?demo=1`

## Phase 6: final check
- [ ] `npm test` and `npm run shots` pass; nothing from `reference/` in git

## For the author to do
- [ ] Collect real before/after lines from classmates and fill in `docs/DOKUMENTASI.md`
- [ ] Ask the lecturer to validate the content (start with `docs/CONCEPT_AUDIT.md`)
- [ ] Record the video with `docs/VIDEO_SCRIPT.md`
