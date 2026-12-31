"use strict";
// Tutte le distanze sono espresse in pixel di rendering (1600 × 1000).
window.Profondita=(()=>{
 const pi=Math.PI, clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
 let active=true, mx=0,my=0,inside=false;
 const button=document.getElementById("depth"),reduced=matchMedia("(prefers-reduced-motion: reduce)");
 try {active=localStorage.getItem("acqua7-depth")!=="0"}catch{}
 function sync(){
   if(!button)return;
   button.textContent=active?"2,5D":"2D";
   button.setAttribute("aria-pressed",String(active));button.title="Cambia profondità (V)"
 }
 if(button)button.onclick=()=>{
   active=!active;sync();button.blur();
   try{localStorage.setItem("acqua7-depth",active?"1":"0")}catch{}
 };
 sync();
 addEventListener("keydown",ev=>{
   if(button&&ev.code==="KeyV"&&!ev.repeat&&!ev.altKey&&!ev.ctrlKey&&!ev.metaKey)button.click()
 });
 addEventListener("pointermove",e=>{
   if(e.pointerType==="touch")return;
   const b=e.target.closest?.("canvas,#gameContainer")?.getBoundingClientRect();
   inside=!!b;if(!b)return;
   const r=Math.min(b.width/1600,b.height/1000);
   mx=clamp((e.clientX-b.x-b.width/2)/(r*800),-1,1);
   my=clamp((e.clientY-b.y-b.height/2)/(r*500),-1,1)
 },{passive:true});
 addEventListener("blur",()=>inside=false);
 document.addEventListener("pointerleave",()=>inside=false);
 function eye(){
   let x=0,y=0,last;
   return (a,b,t)=>{
     const k=last===undefined?1:1-Math.exp(-6*clamp(t-last,0,.1));last=t;
     x+=(clamp(a+(inside?mx*.52:0),-1,1)-x)*k;
     y+=(clamp(b+(inside?my*.38:0),-1,1)-y)*k;
     return reduced.matches?[0,0]:[x,y]
   }
 }
 function noise(n=8){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
 function layer(w,h,paint){
   const b=document.createElement("canvas");b.width=w;b.height=h;paint(b.getContext("2d"));return b
 }
 function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function grad(c,x,y,u,v,cols){
   const g=c.createLinearGradient(x,y,u,v);
   cols.forEach((s,j)=>g.addColorStop(j/(cols.length-1),s));return g
 }
 function path(c,d,fill,stroke,w=1){
   const a=typeof d==="string"?new Path2D(d):d;
   if(fill){c.fillStyle=fill;c.fill(a)}
   if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(a)}
 }
 function line(c,x,y,u,v,w,col){
   c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=col;c.stroke()
 }
 function polygon(c,pts,fill,stroke,w){
   const p=new Path2D();pts.forEach(([x,y],j)=>j?p.lineTo(x,y):p.moveTo(x,y));p.closePath();path(c,p,fill,stroke,w)
 }
 function glow(c,x,y,w,h,col){
   c.save();c.translate(x,y);c.scale(w,h);
   const p=c.createRadialGradient(0,0,0,0,0,1);p.addColorStop(0,col);p.addColorStop(1,col.slice(0,7)+"00");
   rect(c,-1,-1,2,2,p);c.restore()
 }
 // Arcate successive, con la faccia interna orientata verso il punto di fuga.
 function portico(n,near){
   const pitch=near?365:215;
   return layer(1960,near?445:410,c=>{
     const random=noise(135+n);
     const [dark,base,side,light]=n===2?["#372134","#744335","#b57249","#ffca75"]:["#0c2131","#1d4453","#477181","#ecbb75"];
     c.scale(pitch/355,pitch/355);
     for(let j=0;j<1960/pitch;j++){
       c.save();c.translate(j*355,52);
       const dx=23-8*j;
       const d="M0 620V0H355V620H329V210Q329 84 177.5 31Q26 84 26 210V620Z";
       c.save();c.translate(dx,0);path(c,d,dark);c.restore();
       path(c,d,grad(c,0,0,0,495,[side,base,dark,base]));
       c.save();c.clip(new Path2D(d));
       for(let row=1;row<23;row++){
         const y=row*22;
         line(c,0,y,355,y,1.8,"#07132148");line(c,0,y+1.6,355,y+1.6,1,"#eab87830");
         for(let u=row%2?34:0;u<355;u+=68)line(c,u,y-22,u,y,1.4,"#100e2244")
       }
       for(let k=0;k<1100;k++)rect(c,random()*355,random()*375,1+random()*11,random()*2,random()<.5?"#fff1c51a":"#0b13232b");
       c.restore();
       const outline="M17 526V210Q17 77 177.5 19Q338 77 338 210V526";
       path(c,outline,null,dark,16);path(c,outline,null,side,12);path(c,outline,null,light,2);
       for(let a=0;a<2;a++){
         c.save();if(a){c.translate(355,0);c.scale(-1,1)}
         for(let k=0;k<15;k++){
           const t=k/15,x=17+160*t*t,y=210-266*t+75*t*t;
           line(c,x-7*(1-t),y-t*9,x+7*(1-t),y+t*9,2.4,dark)
         }
         for(let k=0;k<4;k++)rect(c,0,190+6*k,42-k*3,6,k%2?base:side);
         rect(c,0,191,42,2,light);c.restore()
       }
       for(let k=0;k<11;k++)rect(c,32*k,-26,5,21,base);
       rect(c,0,-29,356,4,side);rect(c,0,-31,356,2,light);
       rect(c,0,-10,356,16,grad(c,0,-10,0,6,[light,side,base,dark]));
       rect(c,0,7,356,6,dark);rect(c,0,13,356,1.5,light);c.restore()
     }
   })
 }
 function panorama(img,n,arena=false){
   const get=eye(),rng=noise(27),ice=n===1,fire=n===2;
   const far=portico(n,false),near=portico(n,true);
   const sky=layer(1780,1080,c=>{
     c.drawImage(img,0,0,1780,1080);
     rect(c,0,0,1780,1080,[arena?"#07303c44":"#1038420c","#102c685b","#97261349"][n]);
     rect(c,0,290,1780,760,grad(c,0,290,0,1050,["#07364f00",fire?"#d7825b99":ice?"#567aaca6":"#75abb694","#102437"]));
     for(let j=0;j<12;j++){
       const x=1130+rng()*280;
       polygon(c,[[x,90],[x+5+rng()*40,90],[x-490,822],[x-550-rng()*120,822]],grad(c,x,120,x-490,822,["#fff4bd17","#fff4bd00"]))
     }
   });
   const haze=layer(1600,1000,c=>{
     rect(c,0,0,1600,1000,grad(c,0,arena?50:250,0,1000,arena?
       ["#010e20d6","#05152b4f","#07132979","#07152bdc"]:
       ["#03112400","#13253315",ice?"#061c4680":fire?"#39111b69":"#04213864","#031320c2"]));
     for(const x of [0,1600])rect(c,x?1300:0,0,300,1000,grad(c,x,0,x?1300:300,0,["#010821a6","#06202b00"]))
   });
   const waterfall=layer(120,390,c=>{
     for(let j=0;j<95;j++){
       const x=26+rng()*68;
       line(c,x,3,x+(x-60)*.5,390,1+rng()*5,grad(c,0,5,0,390,["#ecfffe61","#a9ffff27","#abffff00"]))
     }
     glow(c,60,8,48,9,"#f7ffffb0")
   });
   return (c,t,a,b)=>{
     const [x,y]=get(a,b,t);
     c.save();c.drawImage(sky,-90+x*66,-39+y*30);
     const v=arena?-65:0;
     const fx=-162+x*43,fy=431+y*19+v;
     c.globalAlpha=.37;c.drawImage(far,fx,fy);c.globalAlpha=1;
     for(let j=0;j<4;j++){
       const u=fx+215*(1+j*2)+31;
       c.drawImage(waterfall,u-47,fy+26,94,375);
       for(let k=0;k<12;k++){
         const p=(t*.68+k*.083+j*.43)%1;
         line(c,u+Math.sin(k*25)*23,fy+27+p*272,u+Math.sin(k*25)*23,fy+37+p*272+35*p,1.6,'rgba(226,255,255,'+.32*(1-p)+')')
       }
     }
     c.globalAlpha=arena?.73:.79;c.drawImage(near,-159+21*x,665+v*1.95+y*9);c.globalAlpha=1;
     c.drawImage(haze,0,0);
     for(let j=0;j<30;j++){
       const u=(j*349+15*x+Math.sin(t*.86+j)*24+1600)%1600;
       glow(c,u,917-(t*(6+j%9)+137*j)%750,2+j%5,2+j%5,"#ffe7a597")
     }
     c.restore();return [x,y]
   }
 }
 function slab(c,x,y,left,right,n){
   c.save();c.scale(.2,.2);
   x*=5;y*=5;
   const v=800,rand=noise(x+1827+y),d=.101;
   const P=(u,s)=>[u+(v-u)*s, y+7-(y-203)*s];
   const pal=[["#836147","#edc393","#fff0cb"],["#566375","#b4c6cf","#f5ecd8"],["#8b4730","#dc945c","#ffdb98"]][n];
   if(left&&x<v||right&&x+160>v){
     const u=left&&x<v?x:x+160,[r,b]=P(u,d);
     polygon(c,[[u,y+6],[r,b],[r,b+37],[u,y+49]],grad(c,u,y,r,y,["#150f1d","#4e3230","#1c1926"]));
     line(c,u,y+22,r,b+16,2,"#b37746")
   }
   for(let j=0;j<2;j++){
     const a=x+j*80,b=a+80;
     const p=[P(a,0),P(b,0),P(b,d),P(a,d)];
     polygon(c,p,grad(c,a,y-(y-203)*d,a,y+8,[pal[0],pal[1],j?pal[1]:pal[2]]),"#432b2e",1.3);
     c.save();c.beginPath();p.forEach(([u,w])=>c.lineTo(u,w));c.closePath();c.clip();
     for(let k=0;k<155;k++){
       const [u,w]=P(a+rand()*80,rand()*d);
       rect(c,u,w,rand()*7+1,.4+rand(),rand()>.42?"#48261925":"#fff7dd59")
     }
     c.restore();line(c,...P(a+2,0),...P(a+2,d),1.25,pal[2])
   }
   for(const [s,t,col] of [[.098,.089,"#facd80"],[.089,.066,"#134452"],[.066,.062,"#fcd589"],[.012,.01,"#9d573e"]])
     polygon(c,[P(x,s),P(x+160,s),P(x+160,t),P(x,t)],col);
   for(let a=x+10;a<x+160;a+=20)polygon(c,[P(a-8,.077),P(a,.088),P(a+8,.077),P(a,.067)],"#ffdb92");
   c.restore()
 }
 function lamp(c,x,y,scale){
   c.save();c.translate(x,y);c.scale(scale,scale);
   const metal=grad(c,-32,0,32,0,["#3b1a1b","#d28339","#fff4b1","#cf7e2e","#572719"]);
   for(let j=49;j<480;j+=13){
     c.beginPath();c.ellipse(0,-j,j%2?4:2,8,0,0,2*pi);c.lineWidth=2.8;c.strokeStyle=metal;c.stroke()
   }
   glow(c,0,0,125,133,"#ff8815a1");glow(c,0,0,62,70,"#ffb32da0");
   path(c,"M0 -52Q4 -35 29 -22L24 25Q2 34 0 56Q-2 34 -24 25L-29 -22Z",metal,"#492221",2);
   path(c,"M-25 -20H25L21 23H-21Z",grad(c,-25,0,25,0,["#ff7617","#ffe578","#fffbd0","#ffcd4c","#ff6f09"]));
   for(let j=-2;j<3;j++)line(c,j*12,-22,j*10,26,2,metal);
   for(const y of [-27,-22,23,28])rect(c,-31,y,62,4,metal);
   for(let j=-2;j<=2;j++)polygon(c,[[j*8,-29],[j*8-3,-32],[j*8,-35],[j*8+3,-32]],"#14465a");
   c.restore()
 }
 function frame(n){
   return layer(1840,1100,c=>{
     c.translate(120,50);
     const blue=["#0a1a28","#0c273e","#291831"][n];
     for(let q=0;q<2;q++){
       c.save();if(q){c.translate(1600,0);c.scale(-1,1)}
       const arch="M-120 1050V-54H828V-18C512 -8 90 67 34 380V1050Z";
       path(c,arch,blue);
       c.save();c.clip(new Path2D(arch));
       rect(c,-120,0,230,1060,grad(c,-100,0,134,0,["#031322",blue,"#34272a","#98704c","#2d1f24","#051928"]));
       const R=noise(723);
       for(let j=0;j<1750;j++){
         const x=R()*636,y=R()*320;line(c,x,y,x+8,y+7,2,"#ac865329")
       }
       for(let k=0;k<4;k++){
         c.save();c.translate(-k*13,-k*9);
         path(c,arch,null,k%2?"#805436":"#edc576",k===1?10:3);c.restore()
       }
       for(let j=0;j<13;j++){
         const t=j/13;
         c.save();c.translate(14+513*t*t,315-482*t+170*t*t);c.rotate(Math.atan2(-482+340*t,1026*t));
         for(let k=0;k<8;k++){
           c.rotate(pi/4);path(c,"M0 0L-3 -7L0 -13L3 -7Z",k%2?"#117482":"#154756","#d5a666",1)
         }c.restore()
       }
       c.restore();
       for(const y of [355,374,944,958])rect(c,-120,y,175,14,grad(c,0,y,0,y+14,["#d6975b","#563f2d","#27191c","#0b141f"]));
       for(let j=0;j<15;j++){
         const y=390+j*37;
         polygon(c,[[19,y],[29,y+17],[19,y+34],[9,y+17]],"#0f414a","#b07e4f",2)
       }
       lamp(c,q?189:140,q?198:258,q?.82:.97);c.restore()
     }
   })
 }
 function marble(n){
   return layer(1600,204,c=>{
     c.translate(0,-596);
     const r=noise(753),pal=[["#143942","#356569","#254653"],["#142642","#4a7090","#244561"],["#2e1e2e","#713b39","#542b2a"]][n];
     const colors=["#9affd6","#bde9ff","#ffd99c"];
     rect(c,0,596,1600,204,grad(c,0,596,0,800,[pal[0],pal[1],pal[2]]));
     const proj=(x,y)=>[800+(x-800)*(y-376)/385,y];
     const ys=[596,619,649,689,744,800];
     for(let j=0;j<5;j++){
       const a=ys[j],b=ys[j+1];
       for(let k=-8;k<8;k++){
         const x=800+192*k;
         polygon(c,[proj(x,a),proj(x+192,a),proj(x+192,b),proj(x,b)],(j+k)%2?"#fff1c209":"#07132c1c","#061326a0",2);
         line(c,...proj(x+3,a),...proj(x+3,b),1.5,"#fae3bf51")
       }
       line(c,0,a+2,1600,a+2,1.3,"#ffefbf52")
     }
     for(let k=0;k<7000;k++)rect(c,r()*1600,596+r()*205,r()*9+1,r()+.25,k%2?"#fff2bb13":"#040e221b");
     c.save();c.translate(800,704);c.scale(1,.202);
     for(const [r,a] of [[408,5],[391,3],[313,9],[302,2],[145,3],[123,5]]){
       c.beginPath();c.arc(0,0,r,0,2*pi);c.lineWidth=a;c.strokeStyle="#f1bc72b0";c.stroke()
     }
     for(let k=0;k<24;k++){
       c.rotate(pi/12);
       path(c,"M-39 -221L0 -299L39 -221L0 -144Z",k%2?"#0923337c":"#2d857e71","#edc087af",3);
       path(c,"M-41 -353L0 -386L41 -353L0 -319Z","#07101d5a","#deba78d4",4)
     }
     c.restore();
     for(const x of [154,1446]){
       glow(c,x,684,155,136,"#ffb15857");
       for(let k=0;k<92;k++)rect(c,x+(r()-.5)*122,599+r()*191,20+r()*41,1+r()*1.5,"#ffdd8f22")
     }
     for(const y of [596,601,792,797])rect(c,0,y,1600,2,"#ffcf80");
     glow(c,800,600,740,84,colors[n]+"51");
     rect(c,0,597,1600,203,grad(c,0,597,0,800,["#09142466","#07153100","#020c163c"]));
   })
 }
 function hall(img,n){
   const sky=panorama(img,n,true),tile=marble(n),front=frame(n);
   const mask=layer(1600,303,c=>rect(c,0,0,1600,303,grad(c,0,0,0,303,["#020b19e8","#051625a9","#04142400"])));
   let at=[0,0];
   return {
     begin(c,t,h,e){
       at=sky(c,t,(h+e-1588)/932+Math.sin(.38*t)*.105,Math.sin(.42*t)*.16);
       c.drawImage(tile,0,596);rect(c,0,800,1600,200,"#061825");
       glow(c,h,748,220,50,"#ffd87930");glow(c,e,748,220,50,["#a3ffd73d","#86cfff45","#ff785951"][n])
     },
     reflection(c,draw,x,y){
       c.save();c.beginPath();c.rect(0,761,1600,30);c.clip();c.translate(0,1522);c.scale(1,-1);
       c.globalAlpha=.19;draw();c.restore();
       c.save();c.globalAlpha=clamp(1-(761-y)/300,.25,1);
       glow(c,x,760,190,20,"#040911e0");c.restore()
     },
     finish(c){
       c.save();c.beginPath();c.rect(0,0,1600,792);c.clip();
       c.drawImage(front,-120-73*at[0],-50-30*at[1]);c.drawImage(mask,0,0);c.restore();
       rect(c,0,792,1600,8,"#061825")
     }
   }
 }
 return {get active(){return active},panorama,frame,slab,hall}
})();
