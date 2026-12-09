/* Nadal Pixel — service worker mínimo: só permite instalar o xogo como app.
   Non garda nada en caché, así que cada vez que se abre cárgase a última versión. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
