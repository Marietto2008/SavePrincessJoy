"use strict";
window.Duelli=(()=>{
  const guida="← → Movimento    ·    ↑ Parata    ·    Maiusc o Spazio Attacco    ·    P Pausa";
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
  const tau=Math.PI*2,gold="#ffcf78",ivory="#fff4d8",mint="#6affe0";
  const cache=new WeakMap();
  function sprites(image,hero){
    if(cache.has(image))return cache.get(image);
    // Bordo sinistro, alto, destro, basso e asse del corpo per ogni posa.
    const rects=hero==="strike"?[
      [0,0,613,396,395],[598,0,1254,394,1009],
      [0,410,613,795,383],[590,410,1254,795,996],
      [0,807,613,1227,389],[585,807,1254,1229,1002]
    ]:hero?[
      [0,0,410,399,204],[421,0,819,399,621],[850,0,1254,399,1043],
      [0,422,403,795,179],[411,422,828,722,632],[838,422,1254,796,1052],
      [0,839,398,1239,209],[399,838,852,1239,586],[853,816,1254,1240,1050]
    ]:[
      [0,0,377,397,203],[377,0,846,388,644],[849,0,1254,398,1071],
      [0,404,388,808,204],[371,415,850,802,651],[850,411,1254,814,1050],
      [0,816,387,1244,195],[360,816,848,1245,634],[850,816,1254,1246,1060]
    ];
    const result=rects.map(([x,y,r,d,base],idx)=>{
      const a=document.createElement("canvas");a.width=r-x;a.height=d-y;
      const ctx=a.getContext("2d",{willReadFrequently:true});ctx.drawImage(image,-x,-y);
      const data=ctx.getImageData(0,0,a.width,a.height),p=data.data;
      for(let j=0;j<p.length;j+=4){
        const xx=(j/4)%a.width+x,yy=Math.floor(j/4/a.width)+y;
        // I lembi del mantello si sporgono sopra la lama della posa accanto.
        if(hero==="strike"&&((idx===0||idx===2||idx===4)&&xx>575&&yy<y+282||
          (idx===1||idx===3||idx===5)&&xx<615&&yy>y+292)){
          p[j+3]=0;continue
        }
        if(!hero&&((idx===3&&xx>=374&&yy>723)||(idx===4&&xx<389&&yy<=723)||
          (idx===6&&xx>=364&&yy>1164)||(idx===7&&xx<389&&yy<=1164))){
          p[j+3]=0;continue
        }
        const alpha=clamp((243-Math.min(p[j],p[j+1],p[j+2]))/81);
        if(alpha>0&&alpha<1)for(let k=0;k<3;k++)p[j+k]=(p[j+k]-252*(1-alpha))/alpha;
        p[j+3]=255*alpha
      }
      ctx.putImageData(data,0,0);return {a,dx:base-x}
    });
    cache.set(image,result);return result
  }
  function glow(c,x,y,r,col){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+"00");
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  // Brevi effetti di metallo, aria e pietra generati localmente.
  let ac;
  function enable(){
    try{
      if(!ac)ac=new AudioContext();
      if(ac.state==="suspended")ac.resume().catch(()=>{})
    }catch{}
  }
  function sound(type){
    if(!ac||ac.state!=="running")return;
    const ring=type==="clash",hit=type==="strike",n=ac.sampleRate,d=ring?.52:hit?.34:.24;
    const buf=ac.createBuffer(1,Math.floor(n*d),n),a=buf.getChannelData(0);
    let z=0;
    for(let j=0;j<a.length;j++){
      const t=j/n,r=(Math.random()-.5);
      z+=((hit?.038:.22)*(r-z));
      a[j]=ring?(.18*r*Math.exp(-90*t)+.06*(Math.sin(t*14300)+Math.sin(t*21440)+Math.sin(t*9347)))*Math.exp(-10*t):
        hit?(2.2*z+.17*Math.sin(530*t+6*Math.sin(t*18)))*Math.exp(-15*t):
        .46*z*Math.sin(Math.PI*t/d)**2
    }
    const s=ac.createBufferSource();s.buffer=buf;s.connect(ac.destination);s.start()
  }
  // Una simulazione per stanza. Gli unici dati di ingresso sono quattro pulsanti.
  function crea(i,online=false){
    const fighter=(x,hp)=>({x,hp,guard:false,attack:-1,hurt:0,turn:0,block:0,queue:0});
    return {i,online,p:[fighter(610,5),fighter(990,online?5:3+i)],time:0,winner:-1,
      clock:1.55-i*.22,hits:0,since:10,fx:null}
  }
  function tick(s,dt,a,b){
    s.time+=dt;
    if(s.winner>=0)return;
    const [h,v]=s.p,i=s.i,dec=n=>Math.max(0,n-dt);
    s.clock=dec(s.clock);s.since+=dt;
    if(!s.online){
      const cover=i>0&&s.hits>=4-i&&s.since<1.38;
      b=cover?4:v.x-h.x>383?1:s.clock?0:8
    }
    const contact=[];
    for(const k of [0,1]){
      const f=s.p[k],other=s.p[1-k],dir=k?-1:1,buttons=k?b:a;
      f.hurt=dec(f.hurt);f.block=dec(f.block);f.queue=dec(f.queue);
      if(f.hurt){f.x-=dir*102*dt;f.guard=false;continue}
      const run=Number(!!(buttons&2))-Number(!!(buttons&1));
      f.x+=run*dt*(k&&!s.online?112+i*20:225);
      const wind=k&&!s.online?.62-.09*i:.19;
      if(buttons&8)f.queue=.24;
      f.guard=!!(buttons&4)&&(f.attack<0||f.attack>wind+.15);
      if(f.attack<0&&f.queue>0&&!f.guard&&!f.block){
        f.attack=0;f.turn++;f.queue=0;
        if(!s.online&&k)s.clock=1.96-i*.17
      }
      if(f.attack>=0){
        const prev=f.attack;f.attack+=dt;
        if(prev<wind){
          f.x+=dir*Math.min(Math.max(0,(other.x-f.x)*dir-363),235*dt);
          if(f.attack>=wind)contact.push(k)
        }
        if(f.attack>=wind+.46)f.attack=-1
      }
    }
    h.x=Math.max(227,Math.min(1068,h.x));v.x=Math.min(1373,Math.max(532,v.x));
    if(v.x-h.x<305){h.x=(h.x+v.x-305)*.5;v.x=h.x+305}
    if(!contact.length)return;
    const k=contact[0],victim=s.p[1-k],hand=k?-1:1;
    const gap=v.x-h.x;
    if(gap>430){s.fx={t:s.time,k,type:0};return}
    const both=contact.length===2,parry=both||victim.guard;
    if(parry){
      victim.block=.24;
      if(both){h.block=v.block=.22;h.attack=v.attack=-1}
      if(!s.online){s.hits=0;s.clock=k?1.32:.29}
    }else{
      victim.hp--;victim.hurt=.27;victim.attack=-1;
      if(!s.online){s.hits=k?0:s.hits+1;s.since=0;s.clock=k?1.13:Math.max(s.clock,.55)}
      if(!victim.hp)s.winner=k
    }
    s.fx={t:s.time,k,type:parry?2:1,x:both?(h.x+v.x)/2:victim.x-hand*(parry?(k?84:153):52),y:k?480:533}
  }
  function renderer(c,i,images){
    const pr=sprites(images.lame,true),vz=sprites(images.assalti,false),extended=sprites(images.fendenti,"strike");
    const bottom=761,slow=matchMedia("(prefers-reduced-motion: reduce)").matches;
    const depthHall=Profondita.hall(images.veduta,i);
    let last=-1;
    function text(str,x,y,size,ink=ivory,font="system-ui",weight=600){
      c.font=weight+" "+size+"px "+font;c.fillStyle=ink;c.textAlign="center";c.fillText(str,x,y)
    }
    function box(x,y,w,h,ink){c.fillStyle=ink;c.fillRect(x,y,w,h)}
    function beam(x,y,r,col,a=1){
      c.save();c.globalAlpha=clamp(a);c.globalCompositeOperation="screen";glow(c,x,y,r,col);c.restore()
    }
    function line(x,y,u,v,col,w){
      c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()
    }
    function body(s,x,y,scale,opacity=1){
      c.save();c.globalAlpha*=opacity;
      c.drawImage(s.a,x-s.dx*scale,y-s.a.height*scale,s.a.width*scale,s.a.height*scale);c.restore()
    }
    function shade(x,w){
      c.save();c.translate(x,bottom+1);c.scale(1,.092);glow(c,0,0,w,"#010710");c.restore()
    }
    function shock(x,y,p,col,sz=1){
      if(p<0||p>=1)return;
      c.save();c.globalAlpha=1-p;

      const r=sz*(20+p*310);
      for(let j=0;j<40;j++){
        const a=tau*j/40,d=r*(.37+(j*29%31)/40),u=Math.cos(a),v=Math.sin(a);
        line(x+d*u,y+d*v+82*p*p,x+d*.77*u,y+d*.77*v+82*p*p,j%2?ivory:col,1+j%4)
      }
      c.restore();beam(x,y,sz*179,col,(1-p)**2)
    }
    function angledBlade(angle){
      const {a,dx}=extended[i*2+1],pivot=dx-[228,236,237][i],v=a.height-[160,170,176][i];
      const b=document.createElement("canvas");b.width=a.width;b.height=a.height;
      const ctx=b.getContext("2d");
      ctx.drawImage(a,pivot,0,a.width-pivot,a.height,pivot,0,a.width-pivot,a.height);
      ctx.translate(pivot,v);ctx.rotate(angle);
      ctx.drawImage(a,0,v-33,pivot+3,66,-pivot,-33,pivot+3,66);
      return {a:b,dx}
    }
    const defence=angledBlade(1.69),rising=angledBlade(.51);
    return function paint(s,role=0){
      const [h,v]=s.p,time=s.time,x=h.x,y=v.x,deep=Profondita.active,won=s.winner===0,lost=s.winner===1;
      const wind=v.attack>=0&&v.attack<(s.online?.19:.62-i*.09);
      const sword=v.attack>=0&&!wind&&v.attack<(s.online?.46:.9-i*.09);
      const deflect=v.guard||v.block,turn=v.turn,stun=v.hurt;
      const attack=h.attack,guard=h.guard||h.block,hurt=h.hurt;
      const motion=attack,age=s.fx?time-s.fx.t:0;
      const push=motion<0?0:ease((motion-.04)/.12)*(1-ease((motion-.29)/.22));
      const hx=x+push*Math.min(116,Math.max(0,y-x-(deflect?352:273)));
      const ex=y+(won?66*ease(age/.43):deflect?80:0);
      const hf=hurt||lost?5:guard?2:motion<0||motion>.46?0:motion<.13?6:motion<.35?7:8;
      const foePose=deflect?defence:sword?(turn%2?extended[2*i]:rising):vz[3*i+(wind||stun||won?0:1)];
      const heroPose=pr[hf],alpha=won?1-ease((age-.3)/.58):1;
      const heroScale=1.08+(slow||hf!==0?0:.006*Math.sin(time*4));
      const enemyScale=1+(slow||wind||sword?0:.006*Math.sin(time*3));
      const showHero=()=>body(heroPose,hx,bottom,heroScale);
      const showEnemy=()=>body(foePose,ex,bottom,enemyScale,alpha);
      if(deep){
        depthHall.begin(c,time,hx,ex);
        depthHall.reflection(c,showHero,hx,bottom);depthHall.reflection(c,showEnemy,ex,bottom)
      }else{c.drawImage(images.veduta,0,0,1600,1000);box(0,0,1600,1000,"#00192388")}
      shade(hx,190);shade(ex,222*alpha);
      if(sword&&!guard){showHero();showEnemy()}else{showEnemy();showHero()}
      if(s.fx&&s.fx.t!==last){
        last=s.fx.t;
        if(age<.4)sound(["swing","strike","clash"][s.fx.type])
      }
      if(s.fx?.type)shock(s.fx.x,s.fx.y,age/.32,s.fx.type===2?mint:gold,slow?.33:.72);
      if(deep)depthHall.finish(c);
      const fade=c.createLinearGradient(0,0,0,239);
      fade.addColorStop(0,"#020e19fc");fade.addColorStop(.55,"#041625ce");fade.addColorStop(1,"#04152400");
      box(0,0,1600,239,fade);
      box(0,780,1600,30,"#061825");box(0,779,1600,3,"#b58749");
      function life(label,center,value,total,ink){
        text(label,center,70,53,ivory,"Georgia");
        for(let j=0;j<total;j++){
          c.save();c.translate(center+(j-(total-1)/2)*58,126);c.rotate(Math.PI/4);
          box(-16,-16,32,32,ink);box(-12,-12,24,24,j<value?ink:"#071724");c.restore()
        }
      }
      life("Principe"+(!role?" · Tu":""),273,h.hp,5,mint);
      life(Visir.names[i]+(role?" · Tu":""),1327,v.hp,s.online?5:3+i,Visir.colors[i]);
      const own=s.fx?.k===role;
      const title=s.winner>=0?(s.winner===role?"Vittoria":"Sconfitta"):
        s.fx&&age<.52?["A vuoto",own?"Colpito!":"Colpo subito",own?"Lame incrociate":"Parata!"][s.fx.type]:
        s.p[role].guard?"In guardia":y-x>455?"Avvicinati":wind&&!role?"In arrivo!":"In duello";
      text(title,800,102,58,gold,"Georgia")
    }
  }
  return {sprites,glow,enable,sound,crea,tick,renderer}
})();
