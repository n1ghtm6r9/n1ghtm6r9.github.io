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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-BY4SyKJH.js","assets/BodyScreen-C4vqUyKQ.js","assets/CalendarScreen-B4PTFwZ1.js","assets/CatalogScreen-BDVAmOIB.js","assets/MacroCubesCanvas-Bmb2g8ix.js","assets/MonthBlocksCanvas-BKUW1rCS.js","assets/NutritionistScreen-BhKX2suz.js","assets/PriceNotes-ZlPKgqrB.js","assets/RationBody-Dz6ojaE8.js","assets/RingCanvas-Bap6Ry9y.js","assets/SettingsPage-BE05kq0H.js","assets/TelegramGuestAccount-DPqfpGUS.js","assets/TrendWallCanvas-ChDV4O9k.js","assets/WeekBarsCanvas-DJbvpntk.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-D4MaRtcJ.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-BCQWFFeu.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-D6lJvIjR.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-B_mO_urP.js","assets/formatWeekTitle-DrV8AIld.js","assets/goalSheet-BIXIg8e2.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-BYreMxgc.css","assets/index-Y4XSna0W.js","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-BD0k3TzX.js","assets/monthDays-po5mCfiA.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-l6nORb7r.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-KBZmMVje.js","assets/segmentedControl-iH1tF5QY.js","assets/startDemo-DA3dou5g.js","assets/translateDemo-BVy7p0ah.js","assets/ukrainianTranslations-3wWap5Dh.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-Vz4dr5-V.js","assets/useRegions-Crdt3c74.js"], "kcalm-shell-7a4e4ab8a37aa52d");
