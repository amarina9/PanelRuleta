// sw.js — service worker para Panel Ruleta
// Cachea estáticos (cache-first) y paneles.json (network-first).

const VERSION = "v4";
const CACHE_ESTATICOS = `panelruleta-estaticos-${VERSION}`;
const CACHE_PANELES = `panelruleta-paneles-${VERSION}`;

const ESTATICOS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./assets/css/estilos.css",
  "./assets/js/app.js",
  "./assets/js/panel.js",
  "./assets/js/teclado.js",
  "./assets/js/animacion.js",
  "./assets/icons/icono.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_ESTATICOS).then((cache) => cache.addAll(ESTATICOS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_ESTATICOS && k !== CACHE_PANELES)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  const esPaneles = url.pathname.endsWith("/paneles/paneles.json");

  if (esPaneles) {
    // network-first para paneles
    event.respondWith(
      fetch(req)
        .then((resp) => {
          const copia = resp.clone();
          caches.open(CACHE_PANELES).then((cache) => cache.put(req, copia));
          return resp;
        })
        .catch(() => caches.match(req))
    );
  } else {
    // cache-first para estáticos
    event.respondWith(
      caches.match(req).then((hit) => hit || fetch(req))
    );
  }
});
