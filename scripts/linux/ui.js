/* Interfaz de la terminal del laboratorio: pantalla, línea de órdenes, editor y misiones */
const LAB=(function(){
"use strict";
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
let cfg,sh,hecho=new Set(),hist=[],hpos=0,oyentes=[],borrador="";
const guardar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const cargar=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
function pintar(s){
  // escapa y convierte las marcas de color del motor en spans
  return esc(s).replace(/\u0001(\w+)\u0002([^\u0003]*)\u0003/g,(m,c,t)=>`<span class="${c}">${t}</span>`);
}
function promptHTML(){const p=sh.prompt();return `<span class="pr">${esc(p.user)}@${esc(p.host)}:<span class="dir">${esc(p.dir)}</span>${p.sym}</span> `}
function escribir(html,cls){const pan=$("t-pant");const d=document.createElement("div");if(cls)d.className=cls;d.innerHTML=html;pan.appendChild(d);
  while(pan.childNodes.length>600)pan.removeChild(pan.firstChild);pan.scrollTop=pan.scrollHeight}
function mostrarSalida(salida){
  salida=salida.map(x=>({s:x.s,err:x.err}));for(let k=salida.length-1;k>=0;k--){if(salida[k].s){salida[k].s=salida[k].s.replace(/\n$/,"");break}}
  let html="";for(const x of salida){if(x.s.includes("\u0001limpiar")){$("t-pant").innerHTML="";html="";continue}html+=x.err?`<span class="err">${pintar(x.s)}</span>`:pintar(x.s)}
  if(html)escribir(html);
}
function actualizarPrompt(){
  const lab=$("t-prompt");const inp=$("t-cmd");
  if(sh.pending){lab.innerHTML=esc(sh.pending.texto.split("\n").pop()||"");inp.type=sh.pending.secreto?"password":"text";lab.removeAttribute("hidden")}
  else{lab.innerHTML=promptHTML();inp.type="text"}
}
function abrir(enfocar){const c=$("consola");c.classList.remove("cerrada");document.body.classList.remove("consola-cerrada");document.body.classList.add("con-consola");$("t-tg").setAttribute("aria-expanded","true");
  guardar("lab-consola-abierta",1);ajustarAlto();if(enfocar)setTimeout(()=>$("t-cmd").focus({preventScroll:true}),30)}
function cerrar(){const c=$("consola");c.classList.add("cerrada");document.body.classList.add("consola-cerrada");document.body.classList.remove("con-consola");$("t-tg").setAttribute("aria-expanded","false");guardar("lab-consola-abierta",0)}
function ajustarAlto(){
  if(window.innerWidth>=1100){$("consola").style.bottom="0px";return}
  const vv=window.visualViewport;const h=vv?vv.height:window.innerHeight;const teclado=vv&&window.innerHeight-vv.height>120;
  const alto=Math.round(Math.max(240,Math.min(h*(teclado?0.92:0.58),680)));
  document.documentElement.style.setProperty("--t-alto",alto+"px");
  const c=$("consola");if(vv&&teclado){c.style.bottom=Math.max(0,window.innerHeight-vv.height-vv.offsetTop)+"px"}else c.style.bottom="0px";
  const pan=$("t-pant");if(pan)pan.scrollTop=pan.scrollHeight;
}
/* ejecuta una línea como si la persona la hubiera escrito */
function correr(linea,mostrarEco=true){
  if(sh.pending){const p=sh.pending;if(mostrarEco){const pan=$("t-pant");const ult=pan.lastElementChild;
      if(ult&&!ult.classList.contains("logro"))ult.insertAdjacentHTML("beforeend",p.secreto?"":`<span class="eco">${esc(linea)}</span>`);else escribir(esc(p.texto.split("\n").pop())+(p.secreto?"":esc(linea)),"eco")}}
  else if(mostrarEco)escribir(promptHTML()+`<span class="eco">${esc(linea)}</span>`);
  if(!sh.pending&&linea.trim()){hist.push(linea);if(hist.length>200)hist.shift()}hpos=hist.length;
  const salida=sh.ejecutar(linea);mostrarSalida(salida);
  if(sh.editor)abrirEditor();
  despues();
}
function despues(){actualizarPrompt();revisarMisiones();oyentes.forEach(f=>{try{f(sh)}catch(e){console.error(e)}})}
/* ---------- autocompletar con Tab ---------- */
function completar(){
  const inp=$("t-cmd");const v=inp.value.slice(0,inp.selectionStart);const resto=inp.value.slice(inp.selectionStart);
  const m=v.match(/(^|[\s|;&])([^\s|;&]*)$/);const pal=m[2];const primera=!v.slice(0,v.length-pal.length).trim()||/[|;&]\s*$/.test(v.slice(0,v.length-pal.length));
  let cands=[];
  if(primera&&!pal.includes("/")){const todas=new Set([...Object.keys(SIM.ORDENES),...Object.keys(sh.aliases)]);
    cands=[...todas].filter(c=>c.startsWith(pal)&&!/^[.:\[]/.test(c)).filter(c=>{const paq=Object.keys(SIM.REPO).find(p=>SIM.REPO[p].bins.includes(c));return !paq||sh.pkgs[paq]}).sort()}
  else{const i=pal.lastIndexOf("/");const dir=i>=0?pal.slice(0,i+1):"";const base=i>=0?pal.slice(i+1):pal;
    const n=sh.nodo(dir.replace(/^~/,sh.home())||".");if(n&&n.t==="d")cands=Object.keys(n.c).filter(k=>k.startsWith(base)&&(base.startsWith(".")||!k.startsWith("."))).sort().map(k=>dir+k+(n.c[k].t==="d"?"/":""))}
  if(!cands.length)return;
  let comun=cands[0];for(const c of cands)while(!c.startsWith(comun))comun=comun.slice(0,-1);
  if(cands.length===1&&!comun.endsWith("/"))comun+=" ";
  if(comun.length>pal.length){inp.value=v.slice(0,v.length-pal.length)+comun+resto;const p=v.length-pal.length+comun.length;inp.setSelectionRange(p,p)}
  else if(cands.length>1){escribir(promptHTML()+esc(inp.value));escribir(cands.map(c=>esc(c)).join("  "),"dim")}
}
/* ---------- editor ---------- */
let edOrig="",edSalirPend=false;
function abrirEditor(){
  const e=sh.editor;const ed=$("t-ed");const ta=$("t-ed-txt");
  $("t-ed-nom").textContent=e.crontab?`/tmp/crontab.Xyz123/crontab`:(e.ruta||"Nuevo búfer");
  $("t-ed-prog").textContent=e.editor==="nano"||e.crontab?"GNU nano 8.4":e.editor==="micro"?"micro 2.0.14":"VIM (modo sencillo del laboratorio)";
  $("t-ed-nota").textContent=e.editor==="nano"||e.crontab||e.editor==="micro"?"Atajos: Ctrl+O guarda · Ctrl+X sale · en el celular usa los botones de abajo.":"En el vim real: pulsa i para escribir, Esc para salir del modo inserción y :wq Enter para guardar y salir. Aquí se escribe directo y guardas con los botones.";
  ta.value=e.texto||"";edOrig=ta.value;ta.readOnly=!!e.soloLectura;estado(e.aviso||(e.nuevo?"[ Archivo nuevo ]":`[ ${lineasDe(ta.value)} líneas leídas ]`));
  ed.classList.add("abierto");edSalirPend=false;setTimeout(()=>{ta.focus();ta.setSelectionRange(0,0);ta.scrollTop=0},30);
}
const lineasDe=t=>t?t.split("\n").length-(t.endsWith("\n")?1:0):0;
function estado(t){const s=$("t-ed-estado");s.textContent=t||"";s.classList.toggle("ver",!!t)}
function guardarEd(){const e=sh.editor;if(!e)return false;if(e.soloLectura){estado("[ No se puede guardar: el archivo es de solo lectura para ti ]");return false}
  let t=$("t-ed-txt").value;if(t&&!t.endsWith("\n"))t+="\n";
  if(!e.ruta&&!e.crontab){estado("[ Este búfer no tiene nombre: sal y abre el editor con un nombre, por ejemplo nano notas.txt ]");return false}
  const err=sh.guardarEditor(t);
  if(err){estado(err.split("\n")[0]);if(/Permiso/.test(err))estado(err+"  — sal (Ctrl+X, sin guardar) y abre el archivo con sudo nano");return false}
  edOrig=$("t-ed-txt").value;estado(e.crontab?"[ crontab: instalando el nuevo crontab ]":`[ ${lineasDe(t)} líneas escritas ]`);e.guardado=true;despues();return true}
function salirEd(forzar){const e=sh.editor;const cambiado=$("t-ed-txt").value!==edOrig;
  if(cambiado&&!forzar){if(!edSalirPend){edSalirPend=true;estado("¿Guardar el búfer modificado?  S = sí · N = no · Esc = cancelar");return}}
  $("t-ed").classList.remove("abierto");
  if(e&&e.crontab&&e.guardado)mostrarSalida([{s:"crontab: installing new crontab\n",err:false}]);
  sh.editor=null;despues();$("t-cmd").focus({preventScroll:true})}
function teclasEditor(ev){
  const k=ev.key.toLowerCase();
  if(edSalirPend&&!ev.ctrlKey&&!ev.metaKey){if(k==="s"||k==="y"){ev.preventDefault();edSalirPend=false;if(guardarEd())salirEd(true);return}if(k==="n"){ev.preventDefault();edSalirPend=false;salirEd(true);return}if(k==="escape"){ev.preventDefault();edSalirPend=false;estado("[ Cancelado ]");return}}
  if((ev.ctrlKey||ev.metaKey)&&(k==="o"||k==="s")){ev.preventDefault();guardarEd();return}
  if((ev.ctrlKey||ev.metaKey)&&k==="x"){ev.preventDefault();salirEd();return}
  if(k==="tab"){ev.preventDefault();const ta=ev.target;const i=ta.selectionStart;ta.setRangeText("    ",i,ta.selectionEnd,"end")}
}
/* ---------- misiones ---------- */
function pintarMisiones(){
  document.querySelectorAll("ol.misiones[data-grupo]").forEach(ol=>{
    const g=ol.dataset.grupo;ol.innerHTML="";
    cfg.misiones.filter(m=>m.g===g).forEach(m=>{const li=document.createElement("li");li.id="m-"+m.id;if(hecho.has(m.id))li.classList.add("hecha");
      li.innerHTML=`<div class="mtxt">${m.txt}${m.pista?` <button type="button" class="bpista" aria-expanded="false">pista</button>`:""}</div>${m.pista?`<div class="pista">${m.pista}</div>`:""}`;
      const b=li.querySelector(".bpista");if(b)b.addEventListener("click",()=>{const p=li.querySelector(".pista");const v=p.classList.toggle("ver");b.setAttribute("aria-expanded",v);b.textContent=v?"ocultar":"pista"});
      ol.appendChild(li)});
    const t=ol.previousElementSibling;if(t&&t.classList.contains("mision-titulo")){const sp=t.querySelector("span");if(sp){const tot=cfg.misiones.filter(m=>m.g===g);sp.textContent=tot.filter(m=>hecho.has(m.id)).length+"/"+tot.length}}
  });
  const tot=cfg.misiones.length;$("t-prog").innerHTML=`misiones <b>${[...hecho].filter(id=>cfg.misiones.some(m=>m.id===id)).length}</b>/${tot}`;
}
function revisarMisiones(){
  const ult=sh.cmdLog[sh.cmdLog.length-1]||null;let nuevas=[];
  for(const m of cfg.misiones){if(hecho.has(m.id))continue;let ok=false;try{ok=m.ok(sh,ult,LAB)}catch(e){ok=false}if(ok){hecho.add(m.id);nuevas.push(m)}}
  if(nuevas.length){guardar(cfg.clave,[...hecho]);if(window.PROG)PROG.misiones(cfg.clave,[...hecho]);if(window.CUADERNO)CUADERNO.completarSiListo();pintarMisiones();
    nuevas.forEach(m=>{escribir("✓ Misión cumplida: "+m.txt.replace(/<[^>]+>/g,""),"logro");const li=$("m-"+m.id);if(li){li.classList.add("recien");setTimeout(()=>li.classList.remove("recien"),1500)}});
    if(hecho.size>=cfg.misiones.length&&cfg.misiones.every(m=>hecho.has(m.id)))escribir("🎉 ¡Completaste todas las misiones de este tema! Sigue con el siguiente cuando quieras.","logro")}
}
/* ---------- arranque ---------- */
function nuevoShell(){sh=new SIM.Shell({preparar:cfg.preparar});LAB.sh=sh}
function reiniciar(){nuevoShell();$("t-pant").innerHTML="";bienvenida();despues()}
function bienvenida(){escribir(pintar(`Debian GNU/Linux 13 ${sh.host} tty1  ·  laboratorio simulado en tu navegador\n`)+`<span class="dim">Escribe órdenes y pulsa Enter. Nada de lo que hagas aquí toca tu equipo real. «help» lista lo que entiende el laboratorio.${cfg.saludo?"\n"+esc(cfg.saludo):""}</span>`)}
function iniciar(c){
  cfg=c;hecho=new Set(cargar(c.clave,[]).concat(window.PROG?PROG.misiones(c.clave):[]));nuevoShell();
  if(window.CUADERNO)CUADERNO.requisito(()=>cfg.misiones.every(m=>hecho.has(m.id)),()=>"Para dominar este tema también debes completar todas las misiones de la terminal ("+cfg.misiones.filter(m=>hecho.has(m.id)).length+" de "+cfg.misiones.length+").");
  const inp=$("t-cmd");
  $("t-form").addEventListener("submit",ev=>{ev.preventDefault();const v=inp.value;inp.value="";borrador="";correr(v)});
  inp.addEventListener("keydown",ev=>{
    if(ev.key==="Tab"){ev.preventDefault();if(!sh.pending)completar();return}
    if(ev.key==="ArrowUp"){ev.preventDefault();if(sh.pending)return;if(hpos===hist.length)borrador=inp.value;if(hpos>0){hpos--;inp.value=hist[hpos]}return}
    if(ev.key==="ArrowDown"){ev.preventDefault();if(hpos<hist.length){hpos++;inp.value=hpos===hist.length?borrador:hist[hpos]}return}
    if(ev.ctrlKey&&ev.key.toLowerCase()==="c"&&inp.selectionStart===inp.selectionEnd){ev.preventDefault();cancelar();return}
    if(ev.ctrlKey&&ev.key.toLowerCase()==="l"){ev.preventDefault();$("t-pant").innerHTML="";return}
  });
  document.querySelectorAll("#t-teclas button").forEach(b=>b.addEventListener("click",ev=>{ev.preventDefault();const k=b.dataset.k;
    if(k==="tab")completar();else if(k==="up"){inp.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowUp"}))}else if(k==="down"){inp.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowDown"}))}
    else if(k==="ctrlc")cancelar();else{const i=inp.selectionStart;inp.setRangeText(k,i,inp.selectionEnd,"end")}inp.focus({preventScroll:true})}));
  $("t-tg").addEventListener("click",()=>{$("consola").classList.contains("cerrada")?abrir(true):cerrar()});
  $("t-rein").addEventListener("click",()=>{reiniciar();$("t-cmd").focus({preventScroll:true})});
  $("t-limpiar").addEventListener("click",()=>{$("t-pant").innerHTML="";inp.focus({preventScroll:true})});
  $("t-pant").addEventListener("click",()=>{if(!getSelection().toString())inp.focus({preventScroll:true})});
  // editor
  $("t-ed-txt").addEventListener("keydown",teclasEditor);
  $("t-ed-g").addEventListener("click",()=>guardarEd());$("t-ed-x").addEventListener("click",()=>salirEd());
  $("t-ed-gs").addEventListener("click",()=>{if(guardarEd())salirEd(true)});
  // ejemplos que se ejecutan
  document.addEventListener("click",ev=>{const b=ev.target.closest(".ej");if(!b)return;abrir(false);if(sh.editor)return;if(sh.pending){sh.pending=null}correr(b.dataset.cmd||b.textContent.trim());});
  // reinicio de misiones
  const rm=$("reiniciar-misiones");if(rm)rm.addEventListener("click",()=>{hecho=new Set();guardar(cfg.clave,[]);pintarMisiones()});
  if(window.PROG)PROG.alCambiar(()=>{const m=PROG.misiones(cfg.clave).filter(x=>!hecho.has(x));if(m.length){m.forEach(x=>hecho.add(x));guardar(cfg.clave,[...hecho]);pintarMisiones()}});
  if(window.visualViewport){visualViewport.addEventListener("resize",ajustarAlto);visualViewport.addEventListener("scroll",ajustarAlto)}window.addEventListener("resize",ajustarAlto);
  pintarMisiones();bienvenida();actualizarPrompt();
  if(cargar("lab-consola-abierta",window.innerWidth>=700?1:0))abrir(false);else cerrar();
  ajustarAlto();
  if(c.alListo)c.alListo(sh);
}
function cancelar(){const inp=$("t-cmd");if(sh.pending){escribir(esc(sh.pending.texto.split("\n").pop())+"^C","eco");sh.pending=null}else escribir(promptHTML()+esc(inp.value)+"^C","eco");inp.value="";actualizarPrompt()}
function alCambio(f){oyentes.push(f)}
/* cuestionario de repaso */
function quiz(id,preguntas){
  const qz=$(id);if(!qz)return;if(window.CUADERNO)CUADERNO.preguntas(preguntas);
  preguntas.forEach((p,k)=>{
    const d=document.createElement("div");d.className="pregunta";
    const t=document.createElement("p");t.style.fontWeight="700";t.style.margin="0";t.textContent=(k+1)+". "+p.q;d.appendChild(t);
    const op=document.createElement("div");op.className="opciones";
    const r=document.createElement("div");r.className="retro";r.setAttribute("aria-live","polite");
    p.o.forEach((txt,j)=>{const b=document.createElement("button");b.type="button";b.textContent=txt;
      b.addEventListener("click",()=>{op.querySelectorAll("button").forEach(x=>x.classList.remove("bien","errada"));
        if(window.CUADERNO)CUADERNO.respuesta(k,j===p.c);if(j===p.c){b.classList.add("bien");r.innerHTML="<span class='ok'>Correcto.</span> "+p.e}
        else{b.classList.add("errada");r.innerHTML="<span class='mal'>Todavía no.</span> "+(p.pista||"Repasa la lección y vuelve a intentar.")}});
      op.appendChild(b)});
    d.appendChild(op);d.appendChild(r);qz.appendChild(d)});
}
/* ayudas para las misiones */
const H={
  usó:(sh,re,opt={})=>sh.cmdLog.some(c=>re.test(c.linea)&&(opt.ok===undefined||(c.status===0)===opt.ok)&&(!opt.user||c.user===opt.user)&&(!opt.cwd||c.cwd===opt.cwd)),
  ultimo:(ult,re)=>!!ult&&re.test(ult.linea),
  orden:(sh,res)=>{let i=0;for(const c of sh.cmdLog){if(c.status===0&&res[i].test(c.linea)){i++;if(i===res.length)return true}}return false},
  salida:(ult,re)=>!!ult&&re.test(ult.salida||"")
};
return {iniciar,correr,alCambio,quiz,abrir,H,esc,get sh(){return sh},set sh(v){sh=v}};
})();
