import { readFile, writeFile } from 'node:fs/promises';
const source = new URL('../../site/', import.meta.url);
const read = name => readFile(new URL(name, source), 'utf8');
const parse = async name => JSON.parse(await read(name));
const [index, style, app, shat, durra, manifest, verses, readings] = await Promise.all([
  read('index.html'), read('style.css'), read('app.js'), read('usul-al-shatibiyya.html'), read('usul-al-durra.html'),
  parse('content/manifest.json'), parse('content/verses.json'), parse('content/readings.json'),
]);
if (!manifest.sources.length || !verses.length || verses.some(v => !readings[v.reading])) throw Error('Incomplete published source data');
const publicData = { 'manifest.json': manifest, 'verses.json': verses, 'readings.json': readings };
const js = value => JSON.stringify(value).replaceAll('<', '\\u003c');
const bridge = `<script>
const nativeSend=(action,value)=> window.ReactNativeWebView?.postMessage(JSON.stringify({action,value}));
const localPages={'/index.html':'home','/usul-al-shatibiyya.html':'shat','/usul-al-durra.html':'durra','/':'home'};
document.addEventListener('click',event=>{
  const target=event.target.closest('a[href]');
  if(!target||!window.ReactNativeWebView)return;
  const raw=target.getAttribute('href');
  if(raw.startsWith('#'))return;
  const url=new URL(target.href,location.href);
  event.preventDefault();
  if(url.hostname==='muyassar.invalid'&&localPages[url.pathname]) nativeSend('page',localPages[url.pathname]);
  else if(url.protocol==='https:'&&url.hostname==='t.me') nativeSend('external',url.href);
});
addEventListener('hashchange',()=>nativeSend('location',location.hash));
addEventListener('DOMContentLoaded',()=>nativeSend('location',location.hash));
</script>`;
const embedded = `<script>
const baseContent=${js(publicData)};
const privateContent=/*NATIVE_PRIVATE_INDEX*/null;
const oldFetch=window.fetch.bind(window);
window.fetch=(input,options)=>{
  const target=new URL(typeof input==='string'?input:input.url,location.href);
  if(target.origin===location.origin&&target.pathname.startsWith('/content/')){
    const key=target.pathname.slice('/content/'.length);
    const data=key==='local-review/index.json'?privateContent:baseContent[key];
    return Promise.resolve(data?new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json'}}):new Response(null,{status:404}));
  }
  return Promise.reject(new TypeError('External content is disabled in offline edition'));
};
</script>`;
const nativeImport = `<details id="private-index" class="offline-panel import-panel"><summary>استيراد فهرس الفرش الخاص</summary>
<p id="native-import-state" role="status">ملفك يبقى على هذا الجهاز ولا يُرفع لأي خدمة.</p>
<button type="button" onclick="nativeSend('import')">اختيار حزمة ZIP</button> <button type="button" onclick="nativeSend('clear')">حذف الفهرس الخاص</button></details>
<script>if(privateContent)document.getElementById('native-import-state').textContent='الفهرس الخاص محفوظ على هذا الجهاز.';</script>`;
const page = index
  .replace(/<link rel="(?:manifest|icon)"[^>]*>\n/g,'')
  .replace('<link rel="stylesheet" href="style.css">','<style>'+style+'</style>')
  .replace(/<script src="(?:app|pwa|review-import)\.js" defer><\/script>\n/g,'')
  .replace('</head>',embedded+bridge+'</head>')
  .replace(/<details id="offline-panel"[\s\S]*?<\/details>/,'<p class="offline-panel">الشروح الأساسية موجودة على جهازك وتعمل دون إنترنت.</p>')
  .replace(/<details id="private-index"[\s\S]*?<\/details>/,nativeImport)
  .replace('</body>','<script>'+app.replaceAll('</script','<\\/script')+'</script></body>');
if (page.includes('serviceWorker') || page.includes('src="app.js"') || !page.includes('native-import-state')) throw Error('Mobile shell transform failed');
const wrap = html => html.replace('</head>',bridge+'</head>');
await writeFile(new URL('../src/offline.generated.json',import.meta.url),JSON.stringify({home:page,shat:wrap(shat),durra:wrap(durra),manifest,verses:verses.map(v=>({id:v.id,reading:v.reading}))}));
