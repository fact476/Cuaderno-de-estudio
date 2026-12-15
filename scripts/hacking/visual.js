/* Capa visual del capítulo Hacking ético: animaciones y laboratorios conceptuales.
   Todo es simulado y defensivo: muestra cómo funciona cada cosa y cómo se protege.
   Cada <div data-vis="tipo"></div> se convierte en un componente. */
const HVIS=(function(){
"use strict";
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
function caja(el,titulo,sub){el.classList.add("vis");el.innerHTML=`<div class="vis-cab">${esc(titulo)}<span>${esc(sub||"Toca para explorar")}</span></div><div class="vis-cuerpo"></div>`;return el.querySelector(".vis-cuerpo")}
const C={};

/* ---------- Diagrama de secuencia animado (genérico) ---------- */
function secuencia(el,titulo,escenas){const b=caja(el,titulo,"Paso a paso");let e=0,i=-1;
  function pintar(){const S=escenas[e],A=S.actores,M=S.msgs,n=A.length;
    const col=k=>`${(k+.5)/n*100}%`;
    const filas=M.map((m,k)=>{const de=A.indexOf(m.de),a=A.indexOf(m.a),izq=Math.min(de,a),der=Math.max(de,a),vis=k<=i;
      const L=(izq+.5)/n*100,W=(der-izq)/n*100,haciaDer=a>de,difu=m.difusion;
      return`<div class="hs-fila ${vis?"ver":""} ${k===i?"on":""} ${m.mal?"mal":""}"><div class="hs-flecha ${haciaDer?"der":"izq"} ${difu?"difu":""}" style="left:${L}%;width:${W||3}%"><span class="hs-et">${esc(m.t)}</span></div></div>`}).join("");
    b.innerHTML=`${escenas.length>1?`<div class="vis-fila" style="margin-bottom:8px">${escenas.map((s,k)=>`<button type="button" class="${k===e?"on":""}" data-e="${k}">${esc(s.nombre)}</button>`).join("")}</div>`:""}
    <div class="hs"><div class="hs-actores">${A.map(a=>`<div>${esc(a)}</div>`).join("")}</div><div class="hs-cuerpo" style="--n:${n}">${A.map((a,k)=>`<i class="hs-vida" style="left:${col(k)}"></i>`).join("")}${filas}</div></div>
    <div class="vis-dice">${i<0?esc(S.intro):`<b>${i+1}. ${esc(M[i].t)}</b> — ${M[i].d}`}</div>
    ${S.estado?`<div class="vis-nota">${S.estado(i)}</div>`:""}
    <div class="vis-fila" style="margin-top:8px"><button type="button" data-a="sig" ${i>=M.length-1?"disabled":""}>Siguiente</button><button type="button" data-a="ini">Empezar de nuevo</button></div>`}
  b.addEventListener("click",ev=>{const x=ev.target.closest("[data-e]"),a=ev.target.closest("[data-a]");if(x){e=+x.dataset.e;i=-1}else if(a)i=a.dataset.a==="sig"?i+1:-1;else return;pintar()});pintar()}

/* 1. Fases de una prueba (qué es hacking ético) */
C.fases=function(el){const b=caja(el,"Una prueba de penetración, fase por fase","Primero, el permiso");let ok=false,i=-1;
  const F=[["Reconocimiento","Reunir información pública del objetivo autorizado: dominios, servicios expuestos, tecnologías.","Notas de lo encontrado y fuentes."],["Escaneo","Descubrir equipos, puertos y versiones dentro del alcance acordado.","Lista de servicios y versiones."],["Análisis de vulnerabilidades","Cruzar versiones y configuraciones con fallas conocidas y priorizarlas por riesgo.","Tabla de hallazgos con su severidad."],["Explotación controlada","Comprobar que la falla es real, sin dañar datos ni servicios, solo dentro del alcance y ventana pactados.","Evidencia mínima (captura), nada más."],["Informe","Explicar cada hallazgo, su impacto y cómo corregirlo. Es el verdadero producto del trabajo.","Informe técnico y resumen para la dirección."]];
  function pintar(){b.innerHTML=`<label class="vis-fila" style="margin-bottom:10px"><input type="checkbox" ${ok?"checked":""} data-a="ok"> Tengo autorización firmada con alcance, fechas y contactos</label>
    <div class="vis-pasos">${F.map((f,k)=>`<button type="button" class="vis-paso ${k===i?"on":k<i?"ok":""}" data-k="${k}" ${ok?"":"disabled"}><b>${k+1}. ${f[0]}</b></button>`).join("")}</div>
    <div class="vis-dice">${!ok?"<b>Sin permiso escrito no hay fase 1.</b> Lo que diferencia al hacking ético de un delito no es la técnica: es la autorización. Marca la casilla para empezar.":i<0?"Con el permiso firmado, toca la primera fase.":`<b>${F[i][0]}:</b> ${F[i][1]}<br><i>Qué queda:</i> ${F[i][2]}`}</div>`}
  b.addEventListener("click",e=>{const k=e.target.closest("[data-k]");if(k){i=+k.dataset.k;pintar()}});b.addEventListener("change",e=>{if(e.target.matches('[data-a="ok"]')){ok=e.target.checked;if(!ok)i=-1;pintar()}});pintar()};

/* 2. Modos de red del laboratorio */
C.labred=function(el){const b=caja(el,"¿Hasta dónde llega tu máquina virtual?","Elige el modo de red");let m="interna";
  const M={nat:["NAT","La VM sale a internet a través del anfitrión, pero nadie de afuera la ve.",{inet:1,casa:0,host:1,otras:0}],interna:["Red interna","Solo ven a las otras VM de la misma red interna. Ni internet ni tu casa: el modo para máquinas vulnerables.",{inet:0,casa:0,host:0,otras:1}],puente:["Puente (bridge)","La VM aparece como un equipo más en la red de tu casa. Peligroso para máquinas vulnerables.",{inet:1,casa:1,host:1,otras:1}],solo:["Solo anfitrión","Se comunica con tu PC anfitrión y otras VM en ese modo, sin internet.",{inet:0,casa:0,host:1,otras:1}]};
  function pintar(){const r=M[m][2];const nodo=(k,t,s)=>`<div class="vis-nodo ${r[k]?"on":"mal"}"><b>${t}</b><span>${s}<br>${r[k]?"✔ se comunica":"✘ aislada"}</span></div>`;
    b.innerHTML=`<div class="vis-fila" style="margin-bottom:10px">${Object.entries(M).map(([k,v])=>`<button type="button" class="${k===m?"on":""}" data-m="${k}">${v[0]}</button>`).join("")}</div>
    <div class="vis-red">${nodo("otras","Otras VM del lab","Kali ↔ objetivo")}${nodo("host","Tu PC anfitrión","donde corre VirtualBox")}${nodo("casa","Red de tu casa","celulares, TV, otros PC")}${nodo("inet","Internet","todo lo demás")}</div>
    <div class="vis-dice"><b>${M[m][0]}:</b> ${M[m][1]}${m==="interna"?" ✔ Recomendado para objetivos vulnerables.":m==="puente"?" ✘ Nunca con una máquina hecha para ser atacada.":""}</div>`}
  b.addEventListener("click",e=>{const x=e.target.closest("[data-m]");if(x){m=x.dataset.m;pintar()}});pintar()};

/* 3. Encapsulación y viaje por la red */
C.encapsula=function(el){const b=caja(el,"El viaje de un mensaje por las capas","Usa Siguiente");let i=-1;
  const P=[["Aplicación","El navegador escribe la petición: GET / HTTP/1.1",["datos"]],["Transporte","TCP le pone su cabecera: puertos origen 51544 y destino 80, número de secuencia.",["tcp","datos"]],["Red","IP agrega direcciones origen 192.168.1.37 y destino 93.184.215.14, y el TTL.",["ip","tcp","datos"]],["Enlace","Ethernet agrega las MAC del equipo y del router, y una suma de control al final.",["eth","ip","tcp","datos","fcs"]],["Física","Todo se convierte en señales: pulsos eléctricos, luz o radio.",["bits"]],["El router","Abre solo hasta la capa de red: lee la IP destino, baja el TTL y pone una cabecera Ethernet nueva hacia el siguiente salto.",["eth2","ip","tcp","datos","fcs"]],["El destino","Va quitando cabeceras de abajo hacia arriba hasta entregar los datos al servidor web.",["datos"]]];
  const COL={datos:["#1c6e52","GET / HTTP/1.1"],tcp:["#1b62ad","TCP :51544→:80"],ip:["#6d4fc2","IP .37→93.184…"],eth:["#b8432f","Eth MAC PC→router"],eth2:["#b26a00","Eth MAC router→ISP"],fcs:["#b8432f","FCS"],bits:["#56666b","0101001110100101 …"]};
  function pintar(){const p=i<0?null:P[i];b.innerHTML=`<div class="vis-pasos">${P.map((x,k)=>`<div class="vis-paso ${k===i?"on":k<i?"ok":""}"><b>${x[0]}</b></div>`).join("")}</div>
    <div class="hv-paquete">${p?p[2].map(k=>`<span style="background:${COL[k][0]}">${COL[k][1]}</span>`).join(""):'<span style="background:var(--grafito)">(nada todavía)</span>'}</div>
    <div class="vis-dice">${p?`<b>${p[0]}:</b> ${p[1]}`:"Cada capa envuelve lo que le entrega la de arriba con su propia cabecera, como sobres dentro de sobres."}</div>
    <div class="vis-fila" style="margin-top:8px"><button type="button" data-a="sig" ${i>=P.length-1?"disabled":""}>Siguiente</button><button type="button" data-a="ini">Empezar</button></div>`}
  b.addEventListener("click",e=>{const a=e.target.closest("[data-a]");if(!a)return;i=a.dataset.a==="sig"?i+1:-1;pintar()});pintar()};

/* 4. Mapa de subredes */
C.subredes=function(el){const b=caja(el,"Cómo se parte una red /24","Mueve el prefijo");let pre=26,sel=null;
  function pintar(){const tam=2**(32-pre),nsub=256/tam;const s=sel==null?null:Math.floor(sel/tam);
    const celdas=[...Array(256)].map((_,k)=>{const sub=Math.floor(k/tam),pos=k%tam,tipo=pos===0?"red":pos===tam-1?"bc":"";return`<button type="button" class="hv-ip ${tipo} ${sub%2?"imp":"par"} ${s===sub?"sel":""}" data-k="${k}" title="192.168.1.${k}" aria-label="192.168.1.${k}"></button>`}).join("");
    let info=`Con <b>/${pre}</b> la red 192.168.1.0/24 se parte en <b>${nsub}</b> subred${nsub>1?"es":""} de <b>${tam}</b> direcciones (${Math.max(tam-2,0)} usables para equipos). Máscara: <b>${["255.255.255.0","255.255.255.128","255.255.255.192","255.255.255.224","255.255.255.240","255.255.255.248","255.255.255.252"][pre-24]}</b>.`;
    if(s!=null){const ini=s*tam;info+=`<br>Tocaste <b>192.168.1.${sel}</b>: está en la subred <b>192.168.1.${ini}/${pre}</b>. Red: .${ini} · primera usable: .${ini+1} · última usable: .${ini+tam-2} · difusión: .${ini+tam-1}.`}
    b.innerHTML=`<label class="vis-fila"><b>/${pre}</b><input type="range" min="24" max="30" value="${pre}" data-a="pre" style="flex:1" aria-label="Prefijo"></label>
    <div class="hv-red256">${celdas}</div><div class="vis-fila vis-nota"><span class="hv-ley red"></span> dirección de red <span class="hv-ley bc"></span> difusión (broadcast) <span class="hv-ley par"></span><span class="hv-ley imp"></span> equipos, una subred por color</div><div class="vis-dice">${info}</div>`}
  b.addEventListener("input",e=>{if(e.target.matches('[data-a="pre"]')){pre=+e.target.value;pintar()}});b.addEventListener("click",e=>{const x=e.target.closest("[data-k]");if(x){sel=+x.dataset.k;pintar()}});pintar()};

/* 5. TCP y UDP */
C.tcp=function(el){secuencia(el,"Así habla TCP (y así no habla UDP)",[
 {nombre:"Conexión TCP",actores:["Cliente","Servidor :443"],intro:"TCP primero se saluda, luego conversa con acuses de recibo y al final se despide.",msgs:[{de:"Cliente",a:"Servidor :443",t:"SYN",d:"«¿Hablamos?» El cliente propone un número de secuencia inicial."},{de:"Servidor :443",a:"Cliente",t:"SYN-ACK",d:"«Sí, y aquí va el mío.» El puerto está abierto y escuchando."},{de:"Cliente",a:"Servidor :443",t:"ACK",d:"«Listo.» Saludo de tres vías completo: la conexión existe."},{de:"Cliente",a:"Servidor :443",t:"Datos",d:"Viajan los datos de la aplicación (aquí, cifrados por TLS)."},{de:"Servidor :443",a:"Cliente",t:"ACK",d:"Acuse: «recibí hasta aquí». Lo que no se confirma, se reenvía."},{de:"Cliente",a:"Servidor :443",t:"FIN",d:"Despedida ordenada: cada lado cierra su mitad."}]},
 {nombre:"Puerto cerrado",actores:["Cliente","Servidor :8080"],intro:"¿Qué pasa si nadie escucha en ese puerto?",msgs:[{de:"Cliente",a:"Servidor :8080",t:"SYN",d:"El cliente intenta conectar."},{de:"Servidor :8080",a:"Cliente",t:"RST",d:"«Aquí no hay nadie.» El reset es lo que un escáner interpreta como puerto cerrado.",mal:1}]},
 {nombre:"Filtrado por firewall",actores:["Cliente","Firewall","Servidor :22"],intro:"Si un firewall descarta el paquete en silencio, no hay respuesta.",msgs:[{de:"Cliente",a:"Firewall",t:"SYN",d:"El paquete llega al firewall."},{de:"Firewall",a:"Firewall",t:"(descartado)",d:"Sin respuesta: el cliente espera hasta agotar el tiempo. Un escáner lo marca como «filtrado».",mal:1}]},
 {nombre:"UDP",actores:["Cliente","Servidor DNS :53"],intro:"UDP no saluda ni confirma: manda y ya. Más rápido, menos garantías.",msgs:[{de:"Cliente",a:"Servidor DNS :53",t:"Consulta",d:"Un solo paquete con la pregunta."},{de:"Servidor DNS :53",a:"Cliente",t:"Respuesta",d:"Un solo paquete con la respuesta. Si se pierde, la aplicación decide si pregunta otra vez."}]}])};

/* 6. DNS, ARP y DHCP */
C.dnsarp=function(el){secuencia(el,"Cómo se encuentran los equipos",[
 {nombre:"DHCP (DORA)",actores:["Tu PC","Toda la red","Router DHCP"],intro:"Al conectarte no tienes dirección. DHCP te la presta en cuatro mensajes.",msgs:[{de:"Tu PC",a:"Toda la red",t:"Discover",d:"Difusión a todos: «¿hay un servidor DHCP?» (todavía no tienes IP).",difusion:1},{de:"Router DHCP",a:"Tu PC",t:"Offer",d:"«Te ofrezco 192.168.1.37, por 24 horas.»"},{de:"Tu PC",a:"Toda la red",t:"Request",d:"«Acepto la 192.168.1.37.» (en difusión, para que otros servidores sepan)",difusion:1},{de:"Router DHCP",a:"Tu PC",t:"Ack",d:"«Confirmado.» Recibes IP, máscara, puerta de enlace y DNS."}]},
 {nombre:"ARP",actores:["Tu PC .37","Toda la red","Router .1"],intro:"Sabes la IP del router, pero para mandarle una trama necesitas su MAC.",msgs:[{de:"Tu PC .37",a:"Toda la red",t:"¿Quién tiene la .1?",d:"Pregunta en difusión a todos los equipos del segmento.",difusion:1},{de:"Router .1",a:"Tu PC .37",t:"Yo: aa:bb:cc:11:22:33",d:"Solo el dueño responde. Tu PC lo guarda en su tabla ARP. Ojo: ARP no verifica a nadie, por eso existe el envenenamiento ARP; se detecta vigilando cambios de MAC."}]},
 {nombre:"DNS",actores:["Tu PC","Resolutor","Raíz","TLD .org","debian.org"],intro:"Tu PC pregunta un nombre; el resolutor hace el recorrido por ti.",msgs:[{de:"Tu PC",a:"Resolutor",t:"¿IP de debian.org?",d:"Tu PC le pregunta a su resolutor (el router o un DNS público)."},{de:"Resolutor",a:"Raíz",t:"¿debian.org?",d:"Si no lo tiene guardado, empieza por la raíz."},{de:"Raíz",a:"Resolutor",t:"pregunta a .org",d:"La raíz no sabe la respuesta, pero sabe a quién preguntar."},{de:"Resolutor",a:"TLD .org",t:"¿debian.org?",d:"Ahora pregunta a los servidores de .org."},{de:"TLD .org",a:"Resolutor",t:"pregunta a ns de debian",d:"Lo remiten al servidor autoritativo del dominio."},{de:"Resolutor",a:"debian.org",t:"¿debian.org?",d:"Pregunta al autoritativo."},{de:"debian.org",a:"Resolutor",t:"151.101.130.132",d:"¡Respuesta! El resolutor la guarda un tiempo (TTL)."},{de:"Resolutor",a:"Tu PC",t:"151.101.130.132",d:"Tu PC ya puede conectarse por IP."}]}])};

/* 7. Anatomía de un paquete */
C.paquete=function(el){const b=caja(el,"Anatomía de un paquete, byte a byte","Toca un campo");let sel=null;
  const hx=s=>s.match(/../g);const asc=t=>[...t].map(c=>c.charCodeAt(0).toString(16).padStart(2,"0"));
  const F=[["Ethernet","MAC destino (router)","aabbcc112233","eth"],["Ethernet","MAC origen (tu PC)","08002712ab34","eth"],["Ethernet","Tipo: 0800 = IPv4","0800","eth"],
    ["IP","Versión 4 y largo de cabecera 20 bytes","45","ip"],["IP","Tipo de servicio","00","ip"],["IP","Largo total: 68 bytes","0044","ip"],["IP","Identificación","1c46","ip"],["IP","Banderas y fragmento","4000","ip"],["IP","TTL: 64 saltos","40","ip"],["IP","Protocolo: 06 = TCP","06","ip"],["IP","Suma de control","b1e6","ip"],["IP","IP origen 192.168.1.37","c0a80125","ip"],["IP","IP destino 192.168.1.50","c0a80132","ip"],
    ["TCP","Puerto origen 51544","c958","tcp"],["TCP","Puerto destino 80 (HTTP)","0050","tcp"],["TCP","Número de secuencia","0001e240","tcp"],["TCP","Número de acuse","00038a41","tcp"],["TCP","Cabecera 20 bytes y banderas PSH+ACK","5018","tcp"],["TCP","Ventana","01f6","tcp"],["TCP","Suma de control","a3c1","tcp"],["TCP","Puntero urgente","0000","tcp"],
    ["HTTP","Datos: «GET / HTTP/1.1» (sin cifrar: se lee tal cual)",asc("GET / HTTP/1.1").join(""),"app"]];
  function pintar(){let k=0;const bytes=[];F.forEach((f,i)=>hx(f[2]).forEach(x=>bytes.push([x,i,f[3]])));
    b.innerHTML=`<div class="vis-g2"><div class="hv-hex">${bytes.map(([x,i,c],j)=>`<span class="${c} ${sel===i?"sel":""}" data-i="${i}">${x}</span>`).join("")}</div>
    <div class="hv-campos">${["Ethernet","IP","TCP","HTTP"].map(cap=>`<details ${(sel==null?cap==="IP":F[sel][0]===cap)?"open":""}><summary>${cap}</summary>${F.map((f,i)=>f[0]===cap?`<button type="button" class="${sel===i?"on":""}" data-i="${i}">${esc(f[1])}</button>`:"").join("")}</details>`).join("")}</div></div>
    <div class="vis-dice">${sel==null?"Así se ve un paquete en un analizador como Wireshark: abajo los bytes en hexadecimal, a la derecha su significado. Toca un campo o un byte.":`<b>${F[sel][0]} · ${esc(F[sel][1])}</b> = <span class="mono">${F[sel][2].length>20?F[sel][2].slice(0,20)+"…":F[sel][2]}</span>${F[sel][3]==="app"?"<br>Por eso HTTP sin TLS es un riesgo: cualquiera en el camino lee el contenido.":""}`}</div>`}
  b.addEventListener("click",e=>{const x=e.target.closest("[data-i]");if(x){sel=+x.dataset.i;pintar()}});pintar()};

/* 8. Zonas y firewall */
C.zonas=function(el){const b=caja(el,"Zonas: qué deja pasar el firewall","Prueba un tráfico");let i=-1;
  const T=[["Internet → servidor web (DMZ) :443","inet","dmz",1,"Permitido: el sitio web es público, por eso vive en la DMZ."],["Internet → PC de la oficina (LAN) :3389","inet","lan",0,"Bloqueado: nadie de internet debe llegar directo a la red interna."],["Servidor web (DMZ) → base de datos (LAN) :5432","dmz","lan",1,"Permitido solo ese puerto y solo desde ese servidor: lo mínimo necesario."],["Servidor web (DMZ) → PC de la oficina (LAN) :445","dmz","lan",0,"Bloqueado: si atacan el servidor web, no puede saltar al resto de la red."],["PC de la oficina (LAN) → internet :443","lan","inet",1,"Permitido: los empleados navegan. La salida también se controla."]];
  const Z={inet:"Internet",dmz:"DMZ · servidor web",lan:"LAN · oficina y base de datos"};
  function pintar(){const t=i<0?null:T[i];const cls=z=>t?(z===t[1]?"on":z===t[2]?(t[3]?"on":"mal"):""):"";
    b.innerHTML=`<div class="hv-zonas"><div class="vis-nodo ${cls("inet")}"><b>${Z.inet}</b><span>no confiable</span></div><div class="hv-fw ${t?(t[3]?"ok":"no"):""}"><b>Firewall</b><span>${t?(t[3]?"✔ PERMITE":"✘ BLOQUEA"):"reglas"}</span></div><div class="hv-dos"><div class="vis-nodo ${cls("dmz")}"><b>${Z.dmz}</b><span>expuesta</span></div><div class="vis-nodo ${cls("lan")}"><b>${Z.lan}</b><span>confiable</span></div></div></div>
    <div class="vis-fila" style="margin:10px 0">${T.map((x,k)=>`<button type="button" class="${k===i?"on":""}" data-k="${k}">${esc(x[0])}</button>`).join("")}</div>
    <div class="vis-dice">${t?esc(t[4]):"La red se divide en zonas según su riesgo. El firewall entre ellas solo deja pasar lo indispensable (principio de mínimo privilegio)."}</div>`}
  b.addEventListener("click",e=>{const x=e.target.closest("[data-k]");if(x){i=+x.dataset.k;pintar()}});pintar()};

/* 9. HTTP, cookies y sesión */
C.http=function(el){const jar=["(vacío)","(vacío)","sesion=7f3a…","sesion=7f3a…","sesion=7f3a…","(borrada)"];const tab=["—","—","7f3a… → ana","7f3a… → ana","7f3a… → ana","(cerrada)"];
  secuencia(el,"Una visita web: peticiones, cookies y sesión",[{nombre:"Iniciar sesión",actores:["Navegador","Servidor"],intro:"HTTP no recuerda nada entre peticiones. La cookie de sesión es la que hace que el servidor «te reconozca».",
   msgs:[{de:"Navegador",a:"Servidor",t:"GET /login",d:"Pides la página de ingreso."},{de:"Servidor",a:"Navegador",t:"200 OK (formulario)",d:"El servidor responde con el formulario."},{de:"Navegador",a:"Servidor",t:"POST /login  usuario y clave",d:"Envías tus datos (por HTTPS, cifrados en el camino)."},{de:"Servidor",a:"Navegador",t:"302 + Set-Cookie: sesion=7f3a…",d:"Datos correctos: crea una sesión, guarda en su tabla «7f3a… es ana» y te manda la cookie con banderas <b>HttpOnly</b>, <b>Secure</b> y <b>SameSite</b>."},{de:"Navegador",a:"Servidor",t:"GET /perfil  Cookie: sesion=7f3a…",d:"Desde ahora el navegador manda la cookie en cada petición: así sabe el servidor que eres tú."},{de:"Servidor",a:"Navegador",t:"200 OK (tu perfil)",d:"Busca 7f3a… en su tabla, ve que es ana y responde."},{de:"Navegador",a:"Servidor",t:"POST /logout",d:"Al cerrar sesión, el servidor debe BORRAR la sesión de su tabla (no basta con borrar la cookie)."}],
   estado:i=>`🍪 Cookie en el navegador: <b>${jar[Math.max(0,Math.min(5,i<3?0:i<6?2:5))]}</b> · 🗄 Tabla de sesiones del servidor: <b>${tab[Math.max(0,Math.min(5,i<3?0:i<6?2:5))]}</b>${i>=3&&i<6?" — quien robe ese valor se hace pasar por ana: por eso HttpOnly y HTTPS.":""}`}])};

/* 10. Dónde vive cada riesgo OWASP */
C.owaspmapa=function(el){const b=caja(el,"Dónde vive cada riesgo del OWASP Top 10","Toca una categoría");let sel=null;
  const Z=[["nav","Navegador del usuario"],["app","Tu aplicación (código)"],["auth","Login y sesiones"],["db","Base de datos"],["dep","Librerías y dependencias"],["infra","Servidor y configuración"],["log","Registros y alertas"]];
  const O=[["A01","Control de acceso","app","Revisar en el servidor, en cada petición, que el usuario sea dueño de lo que pide."],["A02","Configuración incorrecta","infra","Quitar valores por defecto, listados y mensajes de error detallados."],["A03","Cadena de suministro","dep","Inventario de dependencias, actualizaciones y fuentes confiables."],["A04","Fallas criptográficas","db","HTTPS siempre y contraseñas con hash lento (bcrypt, Argon2)."],["A05","Inyección","db","Consultas parametrizadas: el dato nunca se mezcla con el código."],["A06","Diseño inseguro","app","Pensar los abusos desde el diseño (modelado de amenazas)."],["A07","Autenticación","auth","Límite de intentos, doble factor, sesiones que expiran."],["A08","Integridad","dep","Firmar y verificar actualizaciones y datos que llegan de afuera."],["A09","Registro y alertas","log","Registrar lo importante y que alguien reciba las alertas."],["A10","Condiciones excepcionales","app","Fallar «cerrado»: si algo se rompe, negar el acceso, no concederlo."]];
  function pintar(){const o=sel==null?null:O[sel];b.innerHTML=`<div class="vis-g2"><div class="hv-capas">${Z.map(([k,t])=>`<div class="hv-capa ${o&&o[2]===k?"on":""}"><b>${t}</b>${O.filter(x=>x[2]===k).map(x=>`<span class="vis-chip ${o&&o[0]===x[0]?"fuerte":""}">${x[0]}</span>`).join("")}</div>`).join("")}</div>
    <div class="vis-tarjetas" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${O.map((x,k)=>`<button type="button" class="vis-tj ${k===sel?"sel":""}" data-k="${k}" style="text-align:left"><h4>${x[0]}</h4><p>${esc(x[1])}</p></button>`).join("")}</div></div>
    <div class="vis-dice">${o?`<b>${o[0]} ${esc(o[1])}</b> vive sobre todo en: <b>${Z.find(z=>z[0]===o[2])[1]}</b>.<br>Cómo se previene: ${esc(o[3])}`:"Cada riesgo ataca una parte distinta de la aplicación. Toca una categoría para ver dónde vive y cómo se previene."}</div>`}
  b.addEventListener("click",e=>{const x=e.target.closest("[data-k]");if(x){sel=+x.dataset.k;pintar()}});pintar()};

/* 11. Inyección SQL: dato o código */
C.sqlviz=function(el){const b=caja(el,"Qué ve la base de datos","Cambia la entrada");let v="ana",modo="mal";
  function tokens(q){const out=[];let i=0;while(i<q.length){if(q[i]==="'"){let j=i+1;while(j<q.length&&q[j]!=="'")j++;out.push(["str",q.slice(i,j+1)]);i=j+1}else{let j=i;while(j<q.length&&q[j]!=="'")j++;out.push(["cod",q.slice(i,j)]);i=j}}return out}
  function pintar(){const base="SELECT * FROM usuarios WHERE nombre = '";const q=base+v+"'";const t=tokens(q);const comillas=(q.match(/'/g)||[]).length;
    const roto=comillas%2===1,inyecta=!roto&&t.filter(x=>x[0]==="str").length>1;
    const mal=`<div class="hv-sql">${t.map(([k,s])=>`<span class="${k}">${esc(s)}</span>`).join("")}</div>`;
    const bien=`<div class="hv-sql"><span class="cod">SELECT * FROM usuarios WHERE nombre = </span><span class="param">?</span></div><div class="vis-nota">parámetro 1 = <span class="hv-dato">${esc(v)}</span> (siempre un dato, nunca código)</div>`;
    b.innerHTML=`<div class="vis-fila"><label style="flex:1 1 220px">Lo que escribe el usuario en «nombre»<input type="text" value="${esc(v)}" data-a="v"></label></div>
    <div class="vis-fila" style="margin:8px 0">${["ana","O'Brien","x' OR '1'='1"].map(x=>`<button type="button" class="vis-cmd" data-p="${esc(x)}">${esc(x)}</button>`).join("")}</div>
    <div class="vis-fila" style="margin-bottom:8px"><button type="button" class="${modo==="mal"?"on":""}" data-m="mal">Concatenando texto (vulnerable)</button><button type="button" class="${modo==="bien"?"on":""}" data-m="bien">Consulta parametrizada (correcto)</button></div>
    ${modo==="mal"?mal:bien}
    <div class="vis-fila vis-nota"><span class="hv-ley cod2"></span> código SQL <span class="hv-ley str2"></span> texto (dato)</div>
    <div class="vis-dice">${modo==="bien"?"Con parámetros, la consulta y el dato viajan por separado: la base de datos nunca interpreta la entrada como código, sea cual sea. Esta es la corrección.":roto?"La comilla del usuario rompió la consulta: error de sintaxis. Que un apellido como O'Brien rompa la app es la primera pista de que el código mezcla datos con SQL.":inyecta?"<b>La entrada cambió la estructura de la consulta</b>: parte de lo que escribió el usuario quedó como código (gris oscuro fuera de las comillas). Esa es la inyección. La solución no es filtrar comillas: es usar parámetros.":"El nombre quedó dentro de las comillas, como dato. Prueba con O'Brien."}</div>`}
  b.addEventListener("input",e=>{if(e.target.matches('[data-a="v"]')){v=e.target.value;const p=e.target.selectionStart;pintar();const n=b.querySelector('[data-a="v"]');n.focus();n.setSelectionRange(p,p)}});
  b.addEventListener("click",e=>{const p=e.target.closest("[data-p]"),m=e.target.closest("[data-m]");if(p)v=p.dataset.p;else if(m)modo=m.dataset.m;else return;pintar()});pintar()};

/* 12. XSS: texto o etiqueta */
C.xssviz=function(el){const b=caja(el,"Cómo lo interpreta el navegador","Cambia el comentario");let v="¡Gran artículo!",csp=false;
  function arbol(s,escapar){if(escapar||!/<[a-z]/i.test(s))return`<div class="hv-nodo txt">#texto: "${esc(s)}"</div>`;
    const tags=[...s.matchAll(/<\s*([a-z0-9]+)([^>]*)>/gi)].map(m=>[m[1].toLowerCase(),m[2]]);
    return tags.map(([t,a])=>{const peligro=t==="script"||/\son\w+\s*=/i.test(a)||/javascript:/i.test(a);return`<div class="hv-nodo ${peligro?"mal":"el"}">&lt;${esc(t)}&gt;${a.trim()?` <span class="mono">${esc(a.trim().slice(0,40))}</span>`:""} ${peligro?(csp?"→ <b>bloqueado por CSP</b>":"→ <b>¡el navegador ejecutaría código!</b>"):"→ elemento HTML"}</div>`}).join("")}
  function pintar(){b.innerHTML=`<label>Comentario que envía alguien<input type="text" value="${esc(v)}" data-a="v"></label>
    <div class="vis-fila" style="margin:8px 0">${["¡Gran artículo!","Me <b>encantó</b>",'<img src=x onerror="alert(1)">'].map(x=>`<button type="button" class="vis-cmd" data-p="${esc(x)}">${esc(x)}</button>`).join("")}<label class="vis-fila"><input type="checkbox" ${csp?"checked":""} data-a="csp"> Activar CSP estricta</label></div>
    <div class="vis-g2"><div><b>Sin escapar (vulnerable)</b><div class="hv-dom"><div class="hv-nodo el">&lt;div class="comentario"&gt;</div>${arbol(v,false)}</div></div><div><b>Escapado (correcto)</b><div class="hv-dom"><div class="hv-nodo el">&lt;div class="comentario"&gt;</div>${arbol(v,true)}</div><div class="vis-nota">Se muestra literal: <span class="mono">${esc(esc(v)).slice(0,60)}</span></div></div></div>
    <div class="vis-dice">El problema de XSS es que la entrada se convierte en etiquetas. La defensa principal es <b>escapar al mostrar</b> (o usar textContent), y como segunda capa una <b>CSP</b> que prohíbe scripts en línea. Esta vista es una simulación: nada se ejecuta.</div>`}
  b.addEventListener("input",e=>{if(e.target.matches('[data-a="v"]')){v=e.target.value;const p=e.target.selectionStart;pintar();const n=b.querySelector('[data-a="v"]');n.focus();n.setSelectionRange(p,p)}});
  b.addEventListener("change",e=>{if(e.target.matches('[data-a="csp"]')){csp=e.target.checked;pintar()}});
  b.addEventListener("click",e=>{const p=e.target.closest("[data-p]");if(p){v=p.dataset.p;pintar()}});pintar()};

/* 13. Autenticación vs autorización */
C.acceso=function(el){const b=caja(el,"¿Quién eres? y ¿puedes ver esto?","Activa o quita la revisión");let rev=true,fac=1042;
  function pintar(){const propia=fac===1042;const ok=propia||!rev;
    b.innerHTML=`<div class="vis-fila" style="margin-bottom:8px">Ana pide: <span class="vis-linea" style="margin:0;padding:4px 10px;font-size:15px">GET /facturas/<select data-a="f" style="width:auto;display:inline-block">${[1041,1042,1043].map(x=>`<option ${x===fac?"selected":""}>${x}</option>`).join("")}</select></span></div>
    <div class="vis-pasos"><div class="vis-paso ok"><b>1. Autenticación</b><small>¿Quién eres? Cookie de sesión válida: <b>ana</b> ✔</small></div><div class="vis-paso ${!rev?"":propia?"ok":"mal"}"><b>2. Autorización</b><small>${rev?`¿La factura ${fac} es de ana? ${propia?"Sí ✔":"No ✘ (es de otro cliente)"}`:"(el código no lo revisa)"}</small></div><div class="vis-paso ${ok?(propia?"ok":"mal"):"ok"}"><b>3. Respuesta</b><small>${ok?(propia?"200 OK: su factura":"200 OK: <b>¡la factura de otro!</b>"):"403 Prohibido"}</small></div></div>
    <label class="vis-fila" style="margin-top:8px"><input type="checkbox" ${rev?"checked":""} data-a="rev"> El servidor revisa que el recurso sea del usuario</label>
    <div class="vis-dice">${!rev&&!propia?"<b>Esto es un IDOR</b> (A01): Ana estaba autenticada, pero nadie revisó si podía ver esa factura. Cambiar un número en la URL bastó.":"Autenticarse (saber quién eres) no es lo mismo que estar autorizado (tener permiso sobre ESE recurso). La revisión va en el servidor, en cada petición."}</div>`}
  b.addEventListener("change",e=>{if(e.target.matches('[data-a="rev"]'))rev=e.target.checked;else if(e.target.matches('[data-a="f"]'))fac=+e.target.value;else return;pintar()});pintar()};

/* 14. Hashes: efecto avalancha */
C.hash=function(el){const b=caja(el,"Huella digital: cambia una letra y cambia todo","SHA-256 en vivo");let a="Hola mundo",c="Hola Mundo";
  async function sha(t){try{const h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t));return[...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,"0")).join("")}catch(e){let h=0;for(const ch of t)h=(h*31+ch.charCodeAt(0))>>>0;return h.toString(16).padStart(64,"0")}}
  async function pintar(foco){const[ha,hc]=await Promise.all([sha(a),sha(c)]);let dif=0;for(let i=0;i<64;i++){const x=parseInt(ha[i],16)^parseInt(hc[i],16);dif+=x.toString(2).split("1").length-1}
    const col=(h,o)=>[...h].map((ch,i)=>`<span class="${ch!==o[i]?"dif":""}">${ch}</span>`).join("");
    b.innerHTML=`<div class="vis-g2"><label>Texto A<input type="text" value="${esc(a)}" data-a="a"></label><label>Texto B<input type="text" value="${esc(c)}" data-a="c"></label></div>
    <div class="hv-hash">A: ${col(ha,hc)}</div><div class="hv-hash">B: ${col(hc,ha)}</div>
    <div class="vis-dice">${a===c?"Textos iguales → huella idéntica. Así se verifica que un archivo o una contraseña coinciden sin guardar el original.":`Cambiaron <b>${dif} de 256 bits</b> (≈${Math.round(dif/2.56)} %). Un cambio mínimo produce una huella irreconocible: es el efecto avalancha. Y no hay forma de volver de la huella al texto.`}</div>`;
    if(foco){const n=b.querySelector(`[data-a="${foco}"]`);n.focus();n.setSelectionRange(n.value.length,n.value.length)}}
  b.addEventListener("input",e=>{const k=e.target.dataset.a;if(k==="a")a=e.target.value;else if(k==="c")c=e.target.value;else return;pintar(k)});pintar()};

/* 15. Detección: intentos por minuto y umbral */
C.alertas=function(el){const b=caja(el,"Ver un ataque en los registros","Mueve el umbral");let u=10;
  const datos=[2,1,3,2,1,4,2,38,52,61,47,3,2,1,9,2,1,2,14,3];const ips={"203.0.113.45":198,"198.51.100.7":27,"192.168.1.20":12};
  function pintar(){const max=Math.max(...datos);const al=datos.filter(x=>x>u).length;
    b.innerHTML=`<div class="hv-barras">${datos.map((x,i)=>`<div class="hv-b ${x>u?"alto":""}" style="height:${Math.max(4,x/max*100)}%" title="minuto ${i+1}: ${x} intentos fallidos"><span>${x}</span></div>`).join("")}<i class="hv-umbral" style="bottom:${u/max*100}%"><span>umbral ${u}</span></i></div>
    <div class="vis-nota">Intentos de inicio de sesión fallidos por minuto (registro simulado, 20 minutos).</div>
    <label class="vis-fila"><b>Alertar si hay más de ${u} fallos por minuto</b><input type="range" min="1" max="60" value="${u}" data-a="u" style="flex:1" aria-label="Umbral"></label>
    <div class="vis-g2"><div class="vis-dice">${al?`<b>${al} alerta${al>1?"s":""}</b>. ${u<5?"Con un umbral tan bajo, los errores normales de los usuarios también alertan: falsos positivos y fatiga.":u>45?"Con un umbral tan alto, parte del ataque pasa sin alerta: falsos negativos.":"Buen equilibrio: se ve el ataque de los minutos 8 a 11 y no molestan los errores normales."}`:"Ninguna alerta: el ataque pasaría inadvertido."}</div>
    <div><b>Por dirección de origen</b>${Object.entries(ips).map(([ip,n])=>`<div class="vis-puerto ${n>50?"mal":""}"><span class="mono">${ip}</span><b>${n} fallos</b></div>`).join("")}<p class="vis-nota">Una sola dirección concentra casi todo: fuerza bruta. Respuesta típica: bloquearla (fail2ban) y revisar si algún intento tuvo éxito.</p></div></div>`}
  b.addEventListener("input",e=>{if(e.target.matches('[data-a="u"]')){u=+e.target.value;pintar()}});pintar()};

/* 16. Mapa de la ruta */
C.ruta=function(el){const b=caja(el,"Tu mapa hacia experto","Marca lo que vas terminando");
  const R=[["Bases","Semanas 1-4","Redes, Linux y web desde este cuaderno"],["Laboratorio","Semanas 5-6","Tu lab aislado funcionando"],["Plataformas guiadas","Semanas 7-12","Rutas iniciales en TryHackMe y PortSwigger Academy"],["Retos","Semanas 13-18","Máquinas fáciles en Hack The Box y OverTheWire"],["Informes","Semanas 19-22","Escribir informes como un profesional"],["Certificación","Semanas 23-24","Preparar la primera certificación práctica"]];
  const K="hvis-ruta";let hecho=[];try{hecho=JSON.parse(localStorage.getItem(K)||"[]")}catch(e){}
  function pintar(){const sig=R.findIndex((_,i)=>!hecho.includes(i));b.innerHTML=`<div class="hv-ruta">${R.map((r,i)=>`<button type="button" class="vis-paso ${hecho.includes(i)?"ok":i===sig?"on":""}" data-i="${i}" aria-pressed="${hecho.includes(i)}"><b>${hecho.includes(i)?"✔ ":""}${r[0]}</b><small>${r[1]} · ${r[2]}</small></button>`).join("")}</div>
    <div class="vis-dice">${sig<0?"¡Ruta completa! El siguiente paso es especializarte y practicar cada semana.":`Vas en: <b>${R[sig][0]}</b> (${R[sig][1]}). Toca una etapa para marcarla como terminada. Solo se guarda en este navegador.`}</div>`}
  b.addEventListener("click",e=>{const x=e.target.closest("[data-i]");if(!x)return;const i=+x.dataset.i;hecho=hecho.includes(i)?hecho.filter(z=>z!==i):[...hecho,i];try{localStorage.setItem(K,JSON.stringify(hecho))}catch(e){}pintar()});pintar()};

function montar(){document.querySelectorAll("[data-vis]").forEach(el=>{if(el.dataset.listo)return;const f=C[el.dataset.vis];if(!f)return;el.dataset.listo=1;f(el)})}
return{montar,C};
})();
HVIS.montar();
