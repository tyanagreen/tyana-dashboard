var CACHE = 'my-schedule-v1';
var SHELL = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', function (e) {
e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
e.waitUntil(caches.keys().then(function (ks) {
return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
}).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
var u = new URL(e.request.url);
if (e.request.method !== 'GET') return;
if (u.hostname.indexOf('script.google') >= 0 || u.hostname.indexOf('googleusercontent') >= 0) return;
if (u.origin === location.origin) {
e.respondWith(fetch(e.request).then(function (r) {
var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); return r;
}).catch(function () {
return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || caches.match('./index.html'); });
}));
return;
}
if (u.hostname.indexOf('fonts.g') === 0) {
e.respondWith(caches.match(e.request).then(function (hit) {
var net = fetch(e.request).then(function (r) { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); return r; }).catch(function () { return hit; });
return hit || net;
}));
}
});
