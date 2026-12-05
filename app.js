(function () {
  const MAX_LEVEL = 5;
  const STORAGE_PREFIX = 'calc-streak.best.';
  // One best streak per combination of units.
  const BUCKETS = {
    u1: 'Unit 1', u2: 'Unit 2', u3: 'Unit 3',
    u12: 'Units 1+2', u13: 'Units 1+3', u23: 'Units 2+3',
    all: 'All units',
  };
  const UNITS = [1, 2, 3];
  const LETTERS = ['A', 'B', 'C', 'D'];

  const $ = (id) => document.getElementById(id);
  const { math, figure } = window.CalcRender;

  let unitChoice = 'all';
  const unticked = new Set();
  let run = null;

  // ---------- Selection ----------

  const hasQuestions = (subtopic) => window.QUESTIONS.some((q) => q.subtopic === subtopic.id);
  const shownUnits = () => (unitChoice === 'all' ? UNITS : [Number(unitChoice.slice(1))]);

  function selectedSubtopics() {
    return window.SUBTOPICS.filter(
      (s) => shownUnits().includes(s.unit) && !unticked.has(s.id) && hasQuestions(s),
    );
  }

  // The best-streak bucket comes from the units of the ticked subtopics.
  // "full" means every subtopic of those units is ticked.
  function classify(subtopics) {
    const units = new Set(subtopics.map((s) => s.unit));
    const bucket = units.size === UNITS.length ? 'all' : `u${[...units].sort().join('')}`;
    const full = window.SUBTOPICS.filter((s) => units.has(s.unit)).every((s) => subtopics.includes(s));
    return { bucket, full };
  }

  // ---------- Best streaks ----------

  // Units 1+2 keeps its earlier storage name, so a saved "Both" best still shows.
  const storageKey = (bucket) => STORAGE_PREFIX + (bucket === 'u12' ? 'both' : bucket);

  function readBest(bucket) {
    try {
      return Number(localStorage.getItem(storageKey(bucket))) || 0;
    } catch {
      return 0;
    }
  }

  function saveBest(bucket, streak) {
    if (streak <= readBest(bucket)) return;
    try {
      localStorage.setItem(storageKey(bucket), String(streak));
    } catch {
      // Storage is blocked (some private modes). The game still works.
    }
  }

  // ---------- Start screen ----------

  function renderStartScreen() {
    const container = $('subtopics');
    container.textContent = '';

    for (const unit of shownUnits()) {
      const subtopics = window.SUBTOPICS.filter((s) => s.unit === unit);
      const group = container.appendChild(document.createElement('fieldset'));
      group.appendChild(document.createElement('legend')).textContent = `Unit ${unit} subtopics`;

      const ready = subtopics.filter(hasQuestions);
      if (ready.length > 1) {
        const allTicked = ready.every((s) => !unticked.has(s.id));
        const toggle = group.appendChild(document.createElement('button'));
        toggle.type = 'button';
        toggle.className = 'link';
        toggle.textContent = allTicked ? 'Clear all' : 'Select all';
        toggle.addEventListener('click', () => {
          for (const s of ready) allTicked ? unticked.add(s.id) : unticked.delete(s.id);
          renderStartScreen();
        });
      }

      for (const subtopic of subtopics) {
        const available = hasQuestions(subtopic);
        const label = group.appendChild(document.createElement('label'));
        label.className = available ? 'subtopic' : 'subtopic unavailable';
        const box = label.appendChild(document.createElement('input'));
        box.type = 'checkbox';
        box.value = subtopic.id;
        box.disabled = !available;
        box.checked = available && !unticked.has(subtopic.id);
        box.addEventListener('change', () => {
          box.checked ? unticked.delete(subtopic.id) : unticked.add(subtopic.id);
          renderStartScreen();
          document.querySelector(`input[value="${subtopic.id}"]`).focus();
        });
        label.appendChild(document.createElement('span')).textContent =
          available ? subtopic.name : `${subtopic.name} (coming soon)`;
      }
    }

    updateRunType();
    renderBests();
  }

  function updateRunType() {
    const subtopics = selectedSubtopics();
    $('start-button').disabled = subtopics.length === 0;

    if (subtopics.length === 0) {
      $('run-type').textContent = 'Tick at least one available subtopic.';
      return;
    }
    const { bucket, full } = classify(subtopics);
    const count = window.QUESTIONS.filter((q) => subtopics.some((s) => s.id === q.subtopic)).length;
    $('run-type').textContent = full
      ? `Full set (${count} questions): counts toward your ${BUCKETS[bucket]} best.`
      : `Custom set (${count} questions): practice only, no best recorded.`;
  }

  function renderBests() {
    const list = $('bests');
    list.textContent = '';
    for (const [bucket, name] of Object.entries(BUCKETS)) {
      const item = list.appendChild(document.createElement('div'));
      item.appendChild(document.createElement('dt')).textContent = name;
      item.appendChild(document.createElement('dd')).textContent = readBest(bucket);
    }
  }

  // ---------- Game ----------

  function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // Removes and returns an unused question at the target level, or at the nearest
  // level that has one. When two levels are equally near, the harder one wins.
  function takeQuestion(pool, target) {
    for (let gap = 0; gap < MAX_LEVEL; gap++) {
      for (const level of [target + gap, target - gap]) {
        const matches = pool.filter((q) => q.level === level);
        if (matches.length) {
          const question = matches[Math.floor(Math.random() * matches.length)];
          pool.splice(pool.indexOf(question), 1);
          return question;
        }
      }
    }
    return null;
  }

  function startRun() {
    const subtopics = selectedSubtopics();
    if (!subtopics.length) return;
    const ids = new Set(subtopics.map((s) => s.id));
    const pool = window.QUESTIONS.filter((q) => ids.has(q.subtopic));
    run = { ...classify(subtopics), pool, total: pool.length, streak: 0, question: null };

    $('start-screen').hidden = true;
    $('game-screen').hidden = false;
    nextQuestion();
  }

  function updateScorebar() {
    $('streak').textContent = run.streak;
    $('level').textContent = run.question.level;
    $('best-label').textContent = run.full
      ? `${BUCKETS[run.bucket]} best ${readBest(run.bucket)}`
      : 'Practice run';
  }

  function nextQuestion() {
    run.question = takeQuestion(run.pool, Math.min(run.streak + 1, MAX_LEVEL));
    const question = run.question;

    $('feedback').hidden = true;
    $('topic').textContent = window.SUBTOPICS.find((s) => s.id === question.subtopic).name;

    $('figure').textContent = '';
    if (question.figure) $('figure').appendChild(figure(question.figure));

    $('stem').textContent = question.stem;

    const choices = $('choices');
    choices.textContent = '';
    const options = shuffle([question.correct, ...question.wrong]);
    options.forEach((text, i) => {
      const button = choices.appendChild(document.createElement('button'));
      button.type = 'button';
      button.className = 'choice';
      if (text === question.correct) button.dataset.correct = 'true';
      const letter = button.appendChild(document.createElement('span'));
      letter.className = 'letter';
      letter.textContent = LETTERS[i];
      const answer = button.appendChild(document.createElement('span'));
      answer.className = 'answer';
      answer.textContent = text;
      button.addEventListener('click', () => choose(button));
    });

    updateScorebar();
    math($('figure'));
    math($('stem'));
    math(choices);
    window.scrollTo(0, 0);
    $('stem').focus({ preventScroll: true });
  }

  function mark(button, className, text) {
    button.classList.add(className);
    const note = button.appendChild(document.createElement('span'));
    note.className = 'mark';
    note.textContent = text;
  }

  function choose(picked) {
    const buttons = [...$('choices').children];
    for (const button of buttons) button.disabled = true;

    const right = picked.dataset.correct === 'true';
    let title;
    let text = '';
    let finished = true;

    if (right) {
      mark(picked, 'correct', '✓ Correct');
      run.streak += 1;
      if (run.full) saveBest(run.bucket, run.streak);
      if (run.pool.length) {
        finished = false;
        title = 'Correct';
      } else {
        title = 'You win!';
        text = `You answered all ${run.total} selected questions.`;
      }
    } else {
      mark(picked, 'wrong', '✗ Yours');
      mark(buttons.find((b) => b.dataset.correct === 'true'), 'correct', '✓ Correct');
      title = `Streak ended at ${run.streak}`;
      text = run.question.explanation;
    }

    updateScorebar();
    $('feedback-title').textContent = title;
    $('feedback-text').textContent = text;
    $('next-button').hidden = finished;
    $('again-button').hidden = !finished;
    $('menu-button').hidden = !finished;
    $('feedback').hidden = false;
    math($('feedback-text'));
    $('feedback').scrollIntoView({ block: 'nearest' });
  }

  function showMenu() {
    run = null;
    $('game-screen').hidden = true;
    $('start-screen').hidden = false;
    renderStartScreen();
    window.scrollTo(0, 0);
  }

  // ---------- Wiring ----------

  for (const radio of document.querySelectorAll('input[name="unit"]')) {
    radio.addEventListener('change', () => {
      unitChoice = radio.value;
      unticked.clear();
      renderStartScreen();
    });
  }
  $('start-button').addEventListener('click', startRun);
  $('again-button').addEventListener('click', startRun);
  $('next-button').addEventListener('click', nextQuestion);
  $('menu-button').addEventListener('click', showMenu);
  $('quit-button').addEventListener('click', showMenu);

  // Browsers may restore a radio choice on reload; follow what is actually shown.
  unitChoice = document.querySelector('input[name="unit"]:checked').value;
  renderStartScreen();
})();
