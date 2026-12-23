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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-jJJzV4sN.js","assets/BodyScreen-Dj3aVqKr.js","assets/CalendarScreen-Ow81-EWS.js","assets/CatalogScreen-E-XX5r1t.js","assets/MacroCubesCanvas-CcB3m3nx.js","assets/MonthBlocksCanvas-Wzewx1O3.js","assets/NutritionistScreen-DWEzC_zQ.js","assets/PriceNotes-WH6nJ50Y.js","assets/RationBody-EpfSmwmi.js","assets/RingCanvas-DLGyRbZG.js","assets/SettingsPage-pY5A73Qa.js","assets/TelegramGuestAccount-CDZYLR7U.js","assets/TrendWallCanvas-EWSDLpM_.js","assets/WeekBarsCanvas-BSEIxoFn.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-1rD0R_kr.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-CGXRvlsT.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-EM18fUGZ.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-B5cwLVwj.js","assets/formatWeekTitle-JexgTX4S.js","assets/goalSheet-D6AT3O7o.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-BYreMxgc.css","assets/index-DSRA-p4B.js","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-C4SyNEYD.js","assets/monthDays-BGzX6Qbs.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-jieHPSso.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-yXY3S3tn.js","assets/segmentedControl-BgWi7ZVJ.js","assets/startDemo-BnDFl_td.js","assets/translateDemo--u4Q9uMj.js","assets/ukrainianTranslations-D_q3syM4.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-CLPElVlt.js","assets/useRegions-BaMBGSPv.js"], "kcalm-shell-e74517c462877d06");
