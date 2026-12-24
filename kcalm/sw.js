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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-vXC9aIJG.js","assets/BodyScreen-Dr85EuJ6.js","assets/CalendarScreen-CYHwee2R.js","assets/CatalogScreen-DhU7o3jR.js","assets/MacroCubesCanvas-bjwQbTbP.js","assets/MonthBlocksCanvas-TSfw1H86.js","assets/NutritionistScreen-BhQT1pX6.js","assets/PriceNotes-DnQA7CSt.js","assets/RationBody-CYJGV7jA.js","assets/RingCanvas-Dlqd3gpU.js","assets/SettingsPage-DlMamJyy.js","assets/TelegramGuestAccount-DfVQno0S.js","assets/TrendWallCanvas-CFIJV0Hn.js","assets/WeekBarsCanvas-sA0CaK4h.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-C-M4mcVm.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-D6ngOsFb.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-D6lJvIjR.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-hXhi56o0.js","assets/formatWeekTitle-DRgBoPbC.js","assets/goalSheet-D_3cwI7l.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-B0Et5gg5.js","assets/index-BYreMxgc.css","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-DrGgfryZ.js","assets/monthDays-AzknRH29.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-DMFXs-Op.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-KBZmMVje.js","assets/segmentedControl-DBIz1wHM.js","assets/startDemo-B_plPANa.js","assets/translateDemo-B2mdJ_e4.js","assets/ukrainianTranslations-3wWap5Dh.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-DrIFsZ9C.js","assets/useRegions-2jcbJwTs.js"], "kcalm-shell-18e7cce224c2d8b2");
