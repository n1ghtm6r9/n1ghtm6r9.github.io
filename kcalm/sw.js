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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-Fb5wXr1H.js","assets/BodyScreen-Bc57K69b.js","assets/CalendarScreen-DVo-MX66.js","assets/CatalogScreen-DBvssReN.js","assets/MacroCubesCanvas-B95od60H.js","assets/MonthBlocksCanvas-CfYO3SGd.js","assets/NutritionistScreen-Dm-vkxPH.js","assets/PriceNotes-BSNOwQN7.js","assets/RationBody-FQBy5dWI.js","assets/RingCanvas-w_3wOqtr.js","assets/SettingsPage-3PhEQubd.js","assets/TelegramGuestAccount-Bb3S7qzD.js","assets/TrendWallCanvas-CqMp8y7O.js","assets/WeekBarsCanvas-Rd3NC13W.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-DpZNBgsJ.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-DNXXlLhF.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-CRTrzmUL.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-O9tT_MjE.js","assets/formatWeekTitle-JYClQcN9.js","assets/goalSheet-63TBmo2T.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-CK2ZpSz1.js","assets/index-CrtYu_ID.css","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-D9r5ODNz.js","assets/monthDays-Crmq33bu.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-7tv7XXDm.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-Dpb6cvIv.js","assets/segmentedControl-CjL718ld.js","assets/startDemo-CPqY4KMv.js","assets/translateDemo-uQoKa4x1.js","assets/ukrainianTranslations-DyPtJHBs.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-BOaQH5Br.js","assets/useRegions-CCGRsC-5.js"], "kcalm-shell-2c21263e6e54b3ff");
