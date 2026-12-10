// Settings, and moving or erasing the saved data.
(function () {
  const { $, el } = window.App;
  const E = window.Engine;
  const store = window.Store.main;
  const MAX_FILE = 2 * 1024 * 1024;

  let chosen = null; // the parsed file waiting for a yes

  function say(text) {
    $('data-status').textContent = text;
  }

  function closePanels() {
    chosen = null;
    $('import-preview').hidden = true;
    $('erase-confirm').hidden = true;
    $('import-file').value = '';
  }

  function show() {
    const settings = store.settings();
    for (const radio of document.querySelectorAll('input[name="theme"]')) radio.checked = radio.value === settings.theme;
    $('set-motion').checked = settings.reduceMotion;
    $('set-sound').checked = settings.sound;
    $('set-hints').checked = settings.keyHints;
    $('app-version').textContent = window.APP_VERSION;
    closePanels();
    say('');
  }

  function change(name, value) {
    store.setSetting(name, value);
    window.Theme.apply(store.settings());
  }

  function download() {
    const file = store.exportData(window.APP_VERSION);
    const link = el('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(file, null, 1)], { type: 'application/json' }));
    link.download = `calc-streak-data-${E.dateKey()}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    say(`Saved as ${link.download}.`);
  }

  // The device and the file side by side, before anything is replaced.
  function compare(here, there) {
    const bests = (summary) => Object.entries(summary.bests)
      .filter(([, best]) => best)
      .map(([bucket, best]) => `${E.BUCKETS[bucket]} ${best}`)
      .join(', ') || 'none';
    const rows = [
      ['Questions answered', here.answered, there.answered],
      ['Answered right', here.right, there.right],
      ['Best streaks', bests(here), bests(there)],
      ['Mistakes to review', here.mistakes, there.mistakes],
      ['Daily sets finished', here.dailyDays, there.dailyDays],
      ['Exam sprint bests', here.sprintBests, there.sprintBests],
    ];
    const body = $('import-rows');
    body.textContent = '';
    for (const [name, now, then] of rows) {
      const row = body.appendChild(el('tr'));
      row.appendChild(el('th', '', name)).scope = 'row';
      row.appendChild(el('td', '', now));
      row.appendChild(el('td', '', then));
    }
  }

  async function choose() {
    const picked = $('import-file').files[0];
    closePanels();
    if (!picked) return;
    try {
      if (picked.size > MAX_FILE) throw new Error('too big');
      const file = JSON.parse(await picked.text());
      compare(store.summary(), store.preview(file));
      chosen = file;
      $('import-preview').hidden = false;
      $('import-cancel').focus();
      say('');
    } catch {
      say('That is not a Calc Streak export file. Nothing was changed.');
    }
  }

  $('set-motion').addEventListener('change', (e) => change('reduceMotion', e.target.checked));
  $('set-sound').addEventListener('change', (e) => {
    change('sound', e.target.checked);
    if (e.target.checked) window.Sound.play('right'); // a sample
  });
  $('set-hints').addEventListener('change', (e) => change('keyHints', e.target.checked));
  for (const radio of document.querySelectorAll('input[name="theme"]')) {
    radio.addEventListener('change', () => change('theme', radio.value));
  }

  $('export-button').addEventListener('click', download);
  $('import-button').addEventListener('click', () => $('import-file').click());
  $('import-file').addEventListener('change', choose);
  $('import-yes').addEventListener('click', () => {
    if (!chosen) return;
    store.importData(chosen);
    window.Theme.apply(store.settings());
    show();
    say('Imported. Your data now matches the file.');
    $('import-button').focus();
  });
  $('import-cancel').addEventListener('click', () => {
    closePanels();
    say('Nothing was changed.');
    $('import-button').focus();
  });

  $('erase-button').addEventListener('click', () => {
    closePanels();
    $('erase-confirm').hidden = false;
    $('erase-no').focus();
  });
  $('erase-no').addEventListener('click', () => {
    closePanels();
    $('erase-button').focus();
  });
  $('erase-yes').addEventListener('click', () => {
    store.erase();
    window.Theme.apply(store.settings());
    show();
    say('All Calc Streak data on this device is erased.');
    $('erase-button').focus();
  });

  window.App.screen('settings', 'settings', show);
})();
