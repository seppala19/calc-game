// Screens and navigation, plus the home screen, How it works and the formula sheet.
(function () {
  const $ = (id) => document.getElementById(id);
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  // Without KaTeX the questions would show as raw LaTeX, so the game refuses to start.
  const mathReady = Boolean(window.katex && window.renderMathInElement);
  const math = (element) => window.CalcRender.math(element);

  // ---------- Screens ----------
  // Each screen is a hash route (#home, #play, #game...), so the browser Back
  // button moves between them.

  const screens = new Map();
  const guards = [];
  let current = null;

  const screen = (route, id, show) => screens.set(route, { id, show });
  // A guard hears of every change of screen and may send it somewhere else.
  const guard = (fn) => guards.push(fn);

  const routeFromHash = () => location.hash.slice(1) || 'home';

  function show(route) {
    if (!screens.has(route)) route = 'home';
    for (const fn of guards) {
      const instead = fn(route);
      if (instead && instead !== route) {
        history.replaceState({ depth: history.state?.depth || 0 }, '', `#${instead}`);
        route = instead;
      }
    }
    const changed = route !== current;
    current = route;
    const { id, show: render } = screens.get(route);
    for (const section of document.querySelectorAll('main > section')) section.hidden = section.id !== id;
    render?.();
    if (changed) window.scrollTo(0, 0);
  }

  function go(route) {
    const depth = (history.state?.depth || 0) + 1;
    history.pushState({ depth }, '', `#${route}`);
    show(route);
  }

  // In-app Back: step back through the history when the app put entries there,
  // otherwise (a reload, a shared link) go to the home screen.
  function back() {
    if (history.state?.depth > 0) history.back();
    else {
      history.replaceState({ depth: 0 }, '', '#home');
      show('home');
    }
  }

  function announce(text) {
    const region = $('announce');
    region.textContent = '';
    // A pause, so the same words read again when they repeat.
    setTimeout(() => { region.textContent = text; }, 50);
  }

  function reportLink(id) {
    const link = el('a', 'link report', 'Report a problem with this question');
    const subject = encodeURIComponent(`Calc Streak question ${id} (v${window.APP_VERSION})`);
    link.href = `mailto:efeaybay99@gmail.com?subject=${subject}`;
    return link;
  }

  // Where "See the rule" leads in the formula sheet: the heading "rule-<name>".
  const RULES = {
    'u1-graphs-tables': 'one-sided',
    'u1-algebraic': 'limit-laws',
    'u1-squeeze-trig': 'trig-limits',
    'u1-continuity': 'continuity',
    'u1-asymptotes': 'infinity',
    'u1-ivt': 'ivt',
    'u2-rates': 'average',
    'u2-definition': 'definition',
    'u2-differentiability': 'differentiability',
    'u2-power': 'basic',
    'u2-basic-functions': 'known',
    'u2-product-quotient': 'product',
    'u2-other-trig': 'known',
    'u2-tangent': 'tangent',
    'u3-chain': 'chain',
    'u3-implicit': 'implicit',
    'u3-inverse': 'inverse',
    'u3-inverse-trig': 'inverse-trig',
    'u3-combined': 'chain',
    'u3-higher': 'higher',
    'u3-long': 'chain',
    'u4-context': 'rate',
    'u4-motion': 'motion',
    'u4-applied-rates': 'rate',
    'u4-related-rates': 'related',
    'u4-linearization': 'linear',
    'u4-lhopital': 'lhopital',
  };

  // The sheet is not at hand while a sprint runs, or while today's Daily set is
  // unfinished, except under the Daily question just answered.
  function ruleOffered() {
    const sprint = window.Sprint.status();
    if (sprint && !sprint.expired) return false;
    return !window.Daily.unfinished() || window.Play.mode() === 'daily';
  }

  // The explanation block under an answered question, with its links.
  function explanation(question, heading = 'Why') {
    const links = el('div', 'why-links');
    if (ruleOffered()) {
      const rule = links.appendChild(el('button', 'link rule', 'See the rule'));
      rule.type = 'button';
      rule.addEventListener('click', () => openSheet(`rule-${RULES[question.subtopic]}`));
    }
    links.appendChild(reportLink(question.id));
    const nodes = [el('h3', '', heading), el('p', '', question.explanation), links];
    math(nodes[1]);
    return nodes;
  }

  // ---------- Formula sheet panel ----------
  // During practice the sheet opens over the question, so the run is not left.
  // It takes one history entry, so the Back button closes it first.

  // Given a heading's id, the sheet opens at that section.
  function openSheet(section) {
    const panel = $('sheet-panel');
    if (panel.open) return;
    prepareSheet();
    $('sheet-slot').appendChild($('sheet-body'));
    history.pushState({ depth: history.state?.depth || 0, sheet: true }, '', location.hash);
    document.body.classList.add('panel-open');
    panel.showModal();
    if (section) showSection($(section));
  }

  // Scrolls only the panel, so the page behind stays where it was.
  function showSection(heading) {
    $('sheet-body').querySelector('.found')?.classList.remove('found');
    heading.classList.add('found');
    heading.closest('details').open = true;
    const slot = $('sheet-slot');
    const jump = $('sheet-body').querySelector('.jump');
    slot.scrollTop += heading.getBoundingClientRect().top - slot.getBoundingClientRect().top - jump.offsetHeight - 8;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }

  function closeSheet() {
    const panel = $('sheet-panel');
    if (!$('sheet-slot').contains($('sheet-body'))) return;
    $('formulas').appendChild($('sheet-body'));
    if (panel.open) panel.close();
    document.body.classList.remove('panel-open');
    if (history.state?.sheet) history.back();
  }

  // ---------- Home ----------

  let homeDrawn = false;

  function showHome() {
    const store = window.Store.main;
    const [bucket, best] = Object.entries(store.bests()).sort((a, b) => b[1] - a[1])[0];
    $('home-best').textContent = best
      ? `Your best run: ${best} in a row, ${window.Engine.BUCKETS[bucket]}.`
      : 'Your runs are drawn here, one step for each right answer.';
    window.RunCurve.draw($('home-curve'), {
      levels: best ? store.bestRun(bucket) : [],
      // The one orchestrated moment: the curve plots itself when the game opens.
      animate: homeDrawn ? '' : 'draw',
    });
    homeDrawn = true;
    window.Setup.showQuick($('quick-button'));
    const due = window.Modes.due().length;
    $('due-button').hidden = !due;
    $('due-button').disabled = !mathReady;
    $('due-button').textContent = `Review mistakes (${due} due)`;
    $('daily-today').textContent = window.Daily.state();
    $('home-version').textContent = window.APP_VERSION;
    // Weak spots appears once there is enough history to work from.
    $('weak-mode').hidden = !window.Engine.weakReady(store.data().totals);

    const sprint = window.Sprint.status();
    $('resume-button').hidden = !sprint;
    if (sprint) $('resume-button').textContent = sprint.label;
    const running = Boolean(sprint && !sprint.expired);
    $('formulas-link').disabled = running;
    $('formulas-link').textContent = running ? 'Formula sheet (closed during a sprint)' : 'Formula sheet';

    const closed = window.Library.blocked();
    $('library-link').disabled = Boolean(closed);
    $('library-link').textContent = closed === 'sprint' ? 'Library (closed during a sprint)'
      : closed === 'daily' ? 'Library (closed until today’s Daily set is done)' : 'Library';
  }

  // ---------- Formula sheet ----------

  // The sheet's math is drawn the first time it is opened. Units start open on a
  // wide screen and closed on a phone, where the four headings then fit at once.
  let sheetReady = false;
  function prepareSheet() {
    if (sheetReady) return;
    sheetReady = true;
    const wide = window.matchMedia('(min-width: 640px)').matches;
    for (const sheet of document.querySelectorAll('.sheet')) sheet.open = wide;
    math($('sheet-body'));
  }

  // ---------- Start ----------

  function start() {
    $('math-error').hidden = mathReady;
    screen('home', 'home', showHome);
    screen('how', 'how');
    screen('formulas', 'formulas', prepareSheet);
    // The welcome screen is shown once. After that it opens only from How it works.
    screen('welcome', 'welcome', () => window.Store.main.update((d) => { d.welcomed = true; }));
    guard((route) => (route === 'home' && !window.Store.main.data().welcomed ? 'welcome' : null));
    // Escape closes an open question such as "Erase all data?" (dialogs close themselves).
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
      [...document.querySelectorAll('[data-esc]')].find((button) => button.offsetParent)?.click();
    });

    $('reload-button').addEventListener('click', () => location.reload());
    for (const button of document.querySelectorAll('[data-go]')) {
      button.addEventListener('click', () => go(button.dataset.go));
    }
    for (const button of document.querySelectorAll('[data-back]')) button.addEventListener('click', back);
    $('quick-button').addEventListener('click', () => window.Setup.quick());
    $('due-button').addEventListener('click', () => window.Modes.review());
    $('resume-button').addEventListener('click', () => {
      go('sprint');
      window.Sprint.resume();
    });
    $('sheet-close').addEventListener('click', closeSheet);
    $('sheet-panel').addEventListener('cancel', (event) => {
      event.preventDefault();
      closeSheet();
    });
    // Jumping scrolls instead of changing the hash, which names the screen.
    for (const button of document.querySelectorAll('[data-unit-jump]')) {
      button.addEventListener('click', () => {
        const sheet = $(`sheet-${button.dataset.unitJump}`);
        sheet.open = true;
        sheet.scrollIntoView({ block: 'start', behavior: window.Theme.still() ? 'auto' : 'smooth' });
      });
    }
    window.addEventListener('popstate', () => {
      window.Scratchpad.close();
      // Back with the sheet open closes the sheet and stays on the question.
      if ($('sheet-panel').open) {
        closeSheet();
        return;
      }
      if (routeFromHash() !== current) show(routeFromHash());
    });

    window.Store.main.data(); // creates the 2.0 data next to the old keys, once
    history.replaceState({ depth: history.state?.depth || 0 }, '');
    show(routeFromHash());
  }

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

  window.App = {
    $, el, math, mathReady, screen, guard, go, back, announce, reportLink, explanation, openSheet,
    current: () => current,
    start,
  };
  // Every script is deferred, so by now they have all registered their screens.
  document.addEventListener('DOMContentLoaded', start);
})();
