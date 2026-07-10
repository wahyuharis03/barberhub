importScripts('https://storage.googleapis.com/workbox-cdn/releases/6.5.4/workbox-sw.js')

if (workbox) {
    workbox.precaching.precacheAndRoute([
        { url: '.', revision: 'v2' },
        { url: 'index.html', revision: 'v2' },
        { url: 'css/style.css', revision: 'v2' },
        { url: 'js/utils.js', revision: 'v2' },
        { url: 'js/db.js', revision: 'v2' },
        { url: 'js/compress.js', revision: 'v2' },
        { url: 'js/sync.js', revision: 'v2' },
        { url: 'js/store.js', revision: 'v2' },
        { url: 'js/app.js', revision: 'v2' },
        { url: 'manifest.webmanifest', revision: 'v2' },
        { url: 'assets/icon.svg', revision: 'v2' }
    ])

    workbox.routing.registerRoute(
        /^https:\/\/unpkg\.com\/.*/,
        new workbox.strategies.StaleWhileRevalidate()
    )
    workbox.routing.registerRoute(
        /^https:\/\/cdn\.tailwindcss\.com\/.*/,
        new workbox.strategies.StaleWhileRevalidate()
    )
    workbox.routing.registerRoute(
        /^https:\/\/storage\.googleapis\.com\/.*/,
        new workbox.strategies.StaleWhileRevalidate()
    )

    workbox.routing.registerRoute(
        /.*/,
        new workbox.strategies.NetworkFirst({
            networkTimeoutSeconds: 3,
            fallbackToCache: true
        })
    )
}

self.addEventListener('sync', function (event) {
    if (event.tag === 'sync-barberhub') {
        event.waitUntil(
            self.clients.matchAll().then(function (clients) {
                clients.forEach(function (client) {
                    client.postMessage({ type: 'sync' })
                })
            })
        )
    }
})
