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
})(["index.html","favicon.svg","manifest.webmanifest","assets/BodyChange-D-Q6K0gS.js","assets/BodyScreen-CJELfYQ_.js","assets/CalendarScreen-DOeOiXFv.js","assets/CatalogScreen-D07ova4c.js","assets/MacroCubesCanvas-CkIlIKdS.js","assets/MonthBlocksCanvas-DE17D26r.js","assets/NutritionistScreen-DRy6yhuc.js","assets/PriceNotes-B02BTWXX.js","assets/RationBody-DowWK9xN.js","assets/RingCanvas-BTtktl3f.js","assets/SettingsPage-PCIrVlqS.js","assets/TelegramGuestAccount-9n4E4mVL.js","assets/TrendWallCanvas-7OY578ZM.js","assets/WeekBarsCanvas-BoatXb7Z.js","assets/bodyValueText-YTCKUzcq.js","assets/dayTower-BxFbOVVQ.js","assets/delay-DIf9F1n-.js","assets/demoDiaryOf-i4vHlBiC.js","assets/demoDishes-DxgVGj59.js","assets/dist-CyPbc6pk.js","assets/englishTranslations-Br17VQKa.js","assets/fetchDemoPhoto-37Xg0i_U.js","assets/fieldError-Ci-rZ4vG.js","assets/formatWeekTitle-BT7tG_-v.js","assets/goalSheet-DuCCi-Q7.js","assets/golos-text-cyrillic-wght-normal-mKek_fSS.woff2","assets/golos-text-latin-wght-normal-BS5oQT7X.woff2","assets/hashText-B4u6J6Ol.js","assets/index-BUjdrbt_.js","assets/index-CHCpnmDo.css","assets/isOneOf-CD2_Bb3L.js","assets/monthDays-ah7peIDd.js","assets/pluralOf-B3EO7xOE.js","assets/readWishes-D4GasoyX.js","assets/refusedDishIds-DVOp9Urb.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/russianTranslations-BUBw6KQ-.js","assets/segmentedControl-relDjFTl.js","assets/startDemo-Rz1Sx9ZQ.js","assets/translateDemo-CGjWmWWT.js","assets/ukrainianTranslations-BgyqEJ1k.js","assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2","assets/unbounded-latin-wght-normal-D5afBTBx.woff2","assets/useBlockPalette-B0Es4Jzt.js","assets/useRegions-6PEPflsn.js"], "kcalm-shell-bb7f01cf8b3f057a");
