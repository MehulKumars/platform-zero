/* Makes lessons you've opened, and compilers you've used, work without a connection. */
const APP = 'app-__APP__', TC = 'tc-__TC__', SHELL = __SHELL__;
self.addEventListener('install', (e) => e.waitUntil(caches.open(APP).then((c) => c.addAll(['./', ...SHELL])).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== APP && k !== TC).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('.mp4')) return;
  const keep = async (name, r) => { if (r.ok && r.status === 200) { const c = await caches.open(name); await c.put(e.request, r.clone()).catch(() => {}); } return r; };
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).then((r) => keep(APP, r)).catch(async () => (await caches.match('./')) ?? Response.error())); return; }
  if (u.pathname.endsWith('/kits/frame.html')) return;
  const name = u.pathname.includes('/tc/') ? TC : APP;
  e.respondWith(caches.open(name).then(async (c) => (await c.match(e.request)) ?? fetch(e.request).then((r) => keep(name, r))));
});
