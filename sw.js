const CACHE_NAME = "omdb-cache-v2";

const urls = [
    "./",
    "./index.html",
    "./style.css",
    "./app.js",
    "./manifest.json",
    "./icons/icon-192.png",
    "./icons/icon-512.png"
];

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
        .then(cache => cache.addAll(urls))
        .then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys
                .filter(key => key !== CACHE_NAME)
                .map(key => caches.delete(key))
            )
        ).then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", event => {
    const url = new URL(event.request.url);
    const esMismoOrigen = url.origin === self.location.origin;

    if (esMismoOrigen) {
        event.respondWith(
            caches.match(event.request)
            .then(response => response || fetch(event.request))
        );
    } else {
        event.respondWith(
            fetch(event.request)
            .then(response => {
                const copia = response.clone();
                caches.open(CACHE_NAME).then(cache => cache.put(event.request, copia));
                return response;
            })
            .catch(() => caches.match(event.request))
        );
    }
});