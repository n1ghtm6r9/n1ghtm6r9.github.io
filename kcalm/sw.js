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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-T8WJf2UG.js","assets/BodyScreen-BE9PRsfv.js","assets/CalendarScreen-CpOERXME.js","assets/CatalogScreen-CbnmaRQs.js","assets/MacroCubesCanvas-BICNlnNS.js","assets/MonthBlocksCanvas-BQ_7fAJG.js","assets/NutritionistScreen-Cykgf6Ug.js","assets/PriceNotes-76hgvxOB.js","assets/RationBody-CLOxYAX-.js","assets/RingCanvas-CL_yHnnp.js","assets/SettingsPage-B7lU5NWs.js","assets/TelegramGuestAccount-BzcN9H-L.js","assets/TrendWallCanvas-CQ_fBXo2.js","assets/WeekBarsCanvas-B7gEB8gf.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-CxE_lwYe.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-BHla_jG5.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-D6lJvIjR.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-jZxa5cId.js","assets/formatWeekTitle-D7Gas8ju.js","assets/goalSheet-7EWaMuFd.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-BYreMxgc.css","assets/index-DGhGpMHY.js","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-BN2BXRAl.js","assets/monthDays-CcLl-G7i.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-KM1Jy-yl.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-KBZmMVje.js","assets/segmentedControl-Dy4uDm7U.js","assets/startDemo-f-8wybE6.js","assets/translateDemo-CWyeYl0J.js","assets/ukrainianTranslations-3wWap5Dh.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-IGJfGKuM.js","assets/useRegions-D7tTu22c.js"], "kcalm-shell-ebcfc270a06adb9e");
