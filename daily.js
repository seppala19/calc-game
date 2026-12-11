// Daily set: 10 questions picked from the date, so everyone gets the same set
// without a server. One try a day; an unfinished try can be continued that day.
(function () {
  const { $, el } = window.App;
  const E = window.Engine;
  const store = window.Store.main;
  const S = window.SUBTOPICS;
  const Q = window.QUESTIONS;
  const Play = window.Play;
  const SIZE = 10;

  const byId = (id) => Q.find((q) => q.id === id);
  const right = (marks) => [...marks].filter((m) => m === '1').length;
  const longDate = (key) => {
    const [year, month, day] = key.split('-').map(Number);
    return new Date(year, month - 1, day).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  };

  // Today's entry, if it can still be used: all of its questions must exist.
  function entryFor(key) {
    const entry = store.daily(key);
    if (!entry || !Array.isArray(entry.ids)) return null;
    return entry.done || entry.ids.every(byId) ? entry : null;
  }

  const rowText = () => {
    const days = E.daysInRow(store.dailyDone(), E.dateKey());
    return days === 1 ? '1 day in a row.' : `${days} days in a row.`;
  };

  // The result as it can be shared: the score and a row of marks, never answers.
  function shareNodes(key, marks) {
    const row = el('div', 'marks-row');
    [...marks].forEach((mark, i) => {
      const cell = row.appendChild(el('i', mark === '1' ? 'right' : 'miss', mark === '1' ? '✓' : '✗'));
      cell.setAttribute('role', 'img');
      cell.setAttribute('aria-label', `Question ${i + 1} ${mark === '1' ? 'right' : 'wrong'}`);
    });
    const text = el('textarea', 'share');
    text.readOnly = true;
    text.rows = 3;
    text.value = E.shareText(key, marks);
    text.setAttribute('aria-label', 'Your result as text');
    const copy = el('button', 'btn', 'Copy result');
    copy.type = 'button';
    const said = el('p', 'hint');
    said.setAttribute('role', 'status');
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(text.value);
        said.textContent = 'Copied.';
      } catch {
        // No clipboard access: the text is selected so it can be copied by hand.
        text.select();
        said.textContent = document.execCommand('copy') ? 'Copied.' : 'Select the text above and copy it.';
      }
    });
    return [row, text, copy, said];
  }

  // ---------- The Daily set screen ----------

  function show() {
    const key = E.dateKey();
    const entry = entryFor(key);
    $('daily-date').textContent = longDate(key);
    const state = $('daily-state');
    state.textContent = '';

    if (entry?.done) {
      state.append(el('p', 'score-line', `You got ${right(entry.marks)} of ${entry.marks.length} today.`));
      state.append(...shareNodes(key, entry.marks));
      state.append(el('p', '', 'A new set comes tomorrow.'));
    } else {
      const label = entry ? `Continue today’s set, question ${entry.marks.length + 1}` : 'Start today’s set';
      const button = state.appendChild(el('div', 'stack')).appendChild(el('button', 'btn primary', label));
      button.type = 'button';
      button.disabled = !window.App.mathReady;
      button.addEventListener('click', start);
    }
    $('daily-row').textContent = rowText();
  }

  // ---------- Running ----------

  function result(key, marks) {
    return {
      title: `You got ${right(marks)} of ${marks.length}.`,
      note: rowText(),
      body: (() => {
        const box = el('div');
        box.append(...shareNodes(key, marks));
        return box;
      })(),
      actions: [{ label: 'Back to home', primary: true, run: window.App.back }],
    };
  }

  function start() {
    const key = E.dateKey();
    let entry = entryFor(key);
    if (entry?.done) return;
    if (!entry) {
      // The try for today starts here, with the first question.
      entry = { ids: E.dailySet(S, Q, key).map((q) => q.id), marks: '', done: false };
      store.saveDaily(key, entry);
    }

    Play.start({
      mode: 'daily',
      quitLabel: 'Leave for now',
      count: () => `Question ${Math.min(entry.marks.length + (answering ? 1 : 0), SIZE)} of ${entry.ids.length}`,
      note: () => `Daily set. ${right(entry.marks)} right so far.`,
      next() {
        if (entry.marks.length >= entry.ids.length) return null;
        answering = true;
        const id = entry.ids[entry.marks.length];
        return { question: byId(id), order: E.choiceOrder(key, id) };
      },
      answer(isRight) {
        answering = false;
        entry.marks += isRight ? '1' : '0';
        entry.done = entry.marks.length >= entry.ids.length;
        store.saveDaily(key, entry);
        return { title: isRight ? 'Correct.' : 'Not correct.', why: true, next: entry.done ? 'See your result' : 'Next question' };
      },
      finish: () => result(key, entry.marks),
    });
  }
  // While a question is open it is not yet in the marks.
  let answering = false;

  window.App.screen('daily', 'daily', show);

  window.Daily = {
    // For the home screen: a few words about today.
    state() {
      const entry = entryFor(E.dateKey());
      if (!entry) return 'Not done today';
      return entry.done ? `Done today: ${right(entry.marks)} of ${entry.marks.length}` : 'Started, not finished';
    },
    rowText,
    // Today's set was started and still has questions to come.
    unfinished() {
      const entry = entryFor(E.dateKey());
      return Boolean(entry && !entry.done);
    },
  };
})();
