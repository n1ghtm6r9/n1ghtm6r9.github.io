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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-CxI5cr_3.js","assets/BodyScreen-CGdz4Iti.js","assets/CalendarScreen-BkSQSzK0.js","assets/CatalogScreen-gdX6v5QB.js","assets/MacroCubesCanvas-B-_sWTI4.js","assets/MonthBlocksCanvas-ByE2vO1V.js","assets/NutritionistScreen-D_rOv4eC.js","assets/PriceNotes-aN5sdKxA.js","assets/RationBody-DlMFDgD-.js","assets/RingCanvas-DDmimlaK.js","assets/SettingsPage-BcF5e5gi.js","assets/TelegramGuestAccount-Lj8-x0mF.js","assets/TrendWallCanvas-okeuo6ku.js","assets/WeekBarsCanvas-DjNWscMz.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-B9ImKurM.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-DExlDUgz.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-D6lJvIjR.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-rzWzgU5x.js","assets/formatWeekTitle-CXiWap8R.js","assets/goalSheet-BEFDJs2e.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-BYreMxgc.css","assets/index-ZRhgAVu6.js","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-BfEkbd0W.js","assets/monthDays-B2k0zmQS.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-Da1yOELB.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-KBZmMVje.js","assets/segmentedControl-DsxV7dX2.js","assets/startDemo-B7UL4xAw.js","assets/translateDemo-CW65rYrf.js","assets/ukrainianTranslations-3wWap5Dh.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-CKbAg0ZJ.js","assets/useRegions-Ct7djcGh.js"], "kcalm-shell-a32c94c8701f5a4a");
