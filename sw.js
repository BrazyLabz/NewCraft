/* NovaCraftZ sw.js — CLEANUP VERSION
 * Deletes every saved cache, removes itself, and reloads open game tabs once
 * so the newest files from GitHub Pages are used.
 * No fetch handler, so it never serves old files again.
 */
self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    var hadOldCache = false;
    try {
      var keys = await caches.keys();
      hadOldCache = keys.length > 0;
      await Promise.all(keys.map(function (k) { return caches.delete(k); }));
    } catch (e) {}

    try { await self.registration.unregister(); } catch (e) {}

    // Reload open game tabs only if old caches were actually removed
    // (prevents a reload loop).
    if (hadOldCache) {
      try {
        var clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        clients.forEach(function (c) {
          try { c.navigate(c.url); } catch (e) {}
        });
      } catch (e) {}
    }
  })());
});
