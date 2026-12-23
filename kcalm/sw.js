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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-DXnH4X4c.js","assets/BodyScreen-B8IlMbzl.js","assets/CalendarScreen-C4pYJF6Z.js","assets/CatalogScreen-CQU0YFq2.js","assets/MacroCubesCanvas-kstZ3Ovq.js","assets/MonthBlocksCanvas-BR7bXgcV.js","assets/NutritionistScreen-DM6fWzpL.js","assets/PriceNotes-T18lN3J6.js","assets/RationBody-CCUzov3D.js","assets/RingCanvas-BRMxdX8f.js","assets/SettingsPage-Dkh3uqeM.js","assets/TelegramGuestAccount-C0zZ2PYQ.js","assets/TrendWallCanvas-DcyBOKfi.js","assets/WeekBarsCanvas-VpGT4kKw.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-SJ8RfLob.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-DWIYcA2z.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-EM18fUGZ.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-Cd3YcAlm.js","assets/formatWeekTitle-DyJLhN1Z.js","assets/goalSheet-BvJScOB8.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-BYreMxgc.css","assets/index-DK08qePa.js","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-Chjrv9i0.js","assets/monthDays-CNCN4UsY.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-0xL44fMx.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-yXY3S3tn.js","assets/segmentedControl-CjHBMnEE.js","assets/startDemo-CywdMU3-.js","assets/translateDemo-mHXRcBCO.js","assets/ukrainianTranslations-D_q3syM4.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-CnR_0Gf-.js","assets/useRegions-B15YySKM.js"], "kcalm-shell-3d4f374054054a51");
