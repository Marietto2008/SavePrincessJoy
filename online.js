"use strict";
window.Rete=(()=>{
 const alphabet="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
 const newCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>alphabet[b%32]).join("");
 const parse=s=>s.split("#sfida=").pop().replace(/[\s-]/g,"").toUpperCase();
 const valid=s=>s.length===16&&[...s].every(x=>alphabet.includes(x));
 const relays=["wss://relay.primal.net","wss://relay.damus.io","wss://nos.lol","wss://relay.nostr.net","wss://nostr-01.yakihonne.com"];
 const stun=["stun:stun.cloudflare.com:3478","stun:stun.nextcloud.com:3478"];
 function validMatch(s){
   if(!s||s.online!==true||![0,1,2].includes(s.i)||!Array.isArray(s.p)||s.p.length!==2||
     ![-1,0,1].includes(s.winner)||!Number.isFinite(s.time)||s.time<0)return false;
   if(s.fx&&(![0,1,2].includes(s.fx.type)||![0,1].includes(s.fx.k)||!Number.isFinite(s.fx.t)||
     s.fx.type&&![s.fx.x,s.fx.y].every(Number.isFinite)))return false;
   return s.p.every(p=>p&&Number.isInteger(p.hp)&&p.hp>=0&&p.hp<=5&&p.x>=150&&p.x<=1450&&
     [p.attack,p.x,p.block,p.turn,p.hurt].every(Number.isFinite)&&typeof p.guard==="boolean")
 }
 function connect(code,role,callbacks){
   if(!valid(code))throw Error("Codice non valido");
   let room,channel,peer=null,done=false,last=0,remote=0,opPaused=true,busy=false,seen=false;
   let remoteTap=0,prev=0;
   const healthy=()=>!!peer&&performance.now()-last<2000;
   const status=()=>!healthy()?"Connessione in attesa":opPaused?"Avversario in pausa":"";
   let lastBeat=0;
   function beat(){
     const now=performance.now();
     if((document.hidden||callbacks.paused())&&now-lastBeat<750)return;
     lastBeat=now;send()
   }
   function send(){
     if(done||!peer||busy||!channel)return;
     busy=true;
     const m={r:role,p:document.hidden||callbacks.paused(),...callbacks.packet()};
     channel.send(m,{target:peer}).catch(()=>{}).finally(()=>busy=false)
   }
   function message(m,{peerId}){
     if(done||!m||m.r!==1-role||typeof m.p!=="boolean"||peer&&peerId!==peer)return;
     if(!role){
       if(!Number.isInteger(m.keys)||m.keys<0||m.keys>15)return;
       remote=m.p?0:m.keys;remoteTap|=remote&~prev;prev=remote
     }else{
       if(!validMatch(m.state))return;
       callbacks.snapshot(m.state)
     }
     last=performance.now();opPaused=m.p;
     if(!peer)peer=peerId;
     if(!seen){seen=true;callbacks.ready();send()}
   }
   async function dial(){
     try{
       const {joinRoom}=await import("./rete.js");
       if(done)return;
       room=joinRoom({appId:"marietto-acquedotto-v10",identity:"none",password:"spade-"+code,
        relayConfig:{urls:relays},rtcConfig:{iceServers:stun.map(urls=>({urls}))}},code);
       channel=room.makeAction("d10");
       channel.onReceive?.(({byteLength})=>byteLength<2500);
       channel.onMessage(message);
       room.onPeerJoin(({peerId})=>{if(!done&&!peer){peer=peerId;last=-5000;send()}});
       room.onPeerLeave(({peerId})=>{if(peerId===peer){peer=null;remote=remoteTap=prev=0;opPaused=true}});
     }catch(e){if(!done)callbacks.problem("Collegamento non disponibile. Controlla rete e HTTPS.")}
   }
   dial();
   const pulse=setInterval(beat,55);
   const report=setTimeout(()=>{if(!seen&&!done) callbacks.problem("In attesa. Se siete entrambi qui, provate Ricollega o la stessa rete Wi-Fi.")},18000);
   function stop(){
     done=true;clearInterval(pulse);clearTimeout(report);
     if(room)Promise.resolve(room.leave()).catch(()=>{})
   }
   return {code,role,stop,send,status,keys(){const n=remote|remoteTap;remoteTap=0;return n}}
 }
 // Scambio manuale dei dati di connessione. Nessun relay né server ICE.
 function direct(role,callbacks){
   const pc=new RTCPeerConnection({iceServers:[]});
   let channel,done=false,ready=false,when=-5000,remote=0,tap=0,otherPaused=true,token="";
   let lastBeat=0;
   function beat(){
     const now=performance.now();
     if((document.hidden||callbacks.paused())&&now-lastBeat<750)return;
     lastBeat=now;send()
   }
   function send(){
     if(done||channel?.readyState!=="open"||channel.bufferedAmount>4096)return;
     const packet={p:document.hidden||callbacks.paused(),...callbacks.packet()};
     try{channel.send(JSON.stringify(packet))}catch{}
   }
   function bind(ch){
     if(channel||ch.label!=="d10"){ch.close();return}
     channel=ch;ch.onopen=send;
     ch.onmessage=e=>{
       if(done||typeof e.data!=="string"||e.data.length>2500)return;
       let data;try{data=JSON.parse(e.data)}catch{return}
       if(!data||typeof data.p!=="boolean")return;
       if(role){if(!validMatch(data.state))return;callbacks.snapshot(data.state)}
       else{
         if(!Number.isInteger(data.keys)||data.keys<0||data.keys>15)return;
         tap|=data.keys&~remote;remote=data.p?0:data.keys
       }
       otherPaused=data.p;when=performance.now();
       if(!ready){ready=true;callbacks.ready();send()}
     }
   }
   if(!role)bind(pc.createDataChannel("d10"));else pc.ondatachannel=e=>bind(e.channel);
   const timer=setInterval(beat,55);
   async function exchange(text){
     if(role||text){
       const prefix=role?"AQ1-":"AQ2-";
       if(!text.startsWith(prefix)||text.length>24000)throw Error("Codice non valido");
       const sdp=atob(text.slice(4).replace(/\s/g,""));
       if(!sdp.startsWith("v=0")||!sdp.includes("m=application")||/m=(audio|video)/.test(sdp))throw Error("Dati non validi");
       await pc.setRemoteDescription({type:role?"offer":"answer",sdp});
       if(!role)return ""
     }
     await pc.setLocalDescription(role?await pc.createAnswer():await pc.createOffer());
     if(pc.iceGatheringState!=="complete")await new Promise(ok=>{
       const end=()=>{clearTimeout(id);pc.onicegatheringstatechange=null;ok()};
       const id=setTimeout(end,4200);
       pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==="complete")end()}
     });
     if(!pc.localDescription?.sdp.includes("a=candidate:"))throw Error("Nessun indirizzo di rete locale disponibile.");
     token=(role?"AQ2-":"AQ1-")+btoa(pc.localDescription.sdp);
     return token
   }
   return {role,code:"Wi-Fi",manual:true,send,exchange,
    status:()=>performance.now()-when>2000?"Connessione in attesa":otherPaused?"Avversario in pausa":"",
    keys(){let k=tap|remote;tap=0;return k},
    stop(){done=true;clearInterval(timer);channel?.close();pc.close()}
   }
 }
 return {parse,newCode,valid,connect,validMatch,direct}
})();
