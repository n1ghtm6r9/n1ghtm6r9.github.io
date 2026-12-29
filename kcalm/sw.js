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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-DMs7wmQS.js","assets/BodyScreen-CwxDM7ve.js","assets/CalendarScreen-UDa9lz-T.js","assets/CatalogScreen-0nxKREVh.js","assets/MacroCubesCanvas-BrdtU5SB.js","assets/MonthBlocksCanvas--qwky8hL.js","assets/NutritionistScreen-BwJxqaE-.js","assets/PriceNotes-DYVKw4oE.js","assets/RationBody-CMBcZ347.js","assets/RingCanvas-B9G6cUMf.js","assets/SettingsPage-BdTU1I1L.js","assets/TelegramGuestAccount-DkORwkJf.js","assets/TrendWallCanvas-CwwPLSD6.js","assets/WeekBarsCanvas-p4wbbZyY.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-Z5iVZwR1.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-DyBaZWSZ.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-DLbgURX9.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-CXGLVIqm.js","assets/formatWeekTitle-CchT30Ae.js","assets/goalSheet-BXghZ3Vk.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-DgourSbz.js","assets/index-DiDIFpk9.css","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-Cxzpv7Cb.js","assets/monthDays-D_dj50ye.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-Cg84a9pu.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-BJSB-K-7.js","assets/segmentedControl-CokxXkUc.js","assets/startDemo-Bxxl7i2f.js","assets/translateDemo-DQRIEMbs.js","assets/ukrainianTranslations-DsTyF4fr.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-Dx-1XW8L.js","assets/useRegions-C9uQF3gO.js"], "kcalm-shell-5f1ac503d783b98f");
