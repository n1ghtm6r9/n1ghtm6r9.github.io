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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-B6yEoOcS.js","assets/BodyScreen-BViHxUfm.js","assets/CalendarScreen-B2PbsF-R.js","assets/CatalogScreen-CndtJq1h.js","assets/MacroCubesCanvas-PEA6edNs.js","assets/MonthBlocksCanvas-Dn_m5UeQ.js","assets/NutritionistScreen-DZhmZ9Ih.js","assets/PriceNotes-dxbOPUcL.js","assets/RationBody-DNKFehKF.js","assets/RingCanvas-Ccw_MlTP.js","assets/SettingsPage-vDe4aAwT.js","assets/TelegramGuestAccount-CQLD5R9Y.js","assets/TrendWallCanvas-DNVkDHyu.js","assets/WeekBarsCanvas-BJJ54iE9.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-CQV8MpeA.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-DQW0wiRz.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-BRedNQkJ.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-BPgae_Xw.js","assets/formatWeekTitle-DiR0s9Vr.js","assets/goalSheet-Bbx2Msz6.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-B_xul1Pl.js","assets/index-DiM3Fxph.css","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-Brr7JtS9.js","assets/monthDays-x0SCWb5H.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-DrTmXPzL.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-Cqlb02mw.js","assets/segmentedControl-j95mAVSK.js","assets/startDemo-Do6Sbtnp.js","assets/translateDemo-o7ROI3sV.js","assets/ukrainianTranslations-BDsy8_J1.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-Dhr0JGrG.js","assets/useRegions-CzWqefFY.js"], "kcalm-shell-8f038473fa4130b2");
