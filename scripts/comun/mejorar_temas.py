#!/usr/bin/env python3
"""Aplica las mejoras pedagógicas de scripts/comun/mejoras/*.json a los temas hechos a mano.

Por tema (clave = archivo, p. ej. "riesgo/multiplos-r.html"):
  "preguntas": [{q, o, c, e}]  preguntas de aplicación que se suman al cuestionario
  "ejemplo":   HTML de un ejemplo resuelto paso a paso (opcional)
  "practica":  HTML de la práctica real fuera de la página (opcional)
Es idempotente: borra lo que agregó antes (marcas /*mejora*/ y <!--mejora-inicio-->) y lo vuelve a poner."""
import json, pathlib, re, html as H
R = pathlib.Path(__file__).resolve().parents[2]
MARCAS = [('quiz("quiz",', "qc"), ("var Q=[", "pa"), ("var PREGUNTAS = [", "pa"), ("const preguntas=[", "qc"), ("var P=[", "qc")]
ANCLAS = ['<section class="leccion" aria-labelledby="repaso">', '<section class="lesson" id="quiz">', '<section class="leccion" id="repaso"',
          '<section class="exp" id="repaso-red"', '<section class="leccion" aria-labelledby="l6">\n    <h2 id="l6">6. Comprueba que entendiste</h2>']
ESTILO = """<style>
.mj-sec{background:var(--hoja,#f8faf6);border:1px solid var(--regla,#c6d1ca);border-radius:6px;padding:20px;margin-top:22px}
.mj-sec h2{font-family:var(--f-titulo,inherit);font-size:clamp(22px,3vw,28px);line-height:1.15;margin:0 0 10px}
.mj-sec h3{font-size:18px;margin:14px 0 6px}
.mj-real{border:2px dashed var(--alza,#1c6e52)}
.mj-chico{font-size:14.5px;color:var(--grafito,#56666b)}
.mj-pasos{counter-reset:mj;list-style:none;padding:0;margin:10px 0}
.mj-pasos>li{counter-increment:mj;display:grid;grid-template-columns:30px minmax(0,1fr);gap:4px 10px;padding:8px 0;border-bottom:1px solid var(--regla,#c6d1ca)}
.mj-pasos>li::before{content:counter(mj);width:26px;height:26px;border-radius:50%;background:var(--tinta,#17262e);color:var(--hoja,#fff);display:grid;place-items:center;font-weight:700;font-size:14px}
.mj-sec code{font-size:.9em}
.mj-sec .mj-res{border-left:4px solid var(--marcador,#f2cf4a);padding-left:12px;margin:10px 0}
.mj-sec table{border-collapse:collapse;width:100%;font-size:15px}.mj-sec td,.mj-sec th{text-align:left;padding:6px 8px;border-bottom:1px solid var(--regla,#c6d1ca)}
</style>"""
def fin_literal(t, i):
    i = t.index("[", i); d = 0; q = None; j = i
    while j < len(t):
        c = t[j]
        if q:
            if c == "\\": j += 2; continue
            if c == q: q = None
        elif c in "\"'`": q = c
        elif c == "[": d += 1
        elif c == "]":
            d -= 1
            if d == 0: return j
        j += 1
    raise ValueError("arreglo sin cierre")
def aplicar(archivo, m):
    f = R / archivo; t = f.read_text(encoding="utf-8"); avisos = []
    t = re.sub(r"/\*mejora\*/.*?/\*fin-mejora\*/", "", t, flags=re.S)
    t = re.sub(r"<!--mejora-inicio-->.*?<!--mejora-fin-->\n?", "", t, flags=re.S)
    if m.get("preguntas"):
        for marca, tipo in MARCAS:
            if marca in t:
                j = fin_literal(t, t.index(marca))
                items = []
                for p in m["preguntas"]:
                    o = {"q": p["q"], "o": p["o"], "c": p["c"], "e": p["e"]} if tipo == "qc" else {"p": p["q"], "o": p["o"], "a": p["c"], "e": p["e"]}
                    items.append(json.dumps(o, ensure_ascii=False))
                t = t[:j] + "/*mejora*/," + ",\n".join(items) + "/*fin-mejora*/" + t[j:]
                break
        else: avisos.append("no encontré el cuestionario")
    bloques = ""
    if m.get("ejemplo"):
        bloques += f'<section class="mj-sec" aria-labelledby="mj-ej"><h2 id="mj-ej">Ejemplo resuelto, paso a paso</h2>\n{m["ejemplo"]}\n</section>\n'
    if m.get("practica"):
        bloques += f'<section class="mj-sec mj-real" aria-labelledby="mj-pr"><h2 id="mj-pr">Práctica real</h2><p class="mj-chico">Fuera de esta página, con tus propios datos o tu cuenta de práctica. Unos 15 a 20 minutos.</p>\n{m["practica"]}\n</section>\n'
    if bloques:
        for a in ANCLAS:
            if a in t:
                t = t.replace(a, "<!--mejora-inicio-->" + ESTILO + "\n" + bloques + "<!--mejora-fin-->\n" + a, 1); break
        else: avisos.append("no encontré dónde poner las secciones")
    f.write_text(t, encoding="utf-8")
    return avisos
if __name__ == "__main__":
    n = 0
    for js in sorted((R / "scripts/comun/mejoras").glob("*.json")):
        datos = json.loads(js.read_text(encoding="utf-8"))
        for archivo, m in datos.items():
            for a in aplicar(archivo, m): print("AVISO", archivo, a)
            n += 1
    print(n, "temas mejorados")
