const { unzipSync, strFromU8 } = require('fflate');
const LIMIT = 20_000_000;
const names = new Set(['content/local-review/index.json','site/content/local-review/index.json','dist/content/local-review/index.json']);
const unique = x => typeof x === 'string' && x.length > 0 && x.length < 280;
const text = x => typeof x === 'string' && x.length < 35_000;
function fromZip(bytes, baseline) {
  if (!(bytes instanceof Uint8Array) || !bytes.length || bytes.length > LIMIT) throw Error('اختر حزمة نصية لا تتجاوز ٢٠ ميغابايت.');
  const result = unzipSync(bytes,{filter:e=>names.has(e.name)&&e.originalSize>0&&e.originalSize<=LIMIT});
  const files=Object.keys(result);
  if(files.length!==1)throw Error('لم أجد فهرس فرش نصيًا واحدًا في الحزمة.');
  return validate(JSON.parse(strFromU8(result[files[0]])),baseline);
}
function validate(input, baseline) {
  if (!Array.isArray(input?.verses) || !input.verses.length || input.verses.length>12000 || !input.readings || typeof input.readings!=='object') throw Error('الفهرس لا يطابق صيغة الفرش.');
  const known = new Map(baseline.manifest.sources.map(s=>[s.id,new Set(s.pages.map(p=>String(p.number)))]));
  const ids = new Set(baseline.verses.map(v=>v.id));
  const existing = new Set(baseline.verses.map(v=>v.reading));
  const readings = Object.create(null);
  const verses=[];
  for(const v of input.verses) {
    if(!v || !['id','reference','surah','word','source','reading'].every(k=>unique(v[k])) ||
      ids.has(v.id) || existing.has(v.reading) || !known.get(v.source)?.has(String(v.page))) throw Error('في الحزمة موضع مكرر أو غير موجود في مصادر التطبيق.');
    const r = Object.hasOwn(input.readings,v.reading) ? input.readings[v.reading] : null;
    if(!Array.isArray(r) || (!v.pageReview&&!r.length) || r.length>150 || r.some(row=>!Array.isArray(row)||row.length!==4||row.some(x=>!text(x)))) throw Error('تنسيق أوجه القراءة غير صحيح.');
    ids.add(v.id);
    readings[v.reading]=r;
    const record = {id:v.id,reference:v.reference,surah:v.surah,word:v.word,source:v.source,page:String(v.page),reading:v.reading};
    for(const k of ['before','after','localNote'])if(text(v[k]))record[k]=v[k];
    if(typeof v.ayah==='number'&&Number.isSafeInteger(v.ayah)&&v.ayah>0)record.ayah=v.ayah;
    if(typeof v.pageReview==='boolean')record.pageReview=v.pageReview;
    if(Array.isArray(v.witnesses))record.witnesses=v.witnesses.filter(text).slice(0,50);
    else if(text(v.witnesses))record.witnesses=v.witnesses;
    if(Array.isArray(v.relatedImages))record.relatedImages=v.relatedImages.filter(x=>known.get(v.source).has(String(x?.page))).slice(0,80).map(x=>({page:String(x.page)}));
    verses.push(record);
  }
  return {verses,readings};
}
module.exports={fromZip,validate,LIMIT};
