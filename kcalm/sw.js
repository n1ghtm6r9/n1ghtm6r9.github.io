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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-DSPjoV9j.js","assets/BodyScreen-MlQSH3LI.js","assets/CalendarScreen-DWtu83Tu.js","assets/CatalogScreen-BYy6fR0q.js","assets/MacroCubesCanvas-Cde7LOht.js","assets/MonthBlocksCanvas-BLqmD5Ek.js","assets/NutritionistScreen-DUlsPB9F.js","assets/PriceNotes-Dc_FPbO1.js","assets/RationBody-Bwrc9RnL.js","assets/RingCanvas-C1W3BXYh.js","assets/SettingsPage-COYVOM7c.js","assets/TelegramGuestAccount-fECQZ3UO.js","assets/TrendWallCanvas-uXMWi4sP.js","assets/WeekBarsCanvas-Cn3-BBwC.js","assets/bodyValueText-YTCKUzcq.js","assets/dayTower-DaTxCFoN.js","assets/demoDiaryOf-CDCeDhZ9.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-Bl2ZaPny.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-D8OlTCpy.js","assets/formatWeekTitle-D3zwbnbr.js","assets/goalSheet-DvodsPKR.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/index-BixJvhk_.css","assets/index-hS60IYSr.js","assets/isOneOf-CD2_Bb3L.js","assets/monthDays-BXu6sLiQ.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-2UfBaAAr.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-C4F6I-gG.js","assets/segmentedControl-CFckmERl.js","assets/startDemo-DH7nQ8sL.js","assets/translateDemo-BrHPXLRz.js","assets/ukrainianTranslations-hn85Elyn.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-CYNiT0aU.js","assets/useRegions-DlRP_p7C.js"], "kcalm-shell-d1a7ea9b8a5bd1c0");
