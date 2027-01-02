((shell, cacheName) => {
  const CACHE_PREFIX = 'kcalm-shell-';
  const NETWORK_LIMIT_MS = 4000;
  const PICTURE_PREFIX = 'kcalm-exercises-';
  const PICTURE_CACHE = `${PICTURE_PREFIX}v2`;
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

  const isOutdated = (name) => (name.startsWith(CACHE_PREFIX) && name !== cacheName) || (name.startsWith(PICTURE_PREFIX) && name !== PICTURE_CACHE);

  const dropOldCaches = async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(isOutdated).map((name) => caches.delete(name)));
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

  self.addEventListener('activate', (event) => event.waitUntil(dropOldCaches()));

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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-54zNT7Pb.js","assets/BodyScreen-azr8Iw6c.js","assets/CalendarScreen-BxklXfBP.js","assets/CatalogScreen-CCvt8vgt.js","assets/DemoBanner-Ycm_10yG.js","assets/MacroCubesCanvas-C58l2b3F.js","assets/MonthBlocksCanvas-vrQ1mJBx.js","assets/NutritionistScreen-BVoUTtak.js","assets/PriceNotes-DhTFUDRy.js","assets/RationBody-Ct6vAkGA.js","assets/RingCanvas-CjXJ0seU.js","assets/SettingsPage-CK_-mZPP.js","assets/TelegramGuestAccount-Dn6bBnHx.js","assets/TrendWallCanvas-LVY9CITg.js","assets/WeekBarsCanvas-B87yoynR.js","assets/WorkoutsScreen-WJZF0VNf.js","assets/answerDemoRequest-CZ7BJcLr.js","assets/bodyValueText-CwpbpcOh.js","assets/confirmAction-CQw2EXAh.js","assets/dayStatusOf-BFsiJEC4.js","assets/dayTower-DBFWLfPm.js","assets/delay-DIf9F1n-.js","assets/demoDishes-3HSlbov2.js","assets/dist-CyPbc6pk.js","assets/englishGuides-fXamZDq7.js","assets/englishTranslations-CsO9NOxK.js","assets/fetchCatalogFile-Cp__6Hyj.js","assets/fieldError-DNJuDbX6.js","assets/formatBodyNumber-BBvwyDUm.js","assets/formatWeekTitle-BI6-k9Ch.js","assets/goalSheet-B1aei0Ro.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/index-BLOnu6nd.css","assets/index-CWVLCf6b.js","assets/pluralOf-B3EO7xOE.js","assets/rationRequestFor-PHFdrJDy.js","assets/readWishes-Dw-Gd84N.js","assets/refusedDishIds-hdmJRP7-.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianGuides-BkvncKeb.js","assets/russianTranslations-CewYHmrB.js","assets/segmentedControl-Cm8SH922.js","assets/select-syM6m52G.js","assets/startDemo-CnUS5Dax.js","assets/suggestTargetKcal-CMnDwrdg.js","assets/ukrainianGuides-CrgPRsoX.js","assets/ukrainianTranslations-Bc6Nmam2.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-BnkxxXeQ.js","assets/useBodyEntryRequest-2lezI5Al.js","assets/useRegions-CNAgMUoW.js","assets/useWorkoutSettings-CBfW_Dkj.js"], "kcalm-shell-c98b43fad24aa79b");
