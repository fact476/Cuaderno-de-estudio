/* Progreso del Cuaderno de estudio.
   - Guarda todo en el navegador (localStorage) al instante: funciona sin internet.
   - Si configuras tu aplicación web de Google Apps Script, sincroniza con tu Google Drive.
   - Lleva el repaso espaciado: tarjetas que vuelven justo antes de que las olvides.
   Uso en un tutorial:  PROG.visto(id)  PROG.completar(id, nota)  PROG.tarjetas(lista, origen)  */
var PROG = (function () {
  "use strict";
  var CLAVE = "cuaderno.v1", AJUSTES = "cuaderno.sync", DIA = 864e5;
  var oyentes = [], datos = cargar(), sinc = cargarAjustes(), enCurso = false, pendiente = false;

  /* ---------- almacenamiento local ---------- */
  function vacio() { return { v: 1, lecciones: {}, misiones: {}, tarjetas: {}, registro: {}, notas: {}, t: 0 }; }
  function cargar() {
    try { var d = JSON.parse(localStorage.getItem(CLAVE) || "null"); if (d && d.v === 1) return completar(d); } catch (e) {}
    return vacio();
  }
  function completar(d) { var b = vacio(); for (var k in b) if (d[k] == null) d[k] = b[k]; return d; }
  function guardar(sinSinc) {
    datos.t = Date.now();
    try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) {}
    avisar();
    if (!sinSinc) programarSinc();
  }
  function cargarAjustes() { try { return JSON.parse(localStorage.getItem(AJUSTES) || "{}"); } catch (e) { return {}; } }
  function guardarAjustes() { try { localStorage.setItem(AJUSTES, JSON.stringify(sinc)); } catch (e) {} avisar(); }
  function avisar() { oyentes.forEach(function (f) { try { f(datos, sinc); } catch (e) {} }); }

  /* ---------- fechas ---------- */
  function hoy(t) { var d = new Date(t || Date.now()); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function finDelDia(t) { var d = new Date(t || Date.now()); d.setHours(23, 59, 59, 999); return d.getTime(); }
  function dia(k) { if (!datos.registro[k]) datos.registro[k] = { seg: 0, rep: 0, lec: 0, nuevas: 0 }; return datos.registro[k]; }

  /* ---------- lecciones y misiones ---------- */
  function leccion(id) { if (!datos.lecciones[id]) datos.lecciones[id] = { visto: 0, completado: 0, nota: 0, intentos: 0, t: 0 }; return datos.lecciones[id]; }
  function visto(id) { var l = leccion(id); l.visto = Date.now(); l.t = Date.now(); guardar(); }
  function completarLeccion(id, nota, umbral) {
    var l = leccion(id), ahora = Date.now(); l.intentos++; l.nota = Math.max(l.nota || 0, Math.round(nota));
    if (!l.completado && nota >= (umbral || 80)) { l.completado = ahora; dia(hoy()).lec++; }
    l.t = ahora; guardar(); return !!l.completado;
  }
  function nota(id, n) { var l = leccion(id); l.nota = Math.max(l.nota || 0, Math.round(n)); l.t = Date.now(); guardar(); }
  function misiones(clave, ids) {
    if (ids === undefined) return (datos.misiones[clave] || {}).ids || [];
    var m = datos.misiones[clave] || { ids: [], t: 0 }; var s = {}; m.ids.concat(ids).forEach(function (x) { s[x] = 1; });
    m.ids = Object.keys(s); m.t = Date.now(); datos.misiones[clave] = m; guardar();
  }

  /* ---------- repaso espaciado (variante de SM-2 con 4 botones) ----------
     Cada tarjeta guarda: intervalo en días, facilidad y fecha de vencimiento.
     Otra vez: vuelve hoy · Difícil: x1,2 · Bien: x facilidad · Fácil: x facilidad x1,3 */
  function tarjetas(lista, origen) {
    var n = 0;
    lista.forEach(function (c) {
      var id = c.id || (origen + "::" + c.f);
      if (datos.tarjetas[id]) { var t = datos.tarjetas[id]; t.f = c.f; t.b = c.b; t.x = c.x || ""; t.lang = c.lang || ""; return; }
      datos.tarjetas[id] = { f: c.f, b: c.b, x: c.x || "", lang: c.lang || "", o: origen, nueva: 1, due: 0, int: 0, ef: 2.5, rep: 0, lap: 0, t: Date.now() };
      n++;
    });
    if (n) guardar();
    return n;
  }
  function pendientes(maxNuevas) {
    var ahora = finDelDia(), venc = [], nuevas = [], hechasHoy = dia(hoy()).nuevas || 0;
    var lim = Math.max(0, (maxNuevas == null ? 15 : maxNuevas) - hechasHoy);
    Object.keys(datos.tarjetas).forEach(function (id) {
      var c = datos.tarjetas[id];
      if (c.nueva) nuevas.push(id); else if (c.due <= ahora) venc.push(id);
    });
    venc.sort(function (a, b) { return datos.tarjetas[a].due - datos.tarjetas[b].due; });
    nuevas.sort(function (a, b) { return datos.tarjetas[a].t - datos.tarjetas[b].t; });
    return { vencidas: venc, nuevas: nuevas.slice(0, lim), nuevasTotal: nuevas.length };
  }
  function calificar(id, r) { // r: 0 otra vez, 1 difícil, 2 bien, 3 fácil
    var c = datos.tarjetas[id]; if (!c) return; var ahora = Date.now();
    if (c.nueva) { c.nueva = 0; dia(hoy()).nuevas = (dia(hoy()).nuevas || 0) + 1; }
    if (r === 0) { c.lap++; c.rep = 0; c.ef = Math.max(1.3, c.ef - 0.2); c.int = 0; c.due = ahora + 10 * 60e3; }
    else {
      c.rep++;
      if (c.rep === 1) c.int = r === 1 ? 1 : r === 2 ? 1 : 3;
      else if (c.rep === 2) c.int = r === 1 ? 3 : r === 2 ? 4 : 7;
      else c.int = Math.round(c.int * (r === 1 ? 1.2 : r === 2 ? c.ef : c.ef * 1.3));
      c.ef = Math.max(1.3, c.ef + (r === 1 ? -0.15 : r === 3 ? 0.15 : 0));
      c.int = Math.min(c.int, 365);
      var d = new Date(ahora + c.int * DIA); d.setHours(4, 0, 0, 0); c.due = d.getTime();
    }
    c.t = ahora; dia(hoy()).rep++; guardar();
  }
  function siguienteIntervalo(id, r) {
    var c = datos.tarjetas[id]; if (!c) return "";
    if (r === 0) return "10 min";
    var rep = c.nueva ? 0 : c.rep, i;
    if (rep === 0) i = r === 3 ? 3 : 1; else if (rep === 1) i = r === 1 ? 3 : r === 2 ? 4 : 7;
    else i = Math.round(c.int * (r === 1 ? 1.2 : r === 2 ? c.ef : c.ef * 1.3));
    return i >= 30 ? Math.round(i / 30) + " mes" + (i >= 60 ? "es" : "") : i + " día" + (i === 1 ? "" : "s");
  }

  /* ---------- tiempo de estudio y racha ---------- */
  var ultimoGesto = Date.now();
  ["pointerdown", "keydown", "scroll", "touchstart"].forEach(function (ev) { window.addEventListener(ev, function () { ultimoGesto = Date.now(); }, { passive: true }); });
  setInterval(function () {
    if (document.visibilityState === "visible" && Date.now() - ultimoGesto < 90e3) { dia(hoy()).seg += 15; try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) {} }
  }, 15e3);
  function racha() {
    var n = 0, d = new Date();
    var activo = function (k) { var r = datos.registro[k]; return r && (r.seg >= 300 || r.rep >= 5 || r.lec > 0); };
    if (!activo(hoy(d))) d.setDate(d.getDate() - 1);
    while (activo(hoy(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  /* ---------- fusión (la misma lógica corre en Apps Script) ---------- */
  function fusionar(a, b) {
    a = completar(a || vacio()); b = completar(b || vacio()); var r = vacio();
    var claves = function (x, y) { var s = {}; Object.keys(x).concat(Object.keys(y)).forEach(function (k) { s[k] = 1; }); return Object.keys(s); };
    claves(a.lecciones, b.lecciones).forEach(function (k) {
      var x = a.lecciones[k] || {}, y = b.lecciones[k] || {};
      var c = [x.completado, y.completado].filter(Boolean);
      r.lecciones[k] = { visto: Math.max(x.visto || 0, y.visto || 0), completado: c.length ? Math.min.apply(null, c) : 0, nota: Math.max(x.nota || 0, y.nota || 0), intentos: Math.max(x.intentos || 0, y.intentos || 0), t: Math.max(x.t || 0, y.t || 0) };
    });
    claves(a.misiones, b.misiones).forEach(function (k) {
      var s = {}; ((a.misiones[k] || {}).ids || []).concat(((b.misiones[k] || {}).ids || [])).forEach(function (i) { s[i] = 1; });
      r.misiones[k] = { ids: Object.keys(s), t: Math.max((a.misiones[k] || {}).t || 0, (b.misiones[k] || {}).t || 0) };
    });
    claves(a.tarjetas, b.tarjetas).forEach(function (k) {
      var x = a.tarjetas[k], y = b.tarjetas[k];
      r.tarjetas[k] = !x ? y : !y ? x : ((y.t || 0) > (x.t || 0) ? y : x);
    });
    claves(a.registro, b.registro).forEach(function (k) {
      var x = a.registro[k] || {}, y = b.registro[k] || {};
      r.registro[k] = { seg: Math.max(x.seg || 0, y.seg || 0), rep: Math.max(x.rep || 0, y.rep || 0), lec: Math.max(x.lec || 0, y.lec || 0), nuevas: Math.max(x.nuevas || 0, y.nuevas || 0) };
    });
    claves(a.notas, b.notas).forEach(function (k) {
      var x = a.notas[k], y = b.notas[k]; r.notas[k] = !x ? y : !y ? x : ((y.t || 0) > (x.t || 0) ? y : x);
    });
    r.t = Math.max(a.t || 0, b.t || 0);
    return r;
  }

  /* ---------- sincronización con Google Apps Script ---------- */
  var temporizador = null;
  function programarSinc() { if (!configurado()) return; clearTimeout(temporizador); temporizador = setTimeout(sincronizar, 4000); }
  function configurado() { return !!(sinc.url && sinc.clave); }
  function sincronizar(forzar) {
    if (!configurado()) return Promise.resolve({ ok: false, error: "Sin configurar" });
    if (enCurso) { pendiente = true; return Promise.resolve({ ok: false, error: "En curso" }); }
    enCurso = true; sinc.estado = "sincronizando"; avisar();
    return fetch(sinc.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ clave: sinc.clave, datos: datos }), redirect: "follow" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.error || "respuesta inválida");
        var reloj = Date.now();
        datos = fusionar(datos, res.datos);
        try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) {}
        sinc.ultima = reloj; sinc.estado = "ok"; sinc.error = ""; guardarAjustes(); return { ok: true };
      })
      .catch(function (e) { sinc.estado = "error"; sinc.error = String(e.message || e); guardarAjustes(); return { ok: false, error: sinc.error }; })
      .then(function (r) { enCurso = false; if (pendiente) { pendiente = false; programarSinc(); } return r; });
  }
  function configurar(url, clave) { sinc.url = (url || "").trim(); sinc.clave = (clave || "").trim(); sinc.estado = ""; sinc.error = ""; guardarAjustes(); return sincronizar(true); }
  function desconectar() { sinc = {}; guardarAjustes(); }
  // al abrir (como mucho cada minuto) y al salir de la página
  if (configurado() && Date.now() - (sinc.ultima || 0) > 60e3) setTimeout(sincronizar, 800);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden" && configurado()) {
      try { navigator.sendBeacon(sinc.url, new Blob([JSON.stringify({ clave: sinc.clave, datos: datos })], { type: "text/plain;charset=utf-8" })); } catch (e) {}
    } else if (document.visibilityState === "visible" && configurado() && Date.now() - (sinc.ultima || 0) > 60e3) sincronizar();
  });
  window.addEventListener("storage", function (e) { if (e.key === CLAVE) { datos = cargar(); avisar(); } });

  /* ---------- respaldo manual ---------- */
  function exportar() {
    var blob = new Blob([JSON.stringify(datos, null, 1)], { type: "application/json" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "cuaderno-progreso-" + hoy() + ".json";
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function importar(texto) { var d = JSON.parse(texto); if (!d || d.v !== 1) throw new Error("No es un archivo de progreso del cuaderno"); datos = fusionar(datos, d); guardar(); }

  return {
    get datos() { return datos; }, get sinc() { return sinc; },
    alCambiar: function (f) { oyentes.push(f); }, hoy: hoy,
    visto: visto, completar: completarLeccion, nota: nota, leccion: function (id) { return datos.lecciones[id] || null; },
    misiones: misiones, tarjetas: tarjetas,
    texto: function (id, txt) { if (txt === undefined) return (datos.notas[id] || {}).txt || ""; datos.notas[id] = { txt: txt, t: Date.now() }; guardar(); }, pendientes: pendientes, calificar: calificar, siguienteIntervalo: siguienteIntervalo,
    racha: racha, dia: function (k) { return datos.registro[k || hoy()] || { seg: 0, rep: 0, lec: 0, nuevas: 0 }; },
    sincronizar: sincronizar, configurar: configurar, desconectar: desconectar, configurado: configurado,
    exportar: exportar, importar: importar, fusionar: fusionar
  };
})();

/* Aplicación instalable: enlaza el manifiesto y registra el service worker desde cualquier página. */
(function () {
  try {
    var yo = document.currentScript && document.currentScript.src;
    if (!yo) return;
    var raiz = new URL("./", yo).href;
    function enlace(rel, href, extra) {
      if (document.querySelector('link[rel="' + rel + '"]')) return;
      var l = document.createElement("link"); l.rel = rel; l.href = raiz + href;
      for (var k in (extra || {})) l.setAttribute(k, extra[k]);
      document.head.appendChild(l);
    }
    enlace("manifest", "manifest.webmanifest");
    enlace("icon", "iconos/favicon-32.png", { type: "image/png" });
    enlace("apple-touch-icon", "iconos/apple-touch-icon.png");
    if (!document.querySelector('meta[name="theme-color"]')) {
      var m = document.createElement("meta"); m.name = "theme-color"; m.content = "#17262e"; document.head.appendChild(m);
    }
    if ("serviceWorker" in navigator && location.protocol !== "file:") {
      window.addEventListener("load", function () { navigator.serviceWorker.register(raiz + "sw.js", { scope: raiz }).catch(function () {}); });
    }
  } catch (e) {}
})();
