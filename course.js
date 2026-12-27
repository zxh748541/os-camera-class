"use strict";
const $=id=>document.getElementById(id);
const art={
 save:'M12 3v12M7 10l5 5 5-5M4 16v5h16v-5',
 chat:'M3 4H21V17H11L5 21V17H3ZM7 9h10M7 12.5h6',
 prior:'M15 5L8 12L15 19',after:'M9 5L16 12L9 19',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4.7 2.5c-1.6 1-1.7 1.3-1.7 2.5m0 3v.1',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2q-8 9.5 0 20 8-10.5 0-20',
 exit:'M10 3H4v18h6M9 12h12m-5-5 5 5-5 5',
 eye:'M2 12Q12 -3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 hidden:'M2 2l20 20M9 5Q17 4 22 12l-3 4M5 8l-3 4q6 9 14 6',
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',
 lab:'M9 3h6m-5 0v7L4 20q0 1 2 1h12q2 0 2-1l-6-10V3M8 14h8',
 film:'M3 4h18v16H3zM7 4v16M17 4v16M3 9h4M3 15h4M17 9h4m-4 6h4',
 monitor:'M2 4h20v13H2zM12 17v4M8 21h8',
 mic:'M9 6v5a3 3 0 0 0 6 0V6a3 3 0 0 0-6 0M5 10v1a7 7 0 0 0 14 0v-1M12 18v4',
 cc:'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2M10 10c-5-4-5 8 0 4M18 10c-5-4-5 8 0 4',
 sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',
 mute:'M3 9H7L12 5V19L7 15H3ZM16 9l6 6M22 9l-6 6',
 list:'M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1',
 link:'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7L11 5M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
 close:'M5 5l14 14m0-14L5 19',play:'M6 4v16l13-8Z',pause:'M6 4h4v16H6zM14 4h4v16h-4z',
 back:'M3 9A10 10 0 1 1 3 16M3 4v5h5',forward:'M21 9A10 10 0 1 0 21 16M21 4v5h-5',
 full:'M3 9V3H9M15 3H21V9M3 15V21H9M15 21H21V15',
 shrink:'M3 9H9V3M15 3V9H21M3 15H9V21M15 21V15H21',
 settings:'M3 7h3m5 0h10M3 17h10m5 0h3M6 5h5v4H6zM13 15h5v4h-5z'
};
function icon(k){
 let s='<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(['play','pause'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+art[k]+'"/>';
 if(['back','forward'].includes(k))s+='<text x="12" y="16" text-anchor="middle" stroke="none" fill="currentColor" font-weight="700" font-size="10">10</text>';
 return s+'</svg>';
}
function el(name,text='',cls=''){let a=document.createElement(name);a.className=cls;a.textContent=text;return a}
function aria(id,label){let n=$(id);n.title=label;n.setAttribute('aria-label',label)}
function tool(id,k,label){$(id).innerHTML=icon(k);aria(id,label)}
function pref(k,value){try{if(value==null)return localStorage.getItem('camera.1.'+k);localStorage.setItem('camera.1.'+k,value)}catch{}}
const stamp=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const pic=$('pic'),voice=$('voice'),subs=$('subs'),lang=$('lang'),v=$('screen'),a=$('sound'),box=$('theatre'),speed=$('speed');
let zh=pref('language')==='zh',view=pref('picture')==='zh'?'zh':'en',dub=pref('audio')==='zh'?'zh':'en';
let cc=pref('captions')||'en',speaker={zh:pref('zh')==='2'?2:0,en:pref('en')==='3'?3:1};
let key,catalog=[],unit=null,item=null,stampId=0,controller,ready=false,wantsPlay=false,serial=0,seekTarget=0,chapter=-1,sentence=-1,timer,played=new Map(),mode='g';
const T=(en,cn)=>zh?cn:en;
const nameOf=u=>u.title[zh?0:1];
const progressKey=u=>(u.id[0]==='s'?'newP':'p')+u.id;
const label=u=>u.id==='x00'?T('Overview','课程总览'):u.k[0]==='L'?T('Lab '+u.k[1],'实验 '+u.k[1]):T('Week '+u.k,'第 '+Number(u.k)+' 周');
const version=id=>({s:T('Make a guess','先猜一猜'),e:T('Learn it','讲明白'),o:T('Slide review','逐页复习'),g:T('Full class','完整课堂'),x:T('Overview','总览')})[id[0]];
function list(target,items,sel){target.replaceChildren();for(let [val,txt] of items)target.add(new Option(txt,val));target.value=sel}
function notice(msg){clearTimeout(timer);$('notice').textContent=msg;$('notice').hidden=false;timer=setTimeout(()=>$('notice').hidden=true,2600)}

