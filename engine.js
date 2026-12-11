// The rules of every mode. No page and no storage in here, so tests/ can check them.
(function () {
  const MAX_LEVEL = 5;
  const UNITS = [1, 2, 3, 4];
  // The unit sets that keep a best streak. Other mixes keep none.
  const BUCKETS = {
    u1: 'Unit 1', u2: 'Unit 2', u3: 'Unit 3', u4: 'Unit 4',
    u123: 'Units 1–3', all: 'All units',
    u12: 'Units 1+2', u13: 'Units 1+3', u23: 'Units 2+3',
  };
  // The sets with their own button. The pairs are reached by unticking subtopics.
  const BUTTONS = ['u1', 'u2', 'u3', 'u4', 'u123', 'all'];
  const SPRINT_SIZE = 15;
  const SPRINT_SECONDS = 30 * 60;
  const WEAK_SIZE = 15;
  const WEAK_READY = 20; // answers needed before Weak spots appears
  const WEAK_MIN = 5; // answers needed before a subtopic's accuracy counts

  // ---------- Selection ----------

  // 'u1' shows Unit 1, 'u12' shows Units 1 and 2, 'all' shows every unit.
  const shownUnits = (choice) => (choice === 'all' ? UNITS : [...choice.slice(1)].map(Number));

  function selected(subtopics, questions, choice, unticked) {
    const units = shownUnits(choice);
    return subtopics.filter(
      (s) => units.includes(s.unit) && !unticked.has(s.id) && questions.some((q) => q.subtopic === s.id),
    );
  }

  // The best-streak bucket comes from the units of the ticked subtopics.
  // "full" means every subtopic of those units is ticked and the set keeps a best.
  function classify(all, chosen) {
    const units = new Set(chosen.map((s) => s.unit));
    const bucket = units.size === UNITS.length ? 'all' : `u${[...units].sort().join('')}`;
    const picked = new Set(chosen.map((s) => s.id));
    const full = bucket in BUCKETS && all.filter((s) => units.has(s.unit)).every((s) => picked.has(s.id));
    return { bucket, full };
  }

  function questionsIn(questions, chosen) {
    const ids = new Set(chosen.map((s) => s.id));
    return questions.filter((q) => ids.has(q.subtopic));
  }

  function shuffle(items, random = Math.random) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // ---------- Unseen first ----------
  // "seen" holds the time each question was last answered. Wherever a mode may
  // pick among questions that fit its rules, one never answered comes first,
  // then the one answered longest ago.

  const lastSeen = (seen, question) => seen[question.id] || 0;

  const freshFirst = (questions, seen = {}, random = Math.random) =>
    shuffle(questions, random).sort((a, b) => lastSeen(seen, a) - lastSeen(seen, b));

  // ---------- Streak ----------

  // Removes and returns an unused question at the target level, or at the nearest
  // level that has one. When two levels are equally near, the harder one wins.
  function takeQuestion(pool, target, random = Math.random, seen = {}) {
    for (let gap = 0; gap < MAX_LEVEL; gap++) {
      for (const level of [target + gap, target - gap]) {
        const matches = pool.filter((q) => q.level === level);
        if (matches.length) {
          const oldest = Math.min(...matches.map((q) => lastSeen(seen, q)));
          const fresh = matches.filter((q) => lastSeen(seen, q) === oldest);
          const question = fresh[Math.floor(random() * fresh.length)];
          pool.splice(pool.indexOf(question), 1);
          return question;
        }
      }
    }
    return null;
  }

  function createStreak(all, questions, chosen, seen = {}) {
    const pool = questionsIn(questions, chosen);
    return { ...classify(all, chosen), pool, seen, total: pool.length, streak: 0, level: 1, levels: [], question: null };
  }

  function nextStreakQuestion(run) {
    run.question = takeQuestion(run.pool, Math.min(run.streak + 1, MAX_LEVEL), Math.random, run.seen);
    // When a level runs out, a nearby easier question is used. The level shown
    // is the highest reached, so it never goes down.
    run.level = Math.max(run.level, run.question.level);
    return run.question;
  }

  // levels holds the level shown at each right answer; it is the shape of the curve.
  function answerStreak(run, right) {
    if (right) {
      run.streak += 1;
      run.levels.push(run.level);
    }
    const finished = !right || run.pool.length === 0;
    return { finished, won: right && finished };
  }

  // For a best set before 2.0, when levels were not stored.
  const defaultLevels = (count) => Array.from({ length: count }, (_, i) => Math.min(i + 1, MAX_LEVEL));

  // ---------- Dates ----------

  const two = (n) => String(n).padStart(2, '0');
  // The player's own calendar day (toISOString would give the UTC day).
  const dateKey = (date = new Date()) => `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
  const dayNumber = (key) => {
    const [year, month, day] = key.split('-').map(Number);
    return Date.UTC(year, month - 1, day) / 86400000;
  };

  function daysInRow(doneKeys, today) {
    const done = new Set(doneKeys.map(dayNumber));
    let day = dayNumber(today);
    if (!done.has(day)) day -= 1; // today is still open, so yesterday's row stands
    let count = 0;
    while (done.has(day - count)) count += 1;
    return count;
  }

  // ---------- Spaced review ----------
  // A missed question comes back after 1 day. Answered right when it is due, it
  // comes back after 3 days, then after 7, and then it leaves the list. A wrong
  // answer at any step starts again at 1 day. "row" counts the steps passed.

  const REVIEW_DAYS = [1, 3, 7];

  const addDays = (key, days) => {
    const [year, month, day] = key.split('-').map(Number);
    return dateKey(new Date(year, month - 1, day + days));
  };

  // A mistake with no date is due: it was saved by a version without reviews.
  const isDue = (mistake, today) => !mistake.due || mistake.due <= today;

  // What an answer leaves of a mistake. null: the question is not (or no longer)
  // on the list. A right answer before the review date changes nothing.
  function review(mistake, right, at) {
    const today = dateKey(new Date(at));
    if (!right) return { at, row: 0, due: addDays(today, REVIEW_DAYS[0]) };
    if (!mistake) return null;
    if (!isDue(mistake, today)) return mistake;
    const row = mistake.row + 1;
    return row < REVIEW_DAYS.length ? { ...mistake, row, due: addDays(today, REVIEW_DAYS[row]) } : null;
  }

  // ---------- Daily set ----------

  // A number from a string: FNV-1a with a final mix, so close strings land far apart.
  function hash(text) {
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
    return (h ^ (h >>> 16)) >>> 0;
  }
  const byHash = (items, text) => [...items].sort((a, b) => hash(text(a)) - hash(text(b)));

  // 10 questions, two at each level, at least two from every unit. The units and
  // levels of the ten places come from the date alone. Each place then takes the
  // question with the lowest hash of date and id among its unit and level, so a
  // question added later changes a day's set only if it wins one of those places.
  function dailySet(subtopics, questions, key) {
    const unitOf = new Map(subtopics.map((s) => [s.id, s.unit]));
    const extra = byHash(UNITS, (unit) => `${key}|extra|${unit}`).slice(0, 2);
    const places = byHash([...UNITS, ...UNITS, ...extra].map((unit, i) => ({ unit, i })), (p) => `${key}|place|${p.i}`);
    const levels = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5];

    const chosen = new Set();
    const set = places.map(({ unit }, i) => {
      const open = questions.filter((q) => unitOf.get(q.subtopic) === unit && !chosen.has(q.id));
      const nearest = Math.min(...open.map((q) => Math.abs(q.level - levels[i])));
      const fits = open.filter((q) => Math.abs(q.level - levels[i]) === nearest);
      let best = fits[0];
      for (const question of fits) {
        const a = hash(`${key}|${question.id}`);
        const b = hash(`${key}|${best.id}`);
        if (a < b || (a === b && question.id < best.id)) best = question;
      }
      chosen.add(best.id);
      return best;
    });
    return set.sort((a, b) => a.level - b.level || hash(`${key}|${a.id}`) - hash(`${key}|${b.id}`));
  }

  // The order of [correct, ...wrong] on screen, the same for everyone that day.
  const choiceOrder = (key, id) => byHash([0, 1, 2, 3], (i) => `${key}|${id}|${i}`);

  const shareText = (key, marks) => {
    const right = [...marks].filter((m) => m === '1').length;
    const row = [...marks].map((m) => (m === '1' ? '✓' : '✗')).join('');
    return `Calc Streak daily set, ${key}\n${right} of ${marks.length}\n${row}`;
  };

  // ---------- Exam sprint ----------

  // 15 questions, three at each level, spread evenly over the chosen units.
  function sprintSet(subtopics, questions, units, random = Math.random, seen = {}) {
    const unitOf = new Map(subtopics.map((s) => [s.id, s.unit]));
    const order = shuffle(units, random);
    const places = shuffle(Array.from({ length: SPRINT_SIZE }, (_, i) => order[i % order.length]), random);
    const chosen = new Set();
    return places.map((unit, i) => {
      const pool = questions.filter((q) => unitOf.get(q.subtopic) === unit && !chosen.has(q.id));
      const question = takeQuestion(pool, Math.floor(i / 3) + 1, random, seen);
      chosen.add(question.id);
      return question;
    });
  }

  const betterSprint = (result, best) =>
    !best || result.score > best.score || (result.score === best.score && result.seconds < best.seconds);

  // ---------- Weak spots ----------

  const answeredIn = (totals) => Object.values(totals).reduce((sum, [, seen]) => sum + seen, 0);
  const weakReady = (totals) => answeredIn(totals) >= WEAK_READY;

  // Past mistakes first, newest first, then questions from the three subtopics
  // with the lowest share of right answers.
  function weakSet(questions, totals, missed, random = Math.random, seen = {}) {
    const byId = new Map(questions.map((q) => [q.id, q]));
    const set = Object.entries(missed)
      .filter(([id]) => byId.has(id))
      .sort(([, a], [, b]) => b.at - a.at)
      .slice(0, WEAK_SIZE)
      .map(([id]) => byId.get(id));
    const chosen = new Set(set.map((q) => q.id));

    const share = ([, [right, seen]]) => right / seen;
    const ranked = (minimum) => Object.entries(totals)
      .filter(([, [, seen]]) => seen >= minimum)
      .sort((a, b) => share(a) - share(b))
      .map(([id]) => id);
    let order = ranked(WEAK_MIN);
    if (!order.length) order = ranked(1);

    // Three subtopics at a time, taking one question from each in turn.
    for (let start = 0; set.length < WEAK_SIZE && start < order.length; start += 3) {
      const piles = order.slice(start, start + 3)
        // Reversed, so that popping takes the freshest first.
        .map((id) => freshFirst(questions.filter((q) => q.subtopic === id && !chosen.has(q.id)), seen, random).reverse());
      while (set.length < WEAK_SIZE && piles.some((pile) => pile.length)) {
        for (const pile of piles) {
          if (set.length < WEAK_SIZE && pile.length) {
            const question = pile.pop();
            chosen.add(question.id);
            set.push(question);
          }
        }
      }
    }
    return set;
  }

  window.Engine = {
    MAX_LEVEL, UNITS, BUCKETS, BUTTONS, SPRINT_SIZE, SPRINT_SECONDS, WEAK_SIZE, WEAK_READY,
    shownUnits, selected, classify, questionsIn, shuffle, freshFirst,
    takeQuestion, createStreak, nextStreakQuestion, answerStreak, defaultLevels,
    dateKey, dayNumber, daysInRow, addDays, isDue, review, hash,
    dailySet, choiceOrder, shareText,
    sprintSet, betterSprint,
    answeredIn, weakReady, weakSet,
  };
})();
