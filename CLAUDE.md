# Cuaderno de estudio

Sitio estático en GitHub Pages con tutoriales interactivos en español. Empezó con
trading (acciones, ETFs, futuros), gestión del riesgo, automatización, IA aplicada y
seguridad informática defensiva. Publicado en https://fact476.github.io/Cuaderno-de-estudio/

## Cómo se alimenta el menú

- `rutas.json` es el plan de estudio: capítulos (rutas) y temas planeados, cada uno con su `archivo`.
- Cada tutorial es un `.html` en la carpeta de su ruta y se describe con etiquetas en `<head>`:
  `<title>`, `<meta name="description">`, `tutorial:nivel` (básico | intermedio | avanzado),
  `tutorial:fecha` (AAAA-MM-DD) y, opcional, `tutorial:estado` = `progreso`.
- `scripts/generar_catalogo.py` cruza el plan con los archivos y escribe `catalogo.json`.
  `index.html` solo lee `catalogo.json`; nunca se edita para agregar temas.
- El workflow `.github/workflows/publicar.yml` corre el generador y publica en cada push a `main`.

## Agregar un tutorial

1. Partir de `plantilla.html` (o adaptar uno existente) y guardarlo como `carpeta-de-la-ruta/nombre.html`.
   Si el tema ya está en `rutas.json`, usar exactamente su `archivo`.
2. Llenar las etiquetas meta. Incluir el enlace `../index.html` para volver al menú.
3. Correr `python3 scripts/generar_catalogo.py` y revisar que no salgan avisos.
4. Commit y push a `main`. La página se actualiza sola en uno o dos minutos.
5. Agregar una fila (fecha, capítulo, tutorial con enlace) a la bitácora de la página de Notion
   "Cuaderno de estudio", en el hub Trading, y actualizar ahí el siguiente tema.

Para agregar o reordenar temas del plan, editar `rutas.json`. No editar `catalogo.json` a mano.

## Capa común de aprendizaje (buenas prácticas)

- `progreso.js` guarda el avance en el navegador (lecciones, misiones, notas, tarjetas de repaso
  espaciado, minutos por día) y lo sincroniza con Google Drive vía Apps Script
  (`scripts/comun/apps-script.gs`, guía en `sincronizar.html`). Nunca subir la URL ni la clave.
- `practica.js` agrega a cada tutorial: pregunta previa, primer intento del cuestionario,
  dominio con 80 %, paso de las preguntas al repaso espaciado y resumen con palabras propias.
- Todo tutorial carga `../progreso.js` y `../practica.js` en el `<head>` y su cuestionario llama
  `CUADERNO.preguntas(lista)` y `CUADERNO.respuesta(i, acierto)`. Para los tutoriales hechos a mano
  esto lo deja listo `python3 scripts/comun/conectar_tutoriales.py` (es idempotente: correrlo
  después de agregar un tema nuevo).
- Aplicación instalable (PWA): `manifest.webmanifest`, `sw.js` e `iconos/`. `progreso.js` enlaza el manifiesto y
  registra `sw.js` en todas las páginas. Las páginas van primero a la red y, sin internet, usan la copia guardada;
  al instalarse se descargan todos los temas del catálogo. Si cambia la lista de archivos base, subir `VERSION` en `sw.js`.
- La portada (`index.html`) muestra «Tu sesión de hoy»: repaso de tarjetas, siguiente tema, repaso mixto
  semanal y sincronización.
- `repaso/mixto.html` mezcla preguntas de varios temas (práctica intercalada). Su banco
  `repaso/preguntas.json` se regenera con `python3 scripts/comun/extraer_preguntas.py` al agregar temas.
- Cada cuestionario debería tener al menos 6 preguntas, la mayoría de aplicación (casos, cálculos,
  decisiones), no de definición.

Capítulo Inglés: los `.html` de `ingles/` se generan con `python3 scripts/ingles/build.py`
(`ingles.js` motor con voz y micrófono, `paginas/` una lección por archivo con sus datos).
Las lecciones planeadas están en `rutas.json`; para crear una, copiar una página de `paginas/`.

Capítulo Linux: los `.html` de `linux/` se generan. Se edita la fuente en `scripts/linux/`
(`motor.js` es el Debian simulado, `ui.js` la terminal y las misiones, `visual.js` y `visual.css` los dibujos
interactivos conectados a la terminal —se insertan con `<div data-vis="tipo"></div>` en una página—, `paginas/` el contenido)
y se corre `python3 scripts/linux/build.py`. No editar a mano los archivos de `linux/`.

Capítulo Hacking ético: los tutoriales de `hacking-etico/` se hacen a mano, pero la sección «Míralo funcionar»
(dibujos interactivos) se inserta con `python3 scripts/hacking/inyectar.py` desde `scripts/hacking/visual.js` y
`visual.css` (base: `scripts/linux/visual.css`). Para cambiar un dibujo, editar la fuente y volver a correr el script.

## Reglas

- Un tutorial = un solo archivo `.html` con su CSS y JS adentro; lo único externo permitido son
  `../progreso.js` y `../practica.js` (la capa común) y librerías por CDN.
- Todo en español, con datos simulados y el aviso de que no es asesoría financiera.
- El repositorio es público: nunca subir IPs, puertos, usuarios, llaves, tokens, números de cuenta,
  posiciones u órdenes reales, ni nombres de sistemas o bots propios. Los ejemplos usan cifras genéricas.
- Seguridad informática y hacking ético: contenido conceptual y defensivo (cómo funciona cada falla y cómo se
  corrige y detecta). Las prácticas van en el laboratorio propio aislado o en plataformas que lo autorizan
  (PortSwigger Academy, TryHackMe, Hack The Box, OverTheWire). Nada dirigido a sistemas de terceros.
- Probar en local con `python3 -m http.server 8000` y abrir http://localhost:8000
