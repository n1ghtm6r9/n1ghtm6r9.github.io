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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-CfOodLUf.js","assets/BodyScreen-7JsUEvr-.js","assets/CalendarScreen-BFSKYxT-.js","assets/CatalogScreen-Dfp9A4uU.js","assets/MacroCubesCanvas-P6OK-Dpj.js","assets/MonthBlocksCanvas-BKMWjbhJ.js","assets/NutritionistScreen-BdXGkobF.js","assets/PriceNotes-BJR2WTBv.js","assets/RationBody-JRymDePI.js","assets/RingCanvas-B-8A4lsv.js","assets/SettingsPage-CjKx01j9.js","assets/TelegramGuestAccount-D_PecStp.js","assets/TrendWallCanvas-RVLDfvVa.js","assets/WeekBarsCanvas-CA_XxLbo.js","assets/bodyValueText-YTCKUzcq.js","assets/dayTower-5iKt86Yw.js","assets/demoDiaryOf-TjSEmHWf.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-BupJtap4.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-7zIxUsvY.js","assets/formatWeekTitle-CjkSMqqX.js","assets/goalSheet-BsysYDnv.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/index-B2WoUpoM.js","assets/index-BixJvhk_.css","assets/isOneOf-CD2_Bb3L.js","assets/monthDays-C-SfQl9r.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-DU_nVMq9.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-NBVzSd0i.js","assets/segmentedControl-Cu-yy5K6.js","assets/startDemo-BJmUjm7V.js","assets/translateDemo-CMuxVPr9.js","assets/ukrainianTranslations-BFVEblOg.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-DryB6jVe.js","assets/useRegions-N3Yi_je_.js"], "kcalm-shell-e917f2eaff31dc0e");
