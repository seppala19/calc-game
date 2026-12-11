// Everything the game saves on the device.
//
//   calc-streak.best.<name>  best streak per unit set, a plain number (since v1)
//   calc-streak.selection    the units and subtopics last chosen for Streak (since v1)
//   calc-streak.v2           settings, totals per subtopic, mistakes, results
//   calc-streak.log          the last 3000 answers: [id, mode, right, seconds, time]
//
// The first two are read and written exactly as v1.3.1 did. Nothing is kept in
// memory between calls, so two open tabs do not overwrite each other.
(function () {
  const PREFIX = 'calc-streak.';
  const DATA = 'calc-streak.v2';
  const LOG = 'calc-streak.log';
  const SELECTION = 'calc-streak.selection';
  const BEST = 'calc-streak.best.';
  // Earlier storage names are kept, so saved bests keep their meaning: "Both" was
  // Units 1+2, and "all" was Units 1 to 3 before Unit 4 existed.
  const NAMES = { u12: 'both', u123: 'all', all: 'u1234' };
  const LOG_LIMIT = 3000;
  const DAYS_KEPT = 400;
  const SETTINGS = { theme: 'device', reduceMotion: false, sound: false, keyHints: true };

  const bestKey = (bucket) => BEST + (NAMES[bucket] || bucket);
  const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
  const parse = (text) => {
    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  };

  const blank = () => ({
    v: 2,
    settings: { ...SETTINGS },
    welcomed: false,
    migrated: null,
    last: null, // what Quick play repeats
    practice: { unit: 'all', unticked: [] },
    sprintUnits: [1, 2, 3, 4],
    totals: {}, // subtopic id: [right, answered]
    missed: {}, // question id: { at, row, due }, see "Spaced review" in engine.js
    seen: {}, // question id: time of the last answer
    runs: {}, // bucket: level at each right answer of the best run
    sprintBests: {}, // "1.2": { score, seconds, date }
    daily: {}, // date: { ids, picks, marks, done }
    activeSprint: null,
  });

  // The saved object laid over the defaults, so a missing part never breaks a screen.
  function complete(saved) {
    const data = blank();
    for (const [name, value] of Object.entries(saved)) {
      if (name in data && isObject(data[name]) && !isObject(value)) continue;
      data[name] = value;
    }
    data.settings = { ...SETTINGS, ...data.settings };
    if (!['device', 'light', 'dark'].includes(data.settings.theme)) data.settings.theme = 'device';
    if (!Array.isArray(data.sprintUnits)) data.sprintUnits = [1, 2, 3, 4];
    return data;
  }

  function create(storage) {
    // Holds what could not be written, so a blocked or full storage still plays.
    const unsaved = new Map();

    function read(key) {
      if (unsaved.has(key)) return unsaved.get(key);
      try {
        return storage.getItem(key);
      } catch {
        return null;
      }
    }
    function write(key, value) {
      try {
        storage.setItem(key, value);
        unsaved.delete(key);
      } catch {
        unsaved.set(key, value);
      }
    }
    function remove(key) {
      unsaved.delete(key);
      try {
        storage.removeItem(key);
      } catch {
        // Blocked, so there is nothing saved to remove.
      }
    }
    function keys() {
      const found = new Set(unsaved.keys());
      try {
        for (let i = 0; i < storage.length; i++) found.add(storage.key(i));
      } catch {
        // Blocked: only what is in memory.
      }
      return [...found].filter((key) => key && key.startsWith(PREFIX)).sort();
    }

    // ---------- Best streaks and selection (the v1.3.1 keys) ----------

    const readBest = (bucket) => Number(read(bestKey(bucket))) || 0;
    const bests = () => Object.fromEntries(Object.keys(window.Engine.BUCKETS).map((b) => [b, readBest(b)]));

    function saveBest(bucket, streak) {
      if (streak <= readBest(bucket)) return false;
      write(bestKey(bucket), String(streak));
      return true;
    }

    function loadSelection(subtopics) {
      const saved = parse(read(SELECTION));
      if (!saved || !(saved.unit in window.Engine.BUCKETS) || !Array.isArray(saved.unticked)) {
        return { unit: 'all', unticked: [] };
      }
      const known = new Set(subtopics.map((s) => s.id));
      return { unit: saved.unit, unticked: saved.unticked.filter((id) => known.has(id)) };
    }
    const saveSelection = (unit, unticked) => write(SELECTION, JSON.stringify({ unit, unticked: [...unticked] }));

    // ---------- The new data ----------

    // Reads the saved data. The first time, it is created next to the old keys,
    // which are only read: nothing from v1.3.1 is changed or removed.
    function data() {
      const text = read(DATA);
      const saved = text === null ? null : parse(text);
      if (isObject(saved) && saved.v === 2) {
        const current = complete(saved);
        // Data from before 2.1 has no "seen" list and no review dates. The
        // history fills in the first, and every mistake is due today.
        if (!isObject(saved.seen)) {
          current.seen = seenInHistory();
          const today = window.Engine.dateKey();
          for (const mistake of Object.values(current.missed)) {
            if (isObject(mistake)) mistake.due ??= today;
          }
          write(DATA, JSON.stringify(current));
        }
        return current;
      }
      const fresh = blank();
      if (text !== null) write(`${DATA}.broken`, text);
      if (keys().some((key) => key.startsWith(BEST) || key === SELECTION)) {
        fresh.migrated = { at: Date.now(), bests: bests() };
      }
      write(DATA, JSON.stringify(fresh));
      return fresh;
    }
    function update(change) {
      const current = data();
      const result = change(current);
      write(DATA, JSON.stringify(current));
      return result;
    }

    const log = () => {
      const saved = parse(read(LOG));
      return Array.isArray(saved) ? saved : [];
    };

    function seenInHistory() {
      const seen = {};
      for (const entry of log()) {
        if (Array.isArray(entry) && Number.isFinite(entry[4])) seen[entry[0]] = Math.max(seen[entry[0]] || 0, entry[4]);
      }
      return seen;
    }

    function record({ id, subtopic, mode, right, seconds, at = Date.now() }) {
      update((d) => {
        const [good, seen] = d.totals[subtopic] || [0, 0];
        d.totals[subtopic] = [good + (right ? 1 : 0), seen + 1];
        d.seen[id] = at;
        const mistake = window.Engine.review(d.missed[id], right, at);
        if (mistake) d.missed[id] = mistake;
        else delete d.missed[id];
      });
      const entries = log();
      entries.push([id, mode, right ? 1 : 0, Math.round(seconds), at]);
      write(LOG, JSON.stringify(entries.slice(-LOG_LIMIT)));
    }

    const stats = () => Object.values(data().totals).reduce(
      (sum, [right, seen]) => ({ answered: sum.answered + seen, right: sum.right + right }),
      { answered: 0, right: 0 },
    );
    const mistakes = () => Object.entries(data().missed)
      .map(([id, mistake]) => ({ id, ...mistake }))
      .sort((a, b) => b.at - a.at);
    // The ids of the mistakes whose review date has come, the longest waiting first.
    const due = (today = window.Engine.dateKey()) => mistakes()
      .filter((mistake) => window.Engine.isDue(mistake, today))
      .sort((a, b) => (a.due || '').localeCompare(b.due || '') || a.at - b.at)
      .map((mistake) => mistake.id);

    const settings = () => data().settings;
    const setSetting = (name, value) => update((d) => { d.settings[name] = value; });

    // The shape of the best run, for the curve on the home screen.
    const saveBestRun = (bucket, levels) => update((d) => { d.runs[bucket] = [...levels]; });
    function bestRun(bucket) {
      const best = readBest(bucket);
      const saved = data().runs[bucket];
      return Array.isArray(saved) && saved.length === best ? saved : window.Engine.defaultLevels(best);
    }

    const sprintName = (units) => [...units].sort().join('.');
    const sprintBest = (units) => data().sprintBests[sprintName(units)];
    const saveSprintBest = (units, result) => update((d) => {
      const name = sprintName(units);
      if (!window.Engine.betterSprint(result, d.sprintBests[name])) return false;
      d.sprintBests[name] = result;
      return true;
    });

    const daily = (key) => data().daily[key];
    const saveDaily = (key, entry) => update((d) => {
      d.daily[key] = entry;
      for (const old of Object.keys(d.daily).sort().slice(0, -DAYS_KEPT)) delete d.daily[old];
    });
    const dailyDone = () => Object.entries(data().daily).filter(([, entry]) => entry.done).map(([key]) => key).sort();

    // ---------- Export, import, erase ----------

    function summary() {
      const d = data();
      return {
        bests: bests(),
        ...stats(),
        mistakes: Object.keys(d.missed).length,
        dailyDays: dailyDone().length,
        sprintBests: Object.keys(d.sprintBests).length,
      };
    }

    function exportData(version) {
      data();
      const saved = {};
      for (const key of keys()) if (!key.endsWith('.broken')) saved[key] = read(key);
      return { app: 'calc-streak', format: 1, version, exported: new Date().toISOString(), data: saved };
    }

    // Whether saved data from a file has the shapes the screens rely on.
    function sound(d) {
      if (!isObject(d) || d.v !== 2) return false;
      const entries = (part, test) => part === undefined || (isObject(part) && Object.values(part).every(test));
      const number = Number.isFinite;
      const list = Array.isArray;
      const sprint = d.activeSprint;
      return isObject(d.totals) && isObject(d.missed)
        && entries(d.totals, (t) => list(t) && t.length === 2 && t.every(number))
        && entries(d.missed, (m) => isObject(m) && number(m.at) && number(m.row)
          && (m.due === undefined || /^\d{4}-\d{2}-\d{2}$/.test(m.due)))
        && entries(d.seen, number)
        && entries(d.daily, (e) => isObject(e) && list(e.ids) && typeof e.marks === 'string')
        && entries(d.sprintBests, (b) => isObject(b) && number(b.score) && number(b.seconds))
        && entries(d.runs, list)
        && (sprint === undefined || sprint === null || (isObject(sprint) && number(sprint.startedAt)
          && ['units', 'ids', 'orders', 'picks', 'flags', 'seconds'].every((name) => list(sprint[name]))));
    }

    // Checks a whole file before anything is written. Throws if any part is wrong.
    function checked(file) {
      const wrong = () => { throw new Error('This is not a Calc Streak export file.'); };
      if (!isObject(file) || file.app !== 'calc-streak' || file.format !== 1 || !isObject(file.data)) wrong();
      for (const [key, value] of Object.entries(file.data)) {
        if (typeof value !== 'string') wrong();
        if (key.startsWith(BEST)) { if (!/^\d{1,4}$/.test(value)) wrong(); }
        else if (key === DATA) {
          if (!sound(parse(value))) wrong();
        } else if (key === LOG) { if (!Array.isArray(parse(value))) wrong(); }
        else if (key === SELECTION) { if (!isObject(parse(value))) wrong(); }
        else wrong();
      }
      return file.data;
    }

    // What the file holds, in the same shape as summary(), without writing anything.
    function preview(file) {
      const map = new Map(Object.entries(checked(file)));
      return create({
        get length() { return map.size; },
        key: (i) => [...map.keys()][i],
        getItem: (key) => (map.has(key) ? map.get(key) : null),
        setItem: (key, value) => map.set(key, value),
        removeItem: (key) => map.delete(key),
      }).summary();
    }

    function importData(file) {
      const saved = checked(file);
      for (const key of keys()) remove(key);
      for (const [key, value] of Object.entries(saved)) write(key, value);
      update((d) => { d.welcomed = true; });
    }

    // Removes every Calc Streak key and nothing else on this site.
    function erase() {
      for (const key of keys()) remove(key);
      write(DATA, JSON.stringify({ ...blank(), welcomed: true }));
    }

    return {
      readBest, bests, saveBest, loadSelection, saveSelection,
      data, update, log, record, stats, mistakes, due, settings, setSetting,
      saveBestRun, bestRun, sprintBest, saveSprintBest, daily, saveDaily, dailyDone,
      summary, exportData, preview, importData, erase,
    };
  }

  let device = null;
  try {
    device = window.localStorage;
  } catch {
    // Blocked. Every call below then falls back to memory.
  }
  window.Store = { create, main: create(device), KEY: DATA };
})();
