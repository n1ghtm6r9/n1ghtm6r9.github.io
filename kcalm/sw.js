((shell, cacheName) => {
  const CACHE_PREFIX = 'kcalm-shell-';
  const NETWORK_LIMIT_MS = 4000;
  const urlOf = (file) => new URL(file, self.registration.scope).href;
  const scopePath = new URL(self.registration.scope).pathname;
  const index = urlOf('index.html');
  const stored = new Set(shell.map(urlOf));
  const lookup = (request) => caches.match(request, { cacheName, ignoreVary: true });

  const asksOnlyForStoredFiles = (page) => (page.match(/assets\/[\w.-]+\.(?:js|css)(?![\w-])/g) ?? []).every((file) => stored.has(urlOf(file)));

  const storeShell = async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(shell.map((file) => new Request(file, { cache: file.startsWith('assets/') ? 'default' : 'reload' })));
    const page = await lookup(index);
    if (!asksOnlyForStoredFiles(await page.text())) throw new Error('the site does not serve the page of this release yet');
  };

  const dropOldShells = async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith(CACHE_PREFIX) && name !== cacheName).map((name) => caches.delete(name)));
    await self.clients.claim();
  };

  const openPage = async (request) => {
    const fallback = await lookup(index);
    if (!fallback) return fetch(request);
    const limit = new AbortController();
    const timer = setTimeout(() => limit.abort(), NETWORK_LIMIT_MS);
    try {
      const response = await fetch(request.url, { cache: 'no-cache', redirect: 'manual', signal: limit.signal });
      return response.ok || response.type === 'opaqueredirect' ? response : fallback;
    } catch {
      return fallback;
    } finally {
      clearTimeout(timer);
    }
  };

  const openFile = async (request) => (await lookup(request)) ?? fetch(request);

  const isAppPage = (url) => url.pathname === scopePath || url.pathname === new URL(index).pathname;

  self.addEventListener('install', (event) => event.waitUntil(storeShell()));

  self.addEventListener('activate', (event) => event.waitUntil(dropOldShells()));

  self.addEventListener('fetch', (event) => {
    const { request } = event;
    if (request.method !== 'GET') return;
    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;
    if (request.mode === 'navigate') {
      if (isAppPage(url)) event.respondWith(openPage(request));
      return;
    }
    if (stored.has(request.url)) event.respondWith(openFile(request));
  });
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-C2XknqDG.js","assets/BodyScreen-Dza7HLd5.js","assets/CalendarScreen-C3C3FfgN.js","assets/CatalogScreen-oLh2A7Jc.js","assets/MacroCubesCanvas-BIIgRfM5.js","assets/MonthBlocksCanvas-BjMKvdyL.js","assets/NutritionistScreen-CBIjI4sb.js","assets/PriceNotes-BGZUnj3N.js","assets/RationBody-Bh_T-ArS.js","assets/RingCanvas-Buh61lFh.js","assets/SettingsPage-v90uLS8T.js","assets/TelegramGuestAccount-DUEqvj0R.js","assets/TrendWallCanvas-DuPWJOmS.js","assets/WeekBarsCanvas-DqHFRici.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-Dlr9Ywb3.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-CC1kQ-8d.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-CwVruPXF.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-Cz5bdX1w.js","assets/formatWeekTitle-kDCr83Yv.js","assets/goalSheet-CbkY_lbO.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-DiDIFpk9.css","assets/index-g8L0djfZ.js","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-C94AjAB1.js","assets/monthDays-B1LSvGzs.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-JpQQNArL.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-COMVqL0r.js","assets/segmentedControl-CBbWCklA.js","assets/startDemo-CFluVzOA.js","assets/translateDemo-C8O3bNJ0.js","assets/ukrainianTranslations-BakNKBAo.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-9qdHwQUb.js","assets/useRegions-CLydJAnU.js"], "kcalm-shell-d894f5e530f87396");