const secondarySite='https://camera-lab-teaching-notes.humanemuffin10.chatgpt.site';
const onSecondary=location.origin===secondarySite;
const incoming=new URLSearchParams(location.search);
if(['en','zh'].includes(incoming.get('ui'))){
 zh=incoming.get('ui')==='zh';pref('language',zh?'zh':'en')
}
function serverLink(){
 const dest=onSecondary?'https://zxh748541.github.io':secondarySite;
 const topic=location.hash.match(/^#([sgeo](0[1-9]|1[0-3]|L[12])|x00)$/)?.[1]||'s01';
 const u=new URL('/os-camera-class/',dest);u.searchParams.set('v','6');
 u.searchParams.set('ui',zh?'zh':'en');u.hash=topic;
 if(item&&item.id===topic){
  const pos=ready?v.currentTime:seekTarget;
  u.searchParams.set('t',String(Math.floor(pos)));
 }
 return u.href
}
function otherServer(){
 for(const a of document.querySelectorAll('.otherServer')){
  a.textContent=onSecondary?T('Try GitHub playback','切换到 GitHub 播放'):T('Use the alternate player','换用独立播放线路');
  a.href=serverLink();
  a.onclick=()=>{a.href=serverLink();save();stop()}
 }
}

function setUI(){
 otherServer();
 document.documentElement.lang=zh?'zh-CN':'en';
 document.querySelectorAll('[data-en]').forEach(x=>x.textContent=zh?x.dataset.zh:x.dataset.en);
 document.querySelectorAll('[data-icon]').forEach(x=>{x.querySelector(':scope > svg')?.remove();x.insertAdjacentHTML('afterbegin',icon(x.dataset.icon))});
 $('problem').textContent='';eye();aria('exit',T('Sign out','退出'));aria('speed',T('Playback speed','倍速'));aria('volume',T('Volume','音量'));aria('chapter',T('Jump to a chapter','跳转章节'));aria('timeline',T('Playback position','播放位置'));
 tool('close','close',T('Close','关闭'));tool('back','back',T('Back 10 seconds','后退 10 秒'));tool('forward','forward',T('Forward 10 seconds','前进 10 秒'));tool('settings','settings',T('Language and captions','语言与字幕'));
 $('guide').title=T('How to watch','观看指南');$('language').title=T('Switch menus to Chinese','将菜单切换为英文');
 const steps=[
 ['lock',T('Sign in with the class code','用班级码登录'),T('Enter the code from your instructor. No personal account is needed. On a shared computer, sign out when you finish.','输入老师发的班级码，无需个人账号。使用公共电脑时，请在看完后退出。')],
 ['film',T('Start with a story','从故事开始'),T('Pick a week or lab. The list is below the player on a phone. Choose Make a guess and press Play. When the video pauses, pick an answer or choose Just watch.','选择周次或实验，手机上目录在播放器下方。点“先猜一猜”播放。暂停时可以猜，也可以点“直接看结果”。')],
 ['book',T('Learn one idea','一次只学一个概念'),T('Learn it connects the story to a camera and gives you a new problem to try. Click Replay if you want to see it again.','“讲明白”把故事用到相机上，再给你一道换了条件的小题。可以点“再看一遍”重播。')],
 ['list',T('When you want more detail','需要深入或复习时'),T('In Full videos, choose Full class for the lesson with demonstrations and practice. Use Slide review to find a particular page of the presentation.','展开“长视频”。“完整课堂”穿插演示和练习，“逐页复习”按课件页序讲，方便直接找某一页。')],
 ['monitor',T('Browse and save the slides','查看与下载课件'),T('Slides opens the English deck. Choose a page or week. Read text works even when the image is unavailable. Download PPTX keeps the original animations. Watch this slide starts the explanation at that page.','点“课件”打开英文课件，选周次和页码。图片加载慢时可点“阅读文字”。下载的 PPTX 保留原动画，也可以点“从此页播放”听讲解。')],
 ['save',T('Download your video','下载视频'),T('Choose a picture and narrator, then use Download and Save MP4. Switch subtitles in a compatible player.','选好画面与旁白，点“下载视频”，再点“保存 MP4”。在支持字幕的播放器里可以切换字幕。')],
 ['chat',T('Ask a question','随时提问'),T('Ask OS searches the lessons in English and Chinese. Open a slide or video from the answer to check it. Your question stays in this browser.','课程答疑支持中英文提问。点答案下面的页码或时间即可核对原文，问题留在本浏览器。')],
 ['monitor',T('Set the picture and menus separately','分别切换画面和菜单'),T('Picture changes the slides or animation. The overview has Chinese visuals only. The language button at the top changes the menus.','“画面”切换课件或动画语言。总览仅提供中文画面。右上角按钮只切换网页菜单。')],
 ['mic',T('Choose the narrator','选择旁白'),T('Under the video, choose Audio, then Voice. English offers Zira and Joe. Mandarin offers Huihui and Kangkang. The video keeps your place.','先选“旁白语言”，再选“声音”。英语有 Zira 和 Joe，普通话有慧慧和康康。更换时保留进度。')],
 ['cc',T('Show or hide captions','开关字幕'),T('Choose English, 中文, Both or Off under Captions. In full screen, use the sliders icon to open these controls.','在“字幕”中选择英语、中文、双语或关闭。全屏时点击调节图标，展开这些设置。')],
 ['list',T('Replay a difficult idea','回看难点'),T('You can choose a chapter before the video finishes loading. Use the arrows to change chapters or click a line in Transcript to jump. Slow down with the 1× menu. Your place is saved in this browser.','视频加载时就能选章节。点左右箭头切换章节，或在双语讲稿里点选一句跳转。用 1× 菜单调慢语速。进度会保存在本浏览器。')]
 ];
 $('steps').replaceChildren();for(let [k,title,desc] of steps){let row=el('section'),d=el('div');row.innerHTML=icon(k);d.append(el('strong',title),el('p',desc));row.append(d);$('steps').append(row)}
 $('example').textContent=T('Try English slides with a Mandarin explanation. Set Picture to English, Audio to Mandarin, Voice to Kangkang and Captions to Both.','试一次英文课件配中文讲解。画面选 English，旁白语言选普通话，声音选康康，字幕选双语。');
 if(item){buildMenu();renderList();chapterMenu();makeScript();statusLabel();progress();if(panel)showPrompt()}
}
function eye(){let hidden=$('code').type==='password';tool('eye',hidden?'eye':'hidden',hidden?T('Show code','显示班级码'):T('Hide code','隐藏班级码'))}
$('eye').onclick=()=>{$('code').type=$('code').type==='password'?'text':'password';eye()};
$('language').onclick=()=>{zh=!zh;pref('language',zh?'zh':'en');setUI();uiSupport()};
$('guide').onclick=()=>{$('manual').showModal();$('manual').scrollTop=0};
$('close').onclick=()=>$('manual').close();
$('manual').onclick=e=>{if(e.target===$('manual')&&!document.elementsFromPoint(e.clientX,e.clientY).some(n=>n!==$('manual')&&$('manual').contains(n)))$('manual').close()};
$('exit').onclick=()=>{save();stop();controller?.abort();noteController?.abort();key=null;$('code').value='';location.reload()};
$('share').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);notice(T('Video link copied. Share the class code separately.','视频链接已复制，请另行发送班级码。'))}catch{window.prompt(T('Copy this link','复制此链接'),location.href)}};
const utf=new TextEncoder(),decode=x=>JSON.parse(new TextDecoder().decode(x));
const abortError=()=>new DOMException('Aborted','AbortError');
function check(signal){if(signal?.aborted)throw abortError()}
const unpack=async bytes=>decode(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
const decrypt=(k,path,raw)=>crypto.subtle.decrypt({name:'AES-GCM',iv:raw.subarray(0,12),additionalData:utf.encode(path)},k,raw.subarray(12));
let outline;
async function readOutline(k){
 if(typeof DecompressionStream==='undefined')return decode(await unlock(k,'outline.json'));
 const bytes=Uint8Array.from(atob(BOOT.outline),c=>c.charCodeAt(0));
 return unpack(await decrypt(k,'outline.gz',bytes))
}
// Cache only authenticated ciphertext. Neither the class code nor the key is stored.
let storage,trim=Promise.resolve();
async function assetCache(){
 if(window.offlineBytes)return null;
 try{
  if(!storage)storage=caches.open('camera-lab-assets-5');
  return await storage
 }catch{return null}
}
function saveAsset(cache,url,bytes){
 if(!cache)return;
 const category=url.includes('/pages/')?'pages':/\.(mp4|m4a|pptx)\.bin/.test(url)?'large':'notes';
 const cap={pages:180,large:20,notes:68}[category];
 trim=trim.then(async()=>{
  await cache.put(url,new Response(bytes,{headers:{'Content-Type':'application/octet-stream'}}));
  if(category==='notes')return;
  const keys=(await cache.keys()).filter(q=>category==='pages'?q.url.includes('/pages/'):/\.(mp4|m4a|pptx)\.bin/.test(q.url));
  for(let n=0;n<keys.length-cap;n++)await cache.delete(keys[n])
 }).catch(()=>{})
}
async function fromWire(url,path,signal,again){
 const ctl=new AbortController(),cancel=()=>ctl.abort();
 let deadline;
 const arm=()=>{clearTimeout(deadline);deadline=setTimeout(cancel,path.startsWith('pages/')?6500:18000)};
 check(signal);signal?.addEventListener('abort',cancel,{once:true});arm();
 try{
  const res=await fetch(url,{signal:ctl.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:again?'reload':'default',priority:/^(pages\/|[^/]+\.json)/.test(path)?'high':path==='semantic.dat'?'low':'auto'});
  if(!res.ok){
   const err=Error('HTTP '+res.status);err.permanent=[400,401,403,404,410].includes(res.status);throw err
  }
  const size=res.headers.has('content-encoding')?0:Number(res.headers.get('content-length'));
  if(!res.body?.getReader)return new Uint8Array(await res.arrayBuffer());
  const reader=res.body.getReader(),blocks=[];
  let total=0;
  while(true){
   const part=await reader.read();if(part.done)break;
   arm();blocks.push(part.value);total+=part.value.byteLength;
   if(size)signal?.report?.(path,Math.min(1,total/size))
  }
  if((size&&total!==size)||total<29)throw Error('Incomplete file');
  const raw=new Uint8Array(total);let offset=0;
  for(const block of blocks){raw.set(block,offset);offset+=block.length}
  return raw
 }catch(e){check(signal);if(ctl.signal.aborted)throw Error('Connection stalled');throw e}
 finally{clearTimeout(deadline);signal?.removeEventListener('abort',cancel)}
}
async function fetchAsset(k,path,signal){
 check(signal);
 if(window.offlineBytes){
  const bytes=await window.offlineBytes(path,signal);check(signal);
  return decrypt(k,path,bytes)
 }
 const url=new URL('media/'+path+'.bin?v=5',location.href).href;
 const cache=await assetCache();check(signal);
 if(cache){
  try{
   const hit=await cache.match(url);
   if(hit){
    const value=await decrypt(k,path,new Uint8Array(await hit.arrayBuffer()));
    check(signal);signal?.report?.(path,1);return value
   }
  }catch{check(signal);cache.delete(url).catch(()=>{})}
 }
 for(let attempt=0;;attempt++){
  try{
   const raw=await fromWire(url,path,signal,attempt>0);check(signal);
   const clear=await decrypt(k,path,raw);check(signal);
   saveAsset(cache,url,raw);signal?.report?.(path,1);return clear
  }catch(e){
   check(signal);
   if(attempt||e.permanent||!navigator.onLine||path==='outline.json'&&e.name==='OperationError')throw e;
   signal?.retrying?.(path);
   await new Promise(resolve=>setTimeout(resolve,350))
  }
 }
}
if(location.protocol==='https:'||location.hostname==='127.0.0.1'){
 if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
}

// A voice switch should keep downloading the same picture. A download or
// a next-page click can also share the transfer that is already in progress.
const jobs=new Map();
function unlock(k,path,signal){
 if(!key||k!==key)return fetchAsset(k,path,signal);
 if(signal?.aborted)return Promise.reject(abortError());
 let job=jobs.get(path);
 if(!job){
  const ctrl=new AbortController(),subscribers=new Set();
  job={ctrl,subscribers};
  const dispatch=(which,...args)=>{for(const s of subscribers)s.signal?.[which]?.(...args)};
  ctrl.signal.report=(...args)=>dispatch('report',...args);
  ctrl.signal.retrying=(...args)=>dispatch('retrying',...args);
  const local=job;
  jobs.set(path,local);
  job.task=fetchAsset(k,path,ctrl.signal).finally(()=>{if(jobs.get(path)===local)jobs.delete(path)})
 }
 return new Promise((resolve,reject)=>{
  const ticket={signal};
  function release(){
   signal?.removeEventListener('abort',cancel);
   job.subscribers.delete(ticket)
  }
  function cancel(){
   release();reject(abortError());
   queueMicrotask(()=>{
    if(!job.subscribers.size&&jobs.get(path)===job){jobs.delete(path);job.ctrl.abort()}
   })
  }
  job.subscribers.add(ticket);
  signal?.addEventListener('abort',cancel,{once:true});
  job.task.then(value=>{release();resolve(value)},err=>{release();reject(err)})
 })
}



$('gate').onsubmit=async e=>{
 e.preventDefault();if($('enter').disabled)return;
 $('problem').textContent='';$('enter').disabled=true;
 let input=$('code').value.toUpperCase().replace(/[-\s]/g,'');
 try{
  if(!globalThis.crypto?.subtle){$('problem').textContent=T('Open this course over HTTPS in a current browser.','请在新版浏览器中使用 HTTPS 链接。');return}
  if(!/^[A-HJ-NP-Z2-9]{16}$/.test(input)){ $('problem').textContent=T('Enter the 16 letters and numbers of your class code.','请检查班级码，应为 16 位字母和数字。');return }
  $('enter').querySelector('span').textContent=T('Opening course…','正在打开课程…');
  const config=BOOT.config;
  const base=await crypto.subtle.importKey('raw',utf.encode(input),'PBKDF2',false,['deriveKey']);
  const derived=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:Uint8Array.from(atob(config.salt),c=>c.charCodeAt(0)),iterations:config.iterations},base,{name:'AES-GCM',length:256},false,['decrypt']);
  outline=await readOutline(derived);catalog=outline.catalog;key=derived;
  $('code').value='';$('login').hidden=true;$('exit').hidden=$('course').hidden=false;
  let start=[location.hash.slice(1),pref('last'),'s01'].map(id=>catalog.find(u=>u.id===id)).find(Boolean);
  for(const u of catalog)played.set(u.id,Number(pref(progressKey(u)))||0);
  window.scrollTo(0,0);go(start);
  const t=Number(incoming.get('t'));
  if(Number.isFinite(t)&&t>0&&t<start.duration)seek(t);
  if(incoming.has('t')||incoming.has('ui'))history.replaceState(null,'',location.pathname+'?v=6'+location.hash);
 }catch(e){$('problem').textContent=e.name==='OperationError'?T('That code did not unlock the course. Check it with your instructor.','班级码有误，请核对老师发的班级码。'):T('Could not load the course. Check your connection and try again.','课程加载失败，请检查网络再试。')}
 finally{$('enter').disabled=false;$('enter').querySelector('span').textContent=T('Sign in to watch','登录观看')}
};

