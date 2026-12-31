const prefix="acquedotto-"+self.registration.scope+"-";
const version=prefix+"a37b1fe38458";
const resources=["./", "./1.webp", "./2.webp", "./3.webp", "./4.webp", "./5.webp", "./app.webmanifest", "./arte.js", "./assalti.webp", "./eroe.webp", "./fendenti.webp", "./gioco.js", "./icona-192.png", "./icona-512.png", "./index.html", "./intro.js", "./lame.webp", "./online.js", "./prospettiva.js", "./quadri.js", "./regia.js", "./rete.js", "./rumori.ogg", "./sera.mp3", "./spade.js", "./stile.css", "./veduta.webp"];
self.addEventListener("install",e=>e.waitUntil(caches.open(version).then(c=>c.addAll(resources))));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key);
 await self.clients.claim()
})()));
self.addEventListener("fetch",e=>{
 const req=e.request;
 if(req.method!=="GET"||!req.url.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{
  const store=await caches.open(version);
  const cached=await store.match(req,{ignoreSearch:true});
  if(!cached)return fetch(req);
  const range=req.headers.get("Range")?.match(/^bytes=(\d+)-(\d*)$/);
  if(!range)return cached;
  const data=await cached.blob(),a=Number(range[1]),b=range[2]?Math.min(+range[2],data.size-1):data.size-1;
  if(a>b)return new Response(null,{status:416});
  return new Response(data.slice(a,b+1),{status:206,headers:{"Content-Type":data.type,"Content-Length":String(b+1-a),"Content-Range":"bytes "+a+"-"+b+"/"+data.size,"Accept-Ranges":"bytes"}})
 })())
});
