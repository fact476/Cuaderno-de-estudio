/**
 * Sincronización del Cuaderno de estudio con tu Google Drive.
 * Se pega en Extensiones > Apps Script de una hoja de cálculo nueva.
 * Guarda el progreso completo en "cuaderno-progreso.json" (en la misma carpeta de la hoja)
 * y escribe un resumen legible en las pestañas Lecciones, Actividad y Repaso.
 * La clave secreta se guarda en Configuración del proyecto > Propiedades del script: CLAVE.
 */
var ARCHIVO = 'cuaderno-progreso.json';

function doGet(e) { return responder_(e, null); }
function doPost(e) {
  var cuerpo = {};
  try { cuerpo = JSON.parse(e.postData.contents); } catch (x) {}
  return responder_(e, cuerpo);
}

function responder_(e, cuerpo) {
  var clave = (cuerpo && cuerpo.clave) || (e && e.parameter && e.parameter.clave);
  var correcta = PropertiesService.getScriptProperties().getProperty('CLAVE');
  if (!correcta) return json_({ ok: false, error: 'Falta crear la propiedad CLAVE en la configuración del script' });
  if (clave !== correcta) return json_({ ok: false, error: 'Clave incorrecta' });
  var candado = LockService.getScriptLock();
  candado.waitLock(20000);
  try {
    var f = archivo_(), guardado = {};
    try { guardado = JSON.parse(f.getBlob().getDataAsString() || '{}'); } catch (x) {}
    var res = guardado;
    if (cuerpo && cuerpo.datos) {
      res = fusionar_(guardado, cuerpo.datos);
      f.setContent(JSON.stringify(res));
      try { resumen_(res); } catch (x) {}
    }
    return json_({ ok: true, datos: res, servidor: new Date().toISOString() });
  } finally { candado.releaseLock(); }
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function archivo_() {
  var hoja = SpreadsheetApp.getActiveSpreadsheet();
  var carpeta = DriveApp.getFileById(hoja.getId()).getParents().next();
  var it = carpeta.getFilesByName(ARCHIVO);
  return it.hasNext() ? it.next() : carpeta.createFile(ARCHIVO, '{}', 'application/json');
}

/* Misma lógica de fusión que progreso.js: nunca se pierde avance de ningún dispositivo. */
function fusionar_(a, b) {
  function vacio() { return { v: 1, lecciones: {}, misiones: {}, tarjetas: {}, registro: {}, notas: {}, t: 0 }; }
  function comp(d) { var x = vacio(); d = d || {}; for (var k in x) if (d[k] == null) d[k] = x[k]; d.v = 1; return d; }
  function claves(x, y) { var s = {}; Object.keys(x).concat(Object.keys(y)).forEach(function (k) { s[k] = 1; }); return Object.keys(s); }
  a = comp(a); b = comp(b); var r = vacio();
  claves(a.lecciones, b.lecciones).forEach(function (k) {
    var x = a.lecciones[k] || {}, y = b.lecciones[k] || {};
    var c = [x.completado, y.completado].filter(function (v) { return !!v; });
    r.lecciones[k] = { visto: Math.max(x.visto || 0, y.visto || 0), completado: c.length ? Math.min.apply(null, c) : 0, nota: Math.max(x.nota || 0, y.nota || 0), intentos: Math.max(x.intentos || 0, y.intentos || 0), t: Math.max(x.t || 0, y.t || 0) };
  });
  claves(a.misiones, b.misiones).forEach(function (k) {
    var s = {}; ((a.misiones[k] || {}).ids || []).concat(((b.misiones[k] || {}).ids || [])).forEach(function (i) { s[i] = 1; });
    r.misiones[k] = { ids: Object.keys(s), t: Math.max((a.misiones[k] || {}).t || 0, (b.misiones[k] || {}).t || 0) };
  });
  ['tarjetas', 'notas'].forEach(function (g) {
    claves(a[g], b[g]).forEach(function (k) { var x = a[g][k], y = b[g][k]; r[g][k] = !x ? y : !y ? x : ((y.t || 0) > (x.t || 0) ? y : x); });
  });
  claves(a.registro, b.registro).forEach(function (k) {
    var x = a.registro[k] || {}, y = b.registro[k] || {};
    r.registro[k] = { seg: Math.max(x.seg || 0, y.seg || 0), rep: Math.max(x.rep || 0, y.rep || 0), lec: Math.max(x.lec || 0, y.lec || 0), nuevas: Math.max(x.nuevas || 0, y.nuevas || 0) };
  });
  r.t = Math.max(a.t || 0, b.t || 0);
  return r;
}

/* Resumen legible en la hoja de cálculo */
function resumen_(d) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  function hoja(nombre, cab, filas) {
    var h = ss.getSheetByName(nombre) || ss.insertSheet(nombre);
    h.clearContents();
    h.getRange(1, 1, 1, cab.length).setValues([cab]).setFontWeight('bold');
    if (filas.length) h.getRange(2, 1, filas.length, cab.length).setValues(filas);
  }
  function f(t) { return t ? new Date(t) : ''; }
  hoja('Lecciones', ['Tema', 'Visto', 'Dominado', 'Mejor nota', 'Intentos'],
    Object.keys(d.lecciones).sort().map(function (k) { var l = d.lecciones[k]; return [k, f(l.visto), f(l.completado), l.nota || 0, l.intentos || 0]; }));
  hoja('Actividad', ['Fecha', 'Minutos', 'Repasos', 'Temas dominados'],
    Object.keys(d.registro).sort().map(function (k) { var x = d.registro[k]; return [k, Math.round((x.seg || 0) / 60), x.rep || 0, x.lec || 0]; }));
  var ahora = Date.now(), porOrigen = {};
  Object.keys(d.tarjetas).forEach(function (k) {
    var c = d.tarjetas[k], o = String(c.o || '').split('/')[0] || 'otros';
    porOrigen[o] = porOrigen[o] || [0, 0, 0];
    porOrigen[o][0]++; if (c.nueva) porOrigen[o][1]++; else if (c.due <= ahora) porOrigen[o][2]++;
  });
  hoja('Repaso', ['Capítulo', 'Tarjetas', 'Sin estudiar', 'Pendientes hoy'],
    Object.keys(porOrigen).sort().map(function (k) { return [k].concat(porOrigen[k]); }));
}

/* Ejecuta esta función una vez desde el editor para autorizar el acceso a Drive y a la hoja. */
function probar() { Logger.log(archivo_().getName() + ' listo'); }
