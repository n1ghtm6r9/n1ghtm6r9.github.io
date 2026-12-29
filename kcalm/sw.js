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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-BS4zgQTv.js","assets/BodyScreen-We9LdPza.js","assets/CalendarScreen-B4iWaXl3.js","assets/CatalogScreen-CNtLe2ON.js","assets/MacroCubesCanvas-kYI9fypW.js","assets/MonthBlocksCanvas-ypCyiptB.js","assets/NutritionistScreen-CNWGuQ9z.js","assets/PriceNotes-kk_uLi2d.js","assets/RationBody-DAhJ5et2.js","assets/RingCanvas-BVSkSq-I.js","assets/SettingsPage-D1d8cOZ_.js","assets/TelegramGuestAccount-CeRq5Zu9.js","assets/TrendWallCanvas-D87sPWrJ.js","assets/WeekBarsCanvas-V6WCyNcW.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-BsWYQy4p.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-RPFDGnOx.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-lvuQY6QP.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-D3PCRjU7.js","assets/formatWeekTitle-o_D1wSd5.js","assets/goalSheet-BjycowMi.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-BtvdAGO9.css","assets/index-D76SUNfm.js","assets/joinedBans-CJlzOU7y.js","assets/monthDays-B3Kw6woI.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-JoxzmQL5.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-CqkF-9gV.js","assets/segmentedControl-CWT_S4-8.js","assets/startDemo-D_av0tJE.js","assets/translateDemo-lRb5plCz.js","assets/ukrainianTranslations-BN0ZA3Sz.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-BgIEW7o-.js","assets/useRegions-DPeYpJeh.js"], "kcalm-shell-3154a38898149d7f");
