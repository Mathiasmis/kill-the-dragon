/* Henter alltid nyeste versjon når det er nett, og bruker lagret kopi når det ikke er det */
/* Bump LAGER-navnet (f.eks. til 'dragen-3') hver gang FILER-listen endres, så nettleseren
   forhåndslagrer alle filene på nytt i stedet for å stole på en eldre, delvis liste. */
const LAGER = 'dragen-4';
const FILER = ['./', 'laerer.html', 'stil.css', 'qrcode-generator.js', 'oppgaver.js', 'felles.js', 'firebase-config.js', 'spill.js', 'jsQR.js', 'manifest.webmanifest', 'ikon-180.png', 'ikon-192.png', 'ikon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(LAGER).then(c => c.addAll(FILER)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(navn => Promise.all(navn.filter(n => n !== LAGER).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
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
