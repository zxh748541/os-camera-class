// Public player shell only. The player independently verifies and caches encrypted media.
const release='camera-lab-shell-5edd1bebb55008';
const root=new URL('./',self.location.href);
const entry=new URL('index.html',root).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(release);
 const response=await fetch(entry+'?v=5edd1bebb55008',{cache:'reload'});
 if(!response.ok||!(await response.clone().text()).includes('id="slideView"'))throw Error('Missing course shell');
 await cache.put(entry,response);
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const id of await caches.keys())if(id.startsWith('camera-lab-shell-')&&id!==release)await caches.delete(id);
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.mode!=='navigate'||req.method!=='GET'||u.origin!==root.origin||![root.pathname,root.pathname+'index.html'].includes(u.pathname))return;
 // A versioned link always tries the network first so an instructor can publish updates.
 if(u.searchParams.has('v')&&u.searchParams.get('v')!=='6'&&!u.searchParams.has('ui')&&!u.searchParams.has('t')){
  event.respondWith(fetch(req,{cache:'no-cache'}).then(r=>r.ok?r:Promise.reject()).catch(()=>caches.match(entry)));return
 }
 event.respondWith(caches.open(release).then(cache=>cache.match(entry)).then(hit=>hit||fetch(req)).catch(()=>fetch(req)))
});
