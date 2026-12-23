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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-CS3eUVY3.js","assets/BodyScreen-DS8ZgpQN.js","assets/CalendarScreen-M_XYcUNN.js","assets/CatalogScreen-BnY5P_lp.js","assets/MacroCubesCanvas-D0YNyRPL.js","assets/MonthBlocksCanvas-DpqmPhfs.js","assets/NutritionistScreen-DBSr-5VT.js","assets/PriceNotes-BbNOSigq.js","assets/RationBody-CR-lwT__.js","assets/RingCanvas-BxAcBzts.js","assets/SettingsPage-CElcz7-G.js","assets/TelegramGuestAccount-DzYwJ6Q1.js","assets/TrendWallCanvas-gQK5CHrT.js","assets/WeekBarsCanvas-DWaiisCV.js","assets/bodyValueText-YTCKUzcq.js","assets/dayTower-Tx8BTtbL.js","assets/demoDiaryOf-OuQk3gap.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-C1wdyJhk.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-CEY_xZay.js","assets/formatWeekTitle-DbXkWw9N.js","assets/goalSheet-DHJOyYWv.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/index-BixJvhk_.css","assets/index-Bnrw-up1.js","assets/isOneOf-CD2_Bb3L.js","assets/monthDays-CztCsuUq.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-iXv7l05E.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-CXPmuSLO.js","assets/segmentedControl-3dTm1M2c.js","assets/startDemo-uLWmNB7n.js","assets/translateDemo-DgbedAez.js","assets/ukrainianTranslations-CL6se4yz.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-DC3Psjjw.js","assets/useRegions-B6tS26hT.js"], "kcalm-shell-3a749ae79063a67a");
