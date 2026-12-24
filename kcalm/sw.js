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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-DPYsYjL_.js","assets/BodyScreen-vpGrH9fk.js","assets/CalendarScreen-B4tQOmgy.js","assets/CatalogScreen-DcdIOf7r.js","assets/MacroCubesCanvas-1-LPS9F7.js","assets/MonthBlocksCanvas-eAotF4lt.js","assets/NutritionistScreen-B7oV4vit.js","assets/PriceNotes-DmyP9sWz.js","assets/RationBody-10X-A8sk.js","assets/RingCanvas-c4JHL3q5.js","assets/SettingsPage-Bg8peIPK.js","assets/TelegramGuestAccount-vR6pyG22.js","assets/TrendWallCanvas-D75AYzNP.js","assets/WeekBarsCanvas-BrInpO68.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-C1uzKmzM.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-B6Ytf_zO.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-D6lJvIjR.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-Blos3Tx6.js","assets/formatWeekTitle-CsZCavvM.js","assets/goalSheet-B8HNrsWj.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-BG-sBQrI.js","assets/index-BYreMxgc.css","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-luWu7qCj.js","assets/monthDays-BaOILhWa.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-CQ-sXVC_.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-KBZmMVje.js","assets/segmentedControl-CP4VrJq0.js","assets/startDemo-BBma7C6k.js","assets/translateDemo-C8K9YFEx.js","assets/ukrainianTranslations-3wWap5Dh.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-NaAXfcAE.js","assets/useRegions-pSNtCvxr.js"], "kcalm-shell-a067e99b3a0da755");
