"use strict";
// Cinque tavole originali, inquadrature, particelle e meccanismi in coordinate 1600 × 900.
function Prologo(ctx, foto, tela){
  const PI=Math.PI,TAU=2*PI,clamp=x=>Math.max(0,Math.min(x,1));
  function ease(t,a,b){const x=clamp((t-a)/(b-a));return x*x*(3-2*x)}
  const peak=(x,w)=>Math.exp(-x*x/(w*w));
  let seed=9421;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  let c=ctx;
  function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
  function grad(x,y,u,v,colors){
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));return g
  }
  function disk(x,y,r,f,n=0){
    c.beginPath();c.arc(x,y,r,0,TAU);
    if(n){c.strokeStyle=f;c.lineWidth=n;c.stroke()}else{c.fillStyle=f;c.fill()}
  }
  function glow(x,y,r,f,p=1){
    if(p<.002)return;
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,f);g.addColorStop(1,f+"00");
    c.save();c.globalAlpha*=clamp(p);c.globalCompositeOperation="screen";
    rect(x-r,y-r,2*r,2*r,g);c.restore()
  }
  function star(x,y,r,k,f,ink=null,ratio=.52){
    c.beginPath();
    for(let i=0;i<k*2;i++){
      const a=i*PI/k,d=i%2?r*ratio:r;
      c.lineTo(x+d*Math.cos(a),y+d*Math.sin(a))
    }
    c.closePath();c.fillStyle=f;c.fill();
    if(ink){c.lineWidth=1.6;c.strokeStyle=ink;c.stroke()}
  }
  const brass=["#35160e","#bd7834","#ffe5a0","#8c481d","#33160d"];
  function rivet(x,y,r){
    disk(x,y+3,r+1,"#070b13");
    disk(x,y,r,grad(x-r,y-r,x+r,y+r,brass));disk(x-r*.25,y-r*.36,r*.23,"#ffeac4")
  }
  function rosette(x,y,r){
    star(x,y,r,8,"#193345","#d6a559",.75);
    star(x,y,r*.89,8,"#20212c","#87502b",.73);
    for(let i=0;i<8;i++){
      c.save();c.translate(x,y);c.rotate(i*PI/4);
      c.beginPath();c.moveTo(0,0);c.lineTo(-r*.145,-r*.44);c.lineTo(0,-r*.78);c.lineTo(r*.145,-r*.44);c.closePath();
      c.fillStyle=grad(-r*.14,0,r*.14,0,["#07314a","#317d85","#0c3345"]);c.fill();
      c.strokeStyle="#b88548";c.lineWidth=1.1;c.stroke();c.restore()
    }
    rivet(x,y,r*.16)
  }
  function make(w,h,draw){
    const img=tela(w,h);c=img.getContext("2d");draw();c=ctx;return img
  }
  const door=make(812,900,()=>{
    rect(0,0,812,900,grad(0,0,810,0,["#030d17","#182e3b","#112536","#071421"]));
    for(let y=-1;y<7;y++)for(let x=0;x<5;x++){
      const u=x*160+74,v=y*160+50;
      rosette(u,v,76);star(u+80,v+80,31,8,"#1d4e54","#946237",.72);
      for(let j of [-1,1])for(let k of [-1,1]){
        star(u+j*51,v+k*51,13,4,"#be9154",null,.45)
      }
    }
    for(let x of [26,680,756,793]){
      rect(x-5,0,36,900,"#04080f");
      rect(x,0,25,900,grad(x,0,x+25,0,brass));
      for(let y=10;y<900;y+=56)rivet(x+12,y,5);
    }
    for(let y of [65,835]){
      rect(0,y-23,795,46,"#0b111c");rect(0,y-19,795,38,grad(0,y-19,0,y+19,brass));
      for(let j=40;j<790;j+=64)rivet(j,y,9)
    }
    for(let y=15;y<900;y+=54)rosette(731,y,21);
    for(let j=0;j<39000;j++)rect(810*rnd(),900*rnd(),.5+rnd()*2,.65+rnd(),rnd()<.5?"#00000035":"#f6bb6933");
    rect(0,0,810,900,grad(0,0,0,900,["#02060bbb","#13091b04","#010711aa"]));
  });
  const gate=make(1800,1270,()=>{
    for(let j=0;j<8;j++){
      const x=86+235*j;
      const iron=grad(x-19,0,x+19,0,["#020d16","#205266","#102433","#0e141b","#70472a","#241c1c"]);
      rect(x-19,0,38,1160,iron);
      for(let y of [155,834,1100]){
        rect(x-26,y,52,36,"#12171e");
        for(let dy of [0,28])rect(x-25,y+dy,50,8,grad(x-25,0,x+25,0,brass));
        rivet(x,y+17,9)
      }
      c.beginPath();c.moveTo(x,1110);c.lineTo(x-40,1175);c.lineTo(x,1260);c.lineTo(x+40,1175);
      c.closePath();c.fillStyle=iron;c.fill();c.strokeStyle="#b88943";c.lineWidth=3;c.stroke()
    }
    for(let y of [127,862]){
      rect(0,y-14,1800,28,grad(0,y-14,0,y+14,["#b67a46","#231815","#132934","#050810"]));
      for(let j=0;j<8;j++)rosette(86+235*j,y,44)
    }
  });
  const wheel=make(520,520,()=>{
    c.translate(260,260);disk(0,0,247,"#040b14");
    for(let [r,w] of [[238,11],[219,3],[185,6],[162,2],[145,10]]){
      disk(0,0,r,grad(-r,-r,r,r,brass),w)
    }
    for(let j=0;j<48;j++){
      c.rotate(PI/24);star(0,201,13,4,"#cc934b",null,.37);
      if(j%2===0)rivet(0,227,5)
    }
    rosette(0,0,165)
  });
  const motes=Array.from({length:115},()=>[rnd()*1600,rnd()*900,1+rnd()*2.9,rnd()*TAU]);
  function dust(t,wind,ink){
    c.save();c.globalCompositeOperation="screen";
    for(const [x,y,r,p] of motes){
      c.globalAlpha=.22+.19*Math.sin(t*1.7+p);
      disk((x+t*r*wind+Math.sin(p+t)*12+3200)%1600,(y-r*t*8+1800)%900,r*.76,ink)
    }
    c.restore()
  }
  function sparks(t,x,y,count,f,speed,gravity){
    if(t<0||t>1.3)return;
    c.save();c.globalCompositeOperation="lighter";
    for(let j=0;j<count;j++){
      const [u,v,r,p]=motes[j], dx=speed*Math.sin(p)*u/1600,dy=speed*Math.cos(p)*v/900;
      c.globalAlpha=clamp(1-t*(.8+r*.26));c.strokeStyle=f;c.lineWidth=r*.76;
      c.beginPath();for(let i of [t,t+.018])c.lineTo(x+dx*i,y+dy*i+gravity*i*i);
      c.stroke()
    }
    c.restore()
  }
  function camera(i,z,x=.5,y=.5){
    c.translate((1-z)*x*1600,(1-z)*y*900);c.scale(z,z);
    c.drawImage(foto[i-1],0,0,1600,900)
  }
  function flash(f,a){c.save();c.globalAlpha=clamp(a);rect(0,0,1600,900,f);c.restore()}
  function seal(t){
    const f=ease(t,20.2,22.05),bounce=Math.max(0,t-22.05);
    const gap=800*(1-f)+Math.sin(bounce*38)**2*10*Math.exp(-bounce*10);
    if(t<20.2)return;
    for(const sign of [-1,1]){
      c.save();c.translate(800,0);c.scale(-sign,1);
      rect(-gap-6,0,92,900,grad(-gap,0,86-gap,0,["#000a17aa","#000a1700"]));
      c.drawImage(door,-811-gap,0);c.restore();
    }
    if(t<22.05)return;
    const a=ease(t,22.05,22.55);
    c.save();c.translate(800,450);c.scale(.66+.34*a,.66+.34*a);
    c.globalAlpha=a;
    c.rotate(-1.6*(1-ease(t,22.05,23.2)));
    c.drawImage(wheel,-260,-260);c.restore();
    glow(800,450,460,"#ff9643",.6*peak(t-22.1,.19));
    sparks(t-22.05,800,450,100,"#ffcb71",580,350);
    for(let j=0;j<3;j++){
      const time=22.66+j*.42,ang=j*TAU/3-PI/2;
      if(t<time)continue;
      const x=800+Math.cos(ang)*126,y=450+Math.sin(ang)*126;
      const col=["#5bffc3","#58caff","#ff5346"][j];
      const p=peak(t-time,.17);
      glow(x,y,190,col,.5+p*.4);disk(x,y,35,"#291528");
      star(x,y,34,8,"#0c1820","#ffcd77",.8);
      star(x,y,24,4,col,"#fff5b4",.6);disk(x-4,y-5,5,"#fcffea");
      glow(x,y,62,col,.64);sparks(t-time,x,y,42,col,210,210)
    }
    if(t>23.7){
      flash("#000915",.69*ease(t,23.7,24.5));c.save();c.globalAlpha=ease(t,23.85,24.65);
      c.textAlign="center";c.fillStyle="#ffdda0";c.font='88px Georgia, "DejaVu Serif", serif';
      c.fillText("L’acquedotto",800,467);
      c.font='bold 24px Georgia, "DejaVu Serif", serif';c.fillText("I   T R E   S I G I L L I",800,536);
      c.restore()
    }
  }
  function frame(t){
    c.save();c.scale(c.canvas.width/1600,c.canvas.height/900);
    c.save();
    if(t<4.2){
      camera(1,1+.11*ease(t,0,4.2),.59,.38);
      glow(125,315,470,"#ffb74c",.13+.08*Math.sin(t*1.8));
      const p=peak(t-2.65,.16);
      glow(966,171,47,"#96ffff",p);
      if(p>.01)star(966,171,34*p,4,"#fffcee",null,.12)
    }else if(t<8.4){
      const u=ease(t,4.2,6.42);
      camera(2,1.52-.52*u,.43,.45);
      const power=ease(t,6.36,8.35);
      glow(1513,239,125+power*314,"#35ebff",.36+power*.54);
      for(let j=0;j<4;j++){
        c.save();c.translate(1513,239);c.rotate(j*1.9+t*2);c.globalAlpha=power*.7;
        c.strokeStyle="#aeffff";c.lineWidth=1.6+j;
        c.beginPath();c.ellipse(0,0,42+power*(174+j*35),26+j*11,0,0,4.7);c.stroke();c.restore()
      }
      sparks(t-7.5,1513,239,86,"#61edff",590,93);
      glow(1513,239,80+power*160,"#ffffff",power*.96)
    }else if(t<12.5){
      const impact=Math.max(0,t-9.9);
      const shake=13*Math.sin(impact*63)*Math.exp(-impact*7);
      c.translate(0,shake);
      camera(3,1.04+.095*ease(t,8.45,12.5),.44,.35);
      glow(1360,420,590,"#61f5ff",.44*peak(t-8.6,.6));
    }else if(t<17){
      const u=ease(t,12.5,17);
      camera(4,1.29-.27*u,.06+.94*u,.47);
      for(let [x,y] of [[300,186],[522,90],[1306,130]])glow(x,y,83,"#ffab34",.29+.09*Math.sin(x+t*8));
      glow(1400,225,370,"#ffa333",.18+.28*u)
    }else{
      camera(5,1.03+.23*ease(t,17,21.8),.5,.4);
      for(let [x,y] of [[451,243],[488,172],[549,148],[651,85],[946,90],[1046,153],[1143,244],[1272,326]]){
        glow(x,y,93,"#ffad38",.23+.085*Math.sin(x+t*5))
      }
    }
    c.restore();
    dust(t,t>12.5?4:11,t>6.5&&t<12.5?"#a8faff":"#ffdc8a");
    if(t>=8.4&&t<12.5){
      const u=clamp((t-9.05)/.85),v=Math.max(0,t-9.9);
      const offset=-(1-u*u)*1160-24*Math.abs(Math.sin(v*23))*Math.exp(-v*10);
      c.drawImage(gate,-205,offset-255);
      for(const x of [116,586,1056,1526])sparks(v,x,898,32,"#ffab4a",440,240);
      flash("#1d4559",.22*ease(t,9.3,10.6))
    }
    seal(t);
    const vignette=c.createRadialGradient(800,415,300,800,415,984);
    vignette.addColorStop(0,"#00081300");vignette.addColorStop(1,"#01071094");rect(0,0,1600,900,vignette);
    flash("#edffff",peak(t-8.4,.155));
    flash("#ffdeb1",.62*peak(t-17,.24));
    flash("#010912",Math.max(1-ease(t,0,.94),.95*peak(t-12.5,.26),ease(t,25.85,26.85)));
    c.restore()
  }
  return {frame,duration:27}
}
if(typeof module!=="undefined")module.exports=Prologo;
