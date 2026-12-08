/* NovaCraftZ sw.js — CLEANUP VERSION
 * Replaces the old service worker that kept serving a stale copy of the game.
 * It deletes every saved cache, removes itself, and reloads the page once
 * so the newest files from GitHub Pages are used.
 * It has no fetch handler, so it never serves old files again.
 */
self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    var keys = await caches.keys();
    var hadOldCache = keys.length > 0;
    await Promise.all(keys.map(function (k) { return caches.delete(k); }));
    await self.registration.unregister();

    // Reload open game tabs only if old cached files were actually removed
    // (prevents a reload loop).
    if (hadOldCache) {
      var clients = await self.clients.matchAll({ type: 'window' });
      clients.forEach(function (c) { c.navigate(c.url); });
    }
  })());
});