function buildMenu(){
 $('week').textContent=label(item);$('title').textContent=nameOf(item);document.title=nameOf(item)+' · Camera Lab';$('versions').replaceChildren();
 const over=item.id==='x00';
 showMode();
 $('holdPanel').hidden=item.id[0]!=='g';
 list(pic,over?[['zh',T('中文 only','仅中文')]]:[['en','English'],['zh','中文']],over?'zh':view);
 pic.disabled=over;
 list(lang,[['en','English'],['zh',T('Mandarin','普通话')]],dub);
 list(voice,dub==='en'?[[1,'Zira'],[3,'Joe']]:[[0,T('Huihui','慧慧')],[2,T('Kangkang','康康')]],speaker[dub]);
 list(subs,[['en','English'],['zh','中文'],['both',T('Both','双语')],['off',T('Off','关闭')]],cc);
 renderCaps();state()
}
function renderList(){
 let root=$('library');root.replaceChildren();
 const entries=catalog.filter(u=>u.id==='x00'||u.id[0]===mode);
 for(const u of entries){
  let b=el('button'),active=item===u;b.dataset.id=u.id;
  const isLab=u.k[0]==='L';let mark=el('span','','marker'+(isLab&&!active?' lab':''));
  if(active||isLab||u.id==='x00')mark.innerHTML=icon(active?'play':isLab?'lab':'film');else mark.textContent=u.k;
  let d=el('span','','name');d.append(el('small',label(u)+' · '+stamp(Math.round(u.duration))),u.id[0]==='s'&&u.story?duo(u.story):nameOf(u));b.title=nameOf(u);
  let p=el('span','','progress');p.append(el('i'));p.hidden=true;d.append(p);
  b.append(mark,d);if(active){b.classList.add('active');b.setAttribute('aria-current','true')}
  b.onclick=()=>{if(u!==item)go(u);window.scrollTo({top:0,behavior:'instant'})};root.append(b);markPlayed(u);
 }
 const active=root.querySelector('.active');if(active&&(active.offsetTop-root.scrollTop>root.clientHeight||active.offsetTop<root.scrollTop))root.scrollTop=active.offsetTop-root.clientHeight/2
}
function markPlayed(u){
 let b=$('library').querySelector('[data-id="'+u.id+'"] .progress');if(!b)return;
 let seconds=played.get(u.id)||0;b.hidden=seconds<1;b.firstChild.style.width=Math.min(100,seconds/u.duration*100)+'%';
}
function save(){
 if(!item||!ready||!Number.isFinite(v.currentTime))return;
 let pos=v.ended?item.duration:v.currentTime;played.set(item.id,pos);pref(progressKey(item),String(pos));markPlayed(item)
}
let noteController,noteTask;
function chapterList(){return item?outline.nav[item.id]:[]}
function chapterMenu(){
 chapter=-1;
 list($('chapter'),chapterList().map(([t,z,e,kind,n],i)=>[i,stamp(t)+'  ·  '+(kind==='slide'?T('Slide ','第 ')+n+T('  ·  ',' 页  ·  '):'')+(zh?z:e)]),0);
 $('chapter').disabled=false;
 aria('earlier',T('Previous chapter','上一章'));aria('later',T('Next chapter','下一章'));
}
function updateChapter(t){
 const rows=chapterList(),c=at(rows,t);
 if(c!==chapter){
  chapter=c;$('chapter').value=String(c);
  $('earlier').disabled=c===0;$('later').disabled=c===rows.length-1;
 }
 if(!ready)$('pendingChoice').textContent=stamp(t)+' · '+rows[c][zh?1:2]
}
function jumpChapter(i){const row=chapterList()[i];if(row)seek(row[0])}
$('chapter').onchange=e=>jumpChapter(Number(e.target.value));
$('earlier').onclick=()=>jumpChapter(chapter-1);
$('later').onclick=()=>jumpChapter(chapter+1);
function makeScript(){
 sentence=-1;
 const root=$('lines');
 if(!unit){
  root.replaceChildren(el('p',T('Loading the bilingual transcript…','正在加载双语讲稿…')));
  return
 }
 const fragment=document.createDocumentFragment();
 for(const [t,z,e] of unit.cues){let b=el('button'),line=el('span',zh?z:e);line.append(el('small',zh?e:z));b.append(el('b',stamp(t)),line);b.onclick=()=>seek(t);fragment.append(b)}
 root.replaceChildren(fragment)
}
function fetchNotes(){
 if(unit)return Promise.resolve(unit);
 if(noteTask)return noteTask;
 noteController=new AbortController();
 const signal=noteController.signal,u=item;
 makeScript();
 noteTask=unlock(key,u.id+'.json',signal).then(decode).then(data=>{
  check(signal);unit=data;makeScript();progress();return unit
 }).catch(err=>{
  if(!signal.aborted){
   noteTask=null;
   $('lines').replaceChildren(el('p',T('Transcript unavailable. The chapter list still works.','暂时无法打开讲稿，仍可使用章节目录。')),action(T('Retry transcript','重新加载讲稿'),()=>load(),'solid'))
  }
  throw err
 });
 return noteTask
}


