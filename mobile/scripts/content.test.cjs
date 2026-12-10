const test=require('node:test');
const assert=require('node:assert/strict');
const { zipSync, strToU8 }=require('fflate');
const bundle=require('../src/offline.generated.json');
const {fromZip,validate}=require('../src/private-index.cjs');
test('public offline pages preserve all homepage sections and both books',()=>{
  assert.match(bundle.home,/href="#verses">بحث الآيات/);
  assert.match(bundle.home,/\['المصحف التفاعلي', [^\n]+ '#verses'\]/);
  assert.match(bundle.home,/farsh: 'المصحف التفاعلي'/);
  assert.match(bundle.home,/shatibiyyah: 'أصول الشاطبية'/);
  assert.match(bundle.home,/durrah: 'أصول الدرة'/);
  assert.match(bundle.home,/supplements: 'التتمات'/);
  assert.equal((bundle.shat.match(/<article class="chapter/g)||[]).length,22);
  assert.equal((bundle.durra.match(/<article class="chapter/g)||[]).length,13);
  assert.ok(bundle.verses.length>=184);
  assert.ok(bundle.home.includes('/*NATIVE_PRIVATE_INDEX*/null'));
  for (const html of [bundle.home,bundle.shat,bundle.durra]) {
    assert.doesNotMatch(html,/<script src=|<img src=|content\/originals\//);
  }
});
test('reader controls preserve Arabic navigation and source text',()=>{
  assert.match(bundle.home,/افتح الآيات التفاعلية/);
  assert.match(bundle.home,/reader-verse-status/);
  for (const [html, target] of [[bundle.shat,'index'],[bundle.durra,'index-usul']]) {
    assert.ok(html.includes('href="#'+target+'">فهرس الأبواب'));
    assert.match(html,/href="index\.html"><span[^>]*>⌂<\/span>القائمة الرئيسية/);
    assert.match(html,/aria-label="تكبير نص القراءة" aria-pressed="false"/);
  }
  const {readFileSync}=require('node:fs');
  for (const [name, html] of [['shatibiyya',bundle.shat],['durra',bundle.durra]]) {
    const src=readFileSync(require('node:path').join(__dirname,'../../site/usul-al-'+name+'.html'),'utf8');
    const start='<article class="chapter';
    assert.ok(src.includes(start));
    assert.ok(html.includes(src.slice(src.indexOf(start), src.lastIndexOf('</body>'))));
  }
});
const source=bundle.manifest.sources[0];
const v={id:'test-private',reference:'موضع اختبار',surah:'البقرة',word:'اختبار',source:source.id,page:String(source.pages[1].number),reading:'new-private',localExcerpt:'example.webp'};
const model={verses:[v],readings:{'new-private':[['شكل','وصف','قارئ','شرح']]}};
test('import reads only a valid text index and discards image handles',()=>{
  const file=zipSync({'site/content/local-review/index.json':strToU8(JSON.stringify(model)),'bad.pdf':new Uint8Array([1,2])});
  const x=fromZip(file,bundle);
  assert.equal(x.verses[0].reading,v.reading);
  assert.ok(!Object.hasOwn(x.verses[0],'localExcerpt'));
});
test('import rejects unknown pages, overlapping IDs and malformed rows',()=>{
  assert.throws(()=>validate({...model,verses:[{...v,page:'missing'}]},bundle));
  assert.throws(()=>validate({...model,verses:[{...v,id:bundle.verses[0].id}]},bundle));
  assert.throws(()=>validate({...model,readings:{'new-private':[['لا']] }},bundle));
  assert.throws(()=>fromZip(zipSync({'other.json':strToU8('{}')}),bundle));
});
