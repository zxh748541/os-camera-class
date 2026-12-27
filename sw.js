// Public application shell only. The tab verifies and caches encrypted media separately.
const release='camera-lab-shell-1e40dc9a93c292';
const root=new URL('./',self.location.href);
const entry=new URL('index.html',root).href;
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
let ensuring;
function remember(address){
 if(ensuring)return ensuring;
 ensuring=(async()=>{
  const cache=await caches.open(release);
  if(await cache.match(entry))return true;
  const response=await fetch(address,{cache:'force-cache',priority:'low',credentials:'omit'});
  if(!response.ok||!(await response.clone().text()).includes('camera-release-1e40dc9a93c292'))return false;
  await cache.put(entry,response);
  for(const name of await caches.keys())if(name.startsWith('camera-lab-shell-')&&name!==release)await caches.delete(name);
  return true
 })().catch(()=>false).finally(()=>{ensuring=null});
 return ensuring
}
self.addEventListener('message',e=>{
 if(e.data!=='cache-course' ||!e.source?.url)return;
 const u=new URL(e.source.url);
 if(u.origin===root.origin&&[root.pathname,root.pathname+'index.html',root.pathname+'start.html'].includes(u.pathname)){
  u.hash='';e.waitUntil(remember(u.href))
 }
});
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.mode!=='navigate'||req.method!=='GET'||u.origin!==root.origin||![root.pathname,root.pathname+'index.html',root.pathname+'start.html'].includes(u.pathname))return;
 const ver=u.searchParams.get('v');
 event.respondWith((async()=>{
  const hit=await caches.open(release).then(cache=>cache.match(entry)).catch(()=>null);
  if(hit&&(!ver||Number(ver)<=7))return hit;
  try{const r=await fetch(req);if(!r.ok&&hit)return hit;return r}
  catch{if(hit)return hit;const prior=await caches.match(entry);if(prior)return prior;throw Error('Network unavailable')}
 })())
});
// The initiating tab checks its own class code and opens each authenticated block.
// This worker only maps native media ranges. No session key or playable bytes are persisted.
const streamBase=new URL('stream/',root).href;
self.addEventListener('message',event=>{
 if(event.data==='camera-stream-7')event.ports[0]?.postMessage('ready-7')
});
function rangeFor(header,length){
 if(!header)return [0,length-1];
 const m=/^bytes=(\d*)-(\d*)$/.exec(header);
 if(!m||(!m[1]&&!m[2]))return null;
 const x=m[1]?Number(m[1]):Math.max(0,length-Number(m[2]));
 const y=m[1]&&m[2]?Math.min(length-1,Number(m[2])):length-1;
 return x<=y&&x<length?[x,y]:null
}
async function mediaResponse(event,match){
 const client=await self.clients.get(event.clientId);
 if(!client)return new Response(null,{status:404});
 const [,token,size,ext]=match,length=Number(size);
 const req=event.request,range=req.headers.get('range'),bounds=rangeFor(range,length);
 if(!bounds)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+length}});
 let [offset,end]=bounds;
 const headers={'Accept-Ranges':'bytes','Content-Type':ext==='m4a'?'audio/mp4':'video/mp4',
  'Content-Length':String(end-offset+1),'Cache-Control':'private, no-store'};
 if(range)headers['Content-Range']='bytes '+offset+'-'+end+'/'+length;
 let dead=false,abort;
 function stopReading(){dead=true;abort?.()}
 const stream=new ReadableStream({
  async pull(controller){
   if(dead)return;
   const first=token[0]==='1'?327680:196608;
   const i=offset<first?0:1+Math.floor((offset-196608)/393216);
   const start=i===1?first:i?196608+(i-1)*393216:0;
   const chan=new MessageChannel(),port=chan.port1;
   let timer;
   try{
    const block=await new Promise((ok,no)=>{
     abort=()=>{port.postMessage('cancel');no(Error('Interrupted media'))};
     port.onmessage=e=>e.data instanceof ArrayBuffer?ok(e.data):abort();
     timer=setTimeout(abort,75000);
     client.postMessage({kind:'camera-block-7',token,i},[chan.port2]);
    });
    if(dead)return;
    const count=Math.min(end-offset+1,block.byteLength-offset+start);
    if(!(count>0))throw Error('Missing media block');
    controller.enqueue(new Uint8Array(block,offset-start,count));
    offset+=count;
    if(offset>end)controller.close()
   }catch(e){if(!dead)controller.error(e)}
   finally{clearTimeout(timer);abort=null;port.close()}
  },
  cancel(){stopReading()}
 });
 return new Response(stream,{status:range?206:200,headers})
}
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(streamBase))return;
 const m=/^([01][0-9a-f]{32})\/([1-9]\d{0,7})\.(mp4|m4a)$/.exec(req.url.slice(streamBase.length));
 if(!m||!['video','audio'].includes(req.destination))return event.respondWith(new Response(null,{status:404}));
 event.respondWith(mediaResponse(event,m))
});
