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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-5QTNuIu9.js","assets/BodyScreen-CkYb3dp8.js","assets/CalendarScreen-Ddubh-l7.js","assets/CatalogScreen-CkX0HBCY.js","assets/MacroCubesCanvas-C48VVTgq.js","assets/MonthBlocksCanvas-BL-JwxJO.js","assets/NutritionistScreen-Di4YrhI6.js","assets/PriceNotes-TXnJlPrZ.js","assets/RationBody-DPgmVn3M.js","assets/RingCanvas-XB3HSZ_z.js","assets/SettingsPage-BmxOQjHi.js","assets/TelegramGuestAccount-C5mbRZVB.js","assets/TrendWallCanvas-BnqsHyS1.js","assets/WeekBarsCanvas-DuhxM_nr.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-CBKEuI7H.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-Zfks3-Vt.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-D6lJvIjR.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-BUKvlvYK.js","assets/formatWeekTitle-BkM8YDOX.js","assets/goalSheet-DHALuiNI.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-BYreMxgc.css","assets/index-C06bg6at.js","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-DXOrPUNx.js","assets/monthDays-Cl8Vz2OA.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-fXeZtk_i.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-KBZmMVje.js","assets/segmentedControl-ClTtbUYc.js","assets/startDemo-ryVKdNy8.js","assets/translateDemo-DbVjp2Gq.js","assets/ukrainianTranslations-3wWap5Dh.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-C8y2rhn6.js","assets/useRegions-SVfLoutU.js"], "kcalm-shell-d59b176d798e914a");
