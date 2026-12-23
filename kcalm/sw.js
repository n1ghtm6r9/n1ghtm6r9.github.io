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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-BYzGhSOq.js","assets/BodyScreen-XW8klbOa.js","assets/CalendarScreen-nV6eSXK4.js","assets/CatalogScreen-Bwg7o3tP.js","assets/MacroCubesCanvas-CY1Vj4II.js","assets/MonthBlocksCanvas-B7Dcz3Dm.js","assets/NutritionistScreen-DOWQhSEy.js","assets/PriceNotes-BZZChtrx.js","assets/RationBody-dPMF6Dop.js","assets/RingCanvas-B3DaHGF7.js","assets/SettingsPage-CNEtVNsB.js","assets/TelegramGuestAccount-CvYCukgN.js","assets/TrendWallCanvas-z5fUQvjf.js","assets/WeekBarsCanvas-0iBph2mA.js","assets/bodyValueText-YTCKUzcq.js","assets/dayTower-BN4SDWm-.js","assets/demoDiaryOf-Dkn2Jppm.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-C1wdyJhk.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-DbZOvYWq.js","assets/formatWeekTitle-CoX5hmnC.js","assets/goalSheet-CSnfcus6.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/index-BKkWm2t-.js","assets/index-BixJvhk_.css","assets/isOneOf-CD2_Bb3L.js","assets/monthDays-WB0K4ob6.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-ml8u_AGr.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-CXPmuSLO.js","assets/segmentedControl-INs9nPwl.js","assets/startDemo-Be0pmb81.js","assets/translateDemo-C_Jqk90f.js","assets/ukrainianTranslations-CL6se4yz.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-DZIv8ceH.js","assets/useRegions-BqqVoz9k.js"], "kcalm-shell-abcdeebe959057b7");
