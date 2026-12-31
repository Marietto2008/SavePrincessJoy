"use strict";
window.Quadri=(()=>{
 const maps=[
  {name:"Il primo arco",w:320,top:[[32,128],[160,288]],plate:80,sword:111,exit:236,enemy:213},
  {name:"La vasca degli echi",w:320,top:[[32,128],[192,288]],plate:270,sword:154,exit:76,enemy:101},
  {name:"La chiusa",w:640,top:[[32,192],[256,416],[480,608]],plate:590,sword:415,exit:76,enemy:109}
 ];
 const clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),ease=n=>n*n*(3-2*n);
 const high=114,low=178;
 function create(i){
   return {i,x:52,y:i?low:high,dir:1,armed:false,open:false,gate:i!==2,won:false,
    phase:"walk",age:0,t:0,run:false,cam:0,rim:0,last:0,door:0,bars:0}
 }
 function step(p,dt,buttons){
   const m=maps[p.i],upper=p.y===high,near=x=>Math.abs(p.x-x)<15;
   const move=Number(!!(buttons&2))-Number(!!(buttons&1)),tap=buttons&~p.last;
   const support=x=>m.top.some(([a,b])=>x>=a&&x<=b);
   const max=p.gate||upper?m.w-42:159;
   p.last=buttons;p.t+=dt;p.age+=dt;p.run=false;
   p.door=Math.min(1,p.door+dt*Number(p.open)*1.5);
   p.bars=Math.min(1,p.bars+dt*Number(p.gate)*2);
   function change(name){p.phase=name;p.age=0}
   const walk=d=>{p.dir=d;p.run=true;p.x=clamp(p.x+dt*118*d,42,max)};
   if(p.phase==="exit"){if(p.age>1.08)return "end";return}
   if(p.phase==="climb"){
     const u=clamp(p.age/.79,0,1);
     p.y=low-64*ease(clamp(u/.86,0,1));
     p.x=p.edge+p.dir*(-13+29*ease(clamp((u-.69)/.31,0,1)));
     if(u>=1){change("walk");p.y=high}
   }else if(p.phase==="align"){
     if(Math.abs(p.x-p.target)<=Math.max(2.5,118*dt)){p.x=p.target;p.dir=p.face;change("climb")}
     else walk(Math.sign(p.target-p.x))
   }else if(p.phase==="jump"){
     const u=clamp(p.age/.85,0,1);
     p.x=p.from+(p.to-p.from)*u;p.y=high-45*4*u*(1-u);
     if(u===1){p.y=high;change(support(p.x)?"walk":"fall")}
   }else if(p.phase==="fall"){
     p.y=Math.min(low,high+435*p.age*p.age);
     if(p.y>=low)change("walk")
   }else{
     if(move&&!(upper&&p.won&&p.open&&near(m.exit))){
       const prev=p.x;walk(move);
       // Un breve arresto sul ciglio lascia il tempo di appoggiare il secondo dito.
       if(upper&&support(prev)&&!support(p.x)&&p.rim<.36){
         const section=m.top.find(([a,b])=>prev>=a&&prev<=b);
         p.x=move>0?section[1]:section[0];p.rim+=dt;p.run=false
       }else p.rim=0
     }else p.rim=0;
     if(!upper&&p.i===2&&near(80))p.gate=true;
     if(!p.armed&&near(m.sword)&&upper===(p.i===0)){p.armed=true;Duelli.sound("clash")}
     if(upper&&near(m.plate))p.open=true;
     if(upper&&p.armed&&!p.won&&Math.abs(p.x-m.enemy)<45)return "fight";
     if(upper&&p.won&&p.open&&near(m.exit)){p.x=m.exit;p.dir=p.i?-1:1;change("exit");return}
     if(!upper&&tap&12){
       // Prima della presa raggiungi il lato libero, poi porta il bacino sul piano.
       const edges=m.top.flatMap(([l,r])=>[[l,1],[r,-1]]).filter(([x])=>x>32&&x<m.w-32&&(p.gate||x<160));
       const goal=p.armed&&!p.open&&p.i?m.plate:!p.i&&!p.armed?m.sword:p.x;edges.sort((a,b)=>Math.abs(a[0]-goal)-Math.abs(b[0]-goal));
       if(edges.length){
         [p.edge,p.face]=edges[0];p.target=p.edge-p.face*13;change("align")
       }
     }else if(upper&&tap&12){
       p.rim=0;p.from=p.x;p.to=clamp(p.x+p.dir*105,42,m.w-42);
       const gap=m.top.find(([l,r])=>p.dir>0?l>p.x&&l-p.x<109:r<p.x&&p.x-r<109);
       if(gap)p.to=p.dir>0?Math.max(p.to,gap[0]+14):Math.min(p.to,gap[1]-14);
       change("jump")
     }else if(upper&&!support(p.x))change("fall")
   }
   p.cam+= (clamp(p.x-160,0,m.w-320)-p.cam)*Math.min(1,dt*9);
 }
 function demo(p){
   if(p.phase!=="walk")return 0;
   if(p.y===low)return p.x>maps[p.i].sword+14?4:2;
   if(!p.i)return p.x>=108&&p.x<=128?10:2;
   if(!p.open)return 2;
   return maps[p.i].top.some(([x])=>x>32&&p.x>=x&&p.x<x+19)?9:1
 }
 function hint(p){
   if(p.phase==="exit")return "Passaggio aperto";
   if(!p.armed)return ["Prendi la spada a destra, poi salta.","Corri a destra e raccogli la spada.","Passa sulla piastra e cerca la spada nella seconda sala."][p.i];
   if(p.y===low)return "Premi Sali per raggiungere il ripiano.";
   if(!p.open)return p.i?"Attiva la piastra dorata a destra.":"Attiva la piastra a sinistra.";
   return p.won?"Cammina fino alla porta.":p.i?"Salta verso sinistra e affronta il visir.":"Salta verso destra e affronta il visir."
 }
 function painter(c,i,img){
   const m=maps[i],P=Profondita,A=AcquaStage,pan=P.panorama(img.veduta,i);
   const guard=Duelli.sprites(img.assalti,false)[3*i+1],armed=Duelli.sprites(img.lame,true)[0];
   const blade=document.createElement("canvas");blade.width=290;blade.height=170;
   let bg,deep;
   function scenery(){
     deep=P.active;bg=document.createElement("canvas");bg.width=m.w*4;bg.height=800;
     const b=bg.getContext("2d");b.scale(4,4);
     let seed=i+56;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
     for(const x of [14,m.w-14])A.shaft(b,x,-4,197,17);
     for(const [l,r,y] of [...m.top.map(t=>[...t,high]),[32,m.w-32,low]]){
       for(let x=l;x<r;x+=32){
         if(deep){b.save();let off=320*Math.floor(x/320);b.translate(off,0);P.slab(b,x-off,y,x===l,x+32===r,i);b.restore()}
         A.shelf(b,x,y+1,rnd,y===low)
       }
     }
   }
   function actor(s,x,y,dir,sc){
     c.save();c.translate(x,y);c.scale(dir*sc,sc);c.drawImage(s.a,-s.dx,-s.a.height);c.restore()
   }
   return p=>{
     if(!bg||deep!==P.active)scenery();
     if(deep)pan(c,p.t,(p.x-p.cam-160)/168,(p.y-140)/68);
     else c.drawImage(img.veduta,0,0,1600,1000);
     c.save();c.scale(5,5);c.translate(-p.cam,0);
     c.drawImage(bg,0,0,m.w,200);
     A.arch(c,m.exit,high,p.door);
     for(const x of [37,m.w-37]){
       c.save();c.translate(x-32,32);A.brazier(c,p.t+x);c.restore()
     }
     function plate(x,y,on){
       c.fillStyle=on?"#61f7cc":"#ffcc58";c.fillRect(x-14,y-2,28,3);A.jewel(c,x,y+6,4)
     }
     plate(m.plate,high,p.open);
     if(i===2){
       plate(80,low,p.gate);c.save();c.translate(164,124);A.grill(c,{posY:-p.bars*55});c.restore()
     }
     if(!p.armed){
       Visir.sword(blade.getContext("2d"),p.t);c.drawImage(blade,m.sword-25,(i?low:high)-24,50,29)
     }
     if(!p.won)actor(guard,m.enemy,high,i?-1:1,.124);
     const leaving=p.phase==="exit",stair=clamp(p.age/1.05,0,1);
     const id=leaving?68+Math.min(11,Math.floor(stair*12)):p.phase==="climb"?[20,21,21,22,22,23,23,6,0][Math.min(8,Math.floor(p.age*11))]:
       p.phase==="fall"?65:p.phase==="jump"?[17,18,45,46,47,19,51][Math.min(6,Math.floor(p.age*8))]:p.run?8+Math.floor(p.t*14)%8:0;
     if(p.armed&&!id&&p.phase==="walk")actor(armed,p.x,p.y,p.dir,.117);
     else {
       c.save();c.translate(p.x,p.y-(leaving?stair*19:0));const sc=leaving?1-.6*stair:1;
       c.scale(sc*p.dir,sc);if(leaving)c.globalAlpha=1-stair**3;
       c.drawImage(img.eroe,(id%10)*152,Math.floor(id/10)*160,152,160,-30.4,-61.6,60.8,64);c.restore()
     }
     c.restore()
   }
 }
 return {maps,create,step,demo,hint,painter}
})();
