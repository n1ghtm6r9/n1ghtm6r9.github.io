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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-CYPleVmS.js","assets/BodyScreen-CHzu_JIT.js","assets/CalendarScreen-B6zASHmB.js","assets/CatalogScreen-CFl0TMwV.js","assets/MacroCubesCanvas-6qdy2QOs.js","assets/MonthBlocksCanvas-Bk6t35dv.js","assets/NutritionistScreen-T5e-Gu-q.js","assets/PriceNotes-BKGvOMam.js","assets/RationBody-BSfaEHEz.js","assets/RingCanvas-DT7vJZRb.js","assets/SettingsPage-D3ve_CDI.js","assets/TelegramGuestAccount-7wrOBJFC.js","assets/TrendWallCanvas-COWHp3Ha.js","assets/WeekBarsCanvas-BIKuE52K.js","assets/WorkoutsScreen-Cmoxua2q.js","assets/bodyValueText-1Xgwqkw0.js","assets/confirmAction-CTgx3feZ.js","assets/dayStatusOf-BD-reeFm.js","assets/dayTower-DH7LhPi0.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-1-xLT7OU.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishGuides-GaxmUEiw.js","assets/englishTranslations-CJqi6pI1.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-CgAjSn-G.js","assets/formatWeekTitle-Cx2zPunO.js","assets/goalSheet-D2KXIEtX.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-C3wwVjCD.js","assets/index-Dn-EORF8.css","assets/joinedBans-CbXjk3_U.js","assets/monthDays-nYHkRAVx.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-B9QfwikY.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianGuides-msK7dh3x.js","assets/russianTranslations-DzqmgnRr.js","assets/segmentedControl-BIJGg3lp.js","assets/select-DatW1tNd.js","assets/startDemo-DeZsc3ei.js","assets/suggestTargetKcal-BIT4THTD.js","assets/translateDemo-fc9iVL96.js","assets/ukrainianGuides-lme8-Ozv.js","assets/ukrainianTranslations-DMJ4RaNm.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-BmR-6HPv.js","assets/useRegions-ZrJaD78q.js","assets/useWorkoutSettings-J0J08h18.js"], "kcalm-shell-31097f92b7a62985");
