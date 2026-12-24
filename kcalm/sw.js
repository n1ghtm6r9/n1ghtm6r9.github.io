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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-E1iYvkgh.js","assets/BodyScreen-jRtQVT9f.js","assets/CalendarScreen-BpYcMBKn.js","assets/CatalogScreen-DF2G-7ED.js","assets/MacroCubesCanvas-MuSVA15k.js","assets/MonthBlocksCanvas-DKpOoj03.js","assets/NutritionistScreen-Dxm9Pa-w.js","assets/PriceNotes-DQRBdNwt.js","assets/RationBody-tl7VV6VZ.js","assets/RingCanvas-CLtCh8Vm.js","assets/SettingsPage-BHtS_bIq.js","assets/TelegramGuestAccount-BdqqN7Hq.js","assets/TrendWallCanvas-gD9qCcoH.js","assets/WeekBarsCanvas-3rHkw4qf.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-EjO0gdwG.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-DIvPbNVf.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-CwVruPXF.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-cEqfmDGA.js","assets/formatWeekTitle-BGT9KCZe.js","assets/goalSheet-8WmxTWrl.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-C2oFydZk.js","assets/index-DkM_exV_.css","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-Bgsieg-J.js","assets/monthDays-7Nj48j2v.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-CoNOIZG5.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-COMVqL0r.js","assets/segmentedControl-BK1QDVYi.js","assets/startDemo-DLlI4s64.js","assets/translateDemo-dxukHkca.js","assets/ukrainianTranslations-BakNKBAo.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-B-bsSi0N.js","assets/useRegions-BTZfqBml.js"], "kcalm-shell-3ad3c8b7876f73d1");
