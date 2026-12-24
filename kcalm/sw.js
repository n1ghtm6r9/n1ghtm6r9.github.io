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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-CVPJYI_1.js","assets/BodyScreen-wUznTgFa.js","assets/CalendarScreen-Q-38E-2j.js","assets/CatalogScreen-CdhYcduS.js","assets/MacroCubesCanvas-CKZ7AnqK.js","assets/MonthBlocksCanvas-Cscw2uuR.js","assets/NutritionistScreen-B1INUa41.js","assets/PriceNotes-Dhu7xN5A.js","assets/RationBody-CvOJpLc9.js","assets/RingCanvas-Cf8qbihL.js","assets/SettingsPage-B3X0kgk3.js","assets/TelegramGuestAccount-pLCi7oqW.js","assets/TrendWallCanvas-hPUMLb-F.js","assets/WeekBarsCanvas-Ci-BcaIN.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-zGGE9gaN.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-IEzvAtx-.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-D6lJvIjR.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-CBW3HjaW.js","assets/formatWeekTitle-BnZkr-Ig.js","assets/goalSheet-CmOWQWqh.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-BYreMxgc.css","assets/index-CWOUhQ0x.js","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-B6a33Ifs.js","assets/monthDays-B0dj9I5h.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-CTTRncpk.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-KBZmMVje.js","assets/segmentedControl-Bx8hnl_M.js","assets/startDemo-DZviUlTu.js","assets/translateDemo-CWmEnncl.js","assets/ukrainianTranslations-3wWap5Dh.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-Ci0i-SVW.js","assets/useRegions-B4Ia9V6B.js"], "kcalm-shell-bea8b4fc1a75803f");
