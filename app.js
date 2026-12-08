(function () {
  const MAX_LEVEL = 5;
  const STORAGE_PREFIX = 'calc-streak.best.';
  // The unit sets that keep a best streak. Other mixes are practice.
  const BUCKETS = {
    u1: 'Unit 1', u2: 'Unit 2', u3: 'Unit 3', u4: 'Unit 4',
    u123: 'Units 1–3', all: 'All units',
    u12: 'Units 1+2', u13: 'Units 1+3', u23: 'Units 2+3',
  };
  // The sets with their own button. The pairs are reached by unticking subtopics.
  const BUTTONS = ['u1', 'u2', 'u3', 'u4', 'u123', 'all'];
  const UNITS = [1, 2, 3, 4];
  const SELECTION_KEY = 'calc-streak.selection';
  const LETTERS = ['A', 'B', 'C', 'D'];

  const $ = (id) => document.getElementById(id);
  const { math, figure } = window.CalcRender;

  // Without KaTeX the questions would show as raw LaTeX, so the game refuses to start.
  const mathReady = Boolean(window.katex && window.renderMathInElement);

  let unitChoice = 'all';
  const unticked = new Set();
  let run = null;

  // ---------- Remembered selection ----------

  function loadSelection() {
    try {
      const saved = JSON.parse(localStorage.getItem(SELECTION_KEY));
      if (!saved || !(saved.unit in BUCKETS) || !Array.isArray(saved.unticked)) return;
      const known = new Set(window.SUBTOPICS.map((s) => s.id));
      unitChoice = saved.unit;
      for (const id of saved.unticked) if (known.has(id)) unticked.add(id);
    } catch {
      // Nothing saved yet, or storage is blocked. The defaults stay.
    }
  }

  function saveSelection() {
    try {
      localStorage.setItem(SELECTION_KEY, JSON.stringify({ unit: unitChoice, unticked: [...unticked] }));
    } catch {
      // Storage is blocked. The game still works.
    }
  }

  // ---------- Selection ----------

  const hasQuestions = (subtopic) => window.QUESTIONS.some((q) => q.subtopic === subtopic.id);
  // 'u1' shows Unit 1, 'u12' shows Units 1 and 2, 'all' shows every unit.
  const shownUnits = () => (unitChoice === 'all' ? UNITS : [...unitChoice.slice(1)].map(Number));

  function selectedSubtopics() {
    return window.SUBTOPICS.filter(
      (s) => shownUnits().includes(s.unit) && !unticked.has(s.id) && hasQuestions(s),
    );
  }

  // The best-streak bucket comes from the units of the ticked subtopics.
  // "full" means every subtopic of those units is ticked and the set keeps a best.
  function classify(subtopics) {
    const units = new Set(subtopics.map((s) => s.unit));
    const bucket = units.size === UNITS.length ? 'all' : `u${[...units].sort().join('')}`;
    const full = bucket in BUCKETS
      && window.SUBTOPICS.filter((s) => units.has(s.unit)).every((s) => subtopics.includes(s));
    return { bucket, full };
  }

  // ---------- Best streaks ----------

  // Earlier storage names are kept, so saved bests keep their meaning: "Both" was
  // Units 1+2, and "all" was Units 1 to 3 before Unit 4 existed.
  const STORAGE_NAMES = { u12: 'both', u123: 'all', all: 'u1234' };
  const storageKey = (bucket) => STORAGE_PREFIX + (STORAGE_NAMES[bucket] || bucket);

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

  function resetBests() {
    try {
      for (const bucket of Object.keys(BUCKETS)) localStorage.removeItem(storageKey(bucket));
    } catch {
      // Storage is blocked, so there is nothing saved to erase.
    }
  }

  // ---------- Start screen ----------

  function renderStartScreen() {
    saveSelection();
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

    updateUnitButtons();
    updateRunType();
    renderBests();
  }

  // A unit button shows as pressed only while the ticked subtopics are exactly
  // every subtopic of those units. A custom selection leaves them all unpressed.
  function updateUnitButtons() {
    const subtopics = selectedSubtopics();
    const { bucket, full } = subtopics.length ? classify(subtopics) : { bucket: null, full: false };
    for (const button of $('unit-buttons').children) {
      button.setAttribute('aria-pressed', String(full && button.dataset.unit === bucket));
    }
  }

  function updateRunType() {
    const subtopics = selectedSubtopics();
    $('start-button').disabled = !mathReady || subtopics.length === 0;

    if (!mathReady) {
      $('run-type').textContent = '';
      return;
    }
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
      // A pair has no button, so it is listed only once it has a record.
      if (!BUTTONS.includes(bucket) && readBest(bucket) === 0) continue;
      const item = list.appendChild(document.createElement('div'));
      item.appendChild(document.createElement('dt')).textContent = name;
      const value = item.appendChild(document.createElement('dd'));
      value.textContent = readBest(bucket);
      value.classList.toggle('zero', readBest(bucket) === 0);
    }
    // Erasing needs a second tap, and there is nothing to erase when every best is 0.
    $('reset-confirm').hidden = true;
    $('reset-button').hidden = false;
    $('reset-button').disabled = Object.keys(BUCKETS).every((bucket) => readBest(bucket) === 0);
  }

  // ---------- Motion ----------

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Restarts a CSS animation by removing its class, forcing a reflow, and adding it back.
  function replay(element, ...classes) {
    element.classList.remove(...classes);
    void element.offsetWidth;
    element.classList.add(...classes);
  }

  function confetti(card) {
    if (reducedMotion.matches) return;
    card.querySelector('.confetti')?.remove();
    const layer = card.appendChild(document.createElement('div'));
    layer.className = 'confetti';
    layer.setAttribute('aria-hidden', 'true');
    const colors = ['var(--accent)', 'var(--good)', 'var(--text)', 'var(--muted)'];
    for (let i = 0; i < 36; i++) {
      const piece = layer.appendChild(document.createElement('i'));
      piece.style.setProperty('--x', `${Math.random() * 100}%`);
      piece.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * 120)}px`);
      piece.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 900)}deg`);
      piece.style.setProperty('--delay', `${Math.round(Math.random() * 250)}ms`);
      piece.style.setProperty('--c', colors[i % colors.length]);
    }
    setTimeout(() => layer.remove(), 1500);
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
    run = { ...classify(subtopics), pool, total: pool.length, streak: 0, level: 1, question: null };
    run.previousBest = run.full ? readBest(run.bucket) : 0;

    // "Play again" starts a new run on the same screen. Otherwise the run gets its
    // own history entry, so Back ends it like Quit does.
    if (current !== 'game') go('game');
    nextQuestion();
  }

  // Starts at once with the remembered selection. The play screen goes into the
  // history first, so leaving the run lands there, as it does after a normal start.
  function quickPlay() {
    if (!mathReady || !selectedSubtopics().length) return;
    go('play');
    startRun();
  }

  function updateScorebar() {
    $('streak').textContent = run.streak;
    $('level').textContent = run.level;
    const segments = [...$('level-bar').children];
    const shown = segments.filter((s) => s.classList.contains('on')).length;
    segments.forEach((segment, i) => segment.classList.toggle('on', i < run.level));
    // Flash the new segment, but not when a new run resets the bar.
    if (run.level > shown && shown > 0) replay(segments[run.level - 1], 'rise');
    else segments.forEach((segment) => segment.classList.remove('rise'));
    $('level-bar').setAttribute('aria-label', `Level ${run.level} of ${MAX_LEVEL}`);
    $('best-label').textContent = run.full
      ? `${BUCKETS[run.bucket]} best ${readBest(run.bucket)}`
      : 'Practice run';
  }

  function nextQuestion() {
    run.question = takeQuestion(run.pool, Math.min(run.streak + 1, MAX_LEVEL));
    const question = run.question;
    // When a level runs out, a nearby easier question is used. The level shown
    // is the highest reached, so it never goes down.
    run.level = Math.max(run.level, question.level);

    Scratchpad.reset();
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
    replay($('topic').parentElement, 'enter');
    replay(choices, 'enter');
    math($('figure'));
    math($('stem'));
    math(choices);
    fitStem();
    window.scrollTo(0, 0);
    $('stem').focus({ preventScroll: true });
  }

  // The end-of-run summary: streak, level reached, best, and how this run compares.
  function showSummary() {
    const name = BUCKETS[run.bucket];
    const best = run.full ? readBest(run.bucket) : 0;
    const isNew = run.full && run.streak > run.previousBest;

    $('new-best').hidden = !isNew;
    if (isNew) replay($('new-best'), 'pop');
    $('sum-streak').textContent = run.streak;
    $('sum-level').textContent = `${run.level}/${MAX_LEVEL}`;
    $('sum-best').textContent = run.full ? best : '–';

    let note = `You cleared ${run.streak} of ${run.total} questions.`;
    if (!run.full) note += ' Practice run, so no best is recorded.';
    else if (isNew) note += run.previousBest ? ` Your ${name} best was ${run.previousBest}.` : ` This is your first ${name} best.`;
    else if (best === 0) note += '';
    else if (run.streak === best) note += ` That ties your ${name} best.`;
    else note += ` ${best - run.streak} short of your ${name} best.`;
    $('sum-note').textContent = note;
    $('summary').hidden = false;
  }

  // The check or cross replaces the letter in its badge. The badge keeps its size,
  // so marking an answer never changes the layout.
  function mark(button, className, symbol, label) {
    button.classList.add(className);
    const badge = button.querySelector('.letter');
    badge.textContent = symbol;
    const note = badge.appendChild(document.createElement('span'));
    note.className = 'sr-only';
    note.textContent = label;
  }

  // Long inline math cannot wrap. If the question is wider than the screen, the
  // text shrinks just enough to fit, and scrolls sideways only as a last resort.
  function fitStem() {
    const stem = $('stem');
    stem.style.fontSize = '';
    stem.classList.remove('scroll');
    if (stem.scrollWidth <= stem.clientWidth) return;
    const base = parseFloat(getComputedStyle(stem).fontSize);
    const size = Math.max(16, Math.floor(base * (stem.clientWidth / stem.scrollWidth) * 0.98));
    stem.style.fontSize = `${size}px`;
    if (stem.scrollWidth > stem.clientWidth) stem.classList.add('scroll');
  }

  function choose(picked) {
    const buttons = [...$('choices').children];
    for (const button of buttons) button.disabled = true;

    const right = picked.dataset.correct === 'true';
    let title;
    let text = '';
    let finished = true;

    if (right) {
      mark(picked, 'correct', '✓', 'Correct');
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
      mark(picked, 'wrong', '✗', 'Your answer, wrong');
      mark(buttons.find((b) => b.dataset.correct === 'true'), 'correct', '✓', 'Correct answer');
      title = `Streak ended at ${run.streak}`;
      text = run.question.explanation;
    }

    updateScorebar();
    // The streak number bounces when it goes up, harder at 5, 10, 15 and so on.
    if (right) {
      $('streak').classList.remove('milestone');
      replay($('streak'), 'bump');
      if (run.streak % 5 === 0) $('streak').classList.add('milestone');
    }
    $('feedback').dataset.result = right ? (finished ? 'win' : 'right') : 'miss';
    $('feedback-title').textContent = title;
    $('feedback-text').textContent = text;
    $('next-button').hidden = finished;
    $('again-button').hidden = !finished;
    $('menu-button').hidden = !finished;
    $('summary').hidden = true;
    if (finished) showSummary();
    $('feedback').hidden = false;
    if (finished && right) confetti($('feedback'));
    math($('feedback-text'));
    // The answers are disabled now, so keyboard focus moves to the main button.
    // Enter then continues, and Tab starts from a sensible place.
    (finished ? $('again-button') : $('next-button')).focus({ preventScroll: true });
    $('feedback').scrollIntoView({ block: 'nearest' });
  }

  // ---------- Screens ----------

  // Each screen is a hash route (#home, #play, #best, #how, #formulas, #game), so
  // the browser Back button moves between them.
  const ROUTES = ['home', 'play', 'best', 'how', 'formulas', 'game'];
  let current = null;

  // The sheet's math is drawn the first time it is opened. Units start open on a
  // wide screen and closed on a phone, where the four headings then fit at once.
  let sheetReady = false;
  function prepareFormulas() {
    if (sheetReady) return;
    sheetReady = true;
    const wide = window.matchMedia('(min-width: 640px)').matches;
    for (const sheet of document.querySelectorAll('.sheet')) sheet.open = wide;
    math($('formulas'));
  }

  const routeFromHash = () => {
    const name = location.hash.slice(1);
    return ROUTES.includes(name) ? name : 'home';
  };

  function updateHome() {
    const top = Math.max(...Object.keys(BUCKETS).map(readBest));
    $('home-best').hidden = top === 0;
    $('home-best-number').textContent = top;
    const subtopics = selectedSubtopics();
    $('quick-button').disabled = !mathReady || subtopics.length === 0;
    if (!subtopics.length) {
      $('quick-note').textContent = '';
      return;
    }
    const { bucket, full } = classify(subtopics);
    const count = window.QUESTIONS.filter((q) => subtopics.some((s) => s.id === q.subtopic)).length;
    $('quick-note').textContent = `Quick play starts your last selection: ${full ? BUCKETS[bucket] : 'custom set'}, ${count} questions.`;
  }

  function show(route) {
    // Leaving the game screen in any way, Back included, ends the run.
    if (route !== 'game') {
      run = null;
      Scratchpad.close();
      Scratchpad.reset();
    }
    // A reload or a typed link cannot resume a run.
    if (route === 'game' && !run) {
      history.replaceState({ depth: 0 }, '', '#play');
      route = 'play';
    }
    const changed = route !== current;
    current = route;
    for (const name of ROUTES) $(name).hidden = name !== route;
    if (route === 'home') updateHome();
    if (route === 'play') renderStartScreen();
    if (route === 'best') renderBests();
    if (route === 'formulas') prepareFormulas();
    if (changed) window.scrollTo(0, 0);
  }

  function go(route) {
    const depth = ((history.state && history.state.depth) || 0) + 1;
    history.pushState({ depth }, '', `#${route}`);
    show(route);
  }

  // In-app Back: step back through the history when the app put entries there,
  // otherwise (a reload, a shared link) go to the home screen.
  function back() {
    if (history.state && history.state.depth > 0) {
      history.back();
    } else {
      history.replaceState({ depth: 0 }, '', '#home');
      show('home');
    }
  }

  // The scratchpad takes one history entry while it is open, so the Back button
  // closes the pad first instead of ending the run.
  function openPad() {
    if (!run || Scratchpad.isOpen()) return;
    const copy = (element) => {
      const node = element.cloneNode(true);
      node.removeAttribute('id');
      node.removeAttribute('tabindex');
      return node;
    };
    history.pushState({ depth: (history.state && history.state.depth) || 0, pad: true }, '', '#game');
    Scratchpad.open([copy($('figure')), copy($('stem'))]);
  }

  Scratchpad.onClose = () => {
    if (history.state && history.state.pad) history.back();
  };

  window.addEventListener('popstate', () => {
    Scratchpad.close();
    show(routeFromHash());
  });
  // Fonts and screen size can change the width of a question after it is drawn.
  window.addEventListener('resize', () => run && fitStem());
  if (document.fonts) document.fonts.ready.then(() => run && fitStem());

  // ---------- Wiring ----------

  for (const bucket of BUTTONS) {
    const button = $('unit-buttons').appendChild(document.createElement('button'));
    button.type = 'button';
    button.dataset.unit = bucket;
    button.textContent = BUCKETS[bucket];
    button.addEventListener('click', () => {
      unitChoice = bucket;
      unticked.clear();
      renderStartScreen();
    });
  }
  $('start-button').addEventListener('click', startRun);
  $('again-button').addEventListener('click', startRun);
  $('next-button').addEventListener('click', nextQuestion);
  $('menu-button').addEventListener('click', back);
  $('quit-button').addEventListener('click', back);
  $('quick-button').addEventListener('click', quickPlay);
  $('pad-open').hidden = !Scratchpad.supported;
  $('pad-open').addEventListener('click', openPad);
  $('reset-button').addEventListener('click', () => {
    $('reset-button').hidden = true;
    $('reset-confirm').hidden = false;
    $('reset-no').focus();
  });
  $('reset-no').addEventListener('click', () => {
    renderBests();
    $('reset-button').focus();
  });
  $('reset-yes').addEventListener('click', () => {
    resetBests();
    renderBests();
    document.querySelector('#best [data-back]').focus();
  });
  $('reload-button').addEventListener('click', () => location.reload());
  for (const button of document.querySelectorAll('[data-go]')) {
    button.addEventListener('click', () => go(button.dataset.go));
  }
  for (const button of document.querySelectorAll('[data-back]')) {
    button.addEventListener('click', back);
  }
  // Jumping scrolls instead of changing the hash, which names the screen.
  for (const button of document.querySelectorAll('[data-unit-jump]')) {
    button.addEventListener('click', () => {
      const sheet = $(`sheet-${button.dataset.unitJump}`);
      sheet.open = true;
      sheet.scrollIntoView({ block: 'start', behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    });
  }

  // Keys 1 to 4 pick an answer, Enter moves on. Enter is left alone when a button
  // has focus, because the browser already presses that button.
  document.addEventListener('keydown', (event) => {
    if (!run || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (Scratchpad.isOpen()) return; // the answers are behind the pad
    const answered = !$('feedback').hidden;

    if (event.key === 's' || event.key === 'S') {
      if (!event.target.closest('button, a, input')) openPad();
      return;
    }

    if (/^[1-4]$/.test(event.key)) {
      const choice = $('choices').children[Number(event.key) - 1];
      if (!answered && choice) choice.click();
    } else if (event.key === 'Enter' && answered && !event.target.closest('button, a')) {
      ($('next-button').hidden ? $('again-button') : $('next-button')).click();
    }
  });

  $('math-error').hidden = mathReady;
  loadSelection();
  history.replaceState({ depth: (history.state && history.state.depth) || 0 }, '');
  show(routeFromHash());

  $('app-version').textContent = `v${window.APP_VERSION}`;

  // Saves the game on the device so it also opens without a connection. A waiting
  // update is switched in only as the page starts, and nothing is ever reloaded.
  // The one-second pause matters: sent while the page is still loading, the switch
  // stalls until the old service worker goes idle, about half a minute later.
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('sw.js', { updateViaCache: 'none' })
        .then((registration) => {
          // Only a version that was already waiting when the page opened.
          const { waiting } = registration;
          if (waiting) setTimeout(() => waiting.postMessage('activate'), 1000);
        })
        .catch(() => {});
    });
  }
})();
