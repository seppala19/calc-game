# Calc Streak

AP Calculus AB and BC practice, Units 1 to 4, with 1200 multiple-choice questions.

**Play it:** https://seppala19.github.io/calc-game/

It is a static website (HTML, CSS and JavaScript, no framework, no build step, no server). It works on phones, tablets and laptops, and offline after the first visit.

## Five ways to play

| Mode | What happens |
| --- | --- |
| **Streak** | Questions get harder as you go (level 1 to 5). One miss ends the run. |
| **Practice** | You pick units and subtopics. Each answer is followed by the explanation. No game over; finish whenever you like for a summary. The scratchpad and formula sheet are available. |
| **Exam sprint** | 15 questions in 30 minutes, three at each level, from the units you pick. Skip, return and flag. No feedback until the end, then a review of all 15. No formula sheet. |
| **Daily set** | 10 questions chosen from the date, so everyone gets the same set. One try a day, a result to copy as text, and a count of days in a row. |
| **Weak spots** | Appears after 20 answers. 15 questions: past mistakes first, then the subtopics with the lowest share of right answers. |

"Repeat last" on the home screen starts the last of these again (never the Daily set).

## Around the modes

- **Library:** every question, filtered by unit, subtopic, level and status (not seen yet, answered right, missed), with a text search. Reading a question or showing its answer records nothing, and "Practice these" starts a run with the current filter. Closed while a sprint runs and while today's Daily set is unfinished.
- **Review mistakes:** when mistakes are due, the home screen offers a run of just those.
- **See the rule:** a link under each explanation opens the formula sheet at that subtopic's section. Hidden while a sprint runs, and while the Daily set is unfinished except under the question just answered.

## The run curve

A Streak run is drawn as a curve: each right answer adds one question along the axis, and the curve is steeper at a higher level. A miss is drawn as a jump discontinuity: an open circle where the run was heading and a filled point on the axis. The home screen draws your best run. A best set before version 2.0 has no recorded levels, so it is drawn with the normal level order (1, 2, 3, 4, then 5).

## Rules worth knowing

- **Streak:** you win by answering every question in your selection. The level never goes down; if a level runs out of questions, a nearby one is used.
- **Best streaks** need a full set: Unit 1, 2, 3 or 4, Units 1–3, All units, or the pairs 1+2, 1+3 or 2+3 with every subtopic ticked. A pair is chosen by picking All units and clearing the other units.
- **Exam sprint:** unanswered questions count as wrong in the score, but are not counted in Stats or Mistakes. The clock keeps running if you leave or reload.
- **Daily set:** the date is your device's local date. Each question is picked by hashing the date with its id, so adding a few questions rarely changes a day's set. Players on different versions of the question bank (such as 2.0 and 2.1, which doubled it) can get different sets.
- **Unseen first:** Streak, Practice, Exam sprint and Weak spots prefer a question never answered, then the one answered longest ago, among those that fit the mode's rules.
- **Mistakes:** a missed question comes back after 1 day, then 3, then 7, and leaves the list after a right answer at all three. A wrong answer starts again at 1 day; a right answer before the date changes nothing.

## Keyboard

**1** to **4** answer, **Enter** next, **S** scratchpad, **F** flag (Exam sprint, where the arrow keys also move between questions), **Escape** closes a panel.

## What is saved, and where

Everything is in the browser's `localStorage` on the device. Nothing is sent anywhere. See [privacy.html](privacy.html).

| Key | Holds |
| --- | --- |
| `calc-streak.best.<set>` | Best streak per unit set, a plain number. Unchanged since version 1. `both` is Units 1+2, `all` is Units 1–3, `u1234` is All units. |
| `calc-streak.selection` | The units and subtopics last chosen for Streak. Unchanged since version 1. |
| `calc-streak.v2` | Settings, totals per subtopic, mistakes and their review dates, when each question was last answered, sprint bests and a running sprint, Daily set results, best-run levels. |
| `calc-streak.log` | The last 3000 answers: question id, mode, right or wrong, seconds, time. |

