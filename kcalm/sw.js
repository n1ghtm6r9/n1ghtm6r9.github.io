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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-8A7zBhZy.js","assets/BodyScreen-CoczUKzH.js","assets/CalendarScreen-Dk2lgD76.js","assets/CatalogScreen-CsNOUZV3.js","assets/MacroCubesCanvas-1ghfyECM.js","assets/MonthBlocksCanvas-CdE6DukE.js","assets/NutritionistScreen-B27M8DAv.js","assets/PriceNotes-Cwg9Kil6.js","assets/RationBody-BbAP18TF.js","assets/RingCanvas-B1LwZaKY.js","assets/SettingsPage-_GpSs80p.js","assets/TelegramGuestAccount-cbEkmApf.js","assets/TrendWallCanvas-DOlSaery.js","assets/WeekBarsCanvas-BjYvqDly.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-DS3Pix5f.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-QxKkt3dI.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-Dv_cVBN6.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-havyF7Jx.js","assets/formatWeekTitle-CEMBSY8J.js","assets/goalSheet-CHkgJACD.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-B1CjYyCX.js","assets/index-wMHu8fTy.css","assets/joinedBans-C4sIilsz.js","assets/monthDays-IUEz607M.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-DUnsxT86.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-BTYS0tNd.js","assets/segmentedControl-o0DW3vO-.js","assets/startDemo-Duv2kihN.js","assets/translateDemo--x-lwaKw.js","assets/ukrainianTranslations-DCOMBBHZ.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-qYkz1vDP.js","assets/useRegions-ClTUTVgQ.js"], "kcalm-shell-3c702b0f0d963aca");
