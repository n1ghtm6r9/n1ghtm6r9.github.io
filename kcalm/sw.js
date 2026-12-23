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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-BGz32wav.js","assets/BodyScreen-CYnSaJL3.js","assets/CalendarScreen-CApTyHEC.js","assets/CatalogScreen-BIs7lMiv.js","assets/MacroCubesCanvas-BoZI-25V.js","assets/MonthBlocksCanvas-lT-EIalz.js","assets/NutritionistScreen-0PSg83JO.js","assets/PriceNotes-BEKtZlbf.js","assets/RationBody-CUl0KRhA.js","assets/RingCanvas-_ZpKMePp.js","assets/SettingsPage--glKBSHj.js","assets/TelegramGuestAccount-B04Efapy.js","assets/TrendWallCanvas-n6vObxfU.js","assets/WeekBarsCanvas-B5F2zklx.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-_g0LF0tS.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-DeutBPs5.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-DCxq75Ql.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-G1aPRL97.js","assets/formatWeekTitle-B8iKbnzK.js","assets/goalSheet-CoxPurcL.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-BYreMxgc.css","assets/index-vN7Oxhvq.js","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-DGLM1d0e.js","assets/monthDays-BDurAJiR.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-O5Sgi0VO.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-CnCGzLh0.js","assets/segmentedControl-DuHLlgWQ.js","assets/startDemo-BCRCNk-h.js","assets/translateDemo-YAzT6TTY.js","assets/ukrainianTranslations-Ust2itaT.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-CIhOdF20.js","assets/useRegions-6fPYoLA2.js"], "kcalm-shell-a00d9790ddd337fb");
