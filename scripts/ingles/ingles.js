/* Motor de las lecciones de inglés del Cuaderno de estudio.
   Escuchar (síntesis de voz del navegador), hablar (reconocimiento de voz), practicar con
   corrección inmediata, prueba final con primer intento y tarjetas al repaso espaciado. */
const ING=(function(){
"use strict";
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const azar=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
let L=null,voces=[],vozA=null,vozB=null,velocidad=1,interactuo=false;
const auto=t=>{if(interactuo)decir(t)};
document.addEventListener("pointerdown",()=>{interactuo=true},{once:true,capture:true});document.addEventListener("keydown",()=>{interactuo=true},{once:true,capture:true});

/* ---------- voz ---------- */
function cargarVoces(){try{voces=speechSynthesis.getVoices().filter(v=>/^en[-_]/i.test(v.lang));
  const us=voces.filter(v=>/US/i.test(v.lang)),gb=voces.filter(v=>/GB/i.test(v.lang));
  const pref=v=>/(google|natural|samantha|aria|jenny|guy|daniel|karen|zira|david)/i.test(v.name);
  vozA=(us.find(pref)||us[0]||voces[0])||null;vozB=(us.filter(v=>v!==vozA).find(pref)||gb.find(pref)||us.find(v=>v!==vozA)||gb[0]||vozA)||null;
  const av=$("sin-voz");if(av)av.hidden=!!voces.length}catch(e){}}
function decir(txt,{lento=false,voz="A",fin}={}){
  try{const u=new SpeechSynthesisUtterance(txt.replace(/_+/g,"blank"));u.lang="en-US";const v=voz==="B"?vozB:vozA;if(v)u.voice=v;u.rate=(lento?0.62:0.92)*velocidad;if(fin)u.onend=fin;speechSynthesis.speak(u)}catch(e){if(fin)fin()}}
function callar(){try{speechSynthesis.cancel()}catch(e){}}

/* ---------- comparar respuestas ---------- */
const CONTR=[["i'm","i am"],["you're","you are"],["he's","he is"],["she's","she is"],["it's","it is"],["we're","we are"],["they're","they are"],["what's","what is"],["where's","where is"],["isn't","is not"],["aren't","are not"],["don't","do not"],["doesn't","does not"],["can't","cannot"],["i've","i have"],["let's","let us"],["that's","that is"],["there's","there is"],["how's","how is"],["who's","who is"]];
const NUM={"0":"zero","1":"one","2":"two","3":"three","4":"four","5":"five","6":"six","7":"seven","8":"eight","9":"nine","10":"ten","11":"eleven","12":"twelve","13":"thirteen","14":"fourteen","15":"fifteen","16":"sixteen","17":"seventeen","18":"eighteen","19":"nineteen","20":"twenty","30":"thirty","40":"forty","50":"fifty","60":"sixty","70":"seventy","80":"eighty","90":"ninety","100":"one hundred"};
function norm(t){let s=" "+String(t).toLowerCase().replace(/[’‘`]/g,"'").replace(/[.,!?¿¡;:"()]/g," ").replace(/\s+/g," ")+" ";
  CONTR.forEach(([a,b])=>{s=s.split(" "+a+" ").join(" "+b+" ");const sin=a.replace("'","");if(!["its","hes","shes","were","lets","well"].includes(sin))s=s.split(" "+sin+" ").join(" "+b+" ")});
  s=s.replace(/ (\d+) /g,(m,n)=>" "+(NUM[n]||(n.length===2&&NUM[n[0]+"0"]?NUM[n[0]+"0"]+" "+NUM[n[1]]:n))+" ").replace(/ cannot /g," can not ").replace(/-/g," ");
  return s.replace(/\s+/g," ").trim()}
function lev(a,b){const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
/* devuelve {ok, casi, nota, marcas[]} comparando con una o varias respuestas aceptadas */
function revisar(dicho,aceptadas){
  const d=norm(dicho);let mejor=null;
  // «casi» solo perdona errores de ortografía dentro de palabras largas, nunca de gramática (works/work, a/an…)
  const typo=(x,y)=>x===y||(y.length>=5&&lev(x,y)<=1&&x.replace(/(es|s)$/,"")!==y.replace(/(es|s)$/,"")||y.length>=5&&lev(x,y)<=1&&!(x+"s"===y||y+"s"===x||x+"es"===y||y+"es"===x));
  for(const a of [].concat(aceptadas)){const o=norm(a);const dist=lev(d,o);const dw=d.split(" "),ow=o.split(" ");
    const casi=d!==o&&dw.length===ow.length&&ow.every((w,k)=>typo(dw[k],w));const r={ok:d===o,casi,dist,obj:a,on:o};if(!mejor||r.dist<mejor.dist)mejor=r}
  // palabras: cuáles faltan
  const dw=d.split(" "),ow=mejor.on.split(" ");const marcas=ow.map(w=>({w,ok:dw.includes(w)||dw.some(x=>lev(x,w)<=(w.length>5?1:0))}));
  mejor.nota=Math.round(marcas.filter(m=>m.ok).length/marcas.length*100);mejor.marcas=marcas;return mejor}

/* ---------- reconocimiento de voz ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
function escuchar(cb,alFin){
  if(!SR){cb(null,"sin-soporte");return null}
  const r=new SR();r.lang="en-US";r.interimResults=false;r.maxAlternatives=4;let dio=false;
  r.onresult=e=>{dio=true;const alts=[...e.results[0]].map(x=>x.transcript);cb(alts)};
  r.onerror=e=>{dio=true;cb(null,e.error)};r.onend=()=>{if(!dio)cb(null,"no-speech");if(alFin)alFin()};
  try{r.start()}catch(e){cb(null,"ocupado")}return r}

/* ---------- partes de la página ---------- */
function botonVoz(txt,lento,voz){return `<button type="button" class="b-voz" data-decir="${esc(txt)}"${lento?' data-lento="1"':""}${voz?` data-voz="${voz}"`:""} aria-label="${lento?"Escuchar lento":"Escuchar"}: ${esc(txt)}">${lento?"🐢":"🔊"}</button>`}
function pintarDialogo(){
  const d=L.dialogo,box=$("dialogo");if(!d||!box)return;
  box.innerHTML=d.lineas.map((l,i)=>`<div class="linea ${l.q==="A"?"la":"lb"}" data-i="${i}"><span class="quien">${esc(d.nombres[l.q])}</span><div class="globo"><div class="ctrl">${botonVoz(l.en,false,l.q)}${botonVoz(l.en,true,l.q)}</div><p class="en oculto-txt">${esc(l.en)}</p><p class="es oculto-txt">${esc(l.es)}</p></div></div>`).join("");
}
function reproducirDialogo(desde=0){callar();const d=L.dialogo;let i=desde;const sig=()=>{document.querySelectorAll(".linea").forEach(x=>x.classList.remove("sonando"));if(i>=d.lineas.length)return;const l=d.lineas[i];const el=document.querySelector(`.linea[data-i="${i}"]`);if(el)el.classList.add("sonando");i++;decir(l.en,{voz:l.q,fin:()=>setTimeout(sig,450)})};sig()}
function pintarVocab(){const box=$("vocab");if(!box)return;
  box.innerHTML=L.vocab.map(v=>`<div class="palabra"><div class="pal-en">${esc(v.en)} ${botonVoz(v.en)}${botonVoz(v.en,true)}</div>${v.p?`<div class="pal-pr">suena: <em>${esc(v.p)}</em></div>`:""}<div class="pal-es">${esc(v.es)}</div>${v.n?`<div class="pal-n">${v.n}</div>`:""}</div>`).join("")}
function pintarPares(){const box=$("pares");if(!box||!L.pares)return;let actual=null,ac=0,tot=0;
  box.innerHTML=`<p class="chico">Pulsa «Escuchar» y elige la palabra que oíste. Entrenar el oído con pares parecidos es la forma más rápida de mejorar la pronunciación.</p><div class="botones"><button type="button" class="btn" id="par-oir">Escuchar</button><span id="par-cuenta" class="chico"></span></div><div class="botones" id="par-op"></div><p id="par-fb" aria-live="polite"></p>`;
  const nuevo=()=>{const p=L.pares[Math.floor(Math.random()*L.pares.length)];actual={p,w:p[Math.floor(Math.random()*2)]};$("par-op").innerHTML=p.map(w=>`<button type="button" class="btn sec" data-w="${esc(w)}">${esc(w)}</button>`).join("");$("par-fb").textContent="";decir(actual.w)};
  $("par-oir").addEventListener("click",()=>{if(!actual)nuevo();else decir(actual.w)});
  $("par-op").addEventListener("click",e=>{const b=e.target.closest("[data-w]");if(!b||!actual)return;tot++;const ok=b.dataset.w===actual.w;if(ok)ac++;
    $("par-fb").innerHTML=ok?`<span class="ok">Bien:</span> era <strong>${esc(actual.w)}</strong>. Otro…`:`<span class="mal">Era ${esc(actual.w)}.</span> Escucha los dos: ${actual.p.map(w=>`${esc(w)} ${botonVoz(w)}`).join(" · ")}`;
    $("par-cuenta").textContent=`${ac} de ${tot}`;if(ok)setTimeout(nuevo,900);else actual=null})}

/* ---------- ejercicios ---------- */
/* tipos: elige (oye y elige), lee (lee en inglés y elige), ordena, dictado, traduce, di, completa */
function crearRunner(cont,items,{prueba=false,alTerminar}={}){
  let i=0,aciertos=0;const res=[];
  const lista=items.filter(x=>!(prueba&&x.t==="di"&&!SR));
  const pintar=()=>{
    if(i>=lista.length){const nota=lista.length?Math.round(aciertos/lista.length*100):0;cont.innerHTML=resumenHTML(nota);if(alTerminar)alTerminar(nota,res);return}
    const x=lista[i];cont.innerHTML=`<div class="ej-cab"><span>${prueba?"Pregunta":"Ejercicio"} ${i+1} de ${lista.length}</span><div class="ej-barra"><i style="width:${i/lista.length*100}%"></i></div></div><div class="ej" id="ej-actual"></div>`;
    const e=cont.querySelector("#ej-actual");TIPOS[x.t](e,x,(ok,info)=>{if(res[i]===undefined){res[i]=ok;if(ok)aciertos++}
      const fb=document.createElement("div");fb.className="fb "+(ok?"bien":"malo");fb.innerHTML=(ok?`<strong>${info&&info.casi?"Casi perfecto.":"¡Correcto!"}</strong> `:`<strong>No esta vez.</strong> `)+(info&&info.html?info.html:"")+(x.exp?`<p class="chico">${x.exp}</p>`:"");
      const sig=document.createElement("button");sig.type="button";sig.className="btn";sig.textContent=i+1<lista.length?"Siguiente":"Ver resultado";sig.addEventListener("click",()=>{i++;pintar()});
      if(!ok&&!prueba){const otra=document.createElement("button");otra.type="button";otra.className="btn sec";otra.textContent="Intentar de nuevo";otra.addEventListener("click",()=>{res[i]=res[i];pintar()});fb.appendChild(document.createElement("br"));fb.appendChild(otra)}
      fb.appendChild(sig);e.appendChild(fb);fb.querySelector("button.btn")&&setTimeout(()=>sig.focus({preventScroll:true}),30);
      e.querySelectorAll("input,.opcion,.ficha").forEach(z=>{z.disabled=true})})};
  const resumenHTML=nota=>`<div class="ej-fin"><p class="grande">${aciertos} de ${lista.length}</p><p>${prueba?(nota>=80?"<span class='ok'>¡Lección dominada!</span> Las palabras y frases entraron a tu repaso espaciado.":"<span class='mal'>Aún no llegas al 80 %.</span> Vuelve a las secciones que te costaron y repite la prueba mañana: el repaso ya tiene tus tarjetas."):"Práctica terminada. Lo que fallaste es justo lo que más vale repasar: hazlo otra vez o sigue a la siguiente sección."}</p><button type="button" class="btn sec" data-reiniciar>Repetir</button></div>`;
  cont.addEventListener("click",e=>{if(e.target.closest("[data-reiniciar]")){i=0;aciertos=0;res.length=0;pintar()}});
  pintar();
}
function opcionesHTML(ops){return `<div class="opciones">${ops.map((o,j)=>`<button type="button" class="opcion" data-j="${j}">${esc(o)}</button>`).join("")}</div>`}
const TIPOS={
  elige(e,x,listo){const ops=azar(x.o.map((o,j)=>({o,j})));e.innerHTML=`<p class="consigna">Escucha y elige qué significa.</p><div class="botones">${botonVoz(x.en)}${botonVoz(x.en,true)}</div>${opcionesHTML(ops.map(o=>o.o))}`;auto(x.en);
    e.querySelector(".opciones").addEventListener("click",ev=>{const b=ev.target.closest(".opcion");if(!b||b.disabled)return;const ok=ops[+b.dataset.j].j===0;b.classList.add(ok?"si":"no");if(!ok)e.querySelectorAll(".opcion")[ops.findIndex(o=>o.j===0)].classList.add("si");listo(ok,{html:`<em>${esc(x.en)}</em> = ${esc(x.o[0])}`})})},
  lee(e,x,listo){const ops=azar(x.o.map((o,j)=>({o,j})));e.innerHTML=`<p class="consigna">${esc(x.q||"¿Qué significa?")}</p><p class="frase-en">${esc(x.en)} ${botonVoz(x.en)}</p>${opcionesHTML(ops.map(o=>o.o))}`;
    e.querySelector(".opciones").addEventListener("click",ev=>{const b=ev.target.closest(".opcion");if(!b||b.disabled)return;const ok=ops[+b.dataset.j].j===0;b.classList.add(ok?"si":"no");if(!ok)e.querySelectorAll(".opcion")[ops.findIndex(o=>o.j===0)].classList.add("si");listo(ok,{html:`Correcta: <strong>${esc(x.o[0])}</strong>`})})},
  completa(e,x,listo){const ops=azar(x.o.map((o,j)=>({o,j})));e.innerHTML=`<p class="consigna">Completa la frase.${x.es?` <span class="chico">(${esc(x.es)})</span>`:""}</p><p class="frase-en">${esc(x.en).replace("___","<span class='hueco'>___</span>")}</p>${opcionesHTML(ops.map(o=>o.o))}`;
    e.querySelector(".opciones").addEventListener("click",ev=>{const b=ev.target.closest(".opcion");if(!b||b.disabled)return;const ok=ops[+b.dataset.j].j===0;b.classList.add(ok?"si":"no");if(!ok)e.querySelectorAll(".opcion")[ops.findIndex(o=>o.j===0)].classList.add("si");const full=x.en.replace("___",x.o[0]);decir(full);listo(ok,{html:`<em>${esc(full)}</em> ${botonVoz(full)}`})})},
  ordena(e,x,listo){const pal=x.en.replace(/[.?!]$/,"").split(" ");const fin=x.en.match(/[.?!]$/)?x.en.slice(-1):"";let sel=[];
    const fichas=azar(pal.map((w,k)=>({w,k})));e.innerHTML=`<p class="consigna">Ordena las palabras: <strong>${esc(x.es)}</strong></p><div class="armado" aria-live="polite"></div><div class="fichas">${fichas.map((f,j)=>`<button type="button" class="ficha" data-j="${j}">${esc(f.w)}</button>`).join("")}</div><div class="botones"><button type="button" class="btn sec" data-borrar>Borrar</button><button type="button" class="btn" data-ok>Comprobar</button></div>`;
    const arm=e.querySelector(".armado");const pint=()=>{arm.textContent=sel.map(j=>fichas[j].w).join(" ")||"…";e.querySelectorAll(".ficha").forEach(b=>b.classList.toggle("usada",sel.includes(+b.dataset.j)))};pint();
    e.querySelector(".fichas").addEventListener("click",ev=>{const b=ev.target.closest(".ficha");if(!b||b.disabled)return;const j=+b.dataset.j;if(sel.includes(j))sel=sel.filter(z=>z!==j);else sel.push(j);pint()});
    e.querySelector("[data-borrar]").addEventListener("click",()=>{sel=[];pint()});
    e.querySelector("[data-ok]").addEventListener("click",ev=>{if(ev.target.disabled)return;const dicho=sel.map(j=>fichas[j].w).join(" ");const ok=norm(dicho)===norm(x.en);e.querySelectorAll("[data-ok],[data-borrar]").forEach(b=>b.disabled=true);decir(x.en);listo(ok,{html:`<em>${esc(x.en)}</em> ${botonVoz(x.en)}`})})},
  dictado(e,x,listo){e.innerHTML=`<p class="consigna">Escucha y escribe lo que oyes.</p><div class="botones">${botonVoz(x.en)}${botonVoz(x.en,true)}</div><input type="text" class="resp" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Lo que oíste" lang="en"><div class="botones"><button type="button" class="btn" data-ok>Comprobar</button></div>`;auto(x.en);
    const inp=e.querySelector(".resp");const fn=()=>{if(inp.disabled)return;const r=revisar(inp.value,[x.en].concat(x.alt||[]));listo(r.ok||r.casi,{casi:!r.ok&&r.casi,html:`Era: <em>${esc(x.en)}</em> ${botonVoz(x.en)}${!r.ok?marcasHTML(r):""}`})};
    e.querySelector("[data-ok]").addEventListener("click",fn);inp.addEventListener("keydown",ev=>{if(ev.key==="Enter")fn()});setTimeout(()=>inp.focus({preventScroll:true}),50)},
  traduce(e,x,listo){e.innerHTML=`<p class="consigna">Dilo en inglés (escríbelo):</p><p class="frase-es">${esc(x.es)}</p>${x.pista?`<p class="chico">Pista: ${esc(x.pista)}</p>`:""}<input type="text" class="resp" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Tu respuesta en inglés" lang="en"><div class="botones"><button type="button" class="btn" data-ok>Comprobar</button></div>`;
    const inp=e.querySelector(".resp");const acep=[].concat(x.en);const fn=()=>{if(inp.disabled)return;const r=revisar(inp.value,acep);listo(r.ok||r.casi,{casi:!r.ok&&r.casi,html:`${r.ok?"":"Una forma correcta: "}<em>${esc(acep[0])}</em> ${botonVoz(acep[0])}${!r.ok?marcasHTML(r):""}`})};
    e.querySelector("[data-ok]").addEventListener("click",fn);inp.addEventListener("keydown",ev=>{if(ev.key==="Enter")fn()});setTimeout(()=>inp.focus({preventScroll:true}),50)},
  di(e,x,listo){
    e.innerHTML=`<p class="consigna">Escucha y dilo en voz alta.</p><p class="frase-en">${esc(x.en)}</p><p class="chico">${esc(x.es||"")}</p><div class="botones">${botonVoz(x.en)}${botonVoz(x.en,true)}<button type="button" class="btn microfono" data-hablar>🎤 Hablar</button></div><div class="oido" aria-live="polite"></div>`;
    const oido=e.querySelector(".oido"),bt=e.querySelector("[data-hablar]");let intentos=0;
    if(!SR){oido.innerHTML=`<p class="chico">Tu navegador no reconoce la voz (funciona en Chrome para Android, Windows y Mac). Dilo en voz alta tres veces, imitando el audio, y califícate:</p><div class="botones"><button type="button" class="btn" data-auto="1">Me salió parecido</button><button type="button" class="btn sec" data-auto="0">Me costó</button></div>`;bt.hidden=true;
      oido.addEventListener("click",ev=>{const b=ev.target.closest("[data-auto]");if(!b)return;oido.querySelectorAll("button").forEach(z=>z.disabled=true);listo(b.dataset.auto==="1",{html:"Repite este audio unas veces más durante el día."})});return}
    bt.addEventListener("click",()=>{callar();bt.disabled=true;bt.textContent="🎙 Te escucho…";
      escuchar((alts,err)=>{bt.disabled=false;bt.textContent="🎤 Hablar";
        if(!alts){oido.innerHTML=`<p class="chico">${err==="not-allowed"?"El navegador no tiene permiso para el micrófono: actívalo en el candado de la barra de direcciones.":err==="no-speech"?"No te oí. Acércate al micrófono y vuelve a intentar.":"No se pudo usar el micrófono ("+esc(err)+")."}</p>`;return}
        intentos++;let mejor=null;alts.forEach(a=>{const r=revisar(a,[x.en].concat(x.alt||[]));if(!mejor||r.nota>mejor.nota)mejor=r});const dijo=alts[0];
        const ok=mejor.nota>=80;
        oido.innerHTML=`<p>Entendí: «<em>${esc(dijo)}</em>»</p><p class="palabras">${mejor.marcas.map(m=>`<span class="${m.ok?"w-ok":"w-no"}">${esc(m.w)}</span>`).join(" ")}</p><p class="chico">${mejor.nota} % de las palabras se reconocieron. ${ok?"":"Las que están en rojo son las que hay que pulir: escúchalas lento y repite."}</p>`;
        if(ok||intentos>=3){bt.disabled=true;listo(ok,{html:ok?"Se te entendió.":"Sigue practicando esta frase con el audio lento; ya está en tu repaso."})}
      })})}
};
function marcasHTML(r){return `<span class="palabras" style="display:block;margin-top:4px">${r.marcas.map(m=>`<span class="${m.ok?"w-ok":"w-no"}">${esc(m.w)}</span>`).join(" ")}</span>`}

/* ---------- sombra (shadowing) y conversación ---------- */
function pintarSombra(){const box=$("sombra");if(!box||!L.dialogo)return;const d=L.dialogo;
  box.innerHTML=`<div class="botones"><span class="chico">Velocidad:</span><button type="button" class="btn sec vel" data-v="0.8">lenta</button><button type="button" class="btn sec vel on" data-v="1">normal</button></div>`+d.lineas.map((l,i)=>`<div class="sombra-l"><div><strong>${esc(d.nombres[l.q])}:</strong> ${esc(l.en)}<br><span class="chico">${esc(l.es)}</span></div><div class="botones">${botonVoz(l.en,false,l.q)}${botonVoz(l.en,true,l.q)}<button type="button" class="btn sec" data-sombra="${i}">🎤</button></div><div class="oido" id="sombra-${i}"></div></div>`).join("");
  box.addEventListener("click",ev=>{const v=ev.target.closest(".vel");if(v){velocidad=+v.dataset.v;box.querySelectorAll(".vel").forEach(b=>b.classList.toggle("on",b===v));return}
    const b=ev.target.closest("[data-sombra]");if(!b)return;const l=d.lineas[+b.dataset.sombra];const o=$("sombra-"+b.dataset.sombra);
    if(!SR){o.innerHTML="<p class='chico'>Sin reconocimiento de voz en este navegador: repite tres veces imitando ritmo y entonación.</p>";return}
    b.disabled=true;o.innerHTML="<p class='chico'>🎙 Te escucho…</p>";
    escuchar((alts,err)=>{b.disabled=false;if(!alts){o.innerHTML=`<p class='chico'>No te oí (${esc(err)}).</p>`;return}let m=null;alts.forEach(a=>{const r=revisar(a,l.en);if(!m||r.nota>m.nota)m=r});
      o.innerHTML=`<p class="palabras">${m.marcas.map(w=>`<span class="${w.ok?"w-ok":"w-no"}">${esc(w.w)}</span>`).join(" ")} <span class="chico">${m.nota} %</span></p>`})})}
function pintarConversacion(){const box=$("conversa");if(!box||!L.dialogo)return;const d=L.dialogo;let i=0;
  const yo=L.conversa||"B";
  box.innerHTML=`<p class="chico">Tú eres <strong>${esc(d.nombres[yo])}</strong>. Escucha a ${esc(d.nombres[yo==="A"?"B":"A"])} y responde en voz alta tu parte; si te bloqueas, mira la ayuda en español.</p><div id="conv-hist" class="conv"></div><div class="botones"><button type="button" class="btn" id="conv-ir">Empezar</button></div>`;
  const hist=$("conv-hist"),bt=$("conv-ir");
  const paso=()=>{if(i>=d.lineas.length){bt.textContent="Otra vez";bt.disabled=false;i=0;return}const l=d.lineas[i];
    if(l.q!==yo){hist.insertAdjacentHTML("beforeend",`<p class="c-otro"><strong>${esc(d.nombres[l.q])}:</strong> ${esc(l.en)}</p>`);bt.disabled=true;decir(l.en,{voz:l.q,fin:()=>{i++;paso()}});return}
    hist.insertAdjacentHTML("beforeend",`<div class="c-yo"><p class="chico">Te toca. En español: «${esc(l.es)}»</p><details><summary>ver en inglés</summary>${esc(l.en)} ${botonVoz(l.en,true)}</details><div class="oido"></div></div>`);
    const o=hist.lastElementChild.querySelector(".oido");bt.disabled=false;bt.textContent=SR?"🎤 Responder":"Ya lo dije";
    bt.onclick=()=>{if(!SR){i++;bt.onclick=null;paso();return}bt.disabled=true;o.innerHTML="<p class='chico'>🎙 Te escucho…</p>";
      escuchar((alts,err)=>{if(!alts){o.innerHTML=`<p class='chico'>No te oí (${esc(err)}). Inténtalo otra vez.</p>`;bt.disabled=false;return}let m=null;alts.forEach(a=>{const r=revisar(a,[l.en].concat(l.alt||[]));if(!m||r.nota>m.nota)m=r});
        o.innerHTML=`<p>Dijiste: «${esc(alts[0])}» <span class="${m.nota>=70?"ok":"mal"}">${m.nota} %</span></p>`;i++;bt.onclick=null;setTimeout(paso,700)})}};
  bt.addEventListener("click",function f(){if(bt.onclick)return;hist.innerHTML="";i=0;paso()})}

/* ---------- inicio ---------- */
function iniciar(lec){
  L=lec;window.ING_L=lec;const id=location.pathname.replace(/\/+$/,"").split("/").slice(-2).join("/").replace(/\.html$/,"");L.id=id;
  if(window.PROG)PROG.visto(id);
  cargarVoces();try{speechSynthesis.onvoiceschanged=cargarVoces}catch(e){}
  if(!("speechSynthesis" in window)){const a=$("sin-voz");if(a){a.hidden=false;a.textContent="Tu navegador no puede leer en voz alta. Abre esta página en Chrome o Edge."}}
  const m=$("sin-micro");if(m)m.hidden=!!SR;
  pintarDialogo();pintarVocab();pintarPares();pintarSombra();pintarConversacion();
  const rd=$("dial-oir");if(rd)rd.addEventListener("click",()=>reproducirDialogo());
  const tg=$("dial-ver");if(tg)tg.addEventListener("click",()=>{const v=document.querySelectorAll("#dialogo .en.oculto-txt").length>0;document.querySelectorAll("#dialogo .en").forEach(x=>x.classList.toggle("oculto-txt",!v));tg.textContent=v?"Ocultar el texto":"Mostrar el texto en inglés"});
  const tr=$("dial-tra");if(tr)tr.addEventListener("click",()=>{const v=document.querySelectorAll("#dialogo .es.oculto-txt").length>0;document.querySelectorAll("#dialogo .es").forEach(x=>x.classList.toggle("oculto-txt",!v));tr.textContent=v?"Ocultar la traducción":"Mostrar la traducción"});
  if($("practica"))crearRunner($("practica"),L.practica);
  if($("prueba")){const prev=window.PROG&&PROG.leccion(id);const est=$("prueba-estado");
    const pintaEst=()=>{const p=window.PROG&&PROG.leccion(id);if(est)est.innerHTML=p&&p.completado?`<span class="ok">✓ Lección dominada</span> · mejor nota ${p.nota} %`:p&&p.nota?`Mejor nota hasta ahora: ${p.nota} %. Necesitas 80 % para dominarla.`:"Necesitas 80 % para dominar la lección. Sin pistas: es tu primer intento el que cuenta."};pintaEst();
    crearRunner($("prueba"),L.prueba,{prueba:true,alTerminar:(nota,res)=>{if(!window.PROG)return;
      const fall=new Set(L.prueba.map((x,k)=>res[k]===false?norm(x.en||""):null).filter(Boolean));
      const tarj=(L.tarjetas||L.vocab.map(v=>({es:v.es,en:v.en}))).map(t=>({id:id+"::"+t.en,f:t.es,b:t.en,x:t.x||(t.p?"suena: "+t.p:""),lang:"en"}));
      tarj.sort((a,b)=>(fall.has(norm(b.b))?1:0)-(fall.has(norm(a.b))?1:0));
      PROG.tarjetas(tarj,id);PROG.completar(id,nota);pintaEst()}})}
  document.addEventListener("click",ev=>{const b=ev.target.closest("[data-decir]");if(!b)return;callar();decir(b.dataset.decir,{lento:!!b.dataset.lento,voz:b.dataset.voz||"A"})});
}
return {iniciar,decir,revisar,norm};
})();