function at(arr,t){let l=0,h=arr.length;while(l<h){let m=(l+h)>>1;if(arr[m][0]<=t+.0001)l=m+1;else h=m}return Math.max(0,l-1)}
function renderCaps(){
 let panel=$('captions');panel.hidden=cc==='off';panel.classList.toggle('dual',cc==='both');
 for(const [id,n] of [['en',1],['zh',0]]){
   let cap=$('cap'+id);cap.hidden=!(cc==='both'||cc===id);
   let text=unit&&unit.cc[n].length?unit.cc[n][at(unit.cc[n],ready?v.currentTime:seekTarget)][1]:'';
   if(cap.textContent!==text)cap.textContent=text
 }
}
function progress(){
 if(!item)return;
 let t=ready?v.currentTime:seekTarget;
 $('timeline').max=item.duration;$('timeline').value=t;
 $('clock').textContent=stamp(t)+' / '+stamp(Math.round(item.duration));$('timeline').setAttribute('aria-valuetext',$('clock').textContent);
 $('cover').classList.toggle('started',t>.08&&!v.paused);
 updateChapter(t);if(!unit)return;
 checkpoint(t);renderCaps();
 let j=at(unit.cues,t);if(j!==sentence){
  let list=$('lines');list.children[sentence]?.classList.remove('active');sentence=j;let b=list.children[j];b?.classList.add('active');
  if(b&&$('transcript').open&&!list.matches(':hover'))list.scrollTop=b.offsetTop-list.firstChild.offsetTop-40
 }
}
$('transcript').ontoggle=()=>{if($('transcript').open&&sentence>=0){let l=$('lines');l.scrollTop=l.children[sentence].offsetTop-l.firstChild.offsetTop-40}};

