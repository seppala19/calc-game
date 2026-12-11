// Stats and Mistakes. Everything shown is a count of what was answered on this
// device; there is no made-up score.
(function () {
  const { $, el, math } = window.App;
  const E = window.Engine;
  const store = window.Store.main;
  const S = window.SUBTOPICS;
  const Q = window.QUESTIONS;
  const Play = window.Play;
  const DAYS_SHOWN = 7;

  const percent = (right, total) => Math.round((right / total) * 100);
  const score = (marks) => [...marks].filter((m) => m === '1').length;

  function row(list, term, value) {
    const item = list.appendChild(el('div'));
    item.appendChild(el('dt', '', term));
    item.appendChild(el('dd', '', value));
  }

  function bests() {
    const list = $('bests');
    list.textContent = '';
    for (const [bucket, name] of Object.entries(E.BUCKETS)) {
      const best = store.readBest(bucket);
      // A pair has no button, so it is listed only once it has a record.
      if (E.BUTTONS.includes(bucket) || best) row(list, name, best);
    }
  }

  function sprintBests() {
    const list = $('sprint-bests');
    list.textContent = '';
    const saved = Object.entries(store.data().sprintBests).sort(([a], [b]) => a.localeCompare(b));
    for (const [units, result] of saved) {
      row(list, window.Setup.unitsName(units.split('.').map(Number)), `${result.score} of ${E.SPRINT_SIZE} in ${window.Sprint.clock(result.seconds)}`);
    }
    $('sprint-none').hidden = saved.length > 0;
  }

  function days() {
    const history = store.data().daily;
    const today = new Date();
    const list = $('days');
    list.textContent = '';
    for (let back = DAYS_SHOWN - 1; back >= 0; back -= 1) {
      const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - back);
      const entry = history[E.dateKey(date)];
      const done = entry?.done;
      const item = list.appendChild(el('li', done ? '' : 'open'));
      item.style.setProperty('--p', done ? score(entry.marks) / entry.marks.length : 0);
      const text = done ? `${score(entry.marks)}/${entry.marks.length}` : back === 0 ? 'to do' : 'none';
      item.appendChild(el('span', '', text));
      item.appendChild(el('span', 'day-name', `${date.toLocaleDateString('en-US', { weekday: 'short' })} ${date.getDate()}`));
    }
    $('days-row').textContent = window.Daily.rowText();

    const all = $('daily-history');
    all.textContent = '';
    for (const key of store.dailyDone().reverse()) {
      all.appendChild(el('li', '', `${key}: ${score(history[key].marks)} of ${history[key].marks.length}`));
    }
    $('daily-all').hidden = !all.children.length;
  }

  // Right answers per subtopic, as ten squares and the plain counts.
  function accuracy() {
    const { totals } = store.data();
    const box = $('accuracy');
    box.textContent = '';
    for (const unit of E.UNITS) {
      const group = box.appendChild(el('div'));
      group.appendChild(el('h2', '', `Unit ${unit}`));
      for (const subtopic of S.filter((s) => s.unit === unit)) {
        const [right, seen] = totals[subtopic.id] || [0, 0];
        const line = group.appendChild(el('div', seen ? 'acc-row' : 'acc-row empty'));
        line.appendChild(el('span', 'acc-name', subtopic.name));
        const meter = line.appendChild(el('span', 'meter'));
        meter.setAttribute('aria-hidden', 'true');
        meter.appendChild(el('i')).style.width = `${seen ? percent(right, seen) : 0}%`;
        line.appendChild(el('span', 'acc-value', seen ? `${right} of ${seen}, ${percent(right, seen)}%` : 'Not tried yet'));
      }
    }
  }

  function showStats() {
    const { answered, right } = store.stats();
    $('stats-total').textContent = answered
      ? `${window.Modes.plural(answered, 'question')} answered, ${right} right. That is ${percent(right, answered)}%.`
      : 'Nothing answered yet. Your counts appear here as you play.';
    const missed = store.mistakes().length;
    $('mistakes-button').textContent = missed ? `Review ${window.Modes.plural(missed, 'mistake')}` : 'No mistakes to review';
    $('mistakes-button').disabled = missed === 0;
    bests();
    sprintBests();
    days();
    accuracy();
  }

  // ---------- Mistakes ----------

  // One question, opened: its choices with the answer marked, and a retry.
  function openedMistake(question) {
    const body = el('div', 'body');
    const nodes = Play.reviewNodes(question, E.shuffle([0, 1, 2, 3]));
    // The topic and stem are already in the summary line.
    body.append(...nodes.filter((n) => !n.classList.contains('topic') && !n.classList.contains('stem')));
    const retry = body.appendChild(el('button', 'btn primary', 'Retry this question'));
    retry.type = 'button';
    retry.addEventListener('click', () => window.Modes.retry(question));
    return body;
  }

  function showMistakes() {
    const found = store.mistakes()
      .map((mistake) => ({ ...mistake, question: Q.find((q) => q.id === mistake.id) }))
      .filter((mistake) => mistake.question);
    $('mistakes-note').textContent = found.length
      ? 'Newest first. Each comes back for review after 1 day, then 3, then 7, and leaves the list when you have answered it right all three times. A wrong answer starts again at 1 day; a right answer before the date changes nothing.'
      : 'No mistakes to review. A question you get wrong appears here and comes back for review after 1, 3 and 7 days.';

    const list = $('mistakes-list');
    list.textContent = '';
    const today = E.dateKey();
    const shortDate = (date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    for (const mistake of found) {
      const { question, at, due } = mistake;
      const item = list.appendChild(el('details', 'item'));
      const summary = item.appendChild(el('summary'));
      const next = E.isDue(mistake, today) ? 'Review due now.' : `Next review ${shortDate(new Date(`${due}T00:00`))}.`;
      summary.appendChild(el('span', 'when', `${Play.subtopicName(question.subtopic)}. Missed ${shortDate(new Date(at))}. ${next}`));
      const stem = summary.appendChild(el('span', 'stem-line', question.stem));
      math(stem);
      item.addEventListener('toggle', () => {
        if (item.open && !item.querySelector('.body')) {
          item.appendChild(openedMistake(question));
          Play.fitAll(item);
        }
      });
    }
  }

  window.App.screen('stats', 'stats', showStats);
  window.App.screen('best', 'stats', showStats); // the old address
  window.App.screen('mistakes', 'mistakes', showMistakes);
})();
