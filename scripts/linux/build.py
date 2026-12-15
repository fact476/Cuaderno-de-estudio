#!/usr/bin/env python3
"""Arma los tutoriales de Linux: une CSS, motor, interfaz y el contenido de cada página.

Cada tutorial publicado sigue siendo un solo .html autocontenido; esta carpeta es la fuente.
  motor.js     Debian simulado: sistema de archivos, usuarios, apt, systemd, red, cron y bash
  ui.js        terminal, editor tipo nano, misiones y cuestionario
  paginas/     contenido de cada tema (cabecera, HTML y script con las misiones)
Uso:  python3 scripts/linux/build.py   y luego  python3 scripts/generar_catalogo.py
"""
import re, pathlib, html, json
B=pathlib.Path(__file__).parent
OUT=B.parent.parent/"linux"  # carpeta del capítulo en la raíz del repo
OUT.mkdir(exist_ok=True)
css=(B/"comun.css").read_text().replace("<style>","").replace("</style>","")+(B/"ui.css").read_text()+(B/"visual.css").read_text()
motor=(B/"motor.js").read_text()
ui=(B/"ui.js").read_text()
visual=(B/"visual.js").read_text()
TECLAS=[("tab","Tab"),("up","↑"),("down","↓"),("|","|"),("/","/"),("-","-"),("~","~"),(">",">"),("$","$"),("*","*"),('"','"'),("'","'"),("&&","&&"),("ctrlc","Ctrl+C")]
def leer(src):
    t=src.read_text()
    cab,resto=t.split("\n---\n",1)
    meta=dict(l.split(":",1) for l in cab.strip().splitlines())
    meta={k.strip():v.strip().strip('"') for k,v in meta.items()}
    cuerpo,js=resto.split("<!--SCRIPT-->",1)
    m=re.search(r'clave:"([^"]+)"',js)
    meta["clave"]=m.group(1) if m else ""
    meta["total"]=len(re.findall(r'\{id:"',js))
    sem=re.search(r"Semana (\d+)",meta["semana"])
    meta["corto"]=f"Semana {sem.group(1)}" if sem else "Mapa"
    return meta,cuerpo,js
