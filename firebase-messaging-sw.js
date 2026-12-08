/* =====================================================
   PIPGO · FIREBASE MESSAGING SERVICE WORKER
   Recibe push en background y maneja clicks.
   ===================================================== */

importScripts('https://www.gstatic.com/firebasejs/12.19.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/12.19.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyBEGpdUzxEFJ9o5uyfE1Z4uxwjShwKvYH0",
  authDomain: "pipgo-1b3ba.firebaseapp.com",
  projectId: "pipgo-1b3ba",
  storageBucket: "pipgo-1b3ba.firebasestorage.app",
  messagingSenderId: "516598037905",
  appId: "1:516598037905:web:b70786f2270eb622822e30"
});

const messaging = firebase.messaging();

/* ---------- BACKGROUND ---------- */
messaging.onBackgroundMessage((payload) => {
  const n = payload.notification || {};
  const d = payload.data || {};
  const title = n.title || d.title || 'PipGo';
  const body  = n.body  || d.body  || '';

  const options = {
    body,
    icon:  d.icon  || '/assets/android/icon_x192.png',
    badge: d.badge || '/assets/android/icon_x128.png',
    tag:   d.tag   || ('pipgo-' + (d.type || 'default') + '-' + (d.refId || '')),
    renotify: false,
    data:  d,
    requireInteraction: d.type === 'nuevo_mensaje' ? false : false
  };

  self.registration.showNotification(title, options);
});

/* ---------- CLICK ---------- */
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const data = event.notification.data || {};
  const target = _buildTarget(data);

  event.waitUntil((async () => {
    const wins = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    // Buscar una ventana de PipGo ya abierta
    for (const c of wins) {
      try {
        if (new URL(c.url).origin === self.location.origin) {
          await c.focus();
          c.postMessage({ type: 'PIPGO_NOTIFICATION_CLICK', target });
          return;
        }
      } catch (e) { /* noop */ }
    }
    // Ninguna abierta: abrir nueva en la ruta del SPA (siempre "/")
    if (clients.openWindow) {
      await clients.openWindow('/?notif=' + encodeURIComponent(JSON.stringify(target)));
    }
  })());
});

function _buildTarget(d) {
  const t = String(d.type || '');
  if (t === 'publicacion_nueva' && d.publicationId) {
    return { type: 'publicacion_nueva', publicationId: d.publicationId };
  }
  if (t === 'nuevo_mensaje' && d.conversationId) {
    return { type: 'nuevo_mensaje', conversationId: d.conversationId };
  }
  return { type: 'home' };
}

/* ---------- PWA SHELL · fallback controlado ---------- */
const PIPGO_SHELL_CACHE = 'pipgo-shell-v1';

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(PIPGO_SHELL_CACHE);
      await cache.add('/');
    } catch (error) {
      // La instalación del service worker no debe fallar
      // si el shell no puede almacenarse en ese momento.
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const cacheNames = await caches.keys();
    await Promise.all(
      cacheNames
        .filter((name) => name.startsWith('pipgo-shell-') && name !== PIPGO_SHELL_CACHE)
        .map((name) => caches.delete(name))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const requestUrl = new URL(request.url);
  if (requestUrl.origin !== self.location.origin) return;

  event.respondWith(
    fetch(request).catch(async () => {
      const cached = await caches.match(request);
      if (cached) return cached;

      if (request.mode === 'navigate') {
        const shell = await caches.match('/');
        if (shell) return shell;
      }

      return Response.error();
    })
  );
});