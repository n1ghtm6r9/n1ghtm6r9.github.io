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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-BA-JxF-f.js","assets/BodyScreen-BS79Lolk.js","assets/CalendarScreen-DBZHed3C.js","assets/CatalogScreen-CA3bk8kN.js","assets/MacroCubesCanvas-NXhq7bxb.js","assets/MonthBlocksCanvas-BLlaq4t1.js","assets/NutritionistScreen-CorB3L_j.js","assets/PriceNotes-jFpKN6Qi.js","assets/RationBody-B9Gf36d7.js","assets/RingCanvas-B7QIfq5N.js","assets/SettingsPage-BA8NkfeB.js","assets/TelegramGuestAccount-BPZ6pEUL.js","assets/TrendWallCanvas-CK2V0NN4.js","assets/WeekBarsCanvas-CEF06Djd.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-CADEyqrx.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-BZhGsf-G.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-D6lJvIjR.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-CpDO4TwW.js","assets/formatWeekTitle-C8ty-PvD.js","assets/goalSheet-8RlqIxRU.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-BYreMxgc.css","assets/index-DOsF6oQq.js","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-DknrbvZv.js","assets/monthDays-CN7ayQwW.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-DsQULYEt.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-KBZmMVje.js","assets/segmentedControl-D-Nc2gIk.js","assets/startDemo-DUHlnqs0.js","assets/translateDemo-Am0E38VR.js","assets/ukrainianTranslations-3wWap5Dh.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-PAmrfT1m.js","assets/useRegions-B6Nn9beh.js"], "kcalm-shell-cb88896e42b014e6");
