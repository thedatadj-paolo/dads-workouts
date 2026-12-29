/* Lets the app open with no signal. Always tries for the newest version first,
   and falls back to the saved copy if the internet is off or too slow. */
const CACHE = "dads-workouts";
const CORE = ["./", "style.css", "workouts.js", "demos.js", "history.js", "app.js", "manifest.json", "icon.png", "favicon.png", "dad.webp", "flag.webp"];
const FONT = "https://fonts.googleapis.com/css2?family=Figtree:wght@400;700&display=swap";
const WAIT = 3000;

// Files are saved without the ?v= part, so there is only ever one copy of each.
const keyFor = url => { const u = new URL(url); return u.origin === location.origin ? u.origin + u.pathname : u.href; };

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(CORE.map(async f => {
      const r = await fetch(f, { cache: "reload" });
      if (!r.ok) throw new Error(f);
      await cache.put(keyFor(new URL(f, location.href)), r);
    }));
    try {
      const css = await fetch(FONT);
      const urls = (await css.clone().text()).match(/https:[^)]+\.woff2/g) || [];
      await cache.put(FONT, css);
      await cache.addAll(urls);
    } catch { /* the app still works in the phone's own font */ }
  })());
});

self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith((async () => {
      const hit = await caches.match(req.url);
      if (hit) return hit;
      const r = await fetch(req);
      if (r.ok) await (await caches.open(CACHE)).put(req.url, r.clone());
      return r;
    })());
    return;
  }
  if (url.origin !== location.origin) return;
  const key = keyFor(req.url);
  const net = (async () => {
    const r = await fetch(req.url, { cache: "no-cache" });
    if (r.ok) await (await caches.open(CACHE)).put(key, r.clone());
    return r;
  })();
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    const hit = await caches.match(key);
    if (!hit) return net;
    return Promise.race([
      net.then(r => r.ok ? r : hit, () => hit),
      new Promise(done => setTimeout(done, WAIT, hit)),
    ]);
  })());
});
