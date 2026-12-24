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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-DBvrLE7M.js","assets/BodyScreen-Bx0KvU3z.js","assets/CalendarScreen-B92BnZ0r.js","assets/CatalogScreen-Djx7Ln3_.js","assets/MacroCubesCanvas-BmazOW3k.js","assets/MonthBlocksCanvas-ufr2qc-h.js","assets/NutritionistScreen-npewOhs7.js","assets/PriceNotes-CfNFC1Fd.js","assets/RationBody-tOEXeWJs.js","assets/RingCanvas-D24a19Zs.js","assets/SettingsPage-CKP9q3Cv.js","assets/TelegramGuestAccount-VAZ5D8a7.js","assets/TrendWallCanvas-B3OWPKG-.js","assets/WeekBarsCanvas-DWCqtiZk.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-BX-8pMp6.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-C8vTImi8.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-D6lJvIjR.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-CyLM9_CN.js","assets/formatWeekTitle-wKnSNjYU.js","assets/goalSheet-DAxmntXj.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-BYreMxgc.css","assets/index-CSv_j-zD.js","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-DmjbAJdN.js","assets/monthDays-DmtP_uDc.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-DaAGQ-ho.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-KBZmMVje.js","assets/segmentedControl-CtPPFiU9.js","assets/startDemo-CXBTiqKp.js","assets/translateDemo-zZAPmlzT.js","assets/ukrainianTranslations-3wWap5Dh.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-CSuGe__q.js","assets/useRegions-CQxUGkfd.js"], "kcalm-shell-6c8e5f95e6c59207");
