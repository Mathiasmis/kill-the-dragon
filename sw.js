/* Henter alltid nyeste versjon når det er nett, og bruker lagret kopi når det ikke er det */
const LAGER = 'dragen-1';
const FILER = ['./', 'laerer.html', 'jsQR.js', 'manifest.webmanifest', 'ikon-180.png', 'ikon-192.png', 'ikon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(LAGER).then(c => c.addAll(FILER)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const lager = await caches.open(LAGER);
    try {
      const svar = await fetch(e.request, { cache: 'no-cache' });
      if (svar.ok) await lager.put(e.request, svar.clone());
      return svar;
    } catch (feil) {
      return (await lager.match(e.request, { ignoreSearch: true })) || (await lager.match('./')) || Response.error();
    }
  })());
});
