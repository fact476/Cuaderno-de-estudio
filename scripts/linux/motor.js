/* Terminal Debian simulada para el Cuaderno de estudio.
   Todo ocurre en memoria, dentro del navegador: nada toca tu equipo real. */
const SIM=(function(){
"use strict";
const HOST="debian-lab";
const T0=Date.UTC(2026,11,5,13,0,0); // 08:00 en Colombia
const MESES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const DIAS=["dom","lun","mar","mié","jue","vie","sáb"];
const pad=(n,w=2,c="0")=>String(n).padStart(w,c);
const rpad=(s,w)=>String(s).padEnd(w," ");
const lpad=(s,w)=>String(s).padStart(w," ");
function loc(t){return new Date(t-5*3600e3)}
function hora(t){const d=loc(t);return pad(d.getUTCHours())+":"+pad(d.getUTCMinutes())+":"+pad(d.getUTCSeconds())}
function fechaCorta(t){const d=loc(t);return MESES[d.getUTCMonth()]+" "+pad(d.getUTCDate())+" "+hora(t)}
function fechaLs(t){const d=loc(t);return MESES[d.getUTCMonth()]+" "+lpad(d.getUTCDate(),2)+" "+pad(d.getUTCHours())+":"+pad(d.getUTCMinutes())}
function fechaLarga(t){const d=loc(t);return DIAS[d.getUTCDay()]+" "+d.getUTCFullYear()+"-"+pad(d.getUTCMonth()+1)+"-"+pad(d.getUTCDate())+" "+hora(t)+" -05"}
function humano(b){if(b<1024)return b+"";const u=["K","M","G","T"];let i=-1;do{b/=1024;i++}while(b>=1024&&i<3);return(b<10?b.toFixed(1).replace(".",","):Math.round(b))+u[i]}
const C=(cls,s)=>"\u0001"+cls+"\u0002"+s+"\u0003";

/* ---------- Paquetes disponibles en el "repositorio" ---------- */
const REPO={
  "bash":{v:"5.2.37-2",kb:7500,d:"Intérprete de órdenes GNU Bourne Again SHell",bins:["bash","sh"],base:1},
  "coreutils":{v:"9.7-3",kb:18000,d:"Utilidades básicas de GNU",bins:[],base:1},
  "systemd":{v:"257.9-1",kb:28000,d:"Gestor del sistema y de servicios",bins:["systemctl","journalctl"],base:1},
  "apt":{v:"3.0.3",kb:4200,d:"Gestor de paquetes en línea de órdenes",bins:["apt","apt-get"],base:1},
  "python3":{v:"3.13.5-1",kb:500,d:"Lenguaje de programación interactivo de alto nivel",bins:["python3"],base:1},
  "nano":{v:"8.4-1",kb:2900,d:"Editor de texto pequeño y amigable",bins:["nano"],base:1},
  "vim-tiny":{v:"2:9.1.1230-2",kb:1800,d:"Vi mejorado, versión compacta",bins:["vi","vim"],base:1},
  "openssh-server":{v:"1:10.0p1-7",kb:2100,d:"Servidor SSH para entrar al equipo de forma remota y segura",bins:["sshd"],svc:"ssh"},
  "openssh-client":{v:"1:10.0p1-7",kb:4600,d:"Cliente SSH: ssh, scp, ssh-keygen",bins:["ssh","scp","ssh-keygen","ssh-copy-id"],base:1},
  "network-manager":{v:"1.52.1-1",kb:15000,d:"Gestor de redes (nmcli y nmtui)",bins:["nmcli","nmtui"],svc:"NetworkManager"},
  "iproute2":{v:"6.15.0-1",kb:3700,d:"Herramientas de red: ip y ss",bins:["ip","ss"],base:1},
  "iputils-ping":{v:"3:20240905-3",kb:120,d:"Herramienta ping",bins:["ping"],base:1},
  "cron":{v:"3.0pl1-197",kb:240,d:"Demonio que ejecuta tareas programadas",bins:["crontab"],svc:"cron"},
  "sudo":{v:"1.9.16p2-3",kb:6100,d:"Ejecutar órdenes como otro usuario con privilegios",bins:["sudo"],base:1},
  "curl":{v:"8.14.1-2",kb:500,d:"Herramienta para transferir datos con URL",bins:["curl"],base:1},
  "htop":{v:"3.4.1-5",kb:470,d:"Visor interactivo de procesos",bins:["htop"]},
  "btop":{v:"1.3.2-0.1",kb:1700,d:"Monitor de recursos moderno y vistoso",bins:["btop"]},
  "tree":{v:"2.2.1-1",kb:120,d:"Muestra directorios en forma de árbol",bins:["tree"]},
  "ncdu":{v:"1.22-1",kb:140,d:"Analizador de uso de disco con interfaz de texto",bins:["ncdu"]},
  "tmux":{v:"3.5a-3",kb:1100,d:"Multiplexor de terminal: varias terminales en una",bins:["tmux"],deps:["libevent-core-2.1-7t64","libutempter0"]},
  "libevent-core-2.1-7t64":{v:"2.1.12-stable-10",kb:300,d:"Biblioteca de notificación de eventos",bins:[],lib:1},
  "libutempter0":{v:"1.2.1-4",kb:40,d:"Biblioteca de registro de sesiones",bins:[],lib:1},
  "mc":{v:"3:4.8.33-1",kb:6800,d:"Midnight Commander: explorador de archivos en modo texto",bins:["mc"],deps:["mc-data"]},
  "mc-data":{v:"3:4.8.33-1",kb:5600,d:"Datos de Midnight Commander",bins:[],lib:1},
  "git":{v:"1:2.47.3-0",kb:44000,d:"Sistema de control de versiones",bins:["git"],deps:["git-man","liberror-perl"]},
  "git-man":{v:"1:2.47.3-0",kb:2600,d:"Páginas de manual de git",bins:[],lib:1},
  "liberror-perl":{v:"0.17030-1",kb:60,d:"Módulo de errores para Perl",bins:[],lib:1},
  "nginx":{v:"1.26.3-3",kb:1400,d:"Servidor web pequeño, potente y escalable",bins:["nginx"],svc:"nginx",deps:["nginx-common"]},
  "nginx-common":{v:"1.26.3-3",kb:400,d:"Archivos comunes de nginx",bins:[],lib:1},
  "ufw":{v:"0.36.2-9",kb:900,d:"Cortafuegos sencillo (Uncomplicated Firewall)",bins:["ufw"]},
  "fail2ban":{v:"1.1.0-8",kb:2200,d:"Bloquea IP que fallan muchas veces al iniciar sesión",bins:["fail2ban-client"],svc:"fail2ban"},
  "net-tools":{v:"2.10-1.3",kb:1000,d:"Herramientas de red antiguas: ifconfig, netstat",bins:["ifconfig","netstat"]},
  "fastfetch":{v:"2.40.4+dfsg-1",kb:3000,d:"Muestra la información del sistema con estilo",bins:["fastfetch"]},
  "cowsay":{v:"3.03+dfsg2-8",kb:90,d:"Una vaca configurable que habla",bins:["cowsay"]},
  "sl":{v:"5.02-1",kb:50,d:"Corrige el error de escribir sl en vez de ls",bins:["sl"]},
  "cmatrix":{v:"2.0-6",kb:60,d:"Simula la pantalla de la película Matrix",bins:["cmatrix"]},
  "w3m":{v:"0.5.3+git20230121-2",kb:2600,d:"Navegador web en modo texto",bins:["w3m"]},
  "micro":{v:"2.0.14-1",kb:11000,d:"Editor de texto moderno e intuitivo para la terminal",bins:["micro"]},
  "unzip":{v:"6.0-29",kb:400,d:"Descomprime archivos .zip",bins:["unzip"]},
  "rsync":{v:"3.4.1+ds1-5",kb:800,d:"Copia y sincroniza archivos de forma eficiente",bins:["rsync"]},
  "nmap":{v:"7.95+dfsg-3",kb:4600,d:"Escáner de red (solo en tu laboratorio)",bins:["nmap"]}
};
const ACTUALIZABLES={"curl":"8.14.1-2+deb13u1","openssh-client":"1:10.0p1-7+deb13u1","python3":"3.13.5-2","bash":"5.2.37-2+b1"};

/* ---------- Ayuda breve tipo man ---------- */
const MAN={
 ls:["ls [opciones] [ruta]","Lista el contenido de un directorio.","-l  formato largo: permisos, dueño, tamaño y fecha","-a  incluye los ocultos (empiezan con punto)","-h  tamaños legibles (K, M, G) junto con -l","-R  recorre subdirectorios"],
 cd:["cd [directorio]","Cambia el directorio de trabajo.","cd      va a tu carpeta personal (~)","cd ..   sube un nivel","cd -    vuelve al directorio anterior"],
 pwd:["pwd","Muestra la ruta completa del directorio actual."],
 mkdir:["mkdir [-p] directorio...","Crea directorios.","-p  crea también los padres que falten y no da error si ya existe"],
 touch:["touch archivo...","Crea un archivo vacío o actualiza su fecha."],
 cp:["cp [-r] origen destino","Copia archivos.","-r  copia directorios completos"],
 mv:["mv origen destino","Mueve o renombra archivos y directorios."],
 rm:["rm [-r] [-f] archivo...","Borra archivos. En la terminal no hay papelera.","-r  borra directorios con todo su contenido","-f  no pregunta ni avisa"],
 rmdir:["rmdir directorio","Borra un directorio vacío."],
 cat:["cat [-n] archivo...","Muestra el contenido de archivos.","-n  numera las líneas"],
 less:["less archivo","Muestra un archivo página por página. En el equipo real: flechas para moverse, / para buscar, q para salir."],
 head:["head [-n N] archivo","Muestra las primeras líneas (10 por defecto)."],
 tail:["tail [-n N] [-f] archivo","Muestra las últimas líneas. -f se queda mirando lo que se agregue (útil con registros)."],
 find:["find [ruta] [-name patrón] [-type f|d] [-size +N(k|M)] [-user u] [-perm m]","Busca archivos recorriendo directorios."],
 man:["man orden","Muestra el manual de una orden. En el equipo real: q para salir, / para buscar."],
 echo:["echo [-n] [-e] texto","Imprime texto. Con > lo escribe en un archivo."],
 whoami:["whoami","Muestra con qué usuario estás trabajando."],
 id:["id [usuario]","Muestra el UID, el GID y los grupos de un usuario."],
 sudo:["sudo orden","Ejecuta una orden como root. Debes pertenecer al grupo sudo.","sudo -i   abre una sesión de root (sal con exit)"],
 su:["su - usuario","Cambia de usuario pidiendo SU contraseña."],
 adduser:["adduser usuario","Crea un usuario con su carpeta personal (forma recomendada en Debian)."],
 deluser:["deluser [--remove-home] usuario","Borra un usuario."],
 usermod:["usermod -aG grupo usuario","Agrega un usuario a un grupo. Sin la -a, lo sacaría de los demás grupos."],
 groupadd:["groupadd grupo","Crea un grupo."],
 groups:["groups [usuario]","Muestra los grupos de un usuario."],
 passwd:["passwd [usuario]","Cambia la contraseña."],
 chmod:["chmod modo archivo","Cambia permisos. Modo numérico: 755, 644, 600. Simbólico: u+x, g-w, o=r, a+r.","-R  aplica a todo un directorio"],
 chown:["chown usuario[:grupo] archivo","Cambia el dueño (y el grupo). Requiere sudo.","-R  aplica a todo un directorio"],
 apt:["apt orden","Gestiona paquetes.","update        actualiza la lista de paquetes","upgrade       instala las versiones nuevas","install p     instala","remove p      desinstala (deja la configuración)","purge p       desinstala con configuración","autoremove    borra dependencias que ya nadie usa","search texto  busca","show p        muestra detalles","list --installed | --upgradable"],
 dpkg:["dpkg -l [patrón] | -L paquete","Consulta paquetes instalados (-l) o los archivos de uno (-L)."],
 ps:["ps aux","Lista todos los procesos con usuario, PID, %CPU, %MEM y orden."],
 top:["top","Muestra los procesos que más consumen. En el equipo real se actualiza solo; q para salir."],
 kill:["kill [-9|-15] PID","Envía una señal a un proceso. -15 (TERM) le pide que termine; -9 (KILL) lo obliga."],
 killall:["killall nombre","Termina todos los procesos con ese nombre."],
 pkill:["pkill patrón","Termina los procesos cuyo nombre coincide."],
 df:["df -h","Espacio usado y libre de cada disco."],
 du:["du -sh ruta","Cuánto ocupa un directorio."],
 free:["free -h","Memoria RAM y de intercambio."],
 grep:["grep [opciones] patrón [archivo...]","Filtra líneas que contienen un patrón.","-i  ignora mayúsculas","-v  invierte: líneas que NO coinciden","-n  número de línea","-c  solo cuenta","-r  busca en un directorio","-E  expresiones regulares extendidas","-o  muestra solo la parte que coincide"],
 sort:["sort [-n] [-r] [-u] [-k N] [-t sep]","Ordena líneas. -n numérico, -r al revés, -k columna."],
 uniq:["uniq [-c]","Quita líneas repetidas SEGUIDAS (por eso casi siempre va después de sort). -c cuenta."],
 wc:["wc [-l] [-w] [-c]","Cuenta líneas, palabras y bytes."],
 cut:["cut -d sep -f N","Saca columnas usando un separador."],
 sed:["sed 's/viejo/nuevo/g' archivo","Editor de flujo: reemplaza, borra (/patrón/d) o imprime (-n 'Np'). -i modifica el archivo."],
 awk:["awk [-F sep] 'patrón {acción}'","Procesa columnas: $1, $2… NR es el número de línea. Ej: awk '{print $1}'"],
 tr:["tr conjunto1 conjunto2","Traduce caracteres. Ej: tr a-z A-Z. -d borra."],
 tee:["tee [-a] archivo","Escribe en un archivo y también en pantalla."],
 systemctl:["systemctl orden [servicio]","Controla servicios de systemd.","status, start, stop, restart, reload","enable / disable  (arrancar o no al encender)","is-active, is-enabled, list-units --type=service, daemon-reload"],
 journalctl:["journalctl [-u servicio] [-n N] [-p err] [-f] [-b]","Lee los registros del sistema."],
 ip:["ip a | ip r","ip a: interfaces y direcciones. ip r: rutas (la puerta de enlace)."],
 ss:["ss -tulpn","Puertos que escuchan: t TCP, u UDP, l escuchando, p programa, n números."],
 ping:["ping -c N equipo","Comprueba si un equipo responde."],
 ssh:["ssh usuario@equipo","Abre una sesión remota cifrada."],
 "ssh-keygen":["ssh-keygen -t ed25519","Crea un par de llaves: la privada se queda contigo; la pública (.pub) se copia al servidor."],
 ufw:["ufw orden","Cortafuegos sencillo.","status [numbered], enable, disable","allow 22/tcp, deny 80, allow ssh","default deny incoming","delete N"],
 nmcli:["nmcli device status | nmcli device wifi list | nmcli device wifi connect RED password CLAVE","Controla NetworkManager."],
 crontab:["crontab -e | -l","Edita o lista tus tareas programadas. Formato: min hora día mes díaSemana orden"],
 bash:["bash script.sh [argumentos]","Ejecuta un script de bash."],
 chmodx:["chmod +x script.sh","Le da permiso de ejecución."],
 nano:["nano archivo","Editor sencillo. Ctrl+O guarda, Ctrl+X sale."],
 history:["history","Lista las órdenes que has escrito. !N repite la número N."],
 which:["which orden","Dice en qué archivo está un programa."],
 tree:["tree [ruta]","Muestra un árbol de directorios (paquete tree)."],
 test:["[ expresión ]","Evalúa condiciones: -f archivo, -d directorio, -z texto vacío, = igual, -eq -lt -gt numéricos."],
 alias:["alias nombre='orden'","Crea un atajo. Para que sea permanente, ponlo en ~/.bashrc."],
 export:["export VAR=valor","Crea una variable de entorno que heredan los programas."],
 curl:["curl URL","Descarga una dirección y la muestra."],
 uname:["uname -a","Información del núcleo (kernel)."],
 hostname:["hostname [-I]","Nombre del equipo. -I muestra sus direcciones IP."],
 file:["file archivo","Dice qué tipo de archivo es."],
 ln:["ln -s destino enlace","Crea un enlace simbólico (un acceso directo)."],
 "systemd-analyze":["systemd-analyze [blame|critical-chain]","Cuánto tardó el arranque.","blame           qué servicio tardó más","critical-chain  la cadena que más demoró el arranque"],
 mount:["mount [dispositivo punto]","Sin argumentos lista lo montado. Con argumentos (y sudo) monta un disco en una carpeta."],
 umount:["umount punto","Desmonta un disco (antes de sacar una USB)."],
 findmnt:["findmnt [punto]","Muestra en árbol qué está montado y dónde."],
 pstree:["pstree [-p]","Muestra los procesos como árbol familiar. -p agrega los PID."],
 lsmod:["lsmod","Lista los módulos (controladores) cargados en el núcleo."],
 modinfo:["modinfo módulo","Describe un módulo del núcleo."],
 tty:["tty","Dice en qué terminal estás."],
 lsblk:["lsblk","Lista discos y particiones en árbol, con dónde está montada cada una."],
 dmesg:["dmesg","Mensajes del núcleo desde el arranque (requiere sudo)."],
 lsb_release:["lsb_release -a","Nombre y versión de la distribución."]
};

/* ---------- utilidades de rutas ---------- */
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}
function globRe(p){let r="^";for(const ch of p){if(ch==="*")r+="[^/]*";else if(ch==="?")r+="[^/]";else r+=ch.replace(/[.+^${}()|[\]\\]/g,"\\$&")}return new RegExp(r+"$")}
function modoTexto(n){const t=n.t==="d"?"d":n.t==="l"?"l":"-";const m=n.m;let s="";for(const sh of [6,3,0]){const b=(m>>sh)&7;s+=(b&4?"r":"-")+(b&2?"w":"-")+(b&1?"x":"-")}
  if(m&0o4000)s=s.slice(0,2)+(m&0o100?"s":"S")+s.slice(3);if(m&0o2000)s=s.slice(0,5)+(m&0o10?"s":"S")+s.slice(6);
  if(m&0o1000)s=s.slice(0,8)+(m&1?"t":"T");return t+s}

class Shell{
constructor(opts={}){
  this.cfg=opts;
  this.t=T0;this.status=0;this.hist=[];this.cmdLog=[];this.aliases={ll:"ls -l",la:"ls -A"};
  this.host=HOST;this.userStack=[];this.sudoUsado=false;this.pending=null;this.editor=null;this.cronOut=[];
  this.groups={root:{gid:0,m:[]},sudo:{gid:27,m:["estudiante"]},"www-data":{gid:33,m:[]},users:{gid:100,m:[]},estudiante:{gid:1000,m:[]},adm:{gid:4,m:["estudiante"]},shadow:{gid:42,m:[]},systemd_journal:{gid:999,m:[]}};
  this.users={root:{uid:0,gid:0,home:"/root",shell:"/bin/bash",pass:null,nombre:"root"},
    "www-data":{uid:33,gid:33,home:"/var/www",shell:"/usr/sbin/nologin",pass:null,nombre:"www-data"},
    estudiante:{uid:1000,gid:1000,home:"/home/estudiante",shell:"/bin/bash",pass:"debian",nombre:"Estudiante"}};
  this.user="estudiante";
  this.vars={PATH:"/usr/local/bin:/usr/bin:/bin",SHELL:"/bin/bash",LANG:"es_CO.UTF-8",TERM:"xterm-256color",EDITOR:"nano"};
  this.exported=new Set(["PATH","SHELL","LANG","TERM","HOME","USER","EDITOR"]);
  this.pkgs={};for(const k in REPO)if(REPO[k].base)this.pkgs[k]={v:REPO[k].v,auto:false};
  ["openssh-server","network-manager","cron"].forEach(p=>this.pkgs[p]={v:REPO[p].v,auto:false});
  this.aptUpdated=false;this.upgradable={};
  this.svcs={};this.procs=[];this.nextPid=1200;this.journal=[];
  this.net={up:true,ip:"192.168.1.37",gw:"192.168.1.1",iface:"enp0s3",wifi:false,dns:"192.168.1.1"};
  this.ufw={installed:false,active:false,rules:[],defIn:"deny",defOut:"allow"};
  this.keys={hecha:false,copiada:false};
  this.crontabs={};this.funcs={};this.pos=[];this.depth=0;
  this.construirFS();
  this.proc("root","/sbin/init",null,1);this.proc("root","/lib/systemd/systemd-journald","systemd-journald");
  this.svcs["systemd-journald"]={d:"Journal Service",active:true,enabled:true,static:true,exec:"/lib/systemd/systemd-journald"};
  this.instalarServicio("ssh",true);this.instalarServicio("cron",true);this.instalarServicio("NetworkManager",true);
  {const b=this.proc("estudiante","-bash",null);const ss=this.procs.find(x=>x.svc==="ssh");if(ss)b.ppid=ss.pid;}
  this.log("kernel","Linux version 6.12.48+deb13-amd64 (debian-kernel@lists.debian.org)",6,0);
  this.log("systemd","Reached target graphical.target - Graphical Interface.",6,0);
  this.log("ssh","Server listening on 0.0.0.0 port 22.",6,0,"sshd");
  this.cd(this.home());
  if(opts.preparar)opts.preparar(this);
  this.tomarSesion(this.user);
}
/* ----- sistema de archivos ----- */
construirFS(){
  const d=(m=0o755,u="root",g="root")=>({t:"d",m,u,g,c:{},mt:this.t-864e5*20});
  this.root=d();
  ["bin","boot","dev","etc","home","lib","media","mnt","opt","proc","root","run","sbin","srv","sys","tmp","usr","var"].forEach(n=>this.root.c[n]=d());
  this.root.c.root.m=0o700;this.root.c.tmp.m=0o1777;
  const mk=(p,m)=>this.mkdirp(p,m);
  ["/usr/bin","/usr/sbin","/usr/lib","/usr/share/doc","/usr/local/bin","/usr/games","/var/log/apt","/var/lib","/var/cache/apt","/var/tmp","/var/backups","/etc/apt","/etc/ssh","/etc/systemd/system","/etc/cron.d","/etc/NetworkManager","/boot/grub","/dev/null","/opt"].forEach(p=>mk(p));
  this.root.c.dev.c.null={t:"f",m:0o666,u:"root",g:"root",d:"",mt:this.t,nulo:true};
  this.root.c.dev.c.sda={t:"f",m:0o660,u:"root",g:"disk",d:"",mt:this.t,kb:0};
  delete this.root.c.dev.c["null"].c;
  const f=(p,txt,m=0o644,u="root",g="root",extra={})=>this.escribirCrudo(p,txt,m,u,g,extra);
  f("/etc/hostname",HOST+"\n");
  f("/etc/hosts","127.0.0.1\tlocalhost\n127.0.1.1\t"+HOST+"\n\n::1\tlocalhost ip6-localhost ip6-loopback\n");
  f("/etc/os-release",'PRETTY_NAME="Debian GNU/Linux 13 (trixie)"\nNAME="Debian GNU/Linux"\nVERSION_ID="13"\nVERSION="13 (trixie)"\nVERSION_CODENAME=trixie\nID=debian\nHOME_URL="https://www.debian.org/"\n');
  f("/etc/debian_version","13.2\n");
  f("/etc/resolv.conf","# Generado por NetworkManager\nnameserver 192.168.1.1\n");
  f("/etc/fstab","# <sistema de archivos> <punto de montaje> <tipo> <opciones> <dump> <pass>\nUUID=3f1c9a2e-0b7d-4c55-9e21-8a7d41c0e5aa /    ext4 errors=remount-ro 0 1\nUUID=8b2d77c1-55aa-4f0e-b1c3-1d2e3f4a5b6c none swap sw              0 0\n");
  f("/etc/apt/sources.list","deb http://deb.debian.org/debian trixie main contrib non-free-firmware\ndeb http://security.debian.org/debian-security trixie-security main\ndeb http://deb.debian.org/debian trixie-updates main\n");
  f("/etc/ssh/sshd_config","# Configuración del servidor SSH (fragmento)\nInclude /etc/ssh/sshd_config.d/*.conf\n#Port 22\n#PermitRootLogin prohibit-password\n#PasswordAuthentication yes\nKbdInteractiveAuthentication no\nUsePAM yes\nX11Forwarding yes\nSubsystem\tsftp\t/usr/lib/openssh/sftp-server\n");
  f("/etc/motd","\nLos programas incluidos en Debian GNU/Linux son software libre.\nDebian GNU/Linux viene SIN NINGUNA GARANTÍA, hasta donde lo permite la ley.\n");
  f("/etc/crontab","# /etc/crontab: tareas del sistema\n# m h dom mon dow usuario  orden\n17 *\t* * *\troot\tcd / && run-parts --report /etc/cron.hourly\n25 6\t* * *\troot\ttest -x /usr/sbin/anacron || run-parts --report /etc/cron.daily\n");
  f("/etc/adduser.conf","# /etc/adduser.conf: configuración de adduser\nDSHELL=/bin/bash\nDHOME=/home\nFIRST_UID=1000\nLAST_UID=59999\nDIR_MODE=0700\n");
  f("/etc/sysctl.conf","# /etc/sysctl.conf - parámetros del núcleo\n#net.ipv4.ip_forward=1\n");
  f("/etc/nsswitch.conf","passwd:         files systemd\ngroup:          files systemd\nhosts:          files dns\n");
  f("/etc/ld.so.conf","include /etc/ld.so.conf.d/*.conf\n");
  f("/etc/NetworkManager/NetworkManager.conf","[main]\nplugins=ifupdown,keyfile\n\n[ifupdown]\nmanaged=false\n");
  f("/etc/shells","/bin/sh\n/bin/bash\n/usr/bin/bash\n");
  f("/etc/sudoers","# Solo se edita con visudo\nroot\tALL=(ALL:ALL) ALL\n%sudo\tALL=(ALL:ALL) ALL\n",0o440);
  this.nodo("/etc/passwd",true).gen=()=>Object.entries(this.users).map(([n,u])=>`${n}:x:${u.uid}:${u.gid}:${u.nombre},,,:${u.home}:${u.shell}`).join("\n")+"\n";
  this.nodo("/etc/group",true).gen=()=>Object.entries(this.groups).map(([n,g])=>`${n}:x:${g.gid}:${g.m.join(",")}`).join("\n")+"\n";
  const sh=this.nodo("/etc/shadow",true);sh.m=0o640;sh.g="shadow";sh.gen=()=>Object.entries(this.users).map(([n,u])=>`${n}:${u.pass?"$y$j9T$"+btoaSeguro(n+u.pass).slice(0,22)+"...":"*"}:20427:0:99999:7:::`).join("\n")+"\n";
  f("/proc/cpuinfo","processor\t: 0\nmodel name\t: Intel(R) Core(TM) i5-8250U CPU @ 1.60GHz\ncpu cores\t: 4\n");
  f("/proc/meminfo","MemTotal:        3923456 kB\nMemFree:         2104832 kB\nMemAvailable:    3271680 kB\nBuffers:           45056 kB\nCached:           987136 kB\nSwapTotal:       1048572 kB\nSwapFree:        1048572 kB\n");
  f("/proc/uptime","2840.17 10921.55\n");
  f("/proc/loadavg","0.08 0.05 0.01 1/112 1230\n");
  f("/proc/cmdline","BOOT_IMAGE=/boot/vmlinuz-6.12.48+deb13-amd64 root=UUID=3f1c9a2e-0b7d-4c55-9e21-8a7d41c0e5aa ro quiet\n");
  f("/proc/filesystems","nodev\tsysfs\nnodev\ttmpfs\nnodev\tproc\n\text4\n\tvfat\n");
  f("/sys/class/net/enp0s3/address","08:00:27:4c:9a:1e\n");
  f("/sys/class/power_supply/README","(en un portátil aquí verías BAT0 con la carga de la batería)\n");
  ["tty","zero","random","urandom","sda1","sda14","sda15","sr0"].forEach(n=>{this.root.c.dev.c[n]={t:"f",m:/^sd|sr/.test(n)?0o660:0o666,u:"root",g:/^sd/.test(n)?"disk":/^sr/.test(n)?"cdrom":"root",d:"",mt:this.t,kb:0}});
  f("/proc/version","Linux version 6.12.48+deb13-amd64 (gcc-14 (Debian 14.2.0-19) 14.2.0)\n");
  f("/boot/vmlinuz-6.12.48+deb13-amd64","",0o644,"root","root",{kb:11000});
  f("/boot/initrd.img-6.12.48+deb13-amd64","",0o644,"root","root",{kb:62000});
  f("/boot/grub/grub.cfg","# Generado por grub-mkconfig. No editar a mano.\n",0o444);
  f("/var/log/apt/history.log","Start-Date: 2026-11-15  10:02:11\nCommandline: apt install openssh-server\nInstall: openssh-server:amd64 (1:10.0p1-7)\nEnd-Date: 2026-11-15  10:02:19\n",0o644);
  f("/var/log/auth.log","",0o640,"root","adm");
  f("/var/log/dpkg.log","2026-11-15 10:02:14 install openssh-server:amd64 <ninguna> 1:10.0p1-7\n",0o644);
  f("/var/cache/apt/pkgcache.bin","",0o644,"root","root",{kb:38000});
  f("/var/lib/dpkg","",0o644,"root","root",{kb:18000});
  // binarios
  for(const p in REPO)REPO[p].bins.forEach(b=>{});
  ["ls","cat","cp","mv","rm","mkdir","rmdir","touch","echo","pwd","grep","sed","awk","sort","uniq","wc","cut","head","tail","find","chmod","chown","ps","kill","df","du","free","less","man","whoami","id","date","uname","hostname","tr","tee","sleep","which","file","ln","env","printf","uptime","clear","diff","stat","xargs","seq","yes","basename","dirname","true","false","test","groups","passwd","su"].forEach(b=>f("/usr/bin/"+b,"\x7fELF binario",0o755,"root","root",{kb:140,bin:true}));
  ["adduser","deluser","usermod","useradd","groupadd","visudo"].forEach(b=>f("/usr/sbin/"+b,"\x7fELF binario",0o755,"root","root",{kb:90,bin:true}));
  this.syncBins();
  // usuario
  const H="/home/estudiante";mk(H,0o750);this.chownR(H,"estudiante","estudiante");
  const fu=(p,txt,m=0o644)=>f(p,txt,m,"estudiante","estudiante");
  fu(H+"/.bashrc","# ~/.bashrc: lo lee bash al abrir cada terminal interactiva\n\n# Historial más largo\nHISTSIZE=1000\n\n# Atajos (alias)\nalias ll='ls -l'\nalias la='ls -A'\n\n# Agrega aquí tus propios alias\n");
  fu(H+"/.profile","# ~/.profile: se lee al iniciar sesión\nif [ -f \"$HOME/.bashrc\" ]; then\n    . \"$HOME/.bashrc\"\nfi\n");
  ["Documentos","Descargas","Imágenes"].forEach(n=>{mk(H+"/"+n,0o755);this.chownR(H+"/"+n,"estudiante","estudiante")});
  fu(H+"/notas.txt","Bienvenido a tu Debian de laboratorio.\nAquí puedes romper lo que quieras: el botón «Reiniciar» lo deja como nuevo.\nPrueba: ls, cd, pwd, cat, man ls\n");
}
syncBins(){
  // crea o borra /usr/bin/<prog> según los paquetes instalados
  for(const p in REPO){const inst=!!this.pkgs[p];REPO[p].bins.forEach(b=>{const dir=["sshd","adduser"].includes(b)?"/usr/sbin/":"/usr/bin/";const ruta=dir+b;const n=this.nodo(ruta);
    if(inst&&!n)this.escribirCrudo(ruta,"\x7fELF binario",0o755,"root","root",{kb:Math.max(40,Math.round(REPO[p].kb/3)),bin:true});
    if(!inst&&n){const pa=this.nodo(dir);delete pa.c[b]}})}
}
home(u=this.user){return this.users[u]?this.users[u].home:"/"}
abs(p){
  if(p==null||p==="")p=".";
  if(p==="~"||p.startsWith("~/"))p=this.home()+p.slice(1);
  else if(/^~[a-z_][\w-]*/.test(p)){const m=p.match(/^~([a-z_][\w-]*)(.*)$/);if(this.users[m[1]])p=this.users[m[1]].home+m[2]}
  if(!p.startsWith("/"))p=this.cwd+"/"+p;
  const out=[];for(const s of p.split("/")){if(!s||s===".")continue;if(s==="..")out.pop();else out.push(s)}
  return "/"+out.join("/");
}
nodo(p,crear=false){
  const partes=this.abs(p).split("/").filter(Boolean);let n=this.root;
  for(let i=0;i<partes.length;i++){
    if(n.t!=="d")return null;
    let h=n.c[partes[i]];
    if(!h){if(!crear)return null;h=n.c[partes[i]]=i===partes.length-1?{t:"f",m:0o644,u:"root",g:"root",d:"",mt:this.t}:{t:"d",m:0o755,u:"root",g:"root",c:{},mt:this.t}}
    if(h.t==="l"&&i<partes.length-1){h=this.nodo(h.dest);if(!h)return null}
    n=h;
  }
  return n;
}
/* recorre comprobando permisos de paso (x) */
acceder(p,u=this.user){
  const a=this.abs(p);const partes=a.split("/").filter(Boolean);let n=this.root;
  for(let i=0;i<partes.length;i++){
    if(n.t!=="d")return{err:"No es un directorio"};
    if(!this.puede(n,1,u))return{err:"Permiso denegado"};
    let h=n.c[partes[i]];if(!h)return{err:"No existe el archivo o el directorio",padre:i===partes.length-1?n:null,nombre:partes[i]};
    if(h.t==="l"){const r=this.acceder(h.dest,u);if(r.err)return r;h=r.n}
    n=h;
  }
  return{n,ruta:a};
}
padreDe(p,u=this.user){
  const a=this.abs(p);if(a==="/")return{err:"Operación no permitida"};
  const i=a.lastIndexOf("/");const dir=a.slice(0,i)||"/";const nombre=a.slice(i+1);
  const r=this.acceder(dir,u);if(r.err)return r;if(r.n.t!=="d")return{err:"No es un directorio"};
  return{p:r.n,nombre,ruta:a,dir};
}
enGrupo(g,u=this.user,bd){const us=this.users[u];if(!us)return false;const G=this.groups[g];if(!G)return false;if(G.gid===us.gid)return true;
  if(!bd&&this.snap&&this.snap[u])return this.snap[u].includes(g);return G.m.includes(u)}
gruposBD(u){return Object.keys(this.groups).filter(k=>this.groups[k].m.includes(u))}
tomarSesion(u){if(!this.snap)this.snap={};this.snap[u]=this.gruposBD(u)}
puede(n,bit,u=this.user){
  if(this.users[u]&&this.users[u].uid===0){if(bit===1&&n.t!=="d")return (n.m&0o111)!==0;return true}
  const sh=n.u===u?6:this.enGrupo(n.g,u)?3:0;return ((n.m>>sh)&bit)!==0;
}
mkdirp(p,m=0o755){const partes=this.abs(p).split("/").filter(Boolean);let n=this.root;for(const s of partes){if(!n.c[s])n.c[s]={t:"d",m,u:"root",g:"root",c:{},mt:this.t};n=n.c[s]}return n}
escribirCrudo(p,txt,m=0o644,u="root",g="root",extra={}){const a=this.abs(p);const i=a.lastIndexOf("/");const dir=this.mkdirp(a.slice(0,i)||"/");const nombre=a.slice(i+1);dir.c[nombre]=Object.assign({t:"f",m,u,g,d:txt,mt:this.t},extra);return dir.c[nombre]}
chownR(p,u,g){const n=this.nodo(p);if(!n)return;const r=x=>{x.u=u;if(g)x.g=g;if(x.t==="d")Object.values(x.c).forEach(r)};r(n)}
leerNodo(n){return n.gen?n.gen():(n.d||"")}
tam(n){if(n.t==="d")return 4096;if(n.kb)return n.kb*1024;return new TextEncoder().encode(this.leerNodo(n)).length}
tamTotal(n){if(n.t!=="d")return this.tam(n);let s=4096;for(const h of Object.values(n.c))s+=this.tamTotal(h);return s}
/* API de alto nivel usada por las misiones */
existe(p){return !!this.nodo(p)}
leer(p){const n=this.nodo(p);return n&&n.t==="f"?this.leerNodo(n):null}
esDir(p){const n=this.nodo(p);return !!n&&n.t==="d"}
/* escribir respetando permisos; devuelve error o null */
escribir(p,txt,modo="w",u=this.user){
  const a=this.abs(p);if(a==="/dev/null")return null;
  const r=this.acceder(a,u);
  if(r.n){if(r.n.t==="d")return "Es un directorio";if(!this.puede(r.n,2,u))return "Permiso denegado";r.n.d=modo==="a"?this.leerNodo(r.n)+txt:txt;delete r.n.gen;r.n.mt=this.t;delete r.n.kb;return null}
  const pd=this.padreDe(a,u);if(pd.err)return pd.err;if(!this.puede(pd.p,2,u))return "Permiso denegado";
  const g=pd.p.m&0o2000?pd.p.g:(this.users[u]?Object.keys(this.groups).find(k=>this.groups[k].gid===this.users[u].gid)||u:u);
  pd.p.c[pd.nombre]={t:"f",m:0o644,u,g,d:txt,mt:this.t};return null;
}
/* ----- procesos, servicios y registros ----- */
proc(user,cmd,svc,pid,cpu,mem){const p={pid:pid||this.nextPid++,user,cmd,svc,cpu:cpu!=null?cpu:+(Math.random()*0.4).toFixed(1),mem:mem!=null?mem:+(0.1+Math.random()*0.8).toFixed(1),start:this.t,ppid:1};this.procs.push(p);if(!pid)this.nextPid+=1+Math.floor(Math.random()*7);return p}
log(unit,msg,prio=6,dt,ident){const s=this.svcs&&this.svcs[unit];this.journal.push({t:dt===0?T0-60e3+this.journal.length*500:this.t,unit,msg,prio,ident:ident||unit,pid:s&&s.pid})}
instalarServicio(nombre,silencio){
  const def={ssh:{d:"OpenBSD Secure Shell server",exec:"/usr/sbin/sshd -D",ports:[[22,"tcp","sshd"]],user:"root"},
    cron:{d:"Regular background program processing daemon",exec:"/usr/sbin/cron -f",ports:[],user:"root"},
    NetworkManager:{d:"Network Manager",exec:"/usr/sbin/NetworkManager --no-daemon",ports:[],user:"root"},
    nginx:{d:"A high performance web server and a reverse proxy server",exec:"/usr/sbin/nginx -g 'daemon on; master_process on;'",ports:[[80,"tcp","nginx"]],user:"root",workers:2},
    fail2ban:{d:"Fail2Ban Service",exec:"/usr/bin/fail2ban-server -xf start",ports:[],user:"root"}}[nombre];
  if(!def)return;
  this.svcs[nombre]=Object.assign({active:false,enabled:true,vendor:true,restart:"on-failure"},def);
  this.arrancar(nombre,silencio);
}
arrancar(nombre,silencio){
  const s=this.svcs[nombre];if(!s)return false;if(s.active)return true;
  if(s.custom){
    const prog=(s.exec||"").split(/\s+/)[0];const n=prog&&this.nodo(prog);
    if(!prog||!prog.startsWith("/")){s.failed=true;s.active=false;this.log(nombre,`${nombre}.service: Ejecutable "${prog}" no es una ruta absoluta.`,3);return false}
    if(!n){s.failed=true;s.active=false;this.log(nombre,`${nombre}.service: Failed to locate executable ${prog}: No such file or directory`,3);this.log(nombre,`${nombre}.service: Failed with result 'exit-code'.`,4);return false}
    if(!this.puede(n,1,s.user||"root")){s.failed=true;s.active=false;this.log(nombre,`${nombre}.service: Failed to execute ${prog}: Permission denied`,3);this.log(nombre,`${nombre}.service: Failed with result 'exit-code'.`,4);return false}
  }
  let pend=null;const logLineas=r=>r.lineas.slice(0,6).forEach(l=>this.log(nombre,l,r.errLineas.includes(l)?3:6,undefined,(s.exec||"").split(/\s+/)[0].split("/").pop()));
  if(s.custom){const r=this.probarServicio(s);
    if(r.largo)pend=r;else{this.log("systemd",`Starting ${nombre}.service - ${s.d}...`,6,undefined,"systemd");logLineas(r)}
    if(!r.largo){if(s.restart==="always"||s.restart==="on-failure"&&r.st!==0){for(let k=1;k<=5;k++)this.log(nombre,`${nombre}.service: Scheduled restart job, restart counter is at ${k}.`,6,undefined,"systemd");
        this.log(nombre,`${nombre}.service: Start request repeated too quickly.`,3,undefined,"systemd");this.log(nombre,`${nombre}.service: Failed with result 'start-limit-hit'.`,4,undefined,"systemd");this.log(nombre,"(pista del laboratorio: el programa terminó enseguida; un servicio debe quedarse corriendo, por ejemplo con un ciclo while true; do ... ; sleep 60; done)",6,undefined,"systemd");s.failed=true;s.active=false;return false}
      if(r.st!==0){this.log(nombre,`${nombre}.service: Main process exited, code=exited, status=${r.st}/FAILURE`,4,undefined,"systemd");this.log(nombre,`${nombre}.service: Failed with result 'exit-code'.`,4,undefined,"systemd");s.failed=true;s.active=false;return false}
      this.log("systemd",`Started ${nombre}.service - ${s.d}.`,6,undefined,"systemd");this.log(nombre,`${nombre}.service: Deactivated successfully.`,6,undefined,"systemd");s.active=false;s.failed=false;s.termino=true;return true}}
  s.active=true;s.failed=false;s.since=this.t;s.termino=false;
  const p=this.proc(s.user||"root",s.exec,nombre);s.pid=p.pid;
  if(s.workers)for(let i=0;i<s.workers;i++)this.proc("www-data","nginx: worker process",nombre);
  if(!silencio){this.log("systemd",`Starting ${nombre}.service - ${s.d}...`,6,undefined,"systemd");this.log("systemd",`Started ${nombre}.service - ${s.d}.`,6,undefined,"systemd")}
  if(pend)logLineas(pend);
  if(nombre==="nginx"&&!silencio)this.log("nginx","nginx/1.26.3 listo para recibir conexiones en el puerto 80",6);
  return true;
}
probarServicio(s){
  const partes=(s.exec||"").split(/\s+/);const prevU=this.user,prevC=this.cwd,prevT=this.t,prevS=this.status;let out="",errL=[],largo=false,st=0;
  this.user=s.user||"root";this.cwd="/";this.maxVueltas=1;
  try{st=this.correr(partes,{tty:false,stdin:null,out:x=>out+=x,err:x=>{out+=x;errL.push(...lineas(x))}})}catch(e){if(e instanceof ErrSint&&/vueltas|pasos/.test(e.message))largo=true;else if(e&&e.salir!=null)st=e.salir}
  finally{this.user=prevU;this.cwd=prevC;this.t=prevT;this.status=prevS;this.maxVueltas=0}
  // si el script terminó por el límite de vueltas, era un ciclo que no acaba: se queda corriendo
  if(/demasiados pasos|tras \d+ vueltas/.test(out)){largo=true;out=out.replace(/.*(demasiados pasos|tras \d+ vueltas).*\n?/g,"")}
  const ls=[];lineas(out).forEach(l=>{if(ls.length<6&&!ls.includes(l))ls.push(l)});
  return{lineas:ls,errLineas:errL,largo,st}}
detener(nombre){const s=this.svcs[nombre];if(!s)return;if(s.active){this.log("systemd",`Stopping ${nombre}.service - ${s.d}...`,6,undefined,"systemd");this.log("systemd",`Stopped ${nombre}.service - ${s.d}.`,6,undefined,"systemd")}
  s.active=false;s.failed=false;this.procs=this.procs.filter(p=>p.svc!==nombre)}
puertos(){const out=[];for(const k in this.svcs){const s=this.svcs[k];if(s.active&&s.ports)s.ports.forEach(([port,proto,prog])=>out.push({port,proto,prog,svc:k,pid:s.pid}))}
  out.push({port:53,proto:"udp",prog:"systemd-resolve",svc:"",pid:410,local:true});
  return out}
/* ¿Llega desde otro equipo de la red a este puerto? */
externo(port){
  const esc=this.puertos().find(p=>p.port===port&&!p.local);
  if(this.ufw.active){
    const regla=this.ufw.rules.find(r=>r.port===port||(r.port===22&&port===22&&r.nombre==="ssh"));
    const permitido=regla?regla.accion==="allow":this.ufw.defIn==="allow";
    if(!permitido)return{ok:false,motivo:"el cortafuegos (ufw) bloquea el puerto "+port};
  }
  if(!esc)return{ok:false,motivo:"ningún programa escucha en el puerto "+port};
  return{ok:true,motivo:esc.prog+" responde en el puerto "+port};
}

/* ================== intérprete ================== */
prompt(){const h=this.home();let d=this.cwd;if(d===h)d="~";else if(d.startsWith(h+"/"))d="~"+d.slice(h.length);return{user:this.user,host:this.host,dir:d,sym:this.user==="root"?"#":"$",texto:`${this.user}@${this.host}:${d}${this.user==="root"?"#":"$"} `}}
cd(p){this.prevCwd=this.cwd;this.cwd=this.abs(p)}
/* Ejecuta una línea escrita por la persona. Devuelve [{s,err}] */
ejecutar(linea){
  this.salida=[];
  const sink={tty:true,out:s=>this.salida.push({s,err:false}),err:s=>this.salida.push({s,err:true})};
  if(this.pending){const p=this.pending;this.pending=null;p.fn(linea,sink);this.tick();return this.salida}
  let l=linea;
  if(/^\s*$/.test(l))return [];
  // !! y !N
  if(/!(!|\d+)/.test(l)&&!/'[^']*![^']*'/.test(l)){let ok=true;l=l.replace(/!(!|\d+)/g,(m,x)=>{const h=x==="!"?this.hist[this.hist.length-1]:this.hist[+x-1];if(h==null){ok=false;return m}return h});
    if(!ok){sink.err("bash: "+linea.match(/!(!|\d+)/)[0]+": no se encontró el evento\n");return this.salida}sink.out(l+"\n")}
  this.hist.push(l);this.cmdLog.push({linea:l,user:this.user,cwd:this.cwd,t:this.t});
  this.puedePreguntar=!/[;&|]/.test(l.replace(/'[^']*'|"[^"]*"/g,""));
  const sinCom=l.replace(/'[^']*'|"[^"]*"/g,"");
  try{this.status=/(^|[;&|]\s*)(for|while|until|if)\s|^\s*(function\s+)?[A-Za-z_][\w-]*\s*\(\)\s*\{/.test(sinCom)?this.script(l,this.pos,sink,"bash",true):this.lista(l,sink)}catch(e){if(e&&e.salir!=null){this.status=e.salir}else{sink.err("bash: error interno del simulador: "+(e&&e.message||e)+"\n");this.status=1}}
  if(this.salida.some(x=>x.err&&/Permiso denegado/.test(x.s))&&this.snap&&this.snap[this.user]){const nuevos=this.gruposBD(this.user).filter(g=>!this.snap[this.user].includes(g));
    const toca=l.split(/\s+/).some(w=>{if(!/[\/.~\w]/.test(w))return false;const n=this.nodo(w);const pd=this.nodo(this.abs(w).replace(/\/[^\/]*$/,"")||"/");return (n&&nuevos.includes(n.g))||(pd&&nuevos.includes(pd.g))});
    if(nuevos.length&&toca)sink.err(C("dim",`(pista: ya estás en el grupo ${nuevos.join(", ")}, pero tu sesión abrió antes de que te agregaran. Cierra sesión y vuelve a entrar; en el laboratorio: su - ${this.user}  o  newgrp ${nuevos[0]})`)+"\n")}
  const ult=this.cmdLog[this.cmdLog.length-1];ult.status=this.status;ult.salida=this.salida.map(x=>x.s).join("").replace(/\u0001\w+\u0002([^\u0003]*)\u0003/g,"$1");
  this.tick();return this.salida;
}
tick(){this.t+=4000+Math.floor(Math.random()*9000)}
preguntar(texto,secreto,fn,porDefecto,sink){
  if(this.puedePreguntar&&sink.tty&&this.depth===0&&!this.pending){sink.out(texto);this.pending={texto,secreto,fn};return true}
  sink.out(texto+(secreto?"":porDefecto)+"\n");fn(porDefecto,sink);return false;
}
/* divide en el nivel superior por separadores, respetando comillas y $( ) */
partir(s,seps){
  const out=[];let cur="",q=null,dep=0;
  for(let i=0;i<s.length;i++){
    const c=s[i];
    if(q){cur+=c;if(c==="\\"&&q==='"'&&i+1<s.length){cur+=s[++i];continue}if(c===q)q=null;continue}
    if(c==="\\"){cur+=c+(s[i+1]||"");i++;continue}
    if(c==="'"||c==='"'){q=c;cur+=c;continue}
    if(c==="$"&&s[i+1]==="("){dep++;cur+=c;continue}
    if(c==="("&&dep>0&&s[i-1]!=="$"){dep++;cur+=c;continue}
    if(c===")"&&dep>0){dep--;cur+=c;continue}
    if(dep===0){let hit=null;for(const sp of seps){if(s.startsWith(sp,i)){hit=sp;break}}
      if(hit==="&"&&(s[i-1]===">"||s[i+1]===">"||s[i-1]==="<"))hit=null;
      if(hit){out.push({txt:cur,sep:hit});cur="";i+=hit.length-1;continue}}
    cur+=c;
  }
  out.push({txt:cur,sep:null});return out;
}
lista(linea,sink){
  // quita comentario de línea completa
  const partes=this.partir(linea,["&&","||",";","&"]);
  let st=this.status;let saltar=false;
  for(let i=0;i<partes.length;i++){
    const p=partes[i];const t=p.txt.trim();const prev=i>0?partes[i-1].sep:null;
    if(prev==="&&"&&st!==0)saltar=true;else if(prev==="||"&&st===0)saltar=true;else if(prev)saltar=false;
    if(!t){continue}
    if(saltar){continue}
    if(p.sep==="&"){st=this.fondo(t,sink);continue}
    st=this.tuberia(t,sink);this.status=st;
  }
  return st;
}
fondo(t,sink){
  const w=t.split(/\s+/);let cmd=t;let cpu=0;
  if(w[0]==="sleep")cmd="sleep "+(w[1]||"1");
  else if(w[0]==="yes")cpu=99.5;
  const p=this.proc(this.user,cmd,null,null,cpu,0.1);p.fondo=true;const bp=this.procs.find(x=>x.cmd==="-bash");if(bp)p.ppid=bp.pid;
  sink.out(`[${this.procs.filter(x=>x.fondo).length}] ${p.pid}\n`);return 0;
}
tuberia(t,sink){
  if(/^\s*#/.test(t))return 0;
  const negar=/^!\s/.test(t);if(negar)t=t.replace(/^!\s+/,"");
  const partes=this.partir(t,["|"]).map(x=>x.txt);
  if(partes.some(p=>!p.trim())){sink.err("bash: error sintáctico cerca del elemento inesperado `|'\n");return 2}
  let entrada=null,st=0;
  for(let i=0;i<partes.length;i++){
    const ultimo=i===partes.length-1;let buf="";
    const s2=ultimo?sink:{tty:false,out:s=>{buf+=s},err:sink.err};
    st=this.simple(partes[i].trim(),entrada,s2);
    entrada=buf;
  }
  return negar?(st===0?1:0):st;
}
/* ----- análisis léxico con expansiones ----- */
expandir(s,sink){
  const palabras=[],redir=[],asig=[];let cur="",tiene=false,glob=false,pendR=null,i=0;
  const empujar=()=>{if(tiene){const w={s:cur,glob};if(pendR){redir.push({op:pendR,dst:cur});pendR=null}else palabras.push(w)}cur="";tiene=false;glob=false};
  const dividir=txt=>{const pz=txt.split(/[ \t\n]+/);pz.forEach((p,k)=>{if(k>0)empujar();if(p){cur+=p;tiene=true}})};
  while(i<s.length){
    const c=s[i];
    if(c===" "||c==="\t"||c==="\n"){empujar();i++;continue}
    if(c==="#"&&!tiene){break}
    if(!tiene||c===">"||c==="<"){
      const m=s.slice(i).match(/^(2>&1|&>>|&>|2>>|2>|>>|>&2|>|<)/);
      if(m&&!(c==="2"&&tiene)){empujar();if(m[1]==="2>&1"||m[1]===">&2"){redir.push({op:m[1]})}else pendR=m[1];i+=m[1].length;continue}
    }
    if(c==="'"){const j=s.indexOf("'",i+1);if(j<0){throw new ErrSint("se encontró EOF inesperado mientras se buscaba un `'' coincidente")}cur+=s.slice(i+1,j);tiene=true;i=j+1;continue}
    if(c==='"'){i++;tiene=true;while(i<s.length&&s[i]!=='"'){if(s[i]==="\\"&&i+1<s.length&&'"$\\`'.includes(s[i+1])){cur+=s[i+1];i+=2;continue}
        if(s[i]==="$"){const r=this.dolar(s,i,sink);cur+=r.v;i=r.fin;continue}cur+=s[i++]}
      if(i>=s.length)throw new ErrSint("se encontró EOF inesperado mientras se buscaba un `\"' coincidente");i++;continue}
    if(c==="\\"){if(i+1<s.length){cur+=s[i+1];tiene=true}i+=2;continue}
    if(c==="$"){const r=this.dolar(s,i,sink);if(r.lit){cur+=r.v;tiene=true}else dividir(r.v);if(r.v===""&&!r.lit){}i=r.fin;continue}
    if(c==="~"&&!tiene&&(i+1>=s.length||/[\/\s]/.test(s[i+1]))){cur+=this.home();tiene=true;i++;continue}
    if(c==="*"||c==="?"){glob=true}
    if(c==="="&&!tiene){}
    cur+=c;tiene=true;i++;
  }
  empujar();
  if(pendR)throw new ErrSint("error sintáctico cerca del elemento inesperado `newline'");
  // asignaciones al inicio
  while(palabras.length&&/^[A-Za-z_][A-Za-z0-9_]*=/.test(palabras[0].s)&&!palabras[0].glob){const w=palabras.shift().s;const k=w.indexOf("=");asig.push([w.slice(0,k),this.tildeAsig(w.slice(k+1))])}
  // comodines
  const fin=[];for(const w of palabras){if(w.glob){const m=this.comodin(w.s);if(m.length)fin.push(...m);else fin.push(w.s)}else fin.push(w.s)}
  return{args:fin,redir,asig};
}
comodin(p){
  const a=p.startsWith("/")?p:null;const i=p.lastIndexOf("/");const dir=i>=0?p.slice(0,i)||"/":".";const pat=i>=0?p.slice(i+1):p;
  if(/[*?]/.test(dir))return [];
  const n=this.nodo(dir);if(!n||n.t!=="d")return [];
  const re=globRe(pat);
  return Object.keys(n.c).filter(k=>(pat.startsWith(".")||!k.startsWith("."))&&re.test(k)).sort((x,y)=>x.localeCompare(y,"es")).map(k=>i>=0?(dir==="/"?"/":dir+"/")+k:k);
}
dolar(s,i,sink){
  const r=s.slice(i);
  if(r.startsWith("$((")){let dep=0,j=i+1;for(;j<s.length;j++){if(s[j]==="(")dep++;else if(s[j]===")"){dep--;if(dep===0)break}}
    const ex=s.slice(i+3,j-1);return{v:String(this.aritmetica(ex)),fin:j+1}}
  if(r.startsWith("$(")){let dep=0,j=i+1,q=null;for(;j<s.length;j++){const c=s[j];if(q){if(c===q)q=null;continue}if(c==="'"||c==='"'){q=c;continue}if(c==="(")dep++;else if(c===")"){dep--;if(dep===0)break}}
    const sub=s.slice(i+2,j);return{v:this.capturar(sub,sink).replace(/\n+$/,""),fin:j+1}}
  if(r.startsWith("${")){const j=s.indexOf("}",i);const nom=s.slice(i+2,j);
    if(nom.startsWith("#"))return{v:String((this.var(nom.slice(1))||"").length),fin:j+1};
    const m=nom.match(/^(\w+):-(.*)$/);if(m)return{v:this.var(m[1])||m[2],fin:j+1};
    return{v:this.var(nom),fin:j+1}}
  const m=r.match(/^\$([A-Za-z_][A-Za-z0-9_]*|[0-9?#@*$!])/);
  if(m)return{v:this.var(m[1]),fin:i+m[0].length};
  return{v:"$",fin:i+1,lit:true};
}
var(n){
  if(n==="?")return String(this.status);if(n==="#")return String(this.pos.length);if(n==="@"||n==="*")return this.pos.join(" ");
  if(n==="$")return String(this.procs.find(p=>p.cmd==="-bash")?.pid||1234);if(n==="0")return this.arg0||"bash";
  if(/^[1-9]$/.test(n))return this.pos[+n-1]||"";
  if(n==="HOME")return this.home();if(n==="USER"||n==="LOGNAME")return this.user;if(n==="PWD")return this.cwd;if(n==="OLDPWD")return this.prevCwd||"";
  if(n==="HOSTNAME")return this.host;if(n==="RANDOM")return String(Math.floor(Math.random()*32768));if(n==="UID")return String(this.users[this.user].uid);
  return this.vars[n]!=null?this.vars[n]:"";
}
aritmetica(ex){
  let s=ex.replace(/\$?([A-Za-z_][A-Za-z0-9_]*)/g,(m,v)=>{const x=parseInt(this.var(v),10);return isNaN(x)?"0":String(x)});
  s=s.replace(/\$([0-9#?])/g,(m,v)=>String(parseInt(this.var(v),10)||0));
  if(!/^[\d\s+\-*/%()<>=!&|]*$/.test(s))throw new ErrSint("expresión aritmética no válida: "+ex);
  const t=s.match(/\d+|==|!=|<=|>=|&&|\|\||[+\-*/%()<>!]/g)||[];let k=0;
  const prim=()=>{const x=t[k++];if(x==="("){const v=o();k++;return v}if(x==="-")return -prim();if(x==="!")return prim()?0:1;return parseInt(x,10)||0};
  const mul=()=>{let v=prim();while(["*","/","%"].includes(t[k])){const op=t[k++];const b=prim();if(op!=="*"&&b===0)throw new ErrSint("división por cero");v=op==="*"?v*b:op==="/"?Math.trunc(v/b):v%b}return v};
  const sum=()=>{let v=mul();while(t[k]==="+"||t[k]==="-"){const op=t[k++];const b=mul();v=op==="+"?v+b:v-b}return v};
  const cmp=()=>{let v=sum();while(["<",">","<=",">=","==","!="].includes(t[k])){const op=t[k++];const b=sum();v=+({"<":v<b,">":v>b,"<=":v<=b,">=":v>=b,"==":v===b,"!=":v!==b}[op])}return v};
  const o=()=>{let v=cmp();while(t[k]==="&&"||t[k]==="||"){const op=t[k++];const b=cmp();v=op==="&&"?+(v&&b):+(v||b)}return v};
  return o();
}
capturar(linea,sink){let buf="";this.depth++;try{this.lista(linea,{tty:false,out:s=>{buf+=s},err:sink?sink.err:()=>{}})}finally{this.depth--}return buf}
simple(t,entrada,sink){
  let ex;try{ex=this.expandir(t,sink)}catch(e){if(e instanceof ErrSint){sink.err("bash: "+e.message+"\n");return 2}throw e}
  let {args,redir,asig}=ex;
  if(!args.length){asig.forEach(([k,v])=>{this.vars[k]=v});return 0}
  // alias
  if(this.aliases[args[0]]&&!this._enAlias){const r=this.expandir(this.aliases[args[0]]).args;args=r.concat(args.slice(1))}
  // redirecciones
  let out=sink.out,err=sink.err,tty=sink.tty,buf=null,destino=null,anexar=false,bufErr=null,destErr=null,anexErr=false;
  for(const r of redir){
    if(r.op==="<"){const n=this.acceder(r.dst);if(n.err){sink.err(`bash: ${r.dst}: ${n.err}\n`);return 1}entrada=this.leerNodo(n.n);continue}
    if(r.op==="2>&1"){err=s=>out(s);continue}
    if(r.op===">&2"){out=s=>err(s);continue}
    if(r.op===">"||r.op===">>"||r.op==="&>"||r.op==="&>>"){
      const e=this.probarEscritura(r.dst);if(e){sink.err(`bash: ${r.dst}: ${e}\n`);return 1}
      buf="";destino=r.dst;anexar=r.op.endsWith(">>");out=s=>{buf+=s};tty=false;
      if(r.op.startsWith("&"))err=s=>{buf+=s};
      if(!anexar)this.escribir(destino,"");continue}
    if(r.op==="2>"||r.op==="2>>"){if(r.dst==="/dev/null"){err=()=>{};continue}const e=this.probarEscritura(r.dst);if(e){sink.err(`bash: ${r.dst}: ${e}\n`);return 1}
      bufErr="";destErr=r.dst;anexErr=r.op==="2>>";err=s=>{bufErr+=s};if(!anexErr)this.escribir(destErr,"");continue}
  }
  const io={tty,out,err,stdin:entrada};
  const prevVars={};asig.forEach(([k,v])=>{prevVars[k]=this.vars[k];this.vars[k]=v});
  let st;
  this.asigActual=asig.map(x=>x[0]);
  try{st=this.correr(args,io)}
  finally{this.asigActual=[];asig.forEach(([k])=>{if(prevVars[k]===undefined)delete this.vars[k];else this.vars[k]=prevVars[k]})}
  if(destino!=null){const e=this.escribir(destino,buf,"a");if(e)sink.err(`bash: ${destino}: ${e}\n`)}
  if(destErr!=null)this.escribir(destErr,bufErr,"a");
  return st==null?0:st;
}
probarEscritura(p){
  if(this.abs(p)==="/dev/null")return null;
  const r=this.acceder(p);if(r.n){if(r.n.t==="d")return "Es un directorio";return this.puede(r.n,2)?null:"Permiso denegado"}
  const pd=this.padreDe(p);if(pd.err)return pd.err;return this.puede(pd.p,2)?null:"Permiso denegado";
}
/* ejecuta una orden ya separada */
correr(args,io){
  const [c,...a]=args;
  if(this.funcs[c])return this.llamarFuncion(c,a,io);
  if(c.includes("/")){return this.ejecutarRuta(c,a,io)}
  const f=ORDENES[c];
  const paq=Object.keys(REPO).find(p=>REPO[p].bins.includes(c));
  if(paq&&!this.pkgs[paq]){io.err(`bash: ${c}: orden no encontrada\n`);io.err(C("dim",`(pista del laboratorio: se instala con «sudo apt install ${paq}»)`)+"\n");return 127}
  if(!f){
    // ¿script en el PATH?
    for(const d of (this.vars.PATH||"").split(":")){const n=this.nodo(d+"/"+c);if(n&&n.t==="f"&&!n.bin)return this.ejecutarRuta(d+"/"+c,a,io)}
    const parecido={sl:"ls",cd_:"cd",claer:"clear",cler:"clear",exti:"exit",sudp:"sudo",grpe:"grep",suod:"sudo",pdw:"pwd",mkidr:"mkdir"}[c];
    io.err(`bash: ${c}: orden no encontrada\n`);if(parecido)io.err(C("dim",`(¿quisiste decir «${parecido}»?)`)+"\n");return 127}
  return f.call(this,a,io,c);
}
ejecutarRuta(ruta,a,io){
  const r=this.acceder(ruta);
  if(r.err){io.err(`bash: ${ruta}: ${r.err}\n`);return 127}
  if(r.n.t==="d"){io.err(`bash: ${ruta}: Es un directorio\n`);return 126}
  if(!this.puede(r.n,1)){io.err(`bash: ${ruta}: Permiso denegado\n`);if(!(r.n.m&0o111))io.err(C("dim","(pista: le falta permiso de ejecución; prueba chmod +x "+ruta+")")+"\n");return 126}
  if(r.n.bin){const nom=ruta.split("/").pop();if(ORDENES[nom])return ORDENES[nom].call(this,a,io,nom);return 0}
  const txt=this.leerNodo(r.n);
  if(/^#!.*python/.test(txt))return this.python(txt,a,io,ruta);
  return this.script(txt,a,io,ruta);
}
python(txt,a,io,ruta){
  // ejecuta prints sencillos de un script de Python
  let st=0;for(const l of txt.split("\n")){const m=l.match(/^\s*print\((["'])(.*)\1\)\s*$/);if(m)io.out(m[2]+"\n");
    const f=l.match(/^\s*print\(f(["'])(.*)\1\)\s*$/);if(f)io.out(f[2].replace(/\{[^}]*\}/g,"…")+"\n")}
  return st;
}
/* ----- scripts de bash: if, for, while, funciones ----- */
tildeAsig(v){const h=this.home();return v.replace(/(^|:)~(?=\/|:|$)/g,(m,a)=>a+h)}
script(txt,args,io,nombre,mismoEntorno){
  if(this.depth>12){io.err("bash: demasiados niveles de recursión\n");return 1}
  let sent;try{sent=this.sentencias(txt)}catch(e){io.err(`${nombre}: ${e.message}\n`);return 2}
  let arbol;try{arbol=this.armar(sent,0,[]).nodos}catch(e){io.err(`${nombre}: línea ${e.linea||"?"}: ${e.message}\n`);return 2}
  const guarda={pos:this.pos,arg0:this.arg0,vars:mismoEntorno?null:Object.assign({},this.vars),cwd:mismoEntorno?null:this.cwd,funcs:mismoEntorno?null:Object.assign({},this.funcs),status:this.status};
  if(!mismoEntorno){this.pos=args;this.arg0=nombre;guarda.exp=new Set(this.exported);const tmp=this.asigActual||[];this.vars=Object.fromEntries(Object.entries(this.vars).filter(([k])=>this.exported.has(k)||tmp.includes(k)))}
  this.depth++;this.pasos=0;let st=0;
  try{st=this.bloque(arbol,io)}catch(e){if(e&&e.salir!=null)st=e.salir;else if(e instanceof ErrSint){io.err(`${nombre}: ${e.message}\n`);st=2}else throw e}
  finally{this.depth--;if(!mismoEntorno){this.pos=guarda.pos;this.arg0=guarda.arg0;
      // las variables que se exportaron se mantienen solo dentro del script
      this.vars=guarda.vars;if(guarda.exp)this.exported=guarda.exp;this.cwd=guarda.cwd;this.funcs=guarda.funcs}}
  return st;
}
sentencias(txt){
  // une líneas terminadas en \ y separa por saltos de línea y ; (no dentro de comillas)
  const res=[];const lineas=txt.replace(/\\\n/g," ").split("\n");
  lineas.forEach((l,n)=>{if(/^\s*#/.test(l)||!l.trim())return;
    const pz=this.partir(l,[";"]);
    // "{" y "}" en la misma línea que la función
    for(const p of pz){let t=p.txt.trim();if(!t)continue;
      t=t.replace(/\s+#[^'"]*$/,"");
      const fm=t.match(/^(?:function\s+)?([A-Za-z_][\w-]*)\s*\(\)\s*\{?\s*(.*)$/);
      if(fm&&!/^(if|for|while)\b/.test(t)){res.push({t:"funcion "+fm[1],n:n+1});if(fm[2]&&fm[2]!=="}"){const resto=fm[2].replace(/\}\s*$/,"").trim();if(resto)res.push({t:resto,n:n+1});if(/\}\s*$/.test(fm[2]))res.push({t:"}",n:n+1})}continue}
      if(t==="{")continue;
      const kw=t.match(/^(then|do|else)\s+(.+)$/);
      if(kw){res.push({t:kw[1],n:n+1});res.push({t:kw[2],n:n+1});continue}
      const fin=t.match(/^(.+?)\s+(fi|done|\})$/);
      if(fin&&!/^(echo|printf)\b/.test(t)){res.push({t:fin[1],n:n+1});res.push({t:fin[2],n:n+1});continue}
      res.push({t,n:n+1})}
  });
  return res;
}
armar(s,i,cierres){
  const nodos=[];
  while(i<s.length){
    const {t,n}=s[i];const w=t.split(/\s+/)[0];
    if(cierres.includes(w)||cierres.includes(t))return{nodos,i,fin:w};
    if(w==="if"){const ramas=[];let cond=t.slice(2).trim();i++;
      if(s[i]&&s[i].t==="then")i++;else throw Object.assign(new ErrSint("falta «then» después del if"),{linea:n});
      while(true){const r=this.armar(s,i,["elif","else","fi"]);ramas.push({cond,cuerpo:r.nodos});i=r.i;
        if(r.fin==="elif"){cond=s[i].t.slice(4).trim();i++;if(s[i]&&s[i].t==="then")i++;else throw Object.assign(new ErrSint("falta «then» después del elif"),{linea:s[i-1].n});continue}
        if(r.fin==="else"){i++;const r2=this.armar(s,i,["fi"]);ramas.push({cond:null,cuerpo:r2.nodos});i=r2.i;if(r2.fin!=="fi")throw Object.assign(new ErrSint("falta «fi»"),{linea:n});i++;break}
        if(r.fin==="fi"){i++;break}
        throw Object.assign(new ErrSint("falta «fi» para cerrar el if"),{linea:n})}
      nodos.push({tipo:"if",ramas});continue}
    if(w==="for"){const m=t.match(/^for\s+(\w+)(?:\s+in\s+(.*))?$/);if(!m)throw Object.assign(new ErrSint("for mal escrito: for VAR in LISTA"),{linea:n});
      i++;if(!s[i]||s[i].t!=="do")throw Object.assign(new ErrSint("falta «do» después del for"),{linea:n});i++;
      const r=this.armar(s,i,["done"]);if(r.fin!=="done")throw Object.assign(new ErrSint("falta «done» para cerrar el for"),{linea:n});i=r.i+1;
      nodos.push({tipo:"for",v:m[1],lista:m[2]==null?"\"$@\"":m[2],cuerpo:r.nodos});continue}
    if(w==="while"||w==="until"){const cond=t.slice(w.length).trim();i++;if(!s[i]||s[i].t!=="do")throw Object.assign(new ErrSint("falta «do» después del "+w),{linea:n});i++;
      const r=this.armar(s,i,["done"]);if(r.fin!=="done")throw Object.assign(new ErrSint("falta «done»"),{linea:n});i=r.i+1;nodos.push({tipo:w,cond,cuerpo:r.nodos});continue}
    if(w==="funcion"){const nom=t.split(/\s+/)[1];i++;const r=this.armar(s,i,["}"]);if(r.fin!=="}")throw Object.assign(new ErrSint("falta «}» para cerrar la función "+nom),{linea:n});i=r.i+1;nodos.push({tipo:"def",nom,cuerpo:r.nodos});continue}
    if(["then","do","fi","done","else","elif","}"].includes(w))throw Object.assign(new ErrSint(`error sintáctico cerca del elemento inesperado «${w}»`),{linea:n});
    nodos.push({tipo:"cmd",t,n});i++;
  }
  return{nodos,i,fin:null};
}
bloque(nodos,io){
  let st=0;
  for(const nd of nodos){
    if(++this.pasos>4000)throw new ErrSint("el script se detuvo: demasiados pasos (¿un ciclo infinito?)");
    if(nd.tipo==="cmd"){st=this.lista(nd.t,io);this.status=st;continue}
    if(nd.tipo==="def"){this.funcs[nd.nom]=nd.cuerpo;st=0;continue}
    if(nd.tipo==="if"){st=0;for(const r of nd.ramas){if(r.cond===null||this.lista(r.cond,io)===0){st=this.bloque(r.cuerpo,io);break}}continue}
    if(nd.tipo==="for"){const items=this.expandir(nd.lista,io).args;for(const x of items){this.vars[nd.v]=x;st=this.bloque(nd.cuerpo,io);if(this._romper){this._romper=false;break}}continue}
    if(nd.tipo==="while"||nd.tipo==="until"){let k=0;while(true){const c=this.lista(nd.cond,io);if(nd.tipo==="while"?c!==0:c===0)break;st=this.bloque(nd.cuerpo,io);if(this._romper){this._romper=false;break}if(++k>=(this.maxVueltas||501))throw new ErrSint(`el ciclo se detuvo tras ${this.maxVueltas||500} vueltas (¿la condición nunca cambia?)`)}continue}
  }
  return st;
}
llamarFuncion(n,a,io){const gp=this.pos;this.pos=a;let st=0;try{st=this.bloque(this.funcs[n],io)}catch(e){if(e&&e.retorno!=null)st=e.retorno;else throw e}finally{this.pos=gp}return st}

/* ----- utilidades para órdenes ----- */
opts(a,conValor=""){ // separa opciones cortas agrupadas: -la -> l,a
  const f=new Set(),v={},resto=[];let fin=false;
  for(let i=0;i<a.length;i++){const x=a[i];
    if(fin||!x.startsWith("-")||x==="-"){resto.push(x);continue}
    if(x==="--"){fin=true;continue}
    if(x.startsWith("--")){const [k,val]=x.slice(2).split("=");f.add("--"+k);if(val!=null)v["--"+k]=val;continue}
    if(/^-\d+$/.test(x)){v.num=x.slice(1);continue}
    for(let j=1;j<x.length;j++){const ch=x[j];if(conValor.includes(ch)){v[ch]=x.slice(j+1)||a[++i];break}f.add(ch)}
  }
  return{f,v,resto};
}
textoDe(args,io,cmd){ // concatena archivos o usa stdin
  if(!args.length){if(io.stdin==null){return{txt:"",sin:true}}return{txt:io.stdin}}
  let txt="",st=0;
  for(const p of args){if(p==="-"){txt+=io.stdin||"";continue}const r=this.acceder(p);
    if(r.err){io.err(`${cmd}: ${p}: ${r.err}\n`);st=1;continue}
    if(r.n.t==="d"){io.err(`${cmd}: ${p}: Es un directorio\n`);st=1;continue}
    if(!this.puede(r.n,4)){io.err(`${cmd}: ${p}: Permiso denegado\n`);st=1;continue}
    txt+=this.leerNodo(r.n)}
  return{txt,st};
}
necesitaRoot(io,cmd,msg){if(this.users[this.user].uid!==0){io.err(msg||`${cmd}: Permiso denegado (¿olvidaste sudo?)\n`);return true}return false}
}
class ErrSint extends Error{}
function btoaSeguro(s){try{return btoa(unescape(encodeURIComponent(s))).replace(/[^A-Za-z0-9]/g,"")}catch(e){return "x".repeat(22)}}
function lineas(t){if(!t)return[];const l=t.split("\n");if(l[l.length-1]==="")l.pop();return l}

/* ======================= órdenes ======================= */
const ORDENES={};
const O=(nombres,fn)=>nombres.split(" ").forEach(n=>ORDENES[n]=fn);

O("pwd",function(a,io){io.out(this.cwd+"\n");return 0});
O("cd",function(a,io){
  let d=a[0];if(d==null||d==="~")d=this.home();
  if(d==="-"){if(!this.prevCwd){io.err("bash: cd: OLDPWD no está establecido\n");return 1}d=this.prevCwd;io.out(d+"\n")}
  if(a.length>1){io.err("bash: cd: demasiados argumentos\n");return 1}
  const r=this.acceder(d);
  if(r.err){io.err(`bash: cd: ${a[0]}: ${r.err}\n`);return 1}
  if(r.n.t!=="d"){io.err(`bash: cd: ${a[0]}: No es un directorio\n`);return 1}
  if(!this.puede(r.n,1)){io.err(`bash: cd: ${a[0]}: Permiso denegado\n`);return 1}
  this.cd(r.ruta);return 0});
O("ls dir",function(a,io){
  const {f,resto}=this.opts(a);const largo=f.has("l")||f.has("g")||f.has("n");const todos=f.has("a");const casi=f.has("A");const h=f.has("h");const rec=f.has("R");const dirSolo=f.has("d");
  const porTam=f.has("S"),porT=f.has("t"),inv=f.has("r"),uno=f.has("1");
  const rutas=resto.length?resto:["."];let st=0;const bloques=[];
  const color=(n,k)=>{if(!io.tty)return k;if(n.t==="d")return n.m&0o1000?C("tmp",k):C("dir",k);if(n.t==="l")return C("lnk",k);if(n.m&0o111)return C("exe",k);if(/\.(zip|gz|tar|deb)$/.test(k))return C("zip",k);return k};
  const fila=(n,k)=>{const s=this.tam(n);const tam=h?humano(s):String(s);const nl=n.t==="d"?2+Object.values(n.c).filter(x=>x.t==="d").length:1;
    return {m:modoTexto(n),nl:String(nl),u:n.u,g:n.g,tam,fecha:fechaLs(n.mt||this.t),nom:color(n,k)+(n.t==="l"?" -> "+n.dest:"")}};
  const listarDir=(ruta,n,titulo)=>{
    if(!this.puede(n,4)){io.err(`ls: no se puede abrir el directorio '${ruta}': Permiso denegado\n`);st=2;return}
    let ks=Object.keys(n.c).filter(k=>todos||casi||!k.startsWith("."));
    ks.sort((x,y)=>x.replace(/^\./,"").localeCompare(y.replace(/^\./,""),"es",{sensitivity:"base"}));
    if(porTam)ks.sort((x,y)=>this.tam(n.c[y])-this.tam(n.c[x]));
    if(porT)ks.sort((x,y)=>(n.c[y].mt||0)-(n.c[x].mt||0));
    if(inv)ks.reverse();
    const items=ks.map(k=>[n.c[k],k]);if(todos)items.unshift([n,"."],[this.nodo(ruta+"/..")||n,".."]);
    let txt="";if(titulo)txt+=ruta+":\n";
    if(largo){const tot=items.reduce((s,[x])=>s+Math.ceil(this.tam(x)/1024/4)*4,0);txt+=`total ${h?humano(tot*1024):tot}\n`;txt+=tabla(items.map(([x,k])=>fila(x,k)))}
    else if(items.length)txt+=(io.tty&&!uno?items.map(([x,k])=>color(x,k)).join("  "):items.map(([x,k])=>color(x,k)).join("\n"))+"\n";
    bloques.push(txt);
    if(rec)ks.forEach(k=>{if(n.c[k].t==="d")listarDir((ruta==="/"?"":ruta)+"/"+k,n.c[k],true)});
  };
  const tabla=fs=>{const w=k=>Math.max(...fs.map(x=>x[k].length));const W={nl:w("nl"),u:w("u"),g:w("g"),tam:w("tam")};
    return fs.map(x=>`${x.m} ${lpad(x.nl,W.nl)} ${rpad(x.u,W.u)} ${rpad(x.g,W.g)} ${lpad(x.tam,W.tam)} ${x.fecha} ${x.nom}`).join("\n")+"\n"};
  const archivos=[];
  for(const p of rutas){const r=this.acceder(p);if(r.err){io.err(`ls: no se puede acceder a '${p}': ${r.err}\n`);st=2;continue}
    if(r.n.t!=="d"||dirSolo)archivos.push([r.n,p]);}
  if(archivos.length)bloques.push(largo?tabla(archivos.map(([x,k])=>fila(x,k))):archivos.map(([x,k])=>color(x,k)).join(io.tty?"  ":"\n")+"\n");
  const dirs=rutas.filter(p=>{const r=this.acceder(p);return !r.err&&r.n.t==="d"&&!dirSolo});
  dirs.forEach(p=>listarDir(p,this.acceder(p).n,rutas.length>1||rec));
  io.out(bloques.join("\n"));return st});
O("tree",function(a,io){
  const {f,resto}=this.opts(a,"L");const raiz=resto[0]||".";const r=this.acceder(raiz);if(r.err){io.out(raiz+"  [error opening dir]\n\n0 directories, 0 files\n");return 2}
  let nd=0,na=0;let txt=(io.tty&&r.n.t==="d"?C("dir",raiz):raiz)+"\n";const max=f.has("L")?99:+(this.opts(a,"L").v.L||99);
  const rec=(n,pre,niv)=>{if(niv>max)return;if(!this.puede(n,4)){return}const ks=Object.keys(n.c).filter(k=>f.has("a")||!k.startsWith(".")).sort((x,y)=>x.localeCompare(y,"es"));
    ks.forEach((k,i)=>{const h=n.c[k];const ult=i===ks.length-1;const nom=io.tty&&h.t==="d"?C("dir",k):io.tty&&h.m&0o111&&h.t!=="d"?C("exe",k):k;txt+=pre+(ult?"└── ":"├── ")+nom+"\n";
      if(h.t==="d"){nd++;if(!f.has("d")||true)rec(h,pre+(ult?"    ":"│   "),niv+1)}else na++})};
  rec(r.n,"",1);txt+=`\n${nd} directories, ${na} files\n`;io.out(txt);return 0});
O("mkdir",function(a,io){
  const {f,resto}=this.opts(a,"m");if(!resto.length){io.err("mkdir: falta un operando\n");return 1}let st=0;
  for(const p of resto){
    if(f.has("p")){const partes=this.abs(p).split("/").filter(Boolean);let ruta="";for(const s of partes){ruta+="/"+s;const r=this.acceder(ruta);if(r.n){if(r.n.t!=="d"){io.err(`mkdir: no se puede crear el directorio «${p}»: El archivo ya existe\n`);st=1;break}continue}
        const pd=this.padreDe(ruta);if(pd.err||!this.puede(pd.p,2)){io.err(`mkdir: no se puede crear el directorio «${p}»: Permiso denegado\n`);st=1;break}
        pd.p.c[pd.nombre]={t:"d",m:0o755|(pd.p.m&0o2000),u:this.user,g:pd.p.m&0o2000?pd.p.g:this.grupoDe(),c:{},mt:this.t};if(f.has("v"))io.out(`mkdir: se ha creado el directorio '${ruta}'\n`)}continue}
    const r=this.acceder(p);if(r.n){io.err(`mkdir: no se puede crear el directorio «${p}»: El archivo ya existe\n`);st=1;continue}
    const pd=this.padreDe(p);if(pd.err){io.err(`mkdir: no se puede crear el directorio «${p}»: ${pd.err}\n`);if(pd.err.startsWith("No existe"))io.err(C("dim","(pista: para crear también las carpetas intermedias usa mkdir -p)")+"\n");st=1;continue}
    if(!this.puede(pd.p,2)){io.err(`mkdir: no se puede crear el directorio «${p}»: Permiso denegado\n`);st=1;continue}
    pd.p.c[pd.nombre]={t:"d",m:0o755|(pd.p.m&0o2000),u:this.user,g:pd.p.m&0o2000?pd.p.g:this.grupoDe(),c:{},mt:this.t};
  }
  return st});
Shell.prototype.grupoDe=function(u=this.user){const g=this.users[u].gid;return Object.keys(this.groups).find(k=>this.groups[k].gid===g)||u};
O("rmdir",function(a,io){let st=0;for(const p of a){const r=this.acceder(p);if(r.err){io.err(`rmdir: fallo al borrar '${p}': ${r.err}\n`);st=1;continue}
  if(r.n.t!=="d"){io.err(`rmdir: fallo al borrar '${p}': No es un directorio\n`);st=1;continue}
  if(Object.keys(r.n.c).length){io.err(`rmdir: fallo al borrar '${p}': El directorio no está vacío\n`);io.err(C("dim","(pista: rm -r borra una carpeta con todo lo que tiene)")+"\n");st=1;continue}
  const pd=this.padreDe(p);if(!this.puede(pd.p,2)){io.err(`rmdir: fallo al borrar '${p}': Permiso denegado\n`);st=1;continue}delete pd.p.c[pd.nombre]}return st});
O("touch",function(a,io){const {resto}=this.opts(a);if(!resto.length){io.err("touch: falta un operando de archivo\n");return 1}let st=0;
  for(const p of resto){const r=this.acceder(p);if(r.n){r.n.mt=this.t;continue}const e=this.escribir(p,"");if(e){io.err(`touch: no se puede efectuar \`touch' sobre '${p}': ${e}\n`);st=1}}return st});
O("cat",function(a,io){const {f,resto}=this.opts(a);const r=this.textoDe(resto,io,"cat");if(r.sin){io.err(C("dim","(cat sin archivo espera que escribas y termina con Ctrl+D; en el laboratorio es más fácil usar nano archivo o echo \"texto\" > archivo)")+"\n");return 0}let t=r.txt;
  if(f.has("n")){t=lineas(t).map((l,i)=>lpad(i+1,6)+"\t"+l).join("\n")+(t?"\n":"")}io.out(t);return r.st||0});
O("less more most",function(a,io,c){const r=this.textoDe(a.filter(x=>!x.startsWith("-")),io,c);if(r.sin){io.err("Missing filename (\"less --help\" for help)\n");return 1}io.out(r.txt);if(io.tty&&r.txt)io.out(C("dim","(en tu Debian real "+c+" muestra esto por páginas: flechas para moverte, / para buscar y q para salir)")+"\n");return r.st||0});
O("head tail",function(a,io,c){
  const {f,v,resto}=this.opts(a,"nc");let n=v.n!=null?v.n:(v.num!=null?v.num:"10");
  const desde=c==="tail"&&String(n).startsWith("+");n=parseInt(String(n).replace("+",""),10);
  const r=this.textoDe(resto,io,c);if(r.sin)return 0;const ls=lineas(r.txt);
  let sel=c==="head"?(n<0?ls.slice(0,n):ls.slice(0,n)):desde?ls.slice(n-1):ls.slice(Math.max(0,ls.length-n));
  io.out(sel.length?sel.join("\n")+"\n":"");
  if(c==="tail"&&f.has("f")&&io.tty)io.out(C("dim","(tail -f se queda esperando líneas nuevas; en tu equipo sales con Ctrl+C)")+"\n");return r.st||0});
O("echo",function(a,io){let n=false,e=false;while(a.length&&/^-[neE]+$/.test(a[0])){if(a[0].includes("n"))n=true;if(a[0].includes("e"))e=true;a=a.slice(1)}
  let t=a.join(" ");if(e)t=t.replace(/\\n/g,"\n").replace(/\\t/g,"\t").replace(/\\e\[[0-9;]*m/g,"");io.out(t+(n?"":"\n"));return 0});
O("printf",function(a,io){if(!a.length){io.err("printf: uso: printf formato [argumentos]\n");return 2}let fmt=a[0].replace(/\\n/g,"\n").replace(/\\t/g,"\t");let args=a.slice(1);let out="";
  const una=()=>{let k=0;return fmt.replace(/%(-?\d*)(\.\d+)?([sdf%])/g,(m,w,p,t)=>{if(t==="%")return"%";let x=args[k++];if(x==null)x=t==="s"?"":"0";if(t==="d")x=String(parseInt(x,10)||0);if(t==="f")x=(parseFloat(x)||0).toFixed(p?+p.slice(1):6);const wn=parseInt(w,10);if(wn)x=wn<0?x.padEnd(-wn):x.padStart(wn);return x})};
  do{out+=una();args=args.slice((fmt.match(/%[^%]/g)||[]).length)}while(args.length&&(fmt.match(/%[^%]/g)||[]).length);io.out(out);return 0});
O("clear reset",function(a,io){if(io.tty)io.out("\u0001limpiar\u0002\u0003");return 0});
O("whoami",function(a,io){io.out(this.user+"\n");return 0});
O("id",function(a,io){const u=a[0]||this.user;const U=this.users[u];if(!U){io.err(`id: «${u}»: no existe ese usuario\n`);return 1}
  const gs=Object.entries(this.groups).filter(([k,g])=>g.gid===U.gid||this.enGrupo(k,u,!!a[0])).sort((x,y)=>x[1].gid===U.gid?-1:y[1].gid===U.gid?1:x[1].gid-y[1].gid);
  io.out(`uid=${U.uid}(${u}) gid=${U.gid}(${this.grupoDe(u)}) grupos=${gs.map(([k,g])=>g.gid+"("+k+")").join(",")}\n`);return 0});
O("groups",function(a,io){const u=a[0]||this.user;if(!this.users[u]){io.err(`groups: «${u}»: no existe ese usuario\n`);return 1}
  const gs=Object.entries(this.groups).filter(([k,g])=>g.gid===this.users[u].gid||this.enGrupo(k,u,!!a[0])).map(([k])=>k);io.out((a[0]?u+" : ":"")+gs.join(" ")+"\n");return 0});
O("hostname",function(a,io){if(a[0]==="-I"){io.out(this.net.up?this.net.ip+" \n":"\n");return 0}if(a[0]&&!a[0].startsWith("-")){if(this.necesitaRoot(io,"hostname","hostname: you must be root to change the host name\n"))return 1;this.host=a[0];return 0}io.out(this.host+"\n");return 0});
O("uname",function(a,io){const f=this.opts(a).f;if(f.has("a")){io.out(`Linux ${this.host} 6.12.48+deb13-amd64 #1 SMP PREEMPT_DYNAMIC Debian 6.12.48-1 (2026-09-20) x86_64 GNU/Linux\n`)}else if(f.has("r"))io.out("6.12.48+deb13-amd64\n");else if(f.has("m"))io.out("x86_64\n");else io.out("Linux\n");return 0});
O("date",function(a,io){const d=loc(this.t);if(a[0]&&a[0].startsWith("+")){const fm=a[0].slice(1).replace(/%Y/g,d.getUTCFullYear()).replace(/%m/g,pad(d.getUTCMonth()+1)).replace(/%d/g,pad(d.getUTCDate())).replace(/%H/g,pad(d.getUTCHours())).replace(/%M/g,pad(d.getUTCMinutes())).replace(/%S/g,pad(d.getUTCSeconds())).replace(/%F/g,`${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())}`).replace(/%T/g,hora(this.t));io.out(fm+"\n");return 0}
  io.out(`${DIAS[d.getUTCDay()]} ${lpad(d.getUTCDate(),2)} ${MESES[d.getUTCMonth()]} ${d.getUTCFullYear()} ${hora(this.t)} -05\n`);return 0});
O("uptime",function(a,io){const min=Math.floor((this.t-T0)/60000)+47;const carga=this.procs.reduce((s,p)=>s+p.cpu,0)/100;
  if(a[0]==="-p"){io.out(`up ${Math.floor(min/60)?Math.floor(min/60)+" hour, ":""}${min%60} minutes\n`);return 0}
  io.out(` ${hora(this.t)} up ${Math.floor(min/60)}:${pad(min%60)},  1 user,  load average: ${(carga+0.08).toFixed(2)}, ${(carga*0.8+0.05).toFixed(2)}, ${(carga*0.5+0.01).toFixed(2)}\n`);return 0});
O("sleep",function(a,io){const s=parseFloat(a[0]);if(isNaN(s)){io.err("sleep: falta un operando\n");return 1}this.t+=s*1000;return 0});
O("true :",function(){return 0});O("false",function(){return 1});
O("history",function(a,io){if(a[0]==="-c"){this.hist=[];return 0}const h=this.hist.slice(-(+a[0]||1000));const ini=this.hist.length-h.length;io.out(h.map((l,i)=>lpad(ini+i+1,5)+"  "+l).join("\n")+"\n");return 0});
O("man",function(a,io){
  const c=a.filter(x=>!/^\d$/.test(x))[0];if(!c){io.err("¿Qué página del manual desea?\n");return 1}
  const m=MAN[c];if(!m){if(ORDENES[c]){io.out(`${c.toUpperCase()}(1)\n\nNOMBRE\n       ${c}\n\n(Este laboratorio no trae la página completa de ${c}. En tu Debian: man ${c}  o  ${c} --help)\n`);return 0}io.err(`No hay ninguna entrada de manual para ${c}\n`);return 16}
  let t=`${c.toUpperCase()}(1)                 Manual del laboratorio                 ${c.toUpperCase()}(1)\n\nNOMBRE\n       ${c} - ${m[1]}\n\nSINOPSIS\n       ${m[0]}\n`;
  if(m.length>2)t+="\nOPCIONES\n"+m.slice(2).map(x=>"       "+x).join("\n")+"\n";t+="\n";io.out(t);if(io.tty)io.out(C("dim","(resumen en español; el man real es más largo: q para salir)")+"\n");return 0});
O("help",function(a,io){io.out(`Órdenes que entiende este laboratorio (usa «man orden» para ver cómo se usan):

  Archivos   ls cd pwd mkdir touch cp mv rm rmdir cat less head tail find tree file stat ln
  Texto      echo grep sort uniq wc cut sed awk tr tee diff printf
  Usuarios   whoami id groups sudo su adduser deluser usermod groupadd passwd chmod chown
  Sistema    ps top htop kill killall pkill df du free uptime uname date history clear
  Paquetes   apt dpkg which
  Servicios  systemctl journalctl crontab
  Red        ip ss ping hostname nmcli ssh ssh-keygen ssh-copy-id ufw curl
  Scripts    bash nano vim  (y también if, for, while, funciones, $1, $?)
`);return 0});
O("which",function(a,io){let st=0;for(const c of a){if(c.startsWith("-"))continue;const paq=Object.keys(REPO).find(p=>REPO[p].bins.includes(c));
  if(paq&&!this.pkgs[paq]){st=1;continue}
  const dirs=(this.vars.PATH||"").split(":");let hall=null;for(const d of dirs){const n=this.nodo(d+"/"+c);if(n&&n.t==="f"){hall=d+"/"+c;break}}
  if(!hall&&ORDENES[c]&&!["cd","history","alias","export","source",".","exit","help","type","unset","read","local","return","break","shift"].includes(c))hall=(["adduser","deluser","usermod","useradd","groupadd","sshd","ufw","nginx"].includes(c)?"/usr/sbin/":"/usr/bin/")+c;
  if(hall)io.out(hall+"\n");else st=1}return st});
O("type",function(a,io){for(const c of a){if(this.aliases[c])io.out(`${c} es un alias de «${this.aliases[c]}»\n`);else if(["cd","echo","pwd","export","alias","history","exit","source","type","read"].includes(c))io.out(`${c} es una orden interna del shell\n`);else if(this.funcs[c])io.out(`${c} es una función\n`);else{const s=this.capturar("which "+c);if(s)io.out(`${c} es ${s}`);else{io.err(`bash: type: ${c}: no se encontró\n`);return 1}}}return 0});
O("alias",function(a,io){if(!a.length){io.out(Object.entries(this.aliases).map(([k,v])=>`alias ${k}='${v}'`).join("\n")+"\n");return 0}
  for(const x of a){const i=x.indexOf("=");if(i<0){if(this.aliases[x])io.out(`alias ${x}='${this.aliases[x]}'\n`);else{io.err(`bash: alias: ${x}: no se encontró\n`);return 1}continue}this.aliases[x.slice(0,i)]=x.slice(i+1)}return 0});
O("unalias",function(a){a.forEach(x=>delete this.aliases[x]);return 0});
O("export",function(a,io){if(!a.length||a[0]==="-p"){io.out([...this.exported].map(k=>`declare -x ${k}="${this.var(k)}"`).join("\n")+"\n");return 0}
  for(const x of a){const i=x.indexOf("=");if(i>=0){this.vars[x.slice(0,i)]=this.tildeAsig(x.slice(i+1));this.exported.add(x.slice(0,i))}else this.exported.add(x)}return 0});
O("unset",function(a){a.forEach(x=>{delete this.vars[x];delete this.funcs[x]});return 0});
O("env printenv",function(a,io){if(a[0]){const v=this.var(a[0]);if(!v)return 1;io.out(v+"\n");return 0}io.out([...this.exported].map(k=>`${k}=${this.var(k)}`).join("\n")+"\n");return 0});
O("set",function(a,io){if(!a.length){io.out(Object.entries(this.vars).map(([k,v])=>`${k}=${v}`).join("\n")+"\n")}return 0});
O("read",function(a,io){const {resto,f,v}=this.opts(a,"p");if(v.p)io.out(v.p);const l=(io.stdin!=null?lineas(io.stdin)[0]:null);
  if(l==null){if(io.tty||this.depth>0){io.out("\n");io.err(C("dim","(este laboratorio no puede esperar que escribas dentro de un script: usa argumentos $1, $2…)")+"\n")}resto.forEach(x=>this.vars[x]="");return 1}
  const pz=l.split(/\s+/);resto.forEach((x,i)=>this.vars[x]=i===resto.length-1?pz.slice(i).join(" "):pz[i]||"");return 0});
O("exit logout",function(a,io){const n=a[0]!=null?parseInt(a[0],10)||0:this.status;
  if(this.depth>0)throw {salir:n};
  if(this.userStack.length){const p=this.userStack.pop();if(p.snapU){if(p.snap)this.snap[p.snapU]=p.snap;else delete this.snap[p.snapU]}this.user=p.user;this.cwd=p.cwd;io.out("cerrar sesión\n");return 0}
  io.out(C("dim","(en tu Debian real exit cierra la terminal o la sesión SSH; aquí el laboratorio sigue abierto)")+"\n");return 0});
O("return",function(a){throw {retorno:a[0]!=null?parseInt(a[0],10)||0:this.status}});
O("break",function(){this._romper=true;return 0});
O("shift",function(a){this.pos=this.pos.slice(+(a[0]||1));return 0});
O("local",function(a){a.forEach(x=>{const i=x.indexOf("=");if(i>=0)this.vars[x.slice(0,i)]=x.slice(i+1)});return 0});
O("source .",function(a,io){if(!a[0]){io.err("bash: source: se requiere un argumento de nombre de archivo\n");return 2}const r=this.acceder(a[0]);if(r.err){io.err(`bash: ${a[0]}: ${r.err}\n`);return 1}
  return this.script(this.leerNodo(r.n),a.slice(1),io,a[0],true)});
O("test [ [[",function(a,io,c){
  if(c==="["||c==="[["){const cierre=c==="["?"]":"]]";if(a[a.length-1]!==cierre){io.err(`bash: ${c}: falta \`${cierre}'\n`);return 2}a=a.slice(0,-1)}
  const ev=x=>{
    if(x[0]==="!")return !ev(x.slice(1));
    const i=x.findIndex(t=>t==="-a"||t==="&&");if(i>0)return ev(x.slice(0,i))&&ev(x.slice(i+1));
    const j=x.findIndex(t=>t==="-o"||t==="||");if(j>0)return ev(x.slice(0,j))||ev(x.slice(j+1));
    if(x.length===0)return false;if(x.length===1)return x[0]!=="";
    if(x.length===2){const [op,v]=x;const r=this.acceder(v);
      switch(op){case "-z":return v==="";case "-n":return v!=="";case "-e":return !r.err;case "-f":return !r.err&&r.n.t==="f";case "-d":return !r.err&&r.n.t==="d";
        case "-r":return !r.err&&this.puede(r.n,4);case "-w":return !r.err&&this.puede(r.n,2);case "-x":return !r.err&&this.puede(r.n,1);case "-s":return !r.err&&this.tam(r.n)>0;case "-L":return !r.err&&r.n.t==="l"}
      throw new ErrSint(`${c}: ${op}: se esperaba un operador unario`)}
    const [x1,op,x2]=x;const n1=parseInt(x1,10),n2=parseInt(x2,10);
    const num=()=>{if(isNaN(n1)||isNaN(n2)||!/^-?\d+$/.test(x1.trim())||!/^-?\d+$/.test(x2.trim()))throw new ErrSint(`${c}: ${isNaN(n1)||!/^-?\d+$/.test(x1.trim())?x1:x2}: se esperaba una expresión entera`)};
    switch(op){case "=":case "==":return x1===x2;case "!=":return x1!==x2;case "<":return x1<x2;case ">":return x1>x2;
      case "-eq":num();return n1===n2;case "-ne":num();return n1!==n2;case "-lt":num();return n1<n2;case "-le":num();return n1<=n2;case "-gt":num();return n1>n2;case "-ge":num();return n1>=n2}
    throw new ErrSint(`${c}: ${op}: se esperaba un operador binario`);
  };
  try{return ev(a)?0:1}catch(e){if(e instanceof ErrSint){io.err("bash: "+e.message+"\n");return 2}throw e}});
O("let",function(a){let v=0;for(const x of a){const m=x.match(/^(\w+)(\+\+|--|[+\-*/]?=)(.*)$/);if(m){const cur=parseInt(this.var(m[1]),10)||0;if(m[2]==="++")v=cur+1;else if(m[2]==="--")v=cur-1;else if(m[2]==="=")v=this.aritmetica(m[3]);else v=this.aritmetica(cur+m[2][0]+"("+m[3]+")");this.vars[m[1]]=String(v)}else v=this.aritmetica(x)}return v?0:1});
O("seq",function(a,io){const n=a.map(Number);let [i,p,f]=n.length===1?[1,1,n[0]]:n.length===2?[n[0],1,n[1]]:n;const o=[];for(let k=0;(p>0?i<=f:i>=f)&&k<10000;i+=p,k++)o.push(i);io.out(o.join("\n")+(o.length?"\n":""));return 0});
O("basename",function(a,io){let b=(a[0]||"").replace(/\/+$/,"").split("/").pop();if(a[1]&&b.endsWith(a[1]))b=b.slice(0,-a[1].length);io.out(b+"\n");return 0});
O("dirname",function(a,io){const p=(a[0]||"").replace(/\/+$/,"");const i=p.lastIndexOf("/");io.out((i<0?".":i===0?"/":p.slice(0,i))+"\n");return 0});
O("yes",function(a,io){io.out(((a[0]||"y")+"\n").repeat(30));io.err(C("dim","(yes repetiría para siempre; el laboratorio lo corta en 30 líneas)")+"\n");return 0});
O("wc",function(a,io){const {f,resto}=this.opts(a);const todos=!f.has("l")&&!f.has("w")&&!f.has("c")&&!f.has("m");
  const cuenta=(t)=>{const r=[];if(todos||f.has("l"))r.push((t.match(/\n/g)||[]).length);if(todos||f.has("w"))r.push((t.match(/\S+/g)||[]).length);if(todos||f.has("c")||f.has("m"))r.push(new TextEncoder().encode(t).length);return r};
  if(!resto.length){const r=cuenta(io.stdin||"");io.out(r.join(" ")+"\n");return 0}
  let st=0;const filas=[];const tot=[0,0,0];
  for(const p of resto){const x=this.textoDe([p],io,"wc");if(x.st){st=1;continue}const r=cuenta(x.txt);r.forEach((v,i)=>tot[i]+=v);filas.push([...r,p])}
  if(resto.length>1)filas.push([...tot.slice(0,filas[0]?filas[0].length-1:0),"total"]);
  const w=Math.max(...filas.flatMap(r=>r.slice(0,-1).map(x=>String(x).length)),1);
  io.out(filas.map(r=>r.slice(0,-1).map(x=>lpad(x,w)).join(" ")+" "+r[r.length-1]).join("\n")+"\n");return st});
O("cp",function(a,io){
  const {f,resto}=this.opts(a);if(resto.length<2){io.err(resto.length?`cp: falta el archivo de destino después de '${resto[0]}'\n`:"cp: falta un operando\n");return 1}
  const dst=resto.pop();const dr=this.acceder(dst);let st=0;
  if(resto.length>1&&(!dr.n||dr.n.t!=="d")){io.err(`cp: el destino '${dst}' no es un directorio\n`);return 1}
  for(const s of resto){const sr=this.acceder(s);if(sr.err){io.err(`cp: no se puede efectuar \`stat' sobre '${s}': ${sr.err}\n`);st=1;continue}
    if(sr.n.t==="d"&&!f.has("r")&&!f.has("R")&&!f.has("a")){io.err(`cp: -r no especificado; se omite el directorio '${s}'\n`);st=1;continue}
    if(!this.puede(sr.n,4)){io.err(`cp: no se puede abrir '${s}' para lectura: Permiso denegado\n`);st=1;continue}
    let destino=dst;if(dr.n&&dr.n.t==="d")destino=(dst.replace(/\/+$/,"")||"")+"/"+this.abs(s).split("/").pop();
    if(this.abs(destino)===this.abs(s)){io.err(`cp: '${s}' y '${destino}' son el mismo archivo\n`);st=1;continue}
    const e=this.copiarNodo(sr.n,destino,f.has("a")||f.has("p"));if(e){io.err(`cp: no se puede crear '${destino}': ${e}\n`);st=1;continue}
    if(f.has("v"))io.out(`'${s}' -> '${destino}'\n`)}
  return st});
Shell.prototype.copiarNodo=function(n,dest,conservar){
  const r=this.acceder(dest);
  if(r.n&&r.n.t==="f"&&n.t==="f"){if(!this.puede(r.n,2))return "Permiso denegado";r.n.d=this.leerNodo(n);r.n.kb=n.kb;r.n.mt=this.t;return null}
  const pd=this.padreDe(dest);if(pd.err)return pd.err;if(!this.puede(pd.p,2))return "Permiso denegado";
  const clon=x=>{const y=Object.assign({},x);delete y.gen;if(x.gen)y.d=x.gen();if(!conservar){y.u=this.user;y.g=this.grupoDe();y.mt=this.t}if(x.t==="d"){y.c={};for(const k in x.c)y.c[k]=clon(x.c[k])}return y};
  pd.p.c[pd.nombre]=clon(n);return null};
O("mv",function(a,io){
  const {f,resto}=this.opts(a);if(resto.length<2){io.err(resto.length?`mv: falta el archivo de destino después de '${resto[0]}'\n`:"mv: falta un operando\n");return 1}
  const dst=resto.pop();const dr=this.acceder(dst);let st=0;
  if(resto.length>1&&(!dr.n||dr.n.t!=="d")){io.err(`mv: el destino '${dst}' no es un directorio\n`);return 1}
  for(const s of resto){const sp=this.padreDe(s);const sr=this.acceder(s);if(sr.err){io.err(`mv: no se puede efectuar \`stat' sobre '${s}': ${sr.err}\n`);st=1;continue}
    if(!this.puede(sp.p,2)){io.err(`mv: no se puede mover '${s}': Permiso denegado\n`);st=1;continue}
    let destino=dst;if(dr.n&&dr.n.t==="d")destino=dst.replace(/\/+$/,"")+"/"+sp.nombre;
    const absD=this.abs(destino),absS=this.abs(s);if(absD===absS)continue;
    if(absD.startsWith(absS+"/")){io.err(`mv: no se puede mover '${s}' a un subdirectorio de sí mismo\n`);st=1;continue}
    const dp=this.padreDe(destino);if(dp.err){io.err(`mv: no se puede mover '${s}' a '${destino}': ${dp.err}\n`);st=1;continue}
    if(!this.puede(dp.p,2)){io.err(`mv: no se puede mover '${s}' a '${destino}': Permiso denegado\n`);st=1;continue}
    const ex=dp.p.c[dp.nombre];if(ex&&ex.t==="d"&&sr.n.t!=="d"){io.err(`mv: no se puede sobrescribir el directorio '${destino}' con algo que no es un directorio\n`);st=1;continue}
    dp.p.c[dp.nombre]=sr.n;delete sp.p.c[sp.nombre];if(this.cwd===absS||this.cwd.startsWith(absS+"/"))this.cwd=absD+this.cwd.slice(absS.length);
    if(f.has("v"))io.out(`renamed '${s}' -> '${destino}'\n`)}
  return st});
O("rm",function(a,io){
  const {f,resto}=this.opts(a);const rec=f.has("r")||f.has("R");const fuerza=f.has("f");
  if(!resto.length){if(!fuerza){io.err("rm: falta un operando\n");return 1}return 0}let st=0;
  for(const s of resto){const abs=this.abs(s);
    if(abs==="/"&&rec){io.err("rm: es peligroso operar recursivamente en '/'\nrm: utilice --no-preserve-root para anular esta medida de seguridad\n");st=1;continue}
    const r=this.acceder(s);if(r.err){if(!fuerza){io.err(`rm: no se puede borrar '${s}': ${r.err}\n`);st=1}continue}
    if(r.n.t==="d"&&!rec){io.err(`rm: no se puede borrar '${s}': Es un directorio\n`);io.err(C("dim","(pista: para borrar una carpeta con su contenido usa rm -r)")+"\n");st=1;continue}
    const pd=this.padreDe(s);
    const sticky=pd.p.m&0o1000&&this.users[this.user].uid!==0&&r.n.u!==this.user&&pd.p.u!==this.user;
    if(!this.puede(pd.p,2)||sticky){io.err(`rm: no se puede borrar '${s}': Permiso denegado\n`);st=1;continue}
    if(r.n.t==="d"&&!this.puedeBorrarArbol(r.n)){io.err(`rm: no se puede borrar '${s}': Permiso denegado\n`);st=1;continue}
    if(this.cwd===abs||this.cwd.startsWith(abs+"/"))this.cwd=pd.dir;
    delete pd.p.c[pd.nombre];if(f.has("v"))io.out(`se ha borrado '${s}'\n`);
    if(abs.startsWith("/usr/bin")||abs.startsWith("/etc/")||abs==="/bin"||abs==="/etc")this.danado=true}
  return st});
Shell.prototype.puedeBorrarArbol=function(n){if(n.t!=="d")return true;if(!Object.keys(n.c).length)return true;if(!this.puede(n,2)||!this.puede(n,1))return false;return Object.values(n.c).every(x=>this.puedeBorrarArbol(x))};
O("ln",function(a,io){const {f,resto}=this.opts(a);if(!f.has("s")){io.err(C("dim","(este laboratorio solo maneja enlaces simbólicos: ln -s destino enlace)")+"\n");return 1}
  const [dest,link]=resto;if(!dest||!link){io.err("ln: falta un operando\n");return 1}const pd=this.padreDe(link);if(pd.err||!this.puede(pd.p,2)){io.err(`ln: no se pudo crear el enlace simbólico '${link}': Permiso denegado\n`);return 1}
  if(pd.p.c[pd.nombre]){io.err(`ln: no se pudo crear el enlace simbólico '${link}': El archivo ya existe\n`);return 1}
  pd.p.c[pd.nombre]={t:"l",m:0o777,u:this.user,g:this.grupoDe(),dest:this.abs(dest),mt:this.t};return 0});
O("file",function(a,io){for(const p of a){const r=this.acceder(p);if(r.err){io.out(`${p}: cannot open \`${p}' (No such file or directory)\n`);continue}const n=r.n;let t;const ab=this.abs(p);if(/^\/dev\/./.test(ab)){io.out(/^\/dev\/(sd|sr)/.test(ab)?`${p}: block special (8/0)\n`:`${p}: character special (1/3)\n`);continue}
  if(n.t==="d")t="directory";else if(n.bin)t="ELF 64-bit LSB pie executable, x86-64, dynamically linked, stripped";else{const x=this.leerNodo(n);
    if(!x)t="empty";else if(/^#!.*bash/.test(x))t="Bourne-Again shell script, Unicode text, UTF-8 text executable";else if(/^#!.*python/.test(x))t="Python script, ASCII text executable";else if(/^\s*</.test(x))t="HTML document, ASCII text";else if(/[^\x00-\x7f]/.test(x))t="Unicode text, UTF-8 text";else t="ASCII text";
    if(n.kb&&!x)t=/\.(gz|tgz)$/.test(p)?"gzip compressed data":/\.zip$/.test(p)?"Zip archive data":/\.(jpg|jpeg)$/.test(p)?"JPEG image data":/\.png$/.test(p)?"PNG image data":/\.mp4$/.test(p)?"ISO Media, MP4":"data"}
  io.out(`${p}: ${t}\n`)}return 0});
O("stat",function(a,io){for(const p of a){const r=this.acceder(p);if(r.err){io.err(`stat: no se puede efectuar \`stat' sobre '${p}': ${r.err}\n`);return 1}const n=r.n;
  io.out(`  Fichero: ${p}\n  Tamaño: ${this.tam(n)}\t\tTipo: ${n.t==="d"?"directorio":"fichero regular"}\nAcceso: (0${(n.m&0o7777).toString(8).padStart(3,"0")}/${modoTexto(n)})  Uid: (${this.users[n.u]?this.users[n.u].uid:0}/${lpad(n.u,8)})   Gid: (${this.groups[n.g]?this.groups[n.g].gid:0}/${lpad(n.g,8)})\nModificación: ${fechaCorta(n.mt||this.t)}\n`)}return 0});
O("diff",function(a,io){const [x,y]=a.filter(v=>!v.startsWith("-"));const A=this.textoDe([x],io,"diff"),B=this.textoDe([y],io,"diff");if(A.st||B.st)return 2;
  const l1=lineas(A.txt),l2=lineas(B.txt);if(A.txt===B.txt)return 0;let out="";const n=Math.max(l1.length,l2.length);
  for(let i=0;i<n;i++){if(l1[i]!==l2[i]){if(l1[i]!=null&&l2[i]!=null)out+=`${i+1}c${i+1}\n< ${l1[i]}\n---\n> ${l2[i]}\n`;else if(l1[i]!=null)out+=`${i+1}d${l2.length}\n< ${l1[i]}\n`;else out+=`${l1.length}a${i+1}\n> ${l2[i]}\n`}}io.out(out);return 1});
O("find",function(a,io){
  let raiz=".";let i=0;if(a[0]&&!a[0].startsWith("-")&&a[0]!=="!"){raiz=a[0];i=1}
  const conds=[];let neg=false;let accionDel=false,exec=null,maxd=99;
  for(;i<a.length;i++){const x=a[i];
    if(x==="!"||x==="-not"){neg=true;continue}
    const add=fn=>{const ng=neg;conds.push(n=>ng?!fn(n):fn(n));neg=false};
    if(x==="-name"||x==="-iname"){const re=globRe(x==="-iname"?a[++i].toLowerCase():a[++i]);const ci=x==="-iname";add(n=>re.test(ci?n.nombre.toLowerCase():n.nombre));continue}
    if(x==="-type"){const t=a[++i];add(n=>(t==="d"&&n.n.t==="d")||(t==="f"&&n.n.t==="f")||(t==="l"&&n.n.t==="l"));continue}
    if(x==="-user"){const u=a[++i];add(n=>n.n.u===u);continue}
    if(x==="-group"){const g=a[++i];add(n=>n.n.g===g);continue}
    if(x==="-perm"){const p=a[++i];const exacto=!p.startsWith("-")&&!p.startsWith("/");const m=parseInt(p.replace(/^[-/]/,""),8);add(n=>exacto?(n.n.m&0o7777)===m:p.startsWith("-")?(n.n.m&m)===m:(n.n.m&m)!==0);continue}
    if(x==="-size"){const s=a[++i];const mm=s.match(/^([+-]?)(\d+)([ckMG]?)$/);if(!mm){io.err(`find: argumento de -size no válido: «${s}»\n`);return 1}
      const mul={c:1,k:1024,M:1048576,G:1073741824,"":512}[mm[3]];const lim=+mm[2]*mul;add(n=>{const t=this.tam(n.n);if(n.n.t==="d")return false;return mm[1]==="+"?t>lim:mm[1]==="-"?t<lim:Math.ceil(t/mul)===+mm[2]});continue}
    if(x==="-empty"){add(n=>n.n.t==="d"?!Object.keys(n.n.c).length:this.tam(n.n)===0);continue}
    if(x==="-mtime"||x==="-mmin"){i++;continue}
    if(x==="-maxdepth"){maxd=+a[++i];continue}
    if(x==="-delete"){accionDel=true;continue}
    if(x==="-exec"){const j=a.indexOf(";",i);const j2=a.indexOf("\\;",i);const fin=j>=0?j:j2>=0?j2:a.indexOf("+",i);exec=a.slice(i+1,fin);i=fin;continue}
    if(x==="-print")continue;
    io.err(`find: predicado desconocido «${x}»\n`);return 1}
  const r=this.acceder(raiz);if(r.err){io.err(`find: '${raiz}': ${r.err}\n`);return 1}
  const res=[];let st=0;
  const rec=(n,ruta,nombre,prof)=>{
    if(conds.every(c=>c({n,ruta,nombre})))res.push(ruta);
    if(n.t==="d"&&prof<maxd){if(!this.puede(n,4)||!this.puede(n,1)){io.err(`find: '${ruta}': Permiso denegado\n`);st=1;return}
      Object.keys(n.c).sort((x,y)=>x.localeCompare(y,"es")).forEach(k=>rec(n.c[k],(ruta==="/"?"":ruta)+"/"+k,k,prof+1))}};
  rec(r.n,raiz.replace(/\/+$/,"")||"/",raiz.split("/").filter(Boolean).pop()||raiz,0);
  if(accionDel){res.reverse().forEach(p=>this.capturar("rm -rf "+JSON.stringify(p)));return st}
  if(exec){for(const p of res){const cmd=exec.map(x=>x==="{}"?JSON.stringify(p):JSON.stringify(x)).join(" ");this.lista(cmd,io)}return st}
  io.out(res.length?res.join("\n")+"\n":"");return st});
O("du",function(a,io){const {f,resto}=this.opts(a,"d");const rutas=resto.length?resto:["."];let st=0;let tot=0;const o=[];
  const fmt=b=>f.has("h")?humano(b):String(Math.ceil(b/1024));
  for(const p of rutas){const r=this.acceder(p);if(r.err){io.err(`du: no se puede acceder a '${p}': ${r.err}\n`);st=1;continue}
    if(f.has("s")){const b=this.tamTotal(r.n);tot+=b;o.push(fmt(b)+"\t"+p);continue}
    const rec=(n,ruta)=>{let s=4096;if(n.t!=="d")return this.tam(n);if(!this.puede(n,4)){io.err(`du: no se puede leer el directorio '${ruta}': Permiso denegado\n`);st=1;return 4096}
      for(const k in n.c){const h=n.c[k];const sub=(ruta==="/"?"":ruta)+"/"+k;const b=rec(h,sub);s+=b;if(f.has("a")&&h.t!=="d")o.push(fmt(b)+"\t"+sub)}o.push(fmt(s)+"\t"+ruta);return s};
    tot+=rec(r.n,p)}
  if(f.has("c"))o.push(fmt(tot)+"\ttotal");io.out(o.join("\n")+"\n");return st});
O("df",function(a,io){const f=this.opts(a).f;const usado=12.6*1073741824+this.tamTotal(this.root)-6e7;const tot=58*1073741824;
  const h=x=>f.has("h")?humano(x):String(Math.round(x/1024));const pct=Math.round(usado/tot*100);
  const filas=[["S.ficheros","Tamaño","Usados","Disp","Uso%","Montado en"],["udev","1,9G","0","1,9G","0%","/dev"],["tmpfs","392M","1,3M","391M","1%","/run"],["/dev/sda1",h(tot),h(usado),h(tot-usado),pct+"%","/"],["tmpfs","2,0G","0","2,0G","0%","/dev/shm"],["/dev/sda15","124M","12M","113M","10%","/boot/efi"]];
  if(!f.has("h"))filas[0][1]="bloques de 1K";
  const w=filas[0].map((_,i)=>Math.max(...filas.map(r=>String(r[i]).length)));io.out(filas.map(r=>r.map((x,i)=>i===0||i===5?rpad(x,w[i]):lpad(x,w[i])).join(" ")).join("\n")+"\n");return 0});
O("free",function(a,io){const f=this.opts(a).f;const usado=Math.round(820+this.procs.reduce((s,p)=>s+p.mem*39,0));
  const g=m=>f.has("h")?(m>=1024?(m/1024).toFixed(1).replace(".",",")+"Gi":m+"Mi"):String(m*1024);
  io.out(`               total       usado       libre  compartido   búf/caché  disponible\nMem:  ${lpad(g(3910),14)} ${lpad(g(usado),11)} ${lpad(g(3910-usado-1180),11)} ${lpad(g(24),11)} ${lpad(g(1180),11)} ${lpad(g(3910-usado),11)}\nInter: ${lpad(g(975),13)} ${lpad(g(0),11)} ${lpad(g(975),11)}\n`);return 0});
O("ps",function(a,io){
  {const ip=a.indexOf("-p");if(ip>=0){const pid=+a[ip+1];const q=this.procs.find(x=>x.pid===pid);if(!q){io.out("    PID TTY          TIME CMD\n");return 1}
    const nom=q.pid===1?"systemd":q.cmd.replace(/^-/,"").split(/\s+/)[0].split("/").pop();
    if(a.includes("-o")){io.out("    PID    PPID CMD\n"+`${lpad(q.pid,7)} ${lpad(q.pid===1?0:q.ppid,7)} ${q.pid===1?"/sbin/init":q.cmd}\n`);return 0}
    io.out("    PID TTY          TIME CMD\n"+`${lpad(q.pid,7)} ${q.cmd==="-bash"?"pts/0   ":"?       "} 00:00:00 ${nom}\n`);return 0}
   if(a.includes("-o")){const mios=this.procs.filter(x=>x.user===this.user&&(x.cmd==="-bash"||x.fondo));const bp=this.procs.find(x=>x.cmd==="-bash");
    io.out("    PID    PPID CMD\n"+mios.map(x=>`${lpad(x.pid,7)} ${lpad(x.ppid,7)} ${x.cmd}`).join("\n")+`\n${lpad(this.nextPid,7)} ${lpad(bp?bp.pid:1,7)} ps ${a.join(" ")}\n`);return 0}}
  const todo=a.some(x=>/^-?(aux|ef|e|A|ax)$/.test(x));const lista=todo?this.procs:this.procs.filter(p=>p.user===this.user&&(p.cmd==="-bash"||p.fondo));
  if(a.some(x=>/ef/.test(x))){io.out("UID          PID    PPID  C STIME TTY          TIME CMD\n"+lista.map(p=>`${rpad(p.user.slice(0,8),8)} ${lpad(p.pid,7)} ${lpad(p.ppid,7)}  0 ${hora(p.start).slice(0,5)} ?        00:00:00 ${p.cmd}`).join("\n")+"\n");return 0}
  if(todo){io.out("USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND\n"+lista.map(p=>`${rpad(p.user.slice(0,8),8)} ${lpad(p.pid,7)} ${lpad(p.cpu.toFixed(1),4)} ${lpad(p.mem.toFixed(1),4)} ${lpad(Math.round(p.mem*39000+9000),6)} ${lpad(Math.round(p.mem*39000),5)} ${p.cmd==="-bash"?"pts/0   ":"?       "} ${p.cpu>50?"R ":"Ss"}   ${hora(p.start).slice(0,5)}   ${p.cpu>50?"4:12":"0:00"} ${p.cmd}`).join("\n")+"\n");return 0}
  io.out("    PID TTY          TIME CMD\n"+lista.map(p=>`${lpad(p.pid,7)} pts/0    00:00:00 ${p.cmd.replace(/^-/,"")}`).join("\n")+`\n${lpad(this.nextPid,7)} pts/0    00:00:00 ps\n`);return 0});
O("pgrep",function(a,io){const {f,resto}=this.opts(a);const re=new RegExp(resto[0]||"^$");const l=this.procs.filter(p=>re.test(f.has("f")?p.cmd:p.cmd.split(/\s+/)[0].split("/").pop()));io.out(l.map(p=>f.has("l")?p.pid+" "+p.cmd.split(/\s+/)[0].split("/").pop():p.pid).join("\n")+(l.length?"\n":""));return l.length?0:1});
Shell.prototype.matar=function(p,sen,io){
  if(this.users[this.user].uid!==0&&p.user!==this.user){io.err(`bash: kill: (${p.pid}) - Operación no permitida\n`);return 1}
  if(p.pid===1){return 0}
  if(sen==="STOP"||sen==="19"){p.parado=true;return 0}
  if(p.terco&&!(sen==="9"||sen==="KILL")){this.log("kernel",`${p.cmd.split(" ")[0]}[${p.pid}]: ignora la señal SIGTERM`,4);return 0}
  this.procs=this.procs.filter(x=>x!==p);
  if(p.svc){const s=this.svcs[p.svc];if(s&&s.pid===p.pid){const reinicia=s.restart==="always"||(s.restart==="on-failure"&&(sen==="9"||sen==="KILL"));
      this.log(p.svc,`${p.svc}.service: Main process exited, code=killed, status=${sen==="9"||sen==="KILL"?"9/KILL":"15/TERM"}`,4,undefined,"systemd");
      this.procs=this.procs.filter(x=>x.svc!==p.svc);s.active=false;
      if(reinicia){this.log(p.svc,`${p.svc}.service: Scheduled restart job, restart counter is at 1.`,6,undefined,"systemd");s.custom&&(s.failed=false);this.log("systemd",`Started ${p.svc}.service - ${s.d}.`,6,undefined,"systemd");this.arrancar(p.svc,true)}
      else if(sen==="9"||sen==="KILL")s.failed=true}}
  return 0};
O("kill",function(a,io){
  if(a[0]==="-l"){io.out(" 1) SIGHUP\t 2) SIGINT\t 9) SIGKILL\t15) SIGTERM\t18) SIGCONT\t19) SIGSTOP\n");return 0}
  let sen="15";const r=[];for(const x of a){const m=x.match(/^-(?:s\s*)?(?:SIG)?(\w+)$/);if(m)sen=m[1].toUpperCase()==="TERM"?"15":m[1].toUpperCase()==="KILL"?"9":m[1].toUpperCase();else r.push(x)}
  if(!r.length){io.err("kill: uso: kill [-s señal | -n numseñal | -señal] pid | jobspec ... o kill -l [señal]\n");return 2}let st=0;
  for(const x of r){const pid=+x.replace("%","");const p=x.startsWith("%")?this.procs.filter(q=>q.fondo)[pid-1]:this.procs.find(q=>q.pid===pid);
    if(!p){io.err(`bash: kill: (${x}) - No existe el proceso\n`);st=1;continue}st=this.matar(p,sen,io)||st}
  return st});
O("killall pkill",function(a,io,c){let sen="15";const r=a.filter(x=>{if(/^-(9|KILL)$/.test(x)){sen="9";return false}if(x.startsWith("-"))return false;return true});
  if(!r.length){io.err(`${c}: falta el nombre del proceso\n`);return 1}let hubo=false;let st=0;
  for(const p of [...this.procs]){const nom=p.cmd.split(/\s+/)[0].split("/").pop().replace(/:$/,"");const ok=c==="killall"?nom===r[0]:p.cmd.includes(r[0]);if(ok){hubo=true;st=this.matar(p,sen,io)||st}}
  if(!hubo){if(c==="killall")io.err(`${r[0]}: no se encontró ningún proceso\n`);return 1}return st});
function cabeceraTop(sh){const tot=sh.procs.length;const car=sh.procs.reduce((s,p)=>s+p.cpu,0);const cpu=Math.min(99.9,car/4);const mem=Math.round(820+sh.procs.reduce((s,p)=>s+p.mem*39,0));
  return `top - ${hora(sh.t)} up 0:${pad(47+Math.floor((sh.t-T0)/60000))},  1 user,  load average: ${(car/100+0.08).toFixed(2)}, 0.21, 0.12\nTasks: ${lpad(tot+88,3)} total,   ${sh.procs.filter(p=>p.cpu>50).length+1} running, ${tot+87} sleeping,   0 stopped,   0 zombie\n%Cpu(s): ${lpad(cpu.toFixed(1),4)} us,  0.7 sy,  0.0 ni, ${lpad((99.3-cpu).toFixed(1),4)} id,  0.0 wa\nMiB Mem :   3910.0 total, ${lpad((3910-mem-1180).toFixed(1),8)} free, ${lpad(mem.toFixed(1),8)} used,   1180.0 buff/cache\n`}
O("top",function(a,io){const l=[...this.procs].sort((x,y)=>y.cpu-x.cpu||y.mem-x.mem).slice(0,12);
  io.out(cabeceraTop(this)+"\n    PID USER      %CPU  %MEM COMMAND\n"+l.map(p=>`${lpad(p.pid,7)} ${rpad(p.user.slice(0,8),8)} ${lpad(p.cpu.toFixed(1),5)} ${lpad(p.mem.toFixed(1),5)} ${p.cmd.split(" ")[0].split("/").pop()}`).join("\n")+"\n");
  if(io.tty)io.out(C("dim","(top real se actualiza cada 3 s: P ordena por CPU, M por memoria, k mata un proceso y q sale)")+"\n");return 0});
O("htop btop",function(a,io,c){const l=[...this.procs].sort((x,y)=>y.cpu-x.cpu).slice(0,10);const car=this.procs.reduce((s,p)=>s+p.cpu,0);
  const barra=(v,ancho=30)=>"["+"|".repeat(Math.round(v/100*ancho)).padEnd(ancho," ")+lpad(v.toFixed(1)+"%",6)+"]";
  const cpus=[0,1,2,3].map(i=>Math.min(100,i===0?car:(Math.random()*3)));
  io.out(cpus.map((v,i)=>`  ${i} ${barra(v)}`).join("\n")+`\n  Mem${barra(28)}  Tareas: ${this.procs.length+88}\n\n    PID USER      CPU% MEM%  Command\n`+l.map(p=>`${lpad(p.pid,7)} ${rpad(p.user.slice(0,8),8)} ${lpad(p.cpu.toFixed(1),5)} ${lpad(p.mem.toFixed(1),4)}  ${p.cmd}`).join("\n")+"\n");
  if(io.tty)io.out(C("dim",`(${c} real es interactivo: F6 ordena, F9 mata el proceso elegido y q sale)`)+"\n");return 0});
O("jobs",function(a,io){this.procs.filter(p=>p.fondo).forEach((p,i)=>io.out(`[${i+1}]  Ejecutando              ${p.cmd} &\n`));return 0});

/* ----- texto ----- */
function reGrep(p,f){let src=p;if(!f.has("E")&&!f.has("P")){src=src.replace(/\\\|/g,"\u0000").replace(/\|/g,"\\|").replace(/\u0000/g,"|").replace(/\\\(/g,"\u0001").replace(/\\\)/g,"\u0002").replace(/\(/g,"\\(").replace(/\)/g,"\\)").replace(/\u0001/g,"(").replace(/\u0002/g,")").replace(/\\\+/g,"\u0003").replace(/\+/g,"\\+").replace(/\u0003/g,"+").replace(/\\\?/g,"\u0004").replace(/\?/g,"\\?").replace(/\u0004/g,"?")}
  if(f.has("F"))src=p.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");if(f.has("w"))src="\\b(?:"+src+")\\b";if(f.has("x"))src="^(?:"+src+")$";return new RegExp(src,f.has("i")?"gi":"g")}
O("grep egrep",function(a,io,c){
  const {f,v,resto}=this.opts(a,"e");if(c==="egrep")f.add("E");
  const pat=v.e!=null?v.e:resto.shift();if(pat==null){io.err("Modo de empleo: grep [OPCIÓN]... PATRONES [FICHERO]...\n");return 2}
  let re;try{re=reGrep(pat,f)}catch(e){io.err("grep: expresión regular no válida\n");return 2}
  let fuentes=[];let st=1,errs=0;
  if(f.has("r")||f.has("R")){const base=resto.length?resto:["."];for(const b of base){const r=this.acceder(b);if(r.err){io.err(`grep: ${b}: ${r.err}\n`);errs++;continue}
      const rec=(n,ruta)=>{if(n.t==="d"){if(!this.puede(n,4)||!this.puede(n,1)){io.err(`grep: ${ruta}: Permiso denegado\n`);errs++;return}Object.keys(n.c).sort().forEach(k=>rec(n.c[k],(ruta==="/"?"":ruta.replace(/\/$/,""))+"/"+k));return}
        if(n.bin||n.kb)return;if(!this.puede(n,4)){io.err(`grep: ${ruta}: Permiso denegado\n`);errs++;return}fuentes.push([ruta,this.leerNodo(n)])};rec(r.n,b)}}
  else if(!resto.length)fuentes=[[null,io.stdin||""]];
  else for(const p of resto){const r=this.textoDe([p],io,"grep");if(r.st){errs++;continue}fuentes.push([p,r.txt])}
  const conNombre=fuentes.length>1&&!f.has("h")||(f.has("r")||f.has("R"))&&!f.has("h");let out="";
  for(const [nom,txt] of fuentes){let cuenta=0;const ls=lineas(txt);let lst=[];
    ls.forEach((l,i)=>{re.lastIndex=0;const hit=re.test(l);if(hit!==f.has("v")){cuenta++;
      if(f.has("c")||f.has("l")||f.has("q"))return;
      let txtL=l;if(f.has("o")){re.lastIndex=0;const ms=l.match(re)||[];ms.forEach(m=>lst.push((conNombre?nom+":":"")+(f.has("n")?(i+1)+":":"")+m));return}
      if(io.tty&&!f.has("v")){re.lastIndex=0;txtL=l.replace(re,m=>C("hit",m))}
      lst.push((conNombre?(io.tty?C("fn",nom):nom)+":":"")+(f.has("n")?(io.tty?C("num",String(i+1)):String(i+1))+":":"")+txtL)}});
    if(cuenta)st=0;
    if(f.has("c"))out+=(conNombre?nom+":":"")+cuenta+"\n";else if(f.has("l")){if(cuenta)out+=nom+"\n"}else if(lst.length)out+=lst.join("\n")+"\n"}
  if(!f.has("q"))io.out(out);return errs&&st?2:st});
O("sort",function(a,io){const {f,v,resto}=this.opts(a,"kt");const r=this.textoDe(resto,io,"sort");if(r.st)return 2;let ls=lineas(r.txt);
  const col=v.k?parseInt(v.k,10):0;const sep=v.t;
  const clave=l=>{if(!col)return l;const pz=sep?l.split(sep):l.trim().split(/\s+/);return pz.slice(col-1).join(sep||" ")};
  const num=x=>{const m=String(x).trim().match(/^-?[\d.,]+/);return m?parseFloat(m[0].replace(",",".")):0};
  const hnum=x=>{const m=String(x).trim().match(/^([\d.,]+)([KMGT]?)/);if(!m)return 0;return parseFloat(m[1].replace(",","."))*({"":1,K:1e3,M:1e6,G:1e9,T:1e12}[m[2]])};
  ls.sort((x,y)=>{const a1=clave(x),b1=clave(y);if(f.has("n"))return num(a1)-num(b1)||x.localeCompare(y,"es");if(f.has("h"))return hnum(a1)-hnum(b1);return a1.localeCompare(b1,"es",{sensitivity:f.has("f")?"base":"variant"})});
  if(f.has("r"))ls.reverse();if(f.has("u"))ls=ls.filter((l,i)=>i===0||l!==ls[i-1]);io.out(ls.length?ls.join("\n")+"\n":"");return 0});
O("uniq",function(a,io){const {f,resto}=this.opts(a);const r=this.textoDe(resto,io,"uniq");const ls=lineas(r.txt);const g=[];
  ls.forEach(l=>{const k=f.has("i")?l.toLowerCase():l;if(g.length&&g[g.length-1].k===k)g[g.length-1].n++;else g.push({k,l,n:1})});
  let sel=g;if(f.has("d"))sel=g.filter(x=>x.n>1);if(f.has("u"))sel=g.filter(x=>x.n===1);
  io.out(sel.map(x=>f.has("c")?lpad(x.n,7)+" "+x.l:x.l).join("\n")+(sel.length?"\n":""));return 0});
O("cut",function(a,io){const {v,resto}=this.opts(a,"dfc");const r=this.textoDe(resto,io,"cut");
  if(!v.f&&!v.c){io.err("cut: debe especificar una lista de bytes, caracteres o campos\n");return 1}
  const rango=s=>{const out=new Set();s.split(",").forEach(p=>{const m=p.match(/^(\d*)-(\d*)$/);if(m){const i=+(m[1]||1),j=+(m[2]||99);for(let k=i;k<=j;k++)out.add(k)}else out.add(+p)});return [...out].sort((x,y)=>x-y)};
  const sep=v.d!=null?v.d:"\t";const campos=rango(v.f||v.c);
  io.out(lineas(r.txt).map(l=>{if(v.c)return campos.map(k=>l[k-1]||"").join("");if(!l.includes(sep))return l;const pz=l.split(sep);return campos.filter(k=>k<=pz.length).map(k=>pz[k-1]).join(sep)}).join("\n")+(r.txt?"\n":""));return 0});
O("tr",function(a,io){const {f,resto}=this.opts(a);const exp=s=>{s=s.replace(/\[:upper:\]/g,"A-Z").replace(/\[:lower:\]/g,"a-z").replace(/\[:digit:\]/g,"0-9").replace(/\[:space:\]/g," \t\n").replace(/\\n/g,"\n").replace(/\\t/g,"\t");let o="";for(let i=0;i<s.length;i++){if(s[i+1]==="-"&&s[i+2]){for(let c=s.charCodeAt(i);c<=s.charCodeAt(i+2);c++)o+=String.fromCharCode(c);i+=2}else o+=s[i]}return o};
  const A=exp(resto[0]||""),B=exp(resto[1]||"");let t=io.stdin||"";
  if(f.has("d"))t=[...t].filter(c=>!A.includes(c)).join("");else if(f.has("s")&&!B){let o="";for(const c of t){if(A.includes(c)&&o.endsWith(c))continue;o+=c}t=o}
  else t=[...t].map(c=>{const i=A.indexOf(c);return i<0?c:(B[Math.min(i,B.length-1)]||"")}).join("");io.out(t);return 0});
O("rev",function(a,io){const r=this.textoDe(a,io,"rev");io.out(lineas(r.txt).map(l=>[...l].reverse().join("")).join("\n")+"\n");return 0});
O("tac",function(a,io){const r=this.textoDe(a,io,"tac");io.out(lineas(r.txt).reverse().join("\n")+"\n");return 0});
O("nl",function(a,io){const r=this.textoDe(a,io,"nl");let k=0;io.out(lineas(r.txt).map(l=>l.trim()?lpad(++k,6)+"\t"+l:"").join("\n")+"\n");return 0});
O("tee",function(a,io){const {f,resto}=this.opts(a);const t=io.stdin||"";let st=0;for(const p of resto){const e=this.escribir(p,t,f.has("a")?"a":"w");if(e){io.err(`tee: ${p}: ${e}\n`);st=1}}io.out(t);return st});
O("xargs",function(a,io){const items=(io.stdin||"").split(/\s+/).filter(Boolean);const cmd=a.length?a:["echo"];if(!items.length)return 0;return this.lista(cmd.concat(items.map(x=>JSON.stringify(x))).join(" "),io)});
O("sed",function(a,io){
  const {f,v,resto}=this.opts(a,"e");let prog=v.e!=null?v.e:resto.shift();if(prog==null){io.err("Uso: sed [OPCIÓN]... {script} [archivo]...\n");return 1}
  const inPlace=f.has("i");const silencio=f.has("n");
  const partesSed=[];{let cur="",i=0;while(i<prog.length){const ch=prog[i];
      if(ch==="s"&&/^(\s*|.*[\d$\/]\s*|.*\/\s*)$/.test(cur)&&prog[i+1]&&!/[\w\s;]/.test(prog[i+1])){const d=prog[i+1];cur+="s"+d;i+=2;let n=0;while(i<prog.length&&n<2){if(prog[i]==="\\"){cur+=prog[i]+(prog[i+1]||"");i+=2;continue}if(prog[i]===d)n++;cur+=prog[i++]}continue}
      if(ch==="/"&&!cur.trim()){let j=i+1;while(j<prog.length&&prog[j]!=="/"){if(prog[j]==="\\")j++;j++}cur+=prog.slice(i,j+1);i=j+1;continue}
      if(ch===";"||ch==="\n"){if(cur.trim())partesSed.push(cur.trim());cur="";i++;continue}
      cur+=ch;i++}
    if(cur.trim())partesSed.push(cur.trim())}
  const cmds=partesSed.map(p=>{
    let dir=null,m;
    if((m=p.match(/^(\d+|\$)(?:,(\d+|\$))?(.*)$/))){dir={a:m[1],b:m[2]};p=m[3]}
    else if((m=p.match(/^\/((?:\\\/|[^\/])*)\/(.*)$/))){dir={re:new RegExp(m[1].replace(/\\\//g,"/"))};p=m[2]}
    p=p.trim();
    if(p.startsWith("s")){const d=p[1];const pz=[];let cur="",i=2;for(;i<p.length;i++){if(p[i]==="\\"&&p[i+1]===d){cur+=d;i++;continue}if(p[i]===d){pz.push(cur);cur="";if(pz.length===2){i++;break}continue}cur+=p[i]}
      const flags=p.slice(i);const src=pz[0].replace(/\\\(/g,"(").replace(/\\\)/g,")").replace(/\\\+/g,"+");
      return{dir,t:"s",re:new RegExp(src,(flags.includes("g")?"g":"")+(flags.includes("I")||flags.includes("i")?"i":"")),rep:pz[1].replace(/\\(\d)/g,"$$$1").replace(/&/g,"$$&"),p:flags.includes("p")}}
    return{dir,t:p[0]||"p",arg:p.slice(1).trim()}});
  const procesar=(txt)=>{const ls=lineas(txt);let out=[];
    ls.forEach((l,i)=>{let borrar=false,imp=0;
      for(const c of cmds){const d=c.dir;let ok=true;if(d){if(d.re)ok=d.re.test(l);else{const ai=d.a==="$"?ls.length:+d.a;const bi=d.b==null?ai:d.b==="$"?ls.length:+d.b;ok=i+1>=ai&&i+1<=bi}}
        if(!ok)continue;if(c.t==="s"){const n=l.replace(c.re,c.rep);if(n!==l&&c.p)imp++;l=n}else if(c.t==="d"){borrar=true;break}else if(c.t==="p")imp++;else if(c.t==="q"){out.push(l);return}}
      if(!borrar){for(let k=0;k<imp;k++)out.push(l);if(!silencio)out.push(l)}});
    return out.length?out.join("\n")+"\n":""};
  if(!resto.length){io.out(procesar(io.stdin||""));return 0}let st=0;
  for(const p of resto){const r=this.textoDe([p],io,"sed");if(r.st){st=1;continue}const n=procesar(r.txt);
    if(inPlace){const e=this.escribir(p,n);if(e){io.err(`sed: no se pudo abrir el archivo temporal ${p}: ${e}\n`);st=4}}else io.out(n)}return st});
O("awk",function(a,io){
  const {v,resto}=this.opts(a,"Fv");const prog=resto.shift();if(prog==null){io.err("uso: awk [-F sep] 'programa' archivo\n");return 2}
  const r=this.textoDe(resto,io,"awk");if(r.st)return 2;
  let fn;try{fn=compilarAwk(prog)}catch(e){io.err("awk: error de sintaxis: "+e.message+"\n");return 2}
  const FS=v.F!=null?(v.F==="\\t"?"\t":v.F):null;let out="";const env={};
  try{fn(lineas(r.txt),FS,s=>{out+=s+"\n"},env,s=>{out+=s})}catch(e){io.err("awk: "+e.message+"\n");return 2}io.out(out);return 0});
function compilarAwk(p){
  // traduce un subconjunto de awk a JavaScript: BEGIN{} patrón{acción} END{}
  const bloques=[];let i=0;p=p.trim();
  while(i<p.length){while(/\s/.test(p[i]))i++;if(i>=p.length)break;let pat="";while(i<p.length&&p[i]!=="{"){pat+=p[i++]}let acc=null;
    if(p[i]==="{"){let d=0,j=i;for(;j<p.length;j++){if(p[j]==="{")d++;else if(p[j]==="}"){d--;if(d===0)break}}acc=p.slice(i+1,j);i=j+1}
    bloques.push({pat:pat.trim(),acc})}
  const vars=new Set();
  const concat=x=>{const lits=[];let t=x.replace(/"(?:\\.|[^"\\])*"/g,m=>{lits.push(m);return "\u0001"+String.fromCharCode(0xE000+lits.length-1)+"\u0002"});
    t=t.replace(/([\w\])\u0002])\s*(?=\u0001)/g,"$1+").replace(/\u0002\s*(?=[\w$(])/g,"\u0002+").replace(/([\w\])])\s+(?=[\w$(])/g,"$1+");
    return t.replace(/\u0001(.)\u0002/g,(m,c)=>lits[c.charCodeAt(0)-0xE000])};
  const exprJS=e=>{let s=e.replace(/\$NF/g,"F[NF]").replace(/\$\(([^)]+)\)/g,"F[$1]").replace(/\$(\d+)/g,"F[$1]");
    s=s.replace(/(^|[^=!<>])=~\s*\/((?:\\\/|[^\/])*)\//g,"$1.match(/$2/)").replace(/!~\s*\/((?:\\\/|[^\/])*)\//g,".match(/$1/)==null");
    s=s.replace(/(^|[\s(!&|])\/((?:\\\/|[^\/])+)\//g,"$1/$2/.test(F[0])");
    s=s.replace(/\blength\(([^)]*)\)/g,"String($1).length").replace(/\blength\b/g,"F[0].length").replace(/\btoupper\(/g,"String.prototype.toUpperCase.call(").replace(/\btolower\(/g,"String.prototype.toLowerCase.call(");
    s=s.replace(/\bF\[(\d+)\]\s*(==|!=|>=|<=|>|<)\s*("[^"]*")/g,"F[$1]$2$3").replace(/([^=!<>])==([^=])/g,"$1===$2");
    return s};
  const accJS=a=>{if(a==null)return "out(F[0]);";return a.split(/;|\n/).map(st=>{st=st.trim();if(!st)return "";
      let m=st.match(/^printf\s*\(?\s*("[^"]*")\s*,?\s*(.*?)\)?$/);if(m)return `outp(${m[1]},[${exprJS(m[2])}]);`;
      m=st.match(/^print(?:\s+(.*)|\s*\((.*)\))?$/);if(m){m[1]=m[1]||m[2];const args=(m&&m[1].trim())||"";if(!args)return "out(F[0]);";
        const partes=[];let cur="",q=false,d=0;for(const c of args){if(c==='"')q=!q;if(!q&&c==="(")d++;if(!q&&c===")")d--;if(c===","&&!q&&d===0){partes.push(cur);cur="";continue}cur+=c}partes.push(cur);
        return "out(["+partes.map(x=>"("+exprJS(concat(x.trim()))+")").join(",")+"].join(OFS));"}
      let fk=st.match(/^for\s*\(\s*(\w+)\s+in\s+(\w+)\s*\)\s*(.*)$/);if(fk){vars.add(fk[1]);return `for(${fk[1]} in ${fk[2]}){${accJS(fk[3]||"print")}}`}
      let fi=st.match(/^if\s*\((.*?)\)\s*(.*)$/);if(fi)return `if(${exprJS(fi[1])}){${accJS(fi[2]||"print")}}`;
      const inc=st.match(/^([A-Za-z_]\w*(?:\[[^\]]+\])?)\s*([+\-*/])=\s*(.+)$/);if(inc)return `${exprJS(inc[1])}=Number(${exprJS(inc[1])}||0)${inc[2]}Number(${exprJS(inc[3])}||0);`;
      const pp=st.match(/^([A-Za-z_]\w*(?:\[[^\]]+\])?)(\+\+|--)$/);if(pp)return `${exprJS(pp[1])}=Number(${exprJS(pp[1])}||0)${pp[2][0]}1;`;
      return exprJS(st)+";"}).join("\n")};
  let cuerpo="",ini="",fin="";
  const todo=bloques.map(b=>(b.pat+" "+(b.acc||""))).join(" ");(todo.match(/\b[a-zA-Z_]\w*\b/g)||[]).forEach(w=>{if(!["print","printf","BEGIN","END","NR","NF","F","if","else","for","while","in","length","toupper","tolower","out","outp","OFS","FS","test","match","null","String","prototype","call","toUpperCase","toLowerCase","substr","split"].includes(w))vars.add(w)});
  for(const b of bloques){if(b.pat==="BEGIN")ini+=accJS(b.acc);else if(b.pat==="END")fin+=accJS(b.acc);else cuerpo+=`if(${b.pat?exprJS(b.pat):"true"}){${accJS(b.acc)}}\n`}
  const arrs=new Set((todo.match(/\b([A-Za-z_]\w*)\[/g)||[]).map(x=>x.slice(0,-1)));arrs.delete("F");
  const decl=[...vars].map(v=>arrs.has(v)?`var ${v}={};`:`var ${v}=0;`).join("");
  const src=`${decl}var OFS=" ",NR=0,NF=0,F=[];${ini}\nfor(const L of lineas){NR++;F=[L].concat(FS==null?L.trim().split(/\\s+/).filter(x=>x!==""):L.split(FS));F=F.map((x,i)=>i===0?x:(/^-?\\d+(\\.\\d+)?$/.test(x)?Number(x):x));NF=F.length-1;while(F.length<40)F.push("");\n${cuerpo}}\n${fin}`;
  if(typeof process!=="undefined"&&process.env.AWKDBG)console.log(src);
  const f=new Function("lineas","FS","out","env","outr","const outp=(fm,a)=>{let k=0;outr(fm.replace(/%(-?\\d*)(\\.\\d+)?([sdf])/g,(m,w,p,t)=>{let x=a[k++];if(t==='d')x=Math.trunc(x);if(t==='f')x=Number(x).toFixed(p?+p.slice(1):6);x=String(x);const n=parseInt(w,10);if(n)x=n<0?x.padEnd(-n):x.padStart(n);return x}))};"+src);
  return f;
}

/* ----- usuarios y permisos ----- */
O("sudo",function(a,io){
  if(!a.length){io.err("uso: sudo orden\n");return 1}
  if(this.user!=="root"&&!this.enGrupo("sudo")){io.err(`${this.user} no está en el archivo sudoers.\n`);this.log("sudo",`${this.user} : user NOT in sudoers ; COMMAND=${a.join(" ")}`,2);return 1}
  if(!this.sudoUsado&&this.user!=="root"){io.out(`[sudo] contraseña para ${this.user}: `+C("dim","(simulada: en tu equipo escribes tu contraseña y no se ven los caracteres)")+"\n");this.sudoUsado=true}
  this.log("sudo",`${this.user} : TTY=pts/0 ; PWD=${this.cwd} ; USER=root ; COMMAND=${a.join(" ")}`,5);
  if(a[0]==="-i"||a[0]==="-s"||(a[0]==="su"&&a.length<=2)){this.userStack.push({user:this.user,cwd:this.cwd});this.user="root";if(a[0]!=="-s")this.cwd="/root";return 0}
  if(a[0]==="-u"){const u=a[1];const prev=this.user;this.user=u;try{return this.correr(a.slice(2),io)}finally{this.user=prev}}
  if(a[0]==="!!"){a=this.expandir(this.hist[this.hist.length-2]||"true").args}
  const prev=this.user;this.user="root";let st;try{st=this.correr(a,io)}finally{if(this.user==="root")this.user=prev}return st});
O("su",function(a,io){const u=a.filter(x=>x!=="-"&&x!=="-l")[0]||"root";if(!this.users[u]){io.err(`su: el usuario ${u} no existe\n`);return 1}
  const entrar=()=>{this.userStack.push({user:this.user,cwd:this.cwd,snapU:u,snap:this.snap[u]});this.user=u;this.tomarSesion(u);if(a.includes("-")||a.includes("-l"))this.cwd=this.users[u].home;return 0};
  if(this.user==="root")return entrar();
  if(!this.users[u].pass){this.preguntar("Contraseña: ",true,(r,s)=>{s.err("su: Fallo de autenticación\n");if(u==="root")s.err(C("dim","(en Debian con sudo, root no tiene contraseña: usa sudo -i)")+"\n")},"",io);return 1}
  this.preguntar("Contraseña: ",true,(r,s)=>{if(r===this.users[u].pass){entrar()}else s.err("su: Fallo de autenticación\n")},this.users[u].pass,io);return 0});
O("adduser useradd",function(a,io,c){
  if(this.necesitaRoot(io,c,`${c}: Solo root puede añadir un usuario o un grupo al sistema.\n`))return 1;
  const {f,v,resto}=this.opts(a,"gGsd");
  if(c==="adduser"&&resto.length===2){const [u,g]=resto;if(!this.users[u]){io.err(`adduser: El usuario «${u}» no existe.\n`);return 1}if(!this.groups[g]){io.err(`adduser: El grupo «${g}» no existe.\n`);return 1}
    if(!this.groups[g].m.includes(u))this.groups[g].m.push(u);io.out(`Añadiendo al usuario «${u}» al grupo «${g}» ...\nHecho.\n`);return 0}
  const u=resto[0];if(!u){io.err(`${c}: Solo se puede indicar un nombre.\n`);return 1}
  if(!/^[a-z_][a-z0-9_-]*$/.test(u)){io.err(`${c}: Introduzca un nombre de usuario que se ajuste a la expresión regular configurada (minúsculas, sin espacios ni tildes).\n`);return 1}
  if(this.users[u]){io.err(`${c}: El usuario «${u}» ya existe.\n`);return 1}
  const uid=1000+Object.values(this.users).filter(x=>x.uid>=1000).length;
  const crear=(pass,nombre)=>{this.groups[u]={gid:uid,m:[]};this.users[u]={uid,gid:uid,home:"/home/"+u,shell:c==="useradd"&&!v.s?"/bin/sh":v.s||"/bin/bash",pass,nombre:nombre||""};
    if(v.G)v.G.split(",").forEach(g=>{if(this.groups[g])this.groups[g].m.push(u)});
    if(c==="adduser"||f.has("m")){this.mkdirp("/home/"+u);const h=this.nodo("/home/"+u);h.m=0o700;h.u=u;h.g=u;["bashrc","profile"].forEach(x=>{const o=this.nodo("/home/estudiante/."+x);if(o)this.escribirCrudo(`/home/${u}/.${x}`,o.d,0o644,u,u)})}
    this.log("useradd",`new user: name=${u}, UID=${uid}, GID=${uid}, home=/home/${u}, shell=/bin/bash`,6)};
  if(c==="useradd"){crear(null,"");if(!f.has("m"))io.err(C("dim","(useradd no crea la carpeta personal ni pone contraseña; en Debian se prefiere adduser)")+"\n");return 0}
  io.out(`info: Añadiendo el usuario «${u}» ...\ninfo: Seleccionando UID/GID de: 1000 - 59999 ...\ninfo: Añadiendo el nuevo grupo «${u}» (${uid}) ...\ninfo: Añadiendo el nuevo usuario «${u}» (${uid}) con grupo «${u} (${uid})» ...\ninfo: Creando el directorio personal «/home/${u}» ...\ninfo: Copiando los ficheros desde «/etc/skel» ...\n`);
  let p1=null;
  this.preguntar("Nueva contraseña: ",true,(r1,s)=>{p1=r1;this.preguntar("Vuelva a escribir la nueva contraseña: ",true,(r2,s2)=>{
      if(r1!==r2){s2.err("Las contraseñas no coinciden.\npasswd: Error de manipulación del testigo de autenticación\npasswd: no se ha cambiado la contraseña\n");s2.out(C("dim","(se creó el usuario sin contraseña; ponle una con sudo passwd "+u+")")+"\n");crear(null,"");return}
      s2.out("passwd: contraseña actualizada correctamente\nCambiando la información de usuario para "+u+"\nIntroduzca el nuevo valor, o presione INTRO para el predeterminado\n");
      this.preguntar("\tNombre completo []: ",false,(nom,s3)=>{s3.out("\tNúmero de habitación []: \n\tTeléfono del trabajo []: \n\tTeléfono de casa []: \n\tOtro []: \n");
        this.preguntar("¿Es correcta la información? [S/n] ",false,(ok,s4)=>{crear(r1,nom);s4.out(`info: Añadiendo el nuevo usuario «${u}» a los grupos complementarios «users» ...\n`);this.groups.users.m.push(u)},"S",s3)},"",s2)},r1,s)},"laboratorio",io);
  return 0});
O("deluser userdel",function(a,io,c){if(this.necesitaRoot(io,c,`${c}: Solo root puede eliminar usuarios.\n`))return 1;const {f,resto}=this.opts(a);const u=resto[0];
  if(f.has("--remove-home")||f.has("r")){}
  if(resto.length===2){const g=resto[1];if(this.groups[g]){this.groups[g].m=this.groups[g].m.filter(x=>x!==u);io.out(`Eliminando al usuario «${u}» del grupo «${g}» ...\nHecho.\n`);return 0}}
  if(!this.users[u]){io.err(`${c}: El usuario «${u}» no existe.\n`);return 2}if(u==="root"||u===this.user){io.err(`${c}: No es buena idea borrar ese usuario.\n`);return 1}
  delete this.users[u];delete this.groups[u];Object.values(this.groups).forEach(g=>g.m=g.m.filter(x=>x!==u));
  if(f.has("--remove-home")||f.has("r")){const h=this.nodo("/home");delete h.c[u];io.out(`info: Buscando archivos para guardar/eliminar ...\ninfo: Eliminando archivos ...\n`)}
  io.out(`info: Eliminando el usuario de sistema «${u}» ...\n`);return 0});
O("usermod",function(a,io){if(this.necesitaRoot(io,"usermod","usermod: Permiso denegado.\nusermod: no se puede bloquear /etc/passwd; inténtelo de nuevo más tarde.\n"))return 1;
  const {f,v,resto}=this.opts(a,"GgsdlL");const u=resto[0];if(!this.users[u]){io.err(`usermod: el usuario «${u}» no existe\n`);return 6}
  if(v.G){const gs=v.G.split(",");for(const g of gs)if(!this.groups[g]){io.err(`usermod: el grupo «${g}» no existe\n`);return 6}
    if(!f.has("a")){Object.values(this.groups).forEach(G=>G.m=G.m.filter(x=>x!==u));io.err(C("dim","(ojo: sin -a, usermod -G SACA al usuario de todos sus otros grupos)")+"\n")}
    gs.forEach(g=>{if(!this.groups[g].m.includes(u))this.groups[g].m.push(u)})}
  if(v.s)this.users[u].shell=v.s;return 0});
O("gpasswd",function(a,io){if(this.necesitaRoot(io,"gpasswd"))return 1;const {v,resto}=this.opts(a,"ad");if(v.a){const g=resto[0];this.groups[g].m.push(v.a);io.out(`Añadiendo al usuario ${v.a} al grupo ${g}\n`)}if(v.d){const g=resto[0];this.groups[g].m=this.groups[g].m.filter(x=>x!==v.d);io.out(`Eliminando al usuario ${v.d} del grupo ${g}\n`)}return 0});
O("groupadd addgroup",function(a,io,c){if(this.necesitaRoot(io,c,`${c}: Permiso denegado.\n`))return 1;const g=a.filter(x=>!x.startsWith("-"))[0];if(!g){io.err(`Uso: ${c} grupo\n`);return 2}if(this.groups[g]){io.err(`${c}: el grupo «${g}» ya existe\n`);return 9}
  const gid=1001+Object.values(this.groups).filter(x=>x.gid>1000).length+Object.keys(this.users).length;this.groups[g]={gid,m:[]};if(c==="addgroup")io.out(`info: Añadiendo el grupo «${g}» (GID ${gid}) ...\n`);return 0});
O("groupdel delgroup",function(a,io,c){if(this.necesitaRoot(io,c))return 1;const g=a[0];if(!this.groups[g]){io.err(`${c}: el grupo «${g}» no existe\n`);return 6}delete this.groups[g];return 0});
O("passwd",function(a,io){const u=a.filter(x=>!x.startsWith("-"))[0]||this.user;
  if(u!==this.user&&this.users[this.user].uid!==0){io.err(`passwd: Solo puede ver o modificar la información de la contraseña de ${this.user}.\n`);return 1}
  if(!this.users[u]){io.err(`passwd: el usuario «${u}» no existe\n`);return 1}
  if(a.includes("-l")){this.users[u].bloqueado=true;io.out(`passwd: información de caducidad de la contraseña cambiada.\n`);return 0}
  io.out(`Cambiando la contraseña de ${u}.\n`);
  const pedirNueva=s=>this.preguntar("Nueva contraseña: ",true,(r1,s1)=>{if(r1.length<4){s1.err("CONTRASEÑA INCORRECTA: es demasiado corta (menos de 4 caracteres)\npasswd: Error de manipulación del testigo de autenticación\npasswd: no se ha cambiado la contraseña\n");return}
    this.preguntar("Vuelva a escribir la nueva contraseña: ",true,(r2,s2)=>{if(r1!==r2){s2.err("Las contraseñas no coinciden.\npasswd: Error de manipulación del testigo de autenticación\npasswd: no se ha cambiado la contraseña\n");return}this.users[u].pass=r1;s2.out("passwd: contraseña actualizada correctamente\n")},r1,s1)},"laboratorio",s);
  if(this.users[this.user].uid!==0&&this.users[u].pass){this.preguntar("Contraseña actual: ",true,(r,s)=>{if(r!==this.users[u].pass){s.err("passwd: Error de autenticación\npasswd: no se ha cambiado la contraseña\n");s.err(C("dim","(la contraseña de estudiante en este laboratorio es: debian)")+"\n");return}pedirNueva(s)},this.users[u].pass,io)}
  else pedirNueva(io);return 0});
Shell.prototype.modoNuevo=function(m,modo,esDir){
  if(/^[0-7]{3,4}$/.test(modo))return parseInt(modo,8);
  let r=m;for(const parte of modo.split(",")){const mm=parte.match(/^([ugoa]*)([+\-=])([rwxXst]*)$/);if(!mm)return null;
    const quien=mm[1]||"a";let bits=0;for(const b of mm[3]){if(b==="r")bits|=4;if(b==="w")bits|=2;if(b==="x"||(b==="X"&&(esDir||m&0o111)))bits|=1}
    let mask=0,val=0;for(const q of quien==="a"?"ugo":quien){const sh=q==="u"?6:q==="g"?3:0;mask|=7<<sh;val|=bits<<sh}
    if(mm[3].includes("t")){if(mm[2]==="-")r&=~0o1000;else r|=0o1000}
    if(mm[2]==="+")r|=val;else if(mm[2]==="-")r&=~val;else r=(r&~mask)|val}
  return r};
O("chmod",function(a,io){const {f,resto}=this.opts(a.map(x=>/^-[rwx]+$/.test(x)?"\u0000"+x:x));const args=resto.map(x=>x.replace("\u0000",""));
  const modo=args.shift();if(!modo||!args.length){io.err(modo?`chmod: falta un operando después de «${modo}»\n`:"chmod: falta un operando\n");return 1}let st=0;
  for(const p of args){const r=this.acceder(p);if(r.err){io.err(`chmod: no se puede acceder a '${p}': ${r.err}\n`);st=1;continue}
    const aplicar=n=>{if(n.u!==this.user&&this.users[this.user].uid!==0){io.err(`chmod: cambiando los permisos de '${p}': Operación no permitida\n`);st=1;return}const nm=this.modoNuevo(n.m,modo,n.t==="d");if(nm==null){io.err(`chmod: modo no válido: «${modo}»\n`);st=1;return}n.m=nm;if(f.has("R")&&n.t==="d")Object.values(n.c).forEach(aplicar)};
    aplicar(r.n);if(f.has("v")&&!st)io.out(`el modo de '${p}' cambió a ${(r.n.m&0o7777).toString(8).padStart(4,"0")} (${modoTexto(r.n).slice(1)})\n`)}
  return st});
O("chown chgrp",function(a,io,c){const {f,resto}=this.opts(a);const spec=resto.shift();if(!spec||!resto.length){io.err(`${c}: falta un operando\n`);return 1}
  let [u,g]=c==="chgrp"?[null,spec]:spec.split(/[:.]/);if(u==="")u=null;
  if(u&&!this.users[u]){io.err(`${c}: usuario no válido: «${spec}»\n`);return 1}if(g&&!this.groups[g]){io.err(`${c}: grupo no válido: «${spec}»\n`);return 1}
  let st=0;for(const p of resto){const r=this.acceder(p);if(r.err){io.err(`${c}: no se puede acceder a '${p}': ${r.err}\n`);st=1;continue}
    if(this.users[this.user].uid!==0&&(u||!(r.n.u===this.user&&this.enGrupo(g)))){io.err(`${c}: cambiando el propietario de '${p}': Operación no permitida\n`);io.err(C("dim","(pista: cambiar de dueño requiere sudo)")+"\n");st=1;continue}
    const ap=n=>{if(u)n.u=u;if(g)n.g=g;if(f.has("R")&&n.t==="d")Object.values(n.c).forEach(ap)};ap(r.n)}return st});
O("newgrp",function(a,io){const g=a[0];if(!g||!this.groups[g]){io.err(`newgrp: el grupo «${g}» no existe\n`);return 1}if(!this.enGrupo(g,this.user,true)){io.err("Contraseña: \nnewgrp: contraseña incorrecta\n");return 1}
  this.userStack.push({user:this.user,cwd:this.cwd,snapU:this.user,snap:this.snap[this.user]});this.tomarSesion(this.user);io.out(C("dim","(newgrp abre una shell nueva que ya conoce el grupo "+g+"; exit vuelve a la anterior)")+"\n");return 0});
O("umask",function(a,io){io.out("0022\n");return 0});
O("w who",function(a,io,c){if(c==="who"){io.out(`${rpad(this.users[this.userStack[0]?.user||this.user]?"estudiante":"",9)}pts/0        2026-12-05 07:13 (192.168.1.20)\n`);return 0}io.out(` ${hora(this.t)} up 47 min,  1 user,  load average: 0,08, 0,05, 0,01\nUSUARIO  TTY      DE               LOGIN@   IDLE   JCPU   PCPU  QUÉ\nestudian pts/0    192.168.1.20     07:13    0.00s  0.04s  0.00s w\n`);return 0});
O("last",function(a,io){io.out("estudian pts/0        192.168.1.20     Sat Dec  5 07:13   still logged in\nreboot   system boot  6.12.48+deb13-am Sat Dec  5 07:12   still running\n\nwtmp begins Sat Nov 15 09:58:02 2026\n");return 0});

/* ----- paquetes ----- */
Shell.prototype.dependientes=function(p){return (REPO[p].deps||[]).filter(d=>!this.pkgs[d])};
O("apt apt-get",function(a,io,c){
  const sub=a[0];const {f,resto}=this.opts(a.slice(1));const si=f.has("y")||f.has("--yes")||f.has("--assume-yes");
  const raiz=()=>{if(this.users[this.user].uid!==0){io.err("E: No se pudo abrir el fichero de bloqueo «/var/lib/dpkg/lock-frontend» - open (13: Permiso denegado)\nE: No se pudo bloquear el directorio de administración (/var/lib/dpkg/), ¿es «root»?\n");io.err(C("dim","(pista: instalar o actualizar requiere sudo)")+"\n");return false}return true};
  if(c==="apt"&&!io.tty&&sub!=="list"&&sub!=="search"&&sub!=="show"&&sub!=="policy")io.err("\nWARNING: apt does not have a stable CLI interface. Use with caution in scripts.\n\n");
  switch(sub){
  case "update":{if(this.users[this.user].uid!==0){io.err("Leyendo lista de paquetes... Hecho\nE: No se pudo abrir el fichero de bloqueo /var/lib/apt/lists/lock - open (13: Permiso denegado)\nE: No se pudo bloquear el directorio /var/lib/apt/lists/\n");io.err(C("dim","(pista: sudo apt update)")+"\n");return 100}
    if(!this.net.up){io.out("Ign:1 http://deb.debian.org/debian trixie InRelease\nErr:1 http://deb.debian.org/debian trixie InRelease\n  No se pudo resolver «deb.debian.org»\n");io.err("W: Fallo al obtener http://deb.debian.org/debian/dists/trixie/InRelease  No se pudo resolver «deb.debian.org»\n");return 100}
    io.out("Obj:1 http://deb.debian.org/debian trixie InRelease\nDes:2 http://security.debian.org/debian-security trixie-security InRelease [43,4 kB]\nDes:3 http://deb.debian.org/debian trixie-updates InRelease [47,3 kB]\nDes:4 http://security.debian.org/debian-security trixie-security/main amd64 Packages [61,7 kB]\nDescargados 152 kB en 1s (118 kB/s)\nLeyendo lista de paquetes... Hecho\nCreando árbol de dependencias... Hecho\nLeyendo la información de estado... Hecho\n");
    this.aptUpdated=true;this.upgradable={};for(const p in ACTUALIZABLES)if(this.pkgs[p]&&this.pkgs[p].v!==ACTUALIZABLES[p])this.upgradable[p]=ACTUALIZABLES[p];
    const n=Object.keys(this.upgradable).length;io.out(n?`Se pueden actualizar ${n} paquetes. Ejecute «apt list --upgradable» para verlos.\n`:"Todos los paquetes están actualizados.\n");return 0}
  case "upgrade":case "full-upgrade":case "dist-upgrade":{if(!raiz())return 100;const l=Object.keys(this.upgradable);
    io.out("Leyendo lista de paquetes... Hecho\nCreando árbol de dependencias... Hecho\nLeyendo la información de estado... Hecho\nCalculando la actualización... Hecho\n");
    if(!l.length){io.out("0 actualizados, 0 nuevos se instalarán, 0 para eliminar y 0 no actualizados.\n");if(!this.aptUpdated)io.out(C("dim","(pista: primero sudo apt update para saber qué hay nuevo)")+"\n");return 0}
    io.out("Se actualizarán los siguientes paquetes:\n  "+l.join(" ")+`\n${l.length} actualizados, 0 nuevos se instalarán, 0 para eliminar y 0 no actualizados.\nSe necesita descargar 2.384 kB de archivos.\n`);
    const hacer=(r,s)=>{if(/^n/i.test(r)){s.out("Abortado.\n");return}l.forEach((p,i)=>s.out(`Des:${i+1} http://deb.debian.org/debian trixie/main amd64 ${p} amd64 ${this.upgradable[p]} [${Math.round(REPO[p].kb/8)} kB]\n`));
      l.forEach(p=>{s.out(`Preparando para desempaquetar .../${p}_${this.upgradable[p]}_amd64.deb ...\nDesempaquetando ${p} (${this.upgradable[p]}) sobre (${this.pkgs[p].v}) ...\nConfigurando ${p} (${this.upgradable[p]}) ...\n`);this.pkgs[p].v=this.upgradable[p]});this.upgradable={};
      this.escribir("/var/log/apt/history.log",`\nStart-Date: ${fechaCorta(this.t)}\nCommandline: apt upgrade\nUpgrade: ${l.join(", ")}\nEnd-Date: ${fechaCorta(this.t+9000)}\n`,"a","root")};
    if(si){hacer("S",io)}else this.preguntar("¿Desea continuar? [S/n] ",false,hacer,"S",io);return 0}
  case "install":case "reinstall":{if(!raiz())return 100;if(!resto.length){io.out("0 actualizados, 0 nuevos se instalarán, 0 para eliminar y 0 no actualizados.\n");return 0}
    io.out("Leyendo lista de paquetes... Hecho\nCreando árbol de dependencias... Hecho\nLeyendo la información de estado... Hecho\n");
    const nuevos=[],deps=[];for(const p of resto){if(!REPO[p]){io.err(`E: No se ha podido localizar el paquete ${p}\n`);const pz=Object.keys(REPO).filter(k=>k.includes(p.slice(0,3)));if(pz.length)io.err(C("dim",`(¿quizás: ${pz.slice(0,3).join(", ")}?  Busca con apt search ${p})`)+"\n");return 100}
      if(this.pkgs[p]&&sub==="install"){io.out(`${p} ya está en su versión más reciente (${this.pkgs[p].v}).\n`);if(this.pkgs[p].auto){this.pkgs[p].auto=false;io.out(`fijado ${p} como instalado manualmente.\n`)}continue}
      nuevos.push(p);this.dependientes(p).forEach(d=>{if(!deps.includes(d))deps.push(d)})}
    if(!nuevos.length){io.out("0 actualizados, 0 nuevos se instalarán, 0 para eliminar y 0 no actualizados.\n");return 0}
    const todos=deps.concat(nuevos);const kb=todos.reduce((s,p)=>s+REPO[p].kb,0);
    if(deps.length)io.out("Se instalarán los siguientes paquetes adicionales:\n  "+deps.join(" ")+"\n");
    io.out("Se instalarán los siguientes paquetes NUEVOS:\n  "+todos.join(" ")+`\n0 actualizados, ${todos.length} nuevos se instalarán, 0 para eliminar y ${Object.keys(this.upgradable).length} no actualizados.\nSe necesita descargar ${Math.round(kb/3).toLocaleString("es-CO")} kB de archivos.\nSe utilizarán ${(kb/1024).toFixed(1).replace(".",",")} MB de espacio de disco adicional después de esta operación.\n`);
    const hacer=(r,s)=>{if(/^n/i.test(r)){s.out("Abortado.\n");return}
      todos.forEach((p,i)=>s.out(`Des:${i+1} http://deb.debian.org/debian trixie/main amd64 ${p} amd64 ${REPO[p].v} [${Math.round(REPO[p].kb/3)} kB]\n`));
      s.out(`Descargados ${Math.round(kb/3).toLocaleString("es-CO")} kB en 1s\n`);
      todos.forEach(p=>{s.out(`Seleccionando el paquete ${p} previamente no seleccionado.\nDesempaquetando ${p} (${REPO[p].v}) ...\n`)});
      todos.forEach(p=>{this.pkgs[p]={v:REPO[p].v,auto:deps.includes(p)};s.out(`Configurando ${p} (${REPO[p].v}) ...\n`);
        if(REPO[p].svc){const sv=REPO[p].svc;if(!this.svcs[sv]){this.instalarServicio(sv);s.out(`Created symlink '/etc/systemd/system/multi-user.target.wants/${sv}.service' → '/usr/lib/systemd/system/${sv}.service'.\n`)}}
        if(p==="nginx")this.prepararNginx();if(p==="ufw"){this.ufw.installed=true;this.escribirCrudo("/etc/default/ufw","IPV6=yes\nDEFAULT_INPUT_POLICY=\"DROP\"\nDEFAULT_OUTPUT_POLICY=\"ACCEPT\"\n")}});
      this.syncBins();s.out("Procesando disparadores para man-db (2.13.1-1) ...\n");
      this.escribir("/var/log/apt/history.log",`\nStart-Date: ${fechaCorta(this.t)}\nCommandline: apt install ${resto.join(" ")}\nInstall: ${todos.map(p=>p+":amd64 ("+REPO[p].v+(deps.includes(p)?", automatic":"")+")").join(", ")}\nEnd-Date: ${fechaCorta(this.t+8000)}\n`,"a","root")};
    if(si||!deps.length)hacer("S",io);else this.preguntar("¿Desea continuar? [S/n] ",false,hacer,"S",io);return 0}
  case "remove":case "purge":{if(!raiz())return 100;const quitar=[];for(const p of resto){if(!this.pkgs[p]){io.out(`El paquete «${p}» no está instalado, así que no se eliminará\n`);continue}
      if(["bash","coreutils","systemd","apt","sudo"].includes(p)){io.err(`E: Está intentando eliminar un paquete esencial (${p}). El laboratorio no te deja romperlo así.\n`);return 100}quitar.push(p)}
    if(!quitar.length){io.out("0 actualizados, 0 nuevos se instalarán, 0 para eliminar y 0 no actualizados.\n");return 0}
    io.out("Leyendo lista de paquetes... Hecho\nCreando árbol de dependencias... Hecho\n");
    const huerf=Object.keys(this.pkgs).filter(k=>this.pkgs[k].auto&&!Object.keys(this.pkgs).some(o=>!quitar.includes(o)&&o!==k&&(REPO[o].deps||[]).includes(k)));
    if(huerf.length)io.out("Los paquetes indicados a continuación se instalaron de forma automática y ya no son necesarios.\n  "+huerf.join(" ")+"\nUtilice «sudo apt autoremove» para eliminarlos.\n");
    io.out("Los siguientes paquetes se ELIMINARÁN:\n  "+quitar.map(p=>p+(sub==="purge"?"*":"")).join(" ")+`\n0 actualizados, 0 nuevos se instalarán, ${quitar.length} para eliminar y 0 no actualizados.\n`);
    const hacer=(r,s)=>{if(/^n/i.test(r)){s.out("Abortado.\n");return}
      quitar.forEach(p=>{s.out(`Eliminando ${p} (${this.pkgs[p].v}) ...\n`);if(sub==="purge")s.out(`Purgando ficheros de configuración de ${p} (${this.pkgs[p].v}) ...\n`);delete this.pkgs[p];const sv=REPO[p].svc;if(sv&&this.svcs[sv]){this.detener(sv);delete this.svcs[sv]}
        if(p==="nginx"&&sub==="purge"){const e=this.nodo("/etc");delete e.c.nginx}if(p==="ufw"){this.ufw={installed:false,active:false,rules:[],defIn:"deny",defOut:"allow"}}
        if(p==="network-manager")this.net.up=false});this.syncBins()};
    if(si)hacer("S",io);else this.preguntar("¿Desea continuar? [S/n] ",false,hacer,"S",io);return 0}
  case "autoremove":{if(!raiz())return 100;const h=Object.keys(this.pkgs).filter(k=>this.pkgs[k].auto&&!Object.keys(this.pkgs).some(o=>o!==k&&(REPO[o].deps||[]).includes(k)));
    io.out("Leyendo lista de paquetes... Hecho\nCreando árbol de dependencias... Hecho\n");if(!h.length){io.out("0 actualizados, 0 nuevos se instalarán, 0 para eliminar y 0 no actualizados.\n");return 0}
    io.out("Los siguientes paquetes se ELIMINARÁN:\n  "+h.join(" ")+`\n0 actualizados, 0 nuevos se instalarán, ${h.length} para eliminar y 0 no actualizados.\n`);
    const hacer=(r,s)=>{if(/^n/i.test(r)){s.out("Abortado.\n");return}h.forEach(p=>{s.out(`Eliminando ${p} (${this.pkgs[p].v}) ...\n`);delete this.pkgs[p]})};
    if(si)hacer("S",io);else this.preguntar("¿Desea continuar? [S/n] ",false,hacer,"S",io);return 0}
  case "search":{const q=(resto[0]||"").toLowerCase();if(!q){io.err("E: Debe proporcionar al menos un patrón de búsqueda\n");return 100}io.out("Ordenando... Hecho\nBúsqueda en todo el texto... Hecho\n");
    Object.keys(REPO).filter(p=>!REPO[p].lib&&(p.includes(q)||REPO[p].d.toLowerCase().includes(q))).forEach(p=>io.out(`${io.tty?C("ok",p):p}/stable ${REPO[p].v} amd64${this.pkgs[p]?" [instalado]":""}\n  ${REPO[p].d}\n\n`));return 0}
  case "show":{const p=resto[0];if(!REPO[p]){io.err(`E: No se encontró ningún paquete «${p}»\n`);return 100}
    io.out(`Package: ${p}\nVersion: ${REPO[p].v}\nPriority: optional\nSection: ${REPO[p].svc?"net":"utils"}\nInstalled-Size: ${REPO[p].kb.toLocaleString("es-CO")} kB\nDepends: ${(REPO[p].deps||["libc6"]).join(", ")}\nDescription: ${REPO[p].d}\nEstado: ${this.pkgs[p]?"instalado":"no instalado"}\n\n`);return 0}
  case "list":{if(f.has("--upgradable")){io.out("Listando... Hecho\n");Object.keys(this.upgradable).forEach(p=>io.out(`${p}/trixie-security ${this.upgradable[p]} amd64 [actualizable desde: ${this.pkgs[p].v}]\n`));return 0}
    io.out("Listando... Hecho\n");const ls=f.has("--installed")?Object.keys(this.pkgs):Object.keys(REPO);ls.sort().filter(p=>!resto[0]||globRe(resto[0]).test(p)).forEach(p=>io.out(`${p}/stable,now ${REPO[p].v} amd64${this.pkgs[p]?(this.pkgs[p].auto?" [instalado, automático]":" [instalado]"):""}\n`));return 0}
  case "policy":{const p=resto[0];if(!REPO[p])return 0;io.out(`${p}:\n  Instalados: ${this.pkgs[p]?this.pkgs[p].v:"(ninguno)"}\n  Candidato:  ${this.upgradable[p]||REPO[p].v}\n`);return 0}
  case "clean":case "autoclean":return 0;
  default:io.err(sub?`E: Operación ${sub} no válida\n`:`apt 3.0.3 (amd64)\nUso: apt [opciones] orden\n\nÓrdenes más usadas:\n  list, search, show, install, remove, purge, autoremove, update, upgrade, full-upgrade\n`);return sub?100:1}
});
O("dpkg",function(a,io){const {f,resto}=this.opts(a);
  if(f.has("l")){io.out("Deseado=desconocido(U)/Instalar(I)/eliminaR(R)/Purgar(P)/retener(H)\n| Estado=No/Inst/ficheros-Conf/desempaqUetado/medio-conF/medio-inst(H)\n||/ Nombre                 Versión              Arquitectura Descripción\n+++-======================-====================-============-=====================================\n");
    Object.keys(this.pkgs).sort().filter(p=>!resto[0]||globRe(resto[0]).test(p)).forEach(p=>io.out(`ii  ${rpad(p,22)} ${rpad(this.pkgs[p].v,20)} amd64        ${REPO[p].d.slice(0,40)}\n`));return 0}
  if(f.has("L")){const p=resto[0];if(!this.pkgs[p]){io.err(`dpkg-query: el paquete «${p}» no está instalado\n`);return 1}io.out(["/.","/usr","/usr/share/doc/"+p].concat(REPO[p].bins.map(b=>"/usr/bin/"+b)).join("\n")+"\n");return 0}
  if(f.has("S")){const q=resto[0];for(const p in this.pkgs)if(REPO[p].bins.some(b=>q.endsWith("/"+b)||q===b)){io.out(`${p}: /usr/bin/${q.split("/").pop()}\n`);return 0}io.err(`dpkg-query: no se encontró ninguna ruta que coincida con el patrón ${q}\n`);return 1}
  io.err("dpkg: se necesita una opción (-l, -L, -S)\n");return 2});

/* ----- systemd ----- */
Shell.prototype.unidad=function(n){return (n||"").replace(/\.service$/,"")};
Shell.prototype.leerUnidades=function(){const dir=this.nodo("/etc/systemd/system");if(!dir)return;
  for(const k in dir.c){if(!k.endsWith(".service")||dir.c[k].t!=="f")continue;const nom=k.replace(/\.service$/,"");const txt=this.leerNodo(dir.c[k]);
    const get=re=>{const m=txt.match(re);return m?m[1].trim():null};const s=this.svcs[nom]||{active:false,enabled:false,custom:true};
    Object.assign(s,{custom:true,d:get(/^Description=(.*)$/m)||nom+".service",exec:get(/^ExecStart=(.*)$/m),user:get(/^User=(.*)$/m)||"root",restart:get(/^Restart=(.*)$/m)||"no",wanted:get(/^WantedBy=(.*)$/m),archivo:"/etc/systemd/system/"+k,texto:txt});
    if(!this.svcs[nom])this.svcs[nom]=s}};
O("systemctl",function(a,io){
  const {f,resto}=this.opts(a);const sub=resto[0]||"list-units";const nom=this.unidad(resto[1]);
  const priv=["start","stop","restart","reload","enable","disable","daemon-reload","mask","unmask","reboot","poweroff","set-default","kill"];
  if(priv.includes(sub)&&this.users[this.user].uid!==0){io.err(`Failed to ${sub} ${resto[1]?resto[1]+(resto[1].includes(".")?"":".service"):""}: Access denied\nSee system logs and 'systemctl status ${resto[1]||""}' for details.\n`);io.err(C("dim","(pista: controlar servicios requiere sudo)")+"\n");return 1}
  const existe=n=>{if(this.svcs[n])return true;if(this.nodo(`/etc/systemd/system/${n}.service`)&&!this.svcs[n]){return "recargar"}return false};
  const noExiste=()=>{const e=existe(nom);if(e===true)return false;if(e==="recargar"){io.err(`Failed to ${sub} ${nom}.service: Unit ${nom}.service not found.\n`);io.err(C("dim","(pista: creaste el archivo de la unidad pero systemd aún no lo sabe: sudo systemctl daemon-reload)")+"\n");return true}io.err(`Failed to ${sub} ${nom}.service: Unit ${nom}.service not found.\n`);return true};
  const fallido=s=>s.failed;
  switch(sub){
  case "daemon-reload":this.leerUnidades();this.log("systemd","Reloading requested from client PID "+this.nextPid+" ('systemctl')",6,undefined,"systemd");return 0;
  case "start":case "restart":case "reload":{if(!nom){io.err(`Too few arguments.\n`);return 1}if(noExiste())return 5;const s=this.svcs[nom];
    if(sub!=="start")this.detener(nom);
    if(s.custom&&s.archivo){const n=this.nodo(s.archivo);if(n&&this.leerNodo(n)!==s.texto)io.err(`Warning: The unit file, source configuration file or drop-ins of ${nom}.service changed on disk. Run 'systemctl daemon-reload' to reload units.\n`)}
    if(nom==="ssh"&&this.sshdErr()){s.active=false;s.failed=true;this.procs=this.procs.filter(p=>p.svc!=="ssh");this.sshdErr().trim().split("\n").forEach(l=>this.log("ssh",l,3,undefined,"sshd"));io.err(`Job for ssh.service failed because the control process exited with error code.\nSee "systemctl status ssh.service" and "journalctl -xeu ssh.service" for details.\n`);return 1}
    if(nom==="nginx"&&!this.nginxOk()){s.active=false;s.failed=true;this.procs=this.procs.filter(p=>p.svc!=="nginx");this.log("nginx",'nginx: [emerg] unexpected "}" in /etc/nginx/sites-enabled/default',3);io.err(`Job for nginx.service failed because the control process exited with error code.\nSee "systemctl status nginx.service" and "journalctl -xeu nginx.service" for details.\n`);return 1}
    if(!this.arrancar(nom)){io.err(`Job for ${nom}.service failed because the control process exited with error code.\nSee "systemctl status ${nom}.service" and "journalctl -xeu ${nom}.service" for details.\n`);return 1}return 0}
  case "stop":{if(noExiste())return 5;this.detener(nom);return 0}
  case "enable":case "disable":{if(noExiste())return 5;const s=this.svcs[nom];const now=f.has("--now");
    if(sub==="enable"){if(s.custom&&!s.wanted){io.err(`The unit files have no installation config (WantedBy=, RequiredBy=, Also=,\nAlias= settings in the [Install] section, and DefaultInstance= for template\nunits). This means they are not meant to be enabled or disabled using systemctl.\n`);io.err(C("dim","(pista: agrega al final del archivo:  [Install]  y  WantedBy=multi-user.target)")+"\n");return 1}
      if(!s.enabled)io.out(`Created symlink '/etc/systemd/system/${s.wanted||"multi-user.target"}.wants/${nom}.service' → '${s.archivo||"/usr/lib/systemd/system/"+nom+".service"}'.\n`);s.enabled=true;if(now)this.arrancar(nom)}
    else{if(s.enabled)io.out(`Removed '/etc/systemd/system/multi-user.target.wants/${nom}.service'.\n`);s.enabled=false;if(now)this.detener(nom)}return 0}
  case "is-active":{const s=this.svcs[nom];const v=!s?"inactive":s.active?"active":s.failed?"failed":"inactive";io.out(v+"\n");return v==="active"?0:3}
  case "is-enabled":{const s=this.svcs[nom];if(!s){io.err(`Failed to get unit file state for ${nom}.service: No such file or directory\n`);return 1}const v=s.static?"static":s.enabled?"enabled":"disabled";io.out(v+"\n");return s.enabled?0:1}
  case "is-failed":{const s=this.svcs[nom];io.out((s&&s.failed?"failed":"active")+"\n");return s&&s.failed?0:1}
  case "status":{
    if(!nom){io.out(`● ${this.host}\n    State: ${Object.values(this.svcs).some(fallido)?"degraded":"running"}\n    Units: 243 loaded (incl. loaded aliases)\n     Jobs: 0 queued\n   Failed: ${Object.values(this.svcs).filter(fallido).length} units\n    Since: ${fechaCorta(T0-47*60000)}\n`);return 0}
    if(!this.svcs[nom]){if(existe(nom)==="recargar"){io.err(`Unit ${nom}.service could not be found.\n`);io.err(C("dim","(pista: sudo systemctl daemon-reload)")+"\n");return 4}io.err(`Unit ${nom}.service could not be found.\n`);return 4}
    const s=this.svcs[nom];const est=s.active?(io.tty?C("ok","active (running)"):"active (running)"):s.failed?(io.tty?C("mal","failed"):"failed")+" (Result: exit-code)":"inactive (dead)";
    const punto=s.active?(io.tty?C("ok","●"):"●"):s.failed?(io.tty?C("mal","×"):"×"):"○";
    let t=`${punto} ${nom}.service - ${s.d}\n     Loaded: loaded (${s.archivo||"/usr/lib/systemd/system/"+nom+".service"}; ${s.static?"static":s.enabled?"enabled":"disabled"}; preset: enabled)\n     Active: ${est}${s.active?" since "+fechaLarga(s.since||T0)+"; "+Math.max(1,Math.round(((this.t-(s.since||T0))/60000)))+"min ago":""}\n`;
    if(s.active){const ps=this.procs.filter(p=>p.svc===nom);t+=`   Main PID: ${s.pid} (${(s.exec||"").split(" ")[0].split("/").pop()})\n      Tasks: ${ps.length}\n     Memory: ${(ps.reduce((x,p)=>x+p.mem*39,0)).toFixed(1)}M\n        CPU: 41ms\n     CGroup: /system.slice/${nom}.service\n`+ps.map((p,i)=>`             ${i===ps.length-1?"└─":"├─"}${p.pid} ${p.cmd}`).join("\n")+"\n"}
    const lg=this.journal.filter(e=>e.unit===nom||(e.ident==="systemd"&&e.msg.includes(nom+".service"))).slice(-6);
    if(lg.length)t+="\n"+lg.map(e=>`${fechaCorta(e.t)} ${this.host} ${e.ident}[${e.ident==="systemd"?1:e.pid||s.pid||900}]: ${e.prio<=3&&io.tty?C("mal",e.msg):e.msg}`).join("\n")+"\n";
    io.out(t);return s.active?0:3}
  case "list-units":case "list-unit-files":{const ls=Object.entries(this.svcs).filter(([k,s])=>sub==="list-unit-files"||s.active||s.failed||f.has("a")||f.has("--all"));
    if(sub==="list-unit-files"){io.out("UNIT FILE                     STATE    PRESET\n"+ls.map(([k,s])=>`${rpad(k+".service",29)} ${rpad(s.static?"static":s.enabled?"enabled":"disabled",8)} enabled`).join("\n")+`\n\n${ls.length} unit files listed.\n`);return 0}
    io.out("  UNIT                          LOAD   ACTIVE SUB     DESCRIPTION\n"+ls.map(([k,s])=>`${s.failed?(io.tty?C("mal","●"):"●"):" "} ${rpad(k+".service",29)} loaded ${rpad(s.active?"active":s.failed?"failed":"inactive",6)} ${rpad(s.active?"running":s.failed?"failed":"dead",7)} ${s.d}`).join("\n")+`\n\nLegend: LOAD → ¿se leyó bien la unidad?  ACTIVE → estado general  SUB → estado detallado\n${ls.length} loaded units listed.\n`);return 0}
  case "list-timers":io.out("NEXT                        LEFT LAST                        PASSED UNIT                 ACTIVATES\nsat 2026-12-06 00:00:00 -05 15h  fri 2026-12-05 00:00:01 -05 8h ago dpkg-db-backup.timer dpkg-db-backup.service\nsat 2026-12-05 09:39:00 -05 39min sat 2026-12-05 07:39:12 -05 20min apt-daily.timer     apt-daily.service\n\n2 timers listed.\n");return 0;
  case "--failed":case "list-failed":{const l=Object.entries(this.svcs).filter(([k,s])=>s.failed);io.out("  UNIT  LOAD   ACTIVE SUB    DESCRIPTION\n"+l.map(([k,s])=>`● ${k}.service loaded failed failed ${s.d}`).join("\n")+`\n\n${l.length} loaded units listed.\n`);return 0}
  case "reboot":case "poweroff":io.out(C("dim","(el laboratorio no se apaga; en tu equipo esto "+(sub==="reboot"?"reinicia":"apaga")+" la máquina)")+"\n");return 0;
  case "get-default":io.out((this.target||"graphical.target")+"\n");return 0;
  case "set-default":{this.target=resto[1];io.out(`Removed '/etc/systemd/system/default.target'.\nCreated symlink '/etc/systemd/system/default.target' → '/usr/lib/systemd/system/${resto[1]}'.\n`);return 0}
  case "cat":{const s=this.svcs[nom];if(!s){io.err(`No files found for ${nom}.service.\n`);return 1}io.out(`# ${s.archivo||"/usr/lib/systemd/system/"+nom+".service"}\n`+(s.texto||`[Unit]\nDescription=${s.d}\nAfter=network.target\n\n[Service]\nExecStart=${s.exec}\nRestart=${s.restart||"on-failure"}\n\n[Install]\nWantedBy=multi-user.target\n`));return 0}
  default:io.err(`Unknown command verb '${sub}'.\n`);return 1}
});
O("service",function(a,io){return this.correr(["systemctl",a[1]||"status",a[0]],io)});
O("journalctl",function(a,io){
  const {f,v,resto}=this.opts(a,"unp");
  if(this.users[this.user].uid!==0&&!this.enGrupo("adm")&&!this.enGrupo("systemd_journal")){io.out("Hint: You are currently not seeing messages from other users and the system.\n      Users in groups 'adm', 'systemd-journal' can see all messages.\n");return 0}
  let l=this.journal.slice();const unit=v.u?this.unidad(v.u):null;
  if(unit)l=l.filter(e=>e.unit===unit||(e.ident==="systemd"&&e.msg.includes(unit+".service")));
  if(v.p){const P={emerg:0,alert:1,crit:2,err:3,warning:4,notice:5,info:6,debug:7};const lim=P[v.p]!=null?P[v.p]:+v.p;l=l.filter(e=>e.prio<=lim)}
  const ex=f.has("x")||f.has("e");
  if(v.n!=null||f.has("e"))l=l.slice(-(+v.n||(f.has("e")?20:10)));
  if(f.has("r"))l.reverse();
  if(!l.length){io.out("-- No entries --\n");return 0}
  io.out(l.map(e=>{const ln=`${fechaCorta(e.t)} ${this.host} ${e.ident}[${e.ident==="systemd"?1:e.ident==="kernel"?0:e.pid||(this.svcs[e.unit]&&this.svcs[e.unit].pid)||900}]: ${e.msg}`;return io.tty&&e.prio<=3?C("mal",ln):io.tty&&e.prio===4?C("warn",ln):ln}).join("\n")+"\n");
  if(f.has("f")&&io.tty)io.out(C("dim","(con -f se queda esperando registros nuevos; en tu equipo sales con Ctrl+C)")+"\n");return 0});
O("logger",function(a,io){const {v,resto}=this.opts(a,"tp");this.log(v.t||this.user,resto.join(" "),6,undefined,v.t||this.user);return 0});

/* ----- red ----- */
O("ip",function(a,io){const sub=(a[0]||"").replace(/^-[0-9a-z]+$/,"");const s=a.filter(x=>!x.startsWith("-"))[0]||"";
  if(/^a(ddr(ess)?)?$/.test(s)){const up=this.net.up;
    io.out(`1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000\n    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00\n    inet 127.0.0.1/8 scope host lo\n       valid_lft forever preferred_lft forever\n2: ${this.net.iface}: <BROADCAST,MULTICAST${up?",UP,LOWER_UP":""}> mtu 1500 qdisc fq_codel state ${up?"UP":"DOWN"} group default qlen 1000\n    link/ether 08:00:27:5e:4a:1c brd ff:ff:ff:ff:ff:ff\n`+(up?`    inet ${io.tty?C("ok",this.net.ip+"/24"):this.net.ip+"/24"} brd 192.168.1.255 scope global dynamic noprefixroute ${this.net.iface}\n       valid_lft 86137sec preferred_lft 86137sec\n    inet6 fe80::a00:27ff:fe5e:4a1c/64 scope link noprefixroute\n`:""));return 0}
  if(/^r(oute)?$/.test(s)){if(!this.net.up)return 0;io.out(`default via ${this.net.gw} dev ${this.net.iface} proto dhcp src ${this.net.ip} metric 100\n192.168.1.0/24 dev ${this.net.iface} proto kernel scope link src ${this.net.ip} metric 100\n`);return 0}
  if(/^l(ink)?$/.test(s)){if(a.includes("set")){if(this.necesitaRoot(io,"ip","RTNETLINK answers: Operation not permitted\n"))return 2;this.net.up=a.includes("up");return 0}io.out(`1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 state UNKNOWN\n2: ${this.net.iface}: <BROADCAST,MULTICAST,${this.net.up?"UP,LOWER_UP":""}> mtu 1500 state ${this.net.up?"UP":"DOWN"}\n`);return 0}
  if(/^n(eigh)?$/.test(s)){io.out(`${this.net.gw} dev ${this.net.iface} lladdr 3c:84:6a:12:9b:01 REACHABLE\n192.168.1.20 dev ${this.net.iface} lladdr a4:5e:60:c2:11:7f STALE\n`);return 0}
  io.err("Usage: ip [ OPTIONS ] OBJECT { COMMAND | help }\nwhere  OBJECT := { address | route | link | neigh }\n");return 255});
O("ifconfig",function(a,io){io.out(`${this.net.iface}: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500\n        inet ${this.net.ip}  netmask 255.255.255.0  broadcast 192.168.1.255\n        ether 08:00:27:5e:4a:1c  txqueuelen 1000  (Ethernet)\n\nlo: flags=73<UP,LOOPBACK,RUNNING>  mtu 65536\n        inet 127.0.0.1  netmask 255.0.0.0\n`);if(io.tty)io.out(C("dim","(ifconfig es antiguo; hoy se usa ip a)")+"\n");return 0});
const HOSTS={"localhost":"127.0.0.1","127.0.0.1":"127.0.0.1","debian.org":"151.101.130.132","www.debian.org":"151.101.130.132","deb.debian.org":"151.101.2.132","google.com":"142.250.78.142","8.8.8.8":"8.8.8.8","1.1.1.1":"1.1.1.1","192.168.1.1":"192.168.1.1","192.168.1.20":"192.168.1.20","192.168.1.50":"192.168.1.50","servidor-lab":"192.168.1.50","192.168.1.37":"192.168.1.37","debian-lab":"127.0.1.1"};
O("ping",function(a,io){const {v,resto}=this.opts(a,"cWi");const h=resto[0];if(!h){io.err("ping: destino de uso requerido\n");return 2}
  const ip=HOSTS[h]||(/^\d+\.\d+\.\d+\.\d+$/.test(h)?h:null);const local=ip&&(ip.startsWith("127.")||ip===this.net.ip);
  if(!ip){io.err(`ping: ${h}: Nombre o servicio desconocido\n`);return 2}
  if(!this.net.up&&!local){io.err(`ping: connect: La red es inaccesible\n`);return 2}
  const n=Math.min(+(v.c||4),10);const lan=ip.startsWith("192.168.")||local;const muerto=ip.startsWith("192.168.")&&!["192.168.1.1","192.168.1.20","192.168.1.50","192.168.1.37"].includes(ip);
  let o=`PING ${h} (${ip}) 56(84) bytes of data.\n`;const ts=[];
  for(let i=1;i<=n;i++){if(muerto){continue}const t=local?0.03+Math.random()*0.03:lan?0.4+Math.random()*1.2:18+Math.random()*9;ts.push(t);o+=`64 bytes from ${h===ip?ip:h+" ("+ip+")"}: icmp_seq=${i} ttl=${local?64:lan?64:57} time=${t.toFixed(local?3:1)} ms\n`}
  o+=`\n--- ${h} ping statistics ---\n${n} packets transmitted, ${ts.length} received, ${muerto?"100":"0"}% packet loss, time ${n*1001-1000}ms\n`;
  if(ts.length)o+=`rtt min/avg/max/mdev = ${Math.min(...ts).toFixed(3)}/${(ts.reduce((s,x)=>s+x,0)/ts.length).toFixed(3)}/${Math.max(...ts).toFixed(3)}/0.412 ms\n`;
  if(!v.c&&io.tty)o+=C("dim","(en tu equipo ping no para solo: usa -c 4 o detenlo con Ctrl+C)")+"\n";io.out(o);this.t+=n*1000;return muerto?1:0});
O("ss netstat",function(a,io,c){const {f}=this.opts(a);let ls=this.puertos();if(f.has("t")&&!f.has("u"))ls=ls.filter(p=>p.proto==="tcp");if(f.has("u")&&!f.has("t"))ls=ls.filter(p=>p.proto==="udp");
  if(!f.has("l")&&!f.has("a")){io.out("Netid State  Recv-Q Send-Q   Local Address:Port    Peer Address:Port Process\ntcp   ESTAB  0      0         "+this.net.ip+":22        192.168.1.20:51844\n");return 0}
  const root=this.users[this.user].uid===0;
  io.out("Netid State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process\n"+ls.map(p=>`${rpad(p.proto,5)} ${rpad(p.proto==="udp"?"UNCONN":"LISTEN",6)} 0      ${lpad(p.proto==="udp"?0:128,4)}   ${rpad((p.local?"127.0.0.54":"0.0.0.0")+":"+p.port,19)} 0.0.0.0:*         ${f.has("p")&&root?`users:(("${p.prog}",pid=${p.pid},fd=3))`:""}`).join("\n")+"\n");
  if(f.has("p")&&!root&&io.tty)io.out(C("dim","(sin sudo no ves qué programa usa cada puerto: prueba sudo ss -tulpn)")+"\n");return 0});
O("nmcli",function(a,io){const s=a.join(" ");
  if(/^(d|dev|device)( status)?$/.test(s)||!a.length){io.out(`DEVICE  TYPE      STATE                   CONNECTION\n${rpad(this.net.iface,7)} ethernet  ${this.net.up?"conectado               Conexión cableada 1":"desconectado            --"}\nlo      loopback  conectado (externamente)  lo\n`);return 0}
  if(/wifi list/.test(s)){io.out("IN-USE  BSSID              SSID          MODE   CHAN  RATE        SIGNAL  BARS  SECURITY\n        3C:84:6A:12:9B:01  CasaLab_5G    Infra  44    270 Mbit/s  82      ▂▄▆█  WPA2\n        3C:84:6A:12:9B:00  CasaLab       Infra  6     130 Mbit/s  74      ▂▄▆_  WPA2\n        A8:5E:45:00:11:22  Vecino-2.4    Infra  1     65 Mbit/s   31      ▂▄__  WPA2\n");return 0}
  if(/wifi connect/.test(s)){if(this.users[this.user].uid!==0&&!s.includes("password")){io.err("Error: se requiere contraseña.\n");return 4}io.out(`Dispositivo «wlp2s0» activado correctamente con «${(s.match(/connect\s+"?([^"\s]+)/)||[])[1]||"red"}».\n`);this.net.wifi=true;return 0}
  if(/^(c|con|connection)( show)?$/.test(s)){io.out("NAME                 UUID                                  TYPE      DEVICE\nConexión cableada 1  1f0b2c3d-4e5f-4a6b-8c9d-0e1f2a3b4c5d  ethernet  "+this.net.iface+"\nlo                   7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d  loopback  lo\n");return 0}
  if(/(networking|radio wifi) (off|on)/.test(s)){if(this.necesitaRoot(io,"nmcli","Error: Not authorized to control networking.\n"))return 1;this.net.up=/on$/.test(s)||/radio/.test(s);return 0}
  if(/general/.test(s)){io.out("STATE      CONNECTIVITY  WIFI-HW  WIFI     WWAN-HW  WWAN\n"+(this.net.up?"conectado  completo      activado activado activado desactivado\n":"desconectado ninguno   activado activado activado desactivado\n"));return 0}
  io.err("Error: argumento no reconocido. Prueba: nmcli device status\n");return 2});
O("nmtui",function(a,io){io.out(C("dim","(nmtui abre un menú de texto para conectar redes Wi-Fi o cableadas. El laboratorio no lo dibuja; en tu Debian escríbelo y muévete con flechas, Tab y Enter.)")+"\n");return 0});
O("ssh-keygen",function(a,io){const {v}=this.opts(a,"tfCN");const tipo=v.t||"rsa";const ruta=v.f||`${this.home()}/.ssh/id_${tipo}`;
  if(this.nodo(ruta)&&!a.includes("-y")){io.out(`${ruta} already exists.\n`);this.preguntar("Overwrite (y/n)? ",false,(r,s)=>{if(/^y|^s/i.test(r))crear(s)},"n",io);return 0}
  const crear=s=>{this.mkdirp(this.home()+"/.ssh");const d=this.nodo(this.home()+"/.ssh");d.m=0o700;d.u=this.user;d.g=this.grupoDe();
    const huella="SHA256:"+btoaSeguro(this.user+Date.now()).slice(0,43);
    this.escribirCrudo(ruta,"-----BEGIN OPENSSH PRIVATE KEY-----\n(llave privada de práctica: nunca se comparte)\n-----END OPENSSH PRIVATE KEY-----\n",0o600,this.user,this.grupoDe());
    this.escribirCrudo(ruta+".pub",`ssh-${tipo==="rsa"?"rsa":tipo} AAAAC3NzaC1lZDI1NTE5AAAAI${btoaSeguro(this.user+tipo).slice(0,28)} ${this.user}@${this.host}\n`,0o644,this.user,this.grupoDe());
    this.keys.hecha=true;this.keys.tipo=tipo;
    s.out(`Your identification has been saved in ${ruta}\nYour public key has been saved in ${ruta}.pub\nThe key fingerprint is:\n${huella} ${this.user}@${this.host}\nThe key's randomart image is:\n+--[${tipo.toUpperCase()} 256]--+\n|      .o+=*o.    |\n|     . +.=+=     |\n|      = B.+ .    |\n|     . = O o     |\n|      . S = .    |\n|       . + +     |\n|        o =      |\n|         *.      |\n|        E.o      |\n+----[SHA256]-----+\n`)};
  io.out(`Generating public/private ${tipo} key pair.\n`);
  if(v.N!=null){crear(io);return 0}
  this.preguntar(`Enter file in which to save the key (${ruta}): `,false,(r1,s1)=>{this.preguntar("Enter passphrase for \""+ruta+"\" (empty for no passphrase): ",true,(r2,s2)=>{this.preguntar("Enter same passphrase again: ",true,(r3,s3)=>{if(r2!==r3){s3.err("Passphrases do not match.  Try again.\n");return}crear(s3)},r2,s2)},"",s1)},"",io);return 0});
O("ssh-copy-id",function(a,io){const dest=a.filter(x=>!x.startsWith("-")&&x!==(this.opts(a,"i").v.i))[0];if(!dest){io.err("Usage: ssh-copy-id [-i identity_file] [user@]hostname\n");return 1}
  if(!this.keys.hecha){io.err(`/usr/bin/ssh-copy-id: ERROR: No identities found\n`);io.err(C("dim","(pista: primero crea tus llaves con ssh-keygen -t ed25519)")+"\n");return 1}
  const host=dest.split("@").pop();if(!HOSTS[host]){io.err(`ssh: Could not resolve hostname ${host}: Name or service not known\n`);return 1}
  io.out(`/usr/bin/ssh-copy-id: INFO: Source of key(s) to be installed: "${this.home()}/.ssh/id_${this.keys.tipo}.pub"\n/usr/bin/ssh-copy-id: INFO: attempting to log in with the new key(s)\n`);
  this.preguntar(`${dest}'s password: `,true,(r,s)=>{this.keys.copiada=host;s.out(`\nNumber of key(s) added: 1\n\nNow try logging into the machine, with: "ssh '${dest}'"\nand check to make sure that only the key(s) you wanted were added.\n`)},"laboratorio",io);return 0});
O("ssh",function(a,io){const {v,resto}=this.opts(a,"pil");const dest=resto[0];if(!dest){io.err("usage: ssh [-p puerto] [usuario@]equipo [orden]\n");return 255}
  const host=dest.split("@").pop();const usr=dest.includes("@")?dest.split("@")[0]:this.user;const ip=HOSTS[host]||(/^\d+\.\d+\.\d+\.\d+$/.test(host)?host:null);
  if(!ip){io.err(`ssh: Could not resolve hostname ${host}: Name or service not known\n`);return 255}
  if(!this.net.up&&!ip.startsWith("127.")){io.err(`ssh: connect to host ${host} port 22: Network is unreachable\n`);return 255}
  const local=ip.startsWith("127.")||ip===this.net.ip;
  if(local&&!(this.svcs.ssh&&this.svcs.ssh.active)){io.err(`ssh: connect to host ${host} port ${v.p||22}: Connection refused\n`);return 255}
  if(local&&this.ufw.active&&!this.externo(22).ok&&!ip.startsWith("127.")){io.err(`ssh: connect to host ${host} port 22: Connection timed out\n`);return 255}
  if(!["192.168.1.50","127.0.0.1","127.0.1.1",this.net.ip].includes(ip)){io.err(`ssh: connect to host ${host} port ${v.p||22}: Connection timed out\n`);return 255}
  const remoto=resto.slice(1).join(" ");
  const entrar=s=>{this.log("sshd",`Accepted ${this.keys.copiada===host?"publickey":"password"} for ${usr} from 192.168.1.20 port 51844 ssh2`,6,undefined,"sshd");
    if(remoto){s.out(remoto==="hostname"?(local?this.host:"servidor-lab")+"\n":remoto==="uptime"?" 08:12:03 up 12 days,  3:41,  1 user,  load average: 0,02, 0,04, 0,00\n":C("dim",`(se ejecutaría «${remoto}» en ${host} y verías su salida aquí)`)+"\n");return}
    s.out(`Linux ${local?this.host:"servidor-lab"} 6.12.48+deb13-amd64 #1 SMP PREEMPT_DYNAMIC Debian x86_64\n\nLos programas incluidos en Debian GNU/Linux son software libre.\nLast login: Fri Dec  4 21:14:07 2026 from 192.168.1.20\n`+C("dim",`(sesión remota simulada en ${host}: en tu equipo seguirías trabajando allá hasta escribir exit)`)+"\nlogout\nConnection to "+host+" closed.\n")};
  if(!this.conocidos)this.conocidos={};
  const pedirPass=s=>{if(this.keys.copiada===host){entrar(s);return}this.preguntar(`${usr}@${host}'s password: `,true,(r,s2)=>{if(!r){s2.err("Permission denied, please try again.\n");return}entrar(s2)},"laboratorio",s)};
  if(!this.conocidos[host]){io.out(`The authenticity of host '${host} (${ip})' can't be established.\nED25519 key fingerprint is SHA256:Qm9yZWFsaXMgbGFib3JhdG9yaW8gZGUgcHJ1ZWJhcw.\nThis key is not known by any other names.\n`);
    this.preguntar("Are you sure you want to continue connecting (yes/no/[fingerprint])? ",false,(r,s)=>{if(!/^y(es)?$/i.test(r.trim())){s.err("Host key verification failed.\n");if(/^s[ií]/i.test(r))s.err(C("dim","(hay que escribir yes, en inglés)")+"\n");return}this.conocidos[host]=1;s.out(`Warning: Permanently added '${host}' (ED25519) to the list of known hosts.\n`);pedirPass(s)},"yes",io);return 0}
  pedirPass(io);return 0});
O("scp",function(a,io){const r=a.filter(x=>!x.startsWith("-"));if(r.length<2){io.err("usage: scp origen destino\n");return 1}io.out(`${r[0].split("/").pop()}                                   100%  2048     1.2MB/s   00:00\n`);return 0});
O("curl wget",function(a,io,c){const {f,resto}=this.opts(a,"oA");const url=resto[0];if(!url){io.err(`${c}: try '${c} --help' for more information\n`);return 2}
  const m=url.match(/^(?:https?:\/\/)?([^\/:]+)(?::(\d+))?(\/.*)?$/);const host=m[1],port=+(m[2]||(url.startsWith("https")?443:80)),ruta=m[3]||"/";
  const ip=HOSTS[host];if(!ip&&!/^\d/.test(host)){io.err(`${c}: (6) Could not resolve host: ${host}\n`);return 6}
  const local=host==="localhost"||(ip||host).startsWith("127.")||host===this.net.ip;
  if(local){const pz=this.puertos().find(p=>p.port===port&&p.proto==="tcp");if(!pz||port===22){io.err(port===22?`${c}: (1) Received HTTP/0.9 when not allowed\n`:`${c}: (7) Failed to connect to ${host} port ${port} after 0 ms: Couldn't connect to server\n`);return 7}
    if(pz.prog==="nginx"){const raiz=this.raizNginx();const arch=raiz+(ruta.endsWith("/")?ruta+"index.html":ruta);const n=this.nodo(arch)||(ruta.endsWith("/")?this.nodo(raiz+ruta+"index.nginx-debian.html"):null);
      if(f.has("I")){io.out(`HTTP/1.1 ${n?"200 OK":"404 Not Found"}\nServer: nginx/1.26.3\nDate: ${fechaCorta(this.t)} GMT\nContent-Type: text/html\nConnection: keep-alive\n\n`);return 0}
      if(!n){io.out("<html>\n<head><title>404 Not Found</title></head>\n<body>\n<center><h1>404 Not Found</h1></center>\n<hr><center>nginx/1.26.3</center>\n</body>\n</html>\n");return 0}
      if(!this.puede(n,4,"www-data")){io.out("<html>\n<head><title>403 Forbidden</title></head>\n<body>\n<center><h1>403 Forbidden</h1></center>\n<hr><center>nginx/1.26.3</center>\n</body>\n</html>\n");return 0}
      const txt=this.leerNodo(n);if(c==="wget"){this.escribir("index.html",txt);io.out(`--${fechaCorta(this.t)}--  ${url}\nConectando con ${host}:${port}... conectado.\nPetición HTTP enviada, esperando respuesta... 200 OK\nGrabando a: «index.html»\n\n«index.html» guardado\n`);return 0}io.out(txt);return 0}
    if(pz.custom){io.out(pz.respuesta||"OK\n");return 0}}
  if(!this.net.up){io.err(`${c}: (6) Could not resolve host: ${host}\n`);return 6}
  if(/ifconfig\.me|icanhazip|ipinfo/.test(host)){io.out("181.58.123.45\n");return 0}
  if(f.has("I")){io.out(`HTTP/2 200\ncontent-type: text/html; charset=UTF-8\nserver: ${host.includes("debian")?"Apache":"gws"}\n\n`);return 0}
  io.out(`<!DOCTYPE html>\n<html lang="es">\n<head><title>${host}</title></head>\n<body>…(página de ${host}, recortada por el laboratorio)…</body>\n</html>\n`);return 0});
Shell.prototype.sshdErr=function(){const t=this.leer("/etc/ssh/sshd_config")||"";
  const malas=lineas(t).map((l,i)=>[l,i+1]).filter(([l])=>l.trim()&&!/^\s*#/.test(l)&&!/^\s*(Include|Port|PermitRootLogin|PasswordAuthentication|PubkeyAuthentication|KbdInteractiveAuthentication|ChallengeResponseAuthentication|UsePAM|X11Forwarding|Subsystem|AllowUsers|AllowGroups|MaxAuthTries|PrintMotd|AcceptEnv|ClientAliveInterval|ClientAliveCountMax|ListenAddress|LoginGraceTime|PermitEmptyPasswords)\b/.test(l));
  if(malas.length)return `/etc/ssh/sshd_config: line ${malas[0][1]}: Bad configuration option: ${malas[0][0].trim().split(/\s+/)[0]}\n/etc/ssh/sshd_config: terminating, 1 bad configuration options\n`;
  const v=lineas(t).find(l=>/^\s*(PermitRootLogin|PasswordAuthentication|PubkeyAuthentication)\s+/.test(l)&&!/\s(yes|no|prohibit-password)\s*$/.test(l));
  if(v)return `/etc/ssh/sshd_config line ${lineas(t).indexOf(v)+1}: unsupported option "${v.trim().split(/\s+/)[1]}".\n`;return null};
Shell.prototype.prepararNginx=function(){
  this.mkdirp("/var/www/html");this.escribirCrudo("/var/www/html/index.nginx-debian.html","<!DOCTYPE html>\n<html>\n<head>\n<title>Welcome to nginx!</title>\n</head>\n<body>\n<h1>Welcome to nginx!</h1>\n<p>If you see this page, the nginx web server is successfully installed and\nworking. Further configuration is required.</p>\n</body>\n</html>\n");
  this.escribirCrudo("/etc/nginx/nginx.conf","user www-data;\nworker_processes auto;\npid /run/nginx.pid;\n\nevents {\n\tworker_connections 768;\n}\n\nhttp {\n\tsendfile on;\n\tinclude /etc/nginx/mime.types;\n\taccess_log /var/log/nginx/access.log;\n\terror_log /var/log/nginx/error.log;\n\tinclude /etc/nginx/sites-enabled/*;\n}\n");
  this.escribirCrudo("/etc/nginx/sites-available/default","server {\n\tlisten 80 default_server;\n\tlisten [::]:80 default_server;\n\n\troot /var/www/html;\n\tindex index.html index.htm index.nginx-debian.html;\n\n\tserver_name _;\n\n\tlocation / {\n\t\ttry_files $uri $uri/ =404;\n\t}\n}\n");
  this.mkdirp("/etc/nginx/sites-enabled");this.nodo("/etc/nginx/sites-enabled").c["default"]={t:"l",m:0o777,u:"root",g:"root",dest:"/etc/nginx/sites-available/default",mt:this.t};
  this.mkdirp("/var/log/nginx");this.escribirCrudo("/var/log/nginx/access.log","",0o640,"www-data","adm");this.escribirCrudo("/var/log/nginx/error.log","",0o640,"www-data","adm");
  this.escribirCrudo("/etc/nginx/mime.types","types {\n    text/html html htm;\n    text/css css;\n}\n")};
Shell.prototype.raizNginx=function(){const n=this.nodo("/etc/nginx/sites-available/default");const m=n&&this.leerNodo(n).match(/^\s*root\s+([^;]+);/m);return m?m[1].trim():"/var/www/html"};
Shell.prototype.nginxOk=function(){const n=this.nodo("/etc/nginx/sites-available/default");if(!n)return true;const t=this.leerNodo(n);return (t.match(/\{/g)||[]).length===(t.match(/\}/g)||[]).length&&!/root\s+[^;\n]+\n/.test(t.replace(/root\s+[^;\n]+;/g,""))};
O("sshd",function(a,io){if(this.necesitaRoot(io,"sshd","sshd: no se puede leer la configuración sin privilegios (usa sudo sshd -t)\n"))return 1;
  if(a.includes("-t")){const e=this.sshdErr();if(e){io.err(e);return 255}return 0}
  io.err(C("dim","(sshd es el servidor; se maneja con systemctl. Para revisar la configuración: sudo sshd -t)")+"\n");return 0});
O("nginx",function(a,io){if(a.includes("-t")){if(this.necesitaRoot(io,"nginx",'nginx: [alert] could not open error log file: open() "/var/log/nginx/error.log" failed (13: Permission denied)\n'))return 1;
    if(this.nginxOk()){io.err("nginx: the configuration file /etc/nginx/nginx.conf syntax is ok\nnginx: configuration file /etc/nginx/nginx.conf test is successful\n");return 0}
    io.err("nginx: [emerg] unexpected end of file, expecting \";\" or \"}\" in /etc/nginx/sites-enabled/default\nnginx: configuration file /etc/nginx/nginx.conf test failed\n");return 1}
  if(a.includes("-v")){io.err("nginx version: nginx/1.26.3\n");return 0}io.err(C("dim","(nginx se maneja como servicio: sudo systemctl start nginx)")+"\n");return 0});
O("ufw",function(a,io){
  if(this.necesitaRoot(io,"ufw","ERROR: Debe ejecutar este script como root\n"))return 1;
  const s=a.join(" ");const U=this.ufw;
  const desc=r=>`${rpad(r.texto,27)}${rpad(r.accion==="allow"?"ALLOW IN":"DENY IN",11)} Anywhere`;
  if(/^status/.test(s)){if(!U.active){io.out("Estado: inactivo\n");return 0}
    let t=`Estado: activo\n`;if(/verbose/.test(s))t+=`Registro: on (low)\nPor defecto: ${U.defIn==="deny"?"deny":"allow"} (incoming), allow (outgoing), disabled (routed)\n`;
    t+="\n"+(/numbered/.test(s)?"     ":"")+"Hasta                      Acción      Desde\n"+(/numbered/.test(s)?"     ":"")+"-----                      ------      -----\n";
    t+=U.rules.map((r,i)=>(/numbered/.test(s)?`[${lpad(i+1,2)}] `:"")+desc(r)).join("\n")+"\n";io.out(t);return 0}
  if(s==="enable"){const ssh=U.rules.find(r=>r.port===22&&r.accion==="allow");
    const hacer=(r,s2)=>{if(!/^[ysYS]/.test(r)){s2.out("Abortado\n");return}U.active=true;s2.out("El cortafuegos está activo y habilitado en el arranque del sistema\n");
      if(!ssh&&this.svcs.ssh&&this.svcs.ssh.active)s2.out(C("mal","(¡ojo! no permitiste el puerto 22: si estuvieras conectado por SSH, acabarías de cerrarte la puerta)")+"\n");this.log("kernel","[UFW] firewall activado",5)};
    this.preguntar("El comando puede interrumpir las conexiones ssh existentes. ¿Continuar con la operación (y|n)? ",false,hacer,"y",io);return 0}
  if(s==="disable"){U.active=false;io.out("El cortafuegos está detenido y deshabilitado en el arranque del sistema\n");return 0}
  if(s==="reset"){U.rules=[];U.active=false;io.out("Reiniciando todas las reglas a sus valores predeterminados instalados.\n");return 0}
  if(s==="reload"){io.out(U.active?"Cortafuegos recargado\n":"El cortafuegos no está habilitado (omitiendo recarga)\n");return 0}
  let m=s.match(/^default (allow|deny|reject) (incoming|outgoing)$/);if(m){if(m[2]==="incoming")U.defIn=m[1];io.out(`La política predeterminada ${m[2]==="incoming"?"de entrada":"de salida"} cambió a '${m[1]}'\n(asegúrese de actualizar sus reglas consecuentemente)\n`);return 0}
  m=s.match(/^delete (\d+)$/);if(m){const i=+m[1]-1;if(!U.rules[i]){io.err("ERROR: No se pudo encontrar la regla '"+m[1]+"'\n");return 1}const r=U.rules[i];
    this.preguntar(`Borrando:\n ${r.accion} ${r.texto}\n¿Continuar con la operación (y|n)? `,false,(x,s2)=>{if(/^[ysYS]/.test(x)){U.rules.splice(i,1);s2.out("Regla eliminada\nRegla eliminada (v6)\n")}else s2.out("Abortado\n")},"y",io);return 0}
  m=s.match(/^(delete )?(allow|deny|reject|limit)(?: in)?(?: from (\S+))?(?: to any)?(?: port)? (\S+)$/);
  if(m){const nom=m[4];const svc={ssh:22,http:80,https:443,OpenSSH:22,"Nginx Full":80,"Nginx HTTP":80};let port=svc[nom];let proto="";
    if(port==null){const pm=nom.match(/^(\d+)(?:\/(tcp|udp))?$/);if(!pm){io.err(`ERROR: No se pudo encontrar un perfil que coincida con '${nom}'\n`);return 1}port=+pm[1];proto=pm[2]?"/"+pm[2]:""}
    const texto=svc[nom]!=null?nom:port+proto;
    if(m[1]){const i=U.rules.findIndex(r=>r.texto===texto&&r.accion===(m[2]==="limit"?"allow":m[2]));if(i<0){io.err("No se pudo eliminar una regla inexistente\n");return 1}U.rules.splice(i,1);io.out("Regla eliminada\nRegla eliminada (v6)\n");return 0}
    if(U.rules.some(r=>r.texto===texto&&r.accion===m[2])){io.out("Omitiendo añadir una regla existente\nOmitiendo añadir una regla existente (v6)\n");return 0}
    U.rules.push({port,proto,texto,accion:m[2]==="reject"?"deny":m[2]==="limit"?"allow":m[2],nombre:nom,desde:m[3]||null});io.out("Regla añadida\nRegla añadida (v6)\n");return 0}
  if(/^app list/.test(s)){io.out("Aplicaciones disponibles:\n  OpenSSH"+(this.pkgs.nginx?"\n  Nginx Full\n  Nginx HTTP\n  Nginx HTTPS":"")+"\n");return 0}
  io.err("ERROR: Argumento no válido. Prueba: ufw status | enable | allow 22/tcp | deny 80 | delete N\n");return 1});

/* ----- cron ----- */
O("crontab",function(a,io){const {f,v}=this.opts(a,"u");const u=v.u||this.user;
  if(v.u&&u!==this.user&&this.users[this.user].uid!==0){io.err("must be privileged to use -u\n");return 1}
  const tab=this.crontabs[u];
  if(f.has("l")){if(!tab){io.err(`no crontab for ${u}\n`);return 1}io.out(tab);return 0}
  if(f.has("r")){delete this.crontabs[u];return 0}
  if(f.has("e")){const base=tab||"# Edita este archivo para programar tareas.\n#\n# Formato:  minuto hora día-del-mes mes día-de-la-semana orden\n#\n# Ejemplo: copia de seguridad a las 2:30 a. m. todos los días\n# 30 2 * * * tar -czf /tmp/respaldo.tar.gz /home/estudiante/Documentos\n#\n# m h  dom mon dow   command\n";
    if(!tab&&io.tty)io.out(`no crontab for ${u} - using an empty one\n`);
    this.editor={ruta:"(crontab de "+u+")",texto:base,crontab:u,usuario:this.user,editor:"nano"};
    return 0}
  io.err("usage:\tcrontab [-u user] file\n\tcrontab [ -u user ] [ -i ] { -e | -l | -r }\n");return 1});
Shell.prototype.guardarCrontab=function(u,txt){
  const errores=[];lineas(txt).forEach((l,i)=>{if(!l.trim()||/^\s*#/.test(l))return;if(/^\s*[A-Z_]+=/.test(l))return;const c=l.trim().split(/\s+/);
    if(c[0].startsWith("@")){if(!["@reboot","@hourly","@daily","@weekly","@monthly","@yearly","@annually","@midnight"].includes(c[0]))errores.push(i+1);return}
    const lim=[[0,59],[0,23],[1,31],[1,12],[0,7]];
    if(c.length<6||!c.slice(0,5).every((x,k)=>/^(\*|\d+)(-\d+)?(\/\d+)?(,(\*|\d+)(-\d+)?(\/\d+)?)*$/.test(x)&&(x.match(/\d+/g)||[]).every((n,j)=>/\/\d+/.test(x)&&j===(x.match(/\d+/g)||[]).length-1||(+n>=lim[k][0]&&+n<=lim[k][1]))))errores.push(i+1)});
  if(errores.length)return `"/tmp/crontab.Xyz123/crontab":${errores[0]}: línea mal formada (revisa los 5 campos y sus rangos: minuto 0-59, hora 0-23, día 1-31, mes 1-12, día de la semana 0-7)\nerrors in crontab file, can't install.`;
  this.crontabs[u]=txt.endsWith("\n")?txt:txt+"\n";this.log("cron",`(${u}) REPLACE (${u})`,6,undefined,"crontab");return null};
function campoCron(c,v,min,max){if(c==="*")return true;return c.split(",").some(p=>{const m=p.match(/^(\*|\d+)(?:-(\d+))?(?:\/(\d+))?$/);if(!m)return false;const ini=m[1]==="*"?min:+m[1];const fin=m[2]!=null?+m[2]:m[1]==="*"||m[3]?max:ini;const paso=+(m[3]||1);return v>=ini&&v<=fin&&(v-ini)%paso===0})}
function cronCoincide(expr,d){const c=expr.trim().split(/\s+/);const atajo={"@hourly":"0 * * * *","@daily":"0 0 * * *","@midnight":"0 0 * * *","@weekly":"0 0 * * 0","@monthly":"0 0 1 * *","@yearly":"0 0 1 1 *","@annually":"0 0 1 1 *"}[c[0]];
  const f=atajo?atajo.split(" "):c.slice(0,5);const dow=d.getUTCDay();
  return campoCron(f[0],d.getUTCMinutes(),0,59)&&campoCron(f[1],d.getUTCHours(),0,23)&&campoCron(f[2],d.getUTCDate(),1,31)&&campoCron(f[3],d.getUTCMonth()+1,1,12)&&(campoCron(f[4],dow,0,7)||(dow===0&&campoCron(f[4],7,0,7)))}
/* avanza el reloj y ejecuta las tareas de cron que toquen */
Shell.prototype.avanzarReloj=function(minutos){
  const ejecutadas=[];const fin=this.t+minutos*60000;let t=Math.ceil(this.t/60000)*60000;
  for(;t<=fin;t+=60000){const d=loc(t);
    for(const u in this.crontabs){for(const l of lineas(this.crontabs[u])){if(!l.trim()||/^\s*#/.test(l)||/^\s*[A-Z_]+=/.test(l)||l.trim().startsWith("@reboot"))continue;const c=l.trim().split(/\s+/);const n=c[0].startsWith("@")?1:5;
        if(cronCoincide(l,d)){let cmd=l.trim().replace(/^(\S+\s+){5}|^@\S+\s+/,"");if(c[0].startsWith("@"))cmd=c.slice(1).join(" ");
          // en cron, un % sin barra corta la orden (lo que sigue se vuelve entrada): por eso se escribe \%
          cmd=cmd.replace(/\\%/g,"\u0000");if(cmd.includes("%"))cmd=cmd.slice(0,cmd.indexOf("%"));cmd=cmd.replace(/\u0000/g,"%");const prevU=this.user,prevC=this.cwd,prevT=this.t;this.user=u;this.cwd=this.home(u);this.t=t;let out="";
          try{this.depth++;this.lista(cmd,{tty:false,out:s=>out+=s,err:s=>out+=s})}catch(e){}finally{this.depth--}
          this.user=prevU;this.cwd=prevC;this.t=prevT;this.log("cron",`(${u}) CMD (${cmd})`,6,undefined,"CRON");this.journal[this.journal.length-1].t=t;
          ejecutadas.push({t,u,cmd,out})}}}}
  this.t=fin;return ejecutadas};

/* ----- editores y otros ----- */
O("nano vi vim micro",function(a,io,c){
  const {resto}=this.opts(a);const p=resto[0];
  if(!io.tty){io.err(`${c}: no es una terminal\n`);return 1}
  if(!p){this.editor={ruta:null,texto:"",usuario:this.user,editor:c};return 0}
  const r=this.acceder(p);
  if(r.n&&r.n.t==="d"){io.err(`${c}: «${p}» es un directorio\n`);return 1}
  if(r.n&&!this.puede(r.n,4)){this.editor={ruta:this.abs(p),texto:"",usuario:this.user,editor:c,aviso:`[ Error al leer ${p}: Permiso denegado ]`,soloLectura:true};return 0}
  if(r.err&&r.err!=="No existe el archivo o el directorio"){io.err(`${c}: ${p}: ${r.err}\n`);return 1}
  const puedeEscribir=r.n?this.puede(r.n,2):(()=>{const pd=this.padreDe(p);return !pd.err&&this.puede(pd.p,2)})();
  this.editor={ruta:this.abs(p),texto:r.n?this.leerNodo(r.n):"",usuario:this.user,editor:c,nuevo:!r.n,aviso:!puedeEscribir?`[ ${p} no se puede escribir: abriste sin sudo ]`:null};return 0});
Shell.prototype.guardarEditor=function(texto){
  const e=this.editor;if(!e)return "no hay editor abierto";
  if(e.crontab){const err=this.guardarCrontab(e.crontab,texto);if(err)return err;return null}
  if(!e.ruta)return "Falta el nombre del archivo";
  const err=this.escribir(e.ruta,texto,"w",e.usuario);return err?`[ Error al escribir ${e.ruta}: ${err} ]`:null};
O("python3 python",function(a,io){if(!a.length){io.out("Python 3.13.5 (main, Jun 25 2025, 18:55:22) [GCC 14.2.0] on linux\n"+C("dim","(el intérprete interactivo no está en este laboratorio; ejecuta archivos: python3 script.py)")+"\n");return 0}
  if(a[0]==="-c"){const m=a[1].match(/print\((["'])(.*)\1\)/);if(m)io.out(m[2]+"\n");return 0}
  if(a[0]==="-m"&&a[1]==="http.server"){io.out(`Serving HTTP on 0.0.0.0 port ${a[2]||8000} (http://0.0.0.0:${a[2]||8000}/) ...\n`+C("dim","(en tu equipo se queda sirviendo archivos hasta Ctrl+C)")+"\n");return 0}
  if(a[0]==="--version"||a[0]==="-V"){io.out("Python 3.13.5\n");return 0}
  const r=this.acceder(a[0]);if(r.err){io.err(`python3: can't open file '${this.abs(a[0])}': [Errno 2] No such file or directory\n`);return 2}return this.python(this.leerNodo(r.n),a.slice(1),io,a[0])});
O("bash sh",function(a,io,c){if(!a.length||a[0]==="-i"){io.out(C("dim","(ya estás dentro de bash)")+"\n");return 0}if(a[0]==="-c")return this.script(a[1]||"",a.slice(2),io,"bash");
  const {f,resto}=this.opts(a);const ruta=resto[0];const r=this.acceder(ruta);if(r.err){io.err(`${c}: ${ruta}: ${r.err}\n`);return 127}if(!this.puede(r.n,4)){io.err(`${c}: ${ruta}: Permiso denegado\n`);return 126}
  if(f.has("n")){try{this.armar(this.sentencias(this.leerNodo(r.n)),0,[]);return 0}catch(e){io.err(`${ruta}: línea ${e.linea||"?"}: ${e.message}\n`);return 2}}
  if(f.has("x")){this.traza=true}try{return this.script(this.leerNodo(r.n),resto.slice(1),io,ruta)}finally{this.traza=false}});
O("tar",function(a,io){const {f,v,resto}=this.opts(a,"fC");if(!v.f){io.err("tar: Debe especificar una de las opciones '-Acdtrux'\n");return 2}
  if(f.has("c")){let kb=0;const nombres=[];for(const p of resto){const r=this.acceder(p);if(r.err){io.err(`tar: ${p}: Función stat falló: ${r.err}\ntar: Se termina con estado de fallo debido a errores anteriores\n`);return 2}kb+=this.tamTotal(r.n)/1024;nombres.push(p)}
    const e=this.escribir(v.f,"");if(e){io.err(`tar (child): ${v.f}: No se puede open: ${e}\n`);return 2}const n=this.nodo(v.f);n.kb=Math.max(1,Math.round(kb*(f.has("z")?0.3:1)));n.d="";n.tarDe=nombres;if(f.has("v"))io.out(nombres.join("\n")+"\n");return 0}
  if(f.has("t")){const n=this.nodo(v.f);if(!n){io.err(`tar: ${v.f}: No se puede open: No existe el archivo o el directorio\n`);return 2}io.out((n.tarDe||["archivo"]).join("\n")+"\n");return 0}
  if(f.has("x")){if(!this.nodo(v.f)){io.err(`tar: ${v.f}: No se puede open: No existe el archivo o el directorio\n`);return 2}return 0}return 0});
O("zip unzip gzip gunzip",function(a,io,c){io.out(C("dim",`(${c} no está simulado en detalle; en tu Debian funciona igual que en cualquier Linux)`)+"\n");return 0});
O("cowsay",function(a,io){const t=a.join(" ")||"Muu";const b="_".repeat(t.length+2),d="-".repeat(t.length+2);io.out(` ${b}\n< ${t} >\n ${d}\n        \\   ^__^\n         \\  (oo)\\_______\n            (__)\\       )\\/\\\n                ||----w |\n                ||     ||\n`);return 0});
O("sl",function(a,io){io.out("      ====        ________                ___________\n  _D _|  |_______/        \\__I_I_____===__|_________|\n   |(_)---  |   H\\________/ |   |        =|___ ___|\n   /     |  |   H  |  |     |   |         ||_| |_||\n  |      |  |   H  |__--------------------| [___] |\n  | ________|___H__/__|_____/[][]~\\_______|       |\n  |/ |   |-----------I_____I [][] []  D   |=======|__\n"+C("dim","(¡un tren! Era ls, no sl)")+"\n");return 0});
O("cmatrix",function(a,io){let t="";for(let i=0;i<8;i++){let l="";for(let j=0;j<46;j++)l+=Math.random()<0.4?String.fromCharCode(0x30A0+Math.floor(Math.random()*90)):" ";t+=l+"\n"}io.out(C("ok",t)+C("dim","(q para salir en el equipo real)")+"\n");return 0});
O("fastfetch neofetch",function(a,io,c){const L=["       _,met$$$$$gg.   ","    ,g$$$$$$$$$$$$$$$P.","  ,g$$P\"        \"\"\"Y$$.\"."," ,$$P'              `$$$."," ',$$P       ,ggs.     `$$b:"," `d$$'     ,$P\"'   .    $$$","  $$P      d$'     ,    $$P","  $$:      $$.   -    ,d$$'","  $$;      Y$b._   _,d$P'  ","  Y$$.    `.`\"Y$$$$P\"'     ","  `$$b      \"-.__          ","   `Y$$b                   ","     `Y$$.                 ","       `$$b.               "];
  const I=[`${this.user}@${this.host}`,"-------------------",`OS: Debian GNU/Linux 13 (trixie) x86_64`,`Kernel: Linux 6.12.48+deb13-amd64`,`Uptime: ${47+Math.floor((this.t-T0)/60000)} mins`,`Packages: ${612+Object.keys(this.pkgs).length} (dpkg)`,`Shell: bash 5.2.37`,`Terminal: /dev/pts/0`,`CPU: Intel(R) Core(TM) i5-8250U (4) @ 1.60 GHz`,`Memory: 0,92 GiB / 3,82 GiB (24%)`,`Disk (/): 12,6 GiB / 58,0 GiB (22%) - ext4`,`Local IP (${this.net.iface}): ${this.net.ip}/24`,"",""];
  io.out(L.map((l,i)=>(io.tty?C("mal",l):l)+"   "+(i===0&&io.tty?C("ok",I[i]):I[i]||"")).join("\n")+"\n");return 0});
O("w3m lynx",function(a,io,c){io.out(C("dim",`(${c} abre páginas web en modo texto; el laboratorio no navega por internet)`)+"\n");return 0});
O("tmux",function(a,io){io.out(C("dim","(tmux divide la terminal en ventanas y paneles que siguen vivos aunque se corte SSH. Atajos: Ctrl+b c nueva ventana, Ctrl+b % divide, Ctrl+b d desconecta y tmux attach vuelve.)")+"\n");return 0});
O("mc ncdu",function(a,io,c){if(c==="ncdu"){const r=this.acceder(a[0]||".");const n=r.n||this.nodo(".");const ks=Object.keys(n.c||{}).map(k=>[k,this.tamTotal(n.c[k])]).sort((x,y)=>y[1]-x[1]);const max=ks.length?ks[0][1]:1;
    io.out(`--- ${this.abs(a[0]||".")} ---\n`+ks.map(([k,b])=>`${lpad(humano(b),7)} [${"#".repeat(Math.round(b/max*10)).padEnd(10)}] ${n.c[k].t==="d"?"/":" "}${k}`).join("\n")+"\n"+C("dim","(ncdu real es interactivo: flechas para entrar, d para borrar y q para salir)")+"\n");return 0}
  io.out(C("dim","(Midnight Commander muestra dos paneles para copiar y mover archivos con F5 y F6; sales con F10)")+"\n");return 0});
O("git",function(a,io){io.out(a[0]==="--version"?"git version 2.47.3\n":C("dim","(git funciona igual que en tu equipo; el laboratorio no lo simula)")+"\n");return 0});
O("reboot poweroff shutdown halt",function(a,io,c){if(this.necesitaRoot(io,c,`Call to ${c==="shutdown"?"PowerOff":c} failed: Access denied\n`))return 1;io.out(C("dim",`(el laboratorio no ${c==="reboot"?"se reinicia":"se apaga"}: en tu equipo usa sudo ${c})`)+"\n");return 0});
O("lsblk",function(a,io){io.out("NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS\nsda      8:0    0   60G  0 disk \n├─sda1   8:1    0   59G  0 part /\n├─sda14  8:14   0    3M  0 part \n└─sda15  8:15   0  124M  0 part /boot/efi\nsr0     11:0    1 1024M  0 rom  \n");return 0});
O("lscpu",function(a,io){io.out("Arquitectura:                x86_64\nCPU(s):                      4\nNombre del modelo:           Intel(R) Core(TM) i5-8250U CPU @ 1.60GHz\nHilo(s) de procesamiento por núcleo: 2\n");return 0});
O("dmesg",function(a,io){if(this.necesitaRoot(io,"dmesg","dmesg: fallo al leer el búfer del núcleo: Operación no permitida\n"))return 1;io.out("[    0.000000] Linux version 6.12.48+deb13-amd64\n[    1.204331] e1000: enp0s3 NIC Link is Up 1000 Mbps Full Duplex\n[    2.118422] EXT4-fs (sda1): mounted filesystem with ordered data mode\n");return 0});
O("timedatectl",function(a,io){io.out(`               Local time: ${fechaCorta(this.t)} -05\n           Universal time: ${new Date(this.t).toUTCString()}\n                Time zone: America/Bogota (-05, -0500)\nSystem clock synchronized: yes\n              NTP service: active\n`);return 0});

O("systemd-analyze",function(a,io){
  if(a[0]==="blame"){io.out("4.102s NetworkManager-wait-online.service\n1.214s apt-daily-upgrade.service\n 812ms systemd-journald.service\n 640ms NetworkManager.service\n 402ms ssh.service\n 233ms systemd-logind.service\n 118ms cron.service\n  97ms systemd-tmpfiles-setup.service\n");return 0}
  if(a[0]==="critical-chain"){io.out("The time when unit became active or started is printed after the \"@\" character.\n\nmulti-user.target @6.344s\n└─ssh.service @5.940s +402ms\n  └─network.target @5.930s\n    └─NetworkManager.service @5.288s +640ms\n      └─basic.target @5.270s\n        └─sysinit.target @5.262s\n");return 0}
  io.out("Startup finished in 3.812s (firmware) + 2.105s (loader) + 1.734s (kernel) + 6.344s (userspace) = 13.996s \nmulti-user.target reached after 6.344s in userspace.\n");return 0});
O("mount findmnt",function(a,io,c){
  if(c==="mount"&&a.filter(x=>!x.startsWith("-")).length){if(this.necesitaRoot(io,"mount","mount: sólo root puede hacer eso.\n"))return 32;io.out(C("dim","(en el laboratorio no hay discos extra que montar; en tu equipo: sudo mount /dev/sdb1 /mnt/usb)")+"\n");return 0}
  const F=[["/","/dev/sda1","ext4","rw,relatime,errors=remount-ro"],["/proc","proc","proc","rw,nosuid,nodev,noexec"],["/sys","sysfs","sysfs","rw,nosuid,nodev,noexec"],["/dev","udev","devtmpfs","rw,nosuid,relatime"],["/run","tmpfs","tmpfs","rw,nosuid,nodev,size=392M"],["/boot/efi","/dev/sda15","vfat","rw,relatime"],["/tmp","tmpfs","tmpfs","rw,nosuid,nodev"]];
  let L=F;const filtro=a.find(x=>!x.startsWith("-"));if(filtro)L=F.filter(r=>r[0]===filtro||r[1]===filtro);
  if(c==="findmnt"){if(filtro&&!L.length)return 1;io.out("TARGET      SOURCE     FSTYPE   OPTIONS\n"+L.map(r=>`${rpad(r[0],11)} ${rpad(r[1],10)} ${rpad(r[2],8)} ${r[3]}`).join("\n")+"\n");return 0}
  io.out(L.map(r=>`${r[1]} on ${r[0]} type ${r[2]} (${r[3]})`).join("\n")+"\n");return 0});
O("umount",function(a,io){if(this.necesitaRoot(io,"umount","umount: sólo root puede hacer eso.\n"))return 32;const x=a[0]||"";if(x==="/"||x==="/dev/sda1"){io.err(`umount: ${x}: el destino está ocupado.\n`);return 32}io.out(C("dim","(en tu equipo, desmonta así una USB antes de sacarla)")+"\n");return 0});
O("pstree",function(a,io){
  const conPid=a.some(x=>/^-\w*p/.test(x));const nom=p=>{const n=p.pid===1?"systemd":p.cmd.replace(/^-/,"").split(/\s+/)[0].split("/").pop();return conPid?`${n}(${p.pid})`:n};
  const hijos=pid=>this.procs.filter(p=>p.pid!==1&&p.ppid===pid);
  const bp=this.procs.find(p=>p.cmd==="-bash");
  const lineas=[];const raiz=this.procs.find(p=>p.pid===1);
  const yo={pid:-1,cmd:"pstree",virtual:true};const nomY=()=>conPid?`pstree(${this.nextPid})`:"pstree";
  const pinta=(p,pref,ult,prim)=>{let et=p.virtual?nomY():nom(p);let hs=p.virtual?[]:hijos(p.pid);
    if(p===bp){if(hs.length)hs=hs.concat([yo]);else et+="───"+nomY()}
    lineas.push(prim?et:pref+(ult?"└─":"├─")+et);hs.forEach((h,i)=>pinta(h,prim?"":pref+(ult?"  ":"│ "),i===hs.length-1,false))};
  pinta(raiz,"",true,true);
  io.out(lineas.join("\n")+"\n");io.out(C("dim","(el pstree real dibuja el árbol más compacto; aquí cada hijo va en su línea)")+"\n");return 0});
O("lsmod",function(a,io){io.out("Module                  Size  Used by\ne1000                 180224  0\next4                 1097728  1\nsnd_hda_intel          61440  0\nusb_storage            86016  0\nbluetooth            1032192  0\nvfat                   24576  1\n");return 0});
O("modinfo",function(a,io){const m=a[0];if(!m){io.err("modinfo: ERROR: falta el nombre del módulo\n");return 1}const D={e1000:"Intel(R) PRO/1000 Network Driver",ext4:"Fourth Extended Filesystem",usb_storage:"USB Mass Storage driver for Linux",bluetooth:"Bluetooth Core",vfat:"VFAT filesystem support",snd_hda_intel:"Intel HDA driver"};if(!D[m]){io.err(`modinfo: ERROR: Module ${m} not found.\n`);return 1}io.out(`filename:       /lib/modules/6.12.48+deb13-amd64/kernel/.../${m}.ko.xz\ndescription:    ${D[m]}\nlicense:        GPL\n`);return 0});
O("tty",function(a,io){io.out("/dev/pts/0\n");return 0});
O("lsb_release",function(a,io){io.out("Distributor ID:\tDebian\nDescription:\tDebian GNU/Linux 13 (trixie)\nRelease:\t13\nCodename:\ttrixie\n");return 0});

return {Shell,REPO,MAN,ORDENES,cronCoincide,esc,humano,C,fechaCorta,loc};
})();
if(typeof module!=="undefined")module.exports=SIM;
