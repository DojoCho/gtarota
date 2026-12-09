/* Cevrimdisi calisma. Uygulama kabugu kurulumda onbellege alinir; karolar
 * ilk gorulduklerinde saklanir, boylece bakilan bolgeler internetsiz de acilir.
 * Surum degisince (KABUK) eski onbellek silinir. */
var KABUK = "gta6tr-kabuk-v28";
var KAROLAR = "gta6tr-karolar-v1";
var DOSYALAR = ["./", "index.html", "stil.css", "uygulama.js", "manifest.webmanifest",
  "simgeler.js", "hesap.js", "dil.js", "vendor/fonts/rajdhani.css", "vendor/leaflet/leaflet.js", "vendor/leaflet/leaflet.css",
  "veri/yerler.json", "veri/kategoriler.json", "veri/topluluk.json", "veri/topluluk-kategoriler.json", "veri/bolgeler.json", "simge-192.png", "simge-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(KABUK).then(function (c) { return c.addAll(DOSYALAR); }));
  self.skipWaiting();
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (adlar) {
    return Promise.all(adlar.filter(function (a) { return a !== KABUK && a !== KAROLAR; })
      .map(function (a) { return caches.delete(a); }));
  }));
  self.clients.claim();
});

self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) { return; }
  // Firebase giris yardimcilari (/__/auth/) onbellege girmez.
  if (url.pathname.indexOf("/__/") === 0) { return; }
  if (url.pathname.indexOf("/karolar/") >= 0) {
    // Karolar degismez: once onbellek.
    e.respondWith(caches.open(KAROLAR).then(function (c) {
      return c.match(e.request).then(function (kayitli) {
        return kayitli || fetch(e.request).then(function (r) {
          if (r.ok) { c.put(e.request, r.clone()); }
          return r;
        });
      });
    }));
    return;
  }
  // Kabuk ve veri: once ag (guncel olsun), olmazsa onbellek.
  e.respondWith(fetch(e.request).then(function (r) {
    if (r.ok) {
      var kopya = r.clone();
      caches.open(KABUK).then(function (c) { c.put(e.request, kopya); });
    }
    return r;
  }).catch(function () { return caches.match(e.request); }));
});
