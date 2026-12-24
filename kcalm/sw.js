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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-CEIAhHnh.js","assets/BodyScreen-B3xiP9mH.js","assets/CalendarScreen-BhEoJ7tj.js","assets/CatalogScreen-2ed2HcXa.js","assets/MacroCubesCanvas-CJEWkBB5.js","assets/MonthBlocksCanvas-DeXYs2Lw.js","assets/NutritionistScreen-CaCXk8fi.js","assets/PriceNotes-BnVDPteT.js","assets/RationBody-uW00evax.js","assets/RingCanvas-ut89OTGZ.js","assets/SettingsPage-DvZaHjcW.js","assets/TelegramGuestAccount-Crsrl6np.js","assets/TrendWallCanvas-CTuve8w2.js","assets/WeekBarsCanvas-C0gg4B1R.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-B6W2-ljc.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-BmScVAHr.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-D6lJvIjR.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-CnMNewiH.js","assets/formatWeekTitle-BnZGiHr2.js","assets/goalSheet-DibU8EVq.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-BYreMxgc.css","assets/index-D_6jJHms.js","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-CQojAcqG.js","assets/monthDays-OGSOHit8.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-MMfjN0Pc.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-KBZmMVje.js","assets/segmentedControl-DmG6vP0F.js","assets/startDemo-CDKy1MUl.js","assets/translateDemo-X-y0nRWP.js","assets/ukrainianTranslations-3wWap5Dh.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-BY34xEqB.js","assets/useRegions-BCAlKlJw.js"], "kcalm-shell-de12e1d9998c0528");
