/*
 * GroundUp service worker.
 * Saves the site files on the first visit, then serves them from the cache
 * so the site opens with no internet.
 *
 * To push an update to visitors, change VERSION below.
 * The old cache is removed the next time a visitor opens the site online.
 */
var VERSION = "v13";
var CACHE = "groundup-" + VERSION;

var FILES = [
  "./",
  "index.html",
  "signup.html",
  "login.html",
  "home.html",
  "lessons.html",
  "lesson.html",
  "hardware.html",
  "software.html",
  "language.html",
  "lang-lesson.html",
  "parts.html",
  "part.html",
  "editor.html",
  "manifest.webmanifest",
  "assets/css/style.css",
  "assets/css/lessons.css",
  "assets/css/parts.css",
  "assets/css/editor.css",
  "assets/js/config.js",
  "assets/js/auth.js",
  "assets/js/forms.js",
  "assets/js/home.js",
  "assets/js/landing.js",
  "assets/js/lessons-data.js",
  "assets/js/progress.js",
  "assets/js/track.js",
  "assets/js/tracks-home.js",
  "assets/js/parts-data.js",
  "assets/js/parts.js",
  "assets/js/part.js",
  "assets/js/lesson.js",
  "assets/js/editor.js",
  "assets/js/languages-data.js",
  "assets/js/languages.js",
  "assets/js/language.js",
  "assets/js/lang-lesson.js",
  "assets/js/pwa.js",
  "assets/img/icon.svg"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(FILES);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key.indexOf("groundup-") === 0 && key !== CACHE) {
          return caches.delete(key);
        }
        return null;
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

function offlineNote() {
  return new Response(
    "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\">" +
    "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">" +
    "<title>Offline - GroundUp</title></head>" +
    "<body style=\"margin:0;padding:32px 20px;background:#05070d;color:#eef2fb;" +
    "font-family:system-ui,sans-serif;line-height:1.6\">" +
    "<h1 style=\"font-size:1.5rem\">You are offline</h1>" +
    "<p>This page is not saved on your device yet.</p>" +
    "<p>Go back and open a saved page. Or connect to the internet and try again.</p>" +
    "<p><a href=\"./index.html\" style=\"color:#5eead4\">Open the start page</a></p>" +
    "</body></html>",
    { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } }
  );
}

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET") return;

  var url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.open(CACHE).then(function (cache) {
      return cache.match(request, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        return fetch(request).then(function (res) {
          if (res && res.ok) cache.put(request, res.clone());
          return res;
        }).catch(function () {
          if (request.mode === "navigate") {
            return cache.match("index.html").then(function (page) {
              return page || offlineNote();
            });
          }
          return new Response("Offline", { status: 503 });
        });
      });
    })
  );
});
