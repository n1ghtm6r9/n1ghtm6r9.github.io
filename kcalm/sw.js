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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-DXPcS6AW.js","assets/BodyScreen-BjJm0gai.js","assets/CalendarScreen-W3cogQ_M.js","assets/CatalogScreen-_gr0s_aH.js","assets/MacroCubesCanvas-CpeWe8Tm.js","assets/MonthBlocksCanvas-CFSy1T2f.js","assets/NutritionistScreen-Cce9jvdJ.js","assets/PriceNotes-BYqaia4h.js","assets/RationBody-CzmKhhd3.js","assets/RingCanvas-Dofr0GA8.js","assets/SettingsPage-CYOUVnkb.js","assets/TelegramGuestAccount-38BnBTpR.js","assets/TrendWallCanvas-DSbYsS1B.js","assets/WeekBarsCanvas-CAKzrZNJ.js","assets/bodyValueText-YTCKUzcq.js","assets/dayTower-DIqg3oip.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-B0G0LIP2.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-Br17VQKa.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-BsLJrBiA.js","assets/formatWeekTitle-D3nO2DmK.js","assets/goalSheet-BjIUvQSo.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-CHCpnmDo.css","assets/index-DF2jt5N0.js","assets/isOneOf-CD2_Bb3L.js","assets/monthDays-BKbAKiA0.js","assets/pluralOf-B3EO7xOE.js","assets/readWishes-DebenDXx.js","assets/refusedDishIds-BGSUNG1n.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-BUBw6KQ-.js","assets/segmentedControl-Dw4CAn2W.js","assets/startDemo-BZcuyJDX.js","assets/translateDemo-Ctz8xmO_.js","assets/ukrainianTranslations-BgyqEJ1k.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-DLt1AuX6.js","assets/useRegions-DDYnFQE4.js"], "kcalm-shell-6f8c2a9d4414c593");