function state(){
 let paused=v.paused;
 const label=paused?T('Play','播放'):T('Pause','暂停');
 tool('play',paused?'play':'pause',label);tool('cover','play',label);$('cover').classList.toggle('playing',!paused);if(paused)$('cover').classList.remove('started');
 let muted=a.muted||a.volume===0;
 tool('mute',muted?'mute':'sound',muted?T('Unmute','打开声音'):T('Mute','静音'));
 let fs=document.fullscreenElement||box.classList.contains('wide');tool('full',fs?'shrink':'full',fs?T('Exit full screen','退出全屏'):T('Full screen','全屏'));
 if(!fs)box.classList.remove('choose')
}
function stop(){++serial;wantsPlay=false;v.pause();a.pause();state()}
function seek(seconds){
 if(!item)return;
 if(panel)clearPrompt();
 let t=Math.max(0,Math.min(item.duration,seconds));
 seekTarget=t;
 if(ready){v.currentTime=t;a.currentTime=t;save()}progress()
}
function resync(force=false){
 if(!ready||v.paused||v.ended||v.seeking||v.readyState<2)return;
 if(a.playbackRate!==v.playbackRate)a.playbackRate=v.playbackRate;
 if(!a.seeking&&(force||Math.abs(a.currentTime-v.currentTime)>.13))a.currentTime=v.currentTime;
 if(a.paused&&v.currentTime<item.duration-.15)a.play().catch(e=>{if(e.name!=='AbortError'&&ready&&!v.paused){stop();notice(T('Press Play to enable audio.','请点击播放以启用旁白。'))}})
}
function start(){
 if(panel==='ask'||panel==='why'){reveal();return}
 if(panel)clearPrompt();
 if(!ready){wantsPlay=true;return}
 if(v.ended||v.currentTime>item.duration-.065)seek(0);
 let cur=++serial;
 wantsPlay=true;
 a.currentTime=v.currentTime;a.playbackRate=v.playbackRate=parseFloat(speed.value);
 Promise.all([v.play(),a.play()]).catch(e=>{
  if(cur!==serial||e.name==='AbortError')return;
  stop();notice(T('Press Play again to enable sound.','请再按一次播放以启用声音。'))
 })
}
function toggle(){v.paused?start():stop()}
function attach(m,url,signal){
 if(m.src===url&&m.readyState>=1)return Promise.resolve();
 return new Promise((ok,no)=>{
  const timeout=setTimeout(()=>finish(Error('Media timeout')),8500);
  function finish(err){clearTimeout(timeout);m.onloadedmetadata=m.onerror=null;signal.removeEventListener('abort',cancel);err?no(err):ok()}
  function cancel(){finish(new DOMException('Aborted','AbortError'))}
  signal.addEventListener('abort',cancel,{once:true});m.onloadedmetadata=()=>finish();m.onerror=()=>finish(Error('playback'));m.src=url;m.load()
 })
}
let tracks=new Map();
function purge(){
 for(const url of tracks.values())URL.revokeObjectURL(url);
 tracks.clear();for(const m of [v,a]){m.removeAttribute('src');m.load()}
}
async function track(path,signal){
 if(!tracks.has(path)){
  let body=await unlock(key,path,signal);check(signal);
  const url=URL.createObjectURL(new Blob([body],{type:path.endsWith('mp4')?'video/mp4':'audio/mp4'}));tracks.set(path,url)
 }
 return tracks.get(path);
}
function go(u){
 save();stop();ready=false;controller?.abort();noteController?.abort();noteTask=null;
 purge();clearPrompt();heldAt=-1;guess=-1;
 item=u;unit=null;sentence=chapter=-1;
 if(u.id!=='x00')mode=u.id[0];
 pref('last',u.id);history.replaceState(null,'','#'+u.id);
 let last=played.get(u.id)||0;seekTarget=last>0&&last<u.duration-2?last:0;
 buildMenu();chapterMenu();renderList();otherServer();load()
}
let loadPercent=0,tryingAgain=false;
function statusLabel(){
 $('loadText').textContent=tryingAgain?T('Reconnecting…','正在重新连接…'):loadPercent>=100?T('Preparing video…','正在准备播放…'):T('Loading video','正在加载视频')+' · '+loadPercent+'%';
 $('reason').textContent=navigator.onLine?T('Video unavailable. Retry or open the slides.','视频暂时无法播放，请重试或先看课件。'):T('You’re offline. Open the slides or reconnect to play.','网络已断开，可先看课件或联网后播放。');
}
async function load(){
 let id=++stampId,again=ready?!v.paused:wantsPlay;
 if(ready)seekTarget=v.currentTime;
 if(panel)$('prompt').hidden=true;
 ready=false;stop();wantsPlay=again;controller?.abort();controller=new AbortController();
 const signal=controller.signal;
 loadPercent=0;tryingAgain=false;statusLabel();
 $('image').hidden=true;$('loading').hidden=false;$('error').hidden=true;$('play').disabled=true;$('cover').hidden=true;
 progress();
 try{
  let u=item;
  const picture=u.id+'/'+(u.id==='x00'?'ZH':view.toUpperCase())+'.mp4';
  const sound=u.id+'/'+speaker[dub]+'.m4a';
  let parts=new Map([picture,sound].filter(f=>!tracks.has(f)).map(f=>[f,0]));
  signal.retrying=()=>{if(!signal.aborted){tryingAgain=true;statusLabel()}};
  signal.report=(path,frac)=>{
   if(signal.aborted||id!==stampId||!parts.has(path))return;
   parts.set(path,frac);
   const value=Math.floor(100*Array.from(parts.values()).reduce((a,b)=>a+b,0)/parts.size);
   if(value!==loadPercent||tryingAgain){
    tryingAgain=false;loadPercent=value;
    $('loadBar').value=value;statusLabel()
   }
  };
  $('loadBar').value=0;
  // Notes render on arrival, independently of both media files.
  const [,video,audio]=await Promise.all([fetchNotes(),track(picture,signal),track(sound,signal)]);
  if(id!==stampId)return;
  await Promise.all([attach(v,video,signal),attach(a,audio,signal)]);
  if(id!==stampId)return;
  v.playbackRate=a.playbackRate=parseFloat(speed.value);v.muted=true;
  v.currentTime=seekTarget;a.currentTime=seekTarget;ready=true;
  $('image').hidden=false;$('loading').hidden=true;$('play').disabled=false;$('cover').hidden=false;
  progress();state();if(panel)showPrompt();if(wantsPlay)start();
 }catch(e){
  if(id!==stampId||signal.aborted)return;
  controller.abort();
  $('loading').hidden=true;$('error').hidden=false;statusLabel()
 }
}
window.addEventListener('online',()=>{if(key&&item&&!ready&&!$('error').hidden)load()});


