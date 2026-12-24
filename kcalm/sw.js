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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-RKvYdbq3.js","assets/BodyScreen-Bjqolb2w.js","assets/CalendarScreen-lUSpNW-f.js","assets/CatalogScreen-YzBiboKR.js","assets/MacroCubesCanvas-DklirGfx.js","assets/MonthBlocksCanvas-CaKZH1u5.js","assets/NutritionistScreen-BqgvM1Bq.js","assets/PriceNotes-D5Et5Fym.js","assets/RationBody-CcUfDA6d.js","assets/RingCanvas-CaQRHpeK.js","assets/SettingsPage-C95Zefms.js","assets/TelegramGuestAccount-Czyc5EVq.js","assets/TrendWallCanvas-DNEXztwg.js","assets/WeekBarsCanvas-By7wpYxT.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-CD3MLVTt.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-B20OawTJ.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-CwVruPXF.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-C0ZawQeu.js","assets/formatWeekTitle-DeggxQz6.js","assets/goalSheet-DsrUZDdp.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-01MtLVfC.js","assets/index-BA0_plG_.css","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-mtMV4o1F.js","assets/monthDays-Ck657QjA.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-BEV_ACHQ.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-COMVqL0r.js","assets/segmentedControl-CaHxVNdu.js","assets/startDemo-DnXb-2Jl.js","assets/translateDemo-Bw9CkvwQ.js","assets/ukrainianTranslations-BakNKBAo.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-CUpn9kbS.js","assets/useRegions-C3ihtH8C.js"], "kcalm-shell-dc7875f7ce179771");
