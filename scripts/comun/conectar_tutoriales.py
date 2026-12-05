#!/usr/bin/env python3
"""Conecta los tutoriales hechos a mano con la capa común de buenas prácticas.

- Carga ../progreso.js y ../practica.js en el <head> (antes de los scripts del tema).
- Engancha el cuestionario del tema para que cuente el primer intento y pase las
  preguntas al repaso espaciado.
Es idempotente: se puede correr varias veces. Los capítulos generados (linux/, ingles/)
se arman con su propio build.py y se omiten aquí."""
import pathlib, re, sys
RAIZ = pathlib.Path(__file__).resolve().parents[2]
OMITIR = {"linux", "ingles", "scripts", ".github"}
TAG = '<script src="../progreso.js"></script>\n<script src="../practica.js"></script>\n'
def parchar(t, nombre):
    avisos = []
    if "../practica.js" not in t:
        t = t.replace("</head>", TAG + "</head>", 1)
    # cuestionario estándar quiz(id, preguntas)
    a = "function quiz(id,preguntas){\n  const qz=$(id);if(!qz)return;"
    if a in t and "CUADERNO.preguntas(preguntas)" not in t:
        t = t.replace(a, a + "if(window.CUADERNO)CUADERNO.preguntas(preguntas);")
    b = 'if(j===p.c){b.classList.add("bien");'
    if b in t and "CUADERNO.respuesta(k" not in t:
        t = t.replace(b, 'if(window.CUADERNO)CUADERNO.respuesta(k,j===p.c);' + b)
    # la-neurona: preguntas propias
    c = 'const qz=$("quiz");\n  preguntas.forEach'
    if c in t and "CUADERNO.preguntas(preguntas)" not in t:
        t = t.replace(c, 'const qz=$("quiz");if(window.CUADERNO)CUADERNO.preguntas(preguntas);\n  preguntas.forEach')
    # velas-japonesas
    d = "function build(){\n    boxEl.innerHTML=\"\";"
    if d in t and "CUADERNO.preguntas(Q" not in t:
        t = t.replace(d, "function build(){\n    if(window.CUADERNO)CUADERNO.preguntas(Q);boxEl.innerHTML=\"\";")
    e = "var ok=oi===q.a;"
    if e in t and "CUADERNO.respuesta(qi,ok)" not in t:
        t = t.replace(e, e + "if(window.CUADERNO)CUADERNO.respuesta(qi,ok);")
    # que-es-un-futuro
    f = 'tarjetas("#preguntas", PREGUNTAS, "#preg-puntaje", "Aciertos");\n'
    if f in t and "CUADERNO.preguntas(PREGUNTAS)" not in t:
        t = t.replace(f, 'if(window.CUADERNO)CUADERNO.preguntas(PREGUNTAS);\n  ' + f, 1)
    g = "var bien = oi === q.a;"
    if g in t and "CUADERNO.respuesta(qi" not in t:
        t = t.replace(g, g + " if(window.CUADERNO && lista === PREGUNTAS) CUADERNO.respuesta(qi, bien);")
    if "CUADERNO.preguntas" not in t:
        avisos.append("sin cuestionario enganchado")
    return t, avisos
n = 0
for f in sorted(RAIZ.glob("*/*.html")):
    if f.parts[-2] in OMITIR:
        continue
    t0 = f.read_text(encoding="utf-8")
    t, av = parchar(t0, f.name)
    if t != t0:
        f.write_text(t, encoding="utf-8"); n += 1
    for a in av:
        print("AVISO", f.relative_to(RAIZ), a)
print(n, "tutoriales actualizados")
