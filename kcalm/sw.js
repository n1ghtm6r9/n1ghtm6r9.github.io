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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-Bcmuz-ew.js","assets/BodyScreen-bt6XHS8x.js","assets/CalendarScreen-z9jeSIpj.js","assets/CatalogScreen-Df9TKXJg.js","assets/MacroCubesCanvas-CzR9bxff.js","assets/MonthBlocksCanvas-CgUiKFK2.js","assets/NutritionistScreen-DWZANJ-i.js","assets/PriceNotes-C7nfSGez.js","assets/RationBody-Cs2jBqQM.js","assets/RingCanvas-DzRK1jPp.js","assets/SettingsPage-CnoqcKO0.js","assets/TelegramGuestAccount-6LbBpl4Z.js","assets/TrendWallCanvas-DAqZEvPt.js","assets/WeekBarsCanvas-DJv1XGpJ.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-XAVctRQu.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-B_YOitM2.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-BXM5_WGS.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-fhYNKvas.js","assets/formatWeekTitle-V9jrI8Y9.js","assets/goalSheet-CBde9LIT.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-BYreMxgc.css","assets/index-Bru3O8T9.js","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-nd427BTM.js","assets/monthDays-DRSx0aGb.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-Dfgtt8fD.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-DKBYOkPf.js","assets/segmentedControl-Cr3mWSA1.js","assets/startDemo-BVQ7-uSx.js","assets/translateDemo-BVqNXmCp.js","assets/ukrainianTranslations-DnV6iRZ6.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-CqovHAdF.js","assets/useRegions-BIPy95_4.js"], "kcalm-shell-d78e2c3fd3e4c761");
