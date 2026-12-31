((shell, cacheName) => {
  const CACHE_PREFIX = 'kcalm-shell-';
  const NETWORK_LIMIT_MS = 4000;
  const PICTURE_CACHE = 'kcalm-exercises-v1';
  const PICTURE_LIMIT = 640;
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

  const isPicture = (url) => url.startsWith(urlOf('exercises/')) && url.endsWith('.webp');

  const keepPicture = async (cache, url, response) => {
    if (!response.ok) return;
    await cache.put(url, response);
    const kept = await cache.keys();
    await Promise.all(kept.slice(0, Math.max(0, kept.length - PICTURE_LIMIT)).map((request) => cache.delete(request)));
  };

  const fetchPicture = async (cache, url) => {
    const response = await fetch(url, { cache: 'no-cache' });
    await keepPicture(cache, url, response.clone());
    return response;
  };

  const openPicture = async (event) => {
    const cache = await caches.open(PICTURE_CACHE);
    const { url } = event.request;
    const kept = await cache.match(url);
    if (!kept) return fetchPicture(cache, url);
    event.waitUntil(fetchPicture(cache, url).catch(() => undefined));
    return kept;
  };

  const storePictures = async (files) => {
    const cache = await caches.open(PICTURE_CACHE);
    for (const url of files.map(urlOf).filter(isPicture).slice(0, PICTURE_LIMIT)) {
      if (!(await cache.match(url))) await fetchPicture(cache, url);
    }
  };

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
    if (isPicture(request.url)) {
      event.respondWith(openPicture(event));
      return;
    }
    if (stored.has(request.url)) event.respondWith(openFile(request));
  });

  self.addEventListener('message', (event) => {
    const files = event.data?.pictures;
    if (Array.isArray(files)) event.waitUntil(storePictures(files).catch(() => undefined));
  });
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-jWtyjeZM.js","assets/BodyScreen-HOgFhrY4.js","assets/CalendarScreen-88_hZVPY.js","assets/CatalogScreen-D9qQSatk.js","assets/MacroCubesCanvas-RL8N1jRP.js","assets/MonthBlocksCanvas-DylpmXmc.js","assets/NutritionistScreen-ClqKKOBn.js","assets/PriceNotes-StTnATJB.js","assets/RationBody-BlcexP4t.js","assets/RingCanvas-Dgl277cc.js","assets/SettingsPage-CCUsgLIy.js","assets/TelegramGuestAccount-bdM7p4te.js","assets/TrendWallCanvas-Dy_fF82a.js","assets/WeekBarsCanvas-B7RhpN2e.js","assets/WorkoutsScreen-Mh3E9ijB.js","assets/bodyValueText-1Xgwqkw0.js","assets/confirmAction-CCC991m5.js","assets/dayStatusOf-BtX5NZhe.js","assets/dayTower-d_qDXipq.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-WnBeaiSz.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishGuides-fXamZDq7.js","assets/englishTranslations-C0Mzpcsl.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-DYo8rwND.js","assets/formatWeekTitle-CplsgQLi.js","assets/goalSheet-c6Od94dt.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-BRPAIJj7.css","assets/index-BvY3KeT7.js","assets/joinedBans-XZgOzlIf.js","assets/monthDays-CgK7h-z4.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-BvF7lfO0.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianGuides-BkvncKeb.js","assets/russianTranslations-rkg3iuxp.js","assets/segmentedControl-CTCgFW3Y.js","assets/select-DiaD-Fca.js","assets/startDemo-dJY9PTfy.js","assets/suggestTargetKcal-BVwyI0dR.js","assets/translateDemo-C7od9emi.js","assets/ukrainianGuides-CrgPRsoX.js","assets/ukrainianTranslations-ByhwPHl9.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-_xSr4bmF.js","assets/useBodyEntryRequest-9yPgQvu5.js","assets/useRegions-C7zxSphg.js","assets/useWorkoutSettings-CfHW6b7z.js"], "kcalm-shell-134bfe69a3272826");
