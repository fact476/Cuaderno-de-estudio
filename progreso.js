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

/* Navegación general: barra fija arriba con el menú de todo el cuaderno (capítulos, temas,
   progreso, búsqueda y anterior/siguiente). Se arma sola en todas las páginas menos la portada. */
(function () {
  "use strict";
  var yo = document.currentScript && document.currentScript.src;
  if (!yo) return;
  var raiz = new URL("./", yo).href;
  var aqui = location.href.split("#")[0].split("?")[0];
  if (aqui.indexOf(raiz) !== 0) return;
  var rel = decodeURIComponent(aqui.slice(raiz.length));
  var esInicio = rel === "" || rel === "index.html";

  var CSS = "" +
    ".nav-cdn{position:sticky;top:0;z-index:250;display:flex;align-items:center;gap:8px;padding:8px 12px;padding-top:calc(8px + env(safe-area-inset-top,0px));background:var(--papel,#edf0ea);border-bottom:1px solid var(--regla,#c6d1ca);font:15px/1.3 var(--f-texto,system-ui,sans-serif);color:var(--tinta,#17262e)}" +
    ".nav-cdn button,.menu-cdn button{font:inherit;cursor:pointer;border:1.5px solid var(--regla,#c6d1ca);border-radius:6px;background:var(--hoja,#f8faf6);color:var(--tinta,#17262e);padding:6px 10px}" +
    ".nav-cdn .bt-cdn{background:var(--marcador,#f2cf4a);color:var(--marcador-tinta,#2b2400);border-color:var(--marcador-tinta,#2b2400);font-weight:700;white-space:nowrap}" +
    ".nav-cdn .cap{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700;font-size:14px;opacity:.85}" +
    ".nav-cdn a.fl{font-size:24px;line-height:1;padding:0 6px;color:var(--tinta,#17262e);text-decoration:none}" +
    ".nav-cdn a.fl[aria-disabled=true]{opacity:.25;pointer-events:none}" +
    "body.con-nav-cdn nav.volver{display:none}" +
    ".fondo-cdn{position:fixed;inset:0;z-index:400;background:rgba(0,0,0,.4)}" +
    ".menu-cdn{position:fixed;top:0;left:0;bottom:0;z-index:401;width:min(380px,90vw);overflow-y:auto;background:var(--hoja,#f8faf6);color:var(--tinta,#17262e);border-right:2px solid var(--regla,#c6d1ca);box-shadow:6px 0 24px rgba(0,0,0,.25);padding:14px 14px 48px;padding-top:calc(14px + env(safe-area-inset-top,0px));font:15px/1.4 var(--f-texto,system-ui,sans-serif);transform:translateX(-105%);transition:transform .2s ease}" +
    ".menu-cdn.abierto{transform:none}" +
    ".menu-cdn .cab{display:flex;justify-content:space-between;align-items:center;gap:8px}" +
    ".menu-cdn .cab strong{font-family:var(--f-titulo,inherit);font-size:19px}" +
    ".menu-cdn input{width:100%;font:inherit;padding:8px 10px;margin:10px 0 6px;border:1.5px solid var(--regla,#c6d1ca);border-radius:6px;background:var(--papel,#fff);color:inherit}" +
    ".menu-cdn .rap{display:flex;flex-wrap:wrap;gap:6px 14px;margin:4px 0 8px;font-size:14px}" +
    ".menu-cdn a{color:var(--tinta,#17262e)}" +
    ".menu-cdn .cont{background:var(--suave,#e7ece6);border-radius:6px;padding:8px 10px;margin:8px 0;font-size:14px}" +
    ".menu-cdn .cont a{font-weight:700}" +
    ".menu-cdn details{border-bottom:1px solid var(--regla,#c6d1ca)}" +
    ".menu-cdn summary{cursor:pointer;padding:10px 4px;display:flex;justify-content:space-between;gap:8px;font-weight:700;list-style:none}" +
    ".menu-cdn summary::-webkit-details-marker{display:none}" +
    ".menu-cdn summary::before{content:'▸';margin-right:6px;transition:transform .15s}" +
    ".menu-cdn details[open] summary::before{transform:rotate(90deg)}" +
    ".menu-cdn summary .t{flex:1}" +
    ".menu-cdn summary small{font-family:var(--f-mono,monospace);font-weight:400;font-size:12px;opacity:.75;white-space:nowrap}" +
    ".menu-cdn ol{list-style:none;margin:0 0 8px;padding:0}" +
    ".menu-cdn li a,.menu-cdn li span.np{display:flex;justify-content:space-between;gap:8px;padding:7px 8px 7px 22px;border-radius:5px;text-decoration:none}" +
    ".menu-cdn li a:hover{background:var(--suave,#e7ece6)}" +
    ".menu-cdn li span.np{opacity:.5}" +
    ".menu-cdn li.actual a{background:var(--marcador,#f2cf4a);color:var(--marcador-tinta,#2b2400);font-weight:700}" +
    ".menu-cdn li .m{font-family:var(--f-mono,monospace);font-size:12px;white-space:nowrap;opacity:.8}" +
    ".menu-cdn li .m.ok{color:var(--alza,#1c6e52);opacity:1;font-weight:700}" +
    ".menu-cdn .vacio{font-size:14px;opacity:.7;padding:8px 4px}" +
    "@media (prefers-reduced-motion:reduce){.menu-cdn{transition:none}}";

  function el(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function sinTilde(s) { return (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function idDe(t) { return t.archivo.replace(/\.html$/, ""); }
  function estadoDe(t) { var L = window.PROG && PROG.leccion(idDe(t)); return L ? (L.completado ? "ok" : (L.visto ? "visto" : "")) : ""; }

  function iniciar(cat) {
    var rutas = cat.rutas || [], rutaAqui = null, temaAqui = null;
    rutas.forEach(function (r) { r.temas.forEach(function (t) { if (t.archivo === rel) { rutaAqui = r; temaAqui = t; } }); });
    var listos = rutaAqui ? rutaAqui.temas.filter(function (t) { return t.estado === "listo"; }) : [];
    var i = temaAqui ? listos.indexOf(temaAqui) : -1;
    var ant = i > 0 ? listos[i - 1] : null, sig = i >= 0 && i < listos.length - 1 ? listos[i + 1] : null;

    var st = el("style"); st.textContent = CSS; document.head.appendChild(st);

    /* menú lateral */
    var fondo = el("div", "fondo-cdn"); fondo.hidden = true;
    var menu = el("nav", "menu-cdn"); menu.id = "menu-cdn"; menu.hidden = true; menu.setAttribute("aria-label", "Todos los temas del cuaderno");
    var cab = el("div", "cab"); cab.appendChild(el("strong", "", "Cuaderno de estudio"));
    var cerrarB = el("button", "", "✕"); cerrarB.type = "button"; cerrarB.setAttribute("aria-label", "Cerrar menú"); cab.appendChild(cerrarB);
    menu.appendChild(cab);
    var buscar = el("input"); buscar.type = "search"; buscar.placeholder = "Buscar tema…"; buscar.setAttribute("aria-label", "Buscar tema en todo el cuaderno");
    menu.appendChild(buscar);
    var rap = el("div", "rap");
    [["Inicio", "index.html"], ["Repaso mixto", "repaso/mixto.html"], ["Sincronizar", "sincronizar.html"]].forEach(function (x) { var a = el("a", "", x[0]); a.href = raiz + x[1]; rap.appendChild(a); });
    menu.appendChild(rap);
    var cont = el("div", "cont"); menu.appendChild(cont);
    var lista = el("div"); menu.appendChild(lista);
    var vacio = el("p", "vacio", "Ningún tema coincide."); vacio.hidden = true; menu.appendChild(vacio);
    document.body.appendChild(fondo); document.body.appendChild(menu);

    function pintar() {
      lista.innerHTML = "";
      rutas.forEach(function (r) {
        var d = el("details"); d.dataset.ruta = r.id; if (r === rutaAqui) d.open = true;
        var s = el("summary"); var ok = r.temas.filter(function (t) { return estadoDe(t) === "ok"; }).length;
        var nListos = r.temas.filter(function (t) { return t.estado === "listo"; }).length;
        s.appendChild(el("span", "t", r.titulo)); s.appendChild(el("small", "", ok + "/" + nListos + " dominados"));
        d.appendChild(s);
        var ol = el("ol");
        r.temas.forEach(function (t) {
          var li = el("li"); li.dataset.busca = sinTilde(t.titulo + " " + r.titulo + " " + (t.descripcion || ""));
          if (t.estado === "listo") {
            var a = el("a"); a.href = raiz + t.archivo; a.appendChild(el("span", "", t.titulo));
            var e = estadoDe(t); var m = el("span", "m" + (e === "ok" ? " ok" : ""), e === "ok" ? "✓" : e === "visto" ? "visto" : "");
            a.appendChild(m);
            if (t === temaAqui) { li.className = "actual"; a.setAttribute("aria-current", "page"); }
            li.appendChild(a);
          } else {
            var sp = el("span", "np"); sp.appendChild(el("span", "", t.titulo)); sp.appendChild(el("span", "m", "pronto")); li.appendChild(sp);
          }
          ol.appendChild(li);
        });
        d.appendChild(ol); lista.appendChild(d);
      });
      /* continuar */
      cont.innerHTML = "";
      var ultimo = null, tUlt = 0;
      if (window.PROG) rutas.forEach(function (r) { r.temas.forEach(function (t) { var L = PROG.leccion(idDe(t)); if (L && L.visto > tUlt && t !== temaAqui) { tUlt = L.visto; ultimo = t; } }); });
      var pend = listos.filter(function (t) { return estadoDe(t) !== "ok" && t !== temaAqui; })[0];
      if (ultimo) { cont.appendChild(document.createTextNode("Seguir donde ibas: ")); var a1 = el("a", "", ultimo.titulo); a1.href = raiz + ultimo.archivo; cont.appendChild(a1); }
      if (pend) { if (ultimo) cont.appendChild(el("br")); cont.appendChild(document.createTextNode("Siguiente sin dominar aquí: ")); var a2 = el("a", "", pend.titulo); a2.href = raiz + pend.archivo; cont.appendChild(a2); }
      cont.hidden = !cont.childNodes.length;
      filtrar();
    }
    function filtrar() {
      var q = sinTilde(buscar.value.trim()), hay = false;
      lista.querySelectorAll("details").forEach(function (d) {
        var vis = 0;
        d.querySelectorAll("li").forEach(function (li) { var v = !q || q.split(/\s+/).every(function (w) { return li.dataset.busca.indexOf(w) >= 0; }); li.hidden = !v; if (v) vis++; });
        d.hidden = !vis; if (vis) hay = true;
        if (q) d.open = !!vis; else d.open = d.dataset.ruta === (rutaAqui && rutaAqui.id) || d.dataset.abierto === "1";
      });
      vacio.hidden = hay;
    }
    lista.addEventListener("toggle", function (e) { if (!buscar.value) e.target.dataset.abierto = e.target.open ? "1" : ""; }, true);
    buscar.addEventListener("input", filtrar);

    var disparador = null;
    function abrir(desde) {
      disparador = desde || null; pintar(); fondo.hidden = false; menu.hidden = false;
      requestAnimationFrame(function () { menu.classList.add("abierto"); });
      if (desde) desde.setAttribute("aria-expanded", "true");
      setTimeout(function () { var a = menu.querySelector("li.actual a"); if (a) a.scrollIntoView({ block: "center" }); (window.matchMedia("(pointer:fine)").matches ? buscar : (a || buscar)).focus({ preventScroll: true }); }, 60);
    }
    function cerrar() {
      menu.classList.remove("abierto"); fondo.hidden = true;
      setTimeout(function () { if (!menu.classList.contains("abierto")) menu.hidden = true; }, 220);
      if (disparador) { disparador.setAttribute("aria-expanded", "false"); disparador.focus(); }
    }
    fondo.addEventListener("click", cerrar); cerrarB.addEventListener("click", cerrar);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("abierto")) cerrar(); });
    window.CUADERNO_MENU = { abrir: abrir, cerrar: cerrar };

    /* barra superior; el capítulo Linux ya trae la suya: ahí solo se agrega el botón */
    var barraLinux = document.querySelector(".barra-curso");
    if (barraLinux) {
      var b = el("button", "", "📚 Cuaderno"); b.type = "button"; b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-controls", "menu-cdn");
      b.title = "Todos los temas del cuaderno";
      b.addEventListener("click", function () { abrir(b); });
      var vieja = barraLinux.querySelector('a[href="../index.html"]');
      if (vieja) barraLinux.replaceChild(b, vieja); else barraLinux.insertBefore(b, barraLinux.firstChild);
      return;
    }
    var barra = el("header", "nav-cdn"); barra.setAttribute("aria-label", "Navegación del cuaderno");
    var bt = el("button", "bt-cdn", "☰ Temas"); bt.type = "button"; bt.setAttribute("aria-expanded", "false"); bt.setAttribute("aria-controls", "menu-cdn");
    bt.addEventListener("click", function () { abrir(bt); });
    barra.appendChild(bt);
    var cap = el("a", "cap", rutaAqui ? rutaAqui.titulo : esInicio ? "Todos los capítulos y temas" : "Cuaderno de estudio"); cap.href = raiz + "index.html"; cap.style.color = "inherit"; cap.style.textDecoration = "none"; cap.title = "Ir al inicio del cuaderno";
    barra.appendChild(cap);
    function flecha(t, txt, nombre) { var a = el("a", "fl", txt); if (t) { a.href = raiz + t.archivo; a.title = nombre + ": " + t.titulo; a.setAttribute("aria-label", nombre + ": " + t.titulo); } else { a.setAttribute("aria-disabled", "true"); a.setAttribute("aria-label", "No hay tema " + nombre.toLowerCase()); } return a; }
    if (rutaAqui) { barra.appendChild(flecha(ant, "‹", "Tema anterior")); barra.appendChild(flecha(sig, "›", "Tema siguiente")); }
    document.body.insertBefore(barra, document.body.firstChild);
    document.body.classList.add("con-nav-cdn");
  }

  function arrancar() {
    fetch(raiz + "catalogo.json").then(function (r) { return r.json(); }).then(iniciar).catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar); else arrancar();
})();
