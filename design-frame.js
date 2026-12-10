// Shared harness for the three design mockups (design-a/b/c.html). Not part of the game.
// It holds the sample content, lays out each screen at phone and laptop width in
// light and dark, and draws the run curve. Each design brings its own markup and CSS.
//
// Address options: ?screen=home|graph|math|miss|stats  &w=phone|laptop  &t=light|dark
// With &bare=1 one screen fills the window, as it would on a real device.
(function () {
  const { math, figure } = window.CalcRender;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const params = new URLSearchParams(location.search);

  const SCREENS = {
    home: 'Home',
    graph: 'Question with a graph',
    math: 'Math-heavy question',
    miss: 'After a miss',
    stats: 'Stats',
  };

  const MODES = [
    ['streak', 'Streak', 'Questions get harder as you go. One miss ends the run.'],
    ['practice', 'Practice', 'Choose topics. Read the explanation after every answer.'],
    ['sprint', 'Exam sprint', '15 questions in 30 minutes. Answers come at the end.'],
    ['daily', 'Daily set', '10 questions, the same for everyone today. One try.'],
    ['weak', 'Weak spots', 'Questions from the subtopics you miss most.'],
  ];

  const BESTS = [
    ['Unit 1', 9], ['Unit 2', 11], ['Unit 3', 8], ['Unit 4', 6], ['Units 1–3', 12], ['All units', 14],
  ];

  const DAYS = [
    ['Fri 4', 7], ['Sat 5', 8], ['Sun 6', 6], ['Mon 7', 9], ['Tue 8', 8], ['Wed 9', 9], ['Thu 10', null],
  ];

  // Sample accuracy per subtopic, in the order of SUBTOPICS: [right, answered].
  const ACCURACY = [
    [21, 24], [17, 22], [9, 16], [14, 18], [11, 13], [4, 9],
    [15, 17], [18, 21], [12, 19], [25, 26], [19, 22], [10, 18], [6, 14], [8, 11],
    [22, 31], [9, 20], [7, 17], [5, 12], [13, 19], [8, 10], [3, 11],
    [0, 0], [11, 15], [4, 7], [2, 9], [6, 8], [0, 0],
  ];

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const question = (id) => window.QUESTIONS.find((q) => q.id === id);

  // ---------- Content ----------

  const FILL = {
    modes(node) {
      for (const [id, name, description] of MODES) {
        const button = node.appendChild(el('button', `mode mode-${id}`));
        button.type = 'button';
        button.appendChild(el('span', 'mode-name', name));
        button.appendChild(el('span', 'mode-desc', description));
        if (id === 'daily') button.appendChild(el('span', 'mode-state', 'Not done today'));
      }
    },
    topic(node) {
      const q = question(node.dataset.q);
      node.textContent = window.SUBTOPICS.find((s) => s.id === q.subtopic).name;
    },
    figure(node) {
      node.appendChild(figure(question(node.dataset.q).figure));
    },
    stem(node) {
      node.textContent = question(node.dataset.q).stem;
    },
    why(node) {
      node.textContent = question(node.dataset.q).explanation;
    },
    // data-order lists indexes into [correct, ...wrong]; data-picked marks a wrong answer.
    choices(node) {
      const q = question(node.dataset.q);
      const all = [q.correct, ...q.wrong];
      const picked = node.dataset.picked === undefined ? -1 : Number(node.dataset.picked);
      node.dataset.order.split(',').map(Number).forEach((index, place) => {
        const button = node.appendChild(el('button', 'choice'));
        button.type = 'button';
        button.appendChild(el('span', 'letter', 'ABCD'[place]));
        button.appendChild(el('span', 'answer', all[index]));
        if (picked < 0) return;
        button.disabled = true;
        if (index === 0) {
          button.classList.add('correct');
          button.appendChild(el('span', 'verdict', 'Correct answer'));
        } else if (place === picked) {
          button.classList.add('wrong');
          button.appendChild(el('span', 'verdict', 'Your answer'));
        }
      });
    },
    bests(node) {
      for (const [name, value] of BESTS) {
        const row = node.appendChild(el('div', 'best'));
        row.appendChild(el('dt', '', name));
        row.appendChild(el('dd', '', value));
      }
    },
    days(node) {
      for (const [day, score] of DAYS) {
        const item = node.appendChild(el('li', score === null ? 'day open' : 'day'));
        item.style.setProperty('--p', score === null ? 0 : score / 10);
        item.appendChild(el('span', 'day-score', score === null ? 'to do' : `${score}/10`));
        item.appendChild(el('span', 'day-name', day));
      }
    },
    accuracy(node) {
      [1, 2, 3, 4].forEach((unit) => {
        const group = node.appendChild(el('section', 'acc-unit'));
        group.appendChild(el('h3', '', `Unit ${unit}`));
        const axis = group.appendChild(el('div', 'acc-axis'));
        for (const tick of ['0%', '50%', '100%']) axis.appendChild(el('span', '', tick));
        window.SUBTOPICS.forEach((subtopic, i) => {
          if (subtopic.unit !== unit) return;
          const [right, seen] = ACCURACY[i];
          const row = group.appendChild(el('div', seen ? 'acc-row' : 'acc-row empty'));
          row.appendChild(el('span', 'acc-name', subtopic.name));
          const meter = row.appendChild(el('span', 'meter'));
          meter.setAttribute('aria-hidden', 'true');
          meter.appendChild(el('i'));
          const percent = seen ? Math.round((right / seen) * 100) : 0;
          row.style.setProperty('--p', percent / 100);
          row.appendChild(el('span', 'acc-value', seen ? `${right} of ${seen}, ${percent}%` : 'Not tried yet'));
        });
      });
    },
  };

  // ---------- The run curve ----------

  // The slope added by one correct answer at levels 1 to 5.
  const SLOPES = [0.25, 0.5, 0.85, 1.25, 1.7];
  const slopeOf = (answer) => SLOPES[Math.min(answer, SLOPES.length - 1)];

  const svg = (tag, attributes, parent) => {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    if (parent) parent.appendChild(node);
    return node;
  };

  function drawRun(root) {
    const style = window.DESIGN.run;
    const width = root.clientWidth;
    const height = root.clientHeight;
    // Redraw only when the box changes size, and plot with motion only the first time.
    const size = `${width}x${height}`;
    if (!width || !height || root.dataset.size === size) return;
    root.classList.toggle('plot', !root.dataset.size);
    root.dataset.size = size;
    const n = Number(root.dataset.run);
    const missed = 'miss' in root.dataset;
    root.textContent = '';
    root.setAttribute('viewBox', `0 0 ${width} ${height}`);

    const values = [0];
    for (let i = 0; i < n; i++) values.push(values[i] + slopeOf(i));
    // The jump style carries the curve one step further, to the answer that was not given.
    const jump = missed && style.miss === 'jump';
    if (jump) values.push(values[n] + slopeOf(n));
    const last = values.length - 1;

    const pad = style.pad;
    const xMax = Math.max(last + 1, style.minX || 12);
    const yMax = Math.max(values[last] * 1.08, style.minY || 9);
    const X = (i) => pad.l + (i * (width - pad.l - pad.r)) / xMax;
    const Y = (v) => height - pad.b - (v * (height - pad.t - pad.b)) / yMax;

    if (style.axes) {
      for (let i = 1; i <= xMax; i++) {
        const major = i % 5 === 0;
        svg('line', { class: 'tick', x1: X(i), x2: X(i), y1: Y(0), y2: Y(0) + (major ? 7 : 4) }, root);
        // No number where the axis name sits.
        if (major && X(i) < X(xMax) - 76) svg('text', { class: 'tick-label', x: X(i), y: Y(0) + 20, 'text-anchor': 'middle' }, root).textContent = i;
      }
      svg('line', { class: 'axis', x1: X(0), x2: X(xMax), y1: Y(0), y2: Y(0) }, root);
      svg('line', { class: 'axis', x1: X(0), x2: X(0), y1: Y(0), y2: pad.t }, root);
      svg('text', { class: 'tick-label', x: X(xMax), y: Y(0) + 20, 'text-anchor': 'end' }, root).textContent = 'question';
    } else {
      svg('line', { class: 'axis', x1: X(0), x2: width - pad.r, y1: Y(0), y2: Y(0) }, root);
    }

    // A smooth curve through the points: the slope at each point is the mean of its two neighbours.
    const slope = (i) => {
      const before = i > 0 ? values[i] - values[i - 1] : values[1] - values[0];
      const after = i < last ? values[i + 1] - values[i] : before;
      return (before + after) / 2;
    };
    let d = `M${X(0)} ${Y(0)}`;
    for (let i = 0; i < last; i++) {
      d += ` C${X(i + 1 / 3)} ${Y(values[i] + slope(i) / 3)} ${X(i + 2 / 3)} ${Y(values[i + 1] - slope(i + 1) / 3)} ${X(i + 1)} ${Y(values[i + 1])}`;
    }
    if (last > 0) svg('path', { class: 'curve', d, pathLength: 1 }, root);

    for (let i = 1; i <= n; i++) {
      if (i === n && !missed) continue;
      svg('circle', { class: 'point', cx: X(i), cy: Y(values[i]), r: style.point || 2.5 }, root);
    }

    const endX = X(last);
    const endY = Y(values[last]);
    if (!missed) {
      svg('circle', { class: 'head', cx: endX, cy: endY, r: 5 }, root);
      return;
    }
    if (jump) {
      svg('line', { class: 'drop', x1: endX, x2: endX, y1: endY, y2: Y(0) }, root);
      svg('circle', { class: 'filled', cx: endX, cy: Y(0), r: 5.5 }, root);
    }
    svg('circle', { class: 'hole', cx: endX, cy: endY, r: 6.5 }, root);
    svg('text', { class: 'note', x: endX - 12, y: endY + 4, 'text-anchor': 'end' }, root).textContent = style.missNote || 'missed';
  }

  const drawRuns = () => document.querySelectorAll('svg.run').forEach(drawRun);

  // ---------- Design system notes ----------

  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const luminance = (hex) => {
    const [r, g, b] = rgb(hex).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };

  function fillSystem() {
    const probes = {};
    for (const theme of ['light', 'dark']) probes[theme] = document.body.appendChild(el('div', theme));
    const value = (theme, name) => getComputedStyle(probes[theme]).getPropertyValue(name).trim().toUpperCase();

    const swatches = document.querySelector('[data-palette]');
    for (const [name, variable, role] of window.DESIGN.palette) {
      const row = swatches.appendChild(el('tr'));
      row.appendChild(el('th', '', name));
      for (const theme of ['light', 'dark']) {
        const cell = row.appendChild(el('td'));
        const chip = cell.appendChild(el('i', 'chip'));
        chip.style.background = value(theme, variable);
        cell.appendChild(document.createTextNode(value(theme, variable)));
      }
      row.appendChild(el('td', 'role', role));
    }

    const table = document.querySelector('[data-contrast]');
    window.contrastFailures = [];
    for (const [name, fg, bg, minimum] of window.DESIGN.pairs) {
      const row = table.appendChild(el('tr'));
      row.appendChild(el('th', '', name));
      for (const theme of ['light', 'dark']) {
        const ratio = contrast(value(theme, fg), value(theme, bg));
        const passes = ratio >= minimum;
        if (!passes) window.contrastFailures.push(`${theme} ${name} ${ratio.toFixed(2)} < ${minimum}`);
        row.appendChild(el('td', passes ? '' : 'fail', `${ratio.toFixed(1)} : 1 ${passes ? 'passes' : 'FAILS'}`));
      }
      row.appendChild(el('td', 'role', `needs ${minimum} : 1`));
    }
    Object.values(probes).forEach((probe) => probe.remove());
  }

  // ---------- Frames ----------

  function build(screen, theme) {
    const frame = el('div', `frame ${theme}`);
    const template = document.querySelector(`template[data-screen="${screen}"]`);
    frame.appendChild(template.content.cloneNode(true));
    for (const node of frame.querySelectorAll('[data-fill]')) FILL[node.dataset.fill](node);
    return frame;
  }

  function board() {
    const app = document.getElementById('app');
    app.textContent = '';
    const pick = (name) => (params.get(name) ? [params.get(name)] : null);
    const screens = pick('screen') || Object.keys(SCREENS);
    const widths = pick('w') || ['phone', 'laptop'];
    const themes = pick('t') || ['light', 'dark'];

    if (params.get('bare')) {
      document.body.classList.add('bare');
      const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      app.appendChild(build(screens[0], params.get('t') || (dark ? 'dark' : 'light')));
      return;
    }

    for (const screen of screens) {
      const section = app.appendChild(el('section', 'board-row'));
      section.appendChild(el('h2', '', SCREENS[screen]));
      const strip = section.appendChild(el('div', 'strip'));
      for (const width of widths) {
        for (const theme of themes) {
          const box = strip.appendChild(el('figure', `shot ${width}`));
          const caption = box.appendChild(el('figcaption', '', `${width === 'phone' ? 'Phone, 390 px' : 'Laptop, 1280 px at half size'}, ${theme}. `));
          const link = caption.appendChild(el('a', '', 'Open full size'));
          link.href = `?screen=${screen}&t=${theme}&bare=1`;
          box.appendChild(build(screen, theme));
        }
      }
    }
  }

  function toolbar() {
    const bar = document.getElementById('toolbar');
    if (!bar) return;
    const choose = (name, label, options) => {
      const wrap = bar.appendChild(el('label', '', `${label} `));
      const select = wrap.appendChild(el('select'));
      for (const [value, text] of [['', 'All'], ...options]) {
        const option = select.appendChild(el('option', '', text));
        option.value = value;
      }
      select.value = params.get(name) || '';
      select.addEventListener('change', () => {
        select.value ? params.set(name, select.value) : params.delete(name);
        history.replaceState(null, '', `?${params}`);
        render();
      });
    };
    choose('screen', 'Screen', Object.entries(SCREENS));
    choose('w', 'Width', [['phone', 'Phone'], ['laptop', 'Laptop']]);
    choose('t', 'Theme', [['light', 'Light'], ['dark', 'Dark']]);
    for (const letter of ['a', 'b', 'c']) {
      const link = bar.appendChild(el('a', '', `Direction ${letter.toUpperCase()}`));
      link.href = `design-${letter}.html`;
    }
  }

  // Keeps the "?" or "," that follows a formula on the same line as the formula.
  function keepPunctuation(root) {
    for (const katex of root.querySelectorAll('.katex')) {
      // auto-render wraps each formula in a span of its own.
      const formula = katex.parentElement.childNodes.length === 1 ? katex.parentElement : katex;
      const next = formula.nextSibling;
      const mark = next && next.nodeType === Node.TEXT_NODE && /^[.,?!:;]+/.exec(next.textContent);
      if (!mark) continue;
      const together = el('span');
      together.style.whiteSpace = 'nowrap';
      formula.replaceWith(together);
      together.append(formula, mark[0]);
      next.textContent = next.textContent.slice(mark[0].length);
    }
  }

  function render() {
    board();
    document.querySelectorAll('.frame').forEach((frame) => {
      math(frame);
      keepPunctuation(frame);
    });
    drawRuns();
  }

  if (params.get('bare')) document.body.classList.add('bare');
  else {
    fillSystem();
    math(document.querySelector('.system'));
    for (const node of document.querySelectorAll('.system [data-fill]')) {
      FILL[node.dataset.fill](node);
      math(node);
    }
  }
  toolbar();
  render();
  document.fonts.ready.then(drawRuns);
  window.addEventListener('resize', drawRuns);
})();
