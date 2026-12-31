"use strict";
(()=>{
const $=id=>document.getElementById(id),screen=$("world"),c=screen.getContext("2d",{alpha:false});
const img={},names=["lame","assalti","fendenti","veduta","eroe"];
const ready=Promise.all(names.map(async n=>{
 const a=img[n]=new Image();a.src=""+n+".webp";await a.decode();
 if(n==="lame"){
   const ctx=$("portrait").getContext("2d"),pose=Duelli.sprites(a,true)[0];
   ctx.drawImage(pose.a,13,0,574,559)
 }
}));
let index=0,mode="menu",explore,duel,renderLevel,renderDuel,auto=false,solo=false,paused=false,net=null;
let delay=0,locked=null,session=0,lastSync=0;
const touches=new Map(),keyboard=new Map();
let hit=0;
function keys(){let n=0;for(const k of [...touches.values(),...keyboard.values()])n|=k;return n}
function take(){const n=keys()|hit;hit=0;return n}
function clear(){
 touches.clear();keyboard.clear();hit=0;
 document.querySelectorAll("[data-key]").forEach(b=>b.classList.remove("on"))
}
function visible(id){for(const x of ["menu","lobby","game"])$(x).hidden=x!==id}
function select(n){
 index=(n+3)%3;$("number").textContent="QUADRO 0"+(index+1)+"　/　03";$("chapter").textContent=Quadri.maps[index].name
}
select(0);$("prev").onclick=()=>select(index-1);$("next").onclick=()=>select(index+1);
const song=$("song");song.volume=.44;
function soundUi(){
 document.querySelectorAll(".music").forEach(b=>{
   b.textContent=b.closest("header")?(song.paused?"♫":"♫ ✓"):(song.paused?"♫ Musica":"Ⅱ Musica");
   b.setAttribute("aria-label",song.paused?"Avvia musica":"Ferma musica");
   b.setAttribute("aria-pressed",String(!song.paused))
 });
 if("mediaSession"in navigator)navigator.mediaSession.playbackState=song.paused?"paused":"playing"
}
function play(){
 song.play().catch(()=>{soundUi();$("offline").textContent="Audio non disponibile"});
 if(location.protocol!=="file:"&&"mediaSession"in navigator&&window.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({
  title:"La sera degli archi",artist:"L’Acquedotto",artwork:[{src:"icona-512.png",sizes:"512x512",type:"image/png"}]})
}
song.onplay=song.onpause=soundUi;
if("mediaSession"in navigator){
 navigator.mediaSession.setActionHandler("play",play);
 navigator.mediaSession.setActionHandler("pause",()=>song.pause());
 navigator.mediaSession.setActionHandler("stop",()=>{song.pause();song.currentTime=0})
}
document.querySelectorAll(".music").forEach(b=>b.onclick=()=>song.paused?play():song.pause());soundUi();
async function awake(){
 if(!navigator.wakeLock||locked||document.hidden||mode==="menu")return;
 try{locked=await navigator.wakeLock.request("screen");locked.addEventListener("release",()=>locked=null)}catch{}
}
$("full").onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}};
if(!document.fullscreenEnabled)$("full").hidden=true;
function tell(title,msg,button,action){
 const el=$("notice");el.hidden=false;$("subtitle").textContent=net?"STANZA　"+net.code.slice(0,4):"L’ACQUEDOTTO";
 $("title").textContent=title;$("message").textContent=msg;$("go").textContent=button;
 $("go").hidden=!action;$("go").onclick=action||null;clear()
}
function restoreBar(){
 $("pause").textContent=paused?"▷":"Ⅱ";$("notice").hidden=true;
 $("stage").textContent=net?(net.role?"Tu · "+Visir.names[index]:"Tu · Principe"):(auto?"Soluzione · ":"")+(mode==="walk"?Quadri.maps[index].name:"Duello · "+Visir.names[index]);
 $("act").textContent=mode==="walk"?"Salta":"Attacca";$("up").textContent=mode==="walk"?"Sali":"Para";
 $("controls").style.visibility=auto?"hidden":"visible";screen.height=mode==="walk"?700:553;
 $("game").classList.toggle("duel",mode==="fight");
 c.setTransform(.7,0,0,.7,0,0);clear()
}
function pause(){
 if(!["fight","walk"].includes(mode)||!$("notice").hidden&&!paused)return;
 paused=!paused;clear();net?.send();
 if(paused)tell("Pausa",mode==="walk"?"Tieni la freccia per correre. Salta sui varchi e usa Sali dal piano inferiore.":"Tieni premuto Attacca per colpire più volte. Per difenderti tieni premuto Para.","Riprendi",pause);
 else restoreBar()
}
$("pause").onclick=pause;
function home(){
 ++session;waiting=0;net?.stop();net=null;duel=explore=renderDuel=renderLevel=null;
 locked?.release().catch(()=>{});mode="menu";paused=false;auto=solo=false;
 clear();visible("menu");select(index);$("notice").hidden=true;if(location.protocol!=="file:")history.replaceState(null,"",location.pathname);
 try{sessionStorage.removeItem("sfida10")}catch{}
}
$("home").onclick=$("close").onclick=$("back").onclick=home;
function fight(){
 mode="fight";delay=0;clear();
 if(!net)duel=Duelli.crea(index);
 renderDuel=Duelli.renderer(c,index,img);restoreBar();awake()
}
function walk(resume=false){
 mode="walk";paused=false;if(!resume)explore=Quadri.create(index);else explore.last=keys();
 renderDuel=null;duel=null;renderLevel=Quadri.painter(c,index,img);restoreBar();awake()
}
async function start(free=false,solution=false){
 const id=++session;Duelli.enable();auto=solution;solo=free;
 try{await ready}catch{alert("Risorse mancanti. Riapri la pagina con la connessione attiva.");return}
 if(id!==session)return;
 visible("game");paused=false;if(free)fight();else walk()
}
$("start").onclick=()=>start();$("practice").onclick=()=>start(true);$("solve").onclick=()=>start(false,true);
function done(){
 if(net||solo){
   mode="result";
   const win=duel.winner===(net?.role||0);
   tell(win?"Vittoria":"Sconfitta",net?(net.role?"L’altro giocatore può avviare la rivincita.":"Invita lo stesso visir a un nuovo scontro."):"Duello con "+Visir.names[index],
    net?.role?"":"Rivincita",net?.role?null:()=>{duel=Duelli.crea(index,!!net);fight();net?.send()});
 }else if(duel.winner===0){explore.won=true;walk(true)}else fight()
}
function ending(){
 if(auto){auto=false;walk();return}
 if(index<2){select(index+1);walk()}
 else{mode="result";tell("La chiusa è aperta","Hai superato i tre visir dell’acquedotto.","Rigioca",()=>{select(0);walk()})}
}
const inc=(id,fn)=>$(id).onclick=fn;
function lobby(){
 $("local").hidden=false;$("lan").hidden=true;
 mode="lobby";visible("lobby");$("shareBox").hidden=$("retry").hidden=true;$("invites").hidden=false;
 $("netInfo").textContent="";$("roomTitle").textContent="Sfida un amico";
 $("info").textContent="Crea una stanza come principe oppure usa un invito per giocare come visir.";
 $("code").value="";awake()
}
inc("multi",lobby);
function save(){
 if(!net||net.manual||!duel)return;
 try{sessionStorage.setItem("sfida10",JSON.stringify({code:net.code,role:net.role,duel}))}catch{}
}
async function dial(code,role,saved=null){
 $("lan").hidden=true;
 if(!Rete.valid(code)){$("netInfo").textContent="Inserisci il link oppure i 16 caratteri della stanza.";return}
 if(!window.isSecureContext||!window.RTCPeerConnection){$("netInfo").textContent="Serve HTTPS con WebRTC abilitato.";return}
 Duelli.enable();const id=++session;
 net?.stop();net=null;waiting=0;paused=auto=solo=false;$("notice").hidden=true;clear();mode="lobby";visible("lobby");
 $("invites").hidden=true;$("shareBox").hidden=!!role;$("retry").hidden=true;
 $("pin").textContent=code.match(/.{4}/g).join(" ");
 $("roomTitle").textContent=role?"Sei il visir":"Sei il principe";
 $("info").textContent=role?"Cerco il principe nella stanza.":"Invia il link o il codice a un solo amico. Lascia aperta la pagina.";
 $("netInfo").textContent="In attesa del secondo giocatore…";
 $("retry").onclick=()=>dial(code,role,duel);
 try{await ready}catch{$("netInfo").textContent="Risorse mancanti. Ricarica la pagina.";return}
 if(id!==session)return;
 duel=saved||Duelli.crea(index,true);select(duel.i);
 if(location.protocol!=="file:")history.replaceState(null,"",location.pathname);
 net=Rete.connect(code,role,{
  paused:()=>paused,
  packet:()=>role?{keys:take()}:{state:duel},
  snapshot:s=>{
   if(id!==session)return;
   duel=s;select(s.i);
   if(mode==="result"&&s.winner<0)fight()
  },
  ready(){if(id!==session)return;visible("game");fight();save()},
  problem(msg){if(id===session){$("netInfo").textContent=msg;$("retry").hidden=false}}
 });save()
}
inc("host",()=>dial(Rete.newCode(),0));inc("join",()=>dial(Rete.parse($("code").value),1));
const invite=()=>location.protocol==="file:"?net.code:location.origin+location.pathname+"#sfida="+net.code;
inc("copy",async()=>{try{await navigator.clipboard.writeText(invite());$("netInfo").textContent="Link copiato. In attesa dell’amico…"}catch{prompt("Copia il link",invite())}});
inc("share",async()=>{if(!navigator.share)return $("copy").click();try{await navigator.share({title:"L’Acquedotto",...(location.protocol==="file:"?{text:invite()}:{url:invite()})})}catch(e){if(e.name!=="AbortError")$("copy").click()}});
function manualPanel(){
 ++session;net?.stop();net=null;waiting=0;clear();paused=auto=solo=false;
 mode="lobby";visible("lobby");$("notice").hidden=true;
 for(const x of ["shareBox","retry","invites","local","sent"])$(x).hidden=true;
 $("lan").hidden=false;$("roomTitle").textContent="Stessa rete Wi-Fi";
 $("info").textContent="Il principe crea l’offerta. Il visir la incolla qui e restituisce la risposta. I due codici contengono dati di rete. Scambiateli in privato.";
 $("offer").hidden=$("answer").hidden=false;$("accept").hidden=true;
 $("netInfo").textContent="";$("remote").value="";$("remote").placeholder="Incolla l’offerta AQ1 del principe";$("remote").hidden=false
}
$("local").onclick=manualPanel;
async function manual(role,final=false){
 const text=$("remote").value.trim();
 if((role||final)&&!text){$("netInfo").textContent="Incolla il codice ricevuto.";return}
 const id=++session;Duelli.enable();
 $("netInfo").textContent="Preparo il collegamento…";
 try{
  await ready;if(id!==session)return;
  if(!final){
    net?.stop();duel=Duelli.crea(index,true);
    net=Rete.direct(role,{paused:()=>paused,packet:()=>role?{keys:take()}:{state:duel},
      snapshot:s=>{duel=s;select(s.i);if(mode==="result"&&s.winner<0)fight()},
      ready(){visible("game");fight()}})
  }
  const value=await net.exchange(role||final?text:"");
  if(id!==session||mode!=="lobby")return;
  $("offer").hidden=$("answer").hidden=true;$("accept").hidden=!!role||final;
  $("sent").hidden=!value;$("out").value=value;
  $("remote").value="";$("remote").hidden=!!role||final;$("remote").placeholder="Incolla la risposta AQ2 del visir";
  $("netInfo").textContent=role?"Invia la risposta al principe e attendi.":final?"Attendo il visir. Se il collegamento non si apre, verifica che i dispositivi possano comunicare tra loro.":"Invia l’offerta al visir e incolla qui la sua risposta."
 }catch(e){if(id===session)$("netInfo").textContent=e.message.includes("indirizzo")?e.message:"Controlla il codice e la connessione Wi-Fi. Puoi ricreare l’offerta dal menu."}
}
$("offer").onclick=()=>manual(0);$("answer").onclick=()=>manual(1);$("accept").onclick=()=>manual(0,true);
$("copyLan").onclick=async()=>{try{await navigator.clipboard.writeText($("out").value);$("netInfo").textContent="Codice copiato. Invialo all’altro giocatore."}catch{$("out").select();$("out").setSelectionRange(0,$("out").value.length)}};

function invited(){
 const code=Rete.parse(location.hash);
 if(!Rete.valid(code))return false;
 lobby();$("code").value=code;$("info").textContent="Hai ricevuto una sfida. Tocca Entra per collegarti come visir.";$("host").hidden=true;return true
}
$("multi").onclick=()=>{$("host").hidden=false;lobby()};
if(!invited()){
 try{const a=JSON.parse(sessionStorage.getItem("sfida10"));if(a&&Rete.valid(a.code)&&Rete.validMatch(a.duel)&&[0,1].includes(a.role)){
   lobby();$("info").textContent="C’è un duello interrotto su questo telefono.";$("retry").hidden=false;$("retry").onclick=()=>dial(a.code,a.role,a.duel)
 }}catch{}
}
function input(mask){if(mode==="fight"||mode==="walk"){hit|=mask;if(net?.role)net.send()}}
for(const b of document.querySelectorAll("[data-key]")){
 const mask=+b.dataset.key;
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touches.set(e.pointerId,mask);b.classList.add("on");input(mask)};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{touches.delete(e.pointerId);if(!(keys()&mask))b.classList.remove("on");if(net?.role)net.send()};
 b.oncontextmenu=e=>e.preventDefault()
}
addEventListener("keydown",e=>{
 if(!["fight","walk"].includes(mode)||e.ctrlKey||e.altKey||e.metaKey)return;
 const m={ArrowLeft:1,ArrowRight:2,ArrowUp:mode==="walk"&&(keys()&3)?8:4,Space:8,ShiftRight:8,ShiftLeft:8}[e.code];
 if(e.code==="KeyP"&&!e.repeat)pause();
 if(!m)return;e.preventDefault();if(!e.repeat&&!paused){keyboard.set(e.code,m);input(m)}
});
addEventListener("keyup",e=>keyboard.delete(e.code));addEventListener("blur",clear);
document.addEventListener("visibilitychange",()=>{clear();save();net?.send();if(!document.hidden)awake()});
addEventListener("pagehide",save);
let last=performance.now(),waiting=0;
function frame(now){
 requestAnimationFrame(frame);
 let dt=Math.min(.09,(now-last)/1000);last=now;
 if(document.hidden||paused||!["walk","fight"].includes(mode))return;
 if(net){
  if(now-lastSync>900){save();lastSync=now}
  const msg=net.status();
  if(msg){
    if(!waiting)waiting=now;
    $("hint").textContent=msg+" · duello sospeso";clear();
    if(now-waiting>8500&&msg.startsWith("Connessione")&&$("notice").hidden)tell("Connessione interrotta",net.manual?"Scambiate nuovi codici per un altro duello.":"Lo stato del duello è conservato.","Ricollega",()=>net.manual?manualPanel():dial(net.code,net.role,duel));
    return
  }
  if(waiting){waiting=0;$("notice").hidden=true;clear()}
 }
 if(mode==="walk"){
   const action=Quadri.step(explore,dt,auto?Quadri.demo(explore):take());
   renderLevel(explore);$("hint").textContent=Quadri.hint(explore);
   if(action==="fight"){renderLevel=null;fight()}
   if(action==="end")ending()
 }else{
   if(!net?.role)Duelli.tick(duel,dt,auto?8:take(),net?net.keys():0);
   renderDuel(duel,net?.role||0);
   $("hint").textContent=net?"Duello in rete · "+(net.role?"Sei a destra":"Sei a sinistra"):auto?"Dimostrazione automatica":"Tieni premuto Attacca per ripetere il colpo.";
   if(duel.winner>=0){delay+=dt;if(delay>.96)done()}
 }
}
requestAnimationFrame(frame);
let promptInstall;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();promptInstall=e;$("install").hidden=false});
$("install").onclick=async()=>{if(promptInstall){await promptInstall.prompt();promptInstall=null;$("install").hidden=true}};
if(location.protocol!=="file:"&&"serviceWorker"in navigator)navigator.serviceWorker.register("./sw.js").then(()=>navigator.serviceWorker.ready).then(()=>{$("offline").textContent="GIOCO SINGOLO DISPONIBILE OFFLINE"}).catch(()=>{});
})();
