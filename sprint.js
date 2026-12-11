// Exam sprint: 15 questions against a 30-minute clock, with no feedback until the end.
// The sprint is saved as it goes, so a reload or a closed tab does not lose it, and
// the clock is worked out from the starting time, so it keeps running meanwhile.
(function () {
  const { $, el, math } = window.App;
  const E = window.Engine;
  const store = window.Store.main;
  const S = window.SUBTOPICS;
  const Q = window.QUESTIONS;
  const Play = window.Play;
  const LIMIT = E.SPRINT_SECONDS;
  // Minutes left at which a screen reader is told the time.
  const ANNOUNCE = [900, 600, 300, 60];

  let sprint = null; // the saved sprint while it is on screen
  let ticker = 0;
  let announced = Infinity;
  let shownAt = 0;
  let drawings = []; // scratchpad strokes per question, kept while the page is open

  const byId = (id) => Q.find((q) => q.id === id);
  const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
  const used = (state) => Math.min((Date.now() - state.startedAt) / 1000, LIMIT);
  const left = (state) => Math.max(0, LIMIT - used(state));

  // A saved sprint is only usable while all of its questions still exist.
  function saved() {
    const state = store.data().activeSprint;
    return state && Array.isArray(state.ids) && state.ids.every(byId) ? state : null;
  }
  const save = () => store.update((d) => { d.activeSprint = sprint; });

  function status() {
    const state = saved();
    if (!state) return null;
    const seconds = left(state);
    return {
      expired: seconds <= 0,
      label: seconds > 0 ? `Resume exam sprint, ${clock(seconds)} left` : 'See your exam sprint review',
    };
  }

  function describe(units) {
    if (!units.length) return 'Choose at least one unit.';
    const best = store.sprintBest(units);
    return best
      ? `Your best for these units: ${best.score} of ${E.SPRINT_SIZE} in ${clock(best.seconds)}.`
      : 'No exam sprint recorded for these units yet.';
  }

  // ---------- The clock ----------

  function stopClock() {
    clearInterval(ticker);
    ticker = 0;
  }

  function tick() {
    const seconds = left(sprint);
    $('timer').textContent = `${clock(Math.ceil(seconds))} left`;
    const mark = ANNOUNCE.find((m) => seconds <= m && announced > m);
    if (mark) {
      announced = mark;
      window.App.announce(`${mark / 60} ${mark === 60 ? 'minute' : 'minutes'} left.`);
    }
    if (seconds <= 0) {
      window.App.announce('Time is up.');
      finish();
    }
  }

  // ---------- The screen ----------

  // Time spent on the question that is on screen is added up across visits.
  function leaveQuestion() {
    if (!sprint || !shownAt) return;
    sprint.seconds[sprint.at] += (performance.now() - shownAt) / 1000;
    shownAt = 0;
    drawings[sprint.at] = window.Scratchpad.save();
  }

  function show(index) {
    if (index < 0 || index >= sprint.ids.length) return;
    leaveQuestion();
    sprint.at = index;
    save();
    Play.refresh();
  }

  function updateControls() {
    const buttons = [...$('choices').children];
    for (const button of buttons) {
      const chosen = Number(button.dataset.index) === sprint.picks[sprint.at];
      button.classList.toggle('chosen', chosen);
      button.setAttribute('aria-pressed', String(chosen));
    }
    $('sprint-flag').setAttribute('aria-pressed', String(sprint.flags[sprint.at]));
    $('sprint-flag').textContent = sprint.flags[sprint.at] ? 'Remove flag' : 'Flag';
    $('sprint-prev').disabled = sprint.at === 0;
    $('sprint-next').disabled = sprint.at === sprint.ids.length - 1;
    $('sprint-next').textContent = sprint.picks[sprint.at] === null ? 'Skip' : 'Next';

    [...$('sprint-palette').children].forEach((item, i) => {
      const button = item.firstChild;
      const answered = sprint.picks[i] !== null;
      button.classList.toggle('answered', answered);
      button.classList.toggle('flagged', sprint.flags[i]);
      button.setAttribute('aria-label', `Question ${i + 1}, ${answered ? 'answered' : 'no answer'}${sprint.flags[i] ? ', flagged' : ''}`);
      if (i === sprint.at) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
  }

  function toggleFlag() {
    sprint.flags[sprint.at] = !sprint.flags[sprint.at];
    save();
    updateControls();
    window.App.announce(sprint.flags[sprint.at] ? 'Flagged.' : 'Flag removed.');
  }

  function askToFinish() {
    const open = sprint.picks.filter((p) => p === null).length;
    if (!open) return finish();
    $('sprint-confirm-text').textContent = `${window.Modes.plural(open, 'question')} ${open === 1 ? 'has' : 'have'} no answer. Finish anyway?`;
    $('sprint-confirm').hidden = false;
    $('sprint-finish').hidden = true;
    $('sprint-back').focus();
  }

  // ---------- Running ----------

  function run() {
    announced = left(sprint);
    shownAt = 0;
    drawings = [];
    $('sprint-confirm').hidden = true;
    $('sprint-finish').hidden = false;
    const palette = $('sprint-palette');
    palette.textContent = '';
    sprint.ids.forEach((id, i) => {
      const button = palette.appendChild(el('li')).appendChild(el('button', '', i + 1));
      button.type = 'button';
      button.addEventListener('click', () => show(i));
    });

    Play.start({
      mode: 'sprint',
      quitLabel: 'Leave sprint',
      sprint: true,
      count: () => `Question ${sprint.at + 1} of ${sprint.ids.length}`,
      note: () => 'Leaving the screen does not stop the clock.',
      next: () => ({ question: byId(sprint.ids[sprint.at]), order: sprint.orders[sprint.at] }),
      shown() {
        shownAt = performance.now();
        window.Scratchpad.load(drawings[sprint.at]);
        updateControls();
        tick();
      },
      choose(button) {
        if (!sprint) return;
        sprint.picks[sprint.at] = Number(button.dataset.index);
        save();
        updateControls();
      },
      key(event) {
        if (!sprint) return false; // on the review, keys behave as on any result
        const key = event.key.toLowerCase();
        if (key === 'f') toggleFlag();
        else if (key === 'arrowright') show(sprint.at + 1);
        else if (key === 'arrowleft') show(sprint.at - 1);
        else if (key === 'enter' && !event.target.closest('button, a, summary, textarea')) show(sprint.at + 1);
        else if (/^[1-4]$/.test(key)) $('choices').children[Number(key) - 1]?.click();
        else return false;
        return true;
      },
      left() {
        leaveQuestion();
        if (sprint) save();
        stopClock();
        sprint = null;
      },
    });
    if (!sprint) return; // time had already run out
    stopClock();
    ticker = setInterval(tick, 500);
  }

  function start({ units }) {
    const set = E.sprintSet(S, Q, units.map(Number), Math.random, store.data().seen);
    sprint = {
      units: units.map(Number),
      ids: set.map((q) => q.id),
      orders: set.map(() => E.shuffle([0, 1, 2, 3])),
      picks: set.map(() => null),
      flags: set.map(() => false),
      seconds: set.map(() => 0),
      at: 0,
      startedAt: Date.now(),
    };
    save();
    run();
  }

  function resume() {
    sprint = saved();
    if (sprint) run();
  }

  // ---------- The end ----------

  function finish() {
    if (!sprint) return;
    leaveQuestion();
    stopClock();
    window.Scratchpad.close();
    const state = sprint;
    sprint = null;
    store.update((d) => { d.activeSprint = null; });

    const questions = state.ids.map(byId);
    let score = 0;
    let open = 0;
    questions.forEach((question, i) => {
      const pick = state.picks[i];
      if (pick === null) { open += 1; return; }
      if (pick === 0) score += 1;
      store.record({ id: question.id, subtopic: question.subtopic, mode: 'sprint', right: pick === 0, seconds: state.seconds[i] });
    });
    const seconds = Math.round(used(state));
    const best = store.saveSprintBest(state.units, { score, seconds, date: E.dateKey() });

    const note = [`Time used: ${clock(seconds)}. `];
    if (open) note.push(`${window.Modes.plural(open, 'question')} had no answer and counted as wrong in the score. `);
    if (best) note.push(el('span', 'new-best', `That is your best for ${window.Setup.unitsName(state.units)}.`));

    const list = el('ol', 'review-list');
    questions.forEach((question, i) => {
      const item = list.appendChild(el('li'));
      const flagged = state.flags[i] ? ', flagged' : '';
      const result = state.picks[i] === null ? 'no answer' : state.picks[i] === 0 ? 'right' : 'wrong';
      item.appendChild(el('h2', '', `Question ${i + 1}: ${result}${flagged}`));
      item.append(...Play.reviewNodes(question, state.orders[i], state.picks[i]));
    });

    $('game').classList.add('just-answered');
    Play.showResult({
      title: `You scored ${score} of ${questions.length}.`,
      note,
      body: list,
      actions: [
        { label: 'Start another exam sprint', primary: true, run: () => window.Setup.begin() },
        { label: 'Back', run: window.App.back },
      ],
    });
  }

  // Leaving the question screen must not leave the clock ticking.
  $('sprint-prev').addEventListener('click', () => show(sprint.at - 1));
  $('sprint-next').addEventListener('click', () => show(sprint.at + 1));
  $('sprint-flag').addEventListener('click', toggleFlag);
  $('sprint-finish').addEventListener('click', askToFinish);
  $('sprint-yes').addEventListener('click', finish);
  $('sprint-back').addEventListener('click', () => {
    $('sprint-confirm').hidden = true;
    $('sprint-finish').hidden = false;
    $('sprint-finish').focus();
  });
  // Time on the open question is kept if the page is closed or hidden.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && sprint) save();
  });
  // The formula sheet is not part of an exam, so it stays shut while one runs.
  window.App.guard((route) => {
    const running = route === 'formulas' && status();
    return running && !running.expired ? 'home' : null;
  });

  window.Sprint = { start, resume, status, describe, clock };
})();
