#!/usr/bin/env python3
"""Imprime el texto de un tema (sin scripts, estilos ni la capa de mejoras) para revisarlo."""
import re, html, sys, pathlib
for a in sys.argv[1:]:
    t = pathlib.Path(a).read_text(encoding="utf-8")
    t = re.sub(r"<!--mejora-inicio-->.*?<!--mejora-fin-->", "", t, flags=re.S)
    b = re.sub(r"<script.*?</script>|<style.*?</style>|<head>.*?</head>", "", t, flags=re.S)
    b = re.sub(r"<(br|p|li|h\d|tr|div)[^>]*>", "\n", b)
    b = re.sub(r"<[^>]+>", " ", b); b = html.unescape(b)
    b = "\n".join(re.sub(r"[ \t]+", " ", l).strip() for l in b.split("\n"))
    b = re.sub(r"\n{2,}", "\n", b)
    print("=" * 10, a, "\n", b[:int(sys.argv[0] and 5200)])
