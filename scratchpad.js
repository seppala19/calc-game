// The scratchpad: a drawing area for working out a problem.
// It works with a mouse, a finger or a stylus, using pointer events.
// Strokes are kept as point lists in CSS pixels, so the drawing can be redrawn
// when the screen is rotated or resized, and so Undo is exact.
(function () {
  const dialog = document.getElementById('pad');
  const canvas = document.getElementById('pad-canvas');
  const holder = document.getElementById('pad-question');
  const wrap = canvas.parentElement;
  const ctx = canvas.getContext('2d');

  const SIZES = { pen: 2.5, eraser: 24 };
  const PALM_MS = 1500;

  let strokes = [];
  let tool = 'pen';
  let current = null; // the stroke being drawn
  let activeId = null; // the pointer that is drawing
  let penAt = -Infinity; // last time a stylus was seen, used to ignore a resting palm
  let ratio = 1;
  let onClose = () => {};

  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

  function prepare(stroke) {
    ctx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = ctx.fillStyle = getComputedStyle(canvas).color;
    ctx.lineWidth = stroke.size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }

  function drawDot(stroke) {
    const [x, y] = stroke.points[0];
    prepare(stroke);
    ctx.beginPath();
    ctx.arc(x, y, stroke.size / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draws the piece of a stroke that ends at its newest point. Each piece is a
  // curve between midpoints, which keeps a hand-drawn line smooth.
  function drawPiece(stroke, n = stroke.points.length) {
    const p = stroke.points;
    if (n < 2) return;
    prepare(stroke);
    ctx.beginPath();
    if (n === 2) {
      ctx.moveTo(...p[0]);
      ctx.lineTo(...mid(p[0], p[1]));
    } else {
      ctx.moveTo(...mid(p[n - 3], p[n - 2]));
      ctx.quadraticCurveTo(...p[n - 2], ...mid(p[n - 2], p[n - 1]));
    }
    ctx.stroke();
  }

  function drawEnd(stroke) {
    const p = stroke.points;
    const n = p.length;
    if (n < 2) return;
    prepare(stroke);
    ctx.beginPath();
    ctx.moveTo(...mid(p[n - 2], p[n - 1]));
    ctx.lineTo(...p[n - 1]);
    ctx.stroke();
  }

  function redraw() {
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, canvas.width / ratio, canvas.height / ratio);
    for (const stroke of strokes) {
      if (stroke.tool === 'clear') {
        ctx.clearRect(0, 0, canvas.width / ratio, canvas.height / ratio);
      } else if (stroke.points.length === 1) {
        drawDot(stroke);
      } else {
        for (let n = 2; n <= stroke.points.length; n++) {
          drawPiece(stroke, n);
        }
        drawEnd(stroke);
      }
    }
  }

  function fit() {
    if (!dialog.open) return;
    const { width, height } = wrap.getBoundingClientRect();
    ratio = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    redraw();
  }

  new ResizeObserver(fit).observe(wrap);

  // ---------- Drawing ----------

  const point = (event) => {
    const rect = canvas.getBoundingClientRect();
    return [event.clientX - rect.left, event.clientY - rect.top];
  };

  canvas.addEventListener('pointerdown', (event) => {
    if (activeId !== null) return; // one pointer draws at a time
    const now = performance.now();
    if (event.pointerType === 'pen') penAt = now;
    // While a stylus is in use, a touch is most likely a resting hand.
    else if (event.pointerType === 'touch' && now - penAt < PALM_MS) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    event.preventDefault();
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      // The pointer is already gone. Drawing still works for this stroke.
    }
    activeId = event.pointerId;
    // The eraser end of a stylus (button 32) erases, whatever tool is selected.
    const erasing = tool === 'eraser' || (event.buttons & 32) === 32;
    const kind = erasing ? 'eraser' : 'pen';
    current = { tool: kind, size: SIZES[kind], points: [point(event)] };
    strokes.push(current);
    drawDot(current);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'pen') penAt = performance.now();
    if (event.pointerId !== activeId || !current) return;
    const events = event.getCoalescedEvents ? event.getCoalescedEvents() : [];
    for (const e of events.length ? events : [event]) {
      current.points.push(point(e));
      drawPiece(current);
    }
  });

  function stop(event) {
    if (event.pointerId !== activeId) return;
    if (current) drawEnd(current);
    activeId = null;
    current = null;
  }
  canvas.addEventListener('pointerup', stop);
  canvas.addEventListener('pointercancel', stop);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  // ---------- Controls ----------

  for (const button of dialog.querySelectorAll('[data-tool]')) {
    button.addEventListener('click', () => {
      tool = button.dataset.tool;
      for (const other of dialog.querySelectorAll('[data-tool]')) {
        other.setAttribute('aria-pressed', String(other === button));
      }
    });
  }

  document.getElementById('pad-undo').addEventListener('click', () => {
    strokes.pop();
    redraw();
  });

  // Clear is recorded as a stroke, so Undo brings the drawing back.
  document.getElementById('pad-clear').addEventListener('click', () => {
    if (!strokes.length || strokes[strokes.length - 1].tool === 'clear') return;
    strokes.push({ tool: 'clear' });
    redraw();
  });

  // Closing is done here, at once, and not in the dialog's "close" event, which
  // browsers deliver a frame later and which can arrive after a reopening.
  let shown = false;
  function finish() {
    if (!shown) return;
    shown = false;
    if (dialog.open) dialog.close();
    activeId = null;
    current = null;
    document.body.classList.remove('panel-open');
    onClose();
  }

  document.getElementById('pad-close').addEventListener('click', finish);

  // A click on the dimmed area outside the window closes it.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) finish();
  });

  // Escape.
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    finish();
  });

  // Any other way of closing. This should not happen, but keeps the page usable.
  dialog.addEventListener('close', () => {
    if (!dialog.open) finish();
  });

  window.Scratchpad = {
    supported: typeof dialog.showModal === 'function',
    isOpen: () => dialog.open,
    // Shows the pad, with copies of the question on one side for reference.
    open(nodes) {
      holder.replaceChildren(...nodes);
      shown = true;
      document.body.classList.add('panel-open');
      dialog.showModal();
      fit();
    },
    close: finish,
    // The drawing so far, and putting one back, for moving about in an exam sprint.
    save: () => [...strokes],
    load(saved = []) {
      strokes = [...saved];
      if (dialog.open) redraw();
    },
    // Starts with a blank pad, for the next question.
    reset() {
      strokes = [];
      if (dialog.open) redraw();
    },
    set onClose(callback) {
      onClose = callback;
    },
  };
})();
