/*
 * Service worker: keeps a copy of the app so it opens offline and can be installed.
 * Bump VERSION whenever you change any file, so visitors get the new copy.
 */
const VERSION = "eml-v1";
const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/app.css",
  "js/app.js",
  "js/data.js",
  "js/store.js",
  "app-icons/icon-192.png",
  "app-icons/icon-512.png",
  "icons/aithon.png",
  "icons/auspicious-kamuy.png",
  "icons/blissful-kamuy.png",
  "icons/bluefeather-lynx.png",
  "icons/boreas.png",
  "icons/dark-lanner.png",
  "icons/demonic-lanner.png",
  "icons/diamond-gwiber.png",
  "icons/emerald-gwiber.png",
  "icons/enbarr.png",
  "icons/euphonious-kamuy.png",
  "icons/fae-gwiber.png",
  "icons/felyne-support-team-cart.png",
  "icons/gullfaxi.png",
  "icons/gwiber-of-light.png",
  "icons/hallowed-kamuy.png",
  "icons/innocent-gwiber.png",
  "icons/legendary-kamuy.png",
  "icons/lunar-kamuy.png",
  "icons/lynx-of-abyssal-grief.png",
  "icons/lynx-of-divine-light.png",
  "icons/lynx-of-eternal-darkness.png",
  "icons/lynx-of-fallen-shadow.png",
  "icons/lynx-of-imperious-wind.png",
  "icons/lynx-of-righteous-fire.png",
  "icons/markab.png",
  "icons/nightmare.png",
  "icons/rathalos.png",
  "icons/reveling-kamuy.png",
  "icons/rose-lanner.png",
  "icons/round-lanner.png",
  "icons/ruby-gwiber.png",
  "icons/shadow-gwiber.png",
  "icons/sophic-lanner.png",
  "icons/warring-lanner.png",
  "icons/white-lanner.png",
  "icons/wings-of-death.png",
  "icons/wings-of-eternity.png",
  "icons/wings-of-mist.png",
  "icons/wings-of-nihility.png",
  "icons/wings-of-resolve.png",
  "icons/wings-of-ruin.png",
  "icons/wings-of-the-knighthood.png",
  "icons/xanthos.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

// Our own files: network first (so updates show), cache when offline. Fonts: cache as they load.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok && (e.request.url.startsWith(self.location.origin) || e.request.url.includes("fonts."))) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