FUENTES=sorted((B/"paginas").glob("*.html"))
METAS={f:leer(f)[0] for f in FUENTES}
# orden del curso: el de rutas.json
_r=json.loads((B.parent.parent/"rutas.json").read_text())
_orden=[t["archivo"].split("/",1)[1] for x in _r["rutas"] if x["id"]=="linux" for t in x["temas"]]
CURSO=sorted(METAS.values(),key=lambda m:_orden.index(m["archivo"]) if m["archivo"] in _orden else 99)
CURSO_JS=json.dumps([{"a":m["archivo"],"t":m["titulo"],"s":m["corto"],"k":m["clave"],"n":m["total"]} for m in CURSO],ensure_ascii=False)
MENU_CSS="""
.barra-curso{position:sticky;top:0;z-index:45;display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:-16px -16px 0;padding:10px 16px;background:var(--papel);border-bottom:1px solid var(--regla)}
.barra-curso a{color:var(--tinta);font-weight:700;text-decoration:none;border-bottom:1.5px solid currentColor}
.barra-curso .esp{flex:1}
.barra-curso a[aria-label]{font-size:24px;line-height:1;border:0;padding:0 6px}
.barra-curso button{font-size:14px;padding:6px 10px}
.barra-curso .bt-menu{background:var(--marcador);color:var(--marcador-tinta);border-color:var(--marcador-tinta);font-weight:700}
.fondo-menu{position:fixed;inset:0;z-index:300;background:rgba(0,0,0,.35)}
.menu-curso{position:fixed;top:0;left:0;bottom:0;z-index:301;width:min(360px,88vw);background:var(--hoja);border-right:2px solid var(--regla);box-shadow:6px 0 24px rgba(0,0,0,.25);overflow-y:auto;padding:14px 16px 40px;transform:translateX(-105%);transition:transform .2s ease}
.menu-curso.abierto{transform:none}
.menu-curso h2{font-size:20px;margin:14px 0 6px}
.menu-curso .cab{display:flex;justify-content:space-between;align-items:center}
.menu-curso ol{list-style:none;margin:0;padding:0}
.menu-curso li a{display:grid;grid-template-columns:4.6em minmax(0,1fr) auto;gap:6px;align-items:center;padding:8px 6px;border-radius:6px;color:var(--tinta);text-decoration:none;border-bottom:1px solid var(--regla)}
.menu-curso li a:hover{background:var(--suave)}
.menu-curso li a .sem{font-family:var(--f-mono);font-size:12px;opacity:.75}
.menu-curso li a .pr{font-family:var(--f-mono);font-size:12px;opacity:.8;white-space:nowrap}
.menu-curso li a .pr.lista{color:var(--alza);opacity:1;font-weight:700}
.menu-curso li.actual a{background:var(--marcador);color:var(--marcador-tinta);font-weight:700}
.menu-curso .secciones a{display:block;padding:6px 6px;color:var(--tinta);text-decoration:none;border-left:3px solid var(--regla);margin:2px 0}
.menu-curso .secciones a:hover{border-left-color:var(--marcador);background:var(--suave)}
.menu-curso .total{font-size:14px;margin:4px 0 0}
.nav-curso{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:24px 0}
.nav-curso a{color:var(--tinta);font-weight:700;text-decoration:none;border-bottom:1.5px solid currentColor}
@media (prefers-reduced-motion:reduce){.menu-curso{transition:none}}
"""
MENU_JS="""
(function(){
"use strict";
const CURSO=__CURSO__;const AQUI="__AQUI__";
const leerM=k=>{let v=[];try{v=JSON.parse(localStorage.getItem(k)||"[]")}catch(e){}if(window.PROG&&PROG.misiones){try{v=v.concat(PROG.misiones(k)||[])}catch(e){}}return new Set(v).size};
const m=document.getElementById("menu-curso"),f=document.getElementById("fondo-menu"),bt=document.getElementById("bt-menu");
function pintar(){let hechas=0,tot=0;
  document.getElementById("menu-lista").innerHTML=CURSO.map(c=>{const h=Math.min(leerM(c.k),c.n);hechas+=h;tot+=c.n;const lista=c.n&&h>=c.n;
    return `<li class="${c.a===AQUI?"actual":""}"><a href="${c.a}"${c.a===AQUI?' aria-current="page"':""}><span class="sem">${c.s}</span><span>${c.t}</span><span class="pr${lista?" lista":""}">${lista?"✓":h+"/"+c.n}</span></a></li>`}).join("");
  document.getElementById("menu-total").textContent=`Llevas ${hechas} de ${tot} misiones del curso (${tot?Math.round(hechas/tot*100):0} %).`;
  document.getElementById("menu-secc").innerHTML=[...document.querySelectorAll(".hoja h2[id]")].map(h=>`<a href="#${h.id}">${h.textContent}</a>`).join("")}
function abrir(){pintar();f.hidden=false;m.hidden=false;requestAnimationFrame(()=>m.classList.add("abierto"));bt.setAttribute("aria-expanded","true");const a=m.querySelector("li.actual a")||m.querySelector("a");if(a)a.focus()}
function cerrar(){m.classList.remove("abierto");f.hidden=true;bt.setAttribute("aria-expanded","false");setTimeout(()=>{if(!m.classList.contains("abierto"))m.hidden=true},220);bt.focus()}
bt.addEventListener("click",()=>m.classList.contains("abierto")?cerrar():abrir());
f.addEventListener("click",cerrar);document.getElementById("menu-cerrar").addEventListener("click",cerrar);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&m.classList.contains("abierto"))cerrar()});
document.getElementById("menu-secc").addEventListener("click",e=>{if(e.target.closest("a"))cerrar()});
})();
"""
def armar(src):
    meta,cuerpo,js=leer(src)
    teclas="".join(f'<button type="button" data-k="{html.escape(k,quote=True)}" aria-label="{html.escape(v,quote=True)}">{html.escape(v)}</button>' for k,v in TECLAS)
    i=[m["archivo"] for m in CURSO].index(meta["archivo"])
    ant=CURSO[i-1] if i>0 else None
    sigm=CURSO[i+1] if i+1<len(CURSO) else None
    nav_sig='<nav class="nav-curso" aria-label="Temas del curso">'+(f'<a href="{ant["archivo"]}">← {ant["corto"]}: {ant["titulo"]}</a>' if ant else '<span></span>')+(f'<a href="{sigm["archivo"]}">{sigm["corto"]}: {sigm["titulo"]} →</a>' if sigm else '<a href="../index.html">Volver al cuaderno →</a>')+'</nav>'
    barra=('<header class="barra-curso"><a href="../index.html">← Cuaderno</a><span class="esp"></span>'
      +(f'<a href="{ant["archivo"]}" aria-label="Tema anterior: {html.escape(ant["titulo"],quote=True)}" title="{html.escape(ant["titulo"],quote=True)}">‹</a>' if ant else '')
      +f'<button type="button" class="bt-menu" id="bt-menu" aria-expanded="false" aria-controls="menu-curso">☰ Temas · {meta["corto"]}</button>'
      +(f'<a href="{sigm["archivo"]}" aria-label="Tema siguiente: {html.escape(sigm["titulo"],quote=True)}" title="{html.escape(sigm["titulo"],quote=True)}">›</a>' if sigm else '')+'</header>')
    menu=('<div class="fondo-menu" id="fondo-menu" hidden></div><nav class="menu-curso" id="menu-curso" aria-label="Temas del curso de Linux" hidden>'
      '<div class="cab"><strong>Linux en consola</strong><button type="button" id="menu-cerrar" aria-label="Cerrar menú">✕</button></div>'
      '<p class="total" id="menu-total"></p><h2>Temas</h2><ol id="menu-lista"></ol><h2>En esta página</h2><div class="secciones" id="menu-secc"></div></nav>')
    menu_js=MENU_JS.replace("__CURSO__",CURSO_JS).replace("__AQUI__",meta["archivo"])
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
<style>{css}{MENU_CSS}</style>
<script src="../progreso.js"></script>
<script src="../practica.js"></script>
</head>
<body class="con-consola">
<div class="hoja">
{barra}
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
{visual}
</script>
{menu}
<script>{menu_js}</script>
<script>
(function(){{
"use strict";
{js.strip()}
}})();
</script>
<script>VIS.montar();</script>
</body>
</html>
'''
    (OUT/meta["archivo"]).write_text(page)
    return meta["archivo"],len(page)
for src in FUENTES:
    print(*armar(src))
