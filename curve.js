// The run drawn as a curve. Each right answer extends it by one question, steeper
// at a higher level. A miss is a jump discontinuity: an open circle where the run
// was heading and a filled point down on the axis.
(function () {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const SLOPES = [0.25, 0.5, 0.85, 1.25, 1.7]; // levels 1 to 5

  const add = (tag, attributes, parent, text) => {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    if (text !== undefined) node.textContent = text;
    parent.appendChild(node);
    return node;
  };

  function render(svg, animate) {
    const { levels, miss, strip } = svg.spec;
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    if (!width || !height) return;
    svg.textContent = '';
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);

    const values = [0];
    for (const level of levels) values.push(values.at(-1) + SLOPES[level - 1]);
    const count = levels.length;
    // A miss carries the curve on to the question that was not answered.
    if (miss) values.push(values.at(-1) + SLOPES[miss - 1]);
    const last = values.length - 1;

    const pad = strip ? { l: 6, r: 8, t: 5, b: 14 } : { l: 8, r: 12, t: miss ? 28 : 10, b: 24 };
    const xMax = Math.max(last + 1, 12);
    const yMax = Math.max(values[last] * 1.06, strip ? 7 : 9);
    const X = (i) => pad.l + (i * (width - pad.l - pad.r)) / xMax;
    const Y = (v) => height - pad.b - (v * (height - pad.t - pad.b)) / yMax;
    const step = X(1) - X(0);

    // The axis: question numbers.
    add('line', { class: 'axis', x1: X(0), x2: X(xMax), y1: Y(0), y2: Y(0) }, svg);
    const every = [5, 10, 25, 50, 100, 250].find((n) => n * step >= (strip ? 24 : 32)) || 500;
    const room = strip ? 8 : 78; // keeps numbers clear of the axis name
    for (let i = 1; i <= xMax; i++) {
      const major = i % every === 0;
      if (!major && step < 7) continue;
      add('line', { class: 'tick', x1: X(i), x2: X(i), y1: Y(0), y2: Y(0) + (major ? 4 : 2) }, svg);
      if (major && X(i) <= X(xMax) - room) {
        add('text', { class: 'tick-label', x: X(i), y: Y(0) + (strip ? 13 : 18), 'text-anchor': 'middle' }, svg, i);
      }
    }
    if (!strip) add('text', { class: 'tick-label', x: X(xMax), y: Y(0) + 18, 'text-anchor': 'end' }, svg, 'question');

    // A smooth curve: the slope at each point is the mean of the two pieces beside it.
    const slope = (i) => {
      const before = i > 0 ? values[i] - values[i - 1] : values[1] - values[0];
      const after = i < last ? values[i + 1] - values[i] : before;
      return (before + after) / 2;
    };
    const piece = (i) => `C${X(i + 1 / 3)} ${Y(values[i] + slope(i) / 3)} ${X(i + 2 / 3)} ${Y(values[i + 1] - slope(i + 1) / 3)} ${X(i + 1)} ${Y(values[i + 1])}`;
    if (last > 0) {
      // "new" draws only the last piece; "draw" draws the whole curve.
      const split = animate === 'new' ? last - 1 : last;
      let older = `M${X(0)} ${Y(0)}`;
      for (let i = 0; i < split; i++) older += piece(i);
      if (split > 0) add('path', { class: animate === 'draw' ? 'curve plot' : 'curve', d: older, pathLength: 1 }, svg);
      if (split < last) {
        add('path', { class: 'curve plot', d: `M${X(split)} ${Y(values[split])}${piece(split)}`, pathLength: 1 }, svg);
      }
    }

    if (step >= 7) {
      for (let i = 1; i < (miss ? count + 1 : count); i++) {
        add('circle', { class: 'point', cx: X(i), cy: Y(values[i]), r: strip ? 2 : 3 }, svg);
      }
    }

    const endX = X(last);
    const endY = Y(values[last]);
    if (!miss) {
      if (count) add('circle', { class: 'head', cx: endX, cy: endY, r: strip ? 3.5 : 5 }, svg);
      return;
    }
    add('line', { class: 'drop', x1: endX, x2: endX, y1: endY, y2: Y(0) }, svg);
    add('circle', { class: 'filled', cx: endX, cy: Y(0), r: strip ? 3.5 : 5 }, svg);
    add('circle', { class: 'hole', cx: endX, cy: endY, r: strip ? 4 : 6 }, svg);
    // The label sits above the open circle, clear of the curve that rises to it.
    if (!strip) {
      const left = endX < 110;
      add('text', { class: 'note', x: left ? endX - 6 : endX + 6, y: endY - 13, 'text-anchor': left ? 'start' : 'end' }, svg, 'missed here');
    }
  }

  // levels: level of each right answer. miss: level of the missed question, if any.
  // animate: "new" for the latest piece, "draw" for the whole curve.
  function draw(svg, { levels, miss = 0, strip = false, animate = '' }) {
    svg.spec = { levels: [...levels], miss, strip };
    const words = levels.length === 1 ? '1 right answer' : `${levels.length} right answers`;
    svg.setAttribute('aria-label', `Run curve: ${words}${miss ? ', then a miss' : ''}.`);
    svg.setAttribute('role', 'img');
    render(svg, window.Theme.still() ? '' : animate);
  }

  // Redraws (without motion) when a curve's box changes size, or first gets one.
  const sizes = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      const size = `${target.clientWidth}x${target.clientHeight}`;
      if (target.spec && target.size && target.size !== size) render(target, '');
      else if (target.spec && !target.firstChild) render(target, '');
      target.size = size;
    }
  });
  for (const svg of document.querySelectorAll('svg.run')) sizes.observe(svg);

  window.RunCurve = { draw };
})();
