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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-DhoOZ21x.js","assets/BodyScreen-3J2y7423.js","assets/CalendarScreen-CiYxAslo.js","assets/CatalogScreen-DjsVW1-d.js","assets/MacroCubesCanvas-DtxyYNUi.js","assets/MonthBlocksCanvas-BlABHo90.js","assets/NutritionistScreen-BKLs0oHN.js","assets/PriceNotes-CYNGS8_P.js","assets/RationBody-BPDZRl5K.js","assets/RingCanvas-BJEzwaJp.js","assets/SettingsPage-B09wUf1X.js","assets/TelegramGuestAccount-K36kje2Q.js","assets/TrendWallCanvas-DkOeeutC.js","assets/WeekBarsCanvas-CDrt5aNM.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-_CYAIISJ.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-CBl4am9F.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-Dv_cVBN6.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-Da_sGBbV.js","assets/formatWeekTitle-EyQTktP5.js","assets/goalSheet-DUGQ4qPX.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-BkFu3nwD.css","assets/index-JV1x0cWC.js","assets/joinedBans-DKGMCxX8.js","assets/monthDays-DVoutgOB.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-JsjhLOMa.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-BTYS0tNd.js","assets/segmentedControl-ftOPH3mS.js","assets/startDemo-CLVs-qXj.js","assets/translateDemo-D7EhO2Wy.js","assets/ukrainianTranslations-DCOMBBHZ.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-Deyd9h-e.js","assets/useRegions-CIMk3Frs.js"], "kcalm-shell-385ac8d4cc7a6219");
