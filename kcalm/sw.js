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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-YcJ17rDP.js","assets/BodyScreen-BWuvpz4I.js","assets/CalendarScreen-CohFa4Pq.js","assets/CatalogScreen-DYDAaWZF.js","assets/MacroCubesCanvas-B9ngoliZ.js","assets/MonthBlocksCanvas-DqFLWOcv.js","assets/NutritionistScreen-CA06mYgZ.js","assets/PriceNotes-cI89kkcQ.js","assets/RationBody-C-eoPPTp.js","assets/RingCanvas-CeuSJ_ni.js","assets/SettingsPage-otIN10Rw.js","assets/TelegramGuestAccount-BPjqpGnq.js","assets/TrendWallCanvas-Bh1VCSr4.js","assets/WeekBarsCanvas-BMCYNJqF.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-D98HGTpr.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-D-YBALJl.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-DCxq75Ql.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-nvYf9TBp.js","assets/formatWeekTitle-DewlURdm.js","assets/goalSheet-DJA6TkQN.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-B5nNu7p3.js","assets/index-BYreMxgc.css","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-C61q6lg8.js","assets/monthDays-KtTljB0V.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-V2UTykg2.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-CnCGzLh0.js","assets/segmentedControl-Cy-J4yq3.js","assets/startDemo-D2IdjoLO.js","assets/translateDemo-BD2P-_Cf.js","assets/ukrainianTranslations-Ust2itaT.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-58fdXepj.js","assets/useRegions-JAa-9jIc.js"], "kcalm-shell-f89c4c427ede5944");
