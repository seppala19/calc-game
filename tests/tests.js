// Tests for the rules (engine.js) and the saved data (store.js).
// Open tests/index.html over a local server; the result is also in window.testResults.
(function () {
  const results = { passed: 0, failed: [] };
  const test = (name, run) => {
    try {
      run();
      results.passed += 1;
    } catch (error) {
      results.failed.push(`${name}: ${error.message}`);
    }
  };
  const same = (actual, expected, label = 'value') => {
    const a = JSON.stringify(actual);
    const b = JSON.stringify(expected);
    if (a !== b) throw new Error(`${label} was ${a}, expected ${b}`);
  };
  const ok = (value, label) => {
    if (!value) throw new Error(label || 'expected true');
  };

  const S = window.SUBTOPICS;
  const Q = window.QUESTIONS;
  const E = () => window.Engine;
  const ids = (list) => list.map((item) => item.id);
  const ofUnits = (...units) => S.filter((s) => units.includes(s.unit));
  const unitOf = (question) => S.find((s) => s.id === question.subtopic).unit;
  const fake = (levels) => levels.map((level, i) => ({ id: `f${i}`, level, subtopic: 'u1-ivt' }));

  // A stand-in for localStorage.
  const memory = (start = {}) => {
    const map = new Map(Object.entries(start));
    return {
      get length() { return map.size; },
      key: (i) => [...map.keys()][i] ?? null,
      getItem: (key) => (map.has(key) ? map.get(key) : null),
      setItem: (key, value) => map.set(key, String(value)),
      removeItem: (key) => map.delete(key),
      dump: () => Object.fromEntries(map),
    };
  };
  // What v1.3.1 leaves behind: a plain number per best, and the last selection.
  const legacy = {
    'calc-streak.best.u1': '9',
    'calc-streak.best.u3': '8',
    'calc-streak.best.both': '11',
    'calc-streak.best.all': '12',
    'calc-streak.best.u1234': '14',
    'calc-streak.selection': '{"unit":"u2","unticked":["u2-power"]}',
    'other-site.key': 'leave me',
  };
  const answer = (store, id, right, extra = {}) => {
    const question = Q.find((q) => q.id === id);
    store.record({ id, subtopic: question.subtopic, mode: 'practice', right, seconds: 12, at: 1000, ...extra });
  };

  // ---------- Selection and Streak rules (as in v1.3.1) ----------

  test('a whole unit is a full set; unticking one subtopic is not', () => {
    same(E().classify(S, ofUnits(1)), { bucket: 'u1', full: true });
    same(E().classify(S, ofUnits(1).slice(1)), { bucket: 'u1', full: false });
  });
  test('pairs, Units 1-3 and All units are their own sets', () => {
    same(E().classify(S, ofUnits(1, 2)), { bucket: 'u12', full: true });
    same(E().classify(S, ofUnits(2, 3)), { bucket: 'u23', full: true });
    same(E().classify(S, ofUnits(1, 2, 3)), { bucket: 'u123', full: true });
    same(E().classify(S, ofUnits(1, 2, 3, 4)), { bucket: 'all', full: true });
    same(E().classify(S, ofUnits(3, 4)), { bucket: 'u34', full: false });
  });
  test('selected() follows the unit choice and the unticked list', () => {
    same(ids(E().selected(S, Q, 'u12', new Set(['u1-ivt']))), ids(ofUnits(1, 2).filter((s) => s.id !== 'u1-ivt')));
    same(ids(E().selected(S, Q, 'all', new Set())), ids(S));
  });
  test('takeQuestion uses the nearest level, and the harder one wins a tie', () => {
    let pool = fake([2, 4]);
    same(E().takeQuestion(pool, 3).level, 4);
    same(pool.length, 1);
    pool = fake([1, 5]);
    same(E().takeQuestion(pool, 3).level, 5);
    pool = fake([1]);
    same(E().takeQuestion(pool, 5).level, 1);
    same(E().takeQuestion([], 1), null);
  });
  test('the level shown never goes down', () => {
    const run = E().createStreak(S, fake([1, 2, 3, 1]), [S.find((s) => s.id === 'u1-ivt')]);
    const shown = [];
    while (run.pool.length) {
      E().nextStreakQuestion(run);
      shown.push(run.level);
      E().answerStreak(run, true);
    }
    same(shown, [1, 2, 3, 3]);
    same(run.levels, [1, 2, 3, 3], 'level after each answer');
  });
  test('a right answer extends the streak, and clearing the set wins', () => {
    const run = E().createStreak(S, fake([1, 2]), [S.find((s) => s.id === 'u1-ivt')]);
    E().nextStreakQuestion(run);
    same(E().answerStreak(run, true), { finished: false, won: false });
    E().nextStreakQuestion(run);
    same(E().answerStreak(run, true), { finished: true, won: true });
    same(run.streak, 2);
    same(run.total, 2);
  });
  test('a wrong answer ends the run and keeps the streak', () => {
    const run = E().createStreak(S, Q, ofUnits(1));
    E().nextStreakQuestion(run);
    E().answerStreak(run, true);
    E().nextStreakQuestion(run);
    same(E().answerStreak(run, false), { finished: true, won: false });
    same(run.streak, 1);
    same(run.levels.length, 1);
  });
  test('a best from before 2.0 is drawn with the normal level order', () => {
    same(E().defaultLevels(7), [1, 2, 3, 4, 5, 5, 5]);
  });

  // ---------- Unseen first ----------

  test('a question never answered is taken first, then the one answered longest ago', () => {
    const pool = fake([2, 2, 2]);
    const seen = { f0: 500, f1: 100 };
    same([1, 2, 3].map(() => E().takeQuestion(pool, 2, Math.random, seen).id), ['f2', 'f1', 'f0']);
  });
  test('being unseen never changes the level taken', () => {
    const pool = fake([1, 3]);
    same(E().takeQuestion(pool, 3, Math.random, { f1: 100 }).id, 'f1');
  });
  test('freshFirst keeps every question and puts new ones ahead', () => {
    const set = E().freshFirst(fake([1, 2, 3, 4]), { f0: 200, f2: 100 });
    same(ids(set).slice(2), ['f2', 'f0']);
    same(ids(set).slice(0, 2).sort(), ['f1', 'f3']);
  });
  test('an exam sprint and weak spots prefer questions not answered yet', () => {
    const seen = {};
    for (const q of Q.slice(0, 600)) seen[q.id] = 1000;
    ok(E().sprintSet(S, Q, [1, 2, 3, 4], Math.random, seen).every((q) => !seen[q.id]), 'sprint');
    const totals = { 'u1-ivt': [1, 10], 'u2-power': [2, 8], 'u3-chain': [3, 9] };
    ok(E().weakSet(Q, totals, {}, Math.random, seen).every((q) => !seen[q.id]), 'weak spots');
  });

  // ---------- Dates ----------

  test('the date key is the local date', () => {
    same(E().dateKey(new Date(2026, 0, 5, 23, 30)), '2026-01-05');
    same(E().dateKey(new Date(2026, 11, 31, 0, 5)), '2026-12-31');
  });
  test('day numbers differ by one across a clock change and a new year', () => {
    same(E().dayNumber('2026-03-09') - E().dayNumber('2026-03-08'), 1);
    same(E().dayNumber('2027-01-01') - E().dayNumber('2026-12-31'), 1);
  });
  test('days in a row count back from today, or from yesterday if today is not done', () => {
    const done = ['2026-12-05', '2026-12-07', '2026-12-08', '2026-12-09'];
    same(E().daysInRow(done, '2026-12-10'), 3);
    same(E().daysInRow([...done, '2026-12-10'], '2026-12-10'), 4);
    same(E().daysInRow(done, '2026-12-11'), 0);
    same(E().daysInRow([], '2026-12-11'), 0);
  });

  // ---------- Daily set ----------

  test('the daily set is 10 different questions, easy to hard, at least 2 per unit', () => {
    for (let day = 1; day <= 60; day += 1) {
      const set = E().dailySet(S, Q, E().dateKey(new Date(2026, 11, day)));
      same(new Set(ids(set)).size, 10, 'different questions');
      same(set.map((q) => q.level), [1, 1, 2, 2, 3, 3, 4, 4, 5, 5], 'levels');
      for (const unit of [1, 2, 3, 4]) ok(set.filter((q) => unitOf(q) === unit).length >= 2, `unit ${unit} on day ${day}`);
    }
  });
  test('the daily set depends on the date and not on the order of the bank', () => {
    const one = ids(E().dailySet(S, Q, '2026-12-10'));
    same(ids(E().dailySet(S, [...Q].reverse(), '2026-12-10')), one);
    ok(JSON.stringify(ids(E().dailySet(S, Q, '2026-12-11'))) !== JSON.stringify(one), 'next day differs');
  });
  test('adding a question changes a day by one question at most', () => {
    for (let i = 0; i < 40; i += 1) {
      const key = E().dateKey(new Date(2027, 0, i + 1));
      const before = ids(E().dailySet(S, Q, key));
      const more = [...Q, { id: `new-${i}`, subtopic: 'u3-chain', level: 3 }];
      const after = ids(E().dailySet(S, more, key));
      ok(before.filter((id) => !after.includes(id)).length <= 1, key);
    }
  });
  test('the daily choice order is the same for everyone', () => {
    const order = E().choiceOrder('2026-12-10', 'gt-1a');
    same([...order].sort(), [0, 1, 2, 3]);
    same(E().choiceOrder('2026-12-10', 'gt-1a'), order);
  });
  test('the share text gives the score and marks, and no answers', () => {
    same(E().shareText('2026-12-10', '1101111011'), 'Calc Streak daily set, 2026-12-10\n8 of 10\n✓✓✗✓✓✓✓✗✓✓');
  });

  // ---------- Exam sprint ----------

  test('an exam sprint is 15 different questions from the chosen units, 3 per level', () => {
    for (const units of [[1], [4], [2, 3], [1, 2, 3, 4]]) {
      const set = E().sprintSet(S, Q, units);
      same(new Set(ids(set)).size, 15, 'different questions');
      ok(set.every((q) => units.includes(unitOf(q))), `units ${units}`);
      same(set.map((q) => q.level), [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5], 'levels');
      for (const unit of units) ok(set.some((q) => unitOf(q) === unit), `has unit ${unit}`);
    }
  });
  test('a better sprint has a higher score, or the same score in less time', () => {
    ok(E().betterSprint({ score: 10, seconds: 900 }, undefined));
    ok(E().betterSprint({ score: 11, seconds: 1700 }, { score: 10, seconds: 900 }));
    ok(E().betterSprint({ score: 10, seconds: 800 }, { score: 10, seconds: 900 }));
    ok(!E().betterSprint({ score: 10, seconds: 900 }, { score: 10, seconds: 900 }));
    ok(!E().betterSprint({ score: 9, seconds: 100 }, { score: 10, seconds: 900 }));
  });

  // ---------- Weak spots ----------

  test('weak spots needs 20 answers', () => {
    ok(!E().weakReady({ 'u1-ivt': [10, 19] }));
    ok(E().weakReady({ 'u1-ivt': [10, 19], 'u2-power': [1, 1] }));
  });
  test('weak spots takes past mistakes first, newest first, then the weakest subtopics', () => {
    const totals = {
      'u1-ivt': [1, 10], 'u2-power': [2, 8], 'u3-chain': [3, 9],
      'u4-motion': [9, 10], 'u1-continuity': [20, 20], 'u4-context': [0, 2],
    };
    const missed = { 'gt-1a': { at: 5, row: 0 }, 'gt-1b': { at: 9, row: 1 }, gone: { at: 99, row: 0 } };
    const set = E().weakSet(Q, totals, missed);
    same(set.length, 15);
    same(new Set(ids(set)).size, 15);
    same(ids(set).slice(0, 2), ['gt-1b', 'gt-1a']);
    const weakest = ['u1-ivt', 'u2-power', 'u3-chain'];
    ok(set.slice(2).every((q) => weakest.includes(q.subtopic)), 'rest from the three weakest');
  });

  // ---------- Saved data ----------

  const Store = () => window.Store;

  test('v1.3.1 bests are read from their own keys, with their old meaning', () => {
    const store = Store().create(memory(legacy));
    store.data();
    same(store.readBest('u1'), 9);
    same(store.readBest('u12'), 11, 'Units 1+2 was "both"');
    same(store.readBest('u123'), 12, 'Units 1-3 was "all"');
    same(store.readBest('all'), 14, 'All units is "u1234"');
    same(store.readBest('u2'), 0);
  });
  test('migration adds the new data and changes no old key', () => {
    const storage = memory(legacy);
    const store = Store().create(storage);
    same(store.data().v, 2);
    const after = storage.dump();
    for (const [key, value] of Object.entries(legacy)) same(after[key], value, key);
    ok('calc-streak.v2' in after);
    same(store.data().migrated.bests.all, 14);
    store.data();
    same(storage.dump()['calc-streak.v2'], after['calc-streak.v2'], 'runs once');
  });
  test('a best is saved only when it is higher, in the old format', () => {
    const storage = memory(legacy);
    const store = Store().create(storage);
    same(store.saveBest('u123', 5), false);
    same(store.saveBest('u123', 13), true);
    same(storage.dump()['calc-streak.best.all'], '13');
    store.saveBest('all', 15);
    same(storage.dump()['calc-streak.best.u1234'], '15');
  });
  test('the last selection keeps its old format', () => {
    const storage = memory(legacy);
    const store = Store().create(storage);
    same(store.loadSelection(S), { unit: 'u2', unticked: ['u2-power'] });
    store.saveSelection('u13', ['u1-ivt']);
    same(storage.dump()['calc-streak.selection'], '{"unit":"u13","unticked":["u1-ivt"]}');
  });
  test('an answer updates the history and the subtopic totals', () => {
    const store = Store().create(memory());
    answer(store, 'gt-1a', true);
    answer(store, 'gt-1b', false);
    same(store.data().totals['u1-graphs-tables'], [1, 2]);
    same(store.stats(), { answered: 2, right: 1 });
    same(store.log(), [['gt-1a', 'practice', 1, 12, 1000], ['gt-1b', 'practice', 0, 12, 1000]]);
  });
  // Noon on a day of December 2026, in local time.
  const day = (n) => new Date(2026, 11, n, 12).getTime();
  const dueDate = (store, id) => store.data().missed[id]?.due;

  test('a missed question is reviewed after 1, 3 and 7 days, then leaves', () => {
    const store = Store().create(memory());
    answer(store, 'gt-1a', false, { at: day(1) });
    same(dueDate(store, 'gt-1a'), '2026-12-02');
    same(store.due('2026-12-01'), []);
    same(store.due('2026-12-02'), ['gt-1a']);
    answer(store, 'gt-1a', true, { at: day(2) });
    same(dueDate(store, 'gt-1a'), '2026-12-05');
    answer(store, 'gt-1a', true, { at: day(5) });
    same(dueDate(store, 'gt-1a'), '2026-12-12');
    answer(store, 'gt-1a', true, { at: day(12) });
    same(ids(store.mistakes()), []);
  });
  test('a right answer before the review date changes nothing', () => {
    const store = Store().create(memory());
    answer(store, 'gt-1a', false, { at: day(1) });
    for (let i = 0; i < 4; i += 1) answer(store, 'gt-1a', true, { at: day(1) });
    same(store.data().missed['gt-1a'], { at: day(1), row: 0, due: '2026-12-02' });
  });
  test('a wrong answer at any step starts again at 1 day', () => {
    const store = Store().create(memory());
    answer(store, 'gt-1a', false, { at: day(1) });
    answer(store, 'gt-1a', true, { at: day(2) });
    answer(store, 'gt-1a', false, { at: day(5) });
    same(store.data().missed['gt-1a'], { at: day(5), row: 0, due: '2026-12-06' });
  });
  test('due mistakes are listed longest waiting first, across a new year', () => {
    const store = Store().create(memory());
    answer(store, 'gt-1b', false, { at: day(20) });
    answer(store, 'gt-1a', false, { at: day(10) });
    same(store.due('2026-12-31'), ['gt-1a', 'gt-1b']);
    same(E().addDays('2026-12-31', 7), '2027-01-07');
  });
  test('data from 2.0.0 keeps its mistakes, due today, and learns what was seen', () => {
    const old = {
      v: 2, welcomed: true, totals: { 'u1-graphs-tables': [1, 3] },
      missed: { 'gt-1a': { at: 500, row: 1 }, 'gt-1b': { at: 900, row: 0 } },
    };
    const history = [['gt-1a', 'practice', 0, 9, 400], ['gt-1c', 'practice', 1, 9, 450], ['gt-1a', 'streak', 1, 9, 600]];
    const storage = memory({ ...legacy, 'calc-streak.v2': JSON.stringify(old), 'calc-streak.log': JSON.stringify(history) });
    const store = Store().create(storage);
    const today = E().dateKey();
    same(store.data().seen, { 'gt-1a': 600, 'gt-1c': 450 });
    same(store.data().missed, { 'gt-1a': { at: 500, row: 1, due: today }, 'gt-1b': { at: 900, row: 0, due: today } });
    same(store.due(), ['gt-1a', 'gt-1b']);
    same(store.stats(), { answered: 3, right: 1 });
    same(store.readBest('all'), 14);
    same(JSON.parse(storage.dump()['calc-streak.v2']).missed['gt-1a'].due, today, 'saved');
  });
  test('an export from 2.0.0 is accepted and upgraded', () => {
    const old = { v: 2, totals: {}, missed: { 'gt-1a': { at: 500, row: 0 } } };
    const store = Store().create(memory());
    store.importData({ app: 'calc-streak', format: 1, data: { 'calc-streak.v2': JSON.stringify(old) } });
    same(store.due(), ['gt-1a']);
  });
  test('the history stops at 3000 answers and the totals keep counting', () => {
    const store = Store().create(memory());
    for (let i = 0; i < 3010; i += 1) answer(store, 'gt-1a', true, { at: i });
    same(store.log().length, 3000);
    same(store.log()[0][4], 10, 'oldest dropped');
    same(store.stats().answered, 3010);
  });
  test('two open tabs do not overwrite each other', () => {
    const storage = memory();
    const one = Store().create(storage);
    const two = Store().create(storage);
    one.data();
    two.data();
    answer(one, 'gt-1a', true);
    answer(two, 'gt-1b', true);
    same(one.stats().answered, 2);
  });
  test('settings have defaults and are remembered', () => {
    const storage = memory();
    const store = Store().create(storage);
    same(store.settings(), { theme: 'device', reduceMotion: false, sound: false, keyHints: true });
    store.setSetting('theme', 'dark');
    same(Store().create(storage).settings().theme, 'dark');
  });
  test('a sprint best is kept for each set of units', () => {
    const store = Store().create(memory());
    same(store.saveSprintBest([2, 1], { score: 9, seconds: 600, date: '2026-12-10' }), true);
    same(store.saveSprintBest([1, 2], { score: 8, seconds: 100, date: '2026-12-11' }), false);
    same(store.sprintBest([1, 2]).score, 9);
    same(store.sprintBest([1]), undefined);
  });
  test('export and import give the same stats and bests', () => {
    const first = Store().create(memory(legacy));
    answer(first, 'gt-1a', false);
    answer(first, 'gt-1b', true);
    first.saveDaily('2026-12-09', { ids: ['gt-1a'], marks: '1', done: true });
    first.saveSprintBest([1], { score: 12, seconds: 500, date: '2026-12-09' });
    const file = JSON.parse(JSON.stringify(first.exportData('2.0.0')));
    const storage = memory({ 'calc-streak.best.u4': '3', 'other-site.key': 'x' });
    const second = Store().create(storage);
    same(second.preview(file), first.summary());
    second.importData(file);
    same(second.summary(), first.summary());
    same(second.stats(), first.stats());
    same(second.readBest('all'), 14);
    same(second.readBest('u4'), 0, 'replaced, not merged');
    same(storage.dump()['other-site.key'], 'x');
  });
  test('a file that is not a Calc Streak export changes nothing', () => {
    const storage = memory(legacy);
    const store = Store().create(storage);
    store.data();
    const before = JSON.stringify(storage.dump());
    for (const bad of [null, {}, { app: 'calc-streak' }, { app: 'calc-streak', format: 1, data: { 'evil.key': '1' } },
      { app: 'calc-streak', format: 1, data: { 'calc-streak.v2': 'not json' } },
      { app: 'calc-streak', format: 1, data: { 'calc-streak.best.u1': 5 } }]) {
      let threw = false;
      try { store.importData(bad); } catch { threw = true; }
      ok(threw, `accepted ${JSON.stringify(bad)}`);
    }
    same(JSON.stringify(storage.dump()), before);
  });
  test('a damaged export is refused before anything is written', () => {
    const storage = memory(legacy);
    const store = Store().create(storage);
    store.data();
    const before = JSON.stringify(storage.dump());
    const good = JSON.parse(Store().create(memory()).exportData('2.0.0').data['calc-streak.v2']);
    const damaged = [
      { daily: { '2026-12-09': { ids: [], marks: 7, done: true } } },
      { daily: { '2026-12-09': null } },
      { missed: { 'gt-1a': 'x' } },
      { sprintBests: { 1: { score: 'many', seconds: 1 } } },
      { runs: { u1: 'abc' } },
      { activeSprint: { ids: 'gt-1a' } },
    ];
    for (const part of damaged) {
      const file = { app: 'calc-streak', format: 1, data: { 'calc-streak.v2': JSON.stringify({ ...good, ...part }) } };
      let threw = false;
      try { store.importData(file); } catch { threw = true; }
      ok(threw, `accepted ${JSON.stringify(part)}`);
    }
    same(JSON.stringify(storage.dump()), before);
  });
  test('erase removes every Calc Streak key, and old bests do not come back', () => {
    const storage = memory(legacy);
    const store = Store().create(storage);
    answer(store, 'gt-1a', false);
    store.erase();
    same(Object.keys(storage.dump()).filter((k) => k.startsWith('calc-streak.')), ['calc-streak.v2']);
    same(storage.dump()['other-site.key'], 'leave me');
    same(store.readBest('all'), 0);
    same(store.stats(), { answered: 0, right: 0 });
    same(store.data().welcomed, true, 'no welcome screen again');
  });

  test('the game still works when storage is blocked', () => {
    const blocked = {
      get length() { throw new Error('blocked'); },
      key() { throw new Error('blocked'); },
      getItem() { throw new Error('blocked'); },
      setItem() { throw new Error('blocked'); },
      removeItem() { throw new Error('blocked'); },
    };
    const store = Store().create(blocked);
    answer(store, 'gt-1a', true);
    store.saveBest('u1', 4);
    same(store.stats().answered, 1);
    same(store.readBest('u1'), 4);
  });

  window.testResults = results;
  document.getElementById('report').textContent =
    `${results.passed} passed, ${results.failed.length} failed\n${results.failed.join('\n')}`;
})();
