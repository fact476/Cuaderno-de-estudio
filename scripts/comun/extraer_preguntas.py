#!/usr/bin/env python3
"""Reúne las preguntas de los cuestionarios de cada tema en repaso/preguntas.json
para el repaso mixto por capítulo (práctica intercalada). Correr tras agregar o cambiar temas."""
import json, pathlib, re, subprocess
R = pathlib.Path(__file__).resolve().parents[2]
cat = json.loads((R / "catalogo.json").read_text())
def literal(texto, inicio):
    i = texto.index("[", inicio); d = 0; q = None; j = i
    while j < len(texto):
        c = texto[j]
        if q:
            if c == "\\": j += 2; continue
            if c == q: q = None
        elif c in "\"'`": q = c
        elif c == "[": d += 1
        elif c == "]":
            d -= 1
            if d == 0: return texto[i:j + 1]
        j += 1
def evaluar(js):
    r = subprocess.run(["node", "-e", "const a=(" + js + ");process.stdout.write(JSON.stringify(a))"], capture_output=True, text=True)
    return json.loads(r.stdout) if r.returncode == 0 else []
out = {}
for ruta in cat["rutas"]:
    if ruta["id"] == "ingles": continue
    temas = []
    for t in ruta["temas"]:
        if t["estado"] != "listo": continue
        f = R / t["archivo"]; s = f.read_text(encoding="utf-8"); lista = []
        for marca in ['quiz("quiz",', "var Q=[", "var PREGUNTAS = [", "const preguntas=[", "var P=["]:
            if marca in s:
                bruto = evaluar(literal(s, s.index(marca)))
                for p in bruto:
                    if p.get("bars") or p.get("trend"): continue
                    q = p.get("q") or p.get("p"); c = p.get("c", p.get("a"))
                    if q and p.get("o") and c is not None: lista.append({"q": q, "o": p["o"], "c": c, "e": p.get("e", "")})
                break
        if lista: temas.append({"archivo": t["archivo"], "titulo": t["titulo"], "preguntas": lista})
    if temas: out[ruta["id"]] = {"titulo": ruta["titulo"], "temas": temas}
(R / "repaso" / "preguntas.json").write_text(json.dumps(out, ensure_ascii=False, indent=0))
print({k: sum(len(t["preguntas"]) for t in v["temas"]) for k, v in out.items()})
