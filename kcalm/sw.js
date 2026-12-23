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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-DdBLW-ki.js","assets/BodyScreen-BK-d2Ilw.js","assets/CalendarScreen-Da27vqgF.js","assets/CatalogScreen-B6IiaDV4.js","assets/MacroCubesCanvas-BJIO3ESh.js","assets/MonthBlocksCanvas-B8l0dpPj.js","assets/NutritionistScreen-AaHyMHVu.js","assets/PriceNotes-DNvf0LxR.js","assets/RationBody-VuGK0NYw.js","assets/RingCanvas-DHZb37fY.js","assets/SettingsPage-DdNMw9Pk.js","assets/TelegramGuestAccount-CIx_dIUr.js","assets/TrendWallCanvas--GZwqsN1.js","assets/WeekBarsCanvas-DLxL_T92.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-Dfcfef1Z.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-r56tWnzl.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-BXM5_WGS.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-DWdOQ--0.js","assets/formatWeekTitle-BhbyGQ0R.js","assets/goalSheet-DIevkmle.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-R2Fvf-Hs.css","assets/index-Rgl4lcex.js","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-aIirK4ZF.js","assets/monthDays-vg4brWBo.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-Bqxy2Gu1.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-DKBYOkPf.js","assets/segmentedControl-B42trOp3.js","assets/startDemo-C4dLrOf4.js","assets/translateDemo-Cf93PFPm.js","assets/ukrainianTranslations-DnV6iRZ6.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-4LpNY_gO.js","assets/useRegions-Cgl2w9nr.js"], "kcalm-shell-9fe37787c883786c");
