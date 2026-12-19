// Writes docs/CONCEPT_AUDIT.md from data.json, so the list always matches the game.
//   npm run audit
import { readFileSync, writeFileSync } from 'node:fs';
const url = f => new URL('../' + f, import.meta.url), D = JSON.parse(readFileSync(url('data.json'), 'utf8'));
const slides = list => [...new Set(list.flatMap(o => [o.slide, ...(o.also || [])]))].sort((a, b) => a - b).join(', ');
const name = Object.fromEntries(D.levels.flatMap(l => l.terms.map(t => [t.id, t.term]))), out = [];

out.push('# Concept audit', '',
  'This list shows which slide supports each lab, question, lesson line and term. `npm run audit` makes it from `data.json`.', '',
  'Source: *Cybersecurity Week 4* (Module 11: Understanding Defense; Module 12: System and Network Defense), 140 slides. The slides belong to Cisco and are not in this repository. Slide N means page N of the PDF.', '',
  '## Labs', '', '| Level | Wave | What the player does | What the result teaches | Slides |', '|---|---|---|---|---|');
for (const l of D.levels) for (const w of l.lab.waves) { const win = w.events.at(-1).rules.findLast(r => r.ok); out.push(`| ${l.name} | ${w.title.en} | ${w.task.en} | ${win.say.en} | ${slides([w, ...w.events.flatMap(e => e.rules)])} |`); }

out.push('', '## Simplifications in the labs', '', 'The labs are models. These are the places where the model is simpler than real life, or where an example is ours and not from the slides.', '',
  '- **Example details.** Names, file names, log lines, times, hostnames, form values and the checksum numbers are made-up examples. They only show a rule from the slides.',
  '- **Defense-in-Depth, "Same lock, same trick".** A lock shape stands for a type of product or technique. Real attackers can use more than one exploit.',
  '- **Defense-in-Depth, "The open leaf".** The slides describe the artichoke with borderless networks. The lab shows one leaf, an employee phone, and protects it with MDM (slide 28) and limiting (slide 16).',
  '- **Physical Security, fences.** The intruder always fails at 2.5 m with a top guard. The slides only promise a limited delay, so the feedback says "delay".',
  '- **Physical Security, scanner.** The curves and the 8% value are example numbers. Slide 40 defines Type I and Type II errors. Slide 136 names the Crossover Error Rate (CER) as a measure of overall accuracy. The slides do not say that the CER is the point where the two rates are equal. That is the standard definition, and the game uses it.',
  '- **Segmentation, "The worm is inside".** The board shows the worm stopped at its first move. In real life, Zero Trust is a way to design access and monitoring. It is not one switch, and it does not promise to stop every worm.',
  '- **Services, "The sniffer is listening".** The encrypted text is random characters, not real ciphertext.',
  '- **Resilience, "One link is not enough".** STP is shown as a card. In a real network, it runs on the switches. The 0.5 and 60 minutes are example numbers. Slide 108 says that the change to the new path may not be immediate.',
  '- **Resilience, "Power trouble".** The slides recommend a power system with conditioning in general. The lab uses one conditioning switch for spikes, sags and brownouts.',
  '- **Embedded & IoT, "A bad hostname".** The choice is per hostname. A real DNS sinkhole uses a list of malicious hostnames.', '',
  '## Questions', '', '"Scenario" means a short workplace situation. The others are direct questions, sorting or ordering.');
for (const l of D.levels) { out.push('', `### ${l.name}`, '', '| Question | Topic | Type | Slides |', '|---|---|---|---|'); for (const q of l.questions) out.push(`| ${q.id} | ${name[q.term]} | ${q.scenario ? 'scenario' : q.type} | ${slides([q])} |`); }
out.push('', '## Before/after check', '', '| Before | After | Topic | Slide |', '|---|---|---|---|');
D.check.pre.forEach((q, i) => out.push(`| ${q.id} | ${D.check.post[i].id} | ${q.explain.en} | ${slides([q])} |`));
out.push('', '## Lesson lines and terms', '', '| Level | Lesson lines | Terms |', '|---|---|---|');
for (const l of D.levels) out.push(`| ${l.name} | ${slides(l.lesson)} | ${l.terms.map(t => `${t.term} (${slides([t])})`).join(', ')} |`);
writeFileSync(url('docs/CONCEPT_AUDIT.md'), out.join('\n') + '\n'); console.log('docs/CONCEPT_AUDIT.md is ready.');
