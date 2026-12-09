/* NovaCraftZ sw.js — CLEANUP VERSION (Beta V 0.1.6)
 * The game is ONE file (index.html) and needs no offline cache, so this worker never serves anything.
 * Older versions cached files ("novacraftz-run-1", "novacraftz-run-2"...) and could show an old game.
 * When a phone that still has one of those visits, this version replaces it: it deletes EVERY cache,
 * removes itself, and reloads open game tabs once so the newest files from GitHub Pages are used.
 * No fetch handler = it can never serve a stale file again.
 */
var SW_VERSION = 'ncz-cleanup-3';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    var hadOldCache = false;
    try { var keys = await caches.keys(); hadOldCache = keys.length > 0; await Promise.all(keys.map(function (k) { return caches.delete(k); })); } catch (e) { }
    try { await self.registration.unregister(); } catch (e) { }
    // reload open game tabs only if an old cache was really removed (no reload loop)
    if (hadOldCache) {
      try { var clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }); clients.forEach(function (c) { try { c.navigate(c.url); } catch (e) { } }); } catch (e) { }
    }
  })());
});
