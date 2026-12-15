/* Capa visual del curso de Linux: dibujos interactivos conectados al Debian simulado.
   Cada <div data-vis="tipo"></div> de una página se convierte en un componente.
   Los que dependen del estado (árbol, procesos, servicios, red...) se redibujan
   después de cada orden de la terminal. Los botones con una orden la llevan a la
   línea de la terminal para que la persona la ejecute con Enter. */
const VIS=(function(){
"use strict";
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const sh=()=>LAB.sh;
function llevar(cmd){if(LAB.abrir)LAB.abrir(true);const i=document.getElementById("t-cmd");if(i){i.value=cmd;i.focus({preventScroll:true});i.setSelectionRange(cmd.length,cmd.length)}}
const bc=(cmd,txt)=>`<button type="button" class="vis-cmd" data-llevar="${esc(cmd)}">${esc(txt||cmd)}</button>`;
function caja(el,titulo,sub){el.classList.add("vis");el.innerHTML=`<div class="vis-cab">${esc(titulo)}<span>${esc(sub||"Toca para explorar")}</span></div><div class="vis-cuerpo"></div>`;return el.querySelector(".vis-cuerpo")}
document.addEventListener("click",e=>{const b=e.target.closest("[data-llevar]");if(b)llevar(b.dataset.llevar)});
const modo=m=>[6,3,0].map(s=>{const b=(m>>s)&7;return(b&4?"r":"-")+(b&2?"w":"-")+(b&1?"x":"-")}).join("");
const octal=m=>[6,3,0].map(s=>(m>>s)&7).join("");
function rel(desde,a){const A=desde.split("/").filter(Boolean),B=a.split("/").filter(Boolean);let i=0;while(i<A.length&&i<B.length&&A[i]===B[i])i++;const r=[...Array(A.length-i).fill(".."),...B.slice(i)].join("/");return r||"."}
const cortar=s=>s.length>34?s.slice(0,33)+"…":s;
const nomP=c=>{const[a,...r]=c.split(" ");return cortar(a.split("/").pop()+(r.length?" "+r.join(" "):""))};

const C={};

/* 1. Capas del sistema */
C.capas=function(el){const b=caja(el,"Las capas de Linux","Toca una capa");
  const L=[["Tú y la terminal","#1b62ad","La ventana donde escribes. Solo muestra texto y manda lo que tecleas.","echo $TERM"],["La shell (bash)","#6d4fc2","Interpreta lo que escribes: busca el programa, expande $VARIABLES y *, arma tuberías.","echo $SHELL"],["Programas","#1c6e52","ls, nano, nginx... Cada uno es un archivo en /usr/bin que la shell ejecuta.","which ls"],["El núcleo (kernel)","#b8432f","El jefe del hardware: reparte CPU y memoria, maneja discos y red. Los programas le piden todo a él.","uname -r"],["Hardware","#56666b","CPU, memoria, disco, tarjeta de red. Para Linux, cada dispositivo aparece como un archivo en /dev.","lsblk"]];
  let sel=null;
  const pintar=()=>{b.innerHTML=`<div class="vis-capas">${L.map((c,i)=>`<button type="button" class="vis-capa ${sel===i?"on":""}" style="background:${c[1]}" data-i="${i}">${c[0]}<small>${esc(c[2])}</small></button>`).join("")}</div><p class="vis-dice">${sel==null?"Cuando escribes <code>ls</code>, el pedido baja por las capas: la terminal se lo pasa a bash, bash ejecuta el programa ls, ls le pide al núcleo leer el disco y el resultado sube de vuelta.":`Pruébalo: ${bc(L[sel][3])}`}</p>`};
  b.addEventListener("click",e=>{const x=e.target.closest("[data-i]");if(x){sel=+x.dataset.i;pintar()}});pintar()};

/* 2. Arranque */
C.arranque=function(el){const b=caja(el,"El arranque, etapa por etapa","Usa Siguiente");
  const E=[["Firmware","UEFI o BIOS","La tarjeta madre revisa el hardware y busca un disco con sistema para arrancar.","systemd-analyze"],["GRUB","cargador","Muestra el menú y carga en memoria el núcleo que está en /boot.","ls /boot"],["Núcleo","kernel","Toma el control del hardware, detecta dispositivos (aparecen en /dev) y monta la partición raíz /.","uname -r"],["systemd","PID 1","Primer programa: arranca en paralelo los servicios habilitados (ssh, cron...). Todo proceso desciende de él.","systemctl list-units --type=service"],["Inicio de sesión","prompt","Entras con tu usuario y bash lee ~/.bashrc. Aparece el prompt: listo para trabajar.","whoami"]];
  let i=-1;const pintar=()=>{b.innerHTML=`<div class="vis-pasos">${E.map((x,k)=>`<button type="button" class="vis-paso ${k===i?"on":k<i?"ok":""}" data-k="${k}"><b>${k+1}. ${x[0]}</b><small>${x[1]}</small></button>`).join("")}</div><p class="vis-dice">${i<0?"La máquina está apagada. Toca «Siguiente etapa».":`<b>${E[i][0]}:</b> ${E[i][2]} ${bc(E[i][4]||E[i][3])}`}</p><div class="vis-fila" style="margin-top:8px"><button type="button" data-a="sig" ${i>=E.length-1?"disabled":""}>Siguiente etapa</button><button type="button" data-a="ini">Apagar</button></div>`};
  b.addEventListener("click",e=>{const k=e.target.closest("[data-k]");const a=e.target.closest("[data-a]");if(k)i=+k.dataset.k;else if(a)i=a.dataset.a==="sig"?Math.min(E.length-1,i+1):-1;else return;pintar()});pintar()};

/* 3. Árbol de archivos en vivo */
C.arbol=function(el){const b=caja(el,"Tu sistema de archivos, en vivo","Se actualiza con cada orden");
  const abiertos=new Set(["/","/home"]);let sel=null,antes=null;
  function todas(n,p,set){if(n.t==="d")for(const k in n.c){const q=(p==="/"?"":p)+"/"+k;set.add(q);if(abiertos.has(q)||sh().cwd.startsWith(q))todas(n.c[k],q,set)}return set}
  function ul(n,p,nuevos){const ks=Object.keys(n.c).filter(k=>!k.startsWith(".")).sort((a,c)=>(n.c[c].t==="d")-(n.c[a].t==="d")||a.localeCompare(c));
    return"<ul>"+ks.map(k=>{const c=n.c[k],q=(p==="/"?"":p)+"/"+k,d=c.t==="d",aqui=q===sh().cwd,ab=d&&(abiertos.has(q)||sh().cwd.startsWith(q+"/")||aqui);
      return`<li><button type="button" class="${d?"d":""} ${aqui?"aqui":""} ${sel===q?"sel":""} ${nuevos.has(q)?"nuevo":""}" data-p="${esc(q)}">${d?(ab?"▾ ":"▸ "):"· "}${esc(k)}${d?"/":""}${aqui?'<span class="tag">estás aquí</span>':""}</button>${ab?ul(c,q,nuevos):""}</li>`}).join("")+"</ul>"}
  function pintar(){const s=sh();if(!s)return;abiertos.add(s.home?s.home():"/home");
    const ahora=todas(s.root,"/",new Set());const nuevos=antes?new Set([...ahora].filter(x=>!antes.has(x))):new Set();antes=ahora;
    let info="Toca una carpeta para abrirla o cerrarla. Toca un archivo para ver su ruta.";
    if(sel){const n=s.nodo(sel);if(n){const r=rel(s.cwd,sel),d=n.t==="d";info=`<b>${esc(sel.split("/").pop()||"/")}</b> · <span class="mono">${modo(n.m)}</span> · dueño ${esc(n.u)}<br>Ruta absoluta: <code>${esc(sel)}</code> · relativa desde donde estás: <code>${esc(r)}</code><br>${d?bc("cd "+r):bc("cat "+r)} ${bc("ls -l "+sel)}`}else sel=null}
    b.innerHTML=`<div class="vis-arbol"><ul><li><button type="button" class="d ${s.cwd==="/"?"aqui":""}" data-p="/">▾ /${s.cwd==="/"?'<span class="tag">estás aquí</span>':""}</button>${ul(s.root,"/",nuevos)}</li></ul></div><p class="vis-dice">${info}</p>`;
    const a=b.querySelector(".aqui");if(a&&a.scrollIntoView)a.scrollIntoView({block:"nearest"})}
  b.addEventListener("click",e=>{const x=e.target.closest("[data-p]");if(!x)return;const p=x.dataset.p;const n=sh().nodo(p);sel=p;if(n&&n.t==="d"&&p!=="/"){if(abiertos.has(p))abiertos.delete(p);else abiertos.add(p)}pintar()});
  return pintar};

/* 4. Anatomía del prompt y de una orden */
C.prompt=function(el){const b=caja(el,"Cómo leer el prompt y una orden","Toca cada parte");
  const P=[["estudiante","tu usuario"],["@",""],["debian-lab","el nombre de la máquina"],[":",""],["~","la carpeta donde estás (~ es tu carpeta personal)"],["$","eres usuario normal (# si fueras root)"]];
  const O=[["ls","la orden: qué programa ejecutar"],[" ",""],["-l","una opción: cambia cómo trabaja (empieza por -)"],[" ",""],["/etc","el argumento: sobre qué trabaja"]];
  let msg="Toca una parte del prompt o de la orden.";
  const fila=(arr,g)=>`<div class="vis-linea">${arr.map((x,i)=>x[1]?`<span data-g="${g}" data-i="${i}" style="cursor:pointer">${esc(x[0])}</span>`:esc(x[0])).join("")}</div>`;
  const pintar=()=>{const s=sh();if(s){P[0][0]=s.user;}b.innerHTML=fila(P,"p")+fila(O,"o")+`<p class="vis-dice">${msg}</p>`};
  b.addEventListener("click",e=>{const x=e.target.closest("[data-g]");if(!x)return;const a=(x.dataset.g==="p"?P:O)[+x.dataset.i];msg=`<b>${esc(a[0])}</b> es ${esc(a[1])}.`+(x.dataset.g==="o"?` Pruébala: ${bc("ls -l /etc")}`:"");b.querySelectorAll(".vis-linea span").forEach(s=>s.classList.remove("on"));pintar();b.querySelectorAll(`[data-g="${x.dataset.g}"][data-i="${x.dataset.i}"]`).forEach(s=>s.classList.add("on"))});
  return pintar};

/* 5. Procesos y señales */
C.procesos=function(el){const b=caja(el,"Procesos que corren ahora","En vivo desde ps");let sel=null;
  function arbol(s){const out=[];const visto=new Set();const walk=(pp,pre)=>{const h=s.procs.filter(p=>p.ppid===pp&&p.pid!==pp);h.forEach((p,i)=>{if(visto.has(p.pid))return;visto.add(p.pid);const ult=i===h.length-1;out.push(pre+(ult?"└─":"├─")+cortar(p.cmd.split(" ")[0].split("/").pop())+"("+p.pid+")");walk(p.pid,pre+(ult?"  ":"│ "))})};
    const raiz=s.procs.find(p=>p.pid===1);out.push("systemd(1)");walk(1,"");return out.join("\n")}
  function pintar(){const s=sh();if(!s)return;const L=[...s.procs].sort((a,c)=>c.cpu-a.cpu).slice(0,10);const p=s.procs.find(x=>x.pid===sel);if(!p)sel=null;
    const su=p&&p.user!==s.user?"sudo ":"";
    b.innerHTML=`<div class="vis-g2"><div>${L.map(x=>`<div class="vis-proc ${x.pid===sel?"sel":""}"><span class="mono">${x.pid}</span><div><button type="button" data-pid="${x.pid}">${esc(nomP(x.cmd))}</button><div class="vis-barra"><span style="width:${Math.min(100,x.cpu)}%"></span></div></div><span class="mono" style="font-size:12px;text-align:right">${esc(x.user)}<br>${x.cpu}% CPU</span></div>`).join("")}</div><div><div class="vis-ptree">${esc(arbol(s))}</div>
    <p class="vis-dice">${p?`<b>${esc(nomP(p.cmd))}</b> (PID ${p.pid}) es de <b>${esc(p.user)}</b> y lo lanzó el PID ${p.ppid}.<br>${bc(su+"kill "+p.pid,su+"kill "+p.pid+" · pide cerrar (SIGTERM 15)")} ${bc(su+"kill -9 "+p.pid,su+"kill -9 "+p.pid+" · matar ya (SIGKILL)")}${su?"<br>Es de otro usuario: necesitas sudo.":""}`:"Elige un proceso. Un programa es un archivo; un proceso es ese programa en marcha, con su número (PID). Todos descienden de systemd, el PID 1."}</p><div class="vis-fila">${bc("ps aux")} ${bc("pstree")} ${bc("top")}</div></div></div>`}
  b.addEventListener("click",e=>{const x=e.target.closest("[data-pid]");if(x){sel=+x.dataset.pid;pintar()}});return pintar};

/* 6. PATH */
C.path=function(el){const b=caja(el,"Cómo encuentra bash un comando","Busca en el PATH");let timer;
  b.innerHTML=`<div class="vis-fila"><input type="text" value="ls" aria-label="Comando a buscar" style="flex:1 1 160px;max-width:260px"><button type="button" data-a="ir">Buscar en el PATH</button></div><div class="vis-path"></div><p class="vis-dice">Bash recorre las carpetas del PATH en orden, de izquierda a derecha, y ejecuta la primera coincidencia. Prueba con <b>ls</b>, <b>nano</b>, <b>sshd</b> o el nombre de un script tuyo.</p><div class="vis-fila">${bc("echo $PATH")} ${bc("which ls")} ${bc("type cd")}</div>`;
  const row=b.querySelector(".vis-path"),dice=b.querySelector(".vis-dice"),inp=b.querySelector("input");
  const dirs=()=>(sh().vars.PATH||"").split(":");
  const dibujar=st=>{row.innerHTML=dirs().map((d,i)=>`<div class="vis-pd ${st[i]||""}"><small>${i+1}.º</small>${esc(d)}</div>`).join("")};
  b.addEventListener("click",e=>{if(!e.target.closest('[data-a="ir"]'))return;clearTimeout(timer);const q=inp.value.trim().replace(/^\.\//,"");if(!q)return;const D=dirs();const st={};let i=0;
    if(["cd","echo","export","pwd","type","alias","exit","history"].includes(q)){dibujar({});dice.innerHTML=`<b>${esc(q)}</b> es una orden <i>interna</i> de bash: no es un archivo, así que no se busca en el PATH. ${bc("type "+q)}`;return}
    const paso=()=>{if(i>0&&st[i-1]==="mira")st[i-1]="no";if(i>=D.length){dibujar(st);dice.innerHTML=`<b>No está en ninguna carpeta del PATH</b>: bash responde «orden no encontrada». Si es un script tuyo, ejecútalo con su ruta: <code>./${esc(q)}</code>. Si es un programa, quizás falta instalarlo con apt.`;return}
      st[i]="mira";const n=sh().nodo(D[i]+"/"+q);if(n){st[i]="si";dibujar(st);dice.innerHTML=`<b>Encontrado: ${esc(D[i])}/${esc(q)}</b>. Bash lo ejecuta y deja de buscar. Es lo que responde ${bc("which "+q)}`;return}
      dibujar(st);i++;timer=setTimeout(paso,520)};paso()});
  dibujar({});return()=>{if(!row.querySelector(".mira,.si,.no"))dibujar({})}};

/* 7. Discos y montaje */
C.discos=function(el){const b=caja(el,"Discos, particiones y montaje","Toca Montar");let usb=false,mont=false;
  const pintar=()=>{b.innerHTML=`<div class="vis-g2"><div><b class="mono">/dev/sda · 60G (disco del laboratorio)</b>
    <div class="vis-disco"><div class="vis-part" style="flex:.6;background:#6d4fc2"><b>sda15</b><span>124M<br>/boot/efi</span></div><div class="vis-part" style="flex:.25;background:#56666b"><b>sda14</b><span>3M</span></div><div class="vis-part" style="flex:6;background:#1c6e52"><b>sda1 · 59G</b><span>montada en /</span></div></div>
    <b class="mono">${usb?"/dev/sdb · 16G (memoria USB)":"Ranura USB vacía"}</b>${usb?`<div class="vis-disco"><div class="vis-part" style="flex:1;background:${mont?"#b8432f":"#9aa5a8"}"><b>sdb1 · 16G</b><span>${mont?"montada en /mnt/usb":"sin montar: aún no se ve"}</span></div></div>`:""}</div>
    <div><div class="vis-arbol" style="max-height:none"><ul><li>/<ul><li>boot/ <span class="vis-chip">← sda15 (EFI)</span></li><li>home/</li><li>mnt/<ul><li>usb/ ${mont?'<span class="vis-chip fuerte">← sdb1</span><ul><li>fotos/</li><li>trabajo.odt</li></ul>':'<span class="vis-chip">vacía</span>'}</li></ul></li><li>usr/</li><li>var/</li></ul> <span class="vis-chip fuerte">← sda1 es todo el árbol</span></li></ul></div></div></div>
    <p class="vis-dice">${!usb?"En Linux no hay «C:» ni «D:»: hay un solo árbol desde <code>/</code>. Cada partición se cuelga (se <b>monta</b>) en una carpeta. Conecta la USB.":!mont?"El núcleo detectó la USB y creó <code>/dev/sdb1</code>, pero sus archivos todavía no se ven: falta montarla en una carpeta.":"Montada: lo que hay en la USB aparece dentro de <code>/mnt/usb</code>. Antes de sacarla, desmonta con <code>sudo umount /mnt/usb</code>."}</p>
    <div class="vis-fila"><button type="button" data-a="usb">${usb?"Sacar la USB":"Conectar la USB"}</button>${usb?`<button type="button" data-a="mont">${mont?"sudo umount /mnt/usb":"sudo mount /dev/sdb1 /mnt/usb"}</button>`:""} ${bc("lsblk")} ${bc("df -h")} ${bc("findmnt /")}</div>`};
  b.addEventListener("click",e=>{const a=e.target.closest("[data-a]");if(!a)return;if(a.dataset.a==="usb"){if(usb&&mont)return;usb=!usb}else mont=!mont;pintar()});pintar()};

/* 8. Usuarios y grupos */
C.usuarios=function(el){const b=caja(el,"Usuarios y grupos de tu Debian","En vivo");
  function pintar(){const s=sh();if(!s)return;const U=Object.entries(s.users);const gr=u=>Object.entries(s.groups).filter(([g,x])=>x.m.includes(u)||x.gid===s.users[u].gid).map(([g])=>g);
    b.innerHTML=`<div class="vis-tarjetas">${U.map(([u,x])=>`<div class="vis-tj ${u===s.user?"sel":""}"><h4>${esc(u)}${u===s.user?" ← tú ahora":""}</h4><p>UID ${x.uid} · casa ${esc(x.home)}${x.shell.includes("nologin")?" · no puede iniciar sesión":""}</p>${gr(u).map(g=>`<span class="vis-chip ${g==="sudo"?"fuerte":""}">${esc(g)}</span>`).join("")}</div>`).join("")}</div>
    <p class="vis-dice">root (UID 0) puede todo. Los demás tienen poder limitado. Quien está en el grupo <b>sudo</b> puede actuar como root un momento anteponiendo <code>sudo</code>. ${bc("id")} ${bc("groups")} ${bc("cat /etc/passwd")}</p>`}
  return pintar};

/* 9. Cómo funciona sudo */
C.sudo=function(el){const b=caja(el,"Qué pasa cuando escribes sudo","Paso a paso");let i=-1;
  const E=[["Escribes","sudo apt update"],["¿Estás en el grupo sudo?","sudo revisa /etc/group"],["Tu contraseña","la tuya, no la de root"],["Se ejecuta como root","solo esa orden"],["Queda registrado","en el journal"]];
  function pintar(){const s=sh();const en=s&&s.groups.sudo&&s.groups.sudo.m.includes(s.user);const falla=i>=1&&!en;
    b.innerHTML=`<div class="vis-pasos">${E.map((x,k)=>`<div class="vis-paso ${k===i?(falla&&k===1?"mal":"on"):k<i?"ok":""}"><b>${k+1}. ${x[0]}</b><small>${x[1]}</small></div>`).join("")}</div>
    <p class="vis-dice">${i<0?"Toca Siguiente para seguir el viaje de una orden con sudo.":i===1?(en?`Sí: <b>${esc(s.user)}</b> está en el grupo sudo, puede seguir.`:`<b>${esc(s?s.user:"")} no está en el grupo sudo</b>: aquí se corta con «no está en el archivo sudoers».`):i===2?"Pide TU contraseña (en el laboratorio: debian). Durante unos minutos no la vuelve a pedir.":i===3?"La orden corre con poder total. Por eso: nunca pegues sin entender una orden que empieza por sudo.":"El intento queda anotado, con usuario y orden. Revísalo con "+bc("sudo journalctl -n 5")}</p>
    <div class="vis-fila"><button type="button" data-a="sig" ${i>=4||falla?"disabled":""}>Siguiente</button><button type="button" data-a="ini">Empezar</button> ${bc("sudo apt update")}</div>`}
  b.addEventListener("click",e=>{const a=e.target.closest("[data-a]");if(!a)return;i=a.dataset.a==="sig"?i+1:-1;pintar()});return pintar};

/* 10. Permisos */
C.permisos=function(el){const b=caja(el,"Calculadora de permisos","Toca r, w, x");let p=[7,5,5],arch="";
  const W=["dueño","grupo","otros"],B=[[4,"r"],[2,"w"],[1,"x"]];
  const dice=d=>{const a=[];if(d&4)a.push("leer");if(d&2)a.push("modificar");if(d&1)a.push("ejecutar");return a.length?a.join(", "):"nada"};
  function pintar(){const s=sh();let lista=[];if(s){const h=s.nodo(s.cwd);if(h&&h.t==="d")lista=Object.keys(h.c).filter(k=>!k.startsWith("."))}
    const n=arch&&s?s.nodo((s.cwd==="/"?"":s.cwd)+"/"+arch):null;const str="-"+p.map(d=>B.map(([v,c])=>d&v?c:"-").join("")).join("");
    b.innerHTML=`<div class="vis-g2"><div>${W.map((w,i)=>`<div class="vis-perm"><b>${w}</b>${B.map(([v,c])=>`<button type="button" class="${p[i]&v?"on":""}" data-i="${i}" data-v="${v}" aria-pressed="${!!(p[i]&v)}">${p[i]&v?c:"-"}</button>`).join("")}</div>`).join("")}
      <div class="vis-grande">${str} = ${p.join("")}</div><div class="vis-fila">${[["644","archivo"],["755","script"],["600","privado"],["700","carpeta privada"]].map(([o,t])=>`<button type="button" data-o="${o}">${o} ${t}</button>`).join("")}</div></div>
      <div><div class="vis-celdas">${[...str].map((c,i)=>`<span class="${i?"g"+Math.ceil(i/3):""}">${c}</span>`).join("")}</div><div class="vis-celdas cap"><span>tipo</span><span>dueño</span><span></span><span></span><span>grupo</span><span></span><span></span><span>otros</span><span></span><span></span></div>
      <p class="vis-nota">r=4 · w=2 · x=1, y se suman por grupo: rwx=7, r-x=5, r--=4.<br>En una carpeta, x significa poder entrar con cd.</p>
      <p><b>En palabras:</b> el dueño puede ${dice(p[0])}; el grupo, ${dice(p[1])}; los demás, ${dice(p[2])}.</p>
      <label class="vis-nota">Compara con un archivo de tu carpeta actual:<select data-a="arch"><option value="">(elige)</option>${lista.map(k=>`<option ${k===arch?"selected":""}>${esc(k)}</option>`).join("")}</select></label>
      ${n?`<p class="vis-dice"><b>${esc(arch)}</b> tiene hoy <span class="mono">${modo(n.m)} = ${octal(n.m)}</span>, dueño ${esc(n.u)}. ${bc("chmod "+p.join("")+" "+arch)}</p>`:""}</div></div>`}
  b.addEventListener("click",e=>{const x=e.target.closest("[data-i]"),o=e.target.closest("[data-o]");if(x)p[+x.dataset.i]^=+x.dataset.v;else if(o)p=[...o.dataset.o].map(Number);else return;pintar()});
  b.addEventListener("change",e=>{if(e.target.matches('[data-a="arch"]')){arch=e.target.value;pintar()}});return pintar};

/* 11. apt */
C.apt=function(el){const b=caja(el,"Cómo instala programas apt","En vivo");
  const CAND=["htop","curl","git","tree","nginx","ufw","fail2ban"];
  function pintar(){const s=sh();if(!s)return;const R=SIM.REPO;const inst=k=>!!s.pkgs[k];const lista=CAND.filter(k=>R[k]);const algun=lista.some(k=>inst(k)&&!R[k].base);
    const paso=s.aptUpdated?(algun?3:2):1;
    b.innerHTML=`<div class="vis-pasos">${[["Repositorio","servidor de Debian con paquetes firmados"],["apt update","baja la lista de qué hay y en qué versión"],["apt install","descarga el paquete y sus dependencias"],["Instalado","queda en /usr/bin, dentro del PATH"]].map((x,k)=>`<div class="vis-paso ${k<paso?"ok":k===paso?"on":""}"><b>${k+1}. ${x[0]}</b><small>${x[1]}</small></div>`).join("")}</div>
    <p class="vis-dice">${!s.aptUpdated?"Todavía no has actualizado la lista. Empieza por "+bc("sudo apt update"):"La lista está al día. Ahora instala algo: cada tarjeta tiene su orden."}</p>
    <div class="vis-tarjetas">${lista.map(k=>`<div class="vis-tj ${inst(k)?"on":""}"><h4>${k}</h4><p>${esc(R[k].d)}</p>${inst(k)?`<span class="vis-chip fuerte">instalado ${esc(s.pkgs[k].v||"")}</span> ${bc("sudo apt remove "+k,"quitar")}`:bc("sudo apt install "+k)}</div>`).join("")}</div>`}
  return pintar};

/* 12. Entrada, salida y errores */
C.flujos=function(el){const b=caja(el,"Los tres canales de todo programa","Elige un caso");
  const K=[["ls /etc","Salida normal a la pantalla",{1:"pantalla"}],["ls /noexiste","El error también sale en pantalla, pero por otro canal",{2:"pantalla"}],["ls /etc > lista.txt","> manda la salida normal a un archivo",{1:"lista.txt"}],["ls /noexiste 2> errores.txt","2> manda solo los errores a un archivo",{2:"errores.txt"}],["ls /etc /noexiste > todo.txt 2>&1","2>&1 junta los errores con la salida",{1:"todo.txt",2:"todo.txt"}],["ls /noexiste 2> /dev/null","/dev/null es un agujero negro: tira lo que le mandes",{2:"/dev/null"}]];let i=0;
  function pintar(){const k=K[i],d=k[2];const ch=(n,nom)=>`<div class="vis-canal"><b>${n}</b> ${nom}<i class="${d[n]?"on":""}"></i> → <b>${d[n]||"(nada)"}</b></div>`;
    b.innerHTML=`<div class="vis-fila" style="margin-bottom:10px">${K.map((x,j)=>`<button type="button" class="vis-cmd ${j===i?"on":""}" data-j="${j}">${esc(x[0])}</button>`).join("")}</div>
    <div class="vis-canales"><div><div class="vis-canal"><b>0</b> stdin (entrada) <i></i></div><p class="vis-nota">Lo que recibe: el teclado o un tubo.</p></div><div class="vis-caja-prog">${esc(k[0].split(" ")[0])}</div><div>${ch(1,"stdout")}${ch(2,"stderr")}</div></div>
    <p class="vis-dice"><b>${esc(k[0])}</b>: ${esc(k[1])}. ${bc(k[0],"probarlo")}</p>`}
  b.addEventListener("click",e=>{const x=e.target.closest("[data-j]");if(x){i=+x.dataset.j;pintar()}});pintar()};

/* 13. Tuberías */
C.tuberias=function(el){const b=caja(el,"Una tubería, paso a paso","Usa Siguiente");
  const T=[{l:["cat /etc/passwd","grep bash","wc -l"],d:[["root:x:0:0…/bin/bash","daemon:x:1:1…/usr/sbin/nologin","www-data:x:33…/usr/sbin/nologin","estudiante:x:1000…/bin/bash"],[1,0,0,1],["2"]],t:["Saca todas las líneas del archivo","Deja pasar solo las que dicen bash","Cuenta cuántas llegaron"]},
           {l:["ls /etc","grep conf","sort -r","head -n 3"],d:[["adduser.conf","debconf.conf","hostname","passwd","sysctl.conf"],[1,1,0,0,1],["sysctl.conf","debconf.conf","adduser.conf"]],t:["Lista los archivos","Filtra los que dicen conf","Los ordena al revés","Muestra los 3 primeros"]}];
  let t=0,i=-1;
  function pintar(){const x=T[t],n=x.l.length;
    const items=k=>{if(i<k)return"";if(k===0)return x.d[0].map(v=>`<li>${esc(v)}</li>`).join("");if(k===1)return x.d[0].map((v,j)=>`<li class="${x.d[1][j]?"si":"no"}">${esc(v)}</li>`).join("");if(k===n-1)return x.d[2].map(v=>`<li class="si">${esc(v)}</li>`).join("");const f=x.d[0].filter((v,j)=>x.d[1][j]);return(k===2&&n===4?[...f].sort().reverse():f).map(v=>`<li>${esc(v)}</li>`).join("")};
    b.innerHTML=`<div class="vis-fila" style="margin-bottom:8px">${T.map((z,j)=>`<button type="button" class="vis-cmd ${j===t?"on":""}" data-t="${j}">${esc(z.l.join(" | "))}</button>`).join("")}</div>
    <div class="vis-linea">${x.l.map((c,k)=>`<span class="${k===i?"on":""}">${esc(c)}</span>`).join(" | ")}</div>
    <div class="vis-flujo">${x.l.map((c,k)=>`<div class="vis-etapa ${k===i?"on":""}"><h4>${k+1}. ${esc(c)}</h4><p>${x.t[k]}</p><ul>${items(k)}</ul></div>`).join("")}</div>
    <div class="vis-fila" style="margin-top:8px"><button type="button" data-a="sig" ${i>=n-1?"disabled":""}>Siguiente paso</button><button type="button" data-a="ini">Empezar</button> ${bc(x.l.join(" | "),"probarlo en la terminal")}</div>`}
  b.addEventListener("click",e=>{const a=e.target.closest("[data-a]"),z=e.target.closest("[data-t]");if(z){t=+z.dataset.t;i=-1}else if(a)i=a.dataset.a==="sig"?i+1:-1;else return;pintar()});pintar()};

/* 14. Servicios: activo vs habilitado */
C.servicios=function(el){const b=caja(el,"Tus servicios: activo y habilitado","En vivo");
  function pintar(){const s=sh();if(!s)return;const L=Object.entries(s.svcs).filter(([n,x])=>!x.static);
    b.innerHTML=`<div class="vis-matriz"><div class="h"></div><div class="h">habilitado (enable)</div><div class="h">deshabilitado (disable)</div><div class="h">activo (start)</div><div>corre ahora y vuelve al reiniciar<br><b>${L.filter(([,x])=>x.active&&x.enabled).map(([n])=>n).join(", ")||"—"}</b></div><div>corre ahora, pero NO vuelve al reiniciar<br><b>${L.filter(([,x])=>x.active&&!x.enabled).map(([n])=>n).join(", ")||"—"}</b></div><div class="h">inactivo (stop)</div><div>apagado, pero arrancará al reiniciar<br><b>${L.filter(([,x])=>!x.active&&x.enabled).map(([n])=>n).join(", ")||"—"}</b></div><div>apagado ahora y después<br><b>${L.filter(([,x])=>!x.active&&!x.enabled).map(([n])=>n).join(", ")||"—"}</b></div></div>
    <div class="vis-tarjetas" style="margin-top:10px">${L.map(([n,x])=>`<div class="vis-tj ${x.active?"on":x.failed?"mal":""}"><h4>${esc(n)}.service</h4><div class="vis-luz"><i class="${x.active?"on":x.failed?"mal":""}"></i>${x.active?"activo":x.failed?"falló":"inactivo"}</div><div class="vis-luz"><i class="${x.enabled?"on":""}"></i>${x.enabled?"habilitado":"deshabilitado"}</div>${x.ports&&x.ports.length?`<p>puerto ${x.ports.map(p=>p[0]).join(", ")}</p>`:""}<div class="vis-fila">${bc("systemctl status "+n,"status")} ${x.active?bc("sudo systemctl stop "+n,"stop"):bc("sudo systemctl start "+n,"start")} ${x.enabled?bc("sudo systemctl disable "+n,"disable"):bc("sudo systemctl enable "+n,"enable")}</div></div>`).join("")}</div>
    <p class="vis-dice">Si reiniciaras ahora, volverían: <b>${L.filter(([,x])=>x.enabled).map(([n])=>n).join(", ")||"ninguno"}</b>. ${L.some(([,x])=>x.failed)?"Hay un servicio que falló: la causa está en sus registros, "+bc("journalctl -xeu "+L.find(([,x])=>x.failed)[0]):""}</p>`}
  return pintar};

/* 15. Registros del journal */
C.registro=function(el){const b=caja(el,"El journal: lo que cuentan los servicios","En vivo");let f="todo",u="";
  function pintar(){const s=sh();if(!s)return;const unidades=[...new Set(s.journal.map(j=>j.unit))];let L=s.journal;if(f==="err")L=L.filter(j=>j.prio<=4);if(u)L=L.filter(j=>j.unit===u);L=L.slice(-25);
    const cmd="journalctl"+(u?" -u "+u:"")+(f==="err"?" -p err":"")+" -n 25";
    b.innerHTML=`<div class="vis-fila" style="margin-bottom:8px"><button type="button" class="${f==="todo"?"on":""}" data-f="todo">Todo</button><button type="button" class="${f==="err"?"on":""}" data-f="err">Solo avisos y errores</button><select data-a="u" style="max-width:220px" aria-label="Servicio"><option value="">todos los servicios</option>${unidades.map(x=>`<option ${x===u?"selected":""}>${esc(x)}</option>`).join("")}</select></div>
    <div class="vis-reg">${L.map(j=>`<span class="p${j.prio<=3?3:j.prio===4?4:6}">${esc(SIM.fechaCorta(j.t))} ${esc(j.ident||j.unit)}: ${esc(j.msg)}</span>`).join("\n")||"(sin entradas)"}</div>
    <p class="vis-dice">Rojo = error, naranja = aviso. Para diagnosticar: filtra por el servicio que falla y lee de abajo hacia arriba. Lo mismo en la terminal: ${bc(cmd)}</p>`;const r=b.querySelector(".vis-reg");r.scrollTop=r.scrollHeight}
  b.addEventListener("click",e=>{const x=e.target.closest("[data-f]");if(x){f=x.dataset.f;pintar()}});b.addEventListener("change",e=>{if(e.target.matches('[data-a="u"]')){u=e.target.value;pintar()}});return pintar};

/* 16. Tu lugar en la red */
C.red=function(el){const b=caja(el,"Tu lugar en la red","En vivo");
  function pintar(){const s=sh();if(!s)return;const n=s.net;
    b.innerHTML=`<div class="vis-red"><div class="vis-nodo ${n.up?"on":"mal"}"><b>Tu Debian</b><span>${esc(n.iface)}<br>${n.up?esc(n.ip):"sin conexión"}</span></div><div class="vis-nodo ${n.up?"on":""}"><b>Router</b><span>puerta de enlace<br>${esc(n.gw)}</span></div><div class="vis-nodo ${n.up&&n.dns?"on":""}"><b>DNS</b><span>traduce nombres<br>${esc(n.dns||"—")}</span></div><div class="vis-nodo ${n.up?"on":""}"><b>Internet</b><span>debian.org<br>151.101.130.132</span></div></div>
    <p class="vis-dice">Tu IP (${esc(n.ip)}) es tu dirección dentro de la casa; el router (${esc(n.gw)}) es la puerta hacia afuera; el DNS convierte «debian.org» en un número. ${bc("ip a")} ${bc("ip route")} ${bc("cat /etc/resolv.conf")}</p>`}
  return pintar};

/* 17. Diagnóstico por escalones */
C.escalones=function(el){const b=caja(el,"«No hay internet»: sube escalón por escalón","En vivo");
  function pintar(){const s=sh();if(!s)return;const n=s.net;const E=[["¿Tarjeta arriba?","ip a",n.up],["¿Tengo IP?","ip a",n.up&&!!n.ip],["¿Llego al router?","ping -c 2 "+n.gw,n.up],["¿Llego a internet?","ping -c 2 8.8.8.8",n.up],["¿Funciona el DNS?","ping -c 2 debian.org",n.up&&!!n.dns]];const f=E.findIndex(x=>!x[2]);
    b.innerHTML=`<div class="vis-pasos">${E.map((x,k)=>`<div class="vis-paso ${f===-1||k<f?"ok":k===f?"mal":""}"><b>${k+1}. ${x[0]}</b><small>${bc(x[1])}</small></div>`).join("")}</div>
    <p class="vis-dice">${f===-1?"Todos los escalones pasan: la red está bien. Si algo falla, el primer escalón en rojo te dice dónde buscar.":`Falla el escalón ${f+1}: ${["la tarjeta está apagada (nmcli, ip link set ... up)","no hay IP: revisa DHCP","no llegas al router: cable, wifi o router","hay router pero no internet: el proveedor o el router","hay internet pero no DNS: revisa /etc/resolv.conf"][f]}.`}</p>`}
  return pintar};

/* 18. Puertos y cortafuegos */
C.puertos=function(el){const b=caja(el,"Puertos abiertos y el cortafuegos","En vivo");
  function pintar(){const s=sh();if(!s)return;const U=s.ufw;const P=[];for(const[n,x]of Object.entries(s.svcs))(x.ports||[]).forEach(p=>P.push({p:p[0],n,act:x.active}));
    const permite=p=>!U.active||U.rules.some(r=>String(r.port)===String(p)&&r.accion==="allow")||(U.defIn==="allow");
    b.innerHTML=`<div class="vis-g2"><div><div class="vis-nodo"><b>Cortafuegos ufw</b><span>${!U.installed?"no instalado":U.active?"ACTIVO · entrada por defecto: "+esc(U.defIn==="deny"?"negar":"permitir"):"instalado pero inactivo"}</span></div>${U.rules.length?U.rules.map(r=>`<div class="vis-puerto ${r.accion==="allow"?"on":"mal"}"><span>${esc(r.texto||r.port)}</span><b>${esc(r.accion==="allow"?"permitir":"negar")}</b></div>`).join(""):'<p class="vis-nota">Sin reglas.</p>'}</div>
    <div>${P.length?P.map(x=>{const ok=x.act&&permite(x.p);return`<div class="vis-puerto ${ok?"on":"mal"}"><span>:${x.p} ${esc(x.n)}</span><b>${!x.act?"servicio detenido":!permite(x.p)?"bloqueado por ufw":"alcanzable"}</b></div>`}).join(""):'<p class="vis-nota">Ningún servicio escucha en un puerto.</p>'}
    <div class="vis-cable"><i></i></div><div class="vis-fila">${P.map(x=>`<button type="button" data-prueba="${x.p}">probar :${x.p} desde otra máquina</button>`).join("")}</div></div></div>
    <p class="vis-dice">Para que un puerto se pueda usar desde afuera hacen falta dos cosas: que un servicio lo escuche y que el cortafuegos lo deje pasar. ${bc("ss -tlnp")} ${bc("sudo ufw status verbose")}</p>`}
  b.addEventListener("click",e=>{const x=e.target.closest("[data-prueba]");if(!x)return;const s=sh(),p=x.dataset.prueba;const sv=Object.values(s.svcs).find(v=>(v.ports||[]).some(q=>String(q[0])===p));const U=s.ufw;
    const ok=sv&&sv.active&&(!U.active||U.defIn==="allow"||U.rules.some(r=>String(r.port)===p&&r.accion==="allow"));const i=b.querySelector(".vis-cable i");i.className="";void i.offsetWidth;i.className=ok?"va":"rebota";
    b.querySelector(".vis-dice").innerHTML=ok?`El paquete llegó al puerto ${p}: el servicio responde.`:`El paquete rebotó: ${!sv||!sv.active?"no hay servicio escuchando en "+p:"el cortafuegos lo bloquea (sudo ufw allow "+p+"/tcp)"}.`});
  return pintar};

/* 19. Llaves SSH */
C.llaves=function(el){const b=caja(el,"Entrar por SSH con llaves","En vivo");
  function pintar(){const s=sh();if(!s)return;const k=s.keys||{};const paso=k.copiada?3:k.hecha?2:1;
    b.innerHTML=`<div class="vis-pasos">${[["Crear el par","ssh-keygen -t ed25519","llave privada (secreta, se queda en tu PC) y pública (se puede compartir)"],["Copiar la pública","ssh-copy-id usuario@servidor","queda en ~/.ssh/authorized_keys del servidor"],["Entrar sin contraseña","ssh usuario@servidor","el servidor reta, tu llave privada responde"]].map((x,i)=>`<div class="vis-paso ${i+1<paso?"ok":i+1===paso?"on":""}"><b>${i+1}. ${x[0]}</b><small>${x[2]}</small><br>${bc(x[1].replace("usuario@servidor","estudiante@servidor-lab"))}</div>`).join("")}</div>
    <div class="vis-red" style="margin-top:10px"><div class="vis-nodo ${k.hecha?"on":""}"><b>Tu PC</b><span>🔑 privada: ${k.hecha?"creada":"—"}<br>id_ed25519</span></div><div class="vis-nodo ${k.copiada?"on":""}"><b>Servidor</b><span>🔒 pública: ${k.copiada?"instalada":"—"}<br>authorized_keys</span></div></div>
    <p class="vis-dice">La llave privada nunca sale de tu equipo. Es como una cerradura (pública) que solo abre tu llave (privada). Cuando funcione, se desactiva la contraseña en <code>/etc/ssh/sshd_config</code>.</p>`}
  return pintar};

/* 20. Anatomía de un script */
C.script=function(el){const b=caja(el,"Anatomía de un script","Toca cada línea");
  const L=[["#!/bin/bash","El «shebang»: le dice al sistema que este archivo lo interpreta bash. Va siempre en la primera línea."],["# Respaldo de mis documentos","Un comentario: bash lo ignora. Sirve para que tú recuerdes qué hace."],['FECHA=$(date +%F)',"Una variable. $(...) ejecuta una orden y guarda su resultado: aquí la fecha, como 2026-12-05."],['DESTINO="$HOME/respaldos"',"Otra variable. Las comillas protegen rutas con espacios."],['mkdir -p "$DESTINO"',"Crea la carpeta si no existe (-p evita el error si ya está)."],['tar -czf "$DESTINO/docs-$FECHA.tar.gz" "$HOME/Documentos"',"Empaqueta y comprime la carpeta en un archivo con la fecha en el nombre."],['echo "Respaldo listo: docs-$FECHA.tar.gz"',"Muestra un mensaje. Si lo corre cron, este texto va al registro."]];let s=-1;
  const pintar=()=>{b.innerHTML=`<pre class="vis-codigo">${L.map((x,i)=>`<span class="${i===s?"on":""} ${x[0].startsWith("# ")?"c":""}" data-i="${i}">${esc(x[0])}</span>`).join("")}</pre><p class="vis-dice">${s<0?"Un script es un archivo de texto con órdenes que se ejecutan de arriba abajo. Toca una línea.":esc(L[s][1])}</p><div class="vis-fila">${bc("nano respaldo.sh","1. escribirlo")} ${bc("chmod +x respaldo.sh","2. darle permiso")} ${bc("./respaldo.sh","3. ejecutarlo")}</div>`};
  b.addEventListener("click",e=>{const x=e.target.closest("[data-i]");if(x){s=+x.dataset.i;pintar()}});pintar()};

/* 21. Decidir y repetir */
C.decidir=function(el){const b=caja(el,"if decide, for repite","Cambia y observa");let existe=true,i=-1,timer;
  const archivos=["notas.txt","tareas.txt","lista.txt"];
  const pintar=()=>{b.innerHTML=`<div class="vis-g2"><div><pre class="vis-codigo"><span>if [ -d /var/backups ]; then</span><span class="${existe?"on":""}">  echo "respaldos en orden"</span><span>else</span><span class="${existe?"":"on"}">  echo "ERROR: no existe"</span><span>fi</span></pre><div class="vis-fila" style="margin-top:6px"><button type="button" data-a="ex">${existe?"Borrar /var/backups (simulado)":"Crear /var/backups (simulado)"}</button></div><p class="vis-nota">[ -d ruta ] pregunta «¿existe esa carpeta?». Según la respuesta, se ejecuta una rama o la otra.</p></div>
    <div><pre class="vis-codigo"><span>for f in *.txt; do</span><span class="${i>=0?"on":""}">  echo "procesando $f"${i>=0?"   ← f = "+archivos[i]:""}</span><span>done</span></pre><div class="vis-fila" style="margin-top:6px"><button type="button" data-a="for">Ejecutar el for</button></div><p class="vis-nota">${i<0?"for repite el bloque una vez por cada elemento de la lista.":"Vuelta "+(i+1)+" de "+archivos.length+": procesando "+archivos[i]}</p></div></div>`};
  b.addEventListener("click",e=>{const a=e.target.closest("[data-a]");if(!a)return;if(a.dataset.a==="ex"){existe=!existe;pintar()}else{clearTimeout(timer);i=0;pintar();const t=()=>{i++;if(i<archivos.length){pintar();timer=setTimeout(t,900)}else{i=-1;pintar()}};timer=setTimeout(t,900)}});pintar()};

/* 22. cron */
C.cron=function(el){const b=caja(el,"Programar con cron","Arma la línea");
  const F=[["minuto",["*","0","15","30","*/5","*/15"]],["hora",["*","2","6","12","18","22"]],["día del mes",["*","1","15"]],["mes",["*","1","6","12"]],["día de la semana",["*","1","5","0","1-5"]]];let v=["0","2","*","*","*"];
  const DN=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
  function dice(x){const[mi,h,dm,mo,dw]=x;let t=mi.startsWith("*/")?`cada ${mi.slice(2)} minutos`:mi==="*"?"cada minuto":h==="*"?`al minuto ${mi} de cada hora`:`a las ${h.padStart(2,"0")}:${mi.padStart(2,"0")}`;
    if(dw!=="*")t+=dw==="1-5"?", de lunes a viernes":`, los ${DN[+dw]}`;if(dm!=="*")t+=`, el día ${dm}`;if(mo!=="*")t+=`, en el mes ${mo}`;if(dw==="*"&&dm==="*"&&mo==="*"&&h!=="*"&&!mi.startsWith("*"))t+=", todos los días";return t}
  function pintar(){const s=sh();const tab=s&&s.crontabs?s.crontabs[s.user]:"";const lineas=(tab||"").split("\n").filter(l=>l.trim()&&!l.trim().startsWith("#"));
    b.innerHTML=`<div class="vis-cron">${F.map(([l,o],i)=>`<label>${l}<select data-i="${i}">${o.map(x=>`<option ${x===v[i]?"selected":""}>${x}</option>`).join("")}</select></label>`).join("")}</div>
    <div class="vis-linea" style="margin-top:10px">${v.join(" ")} /home/${esc(s?s.user:"estudiante")}/respaldo.sh</div><p><b>Se ejecutará ${esc(dice(v))}.</b> El * significa «cualquiera».</p>
    <div class="vis-fila">${bc("crontab -e","agregarla con crontab -e")} ${bc("crontab -l")}</div>
    <p class="vis-dice">${lineas.length?"Tu crontab hoy:<br>"+lineas.map(l=>{const c=l.trim().split(/\s+/);return`<span class="mono">${esc(l)}</span> → ${esc(c[0].startsWith("@")?c[0]:dice(c.slice(0,5)))}`}).join("<br>"):"Tu crontab está vacío."}</p>`}
  b.addEventListener("change",e=>{const x=e.target.closest("[data-i]");if(x){v[+x.dataset.i]=x.value;pintar()}});return pintar};

/* montaje */
const vivos=[];
function montar(){document.querySelectorAll("[data-vis]").forEach(el=>{if(el.dataset.listo)return;const f=C[el.dataset.vis];if(!f){console.warn("vis desconocido",el.dataset.vis);return}el.dataset.listo=1;const r=f(el);if(typeof r==="function"){vivos.push(r);try{r()}catch(e){}}})}
function refrescar(){vivos.forEach(f=>{try{f()}catch(e){console.error(e)}})}
if(typeof LAB!=="undefined"&&LAB.alCambio)LAB.alCambio(refrescar);
return{montar,refrescar,llevar,C};
})();
