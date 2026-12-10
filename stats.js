// Best streaks (the Stats screen grows from here).
(function () {
  const { $, el } = window.App;
  const E = window.Engine;
  const store = window.Store.main;

  function renderBests() {
    const list = $('bests');
    list.textContent = '';
    for (const [bucket, name] of Object.entries(E.BUCKETS)) {
      const best = store.readBest(bucket);
      // A pair has no button, so it is listed only once it has a record.
      if (!E.BUTTONS.includes(bucket) && best === 0) continue;
      const row = list.appendChild(el('div'));
      row.appendChild(el('dt', '', name));
      row.appendChild(el('dd', '', best));
    }
    // Erasing needs a second tap, and there is nothing to erase when every best is 0.
    $('reset-confirm').hidden = true;
    $('reset-button').hidden = false;
    $('reset-button').disabled = Object.values(store.bests()).every((best) => best === 0);
  }

  $('reset-button').addEventListener('click', () => {
    $('reset-button').hidden = true;
    $('reset-confirm').hidden = false;
    $('reset-no').focus();
  });
  $('reset-no').addEventListener('click', () => {
    renderBests();
    $('reset-button').focus();
  });
  $('reset-yes').addEventListener('click', () => {
    store.eraseBests();
    renderBests();
    document.querySelector('#stats [data-back]').focus();
  });

  window.App.screen('stats', 'stats', renderBests);
  window.App.screen('best', 'stats', renderBests); // the old address
})();