$('retry').onclick=load;
pic.onchange=()=>{view=pic.value;pref('picture',view);load()};
lang.onchange=()=>{dub=lang.value;pref('audio',dub);buildMenu();load()};
voice.onchange=()=>{speaker[dub]=+voice.value;pref(dub,voice.value);load()};
subs.onchange=()=>{cc=subs.value;pref('captions',cc);renderCaps()};
speed.onchange=()=>{v.playbackRate=a.playbackRate=parseFloat(speed.value)};
$('volume').oninput=()=>{a.volume=+$('volume').value;a.muted=!a.volume;state()};
$('mute').onclick=()=>{if(a.volume===0){a.volume=1;$('volume').value=1;a.muted=false}else a.muted=!a.muted;state()};
$('play').onclick=$('cover').onclick=toggle;
$('timeline').oninput=e=>seek(+e.target.value);
$('back').onclick=()=>seek((ready?v.currentTime:seekTarget)-10);$('forward').onclick=()=>seek((ready?v.currentTime:seekTarget)+10);
$('settings').onclick=()=>box.classList.toggle('choose');
$('full').onclick=async()=>{
 if(document.fullscreenElement)await document.exitFullscreen();
 else if(box.classList.contains('wide'))box.classList.remove('wide');
 else{try{await box.requestFullscreen()}catch{box.classList.add('wide')}}
 state()
};
document.onfullscreenchange=state;
document.addEventListener('keydown',e=>{
 if(!item||document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Escape'){box.classList.remove('wide');state();return}
 if(e.target.closest('input,select,button,summary'))return;
 const f={' ':toggle,ArrowLeft:()=>$('back').click(),ArrowRight:()=>$('forward').click(),f:()=>$('full').click(),m:()=>$('mute').click(),c:()=>{subs.value=cc==='off'?'en':'off';subs.onchange()}}[e.key];if(typeof f==='function'){e.preventDefault();f()}
});
v.onplay=state;v.onplaying=()=>resync(true);
v.onpause=()=>{a.pause();state();save()};
v.onwaiting=()=>a.pause();v.onseeking=()=>a.pause();
v.onseeked=()=>{progress();resync(true)};
v.onended=()=>{if(!ready)return;stop();save();progress();if(unit?.prompt){panel='end';showPrompt()}};
v.ontimeupdate=()=>{if(ready){progress();resync()}};
setInterval(()=>{if(ready&&!v.paused)save()},2500);
window.addEventListener('pagehide',()=>{save();stop()});
window.addEventListener('hashchange',()=>{let u=catalog.find(x=>x.id===location.hash.slice(1));if(u&&u!==item)go(u)});
let panel='',heldAt=-1,guess=-1;
const duo=pair=>pair[zh?0:1];
function showMode(){
 const id=item.id[0], k=item.k, host=$('versions');
 $('modeHint').textContent=({
  s:T('Watch the story. It will pause so you can guess what happens next.','先看一个故事。画面停下时，猜猜接下来会发生什么。'),
  e:T('See how the story works inside a camera. Then try it yourself.','跟着故事看相机怎么工作，再试着判断一个新情况。'),
  g:k.startsWith('L')?T('Follow the instructor through the lab. Pause to try the next step yourself.','跟着老师做一遍实验，暂停后再自己试。'):T('Follow the full lesson with worked examples and questions.','跟着老师学完整节课，中间有动画演示和练习。'),
  o:T('Review the slides in order. Choose a slide below the video to jump to it.','按课件页序复习。在下方选页，直接跳到你需要的地方。'),
  x:T('Follow a single recording through the camera.','从按下录像键开始，跟着一次拍摄走完全程。')
 })[id];
 if(id==='x')return;
 for(const tag of ['s','e']){
   const u=catalog.find(t=>t.id===tag+k);if(!u)continue;
   const b=el('button');b.innerHTML=icon(tag==='s'?'film':'book');
   b.append(version(tag),el('span',stamp(Math.round(u.duration))));
   b.dataset.id=u.id;b.setAttribute('aria-pressed',String(item===u));b.onclick=()=>{if(item!==u)go(u)};host.append(b);
 }
 const more=el('select');more.id='deep';
 more.setAttribute('aria-label',T('Full class or slide review','完整课或逐页复习'));
 const blank=new Option(T('Full videos','长视频'),'');blank.disabled=true;more.add(blank);
 for(const tag of ['g','o']){
   const u=catalog.find(t=>t.id===tag+k);
   more.add(new Option(version(tag)+' · '+stamp(Math.round(u.duration)),u.id));
 }
 more.value=['o','g'].includes(id)?item.id:'';
 more.onchange=()=>{const u=catalog.find(t=>t.id===more.value);if(u&&u!==item)go(u)};
 host.append(more)
}
function clearPrompt(){
 panel='';$('prompt').hidden=true;$('prompt').replaceChildren();$('cover').disabled=false
}
function action(text,fn,cls=''){
 const b=el('button',text,cls);b.onclick=fn;return b
}
function showPrompt(){
 const host=$('prompt'),q=unit?.prompt;if(!panel||!unit)return;
 host.replaceChildren();host.hidden=false;host.dataset.state=panel;$('cover').disabled=true;
 const row=el('div','','pick');
 if(panel==='ask'){
   host.append(el('strong',duo(q.question)));
   q.choices.forEach((v,i)=>row.append(action(duo(v),()=>answer(i),'answer')));
   row.append(action(T('Just watch','直接看结果'),()=>answer(-1),'skip'));
 }else if(panel==='why'){
   const lead=guess===q.correct?T('You got it. ','猜对了。'):T('Here’s what happens. ','一起看看原因。');
   host.append(el('strong',lead+duo(q.why)));
   row.append(action(T('Watch it happen','看动画验证'),reveal,'answer'));
   if(guess!==q.correct)row.append(action(T('Try again','再猜一次'),()=>{panel='ask';showPrompt()},'skip'))
 }else if(panel==='end'){
   const tag=item.id[0]==='s'?'e':'g',next=catalog.find(u=>u.id===tag+item.k);
   host.append(el('strong',duo(q.take)));
   row.append(action(version(tag)+' · '+stamp(Math.round(next.duration)),()=>{clearPrompt();go(next);wantsPlay=true},'answer'));
   row.append(action(T('Replay','再看一遍'),()=>{clearPrompt();seek(0);start()},'skip'))
 }else if(panel==='think'){
   host.append(el('strong',T('Take a moment. What do you expect?','想一想，你觉得会发生什么？')));
   row.append(action(T('Show the answer','继续看答案'),()=>{clearPrompt();start()},'answer'));
   row.append(action(T('Hear it again','再听题目'),()=>{const startAt=unit.stops[heldAt][2];clearPrompt();seek(startAt);start()},'skip'))
 }
 host.append(row);
 if(!document.fullscreenElement&&!box.classList.contains('wide')&&host.getBoundingClientRect().bottom>innerHeight-8)host.scrollIntoView({block:'nearest'});
}
function answer(n){
  if(n<0){reveal();return}
  guess=n;panel='why';showPrompt()
}
function reveal(){
 const t=unit.prompt.reveal;
 clearPrompt();seek(t);start()
}
function checkpoint(t){
 if(!ready||!unit||v.seeking||v.ended||panel)return;
 const q=unit.prompt;
 if(q){
  if(t<q.ask-.16)heldAt=-1;
  if(!v.paused&&heldAt<0&&t>=q.ask&&t<q.reveal-.04){
   heldAt=0;stop();panel='ask';showPrompt()
  }
 }else if(item.id[0]==='g'&&$('hold').checked){
   const j=unit.stops.findIndex(([a,b])=>t>=a&&t<b-.08);
   if(j===-1)heldAt=-1;
   else if(!v.paused&&j!==heldAt){heldAt=j;stop();panel='think';showPrompt()}
 }
}
$('hold').checked=pref('hold')!=='no';
$('hold').onchange=()=>{pref('hold',$('hold').checked?'yes':'no');if(panel==='think')clearPrompt()};


setUI();
