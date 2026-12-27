/* Camera Lab course reader. The optional vector cache holds normalized embeddings
   of vocabulary from the student decks, computed with MinishLab's multilingual
   Model2Vec model. Questions and ranking stay on this device. See credits.txt. */
function createTutor(study,cache){
 const vocab=new Map();
 if(cache){
   const size=new DataView(cache).getUint32(0,true);
   const names=JSON.parse(new TextDecoder().decode(new Uint8Array(cache,4,size)));
   names.forEach((s,i)=>vocab.set(s,new Float32Array(cache,4+size+i*1024,256)))
 }
 const clean=s=>s.toLowerCase().normalize('NFKC').replace(/[’']/g,'').replace(/[^a-z0-9\u3400-\u9fff]+/g,' ').trim();
 const stop=new Set('a an of how are what about into the we can is do you as by does like in why i explain please help give have tell with show me has makes this my did they their at that if on happens will be it any there to need from should same than and for difference between vs versus or compare mean means meaning easy example give way exactly work works working make say when would was which some simple simply understand using use get still being up only during must go were would could every where this its something really them differ different idea give teach another example examples used common'.split(' '));
 function stem(s){
   if(s==='mutexes')return 'mutex';
   if(s==='processes')return 'process';
   if(s==='threads')return 'thread';
   if(s==='scheduling'||s==='scheduler')return 'schedule';
   if(s==='blocking')return 'block';
   if(s.length>4&&s.endsWith('ies'))return s.slice(0,-3)+'y';
   if(s.length>4&&s.endsWith('s')&&!/ss$|us$/.test(s))return s.slice(0,-1);
   return s
 }
 function split(raw){
   let s=clean(raw).replace(/请问|告诉我|解释一下|为什么|怎么回事|是什么|什么是|什么|能不能|如何|怎么|为啥|简单点|有何区别|有什么区别|通俗|解释|举个例子|有什么不同|举例|一下|意思|区别|的|了|吗|呢|和|与|在|一个|请|一下子|这个|那个|到底|能否|有啥/g,' ');
   let out=[];
   for(const t of s.match(/[a-z][a-z0-9]*|[\u3400-\u9fff]+|[0-9]+/g)||[]){
    if(/^[\u3400-\u9fff]/.test(t)){
     if(t.length===1){if(/[锁页帧盘核写读卡]/.test(t))out.push(t);continue}
     for(let i=1;i<t.length;i++)out.push(t.slice(i-1,i+1))
    }else if(!stop.has(t))out.push(stem(t))
   }
   return Array.from(new Set(out))
 }
 function vector(words){
   if(!vocab.size)return null;
   let xs=new Float32Array(256),n=0;
   for(const w of words){
    const token=vocab.get(w);
    if(!token)continue;
    for(let i=0;i<256;i++)xs[i]+=token[i];
    n++
   }
   if(!n)return null;
   const scale=Math.hypot(...xs)||1;
   for(let i=0;i<256;i++)xs[i]/=scale;
   return xs
 }
 function sim(a,b){if(!a||!b)return 0;let score=0;for(let i=0;i<256;i++)score+=a[i]*b[i];return Math.max(0,score)}
 const all=[],freq=new Map();
 function add(k,page,titles,body,ans){
   const head=new Set(split(titles.join(' '))),terms=new Set([...head,...split(body)]);
   for(let t of terms)freq.set(t,1+(freq.get(t)||0));
   let names=titles.map(clean).filter(Boolean);
   const vectors=(ans?titles:titles.slice(0,1)).map(s=>vector(split(s))).filter(Boolean);
   all.push({k,page,names,head,terms,ans,vectors})
 }
 for(const rec of study.bank)add(rec.k,rec.page,[...rec.question,...rec.tags],rec.answer.join(' '),rec);
 for(const [k,deck] of Object.entries(study.decks))for(const p of deck){
   if(p.page<=2)continue;
   add(k,p.page,[p.title],p.text+' '+p.say.join(' '),null)
 }
 function ask(raw,week){
  const words=split(raw),plain=clean(raw),v=vector(words);
  const specific=/^(?:(?:can you |could you |please )*)(what is|what are|what does|define|explain|how does|什么是|什么叫)/.test(plain);
  if(specific&&words.length>1&&words.length<=3&&words.some(w=>!freq.has(w))&&!all.some(r=>r.names.includes(plain)))return null;
  const weights=words.map(w=>Math.max(1.3,Math.log((all.length+1)/(1+(freq.get(w)||0)))));
  let sum=weights.reduce((a,b)=>a+b,0)||1;
  let candidates=[];
  for(const entry of all){
   let h=0,cover=0;
   for(let i=0;i<words.length;i++){
    if(entry.head.has(words[i]))h+=weights[i];
    if(entry.terms.has(words[i]))cover+=weights[i]
   }
   h/=sum;cover/=sum;
   const exact=entry.names.some(x=>x===plain)||entry.names.some(x=>x.length>3&&plain.replace(/^(what is (?:a |an |the )?|what does (?:a |an |the )?|explain |什么是|请解释)/,'')===x);
   const contained=entry.names.some(t=>(t.length>3||/[\u3400-\u9fff]/.test(t)&&t.length>=2)&&(/^[a-z]/.test(t)?(' '+plain+' ').includes(' '+t+' '):plain.includes(t)));
   let semantic=0;
   if(v)for(const e of entry.vectors)semantic=Math.max(semantic,sim(e,v));
   if(!exact&&!contained&&(!words.length||cover<.23&&semantic<.71||cover<.5&&semantic<.22&&h<.12))continue;
   if(specific&&!exact&&!contained&&words.length>=2&&cover<.36&&words.some(w=>!freq.has(w)))continue;
   let score=2.3*h+1.6*cover+semantic*1.95+(entry.ans ? .69 : 0)+(entry.k===week ? .23 : 0)+(exact?6:contained?1.06:0);
   if(cover<.11&&!contained&&!exact)score-=.67;
   if(entry.ans?.question.some(x=>clean(x)===plain))score+=8;
   candidates.push({rec:entry,score,semantic,h,cover,exact,contained})
  }
  candidates.sort((a,b)=>b.score-a.score);
  let best=candidates[0];
  if(!best||!best.exact&&!best.contained&&(best.score<1.38||best.cover<.22&&best.semantic<.77))return null;
  let r=best.rec;
  return {k:r.k,page:r.page,answer:r.ans?.answer||study.decks[r.k][r.page-1].say,matched:r.ans?.question||null,score:best.score}
 }
 return {ask,semantic:vocab.size>0}
}

