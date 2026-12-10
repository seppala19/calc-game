// Choosing units and subtopics, and Quick play.
(function () {
  const { $, el, mathReady } = window.App;
  const E = window.Engine;
  const store = window.Store.main;
  const S = window.SUBTOPICS;
  const Q = window.QUESTIONS;

  const hasQuestions = (subtopic) => Q.some((q) => q.subtopic === subtopic.id);

  // What each setup screen reads and writes, and what its button does.
  const MODES = {
    streak: {
      route: 'play',
      title: 'Streak',
      description: 'Questions get harder as you go. One miss ends the run.',
      start: 'Start streak',
      note: 'A best is recorded for a single unit, Units 1–3, All units, or Units 1+2, 1+3 or 2+3, with every subtopic of those units ticked.',
      load: () => store.loadSelection(S),
      save: (unit, unticked) => store.saveSelection(unit, unticked),
      describe: (chosen, count) => {
        const { bucket, full } = E.classify(S, chosen);
        return full
          ? `Full set, ${count} questions. Counts toward your ${E.BUCKETS[bucket]} best.`
          : `Custom set, ${count} questions. No best is recorded.`;
      },
      begin: (choice) => window.Play.streak(choice),
    },
  };

  let mode = 'streak';
  let unit = 'all';
  let unticked = new Set();

  function load(name) {
    mode = name;
    const saved = MODES[name].load();
    unit = saved.unit;
    unticked = new Set(saved.unticked);
  }
  const chosen = () => E.selected(S, Q, unit, unticked);
  const choice = () => ({ unit, unticked: [...unticked], chosen: chosen() });
  const nameOf = (subtopics) => {
    const { bucket, full } = E.classify(S, subtopics);
    return full ? E.BUCKETS[bucket] : 'custom set';
  };

  function render() {
    const settings = MODES[mode];
    settings.save(unit, [...unticked]);
    $('setup-title').textContent = settings.title;
    $('setup-desc').textContent = settings.description;
    $('start-button').textContent = settings.start;
    $('setup-note').textContent = settings.note;

    const container = $('subtopics');
    container.textContent = '';
    for (const number of E.shownUnits(unit)) {
      const subtopics = S.filter((s) => s.unit === number);
      const group = container.appendChild(el('fieldset'));
      group.appendChild(el('legend', '', `Unit ${number} subtopics`));

      const ready = subtopics.filter(hasQuestions);
      if (ready.length > 1) {
        const allTicked = ready.every((s) => !unticked.has(s.id));
        const toggle = group.appendChild(el('button', 'link', allTicked ? 'Clear all' : 'Select all'));
        toggle.type = 'button';
        toggle.addEventListener('click', () => {
          for (const s of ready) allTicked ? unticked.add(s.id) : unticked.delete(s.id);
          render();
        });
      }

      for (const subtopic of subtopics) {
        const available = hasQuestions(subtopic);
        const label = group.appendChild(el('label', available ? 'check' : 'check unavailable'));
        const box = label.appendChild(el('input'));
        box.type = 'checkbox';
        box.value = subtopic.id;
        box.disabled = !available;
        box.checked = available && !unticked.has(subtopic.id);
        box.addEventListener('change', () => {
          box.checked ? unticked.delete(subtopic.id) : unticked.add(subtopic.id);
          render();
          document.querySelector(`input[value="${subtopic.id}"]`).focus();
        });
        label.appendChild(el('span', '', available ? subtopic.name : `${subtopic.name} (coming soon)`));
      }
    }

    // A unit button shows as pressed only while the ticked subtopics are exactly
    // every subtopic of those units.
    const subtopics = chosen();
    const { bucket, full } = subtopics.length ? E.classify(S, subtopics) : { bucket: null, full: false };
    for (const button of $('unit-buttons').children) {
      button.setAttribute('aria-pressed', String(full && button.dataset.unit === bucket));
    }

    $('start-button').disabled = !mathReady || subtopics.length === 0;
    $('run-type').textContent = !mathReady ? ''
      : !subtopics.length ? 'Tick at least one subtopic.'
        : settings.describe(subtopics, E.questionsIn(Q, subtopics).length);
  }

  function open(name) {
    load(name);
    render();
  }

  // What Quick play repeats: the last run started, or the saved Streak selection.
  function last() {
    const saved = store.data().last;
    if (saved && MODES[saved.mode]) return saved;
    return { mode: 'streak', ...store.loadSelection(S) };
  }

  function showQuick(button) {
    const run = last();
    const settings = MODES[run.mode];
    const subtopics = E.selected(S, Q, run.unit, new Set(run.unticked));
    button.disabled = !mathReady || subtopics.length === 0;
    button.textContent = `Repeat last: ${settings.title}, ${nameOf(subtopics)}`;
  }

  // The setup screen goes into the history first, so leaving the run lands there.
  function quick() {
    const run = last();
    load(run.mode);
    unit = run.unit;
    unticked = new Set(run.unticked);
    if (!mathReady || !chosen().length) return;
    window.App.go(MODES[run.mode].route);
    begin();
  }

  function begin() {
    if (!chosen().length) return;
    const current = choice();
    store.update((d) => { d.last = { mode, unit: current.unit, unticked: current.unticked }; });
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

  window.Setup = { MODES, open, quick, showQuick, begin, nameOf, choice };
})();
