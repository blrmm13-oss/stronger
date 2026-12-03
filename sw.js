/* Stronger: keeps the app opening without a signal (gym basements, airplane mode).
   Its own files: fresh from the web when there is a signal, the saved copy when there is not.
   Pictures (YouTube frames, Unsplash photos): the saved copy first, so they show at once. Videos always need a signal. */
const V = 'stronger-v1', PICS = 'stronger-pics';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-180.png', 'css/base.css', 'css/app.css', 'fonts/poppins-800.woff',
  'js/moves.js', 'js/plan.js', 'js/content.js', 'js/media.js', 'js/gift.js', 'js/core.js', 'js/today.js', 'js/views.js', 'js/more.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== PICS).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    e.respondWith(fetch(r).then(res => { if (res.ok) { const copy = res.clone(); caches.open(V).then(c => c.put(r, copy)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
  } else if (u.hostname === 'i.ytimg.com' || u.hostname === 'images.unsplash.com') {
    e.respondWith(caches.open(PICS).then(c => c.match(r).then(m => m || fetch(r).then(res => { c.put(r, res.clone()); return res; }))));
  }
});
