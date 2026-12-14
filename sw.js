/* Aplicación instalable del Cuaderno de estudio (service worker).
   - Las páginas del cuaderno: primero la red (siempre la versión más nueva) y, sin internet, la copia guardada.
   - Fuentes y librerías de CDN: la copia guardada al instante y se actualiza por detrás.
   - Al instalarse descarga todos los temas del catálogo para estudiar sin conexión.
   - Nunca toca la sincronización con Google (Apps Script): esa va siempre directo a la red. */
var VERSION = "cuaderno-2026-12-14c";
var BASE = ["./", "index.html", "progreso.js", "practica.js", "catalogo.json", "manifest.webmanifest",
  "sincronizar.html", "repaso/mixto.html", "repaso/preguntas.json",
  "iconos/icono-192.png", "iconos/icono-512.png", "iconos/favicon-32.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return c.addAll(BASE).then(function () {
      return fetch("catalogo.json").then(function (r) { return r.json(); }).then(function (cat) {
        var lista = [];
        (function rec(x) {
          if (Array.isArray(x)) x.forEach(rec);
          else if (x && typeof x === "object") {
            if (typeof x.archivo === "string" && /\.html$/.test(x.archivo) && x.estado !== "pendiente") lista.push(x.archivo);
            Object.keys(x).forEach(function (k) { rec(x[k]); });
          }
        })(cat);
        return Promise.all(lista.map(function (u) { return c.add(u).catch(function () {}); }));
      }).catch(function () {});
    });
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (/(^|\.)script\.google(usercontent)?\.com$/.test(url.hostname)) return;
  if (url.origin === self.location.origin) {
    // no-cache: siempre pregunta al servidor si hay versión nueva (evita los 10 min de caché de GitHub Pages)
    var fresco = req.headers.has("range") ? fetch(req) : fetch(req.url, { cache: "no-cache", credentials: "same-origin" });
    e.respondWith(fresco.then(function (r) {
      if (r.ok) { var copia = r.clone(); caches.open(VERSION).then(function (c) { c.put(req, copia); }); }
      return r;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (m) {
        return m || (req.mode === "navigate" ? caches.match("index.html") : Response.error());
      });
    }));
  } else if (/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|unpkg\.com/.test(url.hostname)) {
    e.respondWith(caches.open(VERSION).then(function (c) {
      return c.match(req).then(function (m) {
        var red = fetch(req).then(function (r) { if (r.ok || r.type === "opaque") c.put(req, r.clone()); return r; }).catch(function () { return m; });
        return m || red;
      });
    }));
  }
});
