#!/usr/bin/env python3
"""Arma los tutoriales de Linux: une CSS, motor, interfaz y el contenido de cada página.

Cada tutorial publicado sigue siendo un solo .html autocontenido; esta carpeta es la fuente.
  motor.js     Debian simulado: sistema de archivos, usuarios, apt, systemd, red, cron y bash
  ui.js        terminal, editor tipo nano, misiones y cuestionario
  paginas/     contenido de cada tema (cabecera, HTML y script con las misiones)
Uso:  python3 scripts/linux/build.py   y luego  python3 scripts/generar_catalogo.py
"""
import re, pathlib, html
B=pathlib.Path(__file__).parent
OUT=B.parent.parent/"linux"  # carpeta del capítulo en la raíz del repo
OUT.mkdir(exist_ok=True)
css=(B/"comun.css").read_text().replace("<style>","").replace("</style>","")+(B/"ui.css").read_text()
motor=(B/"motor.js").read_text()
ui=(B/"ui.js").read_text()
TECLAS=[("tab","Tab"),("up","↑"),("down","↓"),("|","|"),("/","/"),("-","-"),("~","~"),(">",">"),("$","$"),("*","*"),('"','"'),("'","'"),("&&","&&"),("ctrlc","Ctrl+C")]
def armar(src):
    t=src.read_text()
    cab,resto=t.split("\n---\n",1)
    meta=dict(l.split(":",1) for l in cab.strip().splitlines())
    meta={k.strip():v.strip().strip('"') for k,v in meta.items()}
    cuerpo,js=resto.split("<!--SCRIPT-->",1)
    teclas="".join(f'<button type="button" data-k="{html.escape(k,quote=True)}" aria-label="{html.escape(v,quote=True)}">{html.escape(v)}</button>' for k,v in TECLAS)
    sig=meta.get("siguiente","")
    nav_sig=""
    if sig:
        a,tit=sig.split("|",1)
        nav_sig=f'<nav class="siguiente" aria-label="Siguiente tema">Siguiente tema: <a href="{a.strip()}">{tit.strip()}</a></nav>'
    page=f'''<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{meta["titulo"]}</title>
<meta name="description" content="{html.escape(meta["descripcion"],quote=True)}">
<meta name="tutorial:nivel" content="{meta["nivel"]}">
<meta name="tutorial:fecha" content="{meta["fecha"]}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=JetBrains+Mono:wght@400;600&display=swap">
<style>{css}</style>
<script src="../progreso.js"></script>
<script src="../practica.js"></script>
</head>
<body class="con-consola">
<div class="hoja">
<nav class="volver" aria-label="Navegación"><a href="../index.html">← Cuaderno de estudio</a></nav>
<p class="etiqueta">{meta["semana"]}</p>
<h1>{meta["titulo"]}</h1>
{cuerpo.strip()}
<section class="leccion" aria-labelledby="repaso"><h2 id="repaso">Comprueba que entendiste</h2><div id="quiz"></div></section>
{nav_sig}
<footer>Material de estudio personal. La terminal es una simulación de Debian 13 que corre en tu navegador: se comporta como la real en lo esencial, con salidas simplificadas. Lo que hagas aquí no toca ningún equipo. No es asesoría financiera.</footer>
</div>
<aside id="consola" class="consola" aria-label="Terminal del laboratorio">
<div class="barra"><button type="button" id="t-tg" class="titulo-t" aria-expanded="true" aria-controls="t-pant">⌨ terminal</button><button type="button" id="t-limpiar" class="ocultable">Limpiar</button><button type="button" id="t-rein" title="Deja el Debian simulado como nuevo">Reiniciar</button><span class="prog" id="t-prog"></span></div>
<div id="t-pant" class="pantalla" role="log" aria-live="polite" aria-label="Salida de la terminal"></div>
<form id="t-form" class="linea" autocomplete="off"><label id="t-prompt" for="t-cmd"></label><input id="t-cmd" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-label="Escribe una orden"></form>
<div class="teclas" id="t-teclas">{teclas}</div>
</aside>
<div class="editor" id="t-ed" role="dialog" aria-modal="true" aria-label="Editor de texto">
<div class="cab"><span id="t-ed-prog">GNU nano 8.4</span><span id="t-ed-nom"></span><span>&nbsp;</span></div>
<textarea id="t-ed-txt" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Contenido del archivo"></textarea>
<div class="estado" id="t-ed-estado" aria-live="polite"></div>
<div class="pie"><button type="button" id="t-ed-g"><b>^O</b>Guardar</button><button type="button" id="t-ed-x"><b>^X</b>Salir</button><button type="button" id="t-ed-gs"><b>✓</b>Guardar y salir</button></div>
<div class="nota" id="t-ed-nota"></div>
</div>
<script>
{motor}
</script>
<script>
{ui}
</script>
<script>
(function(){{
"use strict";
{js.strip()}
}})();
</script>
</body>
</html>
'''
    (OUT/meta["archivo"]).write_text(page)
    return meta["archivo"],len(page)
for src in sorted((B/"paginas").glob("*.html")):
    print(*armar(src))
