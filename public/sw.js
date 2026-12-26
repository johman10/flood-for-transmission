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

  // Open pages are still from the old version, which can't load its other files
  // without the cache. This shows the new version instead.
  const reloadPages = async () => {
    const pages = await self.clients.matchAll({ type: 'window' });
    await Promise.all(pages.map((page) => page.navigate(page.url)));
  };

  event.waitUntil(
    removeCaches()
      .then(() => self.registration.unregister())
      .then(reloadPages)
  );
});
