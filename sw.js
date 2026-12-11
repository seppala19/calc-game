// BUMP THE VERSION ON EVERY DEPLOY:  .\bump-version.ps1 1.2.1
// Without a new version number, installed copies keep their old files.
//
// Service worker: keeps a copy of the game on the device so it opens and plays
// without a connection.
//   - Each version has its own cache, filled completely at install and never
//     changed afterwards, so the saved files always belong together.
//   - Pages: the network is tried first, so a new version shows up as soon as the
//     device is online. The saved page is used when it is not.
//   - Everything else (CSS, JS, KaTeX, fonts, icons): the saved copy is used.
//   - A new version waits until the game is next opened. It never reloads a page.
importScripts('version.js');

const PREFIX = 'calc-streak-';
const CACHE = `${PREFIX}v${self.APP_VERSION}`;

const PAGES = ['./', 'index.html', 'review.html', 'privacy.html'];

// The pages link to these with ?v=VERSION, so a new page never gets an old file.
const VERSIONED = [
  'style.css',
  'theme.js',
  'version.js',
  'questions.js',
  'engine.js',
  'store.js',
  'render.js',
  'scratchpad.js',
  'sound.js',
  'curve.js',
  'app.js',
  'setup.js',
  'play.js',
  'modes.js',
  'sprint.js',
  'daily.js',
  'stats.js',
  'library.js',
  'settings.js',
  'review.js',
  'vendor/fonts/fonts.css',
  'vendor/katex/katex.min.css',
  'vendor/katex/katex.min.js',
  'vendor/katex/contrib/auto-render.min.js',
].map((file) => `${file}?v=${self.APP_VERSION}`);

const OTHERS = [
  'manifest.webmanifest',
  'favicon.png',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'apple-touch-icon.png',
  'screenshots/home.png',
  'screenshots/question.png',
  'screenshots/result.png',
  'vendor/fonts/literata-latin-wght-normal.woff2',
  'vendor/fonts/atkinson-hyperlegible-next-latin-wght-normal.woff2',
  'vendor/fonts/literata-LICENSE.txt',
  'vendor/fonts/atkinson-hyperlegible-next-LICENSE.txt',
  'vendor/katex/LICENSE',
  'vendor/katex/fonts/KaTeX_AMS-Regular.woff2',
  'vendor/katex/fonts/KaTeX_Caligraphic-Bold.woff2',
  'vendor/katex/fonts/KaTeX_Caligraphic-Regular.woff2',
  'vendor/katex/fonts/KaTeX_Fraktur-Bold.woff2',
  'vendor/katex/fonts/KaTeX_Fraktur-Regular.woff2',
  'vendor/katex/fonts/KaTeX_Main-Bold.woff2',
  'vendor/katex/fonts/KaTeX_Main-BoldItalic.woff2',
  'vendor/katex/fonts/KaTeX_Main-Italic.woff2',
  'vendor/katex/fonts/KaTeX_Main-Regular.woff2',
  'vendor/katex/fonts/KaTeX_Math-BoldItalic.woff2',
  'vendor/katex/fonts/KaTeX_Math-Italic.woff2',
  'vendor/katex/fonts/KaTeX_SansSerif-Bold.woff2',
  'vendor/katex/fonts/KaTeX_SansSerif-Italic.woff2',
  'vendor/katex/fonts/KaTeX_SansSerif-Regular.woff2',
  'vendor/katex/fonts/KaTeX_Script-Regular.woff2',
  'vendor/katex/fonts/KaTeX_Size1-Regular.woff2',
  'vendor/katex/fonts/KaTeX_Size2-Regular.woff2',
  'vendor/katex/fonts/KaTeX_Size3-Regular.woff2',
  'vendor/katex/fonts/KaTeX_Size4-Regular.woff2',
  'vendor/katex/fonts/KaTeX_Typewriter-Regular.woff2',
];

self.addEventListener('install', (event) => {
  // 'reload' skips the browser's HTTP cache, so the new cache gets the new files.
  const requests = [...PAGES, ...VERSIONED, ...OTHERS].map((file) => new Request(file, { cache: 'reload' }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(requests)));
});

// The page sends this as it starts up, when a newer version is already waiting.
self.addEventListener('message', (event) => {
  if (event.data === 'activate') self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  // Only this game's old caches are deleted. Other sites on the same domain share
  // the cache storage. 'sevdasi-' is the name this game used before.
  const old = (name) => name !== CACHE && (name.startsWith(PREFIX) || name.startsWith('sevdasi-'));
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter(old).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  const saved = (options) => caches.open(CACHE).then((cache) => cache.match(request, options));

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request, { cache: 'no-cache' }).catch(() =>
        saved({ ignoreSearch: true }).then(
          (page) => page || caches.open(CACHE).then((cache) => cache.match('index.html')),
        ),
      ),
    );
    return;
  }

  // A file not saved under this exact address is fetched. Without a connection, the
  // saved copy with another ?v= is used, so a mismatched release still works offline.
  const anyVersion = () => saved({ ignoreSearch: true }).then((file) => file || Response.error());
  event.respondWith(saved().then((file) => file || fetch(request).catch(anyVersion)));
});
