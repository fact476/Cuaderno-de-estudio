#!/usr/bin/env python3
"""Inserta la capa visual en los tutoriales de hacking-etico/.

Cada página recibe, antes de su primera lección, una sección «Míralo funcionar» con
uno o más dibujos interactivos (data-vis), más el CSS y el JS de la capa visual en línea
(así cada tutorial sigue siendo un solo .html autocontenido).
Es idempotente: reemplaza lo que haya entre <!--visual-inicio--> y <!--visual-fin-->.
Fuente: scripts/hacking/visual.js, scripts/hacking/visual.css y la base scripts/linux/visual.css.
Uso:  python3 scripts/hacking/inyectar.py
"""
import re, pathlib
B = pathlib.Path(__file__).parent
RAIZ = B.parent.parent
CARPETA = RAIZ / "hacking-etico"
css = (RAIZ / "scripts/linux/visual.css").read_text() + (B / "visual.css").read_text()
js = (B / "visual.js").read_text()

PAGINAS = {
 "que-es-hacking-etico.html": (["fases"], "Antes de cualquier técnica, la autorización. Recorre las fases de una prueba real."),
 "laboratorio-propio.html": (["labred"], "El modo de red de una máquina virtual decide a quién puede alcanzar. Compara los cuatro."),
 "modelo-de-capas.html": (["encapsula"], "Sigue un mensaje desde el navegador hasta el servidor, sobre por sobre."),
 "ip-y-subredes.html": (["subredes"], "Cada cuadrito es una dirección de 192.168.1.0/24. Mueve el prefijo y mira cómo se reparte."),
 "tcp-udp-puertos.html": (["tcp"], "Cuatro conversaciones distintas: conexión normal, puerto cerrado, puerto filtrado y UDP."),
 "dns-arp-dhcp.html": (["dnsarp"], "Tres protocolos que trabajan en silencio cada vez que te conectas. Míralos mensaje a mensaje."),
 "leer-trafico.html": (["paquete"], "Un paquete real se ve así en un analizador de tráfico. Cada color es una capa."),
 "firewalls-y-segmentacion.html": (["zonas"], "Prueba distintos tráficos entre internet, la DMZ y la red interna."),
 "como-funciona-la-web.html": (["http"], "Una visita completa: desde pedir el formulario de ingreso hasta cerrar sesión."),
 "owasp-top-10.html": (["owaspmapa"], "Cada riesgo vive en una parte distinta de la aplicación."),
 "inyeccion-sql.html": (["sqlviz"], "Escribe como si fueras el usuario y mira qué parte termina siendo código para la base de datos."),
 "xss-y-mismo-origen.html": (["xssviz"], "El mismo comentario, mostrado mal y bien. Nada se ejecuta: es una vista del árbol que armaría el navegador."),
 "control-de-acceso.html": (["acceso"], "Ana está autenticada. ¿Puede ver cualquier factura? Depende de una sola revisión."),
 "criptografia-y-tls.html": (["hash"], "Escribe dos textos casi iguales y compara sus huellas SHA-256."),
 "deteccion-y-registros.html": (["alertas"], "Un ataque de fuerza bruta en un registro simulado. Ajusta la regla de alerta."),
 "ruta-de-laboratorios.html": (["ruta"], "Tu recorrido completo, etapa por etapa."),
}
# dibujos dentro de las lecciones: página -> {id de la lección: [tipos]}
LECCIONES = {
 "que-es-hacking-etico.html": {"l2": ["sombreros"]},
 "laboratorio-propio.html": {"l2": ["snapshots"]},
 "modelo-de-capas.html": {"l2": ["osi"]},
 "ip-y-subredes.html": {"l2": ["clasificaip"]},
 "tcp-udp-puertos.html": {"l2": ["perdida"], "l4": ["puertos"]},
 "dns-arp-dhcp.html": {"l1": ["registrosdns"]},
 "leer-trafico.html": {"l2": ["filtros"]},
 "firewalls-y-segmentacion.html": {"l3": ["idsips"]},
 "como-funciona-la-web.html": {"l2": ["estados"]},
 "inyeccion-sql.html": {"l3": ["capasdef"]},
 "xss-y-mismo-origen.html": {"l2": ["tiposxss"], "l3": ["origen"]},
 "control-de-acceso.html": {"l2": ["mfa"]},
 "criptografia-y-tls.html": {"l2": ["sal"]},
 "deteccion-y-registros.html": {"l3": ["incidentes"]},
}
MARCA_L = re.compile(r"<!--vis-l-->.*?<!--/vis-l-->", re.S)
MARCA = re.compile(r"<!--visual-inicio-->.*?<!--visual-fin-->\n?", re.S)
for nombre, (vis, intro) in PAGINAS.items():
    p = CARPETA / nombre
    t = MARCA_L.sub("", MARCA.sub("", p.read_text()))
    for lid, vs in LECCIONES.get(nombre, {}).items():
        h = re.search(r'<h2 id="%s">.*?</h2>' % lid, t, re.S)
        if not h:
            print("AVISO sin lección", lid, nombre); continue
        resto = t[h.end():]
        mm = re.search(r"</p>", resto)
        pos = h.end() + (mm.end() if mm and mm.start() < 1500 else 0)
        t = t[:pos] + "<!--vis-l-->" + "".join(f'<div data-vis="{v}"></div>' for v in vs) + "<!--/vis-l-->" + t[pos:]
    m = re.search(r'<section class="leccion" aria-labelledby="l1">', t)
    if not m:
        print("AVISO sin lección 1:", nombre); continue
    divs = "".join(f'<div data-vis="{v}"></div>' for v in vis)
    bloque = (f'<!--visual-inicio--><style>{css}</style>\n'
              f'<section class="leccion vis-sec" aria-labelledby="l0"><h2 id="l0">Míralo funcionar</h2>'
              f'<p class="vis-intro">{intro}</p>{divs}</section>\n'
              f'<script>\n{js}\n</script><!--visual-fin-->\n')
    t = t[:m.start()] + bloque + t[m.start():]
    p.write_text(t)
    print("ok", nombre, len(t))
