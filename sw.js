'use strict';
// Offline cache for Block Duniya. Only complete, successful responses are ever stored.
const CACHE = 'block-duniya-v10-black-hole';
const ROOT = new URL('./', self.location.href);
const SHELL = new URL('index.html', ROOT).href;
const OFFLINE = new URL('offline.html', ROOT).href;
const ENGINE = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.1/three.module.min.js';
const LOCAL = ['index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'offline.html']
  .map(p => new URL(p, ROOT).href);

// A response is stored only if it is a normal 200 answer (not an error page, not an opaque reply).
function usable(response) {
  return !!response && response.status === 200 && response.ok && (response.type === 'basic' || response.type === 'cors');
}

self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  // Every local file must download correctly, otherwise this version is not installed.
  const copies = await Promise.all(LOCAL.map(async url => {
    const response = await fetch(url, { cache: 'no-cache' });
    if (!usable(response)) throw new Error('Could not download ' + url);
    return [url, response];
  }));
  for (const [url, response] of copies) await cache.put(url, response);
  // The engine is optional at install; if it fails now, it is not stored.
  try {
    const response = await fetch(ENGINE, { mode: 'cors', cache: 'no-cache' });
    if (usable(response)) await cache.put(ENGINE, response);
  } catch (error) { /* offline during install: the game still works online */ }
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('block-duniya-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const local = u.origin === ROOT.origin && u.pathname.startsWith(ROOT.pathname);
  if (!local && r.url !== ENGINE) return;
  const isShell = local && (u.pathname === ROOT.pathname || u.pathname === new URL(SHELL).pathname);
  e.respondWith(isShell ? appShell(r) : asset(r, local ? u.origin + u.pathname : ENGINE));
});

// Network first for the page; fall back to the saved copy, then to the offline page.
async function appShell(r) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(r);
    if (usable(response)) await cache.put(SHELL, response.clone());
    if (response.ok) return response;
  } catch (error) { /* offline: use the saved copy below */ }
  const hit = await cache.match(SHELL);
  if (hit) return hit;
  const page = await cache.match(OFFLINE);
  if (r.mode === 'navigate' && page) return page;
  return Response.error();
}

// Cache first for other local files and the engine; only usable responses are added.
async function asset(r, key) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(key);
  if (hit) return hit;
  const response = await fetch(r);
  if (usable(response)) await cache.put(key, response.clone());
  return response;
}
