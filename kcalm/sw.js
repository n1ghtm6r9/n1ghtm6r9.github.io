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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-BhNCHcSD.js","assets/BodyScreen-CwIM8D8n.js","assets/CalendarScreen-Cj5dz2iJ.js","assets/CatalogScreen-BAgLdvkU.js","assets/MacroCubesCanvas-DxIdz_KK.js","assets/MonthBlocksCanvas-BA9sqtsN.js","assets/NutritionistScreen-DlkcX29L.js","assets/PriceNotes-Bv1nd0OY.js","assets/RationBody-CMy47eEP.js","assets/RingCanvas-BdMaXdmq.js","assets/SettingsPage-BL7VSHv_.js","assets/TelegramGuestAccount-C1T8tHC6.js","assets/TrendWallCanvas-ByPtXQIY.js","assets/WeekBarsCanvas-D_Aczlrk.js","assets/bodyValueText-YTCKUzcq.js","assets/dayTower-CFTvVCm7.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-DjqG9emk.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-CaP05SYY.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-DrUcqHFy.js","assets/formatWeekTitle-CBK_EGoQ.js","assets/goalSheet-BoLMQKeA.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-CR8gOrFI.js","assets/index-R2Fvf-Hs.css","assets/isOneOf-CD2_Bb3L.js","assets/joinedBans-BHcv_L0M.js","assets/monthDays-z6k7Ty6W.js","assets/pluralOf-B3EO7xOE.js","assets/refusedDishIds-DV1Cdbkw.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-BmZEvImV.js","assets/segmentedControl-C14fFlds.js","assets/startDemo-DmBxLdtk.js","assets/translateDemo-DDqGA331.js","assets/ukrainianTranslations-CMsxa1Sk.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-C5FGcWZB.js","assets/useRegions-D9bJKsgF.js"], "kcalm-shell-4e5052475d5faf6f");
