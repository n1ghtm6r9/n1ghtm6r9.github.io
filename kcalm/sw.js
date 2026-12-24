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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-DnqRPYPH.js","assets/BodyScreen-Cq0EJVIQ.js","assets/CalendarScreen-RrhKBkH0.js","assets/CatalogScreen-DBXdW6zw.js","assets/MacroCubesCanvas-b7mI8CBO.js","assets/MonthBlocksCanvas-B_ebjLXT.js","assets/NutritionistScreen-xKcZSeuX.js","assets/PriceNotes-CUTVHavw.js","assets/RationBody-DqPmj1HJ.js","assets/RingCanvas-DX13Scon.js","assets/SettingsPage-CC2KoAYO.js","assets/TelegramGuestAccount-CI4MS00B.js","assets/TrendWallCanvas-vlnMrQ9C.js","assets/WeekBarsCanvas-aoVJ3pR4.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-CD5zvTO-.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-BKz2bhpn.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-DunivI4_.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-BmjyGFEg.js","assets/formatWeekTitle-yguw55LR.js","assets/goalSheet-Bsy2db78.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-5VqJy7hp.js","assets/index-BYreMxgc.css","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-C-cINvle.js","assets/monthDays-BwgAYd0J.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-Ddw3CJVH.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-BUL8_xyo.js","assets/segmentedControl-DE4tWPl6.js","assets/startDemo-Jbta1ONZ.js","assets/translateDemo-DCnAQouB.js","assets/ukrainianTranslations-DGLNqr8V.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-BZCVSa3Y.js","assets/useRegions-CMoW0qEw.js"], "kcalm-shell-74957954903e3072");
