"use strict";
window.AcquaStage=(()=>{
  // Elementi scenici e luci della versione mobile.
  const S=5, tau=2*Math.PI, clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  const gold=["#6b381f","#d68a3a","#ffe0a2","#b86929","#583023"];
  const stone=["#73432f","#cc8a54","#ffe1aa","#d79a5e","#a67450","#5d352c"];
  function grad(c,x,y,u,v,cols){
    const g=c.createLinearGradient(x,y,u,v);
    cols.forEach((s,i)=>g.addColorStop(i/(cols.length-1),s));return g;
  }
  function rect(c,x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
  function oval(c,x,y,w,h,fill){c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=fill;c.fill()}
  function line(c,x,y,u,v,w,color){
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  }
  function path(c,d,fill,edge,width=.24){
    const a=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(a)}
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(a)}
    return a;
  }
  function jewel(c,x,y,r){
    c.save();c.translate(x,y);
    for(let i=0;i<8;i++){
      c.rotate(tau/8);c.beginPath();c.moveTo(0,-r);c.lineTo(r*.23,-r*.47);c.lineTo(0,0);c.lineTo(-r*.23,-r*.47);c.closePath();
      c.fillStyle=i%2?"#117e8a":"#103d57";c.fill(); c.lineWidth=.14;c.strokeStyle="#f6bf66";c.stroke();
    }
    oval(c,0,0,r*.18,r*.18,"#ffe3a2");c.restore()
  }
  function glow(c,x,y,r,col){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    col.forEach(([p,s])=>g.addColorStop(p,s));rect(c,x-r,y-r,2*r,2*r,g);
  }
  function shaft(c,x,top,bottom,w){
    const height=bottom-top;
    c.save();c.translate(x,top);c.scale(w/16,1);
    rect(c,-7,0,14,height,grad(c,-7,0,7,0,stone));
    for(let j=0;j<height;j+=9){
      line(c,-7,j,7,j,.26,"#63331f99");line(c,-7,j+.35,7,j+.35,.22,"#ffe0ab88");
    }
    rect(c,-3.3,1,6.6,height-2,grad(c,-4,0,4,0,["#3f2526","#195468","#157980","#0f3747","#321e24"]));
    for(const a of [-3.3,3.3])line(c,a,1,a,height-1,.35,"#ffe09b");
    for(let j=7;j<height-4;j+=7)jewel(c,0,j,2.9);
    for(let y of [0,height-6]){
      for(let j=0;j<3;j++){
        const span=10-j*.8;rect(c,-span,y+2*j,span*2,2,grad(c,0,y+2*j,0,y+2*j+2,["#ffe9b8","#d69452","#754333"]));
      }
    }
    c.restore()
  }
  function shelf(c,x,y,rnd,lower){
    c.save();c.translate(x,y);
    const depth=lower?11:9;
    rect(c,0,0,32.1,depth,grad(c,0,0,0,depth,["#fff3c9","#ecbb81","#a46037","#62392d","#372122"]));
    rect(c,0,3.7,32.1,3.9,grad(c,0,3.7,0,7.6,["#341e1c","#0b424e","#1a7583","#092e43"]));
    for(let j=0;j<32;j+=4){
      path(c,'M'+j+' 5.7l2 -1.65 2 1.65 -2 1.55Z',j%8?"#236873":"#0d364a","#d89c54",.17);
      oval(c,j+2,5.7,.45,.44,"#ffd989");
    }
    rect(c,0,0,32,.48,"#ffedc3");rect(c,0,2.85,32,.23,"#835038");
    rect(c,0,3.36,32,.31,"#ffdc90");rect(c,0,7.56,32,.3,"#f9b062");
    for(let j=0;j<2;j++){
      const left=j*16;
      path(c,'M'+left+' 0l.9 1.3 -.5 1.6',null,"#5a3c2a",.33);
      line(c,left+1,0,left+1.6,1.3,.28,"#fff0c8");
      for(let k=0;k<34;k++){
        rect(c,left+15*rnd(),.5+rnd()*2.2,rnd()*.8,.08+rnd()*.15,rnd()<.5?"#6c311854":"#fff7c477");
      }
    }
    if(!lower){
      path(c,"M0 8.6L3 11 5 11 6 9H26L27 11H29L32 8.6Z","#654537","#38262b",.18);
      line(c,.6,8.5,31.4,8.5,.24,"#e4995f");
    }
    c.restore()
  }
  function arch(c,x,y,progress){
    c.save();c.translate(x,y);
    const opening="M-17 0V-30Q-17 -41 0 -49Q17 -41 17 -30V0Z";
    const shape=path(c,opening,"#0e2430","#573125",13);
    path(c,opening,null,grad(c,-23,0,23,0,stone),11);
    path(c,opening,null,"#0e4653",7);
    path(c,opening,null,"#daa561",.7);
    for(let i=0;i<2;i++){
      c.save();if(i)c.scale(-1,1);
      for(let j=3;j<30;j+=5)jewel(c,-18,j-31,2.1);
      for(const [a,b] of [[-17,-32],[-15,-37],[-12,-41],[-8,-45],[-4,-48]])jewel(c,a,b,2);
      c.restore()
    }
    c.save();c.clip(shape);
    rect(c,-17,-50,34,51,grad(c,0,-49,0,0,["#ffde8b","#aa603a","#2c2634","#07141e"]));
    glow(c,0,-28,20,[[0,"#fff4bf"],[.28,"#ffb041bd"],[1,"#e6652000"]]);
    for(let i=0;i<9;i++){
      let y=-i*2.7,w=18-i*1.35;
      rect(c,-w,y-2.7,w*2,2.7,grad(c,0,y-2.7,0,y,["#ffdf95","#b47142","#2f2431"]));
    }
    c.save();c.translate(0,-50*progress);
    const panel=grad(c,-16,0,16,0,["#251719","#71361d","#47201c","#914825","#271616"]);
    rect(c,-18,-50,36,51,panel);
    for(let j=-16;j<=16;j+=4){
      line(c,j,-50,j,0,.4,"#1d1214");
      line(c,j+.35,-50,j+.35,0,.25,"#b27641");
    }
    for(const y of [-36,-32,-11,-5,-1]){
      rect(c,-18,y-1,36,1.7,grad(c,0,y-1,0,y+.7,gold));
      for(let j=-14;j<=14;j+=4)oval(c,j,y,.4,.4,"#40231a");
    }
    for(const w of [10.5,9,7.8]){
      oval(c,0,-22,w,w,w===9?"#103a42":grad(c,-10,-31,10,-10,gold));
    }
    jewel(c,0,-22,7.2);
    c.restore();c.restore();
    for(let u of [-19,19]){
      rect(c,u-4,-3,8,3,grad(c,u-4,0,u+4,0,stone));
      rect(c,u-4,-32,8,1.5,grad(c,0,-32,0,-30.5,gold))
    }
    jewel(c,0,-49,4.7);c.restore();
  }
  function grill(c,t){
    const p=-t.posY;
    c.save();c.beginPath();c.rect(0,0,24,55);c.clip();c.translate(0,-p);
    for(let j=4;j<=20;j+=4){
      rect(c,j-1,0,2,46,grad(c,j-1,0,j+1,0,["#221b19","#8f8263","#312834"]));
      path(c,"M"+(j-1.6)+" 45h3.2l-1.6 8Z","#754328","#ffd782",.17)
    }
    for(let y of [6,21,39,44]){
      rect(c,1,y,22,2,grad(c,0,y,0,y+2,gold));
      for(let i=4;i<=20;i+=4)oval(c,i,y+1,.5,.5,"#48242a")
    }
    jewel(c,12,30,6.5);c.restore();
    rect(c,0,0,24,6,grad(c,0,0,0,6,stone));rect(c,0,2,24,2.5,"#113e49");
    for(let j=2;j<24;j+=4)jewel(c,j,3.2,1.6)
  }
  function brazier(c,time){
    c.save();c.translate(32,32);
    let wave=Math.sin(time*8)+.5*Math.cos(time*19);
    glow(c,0,-1,29+wave,[[0,"#fff5b9ef"],[.12,"#ffad2eab"],[.44,"#ff902b51"],[1,"#ff5a0000"]]);
    for(let j=0;j<3;j++){
      c.save();c.translate(.3*j,3);
      c.rotate(.06*wave+j*.055-.06);
      c.scale(1-j*.25,1-j*.22+.04*wave);
      path(c,"M0 1C-5 0 -4 -6 -2.7 -8Q-2 -5 -1.7 -5C-3 -10 1 -11 1 -15C4 -10 1 -9 3 -6C6 -2 2 1 0 1Z",["#f35013","#ffa62c","#fff6aa"][j]);
      c.restore()
    }
    path(c,"M-5 3H5L2 7H-2Z",grad(c,-5,0,5,0,gold),"#35202a",.3);
    rect(c,-5,3,10,.5,"#ffe7a7");rect(c,-1,7,2,6,grad(c,-1,0,1,0,gold));jewel(c,0,13,2.7);
    for(let j=0;j<5;j++){
      const f=(time*.57+j*.36)%1;c.globalAlpha=1-f;
      oval(c,Math.sin(j*17+time*4)*4*f,-5-16*f,.15,.4,"#fff794");
    }
    c.restore()
  }
  return {shelf,arch,grill,brazier,jewel,shaft}})();
