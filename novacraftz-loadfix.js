/* NovaCraftZ load fix
 * Put this BEFORE all other game scripts in index.html:
 *   <script src="novacraftz-loadfix.js"></script>
 *
 * 1. Makes texture decoding safe (waits for images, falls back on iPhone Safari).
 * 2. If "The object is in an invalid state" still happens while loading,
 *    it wipes the game's old cached data once and reloads automatically.
 */
(function () {
  'use strict';

  // ---------- 1. Safe createImageBitmap ----------
  var original = window.createImageBitmap ? window.createImageBitmap.bind(window) : null;

  function toCanvas(src) {
    var w = src.naturalWidth || src.videoWidth || src.width;
    var h = src.naturalHeight || src.videoHeight || src.height;
    var c = document.createElement('canvas');
    c.width = w || 1;
    c.height = h || 1;
    c.getContext('2d').drawImage(src, 0, 0);
    c.close = function () {}; // ImageBitmap has close(); canvas needs a no-op
    return c;
  }

  async function waitForImage(img) {
    if (img.complete && img.naturalWidth > 0) return;
    if (img.decode) {
      try { await img.decode(); return; } catch (e) { /* fall through */ }
    }
    await new Promise(function (res, rej) {
      img.addEventListener('load', res, { once: true });
      img.addEventListener('error', function () {
        rej(new Error('Texture failed to load: ' + img.src));
      }, { once: true });
    });
  }

  window.createImageBitmap = async function (src) {
    var args = arguments;
    if (src instanceof HTMLImageElement) await waitForImage(src);
    if (original) {
      try { return await original.apply(window, args); }
      catch (e) {
        if (src instanceof HTMLImageElement || src instanceof HTMLCanvasElement) {
          console.warn('[loadfix] createImageBitmap failed, using canvas fallback', e);
          return toCanvas(src);
        }
        throw e;
      }
    }
    if (src instanceof HTMLImageElement) return toCanvas(src);
    throw new Error('createImageBitmap not supported for this source');
  };

  // ---------- 2. Auto-recover from stale cached data ----------
  var FLAG = 'novacraftz_loadfix_reset';

  function alreadyTried() {
    try { return sessionStorage.getItem(FLAG) === '1'; } catch (e) { return true; }
  }

  async function wipeAndReload() {
    try { sessionStorage.setItem(FLAG, '1'); } catch (e) {}
    try {
      if (navigator.serviceWorker) {
        var regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map(function (r) { return r.unregister(); }));
      }
    } catch (e) {}
    try {
      if (window.caches) {
        var keys = await caches.keys();
        await Promise.all(keys.map(function (k) { return caches.delete(k); }));
      }
    } catch (e) {}
    try {
      if (indexedDB.databases) {
        var dbs = await indexedDB.databases();
        dbs.forEach(function (d) { if (d.name) indexedDB.deleteDatabase(d.name); });
      }
    } catch (e) {}
    // Note: localStorage (settings/saves) is NOT touched.
    location.reload();
  }

  function isInvalidState(err) {
    return err && (err.name === 'InvalidStateError' ||
      /invalid state/i.test(String(err.message || err)));
  }

  function handle(err) {
    if (!isInvalidState(err)) return;
    console.warn('[loadfix] InvalidStateError caught', err);
    if (!alreadyTried()) wipeAndReload();
  }

  window.addEventListener('error', function (e) { handle(e.error || e.message); });
  window.addEventListener('unhandledrejection', function (e) { handle(e.reason); });

  // Clear the flag once the game has run fine for 20 seconds
  setTimeout(function () {
    try { sessionStorage.removeItem(FLAG); } catch (e) {}
  }, 20000);
})();
