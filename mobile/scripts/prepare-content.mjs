import { readFile, writeFile } from 'node:fs/promises';
import privateIndex from '../src/private-index.cjs';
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
let readerProgress=/*NATIVE_READER_PROGRESS*/null;
const localPages={'/index.html':'home','/usul-al-shatibiyya.html':'shat','/usul-al-durra.html':'durra','/':'home'};
document.addEventListener('click',event=>{
  const target=event.target.closest('a[href]');
  if(!target||!window.ReactNativeWebView)return;
  const raw=target.getAttribute('href');
  if(raw.startsWith('#'))return;
  const url=new URL(target.href,location.href);
  event.preventDefault();
  if(url.hostname==='muyassar.invalid'&&localPages[url.pathname]) nativeSend('page',{key:localPages[url.pathname],hash:url.hash});
  else if(url.protocol==='https:'&&url.hostname==='t.me') nativeSend('external',url.href);
});
let pendingVerseObserver;
function trackReading(){
  pendingVerseObserver?.disconnect();
  pendingVerseObserver=null;
  const key=localPages[location.pathname], hash=location.hash;
  if(key==='home' && hash.startsWith('#verse/')){
    const main=document.getElementById('main');
    if(!main)return;
    const report=()=>{
      const title=main.querySelector('.reading-title h1');
      if(!title || location.hash!==hash)return false;
      const reference=title.previousElementSibling?.textContent;
      readerProgress={key,hash,label:[reference,title.textContent].filter(Boolean).join(' · ').slice(0,100)};
      nativeSend('progress',readerProgress);
      return true;
    };
    // The app swaps the main article after its embedded data is loaded.
    pendingVerseObserver=new MutationObserver(()=>{if(report())pendingVerseObserver?.disconnect();});
    pendingVerseObserver.observe(main,{childList:true});
    setTimeout(()=>{if(location.hash===hash&&report())pendingVerseObserver?.disconnect();},0);
    return;
  }
  if(key!=='shat' && key!=='durra')return;
  const target=document.getElementById(hash.slice(1));
  const chapter=target?.closest('article.chapter');
  if(!chapter)return;
  const label=chapter.querySelector('h2')?.textContent;
  if(target.matches('details.topic'))target.open=true;
  if(label)nativeSend('progress',{key,hash,label:label.slice(0,100)});
}
addEventListener('hashchange',()=>{
  nativeSend('location',location.hash);
  trackReading();
});
addEventListener('DOMContentLoaded',()=>{
  nativeSend('location',location.hash);
  trackReading();
  document.addEventListener('toggle',event=>{
    const target=event.target, key=localPages[location.pathname];
    if((key!=='shat'&&key!=='durra') || !target.matches?.('details.topic[id][open]'))return;
    const label=target.closest('article.chapter')?.querySelector('h2')?.textContent;
    if(label)nativeSend('progress',{key,hash:'#'+target.id,label:label.slice(0,100)});
  },true);
  const size=document.querySelector('.reader-size');
  size?.setAttribute('aria-pressed',String(document.documentElement.classList.contains('reader-large')));
  size?.addEventListener('click',()=>{
    const on=document.documentElement.classList.toggle('reader-large');
    size.setAttribute('aria-pressed',String(on));
    nativeSend('font',on);
  });
});
</script>`;
const releaseZip = await readFile(new URL('../content/farsh-v30.zip', import.meta.url));
const release = privateIndex.fromZip(new Uint8Array(releaseZip), {manifest, verses});
if (release.verses.length !== 1719) throw Error('Unexpected V30 release count');
const embedded = `<script>
const baseContent=${js(publicData)};
const importedContent=/*NATIVE_PRIVATE_INDEX*/null;
const releasedContent=${js(release)};
const privateContent=(()=>{
  if(!importedContent)return releasedContent;
  const ids=new Set(releasedContent.verses.map(v=>v.id));
  const keys=new Set(releasedContent.verses.map(v=>v.reading));
  const additions=importedContent.verses.filter(v=>!ids.has(v.id)&&!keys.has(v.reading));
  return {verses:[...releasedContent.verses,...additions],readings:{
    ...releasedContent.readings,...Object.fromEntries(additions.map(v=>[v.reading,importedContent.readings[v.reading]]))
  }};
})();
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
<p id="native-import-state" role="status">فهرس V30 مضمّن. أي ملف إضافي تستورده يبقى على هذا الجهاز ولا يُرفع لأي خدمة.</p>
<button type="button" onclick="nativeSend('import')">اختيار حزمة ZIP</button> <button type="button" onclick="nativeSend('clear')">حذف الفهرس الخاص</button></details>
<script>if(privateContent)document.getElementById('native-import-state').textContent='الفهرس الخاص محفوظ على هذا الجهاز.';</script>`;
const readerStyle = '<style>'+ ":root{--reader-ink:#183d33;--reader-surface:#faf7ef;--reader-line:#d9e2d7;--reader-green:#174638}\nbody{color:var(--reader-ink);background:var(--reader-surface)}\nbody>header.reader-header{position:sticky;top:0;z-index:5;color:#fff;background:#143b30;border:0;padding:.2rem 1rem}\n.reader-header-inner{width:min(100%,52rem);margin-inline:auto;display:flex;gap:.6rem;align-items:center;justify-content:space-between}\n.reader-header a{display:inline-flex;align-items:center;min-height:44px;text-decoration:none;font-size:.9rem;line-height:1.4;font-weight:700}\n.reader-header .reader-shortcut{font-size:.82rem;color:#e7f1e9;padding-inline:.65rem;border:1px solid #77968b;border-radius:999px;min-height:44px}\nhtml{scroll-padding-block-start:4.5rem}\nmain#main{padding-block:1rem 1.6rem}\nmain#main> .button:first-child[href=\"#\"]{display:none}\n.reader-welcome{position:relative;overflow:hidden;text-align:start;background:#143b30;color:#fff;padding:1.25rem 1rem;border-radius:1.15rem;isolation:isolate}\n.reader-welcome::after{content:\"\";position:absolute;inset:auto auto -86px -46px;width:180px;height:180px;border:1px solid #ffffff29;border-radius:36px;transform:rotate(45deg);box-shadow:0 0 0 16px #ffffff0d,0 0 0 32px #ffffff0b;z-index:-1;pointer-events:none}\n.reader-kicker{font-size:.77rem;color:#e8d4a6;font-weight:700;margin:0 0 .4rem}\n.reader-welcome h1{font-size:clamp(1.9rem,7vw,3rem);margin:0 0 .35rem}\n.reader-welcome p:last-child{max-width:29rem;margin:0;color:#e2eee7;font-size:.93rem}\n.reader-label{font-size:1.06rem;margin:1.1rem 0 .45rem}\n.reader-deck{display:grid;grid-template-columns:1fr;gap:.55rem;margin:0}\n.reader-deck .reader-card{display:grid;grid-template-columns:2rem minmax(0,1fr) auto;gap:.65rem;align-items:center;background:#fffdf8;border:1px solid var(--reader-line);border-radius:.85rem;padding:.6rem .72rem;min-height:66px;line-height:1.45;color:var(--reader-ink)}\n.reader-deck .reader-feature{background:#e9f1e8;border-color:#afc6b7}\n.reader-card:active{background:#dceadf}\n.reader-title{display:block;font-size:1.04rem}\n.reader-subtitle{display:block;color:#466357;font-size:.84rem;margin-top:.13rem}\n.reader-number{display:grid;place-items:center;width:2rem;height:2rem;border-radius:.6rem;background:#e4eee6;color:#235746;font-size:.8rem;font-weight:750}\n.reader-feature .reader-number{background:#235746;color:white}\n.reader-arrow{font-size:1.25rem;color:#32604e}\n.reader-footer-actions{display:flex;flex-wrap:wrap;gap:.55rem;margin:.9rem 0 0}\n.reader-footer-actions a{min-height:44px;display:inline-flex;align-items:center;font-size:.84rem;font-weight:650;text-underline-offset:.2em}\n#private-index summary,.telegram-links a,main button,main .button,main select,main input{min-height:44px}\n#private-index summary,.telegram-links a{align-content:center}\n.telegram-links a{display:inline-flex;align-items:center}\n#private-index{margin-top:.45rem}\n#usul-tools,.chapter,.search-controls{border-color:var(--reader-line)}\n#usul-tools{margin-top:1rem}\n#usul-tools input,#usul-tools select,#usul-tools button,.search-controls input,.search-controls select{font-size:1rem;min-height:44px}\n.chapter .topic .explain{line-height:1.9}\n.chapter .topic[open]>summary{background:#e6f0e8}\n@media(min-width:660px){.reader-deck{grid-template-columns:1fr 1fr}.reader-welcome{padding:1.65rem}.reader-card{min-height:78px}}\n@media(max-width:345px){.reader-deck .reader-card{grid-template-columns:1.55rem minmax(0,1fr) auto;gap:.45rem}.reader-number{width:1.55rem}.reader-header-inner{gap:.35rem}.reader-header .reader-shortcut{padding-inline:.45rem}}\n.reader-header-inner{padding-block:.25rem;gap:.5rem}\n.reader-header a.reader-home{color:#143b30;background:#f3f7ee;border:1px solid #f3f7ee;border-radius:.7rem;padding:.35rem .7rem;gap:.32rem;font-weight:800}\n.reader-home span{font-size:1.3rem;line-height:1;flex:none}\n.reader-brand{font-size:.96rem;font-weight:750}\n.reader-header--cover .reader-brand,.is-home .reader-header--cover .reader-home{display:none}\n.is-home .reader-header--cover .reader-brand{display:inline}\n.reader-book main{padding-block:1rem 2rem}\n.reader-book main>h1{margin-block:.12rem .55rem}\n.reader-book .hint{border-inline-start:.22rem solid #a67e3a;border-radius:.58rem;background:#f1e9d7;padding:.5rem .7rem;margin:.65rem 0;font-size:.92rem}\n.reader-book .reader-about{border:1px solid #dbd8ca;border-radius:.65rem;padding:.45rem .7rem;margin:.6rem 0;background:#fffdf8;font-size:.87rem}\n.reader-book .reader-about summary{min-height:44px;align-content:center;font-weight:700}\n.reader-book .reader-about .intro{margin:0 0 .5rem}\n.reader-book #usul-tools{margin-top:.7rem;padding:.85rem}\n.reader-book #usul-tools h2,.reader-book nav[aria-label=\"فهرس الأبواب\"] h2{font-size:1.22rem}\n.reader-book nav[aria-label=\"فهرس الأبواب\"] :is(ol,ul){list-style:none;counter-reset:reader-chapter;padding:0;gap:.43rem;margin:.6rem 0 0}\n.reader-book nav[aria-label=\"فهرس الأبواب\"] li{counter-increment:reader-chapter;min-width:0}\n.reader-book nav[aria-label=\"فهرس الأبواب\"] li a{display:grid;grid-template-columns:2rem minmax(0,1fr) auto;align-items:center;gap:.52rem;min-height:48px;text-decoration:none;color:#173f34;font-size:.93rem;line-height:1.55;padding:.4rem .6rem;border:1px solid #d8e5da;border-radius:.65rem;background:#f8fbf7}\n.reader-book nav[aria-label=\"فهرس الأبواب\"] li a::before{content:counter(reader-chapter, arabic-indic);display:grid;place-items:center;width:1.8rem;height:1.8rem;border-radius:.5rem;background:#e5efe6;color:#255343;font-weight:750}\n.reader-book nav[aria-label=\"فهرس الأبواب\"] li a::after{content:\"‹\" / \"\";color:#3b6354;font-size:1.3rem;line-height:1}\n.reader-book nav[aria-label=\"فهرس الأبواب\"] li a:active{background:#e3eee6}\n.reader-book .topic summary{min-height:52px}\n.reader-book .chapter .source{font-size:.82rem}\n@media(max-width:560px){.reader-book :is(.index .current,nav .links){grid-template-columns:1fr}.reader-book .usul-fields>div:first-child{grid-column:1/-1}}\n" +'</style>';
const readerPolish = `<style>
:root{--reader-ink:#163a30;--reader-surface:#f7f4e9;--reader-line:#ccd9cd;--reader-green:#133b30;--reader-gold:#efd6a0;--reader-muted:#415e53;--reader-card:#fffdf7;--reader-radius:1rem;font-family:system-ui,-apple-system,Tahoma,sans-serif}
body{line-height:1.75;-webkit-text-size-adjust:100%;overflow-wrap:anywhere}
body>header.reader-header{padding:.18rem max(.65rem,env(safe-area-inset-right));box-shadow:0 2px 8px #102f241c;margin:0}
body .reader-header .reader-header-inner{width:min(100%,52rem);min-height:48px;display:flex;flex-wrap:nowrap;gap:.35rem}
body.is-home > header.reader-header a.reader-shortcut{display:inline-flex}
body .reader-header a.reader-shortcut,body .reader-header button.reader-size{display:inline-flex;align-items:center;justify-content:center;min-height:44px;border:1px solid #809a8e;padding:.25rem .6rem;border-radius:.6rem;color:#fff;background:transparent;font-family:inherit;line-height:1.4;font-size:.83rem;font-weight:700;text-align:center;white-space:normal}
body .reader-header button.reader-size{min-width:44px;font-size:1rem;flex:none}
.reader-size[aria-pressed="true"]{background:#fff!important;color:var(--reader-green)!important}
html.reader-large{font-size:118%}
html.reader-large .reader-book{font-size:1rem}
.reader-header .reader-brand,.reader-header .reader-home{margin-inline-end:auto}
body:not(.is-home) .reader-header .reader-brand{display:none}
.is-home .reader-home,.is-home .reader-size{display:none!important}
.reader-header :is(a,button):focus-visible{outline-color:var(--reader-gold)}
body main,body footer,body .offline-panel,body #private-index{width:min(calc(100% - 1.5rem),52rem)}
.reader-welcome{padding:clamp(1rem,5vw,2rem);background:radial-gradient(ellipse at 5% 90%,#2b5949,transparent 75%),var(--reader-green)}
.reader-welcome h1{font-weight:800;line-height:1.22}
.reader-welcome .reader-start{display:inline-flex;align-items:center;background:#f8e9bd;color:#193c30;text-decoration:none;font-weight:780;padding:.3rem .85rem;margin-top:.8rem;min-height:46px;border-radius:.65rem}
.reader-deck{gap:.55rem}
.reader-resume{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:.7rem;margin:.85rem 0 0;padding:.65rem .8rem;min-height:52px;text-decoration:none;border:1px solid #a8bfae;border-radius:.72rem;background:#e8f0e5;color:#173f32}
.reader-resume :is(strong,small){display:block}
.reader-resume small{font-size:.82rem;color:#385e4e}
.reader-filters{grid-column:1/-1;margin:0;border:1px solid var(--reader-line);padding:.2rem .6rem}
.reader-filters summary{min-height:44px;align-content:center}
.reader-filter-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,9rem),1fr));gap:.6rem;padding-block:.1rem .65rem}
.search-controls>.search-field{grid-column:1/-1}
.reader-deck .reader-card{min-height:70px;background:var(--reader-card);padding:.75rem .7rem}
.reader-deck .reader-feature{background:#eaf2e8}
.reader-subtitle{color:var(--reader-muted)}
.reader-footer-actions{gap:.65rem 1rem}
.reader-footer-actions a{display:inline-flex;align-items:center;border-bottom:1px solid var(--reader-line);padding-inline:.2rem}
.reader-book .eyebrow{font-weight:660;color:var(--reader-muted)}
.reader-book main>h1{line-height:1.35;text-wrap:balance}
.reader-book #usul-tools,.reader-book nav[aria-label="فهرس الأبواب"]{background:var(--reader-card);border-radius:var(--reader-radius)}
.reader-book .chapter{background:var(--reader-card);border-color:var(--reader-line);padding:clamp(.7rem,3vw,1.45rem)}
.reader-book .topic summary{font-size:1rem}
.reader-book .chapter .explain{font-size:1.025rem;background:#fff;border-inline-start-color:#679780;border-radius:.25rem;padding-block:.55rem}
.reader-book .section-heading a,.reader-book .jumps a{display:inline-flex;min-height:44px;align-items:center}
.reader-book .usul-chapter-nav a,#usul-results a{min-height:44px}
.search-controls{background:var(--reader-card);border:1px solid var(--reader-line);border-radius:var(--reader-radius)}
.search-controls .search-field select{padding-inline:.45rem}
.search-field input:focus,.reader-book #usul-search:focus{border-color:#417562}
.verse-results{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr))}
.verse-results .card{background:var(--reader-card);border-color:var(--reader-line);border-radius:.7rem}
.verse-results .card strong,.position-card strong{color:#164537}
.reader-verse-status{font-size:.9rem;color:#405e52;padding:.4rem .55rem;background:#e9efe5;border-radius:.45rem}
.reader-verse-status[data-empty="true"]{padding:.85rem;text-align:center}
.reading-sheet{background:var(--reader-card);border:1px solid var(--reader-line);border-radius:var(--reader-radius)}
.reading-title{background:#e8f1e8;border:0;border-radius:.7rem;color:#31594a}
.reading-title h1{color:#143b30}
.ayah{background:#f8f1dc;border:1px solid #b9a97c;color:#173b2e}
.reading-face,.reading-guidance{border:1px solid var(--reader-line);border-radius:.7rem}
.reading-guidance{color:#183f32;background:#eaf3e9}
nav[aria-label="التنقل بين المواضع"] .button,.clear-search{border-color:var(--reader-line);background:var(--reader-card);font-weight:650}
html{scroll-padding-top:5rem}
:is(.chapter,.topic,#usul-tools,#index,#index-usul){scroll-margin-top:.5rem}
:focus-visible{outline:2px solid #8e622a;outline-offset:3px}
@media(max-width:370px){body .reader-header a.reader-shortcut,body .reader-header button.reader-size,body .reader-header a.reader-home{padding-inline:.35rem;font-size:.76rem}}
@media(prefers-contrast:more){.reader-card,.topic,.reading-face,.search-controls{border-color:#385e50!important}}
</style>`;
const readerCover = "function cover() {\n  const welcome = el('section', '', { class: 'reader-welcome' });\n  welcome.append(el('p', 'القراءات العشر', { class: 'reader-kicker' }), el('h1', 'مُيسّر القراءات'),\n    el('p', 'تصفّح مواضع القراءات في المصحف أو اختر بابًا لعرض الشرح تحت العبارة.'),\n    link('افتح الآيات التفاعلية', '#verses', 'reader-start'));\n  const decks = el('nav', '', { class: 'reader-deck', 'aria-label': 'الأقسام' });\n  const items = [\n    ['المصحف التفاعلي', 'ابحث بالسورة أو رقم الآية أو الكلمة', '#verses'],\n    ['أصول الشاطبية', 'تصفّح الأبواب والشروح والأسئلة', 'usul-al-shatibiyya.html'],\n    ['أصول الدرة', 'تصفّح الأبواب والشروح', 'usul-al-durra.html'],\n    ['التتمات', 'تصفّح العناوين المتاحة في الفهرس', '#section/supplements'],\n  ];\n  const sectionIcons = ['۞', 'ش', 'د', '≡'];\n  items.forEach(([title, subtitle, href], i) => {\n    const row = link('', href, i === 0 ? 'card reader-card reader-feature' : 'card reader-card');\n    const label = el('span');\n    label.append(el('strong', title, { class: 'reader-title' }), el('span', subtitle, { class: 'reader-subtitle' }));\n    row.append(el('span', sectionIcons[i], { class: 'reader-number', 'aria-hidden': 'true' }),\n      label, el('span', '‹', { class: 'reader-arrow', 'aria-hidden': 'true' }));\n    decks.append(row);\n  });\n  const extras = el('div', '', { class: 'reader-footer-actions' });\n  extras.append(link('ملفات الفرش', '#section/farsh', ''), link('قنوات الشرح على تليجرام', '#telegram-sources', ''));\n  extras.lastElementChild.addEventListener('click', event => {\n    event.preventDefault();\n    const sources = document.getElementById('telegram-sources');\n    sources.scrollIntoView({ block: 'start' });\n    sources.focus({ preventScroll: true });\n  });\n  main.append(welcome);\n  if (readerProgress) {\n    const target = {home:'',shat:'usul-al-shatibiyya.html',durra:'usul-al-durra.html'}[readerProgress.key];\n    if (typeof target === 'string') {\n      const resume = link('', target + readerProgress.hash, 'reader-resume');\n      const words = el('span');\n      words.append(el('strong', 'تابع القراءة'), el('small', readerProgress.label));\n      resume.append(words, el('span', '‹', {'aria-hidden':'true'}));\n      main.append(resume);\n    }\n  }\n  main.append(el('h2', 'الأقسام', { class: 'reader-label' }), decks, extras);\n}";
const readerHeader = (home, indexId) => `<header class="reader-header ${home ? 'reader-header--cover' : ''}"><div class="reader-header-inner"><span class="reader-brand">مُيسّر القراءات</span><a class="reader-home" href="${home ? '#' : 'index.html'}"><span aria-hidden="true">⌂</span>القائمة الرئيسية</a>${home ? '<a class="reader-shortcut" href="#verses">بحث الآيات</a>' : '<a class="reader-shortcut" href="#'+indexId+'">فهرس الأبواب</a>'}<button type="button" class="reader-size" aria-label="تكبير نص القراءة" aria-pressed="false">أ+</button></div></header>`;
const applyReaderChrome = (html, home, indexId) => html.replace(/<header>[\s\S]*?<\/header>/, () => readerHeader(home, indexId));
const mobileApp = app.replace(/function cover\(\) \{[\s\S]*?\n\}/, () => readerCover)
  .replace("{ role: 'status', 'aria-live': 'polite' }", "{ class: 'reader-verse-status', role: 'status', 'aria-live': 'polite' }")
  .replace("more.hidden = matches.length <= limit;", "status.dataset.empty = String(!matches.length); more.hidden = matches.length <= limit;")
  .replace("field('البحث', input); field('السورة', surah); field('رقم الآية', number); field('نوع الموضع', filter);",
    `field('البحث', input); field('السورة', surah); field('رقم الآية', number); field('نوع الموضع', filter);
    const extra = el('details', '', { class:'reader-filters' });
    const fields = el('div', '', { class:'reader-filter-fields' });
    fields.append(number.parentElement, filter.parentElement);
    extra.append(el('summary','خيارات البحث'), fields);
    extra.open = Boolean(state.number || (state.type && state.type !== 'words'));
    controls.append(extra);`);
if (mobileApp === app || !index.includes('id="telegram-sources"') || !shat.includes('id="index"') || !durra.includes('id="index-usul"')) throw Error('Mobile navigation targets changed');
const page = applyReaderChrome(index, true)
  .replace('id="telegram-sources"', 'id="telegram-sources" tabindex="-1"')
  .replace(/<link rel="(?:manifest|icon)"[^>]*>\n/g,'')
  .replace('<link rel="stylesheet" href="style.css">','<style>'+style+'</style>')
  .replace(/<script src="(?:app|pwa|review-import)\.js" defer><\/script>\n/g,'')
  .replace('</head>',embedded+bridge+readerStyle+readerPolish+'</head>')
  .replace(/<details id="offline-panel"[\s\S]*?<\/details>/,'<p class="offline-panel">الشروح الأساسية موجودة على جهازك وتعمل دون إنترنت.</p>')
  .replace(/<details id="private-index"[\s\S]*?<\/details>/,nativeImport)
  .replace('</body>','<script>'+mobileApp.replaceAll('</script','<\\/script')+'</script></body>');
if (page.includes('serviceWorker') || page.includes('src="app.js"') || !page.includes('native-import-state')) throw Error('Mobile shell transform failed');
const wrap = (html, indexId) => applyReaderChrome(html, false, indexId)
  .replace('<body>', '<body class="reader-book">')
  .replace(/<p class="intro">[\s\S]*?<\/p>/, intro => '<details class="reader-about"><summary>عن هذا القسم</summary>'+intro+'</details>')
  .replace('</head>',bridge+readerStyle+readerPolish+'</head>');
await writeFile(new URL('../src/offline.generated.json',import.meta.url),JSON.stringify({home:page,shat:wrap(shat, 'index'),durra:wrap(durra, 'index-usul'),manifest,verses:verses.map(v=>({id:v.id,reading:v.reading}))}));
