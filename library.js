// The Library: every question, to browse and search. Opening one or showing its
// answer is not answering it, so nothing here is recorded.
(function () {
  const { $, el, math, mathReady } = window.App;
  const E = window.Engine;
  const store = window.Store.main;
  const S = window.SUBTOPICS;
  const Q = window.QUESTIONS;
  const Play = window.Play;
  const PAGE = 25;
  const STATUS = { new: 'Not seen yet', right: 'Answered right', missed: 'Missed' };

  const subtopics = new Map(S.map((s, place) => [s.id, { ...s, place }]));
  // The bank is in the order the questions were written, so it is sorted once.
  const sorted = [...Q].sort((a, b) => subtopics.get(a.subtopic).place - subtopics.get(b.subtopic).place
    || a.level - b.level || a.id.localeCompare(b.id));

  const filter = { unit: '', subtopic: '', level: '', status: '', text: '' };
  let found = [];
  let shown = 0;

  // ---------- Filtering ----------

  // Question text as it is searched: without spaces and LaTeX punctuation, so
  // "f(x)", "sin x" and "x^2" all match.
  const plain = (text) => text.toLowerCase()
    .replace(/\\[()[\]]|\\(displaystyle|dfrac|frac|left|right|text)(?![a-z])|\\[,;!]/g, '')
    .replace(/[\\{}\s]/g, '');
  const texts = new Map();
  function textOf(question) {
    if (!texts.has(question.id)) texts.set(question.id, plain(question.stem));
    return texts.get(question.id);
  }

  const statusOf = (question, data) => (data.missed[question.id] ? 'missed' : data.seen[question.id] ? 'right' : 'new');

  function matching(data) {
    const words = filter.text.split(/\s+/).map(plain).filter(Boolean);
    return sorted.filter((q) => (!filter.unit || subtopics.get(q.subtopic).unit === Number(filter.unit))
      && (!filter.subtopic || q.subtopic === filter.subtopic)
      && (!filter.level || q.level === Number(filter.level))
      && (!filter.status || statusOf(q, data) === filter.status)
      && words.every((word) => textOf(q).includes(word)));
  }

  // ---------- The list ----------

  // Math is drawn only for the questions that are on screen, or nearly.
  const watcher = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      watcher.unobserve(entry.target);
      math(entry.target);
      Play.fitAll(entry.target.parentElement);
    }
  }, { rootMargin: '300px 0px' });

  // The question with its choices. "Show answer" marks the right one in place.
  function opened(question) {
    const body = el('div', 'body');
    if (question.figure) body.appendChild(window.CalcRender.figure(question.figure));
    const answers = [question.correct, ...question.wrong];
    const order = E.choiceOrder('library', question.id);
    const choices = body.appendChild(el('div', 'choices'));
    order.forEach((index, place) => {
      const choice = choices.appendChild(el('div', 'choice'));
      choice.append(el('span', 'letter', 'ABCD'[place]), el('span', 'answer', answers[index]));
    });
    math(body);

    const button = body.appendChild(el('button', 'btn', 'Show answer'));
    button.type = 'button';
    button.addEventListener('click', () => {
      const [list, why] = Play.reviewNodes(question, order).slice(-2);
      choices.replaceWith(list);
      button.replaceWith(why);
      Play.fitAll(why.parentElement);
      why.tabIndex = -1;
      why.focus({ preventScroll: true });
      window.App.announce(`The correct answer is ${'ABCD'[order.indexOf(0)]}.`);
    });
    return body;
  }

  function item(question, data) {
    const node = el('details', 'item');
    const summary = node.appendChild(el('summary'));
    const status = STATUS[statusOf(question, data)];
    summary.appendChild(el('span', 'when', `${subtopics.get(question.subtopic).name}. Level ${question.level}. ${status}.`));
    watcher.observe(summary.appendChild(el('span', 'stem-line', question.stem)));
    node.addEventListener('toggle', () => {
      if (!node.open || node.querySelector('.body')) return;
      node.appendChild(opened(question));
      Play.fitAll(node);
    });
    return node;
  }

  function more(count = PAGE) {
    const data = store.data();
    for (const question of found.slice(shown, shown + count)) $('library-list').appendChild(item(question, data));
    shown = Math.min(shown + count, found.length);
    $('library-more').hidden = shown >= found.length;
  }

  function render(count) {
    found = matching(store.data());
    shown = 0;
    watcher.disconnect();
    $('library-list').textContent = '';
    $('library-count').textContent = found.length ? window.Modes.plural(found.length, 'question') : 'No questions match.';
    $('library-practice').disabled = !found.length || !mathReady;
    more(count);
  }

  // ---------- Filters ----------

  function options(select, entries) {
    select.textContent = '';
    for (const [value, text] of entries) select.appendChild(el('option', '', text)).value = value;
  }

  function subtopicOptions() {
    const select = $('library-subtopic');
    options(select, [['', 'All subtopics']]);
    for (const unit of filter.unit ? [Number(filter.unit)] : E.UNITS) {
      const group = filter.unit ? select : select.appendChild(el('optgroup'));
      if (group !== select) group.label = `Unit ${unit}`;
      for (const s of S.filter((each) => each.unit === unit)) group.appendChild(el('option', '', s.name)).value = s.id;
    }
    select.value = filter.subtopic;
  }

  options($('library-unit'), [['', 'All units'], ...E.UNITS.map((u) => [u, `Unit ${u}`])]);
  options($('library-level'), [['', 'Any level'], ...[1, 2, 3, 4, 5].map((n) => [n, `Level ${n}`])]);
  options($('library-status'), [['', 'Any status'], ...Object.entries(STATUS)]);
  subtopicOptions();

  for (const name of ['unit', 'subtopic', 'level', 'status']) {
    $(`library-${name}`).addEventListener('change', (event) => {
      filter[name] = event.target.value;
      if (name === 'unit') {
        filter.subtopic = '';
        subtopicOptions();
      }
      render();
    });
  }
  let typing = 0;
  $('library-search').addEventListener('input', (event) => {
    filter.text = event.target.value;
    clearTimeout(typing);
    typing = setTimeout(render, 150);
  });
  $('library-more').addEventListener('click', () => more());

  // ---------- Practice ----------

  function practice(questions) {
    window.Modes.feedbackRun({
      mode: 'practice',
      questions: E.freshFirst(questions, store.data().seen),
      again: () => practice(questions),
      againLabel: 'Practice these again',
    });
  }
  $('library-practice').addEventListener('click', () => practice(found));

  // ---------- When it can be opened ----------

  // Answers must not be at hand while a timed or one-try set is open.
  function blocked() {
    const sprint = window.Sprint.status();
    if (sprint && !sprint.expired) return 'sprint';
    return window.Daily.unfinished() ? 'daily' : '';
  }

  window.App.guard((route) => (route === 'library' && blocked() ? 'home' : null));
  // Coming back, the same number of questions is listed as before.
  window.App.screen('library', 'library', () => render(Math.max(PAGE, shown)));

  window.Library = { blocked };
})();
