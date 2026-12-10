// Applies the saved theme and motion settings before the page is first painted.
// Loaded without "defer" in <head>, so there is no flash of the wrong theme.
(function () {
  const root = document.documentElement;
  const dark = window.matchMedia('(prefers-color-scheme: dark)');
  let theme = 'device';

  // The browser's own bars take the page colour.
  function paint() {
    const isDark = theme === 'dark' || (theme === 'device' && dark.matches);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', isDark ? '#2d2f34' : '#fcfdfd');
  }

  function apply(settings) {
    theme = settings.theme || 'device';
    if (theme === 'device') delete root.dataset.theme;
    else root.dataset.theme = theme;
    root.dataset.motion = settings.reduceMotion ? 'off' : 'on';
    root.dataset.hints = settings.keyHints === false ? 'off' : 'on';
    paint();
  }

  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem('calc-streak.v2')).settings || {};
  } catch {
    // Nothing saved yet, or storage is blocked: follow the device.
  }
  apply(saved);
  dark.addEventListener('change', paint);

  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  window.Theme = {
    apply,
    // True when nothing should move: the device asks for it, or the setting does.
    still: () => still.matches || root.dataset.motion === 'off',
  };
})();
