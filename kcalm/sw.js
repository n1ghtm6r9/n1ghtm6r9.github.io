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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-CjrNDg8E.js","assets/BodyScreen-Bn3fN_sG.js","assets/CalendarScreen-DGFEIbH9.js","assets/CatalogScreen-ox8cAnHK.js","assets/MacroCubesCanvas-DbvD7ICK.js","assets/MonthBlocksCanvas-neD25gHb.js","assets/NutritionistScreen-Cnd0lPQ3.js","assets/PriceNotes-DKMLf1vJ.js","assets/RationBody-DpE2HteO.js","assets/RingCanvas-Cuf2MhkJ.js","assets/SettingsPage-CDhwKgo9.js","assets/TelegramGuestAccount-CU-V6J37.js","assets/TrendWallCanvas-BXKDkNnw.js","assets/WeekBarsCanvas-BySDOtGl.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-CisIHUwC.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-C5o2rHZJ.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-BRedNQkJ.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-iNw_tQS_.js","assets/formatWeekTitle-BtH1a7hH.js","assets/goalSheet-CPbYmH0d.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-CS7P6S4d.js","assets/index-DiM3Fxph.css","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-JkZqfatk.js","assets/monthDays-Wdam9c6c.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-C593PGP5.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-Cqlb02mw.js","assets/segmentedControl-BR9HJByE.js","assets/startDemo-D7dPaKuf.js","assets/translateDemo-Cnbtp5Qv.js","assets/ukrainianTranslations-BDsy8_J1.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-DUmHYVAe.js","assets/useRegions-VovfPzuv.js"], "kcalm-shell-224746e23cc652a8");
