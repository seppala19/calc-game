// Choosing what to play, for every mode that asks, and Quick play.
(function () {
  const { $, el, mathReady } = window.App;
  const E = window.Engine;
  const store = window.Store.main;
  const S = window.SUBTOPICS;
  const Q = window.QUESTIONS;

  const UNIT_NAMES = {
    1: 'Limits and continuity',
    2: 'Definition and rules of the derivative',
    3: 'Composite, implicit and inverse functions',
    4: 'Applications of the derivative',
  };

  const hasQuestions = (subtopic) => Q.some((q) => q.subtopic === subtopic.id);
  const known = (ids) => (Array.isArray(ids) ? ids.filter((id) => S.some((s) => s.id === id)) : []);
  const nameOf = (subtopics) => {
    const { bucket, full } = E.classify(S, subtopics);
    return full ? E.BUCKETS[bucket] : 'custom set';
  };
  const unitsName = (units) => (units.length === E.UNITS.length ? 'All units'
    : `Unit${units.length > 1 ? 's' : ''} ${[...units].sort().join(', ')}`);

  // What each setup screen reads and writes, and what its button does.
  const MODES = {
    streak: {
      route: 'play',
      title: 'Streak',
      description: 'Questions get harder as you go. One miss ends the run.',
      start: 'Start streak',
      note: 'A best is recorded for a single unit, Units 1–3, All units, or Units 1+2, 1+3 or 2+3, with every subtopic of those units ticked.',
      load: () => store.loadSelection(S),
      save: (selection) => store.saveSelection(selection.unit, selection.unticked),
      describe: (chosen, count) => {
        const { bucket, full } = E.classify(S, chosen);
        return full
          ? `Full set, ${count} questions. Counts toward your ${E.BUCKETS[bucket]} best.`
          : `Custom set, ${count} questions. No best is recorded.`;
      },
      begin: (choice) => window.Play.streak(choice),
    },
    practice: {
      route: 'practice',
      title: 'Practice',
      description: 'Choose topics. Read the explanation after every answer. There is no game over.',
      start: 'Start practice',
      note: 'The scratchpad and formula sheet are available. Stop whenever you like to see a summary.',
      load: () => {
        const saved = store.data().practice;
        const unit = saved.unit in E.BUCKETS ? saved.unit : 'all';
        return { unit, unticked: known(saved.unticked) };
      },
      save: (selection) => store.update((d) => { d.practice = { unit: selection.unit, unticked: selection.unticked }; }),
      describe: (chosen, count) => `${count} questions, in random order.`,
      begin: (choice) => window.Modes.practice(choice),
    },
    sprint: {
      route: 'sprint',
      title: 'Exam sprint',
      description: '15 questions in 30 minutes, three at each level. You see no answers until the end. You can skip, come back and flag questions.',
      start: 'Start exam sprint',
      note: 'The scratchpad is available. The formula sheet is not, as on the AP exam. Leaving the screen does not stop the clock.',
      unitsOnly: true,
      load: () => ({ units: store.data().sprintUnits.filter((u) => E.UNITS.includes(u)) }),
      save: (selection) => store.update((d) => { d.sprintUnits = selection.units; }),
      begin: (choice) => window.Sprint.start(choice),
    },
  };

  let mode = 'streak';
  let unit = 'all';
  let unticked = new Set();
  let units = new Set(E.UNITS);

  function take(selection) {
    if (MODES[mode].unitsOnly) units = new Set(selection.units);
    else {
      unit = selection.unit;
      unticked = new Set(selection.unticked);
    }
  }
  const chosen = () => E.selected(S, Q, unit, unticked);
  const choice = () => (MODES[mode].unitsOnly
    ? { units: [...units].sort() }
    : { unit, unticked: [...unticked], chosen: chosen() });
  const ready = () => mathReady && (MODES[mode].unitsOnly ? units.size > 0 : chosen().length > 0);

  function check(group, text, checked, disabled, change) {
    const label = group.appendChild(el('label', disabled ? 'check unavailable' : 'check'));
    const box = label.appendChild(el('input'));
    box.type = 'checkbox';
    box.checked = checked;
    box.disabled = disabled;
    box.addEventListener('change', () => change(box.checked));
    label.appendChild(el('span', '', text));
    return box;
  }

  // Redrawing replaces the boxes, so keyboard focus is put back on the same one.
  function redraw(focusId) {
    render();
    if (focusId) document.querySelector(`#subtopics input[value="${focusId}"]`)?.focus();
  }

  function renderUnits(container) {
    const group = container.appendChild(el('fieldset'));
    group.appendChild(el('legend', '', 'Units'));
    for (const number of E.UNITS) {
      const box = check(group, `Unit ${number}: ${UNIT_NAMES[number]}`, units.has(number), false, (on) => {
        on ? units.add(number) : units.delete(number);
        redraw(`unit-${number}`);
      });
      box.value = `unit-${number}`;
    }
  }

  function renderSubtopics(container) {
    for (const number of E.shownUnits(unit)) {
      const subtopics = S.filter((s) => s.unit === number);
      const group = container.appendChild(el('fieldset'));
      group.appendChild(el('legend', '', `Unit ${number} subtopics`));

      const available = subtopics.filter(hasQuestions);
      if (available.length > 1) {
        const allTicked = available.every((s) => !unticked.has(s.id));
        const toggle = group.appendChild(el('button', 'link', allTicked ? 'Clear all' : 'Select all'));
        toggle.type = 'button';
        toggle.addEventListener('click', () => {
          for (const s of available) allTicked ? unticked.add(s.id) : unticked.delete(s.id);
          render();
        });
      }

      for (const subtopic of subtopics) {
        const open = hasQuestions(subtopic);
        const text = open ? subtopic.name : `${subtopic.name} (coming soon)`;
        const box = check(group, text, open && !unticked.has(subtopic.id), !open, (on) => {
          on ? unticked.delete(subtopic.id) : unticked.add(subtopic.id);
          redraw(subtopic.id);
        });
        box.value = subtopic.id;
      }
    }
  }

  function render() {
    const settings = MODES[mode];
    settings.save(choice());
    $('setup-title').textContent = settings.title;
    $('setup-desc').textContent = settings.description;
    $('setup-note').textContent = settings.note;

    const container = $('subtopics');
    container.textContent = '';
    $('unit-field').hidden = Boolean(settings.unitsOnly);
    if (settings.unitsOnly) renderUnits(container);
    else renderSubtopics(container);

    // A unit button shows as pressed only while the ticked subtopics are exactly
    // every subtopic of those units.
    const subtopics = settings.unitsOnly ? [] : chosen();
    const { bucket, full } = subtopics.length ? E.classify(S, subtopics) : { bucket: null, full: false };
    for (const button of $('unit-buttons').children) {
      button.setAttribute('aria-pressed', String(full && button.dataset.unit === bucket));
    }

    const running = mode === 'sprint' && window.Sprint.status();
    $('start-button').textContent = running ? running.label : settings.start;
    $('start-button').disabled = !running && !ready();
    $('run-type').textContent = !mathReady ? ''
      : running ? 'Finish the running sprint before you start another.'
        : mode === 'sprint' ? window.Sprint.describe([...units])
          : !subtopics.length ? 'Tick at least one subtopic.'
            : settings.describe(subtopics, E.questionsIn(Q, subtopics).length);
  }

  function open(name) {
    mode = name;
    take(MODES[name].load());
    render();
  }

  // What Quick play repeats: the last run started, or the saved Streak selection.
  // The Daily set is never repeated, as it has one try a day.
  function last() {
    const saved = store.data().last;
    if (saved && (MODES[saved.mode] || saved.mode === 'weak')) return saved;
    return { mode: 'streak', ...store.loadSelection(S) };
  }

  function showQuick(button) {
    const run = last();
    if (run.mode === 'weak') {
      button.disabled = !mathReady;
      button.textContent = 'Repeat last: Weak spots';
      return;
    }
    const settings = MODES[run.mode];
    let name;
    let possible = mathReady;
    if (settings.unitsOnly) {
      name = unitsName(run.units || []);
      possible &&= (run.units || []).length > 0;
    } else {
      const subtopics = E.selected(S, Q, run.unit, new Set(run.unticked));
      name = nameOf(subtopics);
      possible &&= subtopics.length > 0;
    }
    button.disabled = !possible;
    button.textContent = `Repeat last: ${settings.title}, ${name}`;
  }

  // The setup screen goes into the history first, so leaving the run lands there.
  function quick() {
    const run = last();
    if (run.mode === 'weak') {
      if (!mathReady) return;
      window.App.go('weak');
      window.Modes.weak();
      return;
    }
    mode = run.mode;
    take(run);
    window.App.go(MODES[run.mode].route);
    take(run); // opening the screen loaded the saved choice; repeat the last one
    render();
    begin();
  }

  function begin() {
    if (mode === 'sprint' && window.Sprint.status()) return window.Sprint.resume();
    if (!ready()) return;
    const current = choice();
    const remembered = MODES[mode].unitsOnly ? { units: current.units } : { unit: current.unit, unticked: current.unticked };
    store.update((d) => { d.last = { mode, ...remembered }; });
    MODES[mode].begin(current);
  }

  for (const bucket of E.BUTTONS) {
    const button = $('unit-buttons').appendChild(el('button', 'btn', E.BUCKETS[bucket]));
    button.type = 'button';
    button.dataset.unit = bucket;
    button.addEventListener('click', () => {
      unit = bucket;
      unticked.clear();
      render();
    });
  }
  $('start-button').addEventListener('click', begin);
  for (const [name, settings] of Object.entries(MODES)) window.App.screen(settings.route, 'setup', () => open(name));

  window.Setup = { quick, showQuick, begin, nameOf, unitsName };
})();
