#!/usr/bin/env python3
"""Arma las lecciones del curso de inglés: una página autocontenida por lección.
Fuente: ingles.js (motor), ingles.css y paginas/*.html (contenido de cada lección).
Uso:  python3 scripts/ingles/build.py   y luego  python3 scripts/generar_catalogo.py"""
import pathlib, html, re
B=pathlib.Path(__file__).parent
OUT=B.parent.parent/"ingles"; OUT.mkdir(exist_ok=True)
css=(B/"comun.css").read_text().replace("<style>","").replace("</style>","")+(B/"ingles.css").read_text()
motor=(B/"ingles.js").read_text()
def partes(t):
    cab,resto=t.split("\n---\n",1)
    meta={}
    for l in cab.strip().splitlines():
        k,v=l.split(":",1);meta[k.strip()]=v.strip().strip('"')
    sec={};nom=None;buf=[]
    for l in resto.split("\n"):
        m=re.match(r"<!--([A-Z]+)-->\s*$",l)
        if m:
            if nom:sec[nom]="\n".join(buf).strip()
            nom=m.group(1);buf=[]
        else:buf.append(l)
    if nom:sec[nom]="\n".join(buf).strip()
    return meta,sec
paginas=sorted((B/"paginas").glob("*.html"))
todas=[partes(p.read_text()) for p in paginas]
mapa="".join(f'<a href="{m["archivo"]}">{html.escape(m["corto"])}</a>' for m,_ in todas)
for meta,sec in todas:
    sig=meta.get("siguiente","")
    nav=""
    if sig:
        a,t=sig.split("|",1);nav=f'<nav class="siguiente" aria-label="Siguiente lección">Siguiente: <a href="{a.strip()}">{t.strip()}</a></nav>'
    def S(n,h):
        return h if sec.get(n) else ""
    n=0
    def num():
        nonlocal_n[0]+=1;return nonlocal_n[0]
    nonlocal_n=[0]
    cuerpo=[]
    if sec.get("INTRO"):cuerpo.append(sec["INTRO"])
    if sec.get("DATOS") and "dialogo" in sec["DATOS"]:
        cuerpo.append(f'''<section class="leccion" aria-labelledby="s-dial"><h2 id="s-dial">{num()}. Escucha primero</h2>
<p>Escucha la conversación <strong>dos veces sin leer</strong>. Intenta captar el sentido con lo que reconozcas; después muestra el texto y, al final, la traducción. Tu oído aprende más cuando primero se esfuerza.</p>
<div class="botones"><button type="button" class="btn" id="dial-oir">▶ Escuchar la conversación</button><button type="button" class="btn sec" id="dial-ver">Mostrar el texto en inglés</button><button type="button" class="btn sec" id="dial-tra">Mostrar la traducción</button></div>
<div class="dialogo" id="dialogo"></div></section>''')
    if sec.get("DATOS") and "vocab" in sec["DATOS"]:
        cuerpo.append(f'''<section class="leccion" aria-labelledby="s-voc"><h2 id="s-voc">{num()}. Palabras y frases clave</h2>
<p>Escucha cada una (🔊 normal, 🐢 lento) y repítela en voz alta. "Suena" es una ayuda aproximada con letras del español; el audio manda.</p><div class="vocab" id="vocab"></div></section>''')
    if sec.get("GRAMATICA"):
        cuerpo.append(f'<section class="leccion" aria-labelledby="s-gra"><h2 id="s-gra">{num()}. Cómo funciona</h2>\n{sec["GRAMATICA"]}\n</section>')
    if sec.get("PRONUNCIACION"):
        cuerpo.append(f'<section class="leccion" aria-labelledby="s-pro"><h2 id="s-pro">{num()}. Pronunciación</h2>\n{sec["PRONUNCIACION"]}\n<div id="pares"></div></section>')
    cuerpo.append(f'''<section class="leccion" aria-labelledby="s-pra"><h2 id="s-pra">{num()}. Práctica guiada</h2>
<p>De lo más fácil a lo más exigente: reconocer, ordenar, escuchar y escribir, y por último producir. Equivocarse aquí no cuenta: es parte de aprender.</p><div id="practica"></div></section>''')
    if sec.get("DATOS") and "dialogo" in sec["DATOS"]:
        cuerpo.append(f'''<section class="leccion" aria-labelledby="s-hab"><h2 id="s-hab">{num()}. Habla: sombra y conversación</h2>
<p><strong>Sombra</strong> (<em>shadowing</em>): escucha una frase y repítela de inmediato copiando ritmo y entonación, como un eco. Primero lento, luego normal. Con 🎤 el navegador te dice qué palabras entendió.</p>
<div id="sombra"></div>
<h3>Tu turno en la conversación</h3><div id="conversa"></div></section>''')
    cuerpo.append(f'''<section class="leccion" aria-labelledby="s-pru"><h2 id="s-pru">{num()}. Prueba final</h2>
<p id="prueba-estado"></p><div id="prueba"></div></section>''')
    if sec.get("MUNDO"):
        cuerpo.append(f'<section class="leccion" aria-labelledby="s-mun"><h2 id="s-mun">{num()}. Hoy, fuera del cuaderno</h2>\n{sec["MUNDO"]}\n</section>')
    page=f'''<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{meta["titulo"]}</title>
<meta name="description" content="{html.escape(meta["descripcion"],quote=True)}">
<meta name="tutorial:nivel" content="{meta["nivel"]}">
<meta name="tutorial:fecha" content="{meta["fecha"]}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=JetBrains+Mono:wght@400;600&display=swap">
<style>{css}</style>
<script src="../progreso.js"></script>
</head>
<body>
<div class="hoja">
<nav class="volver" aria-label="Navegación"><a href="../index.html">← Cuaderno de estudio</a></nav>
<nav class="mapa" aria-label="Lecciones del curso">{mapa}</nav>
<p class="etiqueta">{meta["leccion"]} · {meta["mcer"]} · unos {meta["minutos"]} minutos</p>
<h1>{meta["titulo"]}</h1>
<p>{meta["descripcion"]}</p>
<ul class="objetivos" aria-label="Al terminar podrás">{sec.get("OBJETIVOS","")}</ul>
<p class="aviso-voz" id="sin-voz" hidden>No encuentro voces en inglés en este navegador. En Android instala o activa la voz «Inglés (Estados Unidos)» en Ajustes → Texto a voz; en computador usa Chrome o Edge.</p>
<p class="chico" id="sin-micro" hidden>Este navegador no reconoce la voz: los ejercicios de hablar se autoevalúan. Para que te corrija la pronunciación usa Chrome (Android, Windows o Mac).</p>
{chr(10).join(cuerpo)}
{nav}
<footer>Material de estudio personal. El audio lo genera la voz del navegador; si suena robótica, prueba otra voz en Chrome o Edge. No es asesoría financiera.</footer>
</div>
<script>
{motor}
</script>
<script>
(function(){{"use strict";
const LECCION={sec["DATOS"]};
ING.iniciar(LECCION);
}})();
</script>
</body>
</html>
'''
    (OUT/meta["archivo"]).write_text(page)
    print(meta["archivo"],len(page))
