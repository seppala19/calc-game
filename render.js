// Drawing helpers shared by the game (index.html) and the review page (review.html).
(function () {
  const SVG_NS = 'http://www.w3.org/2000/svg';

  // Keeps the "?" or "," that follows a formula on the same line as the formula.
  // Only for formulas in one piece: KaTeX breaks a longer one between its pieces,
  // and holding such a formula together would push it off a narrow screen.
  function keepPunctuation(element) {
    for (const katex of element.querySelectorAll('.katex')) {
      if (katex.querySelectorAll('.base').length > 1) continue;
      // auto-render wraps each formula in a span of its own.
      const formula = katex.parentElement.childNodes.length === 1 ? katex.parentElement : katex;
      const next = formula.nextSibling;
      const mark = next && next.nodeType === Node.TEXT_NODE && /^[.,?!:;]+/.exec(next.textContent);
      if (!mark) continue;
      const together = document.createElement('span');
      together.className = 'nobreak';
      formula.replaceWith(together);
      together.append(formula, mark[0]);
      next.textContent = next.textContent.slice(mark[0].length);
    }
  }

  function math(element) {
    // If KaTeX could not load (offline), the raw text stays visible.
    if (!window.renderMathInElement) return;
    window.renderMathInElement(element, {
      delimiters: [
        { left: '\\(', right: '\\)', display: false },
        { left: '\\[', right: '\\]', display: true },
      ],
      throwOnError: false,
    });
    keepPunctuation(element);
  }

  function svg(tag, attributes, parent) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    if (parent) parent.appendChild(node);
    return node;
  }

  function graph(spec) {
    const [x0, x1] = spec.x;
    const [y0, y1] = spec.y;
    const unit = 40;
    const pad = 24;
    const width = (x1 - x0) * unit + 2 * pad;
    const height = (y1 - y0) * unit + 2 * pad;
    const px = (x) => pad + (x - x0) * unit;
    const py = (y) => height - pad - (y - y0) * unit;
    const path = (points) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${px(x)} ${py(y)}`).join(' ');

    const root = svg('svg', { class: 'graph', viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': spec.label });

    for (let x = x0; x <= x1; x++) {
      svg('line', { class: 'grid', x1: px(x), y1: py(y0), x2: px(x), y2: py(y1) }, root);
      if (x !== 0) svg('text', { x: px(x), y: py(0) + 16, 'text-anchor': 'middle' }, root).textContent = x;
    }
    for (let y = y0; y <= y1; y++) {
      svg('line', { class: 'grid', x1: px(x0), y1: py(y), x2: px(x1), y2: py(y) }, root);
      if (y !== 0) svg('text', { x: px(0) - 7, y: py(y) + 4, 'text-anchor': 'end' }, root).textContent = y;
    }
    svg('line', { class: 'axis', x1: px(x0), y1: py(0), x2: px(x1), y2: py(0) }, root);
    svg('line', { class: 'axis', x1: px(0), y1: py(y0), x2: px(0), y2: py(y1) }, root);
    svg('text', { x: px(0) - 7, y: py(0) + 16, 'text-anchor': 'end' }, root).textContent = 'O';
    // Axis names are x and y unless the figure gives others, such as t and v(t).
    svg('text', { x: px(x1) + 8, y: py(0) + 4 }, root).textContent = spec.xLabel || 'x';
    svg('text', { x: px(0), y: py(y1) - 8, 'text-anchor': 'middle' }, root).textContent = spec.yLabel || 'y';

    const sample = ({ fn, from, to }) => {
      const steps = 120;
      return Array.from({ length: steps + 1 }, (_, i) => {
        const x = from + ((to - from) * i) / steps;
        return [x, fn(x)];
      });
    };

    // Dashed lines x = a or y = b, drawn first so the graph lies over them.
    for (const line of spec.asymptotes || []) {
      const ends = 'x' in line ? [[line.x, y0], [line.x, y1]] : [[x0, line.y], [x1, line.y]];
      svg('path', { class: 'asymptote', d: path(ends) }, root);
    }
    // One path per piece, so a jump is never joined by a line.
    if (spec.curve) svg('path', { class: 'curve', d: path(sample(spec.curve)) }, root);
    for (const curve of spec.curves || []) svg('path', { class: 'curve', d: path(sample(curve)) }, root);
    if (spec.segments) svg('path', { class: 'curve', d: path(spec.segments) }, root);
    for (const piece of spec.pieces || []) svg('path', { class: 'curve', d: path(piece) }, root);
    if (spec.tangent) svg('path', { class: 'tangent', d: path(spec.tangent) }, root);
    for (const [x, y] of spec.open || []) svg('circle', { class: 'dot open', cx: px(x), cy: py(y), r: 4 }, root);
    for (const [x, y] of spec.dots || []) svg('circle', { class: 'dot', cx: px(x), cy: py(y), r: 4 }, root);

    return root;
  }

  function table(spec) {
    const wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    const element = wrap.appendChild(document.createElement('table'));
    element.className = 'data';
    const body = element.appendChild(document.createElement('tbody'));
    for (const [heading, ...values] of spec.rows) {
      const row = body.insertRow();
      const head = row.appendChild(document.createElement('th'));
      head.scope = 'row';
      head.textContent = heading;
      for (const value of values) row.insertCell().textContent = value;
    }
    return wrap;
  }

  function figure(spec) {
    return spec.type === 'graph' ? graph(spec) : table(spec);
  }

  window.CalcRender = { math, figure };
})();
