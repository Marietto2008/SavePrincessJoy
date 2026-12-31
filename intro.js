"use strict";
(()=>{
  const qs=new URLSearchParams(location.search);
  if(["801","802","803"].includes(qs.get("level")))return;
  const el=id=>document.getElementById(id);
  const panel=el("prologo"), menu=el("menu"), replay=el("rivedi"), sound=el("suono");
  const skip=el("salta"),pause=el("pausa"),status=el("attesa"),screen=el("film");
  const dir="";
  let film=null,request=0,instance=0,playing=false,paused=false,hiddenPause=false;
  let time=0,prev=0;
  const fx=new Audio();
  // La copia in memoria è ricercabile anche con server HTTP privi di Range.
  sound.disabled=true;
  fetch(dir+"rumori.ogg").then(r=>{
    if(!r.ok)throw Error("Audio non disponibile");
    return r.blob()
  }).then(data=>{
    fx.src=URL.createObjectURL(data);fx.load()
  }).catch(()=>{sound.hidden=true});
  fx.onloadedmetadata=()=>{sound.disabled=false};
  fx.onerror=()=>{sound.hidden=true;mute()};
  fx.preload="auto";fx.volume=.82;
  let enabled=false;
  function mute(){
    enabled=false;fx.pause();sound.textContent="Attiva audio";sound.setAttribute("aria-pressed","false")
  }
  function listen(){
    if(!enabled||paused||!playing)return;
    sound.textContent="Disattiva audio";sound.setAttribute("aria-pressed","true");
    fx.currentTime=time;
    fx.play().catch(e=>{if(e.name!=="AbortError")mute()})
  }
  function finish(){
    instance++;playing=false;cancelAnimationFrame(request);
    fx.pause();panel.hidden=true;menu.hidden=false;document.body.style.overflow="";
    replay.focus({preventScroll:true});
  }
  function tick(now){
    if(!playing||paused)return;
    time+=Math.min(.25,Math.max(0,(now-prev)/1000));prev=now;
    if(time>=film.duration){finish();return}
    if(enabled&&!fx.seeking&&fx.readyState>=2&&Math.abs(fx.currentTime-time)>.18)fx.currentTime=time;
    film.frame(time);request=requestAnimationFrame(tick)
  }
  function toggle(){
    if(!playing)return;
    paused=!paused;pause.textContent=paused?"Riprendi":"Pausa";
    if(paused){cancelAnimationFrame(request);fx.pause()}
    else {prev=performance.now();listen();request=requestAnimationFrame(tick)}
  }
  async function show(){
    const id=++instance;
    panel.hidden=false;menu.hidden=true;document.body.style.overflow="hidden";
    status.hidden=false;status.textContent="L’acquedotto";pause.disabled=true;
    skip.focus({preventScroll:true});screen.hidden=true;
    try{
      if(!film){
        const photos=await Promise.all([1,2,3,4,5].map(i=>new Promise((resolve,reject)=>{
          const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=dir+i+".webp"
        })));
        if(id!==instance)return;
        film=Prologo(screen.getContext("2d",{alpha:false}),photos,(w,h)=>{
          const a=document.createElement("canvas");a.width=w;a.height=h;return a
        });
      }
      if(id!==instance)return;
      time=0;prev=performance.now();paused=false;playing=true;hiddenPause=false;
      status.hidden=true;screen.hidden=false;pause.disabled=false;pause.textContent="Pausa";
      film.frame(0);listen();request=requestAnimationFrame(tick);
      if(document.hidden){hiddenPause=true;toggle()}
    }catch(err){
      console.error("Caricamento del prologo",err);
      status.textContent="Prologo non disponibile. Apertura del menu…";
      setTimeout(()=>{if(id===instance)finish()},1600)
    }
  }
  replay.onclick=show;skip.onclick=finish;pause.onclick=toggle;
  sound.onclick=()=>{
    if(enabled)mute();
    else {
      enabled=true;sound.textContent="Disattiva audio";sound.setAttribute("aria-pressed","true");
      if(!playing||paused){
        fx.play().then(()=>{if(!playing||paused)fx.pause()}).catch(mute)
      }else listen();
    }
  };
  document.addEventListener("visibilitychange",()=>{
    if(!playing)return;
    if(document.hidden&&!paused){hiddenPause=true;toggle()}
    else if(!document.hidden&&hiddenPause){hiddenPause=false;if(paused)toggle()}
  });
  document.addEventListener("keydown",ev=>{
    if(panel.hidden||ev.repeat)return;
    if(ev.key==="Escape"){ev.preventDefault();finish()}
    if(ev.code==="KeyP"){ev.preventDefault();toggle()}
  });
  if(document.getElementById("lobby").hidden&&!location.hash&&!qs.has("quadri")&&!qs.has("fine"))show()
})();
