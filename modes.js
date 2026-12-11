// The runs that give feedback after each question and have no game over.
(function () {
  const { $, el } = window.App;
  const E = window.Engine;
  const Q = window.QUESTIONS;
  const Play = window.Play;

  const percent = (right, total) => Math.round((right / total) * 100);
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

  // Right answers per subtopic in one run, as a list.
  function bySubtopic(answers) {
    const totals = new Map();
    for (const { question, right } of answers) {
      const [good, seen] = totals.get(question.subtopic) || [0, 0];
      totals.set(question.subtopic, [good + (right ? 1 : 0), seen + 1]);
    }
    const list = el('dl', 'rows');
    for (const [subtopic, [good, seen]] of totals) {
      const row = list.appendChild(el('div'));
      row.appendChild(el('dt', '', Play.subtopicName(subtopic)));
      row.appendChild(el('dd', '', `${good} of ${seen}`));
    }
    list.style.gridTemplateColumns = '1fr';
    return list;
  }

  // A run through a list of questions in order, with the answer shown each time.
  function feedbackRun({ mode, questions, again, againLabel }) {
    const queue = [...questions];
    const total = queue.length;
    const answers = [];
    let shown = 0;
    const right = () => answers.filter((a) => a.right).length;

    function finish() {
      const done = answers.length;
      return {
        title: done === total ? `You answered all ${plural(total, 'question')}.` : `You stopped after ${plural(done, 'question')}.`,
        note: `${right()} right and ${done - right()} wrong. That is ${percent(right(), done)}%.`,
        body: bySubtopic(answers),
        actions: [
          ...(again ? [{ label: againLabel, primary: true, run: again }] : []),
          { label: 'Back', primary: !again, run: window.App.back },
        ],
      };
    }

    Play.start({
      mode,
      formulas: true,
      quitLabel: 'Finish practice',
      count: () => `Question ${shown} of ${total}`,
      // Always a line, so the first answer does not push the question down.
      note: () => (answers.length ? `${right()} right of ${answers.length} so far.` : 'No answers yet.'),
      next() {
        if (!queue.length) return null;
        shown += 1;
        return { question: queue.shift(), order: E.shuffle([0, 1, 2, 3]) };
      },
      answer(isRight, question) {
        answers.push({ question, right: isRight });
        return {
          title: isRight ? 'Correct.' : 'Not correct.',
          why: true,
          next: queue.length ? 'Next question' : 'See the summary',
        };
      },
      finish,
      // Stopping before the first answer has nothing to sum up.
      quit: () => (answers.length ? Play.showResult(finish()) : window.App.back()),
    });
  }

  const practice = (choice) => feedbackRun({
    mode: 'practice',
    questions: E.freshFirst(E.questionsIn(Q, choice.chosen), window.Store.main.data().seen),
    again: () => window.Setup.begin(),
    againLabel: 'Practice these topics again',
  });

  // ---------- Weak spots ----------

  const store = window.Store.main;

  function weak() {
    const { totals, missed, seen } = store.data();
    const questions = E.weakSet(Q, totals, missed, Math.random, seen);
    if (!questions.length) return;
    store.update((d) => { d.last = { mode: 'weak' }; });
    feedbackRun({ mode: 'weak', questions, again: weak, againLabel: 'Practice weak spots again' });
  }

  // The screen before the run: what it will draw on, in plain counts.
  function showWeak() {
    const { totals, missed } = store.data();
    const ready = E.weakReady(totals);
    const mistakes = Object.keys(missed).length;
    const weakest = Object.entries(totals)
      .filter(([, [, seen]]) => seen >= 5)
      .sort(([, [a, x]], [, [b, y]]) => a / x - b / y)
      .slice(0, 3);

    $('weak-about').textContent = ready
      ? `${E.WEAK_SIZE} questions: your ${plural(mistakes, 'past mistake')} first, newest first, then your weakest subtopics.`
      : `Weak spots needs some history. Answer ${E.WEAK_READY - E.answeredIn(totals)} more questions in any mode.`;
    const list = $('weak-list');
    list.textContent = '';
    for (const [id, [good, seen]] of ready ? weakest : []) {
      const row = list.appendChild(el('div'));
      row.appendChild(el('dt', '', Play.subtopicName(id)));
      row.appendChild(el('dd', '', `${good} of ${seen} right`));
    }
    $('weak-start').hidden = !ready;
    $('weak-start').disabled = !window.App.mathReady;
  }

  $('weak-start').addEventListener('click', weak);
  window.App.screen('weak', 'weak', showWeak);

  // ---------- Reviewing the mistakes that are due ----------

  function due() {
    const byId = new Map(Q.map((q) => [q.id, q]));
    return store.due().map((id) => byId.get(id)).filter(Boolean);
  }

  function review() {
    const questions = due();
    if (questions.length) feedbackRun({ mode: 'review', questions });
  }

  // ---------- Retrying one mistake ----------

  function retry(question) {
    let asked = false;
    Play.start({
      mode: 'retry',
      quitLabel: 'Back to mistakes',
      count: () => 'Retry',
      note: () => 'From your mistakes.',
      next() {
        if (asked) return null;
        asked = true;
        return { question, order: E.shuffle([0, 1, 2, 3]) };
      },
      answer: (isRight) => ({ title: isRight ? 'Correct.' : 'Not correct.', why: true, next: 'Back to mistakes' }),
      finish: () => window.App.back(),
    });
  }

  window.Modes = { feedbackRun, practice, weak, retry, due, review, plural };
})();
