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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-H-xpaIuu.js","assets/BodyScreen-3KRE5-Vi.js","assets/CalendarScreen-CZLiTZxf.js","assets/CatalogScreen-D2h2h9dH.js","assets/MacroCubesCanvas--97oK_QL.js","assets/MonthBlocksCanvas-D30ojRiL.js","assets/NutritionistScreen-C854cv4Y.js","assets/PriceNotes-D-SirfzV.js","assets/RationBody-DYB5FuCd.js","assets/RingCanvas-DZ_9XiJv.js","assets/SettingsPage-BwmWzkFd.js","assets/TelegramGuestAccount-aT2v9rUf.js","assets/TrendWallCanvas-Bp-I2HTL.js","assets/WeekBarsCanvas-C2drXx_X.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-DroZ3A9r.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-DNCFvscc.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-Dv_cVBN6.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-9qzslk8k.js","assets/formatWeekTitle-S0u1PGxw.js","assets/goalSheet-DD_rskmk.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index--itGQEie.js","assets/index-BiboGZnF.css","assets/joinedBans-BAnRnM3i.js","assets/monthDays-DPf8NphQ.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-ChFw-Wrp.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-BTYS0tNd.js","assets/segmentedControl-OtRMyxJj.js","assets/startDemo-CSt6TLht.js","assets/translateDemo-BrHx6rlu.js","assets/ukrainianTranslations-DCOMBBHZ.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-BS4KNnKn.js","assets/useRegions-C9-KISZ7.js"], "kcalm-shell-ec84960618dd1d7b");
