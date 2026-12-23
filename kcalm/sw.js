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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-6AMfuIVy.js","assets/BodyScreen-lKtwXIdg.js","assets/CalendarScreen-Dj4MxaYH.js","assets/CatalogScreen-DeSSsOp2.js","assets/MacroCubesCanvas-BpxQo-fy.js","assets/MonthBlocksCanvas-oE-k07JO.js","assets/NutritionistScreen-EOhw1Nxw.js","assets/PriceNotes-QM3MBXxo.js","assets/RationBody-UVdmCVAK.js","assets/RingCanvas-Bj5cQR8q.js","assets/SettingsPage-BvTuC4bI.js","assets/TelegramGuestAccount-DmjocxHB.js","assets/TrendWallCanvas-BJiKon8H.js","assets/WeekBarsCanvas-BAMN8g_K.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-XTdbIFXM.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-Br4pPo7S.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-EM18fUGZ.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-DY-Mvs1O.js","assets/formatWeekTitle-6IJorjx7.js","assets/goalSheet-DUSTD6xS.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-BYreMxgc.css","assets/index-mR7uMrxK.js","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-7PEvRxRJ.js","assets/monthDays-BJ3ZinlT.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-DsutDm8K.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-yXY3S3tn.js","assets/segmentedControl-KSV9TyRG.js","assets/startDemo-DsIz6dxe.js","assets/translateDemo-DqLhU_Gh.js","assets/ukrainianTranslations-D_q3syM4.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-DM_8iUrM.js","assets/useRegions-IGdldpMN.js"], "kcalm-shell-7176bea5960bf7ba");
