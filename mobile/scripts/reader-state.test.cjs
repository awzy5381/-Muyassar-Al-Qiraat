const test = require('node:test');
const assert = require('node:assert/strict');
const { cleanPosition, parseState } = require('../src/reader-state.cjs');
const bundle = require('../src/offline.generated.json');

test('reading state accepts only a position on a supported offline screen',()=>{
  const verse={key:'home',hash:'#verse/example_1',label:'الفاتحة · ٤'};
  const topic={key:'shat',hash:'#isti-1',label:'باب الاستعاذة'};
  assert.deepEqual(cleanPosition(verse,'home'),verse);
  assert.deepEqual(cleanPosition(topic,'shat'),topic);
  assert.equal(cleanPosition(topic,'durra'),null);
  for (const hash of ['#section/farsh','https://t.me/example','#verse/id/other','#verse/'+'a'.repeat(121)]) {
    assert.equal(cleanPosition({...verse,hash}),null);
  }
  assert.equal(cleanPosition({...topic,label:''}),null);
  assert.deepEqual(parseState(JSON.stringify({large:true,last:topic})),{large:true,last:topic});
  assert.deepEqual(parseState('{x'),{large:false,last:null});
  assert.deepEqual(parseState('x'.repeat(2050)),{large:false,last:null});
  assert.equal(cleanPosition({...topic,label:' أ '.repeat(90)}).label.length,100);
});

test('mobile shell exposes resume and secondary search controls offline',()=>{
  assert.ok(bundle.home.includes('/*NATIVE_READER_PROGRESS*/null'));
  assert.match(bundle.home,/تابع القراءة/);
  assert.match(bundle.home,/خيارات البحث/);
  assert.match(bundle.home,/reader-filter-fields/);
  for (const book of [bundle.shat,bundle.durra]) {
    assert.match(book,/nativeSend\('progress'/);
    assert.match(book,/details\.topic\[id\]\[open\]/);
  }
});
