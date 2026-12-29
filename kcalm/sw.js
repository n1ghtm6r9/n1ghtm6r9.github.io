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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-BYFf77a8.js","assets/BodyScreen-BJA5hAMP.js","assets/CalendarScreen-DcZypks3.js","assets/CatalogScreen-BD4NZGIb.js","assets/MacroCubesCanvas-Cy28Yffr.js","assets/MonthBlocksCanvas-CX7-oisY.js","assets/NutritionistScreen-CE6rYHzN.js","assets/PriceNotes-CJL1oElb.js","assets/RationBody-BnSwN2GS.js","assets/RingCanvas-BpJY50PA.js","assets/SettingsPage-Dv8WH5eD.js","assets/TelegramGuestAccount-DfOoQMIU.js","assets/TrendWallCanvas-iLM9znCL.js","assets/WeekBarsCanvas-DUQ88jLB.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-C6ye-22h.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-PSQvc140.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-DLbgURX9.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-BMyAOaPY.js","assets/formatWeekTitle-B7QuTiHe.js","assets/goalSheet-B7OPcqhY.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-BEB-V0i6.js","assets/index-DiDIFpk9.css","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-CIeOSqSc.js","assets/monthDays-BL73Ajt5.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-CiO7sweQ.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-BJSB-K-7.js","assets/segmentedControl-CMxNz11-.js","assets/startDemo-HW5polWM.js","assets/translateDemo-m4I1jY8_.js","assets/ukrainianTranslations-DsTyF4fr.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-Bp3-sC_K.js","assets/useRegions-DnN9KHvs.js"], "kcalm-shell-1e1a767b50de1b4b");
