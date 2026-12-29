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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-B0Vvc_qB.js","assets/BodyScreen-U0UO6dI7.js","assets/CalendarScreen-BRFDJ5ec.js","assets/CatalogScreen-CXBUPKAr.js","assets/MacroCubesCanvas-CcJJ4u8M.js","assets/MonthBlocksCanvas-tN-WMxyA.js","assets/NutritionistScreen-DAlvJtsJ.js","assets/PriceNotes-DNwIV5gu.js","assets/RationBody-D72TOkUn.js","assets/RingCanvas-y7afEJ9s.js","assets/SettingsPage-C2tvF96A.js","assets/TelegramGuestAccount-CQKpuU-w.js","assets/TrendWallCanvas-Dqk3-cc1.js","assets/WeekBarsCanvas-BTePLIds.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-Cw5ErCMf.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-BrZLkLIx.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-DlO53XVn.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-BSW471Qy.js","assets/formatWeekTitle-CurB0UaL.js","assets/goalSheet-CzNZmDc3.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index--iYYs8pV.js","assets/index-CrtYu_ID.css","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-CeKNiR-Z.js","assets/monthDays-BoiOM_Yc.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-dtBTKTPX.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-vBVFdkeL.js","assets/segmentedControl-kLRN2lKP.js","assets/startDemo-CwZTg0UT.js","assets/translateDemo-BMvP2UDf.js","assets/ukrainianTranslations-DUpyBl_F.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-DmJAEgop.js","assets/useRegions-CxXjHcVI.js"], "kcalm-shell-534559117b18100b");
