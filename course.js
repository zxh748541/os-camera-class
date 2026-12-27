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


const incoming=new URLSearchParams(location.search);
if(['en','zh'].includes(incoming.get('ui'))){
 zh=incoming.get('ui')==='zh';pref('language',zh?'zh':'en')
}

function setUI(){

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
$('exit').onclick=()=>{save();stop();ready=false;purge();memBlocks.clear();controller?.abort();noteController?.abort();key=null;$('code').value='';location.reload()};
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
 const category=url.includes('/parts/')?'blocks':url.includes('/pages/')?'pages':/\.(mp4|m4a|pptx)\.bin/.test(url)?'large':'notes';
 const cap={blocks:210,pages:180,large:20,notes:68}[category];
 trim=trim.then(async()=>{
  await cache.put(url,new Response(bytes,{headers:{'Content-Type':'application/octet-stream'}}));
  if(category==='notes')return;
  const keys=(await cache.keys()).filter(q=>category==='blocks'?q.url.includes('/parts/'):category==='pages'?q.url.includes('/pages/'):/\.(mp4|m4a|pptx)\.bin/.test(q.url));
  for(let n=0;n<keys.length-cap;n++)await cache.delete(keys[n])
 }).catch(()=>{})
}
async function fromWire(url,path,signal,again){
 const ctl=new AbortController(),cancel=()=>ctl.abort();
 let deadline;
 const arm=()=>{clearTimeout(deadline);deadline=setTimeout(cancel,path.startsWith('pages/')?5000:path.startsWith('parts/')?9500:18000)};
 check(signal);signal?.addEventListener('abort',cancel,{once:true});arm();
 try{
  const res=await fetch(url,{signal:ctl.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:again?'reload':'default',priority:/^(pages\/|parts\/.+\.0$|[^/]+\.json)/.test(path)?'high':path==='semantic.dat'?'low':'auto'});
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
 const url=new URL('media/'+path+(path.startsWith('parts/')?'.bin?v=7':'.bin?v=5'),location.href).href;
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



async function openClass(derived){
  outline=await readOutline(derived);catalog=outline.catalog;key=derived;
  $('code').value='';$('login').hidden=true;$('exit').hidden=$('course').hidden=false;
  let start=[location.hash.slice(1),pref('last'),'s01'].map(id=>catalog.find(u=>u.id===id)).find(Boolean);
  for(const u of catalog)played.set(u.id,Number(pref(progressKey(u)))||0);
  window.scrollTo(0,0);go(start);
  const t=Number(incoming.get('t'));
  if(Number.isFinite(t)&&t>0&&t<start.duration)seek(t);
  if(incoming.has('t')||incoming.has('ui'))history.replaceState(null,'',location.pathname+'?v=7'+location.hash);
}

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
   $('lines').replaceChildren(el('p',T('Transcript unavailable. The chapter list still works.','暂时无法打开讲稿，仍可使用章节目录。')),action(T('Retry transcript','重新加载讲稿'),()=>fetchNotes().catch(()=>{}),'solid'))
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
 let paused=v.paused&&!rebuffer;
 const label=paused?T('Play','播放'):T('Pause','暂停');
 tool('play',paused?'play':'pause',label);tool('cover','play',label);$('cover').classList.toggle('playing',!paused);if(paused)$('cover').classList.remove('started');
 let muted=a.muted||a.volume===0;
 tool('mute',muted?'mute':'sound',muted?T('Unmute','打开声音'):T('Mute','静音'));
 let fs=document.fullscreenElement||box.classList.contains('wide');tool('full',fs?'shrink':'full',fs?T('Exit full screen','退出全屏'):T('Full screen','全屏'));
 if(!fs)box.classList.remove('choose')
}
function stop(){endStall();++serial;wantsPlay=false;v.pause();a.pause();state()}
function seek(seconds){
 if(!item)return;
 if(panel)clearPrompt();
 let t=Math.max(0,Math.min(item.duration,seconds));
 seekTarget=t;
 if(ready){v.currentTime=t;a.currentTime=t;save();if(wantsPlay)showStall()}progress()
}
function resync(force=false){
 if(!ready||v.paused||v.ended||v.seeking||v.readyState<2)return;
 if(a.readyState<3&&!a.seeking&&v.currentTime<item.duration-.25){stallForSound();return}
 if(a.playbackRate!==v.playbackRate)a.playbackRate=v.playbackRate;
 if(!a.seeking&&Math.abs(a.currentTime-v.currentTime)>(force ? .04 : .13))a.currentTime=v.currentTime;
 if(a.paused&&v.currentTime<item.duration-.15)a.play().catch(e=>{if(e.name!=='AbortError'&&ready&&!v.paused){stop();notice(T('Press Play to enable audio.','请点击播放以启用旁白。'))}})
}
function start(){
 if(panel==='ask'||panel==='why'){reveal();return}
 if(panel)clearPrompt();
 if(!ready){wantsPlay=true;statusLabel();return}
 if(v.ended||v.currentTime>item.duration-.065)seek(0);
 endStall();let cur=++serial;
 wantsPlay=true;
 if(Math.abs(a.currentTime-v.currentTime)>.04)a.currentTime=v.currentTime;a.playbackRate=v.playbackRate=parseFloat(speed.value);
 Promise.all([v.play(),a.play()]).catch(e=>{
  if(cur!==serial||e.name==='AbortError')return;
  stop();notice(T('Press Play again to enable sound.','请再按一次播放以启用声音。'))
 })
}
function toggle(){v.paused&&!rebuffer?start():stop()}
function attach(m,url,signal){
 if(m.src===url&&m.readyState>=1)return Promise.resolve();
 return new Promise((ok,no)=>{
  const timeout=setTimeout(()=>finish(Error('Media timeout')),url.startsWith('blob:')?8500:32000);
  function finish(err){clearTimeout(timeout);m.onloadedmetadata=m.onerror=null;signal.removeEventListener('abort',cancel);err?no(err):ok()}
  function cancel(){finish(new DOMException('Aborted','AbortError'))}
  signal.addEventListener('abort',cancel,{once:true});m.onloadedmetadata=()=>finish();m.onerror=()=>finish(Error('playback'));m.src=url;m.load()
 })
}
// The index and authentication are independent of this optional streaming layer.
// In older browsers the same blocks assemble into a normal MP4 Blob.
const mediaSizes={"e01/0.m4a":389130,"e01/1.m4a":303050,"e01/2.m4a":379038,"e01/3.m4a":299699,"e01/EN.mp4":1219217,"e01/ZH.mp4":1154952,"e02/0.m4a":376445,"e02/1.m4a":332582,"e02/2.m4a":363270,"e02/3.m4a":337247,"e02/EN.mp4":835738,"e02/ZH.mp4":822461,"e03/0.m4a":399228,"e03/1.m4a":317261,"e03/2.m4a":386011,"e03/3.m4a":325036,"e03/EN.mp4":908202,"e03/ZH.mp4":913820,"e04/0.m4a":383774,"e04/1.m4a":309110,"e04/2.m4a":372039,"e04/3.m4a":306094,"e04/EN.mp4":1341860,"e04/ZH.mp4":1323244,"e05/0.m4a":363577,"e05/1.m4a":318312,"e05/2.m4a":353077,"e05/3.m4a":313967,"e05/EN.mp4":1113214,"e05/ZH.mp4":1075732,"e06/0.m4a":389332,"e06/1.m4a":344999,"e06/2.m4a":375886,"e06/3.m4a":337529,"e06/EN.mp4":1520440,"e06/ZH.mp4":1442199,"e07/0.m4a":392931,"e07/1.m4a":353981,"e07/2.m4a":374730,"e07/3.m4a":350062,"e07/EN.mp4":1447952,"e07/ZH.mp4":1499536,"e08/0.m4a":382428,"e08/1.m4a":349033,"e08/2.m4a":373665,"e08/3.m4a":356401,"e08/EN.mp4":872068,"e08/ZH.mp4":847221,"e09/0.m4a":373660,"e09/1.m4a":318416,"e09/2.m4a":361470,"e09/3.m4a":323760,"e09/EN.mp4":1305170,"e09/ZH.mp4":1315893,"e10/0.m4a":386600,"e10/1.m4a":329290,"e10/2.m4a":375485,"e10/3.m4a":330536,"e10/EN.mp4":1048119,"e10/ZH.mp4":1004917,"e11/0.m4a":363791,"e11/1.m4a":327910,"e11/2.m4a":354945,"e11/3.m4a":334505,"e11/EN.mp4":1078118,"e11/ZH.mp4":1063988,"e12/0.m4a":336370,"e12/1.m4a":305042,"e12/2.m4a":326218,"e12/3.m4a":301863,"e12/EN.mp4":1323807,"e12/ZH.mp4":1298215,"e13/0.m4a":381286,"e13/1.m4a":346719,"e13/2.m4a":366362,"e13/3.m4a":354247,"e13/EN.mp4":881362,"e13/ZH.mp4":865116,"eL1/0.m4a":401908,"eL1/1.m4a":291010,"eL1/2.m4a":384527,"eL1/3.m4a":304969,"eL1/EN.mp4":839309,"eL1/ZH.mp4":877453,"eL2/0.m4a":383202,"eL2/1.m4a":321340,"eL2/2.m4a":369490,"eL2/3.m4a":330884,"eL2/EN.mp4":923413,"eL2/ZH.mp4":923860,"g01/0.m4a":5903995,"g01/1.m4a":5232388,"g01/2.m4a":5504754,"g01/3.m4a":5430813,"g01/EN.mp4":4441666,"g01/ZH.mp4":4375567,"g02/0.m4a":6219505,"g02/1.m4a":5434319,"g02/2.m4a":5737165,"g02/3.m4a":5654774,"g02/EN.mp4":4339157,"g02/ZH.mp4":4544019,"g03/0.m4a":7118479,"g03/1.m4a":6171187,"g03/2.m4a":6578704,"g03/3.m4a":6384259,"g03/EN.mp4":4769999,"g03/ZH.mp4":4721826,"g04/0.m4a":6425148,"g04/1.m4a":5555204,"g04/2.m4a":5952059,"g04/3.m4a":5792501,"g04/EN.mp4":4376550,"g04/ZH.mp4":4360074,"g05/0.m4a":5983297,"g05/1.m4a":5296955,"g05/2.m4a":5547119,"g05/3.m4a":5506887,"g05/EN.mp4":4953600,"g05/ZH.mp4":4929460,"g06/0.m4a":6357098,"g06/1.m4a":5617550,"g06/2.m4a":5893677,"g06/3.m4a":5795544,"g06/EN.mp4":4721701,"g06/ZH.mp4":4986757,"g07/0.m4a":6150701,"g07/1.m4a":5497545,"g07/2.m4a":5659650,"g07/3.m4a":5686287,"g07/EN.mp4":4889175,"g07/ZH.mp4":4796336,"g08/0.m4a":5936566,"g08/1.m4a":5269617,"g08/2.m4a":5515115,"g08/3.m4a":5442749,"g08/EN.mp4":4295405,"g08/ZH.mp4":4208552,"g09/0.m4a":5822572,"g09/1.m4a":5317923,"g09/2.m4a":5405676,"g09/3.m4a":5556206,"g09/EN.mp4":4360905,"g09/ZH.mp4":4326973,"g10/0.m4a":5911783,"g10/1.m4a":5328595,"g10/2.m4a":5485325,"g10/3.m4a":5481134,"g10/EN.mp4":4440214,"g10/ZH.mp4":4564872,"g11/0.m4a":5932054,"g11/1.m4a":5210570,"g11/2.m4a":5472400,"g11/3.m4a":5376765,"g11/EN.mp4":4589229,"g11/ZH.mp4":4497516,"g12/0.m4a":5987265,"g12/1.m4a":5451912,"g12/2.m4a":5515579,"g12/3.m4a":5641685,"g12/EN.mp4":4403829,"g12/ZH.mp4":4267255,"g13/0.m4a":6432832,"g13/1.m4a":5790632,"g13/2.m4a":5966776,"g13/3.m4a":5987227,"g13/EN.mp4":4669953,"g13/ZH.mp4":4539308,"gL1/0.m4a":2644054,"gL1/1.m4a":2294392,"gL1/2.m4a":2496112,"gL1/3.m4a":2377376,"gL1/EN.mp4":1624202,"gL1/ZH.mp4":1580946,"gL2/0.m4a":2814803,"gL2/1.m4a":2389630,"gL2/2.m4a":2663525,"gL2/3.m4a":2485935,"gL2/EN.mp4":2064928,"gL2/ZH.mp4":2055056,"o01/0.m4a":4966226,"o01/1.m4a":4260877,"o01/2.m4a":4595874,"o01/3.m4a":4595618,"o01/EN.mp4":3431056,"o01/ZH.mp4":3330459,"o02/0.m4a":4960354,"o02/1.m4a":4243875,"o02/2.m4a":4550698,"o02/3.m4a":4523080,"o02/EN.mp4":3374435,"o02/ZH.mp4":3260351,"o03/0.m4a":5900727,"o03/1.m4a":4927233,"o03/2.m4a":5419577,"o03/3.m4a":5254859,"o03/EN.mp4":3984426,"o03/ZH.mp4":3873199,"o04/0.m4a":5153053,"o04/1.m4a":4260712,"o04/2.m4a":4762813,"o04/3.m4a":4562338,"o04/EN.mp4":3660071,"o04/ZH.mp4":3451897,"o05/0.m4a":4797927,"o05/1.m4a":4183004,"o05/2.m4a":4412546,"o05/3.m4a":4487009,"o05/EN.mp4":3768793,"o05/ZH.mp4":3623646,"o06/0.m4a":4990350,"o06/1.m4a":4325987,"o06/2.m4a":4556810,"o06/3.m4a":4571166,"o06/EN.mp4":3812721,"o06/ZH.mp4":3645009,"o07/0.m4a":4933353,"o07/1.m4a":4293427,"o07/2.m4a":4510347,"o07/3.m4a":4509933,"o07/EN.mp4":3810612,"o07/ZH.mp4":3689577,"o08/0.m4a":4653018,"o08/1.m4a":3995784,"o08/2.m4a":4304155,"o08/3.m4a":4220417,"o08/EN.mp4":3499810,"o08/ZH.mp4":3385992,"o09/0.m4a":4626397,"o09/1.m4a":4219828,"o09/2.m4a":4284604,"o09/3.m4a":4488268,"o09/EN.mp4":3556418,"o09/ZH.mp4":3412481,"o10/0.m4a":4550572,"o10/1.m4a":4080172,"o10/2.m4a":4206557,"o10/3.m4a":4246798,"o10/EN.mp4":3714628,"o10/ZH.mp4":3584100,"o11/0.m4a":4533342,"o11/1.m4a":3956941,"o11/2.m4a":4164807,"o11/3.m4a":4208161,"o11/EN.mp4":3792019,"o11/ZH.mp4":3627255,"o12/0.m4a":4544907,"o12/1.m4a":4106791,"o12/2.m4a":4187276,"o12/3.m4a":4343183,"o12/EN.mp4":3616496,"o12/ZH.mp4":3457268,"o13/0.m4a":5109639,"o13/1.m4a":4519322,"o13/2.m4a":4727006,"o13/3.m4a":4812711,"o13/EN.mp4":3914107,"o13/ZH.mp4":3750509,"oL1/0.m4a":2136025,"oL1/1.m4a":1756266,"oL1/2.m4a":1969058,"oL1/3.m4a":1901644,"oL1/EN.mp4":1285357,"oL1/ZH.mp4":1245645,"oL2/0.m4a":2049943,"oL2/1.m4a":1702831,"oL2/2.m4a":1900484,"oL2/3.m4a":1861438,"oL2/EN.mp4":1436227,"oL2/ZH.mp4":1376688,"s01/0.m4a":222353,"s01/1.m4a":175825,"s01/2.m4a":211708,"s01/3.m4a":175496,"s01/EN.mp4":1070720,"s01/ZH.mp4":1044222,"s02/0.m4a":198885,"s02/1.m4a":180747,"s02/2.m4a":188912,"s02/3.m4a":182065,"s02/EN.mp4":662331,"s02/ZH.mp4":658257,"s03/0.m4a":222105,"s03/1.m4a":190415,"s03/2.m4a":212875,"s03/3.m4a":185860,"s03/EN.mp4":506199,"s03/ZH.mp4":503936,"s04/0.m4a":196869,"s04/1.m4a":169810,"s04/2.m4a":191337,"s04/3.m4a":174528,"s04/EN.mp4":886738,"s04/ZH.mp4":872776,"s05/0.m4a":198523,"s05/1.m4a":184805,"s05/2.m4a":192802,"s05/3.m4a":176174,"s05/EN.mp4":811730,"s05/ZH.mp4":811547,"s06/0.m4a":224378,"s06/1.m4a":188060,"s06/2.m4a":216786,"s06/3.m4a":182749,"s06/EN.mp4":1225078,"s06/ZH.mp4":1194720,"s07/0.m4a":220609,"s07/1.m4a":190966,"s07/2.m4a":206993,"s07/3.m4a":176593,"s07/EN.mp4":854091,"s07/ZH.mp4":865398,"s08/0.m4a":241118,"s08/1.m4a":218632,"s08/2.m4a":233778,"s08/3.m4a":217690,"s08/EN.mp4":549053,"s08/ZH.mp4":542451,"s09/0.m4a":230602,"s09/1.m4a":190673,"s09/2.m4a":215846,"s09/3.m4a":181431,"s09/EN.mp4":851085,"s09/ZH.mp4":876516,"s10/0.m4a":231614,"s10/1.m4a":198587,"s10/2.m4a":223141,"s10/3.m4a":187926,"s10/EN.mp4":606603,"s10/ZH.mp4":603917,"s11/0.m4a":208069,"s11/1.m4a":187652,"s11/2.m4a":201190,"s11/3.m4a":181224,"s11/EN.mp4":597770,"s11/ZH.mp4":590373,"s12/0.m4a":188504,"s12/1.m4a":183514,"s12/2.m4a":180313,"s12/3.m4a":180662,"s12/EN.mp4":1116682,"s12/ZH.mp4":1114411,"s13/0.m4a":205378,"s13/1.m4a":200221,"s13/2.m4a":193213,"s13/3.m4a":207159,"s13/EN.mp4":638905,"s13/ZH.mp4":644409,"sL1/0.m4a":226465,"sL1/1.m4a":191092,"sL1/2.m4a":217572,"sL1/3.m4a":193737,"sL1/EN.mp4":475370,"sL1/ZH.mp4":471770,"sL2/0.m4a":180707,"sL2/1.m4a":183213,"sL2/2.m4a":180333,"sL2/3.m4a":186876,"sL2/EN.mp4":495568,"sL2/ZH.mp4":484070,"x00/0.m4a":1400631,"x00/1.m4a":1367322,"x00/2.m4a":1414711,"x00/3.m4a":1386467,"x00/ZH.mp4":3681988};
const liveTracks=new Map(),swBridge=navigator.serviceWorker;
const firstBlock=192*1024,laterBlock=384*1024;
let workerOnline=false;
const blockPath=(path,i)=>'parts/'+path+'.'+i;
const longVideo=path=>/^[go].+\.mp4$/.test(path);
const blockOffset=(path,i)=>i===1&&longVideo(path)?327680:i?firstBlock+(i-1)*laterBlock:0;
const blockCount=path=>1+Math.ceil(Math.max(0,mediaSizes[path]-firstBlock)/laterBlock);
const waitForStream=new Promise(resolve=>{
 if(!swBridge||!window.ReadableStream||window.offlineBytes)return resolve(false);
 let waiting;
 function hello(){
  const target=swBridge.controller;
  if(!target||target===waiting)return;
  waiting=target;
  const ch=new MessageChannel();
  ch.port1.onmessage=e=>{
   ch.port1.close();
   if(e.data==='ready-7'&&swBridge.controller===target){
    workerOnline=true;resolve(true)
   }
  };
  try{target.postMessage('camera-stream-7',[ch.port2])}catch{}
 }
 swBridge.addEventListener('controllerchange',()=>{workerOnline=false;hello()});
 swBridge.addEventListener('message',async event=>{
  const {kind,token,i}=event.data||{},port=event.ports[0];
  if(kind!=='camera-block-7'||event.source!==swBridge.controller||!port)return;
  const entry=liveTracks.get(token);
  const unitRead=new AbortController(),cancel=()=>unitRead.abort();
  port.onmessage=e=>{if(e.data==='cancel')cancel()};
  entry?.ctrl.signal.addEventListener('abort',cancel,{once:true});
  try{
   if(!entry||!Number.isInteger(i)||i<0||i>=blockCount(entry.path))throw abortError();
   check(entry.ctrl.signal);
   // A seek during initial buffering should not have to compete with prefetch.
   if(i===1&&!memBlocks.has(blockPath(entry.path,i)))
    await new Promise(ok=>setTimeout(ok,350));
   const bytes=(await readForPlayback(entry.path,i,unitRead.signal)).slice(0);
   check(unitRead.signal);
   port.postMessage(bytes,[bytes])
  }catch{port.postMessage(null)}finally{entry?.ctrl.signal.removeEventListener('abort',cancel);port.close()}
 });
 hello();
 const reg=window.cameraRegistration||swBridge.register('./sw.js');
 reg.then(()=>swBridge.ready).then(hello).catch(()=>resolve(false))
});
const memBlocks=new Map();
async function readForPlayback(path,i,signal){
 try{return await getBlock(path,i,signal)}
 catch(e){
  check(signal);
  if(e.permanent)throw e;
  // Keep the buffered portion playable during a brief outage.
  await new Promise(done=>{
   const finish=()=>{clearTimeout(timer);window.removeEventListener('online',finish);signal.removeEventListener('abort',finish);done()};
   const timer=setTimeout(finish,navigator.onLine?1700:22000);
   window.addEventListener('online',finish,{once:true});signal.addEventListener('abort',finish,{once:true})
  });
  return getBlock(path,i,signal)
 }
}
async function getBlock(path,i,signal){
 check(signal);
 const name=blockPath(path,i);
 let raw=memBlocks.get(name);
 if(!raw){
  raw=await unlock(key,name,signal);check(signal);
  const bytes=Math.min(blockOffset(path,i+1),mediaSizes[path])-blockOffset(path,i);
  if(raw.byteLength!==bytes)throw Error('Incorrect media length')
 }
 memBlocks.delete(name);memBlocks.set(name,raw);
 while(memBlocks.size>40)memBlocks.delete(memBlocks.keys().next().value);
 return raw
}
async function wholeTrack(path,signal){
 const bytes=new Uint8Array(mediaSizes[path]);
 let n=0,done=0;
 async function append(){
  while(n<blockCount(path)){
   const i=n++,raw=await getBlock(path,i,signal);check(signal);
   bytes.set(new Uint8Array(raw),blockOffset(path,i));
   done+=raw.byteLength;signal?.report?.(path,done/bytes.length)
  }
 }
 await Promise.all([append(),append(),append()]);return bytes.buffer
}
let tracks=new Map(),plainPlayback=false;
function discard(path){
 const url=tracks.get(path);
 if(!url)return;
 if(url.startsWith('blob:'))URL.revokeObjectURL(url);
 else for(const [id,obj] of liveTracks)if(obj.url===url){obj.ctrl.abort();liveTracks.delete(id)}
 tracks.delete(path)
}
function purge(){
 for(const path of tracks.keys())discard(path);
 for(const m of [v,a]){m.removeAttribute('src');m.load()}
}
async function track(path,signal){
 if(tracks.has(path))return tracks.get(path);
 const first=getBlock(path,0,signal);
 const stream=await Promise.all([first,plainPlayback?false:workerOnline||Promise.race([waitForStream,new Promise(ok=>setTimeout(()=>ok(false),2400))])]).then(p=>p[1]);
 check(signal);
 let url;
 if(stream){
  const token=(longVideo(path)?'1':'0')+Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  url=new URL('stream/'+token+'/'+mediaSizes[path]+'.'+path.slice(-3),location.href).href;
  liveTracks.set(token,{url,path,ctrl:new AbortController()})
 }else{
  const body=await wholeTrack(path,signal);check(signal);
  url=URL.createObjectURL(new Blob([body],{type:path.endsWith('mp4')?'video/mp4':'audio/mp4'}))
 }
 signal.report?.(path,1);tracks.set(path,url);
 return url
}
let rebuffer=false,stallTimer;
function endStall(){
 clearTimeout(stallTimer);rebuffer=false;$('stall').hidden=true
}
function showStall(){
 clearTimeout(stallTimer);
 stallTimer=setTimeout(()=>{
  if(ready&&wantsPlay&&(!v.ended&&(a.readyState<3||v.readyState<3))){
   $('stall').textContent=navigator.onLine?T('Buffering…','正在缓冲…'):T('Waiting for connection…','等待网络恢复…');
   $('stall').hidden=false
  }
 },350)
}
function stallForSound(){
 if(!ready||!wantsPlay||v.paused||a.ended||a.seeking||v.seeking||a.readyState>=3||v.currentTime>item.duration-.25)return;
 rebuffer=true;v.pause();showStall()
}
function tryResume(){
 if(!ready||!wantsPlay)return;
 if(rebuffer&&a.readyState>=3){
  rebuffer=false;
  v.play().catch(()=>{if(ready)stop()})
 }
 if(a.readyState>=3&&v.readyState>=3)endStall()
}
a.addEventListener('waiting',stallForSound);
a.addEventListener('canplay',tryResume);
v.addEventListener('canplay',tryResume);
function playbackIssue(){
 if(!ready||!item||!key)return;
 seekTarget=v.currentTime;
 const resume=wantsPlay;
 save();ready=false;stop();wantsPlay=resume;
 purge();
 if(navigator.onLine&&!plainPlayback){plainPlayback=true;load();return}
 $('loading').hidden=true;$('image').hidden=true;$('cover').hidden=true;$('play').disabled=true;$('error').hidden=false;statusLabel()
}
for(const m of [v,a])m.addEventListener('error',()=>{if(m.error)playbackIssue()});

function go(u){
 save();stop();ready=false;controller?.abort();noteController?.abort();noteTask=null;
 purge();plainPlayback=false;clearPrompt();heldAt=-1;guess=-1;
 item=u;unit=null;sentence=chapter=-1;
 if(u.id!=='x00')mode=u.id[0];
 pref('last',u.id);history.replaceState(null,'','#'+u.id);
 let last=played.get(u.id)||0;seekTarget=last>0&&last<u.duration-2?last:0;
 buildMenu();chapterMenu();renderList();load()
}
let loadPercent=0,tryingAgain=false;
function statusLabel(){
 $('loadText').textContent=tryingAgain?T('Reconnecting…','正在重新连接…'):loadPercent>=100?T('Preparing video…','正在准备播放…'):T('Preparing playback','正在准备播放')+' · '+loadPercent+'%';
 $('playWhenReady').textContent=wantsPlay?T('Cancel autoplay','取消自动播放'):T('Play when ready','准备好后播放');
 $('playWhenReady').setAttribute('aria-pressed',String(wantsPlay));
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
  for(const path of tracks.keys())if(path!==picture&&path!==sound)discard(path);
  let parts=new Map([picture,sound].filter(f=>!tracks.has(f)).map(f=>[f,0]));
  signal.retrying=()=>{if(!signal.aborted){tryingAgain=true;statusLabel()}};
  signal.report=(path,frac)=>{
   if(path.startsWith('parts/')&&path.endsWith('.0')){path=path.slice(6,-2);frac*=.94}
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
  fetchNotes().catch(()=>{});
  const [video,audio]=await Promise.all([track(picture,signal),track(sound,signal)]);
  if(id!==stampId)return;
  await Promise.all([attach(v,video,signal),attach(a,audio,signal)]);
  if(id!==stampId)return;
  v.playbackRate=a.playbackRate=parseFloat(speed.value);v.muted=true;
  if(Math.abs(v.currentTime-seekTarget)>.02)v.currentTime=seekTarget;
  if(Math.abs(a.currentTime-seekTarget)>.02)a.currentTime=seekTarget;
  ready=true;
  $('image').hidden=false;$('loading').hidden=true;$('play').disabled=false;$('cover').hidden=false;
  progress();state();if(panel)showPrompt();if(wantsPlay)start();
 }catch(e){
  if(id!==stampId||signal.aborted)return;
  controller.abort();
  const native=liveTracks.size>0;
  purge();
  if(native&&navigator.onLine&&!plainPlayback&&['Media timeout','playback'].includes(e.message)){
   plainPlayback=true;load();return
  }
  $('loading').hidden=true;$('error').hidden=false;statusLabel()
 }
}
window.addEventListener('online',()=>{if(key&&item&&!ready&&!$('error').hidden){plainPlayback=false;load()}else if(key&&item&&ready&&wantsPlay&&($('stall').hidden===false||rebuffer)){const t=v.currentTime;save();stop();ready=false;purge();seekTarget=t;wantsPlay=true;plainPlayback=false;load()}});


$('retry').onclick=()=>{plainPlayback=false;load()};
$('playWhenReady').onclick=()=>{wantsPlay=!wantsPlay;statusLabel()};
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
v.onplay=state;v.onplaying=()=>{tryResume();resync(true)};
v.onpause=()=>{a.pause();state();save()};
v.onwaiting=()=>{a.pause();showStall()};v.onseeking=()=>a.pause();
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