"use strict";
window.Visir=(()=>{
  const names=["Mehrān","Sīmān","Ardavān"];
  const colors=["#51f7ba","#72cdff","#ff7062"];
  const art=["lame","assalti","fendenti","veduta"];
  // Ascissa nella sala, piano e numero di sala. Ogni quadro è avviabile singolarmente.
  const blades=[
    [114,1,1,"sul ripiano di partenza, accanto alla piastra"],
    [154,2,1,"al centro del piano inferiore"],
    [98,2,2,"nella seconda sala, al piano inferiore"]
  ];
  function sword(c,t){
    c.clearRect(0,0,290,170);
    c.save();c.translate(145,137);c.scale(1,.09);Duelli.glow(c,0,0,122,"#15101b");c.restore();
    const p=(d,fill,ink="#391d13",w=2)=>{
      const a=new Path2D(d);c.fillStyle=fill;c.fill(a);c.strokeStyle=ink;c.lineWidth=w;c.stroke(a)
    };
    const gradient=(x,y,v,w,colors)=>{
      const g=c.createLinearGradient(x,y,v,w);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
    };
    const bronze=gradient(0,92,0,142,["#784021","#fef1a8","#c77b24","#fff6ad","#9a4218"]);
    const edge=gradient(0,99,0,134,["#c3eeff","#ffffff","#57728a","#dafaff","#ffffff"]);
    p("M84 114Q198 124 259 87Q229 138 84 134Z",edge,"#1b2438",3);
    p("M87 116Q199 126 247 97Q191 128 87 126Z","#274a60","#7992a4",1);
    p("M28 117H87V131H28Q20 137 14 124Q18 110 28 117Z",bronze);
    for(let k=0;k<6;k++)p("M"+(32+7*k)+" 118l4 0 -3 12 -4 0Z","#43251f","#672e11",1);
    p("M70 97Q86 111 92 110L96 137Q78 133 69 151L64 144L79 124L64 102Z",bronze);
    p("M79 115L90 124 79 133 70 124Z","#079392","#fff5b4",3);
    const x=202+34*Math.sin(t*2.7),y=121-(x-190)*.39;
    c.save();c.translate(x,y);c.globalAlpha=.6+.39*Math.sin(6*t);
    Duelli.glow(c,0,0,36,"#fff8c4");
    p("M-22 0L-3 -3L0 -23L3 -3L23 0L3 3L0 23L-3 3Z","#fff","#fff3ab",1);c.restore();
    c.save();c.translate(145,55+Math.sin(t*4)*6);
    p("M-14 -7L0 3L14 -7L14 0L0 12L-14 0Z","#ffe394","#4b2d16",2);c.restore()
  }
  return {names,colors,sword}})();
