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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-DvXHlACP.js","assets/BodyScreen-BWu_gLC1.js","assets/CalendarScreen-885FZ5h1.js","assets/CatalogScreen-Ev1No7_d.js","assets/MacroCubesCanvas-DiQXPMfn.js","assets/MonthBlocksCanvas-CfDK9Jwd.js","assets/NutritionistScreen-q8d8FPXo.js","assets/PriceNotes-CHllzObL.js","assets/RationBody-C62PQZXG.js","assets/RingCanvas-DBpsyvBG.js","assets/SettingsPage-R3p4u_Yh.js","assets/TelegramGuestAccount-BzdAV-87.js","assets/TrendWallCanvas-CusR1FCd.js","assets/WeekBarsCanvas-Z3VLlNgg.js","assets/bodyValueText-YTCKUzcq.js","assets/dayTower-Dj5ig6F5.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-C7DF3bAN.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-BupJtap4.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-3egTK5Sh.js","assets/formatWeekTitle-BSxILRoE.js","assets/goalSheet-CFASuHmg.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-BixJvhk_.css","assets/index-QnOkqBEZ.js","assets/isOneOf-CD2_Bb3L.js","assets/monthDays-p6YYwhm2.js","assets/pluralOf-B3EO7xOE.js","assets/readWishes-DSlNSgAK.js","assets/refusedDishIds-FvLYorQa.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-NBVzSd0i.js","assets/segmentedControl-DuOOuYJU.js","assets/startDemo-DCIanvsF.js","assets/translateDemo-Coo03SXF.js","assets/ukrainianTranslations-BFVEblOg.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-DrBchyfT.js","assets/useRegions-DGSQ9PSW.js"], "kcalm-shell-71b52b7d73d0a635");
