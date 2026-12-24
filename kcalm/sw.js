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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-f1HhYUiy.js","assets/BodyScreen-DqG10aAy.js","assets/CalendarScreen-BABcoNgL.js","assets/CatalogScreen-tgF86t9b.js","assets/MacroCubesCanvas-D9kE_8Ev.js","assets/MonthBlocksCanvas-Bw29imP3.js","assets/NutritionistScreen-Dmt5ETWK.js","assets/PriceNotes-BPU0RRcs.js","assets/RationBody-C2rQM3Op.js","assets/RingCanvas-OCpV1XM3.js","assets/SettingsPage-DdOA7RD1.js","assets/TelegramGuestAccount-BlX8nPDS.js","assets/TrendWallCanvas-BLEyLjMy.js","assets/WeekBarsCanvas-C3z0wV2r.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-Dg47EWz9.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-Bo6d_idU.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-D6lJvIjR.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-CUzJMv8g.js","assets/formatWeekTitle-DoT9ujuy.js","assets/goalSheet-BpdGqvT9.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-BYreMxgc.css","assets/index-DClCfQVq.js","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-CuPaKCUn.js","assets/monthDays-BWLYb7vf.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-CxEBxcWo.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-KBZmMVje.js","assets/segmentedControl-Be3EkJsO.js","assets/startDemo-5zO_0BDA.js","assets/translateDemo-CrA3W0AR.js","assets/ukrainianTranslations-3wWap5Dh.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-Demcl2sV.js","assets/useRegions-CutO_qMk.js"], "kcalm-shell-2781e07033f01133");
