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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-WhbH_HfH.js","assets/BodyScreen-W4dkTKbo.js","assets/CalendarScreen-7ow1wU9Y.js","assets/CatalogScreen-BSal7Bv-.js","assets/MacroCubesCanvas-B1YXMdgJ.js","assets/MonthBlocksCanvas-DoK-Khu3.js","assets/NutritionistScreen-DDsW_PoR.js","assets/PriceNotes-B3caJOCQ.js","assets/RationBody-DBzc7eAI.js","assets/RingCanvas-BxWnUTLB.js","assets/SettingsPage-D5xiawJ4.js","assets/TelegramGuestAccount-CPjHsDi2.js","assets/TrendWallCanvas-Cn8QDk9S.js","assets/WeekBarsCanvas-B_P_hzhz.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-UTdMgBZI.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-C69aezaw.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-BXM5_WGS.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-DRJrjpTH.js","assets/formatWeekTitle-DYT2Um44.js","assets/goalSheet-D_M3HspO.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-BAVj8bXh.js","assets/index-BYreMxgc.css","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-CE3WcRB1.js","assets/monthDays-UlILihPY.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-DjiVNQea.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-DKBYOkPf.js","assets/segmentedControl-Cko5ojFQ.js","assets/startDemo-CT_3gcD1.js","assets/translateDemo-Dop-H1hi.js","assets/ukrainianTranslations-DnV6iRZ6.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-BPsfeSpN.js","assets/useRegions-QWENKTzq.js"], "kcalm-shell-cb00c5de7269adb5");
