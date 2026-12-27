/* Offline MP4 export for Camera Lab's single-track, nonfragmented MP4 and M4A assets.
 * Keeps H.264 and AAC packets, variable frame times, seek tables and codec metadata.
 * Uses browser-native typed arrays and Blob only. No external scripts or network I/O.
 */
function muxMovie(videoBuffer, audioBuffer, unit, lang, cc) {
  'use strict';
  const enc = new TextEncoder();
  const text = s => enc.encode(s);
  function check(ok) { if (!ok) throw Error('Unsupported or incomplete course media'); }
  function join(...parts) {
    const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
    let at = 0;
    for (const p of parts) { out.set(p, at); at += p.length; }
    return out;
  }
  const bytes = (...nums) => new Uint8Array(nums);
  const u16 = n => bytes(n >>> 8, n);
  function u32(...nums) {
    const b = new Uint8Array(4 * nums.length);
    const v = new DataView(b.buffer);
    for (let i = 0; i < nums.length; ++i) v.setUint32(i * 4, nums[i]);
    return b;
  }
  function read(b, pos) {
    return new DataView(b.buffer, b.byteOffset, b.byteLength).getUint32(pos);
  }
  const box = (name, ...parts) => join(u32(8 + parts.reduce((s,p) => s + p.length, 0)), text(name), ...parts);
  const tag = b => String.fromCharCode(...b.subarray(4,8));
  function list(src, start = 8) {
    const items = [];
    for (let p = start; p < src.length;) {
      const n = read(src, p);
      check(n >= 8 && p + n <= src.length);
      items.push(src.subarray(p,p+n));
      p += n;
    }
    return items;
  }
  const get = (src, key) => {
    const b = list(src).find(b => tag(b) === key);
    check(b); return b;
  };
  const replace = (src, subs) => box(tag(src), ...list(src).map(b => subs[tag(b)] || b));
  const iso = code => {
    const s = ({ en:'eng', zh:'zho', both:'mul' })[code] || 'und';
    return u16(((s.charCodeAt(0)-96)<<10) | ((s.charCodeAt(1)-96)<<5) | (s.charCodeAt(2)-96));
  };
  function source(input, kind) {
    const parts = list(new Uint8Array(input), 0);
    const head = parts.find(b => tag(b) === 'moov');
    const data = parts.filter(b => tag(b) === 'mdat');
    check(head && data.length === 1 && list(head).filter(b => tag(b) === 'trak').length === 1);
    const mv = get(head, 'mvhd').slice(), tk = get(head, 'trak').slice();
    const md = get(tk, 'mdia');
    check(String.fromCharCode(...get(md, 'hdlr').subarray(16, 20)) === kind);
    check(!mv[8] && !get(tk, 'tkhd')[8] && !get(md, 'mdhd')[8]);
    return { mv, tk, data:data[0].subarray(8), scale:read(mv,20),
             ftyp:parts.find(b => tag(b) === 'ftyp') };
  }
  const v = source(videoBuffer, 'vide'), a = source(audioBuffer, 'soun');
  const scale = v.scale, duration = read(get(v.tk, 'tkhd'),28);
  check(scale > 0 && duration > 0 && a.scale > 0 && Math.abs(read(a.mv,24)/a.scale - duration/scale) < .1);
  // Only movie-clock fields change. Media times and AAC's 1024-sample skip stay intact.
  const ah = get(a.tk,'tkhd'), edit = get(get(a.tk,'edts'),'elst');
  check(edit[8] === 0 && read(edit,12) === 1);
  ah.set(u32(2),20);
  ah.set(u32(duration),28);
  edit.set(u32(duration),16);
  get(get(a.tk,'mdia'),'mdhd').set(iso(lang),28);
  const chunks = [];
  function indexTrack(source) {
    const {tk,data} = source, md = get(tk,'mdia'), minf = get(md,'minf'), stbl = get(minf,'stbl');
    const times = get(stbl,'stts'), sizes = get(stbl,'stsz'), hz = read(get(md,'mdhd'),20);
    const sampleCount = read(sizes,16), fixed = read(sizes,12);
    check(hz && sampleCount && sampleCount < 1000000 && get(stbl,'stco'));
    // Keep at most about one second of each track in a chunk. Original single-track
    // mdat packets are contiguous. Re-index them chronologically for efficient seeking.
    let time = 0, pos = 0, sample = 0, index = 0, priorCount = 0;
    const runs = [], offsets = [];
    let start = 0, first = 0, stamp = 0;
    function finish() {
      const n = sample - first;
      check(n > 0 && pos <= data.length);
      if (n !== priorCount) { runs.push(index+1,n,1); priorCount = n; }
      chunks.push({sec:stamp/hz, data:data.subarray(start,pos), offsets,index});
      offsets.push(0); ++index;
      start = pos; first = sample; stamp = time;
    }
    for (let i = 0; i < read(times,12); ++i) {
      const count = read(times,16+i*8), delta = read(times,20+i*8);
      check(sample+count <= sampleCount);
      for (let j = 0; j < count; ++j) {
        pos += fixed || read(sizes,20+4*sample);
        ++sample; time += delta;
        if (time-stamp >= hz) finish();
      }
    }
    if (sample > first) finish();
    check(sample === sampleCount && pos === data.length);
    const stsc = box('stsc',u32(0,runs.length/3,...runs));
    return () => {
      const stco = box('stco',u32(0,offsets.length,...offsets));
      const table = replace(stbl,{stsc,stco});
      return replace(tk,{mdia:replace(md,{minf:replace(minf,{stbl:table})})});
    };
  }
  const render = [indexTrack(v),indexTrack(a)];
  function subtitles(key, id, label) {
    const enabled = cc === key;
    const rows = new Map([[0,{}]]);
    for (const l of ['en','zh']) {
      if (key !== 'both' && key !== l) continue;
      for (const [seconds, line] of unit.cc[l === 'zh' ? 0 : 1]) {
        const when = Math.round(seconds * scale);
        if (when < 0 || when >= duration) continue;
        if (!rows.has(when)) rows.set(when,{});
        rows.get(when)[l] = line;
      }
    }
    // English and Chinese cues can turn over at different moments. At each change
    // keep the other language's current line until its own next timestamp.
    const all = [...rows.keys()].sort((x,y) => x-y), current = {}, samples = [], deltas = [], sizes = [];
    all.forEach((when,i) => {
      Object.assign(current,rows.get(when));
      const s = text([current.en,current.zh].filter(Boolean).join('\n'));
      check(s.length < 65536);
      samples.push(join(u16(s.length),s)); sizes.push(s.length + 2);
      deltas.push(1,(all[i+1] ?? duration)-when);
    });
    const matrix = u32(65536,0,0,0,65536,0,0,0,0x40000000);
    const tkhd = box('tkhd',u32(enabled ? 3 : 2,0,0,id,0,duration,0,0,3,0),matrix,u32(0,0));
    const mdhd = box('mdhd',u32(0,0,0,scale,duration),iso(key),u16(0));
    const hdlr = box('hdlr',u32(0,0),text('sbtl'),u32(0,0,0),text(label),bytes(0));
    const nmhd = box('nmhd',u32(0));
    const dinf = box('dinf',box('dref',u32(0,1),box('url ',u32(1))));
    const font = box('ftab',u16(1),u16(1),bytes(5),text('Arial'));
    // 3GPP timed text. Each sample has a big-endian byte count followed by UTF-8.
    const tx3g = box('tx3g',u32(0,1,0),bytes(1,255,0,0,0,255),u32(0,0,0),u16(1),
                     bytes(0,16,255,255,255,255),font);
    const stbl = box('stbl',box('stsd',u32(0,1),tx3g),
      box('stts',u32(0,all.length,...deltas)),box('stsc',u32(0,1,1,all.length,1)),
      box('stsz',u32(0,0,all.length,...sizes)),box('stco',u32(0,1,0)));
    const tk = box('trak',tkhd,box('mdia',mdhd,hdlr,box('minf',nmhd,dinf,stbl)));
    return indexTrack({tk,data:join(...samples)});
  }
  if (unit && unit.cc && unit.cc.length === 2) {
    const names = {en:'English',zh:'Chinese',both:'English + Chinese'};
    const order = Object.keys(names).sort((x,y) => Number(y === cc)-Number(x === cc));
    order.forEach((k,i) => render.push(subtitles(k,i+3,names[k])));
  }
  v.mv.set(u32(duration),24);
  v.mv.set(u32(1+render.length),v.mv.length-4);
  const movie = () => box('moov',v.mv,...render.map(fn => fn()));
  let pos = v.ftyp.length + movie().length + 8;
  const start = pos;
  chunks.sort((x,y) => x.sec-y.sec);
  for (const part of chunks) {
    part.offsets[part.index] = pos;
    pos += part.data.length;
  }
  check(pos < 0x100000000);
  const mdat = new Uint8Array(pos-start);
  for (const part of chunks) mdat.set(part.data,part.offsets[part.index]-start);
  const moov = movie();
  check(v.ftyp.length+moov.length+8 === start);
  return new Blob([v.ftyp,moov,u32(mdat.length+8),text('mdat'),mdat],{type:'video/mp4'});
}