The first time version 2 runs, it creates the new keys beside the old ones and changes neither old key. **Settings** can export everything to a JSON file, import such a file (after showing what it holds and asking), and erase it all.

## Add it to your home screen

- **iPhone or iPad (Safari):** tap Share, then Add to Home Screen. An icon already added keeps the old picture until you add it again.
- **Android (Chrome):** open the menu, then Add to Home screen (or Install app).

The service worker (`sw.js`) saves every file on the device. When online, a newly published version is loaded, and the saved copy is replaced the next time the game is opened. A run is never interrupted.

## Questions

1200 questions: 40 per subtopic in Units 1 and 2 (8 for each level), 80 per subtopic in Unit 3 (16 for each level), 40 long questions in Unit 3 (levels 3 to 5), and 20 per subtopic in Unit 4 (4 for each level). They are original practice problems in the style of the AP exam, not College Board material. The answer key was checked by solving each question independently.

Open `review.html` to read every question with its math. The correct choice is listed first; the game shuffles the order.

To add a question, add an entry to `window.QUESTIONS` in `questions.js`:

```js
{
  id: 'pow-1c',                // unique, and never reused
  subtopic: 'u2-power',        // an id from window.SUBTOPICS
  level: 1,                    // 1 (easiest) to 5 (hardest)
  stem: tex`If \(f(x)=x^4\), then \(f'(x)=\)`,
  correct: tex`\(4x^3\)`,
  wrong: [tex`\(x^3\)`, tex`\(4x^4\)`, tex`\(3x^4\)`],   // exactly three
  explanation: tex`Bring down the exponent and subtract \(1\): \(4x^3\).`,
},
```

- Put math between `\(` and `\)`, and write any string with math as tex`...` so the backslashes are kept.
- Keep the wrong choices similar in length and style to the correct one.
- The explanation must not refer to choice letters, because the order is shuffled.
- A question can have a `figure`: a table (`{ type: 'table', rows: [...] }`) or a graph (`{ type: 'graph', x, y, label, ... }`).

Saved history refers to questions by id, so changing an id loses its history.

## Files

| File | What it does |
| --- | --- |
| `index.html`, `style.css` | The page and the design (colours and sizes are custom properties at the top of the CSS) |
| `questions.js` | **All subtopics and questions** |
| `engine.js` | The rules of every mode, with no page or storage |
| `store.js` | Everything saved, migration, export, import, erase |
| `app.js` | Navigation, home screen, formula sheet |
| `setup.js` | Choosing what to play, and Repeat last |
| `play.js` | The question screen and the Streak run |
| `modes.js` | Practice, Weak spots, retrying a mistake |
| `sprint.js`, `daily.js` | Exam sprint and Daily set |
| `stats.js`, `settings.js` | Stats and Mistakes; Settings |
| `library.js` | The Library |
| `curve.js` | The run curve |
| `render.js` | Math, tables and graphs |
| `scratchpad.js`, `sound.js`, `theme.js` | Drawing pad, sounds, theme and motion before first paint |
| `review.html`, `review.js` | Every question with its answer and explanation |
| `privacy.html` | The privacy page |
| `sw.js` | Offline copy. A new file must be added to its lists |
| `version.js`, `bump-version.ps1` | The version number, and the script that changes it |
| `manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png`, `favicon.png`, `screenshots/` | Installing as an app |
| `vendor/` | KaTeX 0.19.1 and the fonts (Literata and Atkinson Hyperlegible Next, from Fontsource 5.3.0), with their licenses |
| `tests/` | Tests for `engine.js` and `store.js`. Not part of the app or its offline copy |

## Tests

Serve the folder over HTTP (service workers and tests need it) and open `tests/index.html`. The page lists passes and failures.

## Publishing a new version

1. Run this with the new number:

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\bump-version.ps1 2.0.1
   ```

2. Publish all the changed files together. If a file the game needs is missing on the site, installed copies stay on the old version.

Without a new version number, installed copies keep their old saved files.
