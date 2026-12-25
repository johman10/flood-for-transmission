// Flood no longer uses a service worker. This removes the one that earlier
// versions installed, see docs/adr/0001-no-service-worker.md.
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  const removeCaches = async () => {
    // Other apps on the same domain can have caches too
    const names = (await caches.keys()).filter(
      (name) =>
        name.startsWith('workbox-') && name.endsWith(self.registration.scope)
    );
    await Promise.all(names.map((name) => caches.delete(name)));
  };

  event.waitUntil(removeCaches().then(() => self.registration.unregister()));
});
