'use strict';
(() => {
  const input = document.querySelector('#review-zip');
  const status = document.querySelector('#review-import-status');
  const clear = document.querySelector('#review-import-clear');
  const progress = document.querySelector('#review-import-progress');
  if (!input) return;
  const scope = new URL('./', location.href).href;
  const cacheName = 'muyassar:' + scope + ':import-v1';
  const marker = new URL('__review_import__',scope).href;
  const root = 'content/local-review/index.json';
  const candidates = new Set([root,'site/'+root,'dist/'+root]);
  const set = message => { status.textContent = message; };
  let busy=false;
  async function bytes(file,start,length) {
    if (!Number.isSafeInteger(start) || start<0 || length<0 || start+length>file.size) throw Error('Invalid ZIP bounds');
    return new Uint8Array(await file.slice(start,start+length).arrayBuffer());
  }
  const view = data => new DataView(data.buffer,data.byteOffset,data.byteLength);
  const decode = data => new TextDecoder('utf-8',{fatal:true}).decode(data);
  async function directory(file) {
    const tailStart=Math.max(0,file.size-65557), tail=await bytes(file,tailStart,file.size-tailStart), t=view(tail);
    let end=-1;
    for(let i=tail.length-22;i>=0;i--) if(t.getUint32(i,true)===0x06054b50 && i+22+t.getUint16(i+20,true)===tail.length){end=i;break;}
    if(end<0 || t.getUint16(end+4,true) || t.getUint16(end+6,true)) throw Error('Invalid ZIP');
    const count=t.getUint16(end+10,true), size=t.getUint32(end+12,true), offset=t.getUint32(end+16,true);
    if(count>10000 || size>8000000 || offset+size>tailStart+end) throw Error('Invalid central directory');
    const data=await bytes(file,offset,size), d=view(data), entries=new Map();
    let cursor=0;
    for(let i=0;i<count;i++){
      if(cursor+46>data.length || d.getUint32(cursor,true)!==0x02014b50) throw Error('Invalid entry');
      const flags=d.getUint16(cursor+8,true), method=d.getUint16(cursor+10,true), compressed=d.getUint32(cursor+20,true), length=d.getUint32(cursor+24,true);
      const n=d.getUint16(cursor+28,true), extra=d.getUint16(cursor+30,true), comment=d.getUint16(cursor+32,true), localOffset=d.getUint32(cursor+42,true);
      if(cursor+46+n+extra+comment>data.length) throw Error('Truncated entry');
      const path=decode(data.subarray(cursor+46,cursor+46+n));
      cursor+=46+n+extra+comment;
      if (!candidates.has(path)) continue;
      if(entries.size || ![0,8].includes(method) || flags&1 || !length || length>20000000 || compressed>20000000 || localOffset>=offset) throw Error('Unexpected index entry');
      if (method===0 && compressed!==length) throw Error('Invalid index size');
      entries.set(root,{path,length,compressed,method,localOffset,limit:offset});
    }
    if(cursor!==data.length || !entries.has(root)) throw Error('Missing review index');
    return entries;
  }
  async function entryBlob(file,item){
    const h=view(await bytes(file,item.localOffset,30));
    if(h.getUint32(0,true)!==0x04034b50 || h.getUint16(8,true)!==item.method) throw Error('Invalid local header');
    const nameLength=h.getUint16(26,true);
    if (decode(await bytes(file,item.localOffset+30,nameLength))!==item.path) throw Error('Unexpected local filename');
    const start=item.localOffset+30+nameLength+h.getUint16(28,true);
    if(start+item.compressed>item.limit) throw Error('Invalid file bounds');
    const blob=file.slice(start,start+item.compressed,'application/json');
    if(item.method===0) return blob.text();
    const reader=blob.stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
    const chunks=[];let size=0;
    for(;;){const part=await reader.read();if(part.done)break;
      size+=part.value.byteLength;
      if(size>item.length){await reader.cancel();throw Error('Invalid index length');}
      chunks.push(part.value);
    }
    if(size!==item.length)throw Error('Invalid index length');
    return new Blob(chunks).text();
  }
  async function importFile(file){
    if(busy||!file) return;
    busy=true;input.disabled=clear.disabled=true;progress.hidden=false;progress.removeAttribute('value');
    try{
      if(!isSecureContext || !('serviceWorker' in navigator) || !('caches' in window)) throw Error('Browser unavailable');
      await navigator.serviceWorker.ready;
      const entries=await directory(file);
      const index=JSON.parse(await entryBlob(file,entries.get(root)));
      if(!Array.isArray(index.verses)||!index.verses.length||!index.readings) throw Error('Invalid index');
      const ids=new Set();
      for(const v of index.verses){
        const rows=index.readings[v.reading];
        if(typeof v.id!=='string'||typeof v.word!=='string'||ids.has(v.id)||!Array.isArray(rows)||rows.some(row=>!Array.isArray(row)||row.length!==4||row.some(x=>typeof x!=='string'))) throw Error('Invalid text record');
        ids.add(v.id);
      }
      const cache=await caches.open(cacheName);
      progress.max=1; progress.value=0;
      set('جارٍ حفظ فهرس القراءات النصي…');
      await cache.put(new URL(root,scope).href,new Response(JSON.stringify(index),{headers:{'Content-Type':'application/json; charset=utf-8'}}));
      const count=index.verses.filter(v=>!v.pageReview).length;
      await cache.put(marker,new Response(JSON.stringify({records:count,files:1})));
      progress.value=1;
      set('اكتمل الاستيراد. افتح فهرس الآيات…');
      location.href=scope+'#verses';location.reload();
    }catch(error){
      set('تعذر استيراد الحزمة: '+error.message+'. اختر حزمة الفهرس النصي ZIP وتأكد من توفر المساحة.');
    }finally{busy=false;input.disabled=clear.disabled=false;progress.hidden=true;input.value='';}
  }
  input.addEventListener('change',()=>importFile(input.files[0]));
  clear.onclick=async()=>{if(busy)return;await caches.delete(cacheName);location.reload();};
  if(!isSecureContext||!('serviceWorker' in navigator)||!('caches' in window)){input.disabled=clear.disabled=true;set('يلزم متصفح يدعم التخزين المحلي وHTTPS.');return;}
  caches.open(cacheName).then(c=>c.match(marker)).then(async r=>{
    if(r){const info=await r.json();set('الحزمة الكاملة مستوردة: '+info.records+' موضعًا إضافيًا.');clear.hidden=false;}
    else set('اختر الحزمة الكاملة من جهازك مرة واحدة. يُستورد الفهرس النصي فقط، دون الصور أو ملفات الشرح الأصلية.');
  }).catch(()=>set('التخزين المحلي غير متاح.'));
})();
