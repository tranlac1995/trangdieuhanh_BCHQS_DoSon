const CACHE_NAME = "dieuhanh-doson-v1";

const FILES_TO_CACHE = [
    "./index.html",
    "./manifest.json",
    "./background.webp",
    "./banner-quanly.webp",
    "./banner-giaidap.webp",
    "./icon-192.png",
    "./icon-512.png"
];

/* CÀI ĐẶT SERVICE WORKER */

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(FILES_TO_CACHE))
            .then(() => self.skipWaiting())
    );
});

/* XÓA CACHE PHIÊN BẢN CŨ */

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys.filter(key =>
                    key.startsWith("dieuhanh-doson-") &&
                    key !== CACHE_NAME
                ).map(key => caches.delete(key))
            )
        ).then(() => self.clients.claim())
    );
});

/* ƯU TIÊN TẢI PHIÊN BẢN MỚI */

self.addEventListener("fetch", event => {

    if (event.request.method !== "GET") return;

    const url = new URL(event.request.url);

    if (url.origin !== self.location.origin) return;

    const scope = self.registration.scope;

    const allowed = FILES_TO_CACHE.some(file =>
        new URL(file, scope).href === url.href
    );

    const isHome =
        event.request.mode === "navigate" &&
        url.href === scope;

    if (!allowed && !isHome) return;

    event.respondWith(
        (async () => {

            const cache = await caches.open(CACHE_NAME);

            const key = isHome
                ? new URL("./index.html", scope).href
                : event.request;

            try {

                const response = await fetch(event.request);

                if (response.ok) {
                    await cache.put(key, response.clone());
                }

                return response;

            } catch (error) {

                return await cache.match(key) ||
                    new Response("Không có kết nối Internet", {
                        status: 503,
                        headers: {
                            "Content-Type": "text/plain;charset=utf-8"
                        }
                    });

            }

        })()
    );

});
