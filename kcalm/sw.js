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
      const response = await fetch(request.url, { cache: 'no-cache', signal: limit.signal });
      return response.ok ? response : fallback;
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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-D_lNVglP.js","assets/BodyScreen-D7M6WnHc.js","assets/CalendarScreen-DjuR2Kyq.js","assets/CatalogScreen-CQrm2xGG.js","assets/MacroCubesCanvas-O7d2fG2Q.js","assets/MonthBlocksCanvas-grboD8Fs.js","assets/PriceNotes-DVswwezb.js","assets/RationBody-BHM8sYbV.js","assets/RingCanvas-CQrHZBae.js","assets/SettingsPage-BJ9OjJyh.js","assets/TrendWallCanvas-CbMWuJXI.js","assets/WeekBarsCanvas-CV4FpJcl.js","assets/dayTower-fOznOltH.js","assets/demoDiaryOf-04mUe1x4.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-BRCebhGI.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-BFj7KlMG.js","assets/formatWeekTitle-CjY05C10.js","assets/goalSheet-pYCZNeOp.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/index-99Qg1sar.js","assets/index-DkLSGKzH.css","assets/monthDays-DTHr2Axj.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-BXO57zc7.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-CI3auACu.js","assets/segmentedControl-HISxkLLg.js","assets/startDemo-BEBsrVK-.js","assets/translateDemo-CMtTdhwh.js","assets/ukrainianTranslations-CnMsquJV.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-CwwbFcF8.js","assets/useRegions-pYBT8oMh.js"], "kcalm-shell-e2b742831188e32c");
