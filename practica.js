/* Capa de buenas prácticas para cualquier tutorial del cuaderno.
   Agrega, sin tocar el contenido de cada tema:
   1. Pregunta previa: intentar responder antes de estudiar mejora lo que se aprende después.
   2. Primer intento: el cuestionario cuenta el primer intento de cada pregunta (práctica de recuperación).
   3. Dominio: con 80 % o más el tema queda dominado; si no, se refuerza con el repaso.
   4. Repaso espaciado: las preguntas pasan a tus tarjetas para volver en los días justos.
   5. Resumen propio: escribir con tus palabras lo esencial (elaboración).
   Requiere progreso.js cargado antes. Los tutoriales llaman a CUADERNO.preguntas(lista) y
   CUADERNO.respuesta(indice, acierto) desde su cuestionario. */
var CUADERNO = (function () {
  "use strict";
  var partes = location.pathname.replace(/\/+$/, "").split("/");
  var id = partes.slice(-2).join("/").replace(/\.html$/, "");
  var preguntas = [], primeras = {}, requisito = null, opciones = {}, listo = false;

  function normalizar(p) { return { q: p.q || p.p || "", o: p.o || [], c: p.c != null ? p.c : p.a, e: p.e || "" }; }
  function registrar(lista) { if (preguntas.length) return; preguntas = (lista || []).map(normalizar).filter(function (p) { return p.q && p.o.length && p.c != null; }); if (listo) pintarPrevia(); }
  function respuesta(k, ok) {
    if (primeras[k] !== undefined) return;
    primeras[k] = !!ok;
    if (Object.keys(primeras).length >= preguntas.length && preguntas.length) cerrarCuestionario();
    pintarEstado();
  }
  // con cuestionarios cortos (4 preguntas o menos) se permite un error: 3 de 4 domina
  function umbral() { return preguntas.length <= 4 ? 75 : 80; }
  function notaActual() { var n = Object.keys(primeras).length; if (!n) return 0; return Math.round(Object.keys(primeras).filter(function (k) { return primeras[k]; }).length / preguntas.length * 100); }
  function cerrarCuestionario() {
    var nota = notaActual();
    // las preguntas pasan al repaso; las falladas primero (se agregan antes)
    var orden = preguntas.map(function (p, k) { return { p: p, k: k }; }).sort(function (a, b) { return (primeras[a.k] ? 1 : 0) - (primeras[b.k] ? 1 : 0); });
    PROG.tarjetas(orden.map(function (x) { return { id: id + "::q" + x.k, f: x.p.q, b: x.p.o[x.p.c], x: x.p.e }; }), id);
    if (!requisito || requisito.fn()) PROG.completar(id, nota, umbral()); else PROG.nota(id, nota);
  }

  /* ---------- interfaz ---------- */
  var css = ".cdn-caja{border:2px solid var(--tinta,#17262e);border-radius:8px;padding:14px 16px;margin:22px 0;background:var(--hoja,#f8faf6)}" +
    ".cdn-caja h2,.cdn-caja h3{font-family:var(--f-titulo,inherit);margin:0 0 6px;font-size:20px}" +
    ".cdn-caja .cdn-et{display:inline-block;font-size:12.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--grafito,#56666b);margin-bottom:2px}" +
    ".cdn-op{display:flex;flex-direction:column;gap:6px;margin:8px 0}.cdn-op button{text-align:left;font:inherit;font-size:15px;color:var(--tinta,#17262e);background:var(--hoja,#fff);border:1.5px solid var(--regla,#c6d1ca);border-radius:6px;padding:7px 12px;cursor:pointer}" +
    ".cdn-op button.elegida{border-color:var(--tinta,#17262e);background:var(--marcador,#f2cf4a);color:var(--marcador-tinta,#2b2400)}" +
    ".cdn-caja textarea{width:100%;min-height:84px;font:inherit;font-size:16px;color:var(--tinta,#17262e);background:var(--hoja,#fff);border:1.5px solid var(--regla,#c6d1ca);border-radius:6px;padding:8px 10px;resize:vertical}" +
    ".cdn-barra{height:10px;border-radius:5px;background:var(--regla,#c6d1ca);overflow:hidden;margin:8px 0}.cdn-barra i{display:block;height:100%;background:var(--alza,#1c6e52);transition:width .3s}" +
    ".cdn-ok{color:var(--alza,#1c6e52);font-weight:700}.cdn-mal{color:var(--baja,#b8432f);font-weight:700}.cdn-chico{font-size:14px;color:var(--grafito,#56666b)}" +
    ".cdn-boton{font:inherit;font-size:15px;font-weight:700;color:var(--hoja,#fff);background:var(--tinta,#17262e);border:0;border-radius:6px;padding:8px 14px;cursor:pointer;text-decoration:none;display:inline-block;margin:6px 8px 0 0}" +
    ".cdn-boton.sec{background:transparent;color:var(--tinta,#17262e);border:1.5px solid var(--tinta,#17262e)}";
  function estilos() { var s = document.createElement("style"); s.textContent = css; document.head.appendChild(s); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  var caja = null, cierre = null;
  function pintarPrevia() {
    if (opciones.sinPrevia || !preguntas.length || document.getElementById("cdn-previa")) return;
    var h1 = document.querySelector("h1"); if (!h1) return;
    var ancla = h1.nextElementSibling; while (ancla && ancla.tagName !== "P" && ancla.nextElementSibling) ancla = ancla.nextElementSibling;
    var k = preguntas.length > 2 ? 1 : 0, p = preguntas[k];
    caja = el("aside", "cdn-caja"); caja.id = "cdn-previa"; caja.setAttribute("aria-labelledby", "cdn-previa-h");
    var previa = PROG.texto(id + "#previa");
    var meta = (document.querySelector("meta[name=description]") || {}).content || "";
    caja.innerHTML = (meta ? "<p style='margin:0 0 10px'><span class='cdn-et'>Lo que vas a lograr</span><br>" + esc(meta) + "</p>" : "") +
      "<p class='cdn-chico' style='margin:0 0 10px'>Tu ruta: <strong>1</strong> adivina la pregunta de abajo · <strong>2</strong> estudia y juega con los simuladores · <strong>3</strong> responde el cuestionario sin mirar · <strong>4</strong> resume con tus palabras · <strong>5</strong> repasa en los días siguientes.</p>" +
      "<span class='cdn-et'>Antes de empezar · 30 segundos</span><h3 id='cdn-previa-h'>¿Qué crees?</h3>" +
      "<p class='cdn-chico'>Intenta responder aunque no sepas: adivinar antes de estudiar hace que recuerdes mejor la respuesta cuando la encuentres.</p><p><strong>" + esc(p.q) + "</strong></p>";
    var op = el("div", "cdn-op"), fb = el("p", "cdn-chico");
    p.o.forEach(function (t, j) {
      var b = el("button"); b.type = "button"; b.textContent = t; if (previa === String(j)) b.classList.add("elegida");
      b.addEventListener("click", function () { op.querySelectorAll("button").forEach(function (x) { x.classList.remove("elegida"); }); b.classList.add("elegida"); PROG.texto(id + "#previa", String(j)); fb.textContent = "Anotado. Busca la respuesta mientras estudias; al final la comprobarás."; });
      op.appendChild(b);
    });
    if (previa) fb.textContent = "Ya respondiste esta pregunta. Comprueba al final si acertaste.";
    caja.appendChild(op); caja.appendChild(fb);
    (ancla && ancla.parentNode ? ancla : h1).insertAdjacentElement("afterend", caja);
  }
  function contenedorCuestionario() {
    var c = document.querySelector("#quiz, #quiz-box, #preguntas, [data-cuestionario]");
    if (!c) return null; var s = c.closest("section") || c.parentNode; return s;
  }
  function pintarCierre() {
    if (opciones.sinCierre || document.getElementById("cdn-cierre")) return;
    cierre = el("section", "cdn-caja"); cierre.id = "cdn-cierre"; cierre.setAttribute("aria-labelledby", "cdn-cierre-h");
    var base = location.pathname.split("/").length > 2 ? "../" : "";
    cierre.innerHTML = "<span class='cdn-et'>Cierre de la lección</span><h2 id='cdn-cierre-h'>Fija lo que aprendiste</h2>" +
      "<div id='cdn-estado' aria-live='polite'></div>" +
      "<h3 style='font-size:17px;margin-top:14px'>En tus palabras</h3><p class='cdn-chico'>Escribe en dos o tres frases lo más importante de este tema, como si se lo explicaras a otra persona. Sin mirar arriba.</p>" +
      "<textarea id='cdn-resumen' aria-label='Resumen con tus palabras'></textarea><p class='cdn-chico' id='cdn-guardado'></p>" +
      "<a class='cdn-boton' href='" + base + "index.html#hoy'>Ir a tu sesión de hoy</a>";
    var s = contenedorCuestionario();
    if (s) s.insertAdjacentElement("afterend", cierre);
    else { var f = document.querySelector("footer, nav.siguiente"); var hoja = document.querySelector(".hoja, main, body"); if (f) f.insertAdjacentElement("beforebegin", cierre); else hoja.appendChild(cierre); }
    var ta = cierre.querySelector("#cdn-resumen"), t0 = null;
    ta.value = PROG.texto(id);
    ta.addEventListener("input", function () { clearTimeout(t0); t0 = setTimeout(function () { PROG.texto(id, ta.value); cierre.querySelector("#cdn-guardado").textContent = "Guardado."; }, 600); });
    pintarEstado();
  }
  function pintarEstado() {
    var e = document.getElementById("cdn-estado"); if (!e) return;
    var L = PROG.leccion(id) || {}, n = Object.keys(primeras).length, tot = preguntas.length, nota = notaActual();
    var html = "";
    if (tot) {
      if (n < tot) html += "<p>Responde el cuestionario de arriba. <strong>Cuenta tu primer intento</strong> en cada pregunta: " + n + " de " + tot + " respondidas.</p><div class='cdn-barra'><i style='width:" + Math.round(n / tot * 100) + "%'></i></div>";
      else {
        var ok = Object.keys(primeras).filter(function (k) { return primeras[k]; }).length;
        html += "<p>Primer intento: <strong>" + ok + " de " + tot + "</strong> (" + nota + " %). " + (nota >= umbral() ? "<span class='cdn-ok'>Dominado.</span>" : "<span class='cdn-mal'>Aún no dominado.</span>") + "</p>";
        html += nota >= umbral() ? "<p class='cdn-chico'>Las preguntas entraron a tu repaso espaciado: volverán en 1, 4, 10… días para que no se te olviden.</p>" :
          "<p class='cdn-chico'>Repasa las partes donde fallaste. Las preguntas ya están en tu repaso; mañana vuelve a intentarlo y sube tu nota.</p>";
        var pv = PROG.texto(id + "#previa"), k = preguntas.length > 2 ? 1 : 0;
        if (pv !== "" && !opciones.sinPrevia) html += "<p class='cdn-chico'>Tu respuesta antes de empezar fue " + (String(preguntas[k].c) === pv ? "<span class='cdn-ok'>correcta</span>" : "<span class='cdn-mal'>otra</span>: la correcta es «" + esc(preguntas[k].o[preguntas[k].c]) + "»") + ".</p>";
      }
      if (requisito && !requisito.fn()) html += "<p class='cdn-chico'>" + (typeof requisito.texto === "function" ? requisito.texto() : requisito.texto) + "</p>";
    } else html += "<p class='cdn-chico'>Este tema no tiene cuestionario. Cuando sientas que lo entiendes, márcalo.</p><button type='button' class='cdn-boton sec' id='cdn-marcar'>Lo estudié</button>";
    if (L.completado) html += "<p class='cdn-ok'>✓ Tema dominado" + (L.nota ? " · mejor nota " + L.nota + " %" : "") + ".</p>";
    e.innerHTML = html;
    var b = document.getElementById("cdn-marcar"); if (b) b.addEventListener("click", function () { PROG.completar(id, 80); pintarEstado(); });
  }

  function iniciar() {
    listo = true; estilos();
    if (typeof PROG === "undefined") return;
    PROG.visto(id);
    pintarPrevia(); pintarCierre();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else setTimeout(iniciar, 0);

  return {
    id: id, preguntas: registrar, respuesta: respuesta, actualizar: pintarEstado,
    requisito: function (fn, texto) { requisito = { fn: fn, texto: texto }; },
    opciones: function (o) { for (var k in o) opciones[k] = o[k]; },
    completarSiListo: function () { if (preguntas.length && Object.keys(primeras).length >= preguntas.length && (!requisito || requisito.fn())) PROG.completar(id, notaActual(), umbral()); pintarEstado(); }
  };
})();
