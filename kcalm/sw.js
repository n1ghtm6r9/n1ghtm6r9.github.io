((shell, cacheName) => {
  const CACHE_PREFIX = 'kcalm-shell-';
  const NETWORK_LIMIT_MS = 4000;
  const urlOf = (file) => new URL(file, self.registration.scope).href;
  const scopePath = new URL(self.registration.scope).pathname;
  const index = urlOf('index.html');
  const stored = new Set(shell.map(urlOf));
  const lookup = (request) => caches.match(request, { cacheName, ignoreVary: true });

  const storeShell = async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(shell.map((file) => new Request(file, { cache: file.startsWith('assets/') ? 'default' : 'reload' })));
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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-CbQLQvrN.js","assets/BodyScreen-C4FUw7Zx.js","assets/CalendarScreen-CfGsZPHO.js","assets/CatalogScreen-DQS6icw2.js","assets/MacroCubesCanvas-BuN2Qahv.js","assets/MonthBlocksCanvas-BoaVkdSW.js","assets/PriceNotes-Bh2RBfO5.js","assets/RationBody-B8CogbOs.js","assets/RingCanvas-CAD3Ey-t.js","assets/SettingsPage-BymKB_Wo.js","assets/TrendWallCanvas-Dql1IiUh.js","assets/WeekBarsCanvas-BDU-FpVS.js","assets/dayTower-CbIXt6Vk.js","assets/demoDiaryOf-DxuWnHVU.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-BRCebhGI.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-DTk4adnZ.js","assets/formatWeekTitle-BvXsXCf6.js","assets/goalSheet-_mydnCok.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/index-2z3MZIiJ.js","assets/index-c3zogRC7.css","assets/monthDays-NPHvza0Q.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-C_2_ETcv.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-CI3auACu.js","assets/segmentedControl-CbDuYbms.js","assets/startDemo-BCIIUv2r.js","assets/translateDemo-Bs-UQjnn.js","assets/ukrainianTranslations-CnMsquJV.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-ChRMtG5m.js","assets/useRegions-Dckkb4en.js"], "kcalm-shell-a0943057031d512f");
