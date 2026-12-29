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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-lMNKSAGQ.js","assets/BodyScreen-B2KxTpct.js","assets/CalendarScreen-DwZ1KSIQ.js","assets/CatalogScreen-CLDMv2yP.js","assets/MacroCubesCanvas-C7I93t3Y.js","assets/MonthBlocksCanvas-wRMeco9R.js","assets/NutritionistScreen-C8b0_VZQ.js","assets/PriceNotes-03iZlqA1.js","assets/RationBody-sWLNZzpW.js","assets/RingCanvas-DJLmHbOJ.js","assets/SettingsPage-D2i96b0s.js","assets/TelegramGuestAccount-DvRPJdrz.js","assets/TrendWallCanvas-Dv_Ymtq-.js","assets/WeekBarsCanvas-DIiZuFEe.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-DSjV43XC.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-Dauw0sA-.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-Dv_cVBN6.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-Bh1n0IDb.js","assets/formatWeekTitle-lNHL5kmh.js","assets/goalSheet-DUvQBpii.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-BYNZM2s6.js","assets/index-BvKl9nhT.css","assets/joinedBans-D4RC2iGl.js","assets/monthDays-DTlE7ftD.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-C8psx8F0.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-BTYS0tNd.js","assets/segmentedControl-4XvHPveo.js","assets/startDemo-D0QfTV-0.js","assets/translateDemo-B_SxB6Iw.js","assets/ukrainianTranslations-DCOMBBHZ.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-CQNhjyU1.js","assets/useRegions-BgUUL6qs.js"], "kcalm-shell-5eee17d5426e5ff0");
