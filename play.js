// The question screen, shared by every mode, and the Streak run.
//
// A mode hands Play.start() a session:
//   mode            name saved with each answer
//   count(), note() the line above the question, and the smaller one under it
//   levels()        the run curve, if the mode has one
//   next()          { question, order } or null when there is nothing left
//   answer(right)   { title, why, next } to carry on, or { result }
//   finish()        the result when next() has nothing left
// Optional: formulas (offer the sheet), quitLabel, quit(), shown(), key(event),
// choose(button) to hold a choice without marking it, left() when the screen goes.
// A result is { title, note, curve, keepQuestion, why, body, actions }.
(function () {
  const { $, el, math } = window.App;
  const E = window.Engine;
  const store = window.Store.main;
  const S = window.SUBTOPICS;
  const Q = window.QUESTIONS;
  const LETTERS = ['A', 'B', 'C', 'D'];

  let session = null;
  let view = null; // the question on screen: { question, buttons, shownAt, answered }

  const subtopicName = (id) => S.find((s) => s.id === id).name;

  // ---------- Drawing a question ----------

  // Long inline math cannot wrap. If the question is wider than the screen, the
  // text shrinks just enough to fit, and scrolls sideways only as a last resort.
  function fit(stem, smallest = 16) {
    stem.style.fontSize = '';
    stem.classList.remove('scroll');
    if (stem.scrollWidth <= stem.clientWidth) return;
    const base = parseFloat(getComputedStyle(stem).fontSize);
    const size = Math.max(smallest, Math.floor(base * (stem.clientWidth / stem.scrollWidth) * 0.98));
    stem.style.fontSize = `${size}px`;
    if (stem.scrollWidth > stem.clientWidth) stem.classList.add('scroll');
  }

  // The same for every block of math text in a part of the page, once it is shown.
  function fitAll(root) {
    for (const block of root.querySelectorAll('.stem, .stem-line')) fit(block);
    // Explanations may shrink further before they have to scroll.
    for (const block of root.querySelectorAll('.why p')) fit(block, 14);
  }

  // Two columns on a laptop, unless an answer would not fit in half the width.
  function arrangeChoices() {
    const choices = $('choices');
    choices.classList.add('two');
    const answers = [...choices.querySelectorAll('.answer')];
    if (answers.some((a) => a.scrollWidth > a.clientWidth + 1)) choices.classList.remove('two');
  }

  // order lists indexes into [correct, ...wrong]: the choices as shown.
  function drawQuestion(question, order, choose) {
    $('topic').textContent = subtopicName(question.subtopic);
    $('figure').textContent = '';
    if (question.figure) $('figure').appendChild(window.CalcRender.figure(question.figure));
    $('stem').textContent = question.stem;

    const texts = [question.correct, ...question.wrong];
    const choices = $('choices');
    choices.textContent = '';
    const buttons = order.map((index, place) => {
      const button = choices.appendChild(el('button', 'choice'));
      button.type = 'button';
      button.dataset.index = index;
      if (index === 0) button.dataset.correct = 'true';
      button.appendChild(el('span', 'letter', LETTERS[place]));
      button.appendChild(el('span', 'answer', texts[index]));
      button.addEventListener('click', () => choose(button));
      return button;
    });

    math($('figure'));
    math($('stem'));
    math(choices);
    fit($('stem'));
    arrangeChoices();
    return buttons;
  }

  // Circles the right letter or crosses out a wrong one, and says so in words.
  // Marking never changes the layout: where the words would make the box grow or
  // squeeze the answer, they are left for screen readers only.
  function mark(button, kind, words) {
    const height = button.offsetHeight;
    button.classList.add(kind);
    const verdict = button.appendChild(el('span', 'verdict', words));
    const answer = button.querySelector('.answer');
    if (height && (button.offsetHeight !== height || answer.scrollWidth > answer.clientWidth + 1)) {
      verdict.className = 'sr-only';
    }
  }

  // A question with its answer shown, for reviews: the choices are not buttons.
  // pick is the index chosen into [correct, ...wrong], or null.
  function reviewNodes(question, order, pick = null) {
    const nodes = [el('p', 'topic', subtopicName(question.subtopic))];
    if (question.figure) nodes.push(window.CalcRender.figure(question.figure));
    nodes.push(el('div', 'stem', question.stem));
    const texts = [question.correct, ...question.wrong];
    const list = el('div', 'choices');
    order.forEach((index, place) => {
      const row = list.appendChild(el('div', 'choice'));
      row.appendChild(el('span', 'letter', LETTERS[place]));
      row.appendChild(el('span', 'answer', texts[index]));
      if (index === 0) mark(row, 'correct', pick === 0 ? 'Your answer, correct' : 'Correct answer');
      else if (index === pick) mark(row, 'wrong', 'Your answer');
    });
    const why = el('div', 'why');
    why.append(...window.App.explanation(question));
    nodes.push(list, why);
    for (const node of nodes.slice(0, -1)) math(node);
    return nodes;
  }

  // ---------- Running a session ----------

  function setView(name) {
    $('game').dataset.view = name;
    const result = name === 'result';
    $('result-head').hidden = !result;
    $('result-plot').hidden = !result;
    $('result-actions').hidden = !result;
  }

  function updateBar(animate = '') {
    $('count').textContent = session.count();
    $('timer').hidden = !session.sprint;
    $('bar-note').textContent = session.note ? session.note() : '';
    const levels = session.levels ? session.levels() : null;
    $('run-plot').hidden = !levels;
    if (levels) window.RunCurve.draw($('run-strip'), { levels, strip: true, animate });
  }

  function advance() {
    const item = session.next();
    if (!item) {
      const result = session.finish();
      if (result) showResult(result); // a single retry just goes back
      return;
    }
    setView('play');
    window.Scratchpad.reset();
    $('game').classList.remove('just-answered');
    $('feedback').hidden = true;
    $('question').hidden = false;
    $('quit-button').textContent = session.quitLabel || 'Quit run';
    $('quit-button').hidden = false;
    $('pad-open').hidden = !window.Scratchpad.supported;
    $('sheet-open').hidden = !session.formulas;
    $('sprint-controls').hidden = !session.sprint;
    $('key-hint').textContent = session.sprint
      ? 'Press 1 to 4 to choose, Enter for the next question, F to flag, S for the scratchpad.'
      : 'Press 1 to 4 to answer, Enter for the next question, S for the scratchpad.';
    view = { question: item.question, shownAt: performance.now(), answered: false };
    // The bar goes first: the question is measured with the page in its final shape.
    updateBar();
    view.buttons = drawQuestion(item.question, item.order, choose);
    session.shown?.();
    if (!session) return;
    window.scrollTo(0, 0);
    $('stem').focus({ preventScroll: true });
  }

  function choose(picked) {
    if (!view || view.answered) return;
    if (session.choose) return session.choose(picked);
    view.answered = true;
    const { question, buttons } = view;
    for (const button of buttons) button.disabled = true;

    const right = picked.dataset.correct === 'true';
    const answer = buttons.find((b) => b.dataset.correct === 'true');
    $('game').classList.add('just-answered');
    if (right) mark(picked, 'correct', 'Correct');
    else {
      mark(picked, 'wrong', 'Your answer');
      mark(answer, 'correct', 'Correct answer');
    }

    const seconds = Math.min((performance.now() - view.shownAt) / 1000, 3600);
    store.record({ id: question.id, subtopic: question.subtopic, mode: session.mode, right, seconds });
    window.Sound?.play(right ? 'right' : 'wrong');

    const outcome = session.answer(right, question, Number(picked.dataset.index));
    const said = right ? 'Correct.' : `Wrong. The correct answer is ${answer.querySelector('.letter').textContent}.`;
    window.App.announce(outcome.result ? `${said} ${outcome.result.title}` : said);

    if (outcome.result) return showResult(outcome.result);
    updateBar(right ? 'new' : '');
    showFeedback(outcome, question, right);
  }

  function showFeedback(outcome, question, right) {
    const feedback = $('feedback');
    feedback.dataset.result = right ? 'right' : 'wrong';
    $('feedback-title').textContent = outcome.title;
    $('feedback-title').hidden = false;
    $('why').textContent = '';
    if (outcome.why) $('why').append(...window.App.explanation(question));
    $('next-button').textContent = outcome.next || 'Next question';
    $('next-button').hidden = false;
    feedback.hidden = false;
    fitAll(feedback);
    // The answers are disabled now, so keyboard focus moves to the main button.
    $('next-button').focus({ preventScroll: true });
    $('next-button').scrollIntoView({ block: 'nearest' });
  }

  function showResult(result) {
    setView('result');
    $('result-title').textContent = result.title;
    $('result-note').replaceChildren(...[result.note || ''].flat());
    $('result-plot').hidden = !result.curve;
    $('question').hidden = !result.keepQuestion && !result.body;

    // The missed question stays on screen with its explanation; a summary replaces it.
    for (const part of [$('topic'), $('figure'), $('stem'), $('choices')]) part.hidden = !result.keepQuestion;
    $('feedback').hidden = !result.keepQuestion && !result.body;
    $('feedback-title').hidden = true;
    $('next-button').hidden = true;
    $('why').textContent = '';
    if (result.keepQuestion && result.why) $('why').append(...window.App.explanation(view.question));
    if (result.body) $('why').append(result.body);

    const actions = $('result-actions');
    actions.textContent = '';
    for (const action of result.actions) {
      const button = actions.appendChild(el('button', action.primary ? 'btn primary' : 'btn', action.label));
      button.type = 'button';
      button.addEventListener('click', action.run);
    }
    $('quit-button').hidden = true;
    $('sheet-open').hidden = true;
    $('pad-open').hidden = true;
    $('sprint-controls').hidden = true;
    fitAll($('question'));
    // Drawn once the plot is on screen and has a size.
    if (result.curve) window.RunCurve.draw($('result-curve'), { ...result.curve, animate: 'new' });
    window.scrollTo(0, 0);
    $('result-title').focus({ preventScroll: true });
  }

  function start(next) {
    session = next;
    for (const part of [$('topic'), $('figure'), $('stem'), $('choices')]) part.hidden = false;
    // "Start a new streak" runs on the same screen; otherwise the run gets its own
    // history entry, so Back ends it like Quit does.
    if (window.App.current() !== 'game') window.App.go('game');
    advance();
  }

  // ---------- Streak ----------

  function streak(choice) {
    const run = E.createStreak(S, Q, choice.chosen, store.data().seen);
    run.previousBest = run.full ? store.readBest(run.bucket) : 0;
    const name = E.BUCKETS[run.bucket];

    function result(won) {
      const best = run.full ? store.readBest(run.bucket) : 0;
      const note = [];
      if (won) note.push(`You answered all ${run.total} selected questions. `);
      if (run.full && run.streak > run.previousBest) {
        note.push(el('span', 'new-best', `That is your best ${name} run. `));
        if (run.previousBest) note.push(`The one before was ${run.previousBest}. `);
      } else if (!run.full) note.push('No best is recorded for this selection. ');
      else if (best && run.streak === best) note.push(`That ties your ${name} best. `);
      else if (best) note.push(`That is ${best - run.streak} short of your ${name} best of ${best}. `);
      note.push(`You reached level ${run.level} of ${E.MAX_LEVEL}.`);
      return {
        title: won ? 'You answered every question.' : `The run ended at ${run.streak}.`,
        note,
        curve: { levels: run.levels, miss: won ? 0 : run.level },
        keepQuestion: !won,
        why: !won,
        actions: [
          { label: 'Start a new streak', primary: true, run: () => window.Setup.begin() },
          { label: 'Choose other topics', run: window.App.back },
        ],
      };
    }

    start({
      mode: 'streak',
      count: () => `Streak ${run.streak}, level ${run.level}`,
      note: () => (run.full ? `${name} best: ${store.readBest(run.bucket)}` : 'No best is recorded for this selection.'),
      levels: () => run.levels,
      next: () => (run.pool.length ? { question: E.nextStreakQuestion(run), order: E.shuffle([0, 1, 2, 3]) } : null),
      answer(right) {
        const outcome = E.answerStreak(run, right);
        // Saved at each right answer, so a run left halfway still counts.
        if (right && run.full && store.saveBest(run.bucket, run.streak)) store.saveBestRun(run.bucket, run.levels);
        return outcome.finished ? { result: result(outcome.won) } : { title: 'Correct.' };
      },
      finish: () => result(true),
    });
  }

  // ---------- Scratchpad ----------

  // The pad takes one history entry while it is open, so the Back button closes
  // the pad first instead of ending the run.
  function openPad() {
    if (!view || window.Scratchpad.isOpen()) return;
    const copy = (element) => {
      const node = element.cloneNode(true);
      node.removeAttribute('id');
      node.removeAttribute('tabindex');
      node.hidden = false;
      return node;
    };
    history.pushState({ depth: history.state?.depth || 0, pad: true }, '', '#game');
    const stem = copy($('stem'));
    window.Scratchpad.open([copy($('figure')), stem]);
    fit(stem, 13); // the panel is narrower than the page
  }
  window.Scratchpad.onClose = () => {
    if (history.state?.pad) history.back();
  };

  // ---------- Wiring ----------

  // Leaving the question screen in any way, Back included, ends the session.
  // A reload or a typed link cannot resume one, except a running sprint, which is
  // picked up from its setup screen.
  window.App.guard((route) => {
    if (route !== 'game') {
      session?.left?.();
      session = null;
      view = null;
      window.Scratchpad.close();
      window.Scratchpad.reset();
      return null;
    }
    if (session) return null;
    return window.Sprint?.status() ? 'sprint' : 'play';
  });
  window.App.screen('game', 'game');

  $('next-button').addEventListener('click', advance);
  $('quit-button').addEventListener('click', () => (session?.quit ? session.quit() : window.App.back()));
  $('pad-open').addEventListener('click', openPad);
  $('sheet-open').addEventListener('click', () => window.App.openSheet()); // no section: as it was left
  window.addEventListener('resize', () => session && !$('stem').hidden && fit($('stem')));
  document.fonts?.ready.then(() => session && fit($('stem')));

  // Keys 1 to 4 pick an answer, Enter moves on, S opens the scratchpad. Enter is
  // left alone when a button has focus, because the browser already presses it.
  document.addEventListener('keydown', (event) => {
    if (!session || window.App.current() !== 'game') return;
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (document.querySelector('dialog[open]')) return; // the answers are behind it
    if (session.key?.(event)) return;

    if (event.key === 's' || event.key === 'S') {
      if (!event.target.closest('input, textarea') && $('game').dataset.view === 'play' && !$('pad-open').hidden) openPad();
    } else if (/^[1-4]$/.test(event.key)) {
      const choice = view?.buttons[Number(event.key) - 1];
      if (choice && !view.answered && $('game').dataset.view === 'play') choice.click();
    } else if (event.key === 'Enter' && !event.target.closest('button, a, summary, textarea')) {
      if (!$('next-button').hidden && !$('feedback').hidden) $('next-button').click();
      else if ($('game').dataset.view === 'result') $('result-actions').querySelector('.primary')?.click();
    }
  });

  // Draws the session's current question again, for moving about in a sprint.
  const refresh = () => session && advance();

  const mode = () => session?.mode;

  window.Play = { start, streak, refresh, showResult, reviewNodes, subtopicName, fitAll, mode };
})();
