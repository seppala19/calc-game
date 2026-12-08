# Calc Streak

A streak game for AP Calculus AB/BC, covering Units 1 to 4. Answer multiple-choice questions in a row. Each correct answer makes the next question harder, and one wrong answer ends the streak.

**Play it:** https://seppala19.github.io/calc-game/

It is a static website (HTML, CSS and JavaScript, no frameworks), and it works on phones, tablets and laptops.

## How it plays

- The home screen has Play, Quick play (starts at once with your last selection), Formula sheet (Units 1 to 4, a study aid: the AP exam does not provide one), Best streaks and How it works. The browser Back button moves between these screens, and leaving a run ends it like Quit does.
- Four choices per question, in the style of the AP exam.
- The level rises by one for each correct answer, up to level 5. If no unused question is left at the current level, the game uses the nearest level that has one. The level shown never goes down.
- A wrong answer ends the streak and shows the correct answer with an explanation.
- You win by answering every question in your selection.
- Your best streaks are saved in your own browser. There is a separate best for Unit 1, 2, 3 and 4, for Units 1–3, for all four units, and for the pairs 1+2, 1+3 and 2+3. The buttons cover the first six; a pair is chosen by picking All units and clearing the other units.
- A best is recorded only when every subtopic of the chosen units is ticked. Anything else is a practice run.
- A best earned as "All units" before Unit 4 existed is now shown as Units 1–3.
- When a run ends, a summary shows your streak, the level you reached, your best, and whether you set a new best. The Best streaks screen has a button to erase all bests, with a confirmation.
- Your last selection of units and subtopics is remembered.
- On a keyboard, press **1** to **4** to answer and **Enter** for the next question.
- A **Scratchpad** button (or the **S** key) opens a drawing area beside a copy of the question, for working a problem out. It works with a mouse, a finger or a stylus (a stylus eraser works too, and a hand resting on the screen is ignored while a stylus is in use). It has Pen, Eraser, Undo and Clear, keeps your drawing for the current question, and starts blank on the next one. The browser Back button closes it first.
- Short animations mark right and wrong answers and a rising streak. They are switched off when your device asks for reduced motion.

## Add it to your home screen

- **iPhone or iPad (Safari):** tap Share, then Add to Home Screen.
- **Android (Chrome):** open the menu, then Add to Home screen (or Install app).

It then opens full screen with its own icon. After the first visit the game works offline: a service worker (`sw.js`) saves every file on the device. When the device is online, a newly published version is loaded, and the saved copy is replaced the next time the game is opened. A run is never interrupted.

The game stores only your best streaks and last selection, in your browser. See [privacy.html](privacy.html).

## What it covers

**Unit 1: Limits and Continuity**
Limits from graphs and tables, algebraic limits, squeeze theorem and trig limits, continuity, asymptotes and limits at infinity, Intermediate Value Theorem.

**Unit 2: Differentiation, Definition and Fundamental Properties**
Average and instantaneous rates of change, definition of the derivative, differentiability and continuity, power rule, derivatives of sin, cos, e^x and ln x, product and quotient rules, derivatives of tan, cot, sec and csc, tangent lines.

**Unit 3: Differentiation, Composite, Implicit and Inverse Functions**
Chain rule, implicit differentiation, derivatives of inverse functions, derivatives of inverse trig functions, choosing and combining rules, higher-order derivatives, and long questions that combine several rules.

**Unit 4: Contextual Applications of Differentiation**
The meaning of the derivative in context, straight-line motion, rates of change in other contexts, related rates, local linearity and linear approximation, L'Hôpital's rule.

There are 600 questions: 20 per subtopic in Units 1 and 2 (4 for each level), 40 per subtopic in Unit 3 (8 for each level), 20 long questions in Unit 3 (levels 3 to 5), and 10 per subtopic in Unit 4 (2 for each level). They are original practice problems in the style of the AP exam, not College Board material. The answer key was checked by solving each question independently and confirming that exactly one choice is correct.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The game page |
| `app.js` | Game logic: unit and subtopic choice, levels, streaks, saved bests |
| `questions.js` | **All subtopics and questions.** This is the file to check or edit |
| `render.js` | Draws the math, tables and graphs |
| `scratchpad.js` | The drawing scratchpad (mouse, touch and stylus) |
| `style.css` | Layout and colours (light and dark) |
| `review.html`, `review.js` | A page that lists every question with its answer and explanation |
| `privacy.html` | The privacy page |
| `sw.js` | Saves the game on the device so it works offline. If you add a file to the game, add it to the lists at the top of this file |
| `version.js`, `bump-version.ps1` | The version number, and the script that changes it |
| `vendor/` | KaTeX and the font, stored here so nothing is loaded from the internet, with their licenses |
| `favicon.png` | Tab icon |
| `manifest.webmanifest`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` | The logo, and what lets the game be added to a phone's home screen as an app |

## Publishing a new version

1. Run this with the new number:

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\bump-version.ps1 1.2.1
   ```

2. Publish all the changed files together. If a file the game needs is missing on the site, installed copies stay on the old version.

Without a new version number, installed copies keep their old saved files.

The math is shown with [KaTeX](https://katex.org), and the text uses the Plus Jakarta Sans font. Both are bundled in the `vendor` folder (KaTeX 0.19.1 and Plus Jakarta Sans 5.3.0, unchanged apart from keeping only the woff2 font files), so the game needs no internet connection once it has been opened once. If the math cannot load, the game says so and does not start.

## Checking or adding questions

Open `review.html` to read every question with the math displayed. The correct choice is listed first. The game shuffles the order.

To add a question, add an entry to `window.QUESTIONS` in `questions.js`:

```js
{
  id: 'pow-1c',                // unique
  subtopic: 'u2-power',        // an id from window.SUBTOPICS
  level: 1,                    // 1 (easiest) to 5 (hardest)
  stem: tex`If \(f(x)=x^4\), then \(f'(x)=\)`,
  correct: tex`\(4x^3\)`,
  wrong: [tex`\(x^3\)`, tex`\(4x^4\)`, tex`\(3x^4\)`],   // exactly three
  explanation: tex`Bring down the exponent and subtract \(1\): \(4x^3\).`,
},
```

- Put math between `\(` and `\)`, and write any string that contains math as tex`...` so the backslashes are kept.
- Keep the wrong choices similar in length and style to the correct one.
- The explanation is shown after a wrong answer, so it must not refer to choice letters, because the order is shuffled.
- A question can have an optional `figure`: a table (`{ type: 'table', rows: [...] }`) or a graph (`{ type: 'graph', x, y, label, ... }`). Existing questions such as `gt-1a` and `gt-1b` show how to write them.
- To add a subtopic, add it to `window.SUBTOPICS` with its unit number (1 to 4). Subtopics with no questions show as "coming soon".

## Run it yourself

There is no build step. Open `index.html` in a browser. To publish it, put the files in a GitHub repository and turn on GitHub Pages (Settings, Pages, deploy from the `main` branch, root folder).
