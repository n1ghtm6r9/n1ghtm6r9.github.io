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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-CiE1Tpen.js","assets/BodyScreen-DQSOaOM6.js","assets/CalendarScreen-BZsAouXB.js","assets/CatalogScreen-BmBlGKM7.js","assets/MacroCubesCanvas-a3No8q3P.js","assets/MonthBlocksCanvas-DyY4Tb1s.js","assets/NutritionistScreen-BzgGbJkj.js","assets/PriceNotes-BQsRAkW_.js","assets/RationBody-q5O6Pqam.js","assets/RingCanvas-B3cg0e0R.js","assets/SettingsPage-fX_lqusD.js","assets/TelegramGuestAccount-D01Uwi2S.js","assets/TrendWallCanvas-DVs9AYTy.js","assets/WeekBarsCanvas-Da7TF_jk.js","assets/bodyValueText-1Xgwqkw0.js","assets/dayTower-6FxEnwZ6.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-BtE-RcIF.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-C11z42mU.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-B34JeH7Z.js","assets/formatWeekTitle-ChaaOwf6.js","assets/goalSheet-BhFUsNYH.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-DiDIFpk9.css","assets/index-DrvnTt_r.js","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-BODuo2_8.js","assets/monthDays-CgMceAnQ.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-Bf3p2npG.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-B7Zjzjv0.js","assets/segmentedControl-CAyMBiXk.js","assets/startDemo-D60y7mhV.js","assets/translateDemo-CXvxKLuJ.js","assets/ukrainianTranslations-3iFDnDZd.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-B3LdfGCX.js","assets/useRegions-Cv_Dzmsh.js"], "kcalm-shell-5c5380bb7aca77ba");
