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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-B4gEJgTa.js","assets/BodyScreen-D6fK7X-r.js","assets/CalendarScreen-BM2JWvfy.js","assets/CatalogScreen-itdkZx2U.js","assets/MacroCubesCanvas-Ci_eZ2Y0.js","assets/MonthBlocksCanvas-qcyT_nuu.js","assets/NutritionistScreen-VogxVmBy.js","assets/PriceNotes-DqC8x7P6.js","assets/RationBody-BJvS6NwF.js","assets/RingCanvas-aO8hZjk7.js","assets/SettingsPage-CVG1sO1X.js","assets/TelegramGuestAccount-C5uEYy3i.js","assets/TrendWallCanvas-ZI68L2t_.js","assets/WeekBarsCanvas-CXZL0QCf.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-DK-1jQRa.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-DTvCwGe4.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-BXM5_WGS.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-DSxC2Ia1.js","assets/formatWeekTitle-f_xwwjWK.js","assets/goalSheet-DlMF9GrX.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-BYreMxgc.css","assets/index-CHmx_CwG.js","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-DNYrOExj.js","assets/monthDays-Dw8eT_vQ.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-S5TAu92M.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-DKBYOkPf.js","assets/segmentedControl-BNrO2fEQ.js","assets/startDemo-BrUwWkn5.js","assets/translateDemo-YWPyDEHB.js","assets/ukrainianTranslations-DnV6iRZ6.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-B54pXRqn.js","assets/useRegions-D7AuwIWT.js"], "kcalm-shell-4a13f1e3a8f2c10d");
