# No service worker

Earlier versions used Workbox to serve the app from a cache in the browser. We removed it, because it did more harm than good: the app stayed around after it was deleted (#590), it hid the login prompt (#538), and a new version only showed up once every tab was closed. In return it gave little: the app is small, does nothing without Transmission, and can be installed without a service worker. It also only ran on HTTPS and localhost.

Browsers cache files for a day, because Transmission tells them to. So the names of the script and stylesheet change with their content, and a refresh is enough to get a new version.

## Consequences

- Deleting `sw.js` doesn't remove a service worker that is already installed. That's why `public/sw.js` still exists: it only removes the old one, and then reloads the page once, because the old page can't load its other files anymore. It can go once most people have updated, about six months after the release.
- Notifications on Android need a service worker. Adding one again for that should not bring back the caching.
