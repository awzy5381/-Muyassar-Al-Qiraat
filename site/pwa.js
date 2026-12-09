'use strict';
(() => {
  const panel = document.querySelector('#offline-panel');
  const status = document.querySelector('#offline-status');
  const save = document.querySelector('#offline-save');
  const clear = document.querySelector('#offline-clear');
  const install = document.querySelector('#install-app');
  const progress = document.querySelector('#offline-progress');
  const scope = new URL('./', location.href).href;
  const name = 'muyassar:' + scope + ':offline-v1';
  const marker = new URL('__offline_status__', scope).href;
  const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const imagePath = path => typeof path === 'string' && /^(?:local-review|positions)\/[a-zA-Z0-9/_-]+\.webp$/.test(path);
  let prompt, busy = false;
  const message = text => { status.textContent = text; };
  const url = path => new URL(path, scope).href;
  function assets(base, extra) {
    const paths = new Set();
    for (const verse of base) {
      for (const placement of [verse, ...(verse.relatedImages || [])]) {
        if (!placement.rect) continue;
        const path = 'positions/' + verse.source + '/' + placement.page + '/' + verse.id + '.webp';
        if (!imagePath(path)) throw Error('Invalid image path');
        paths.add('content/' + path);
      }
    }
    for (const verse of extra.verses) {
      for (const path of [verse.localExcerpt, ...(verse.localPages || []).map(page => page.image)]) {
        if (!imagePath(path)) throw Error('Invalid local image path');
        paths.add('content/' + path);
      }
    }
    return [...paths];
  }
  async function readJson(path, optional = false) {
    const response = await fetch(url(path), {cache:'no-store'});
    if (optional && response.status === 404) return null;
    if (!response.ok) throw Error(path);
    const data = await response.clone().json();
    return {path,response,data};
  }
  async function download() {
    if (busy) return;
    busy = true; save.disabled = clear.disabled = true; progress.hidden = false;
    progress.removeAttribute('value');
    try {
      const manifest = await readJson('content/manifest.json');
      const base = await readJson('content/verses.json');
      const readings = await readJson('content/readings.json');
      const localData = await readJson('content/local-review/index.json');
      if (!Array.isArray(manifest.data.sources) || !manifest.data.sources.length || !Array.isArray(base.data) || !base.data.length || !localData || !Array.isArray(localData.data.verses) || !localData.data.verses.length || !localData.data.readings || typeof readings.data !== 'object') throw Error('Missing review data');
      const paths = assets(base.data,localData.data);
      const cache = await caches.open(name);
      await cache.delete(marker);
      let cursor=0,done=0,failed=0;
      progress.max=paths.length || 1; progress.value=0;
      message('جارٍ حفظ الصور والفهرس على جهازك…');
      async function worker() {
        while (cursor<paths.length) {
          const path=paths[cursor++];
          try {
            const request=url(path);
            // Refresh every asset so the saved index matches the source version.
            const response=await fetch(request,{cache:'no-store'});
            if(!response.ok || !/^image\//i.test(response.headers.get('content-type') || '')) throw Error(path);
            await cache.put(request,response);
          } catch { failed++; }
          progress.value=++done;
          message('تمت معالجة '+done+' من '+paths.length+' صورة؛ تعذّر حفظ '+failed+'.');
        }
      }
      await Promise.all(Array.from({length:4},worker));
      if(failed) throw Error('Incomplete images');
      for(const item of [manifest,base,readings,localData]) await cache.put(url(item.path),item.response);
      await cache.put(marker,new Response(JSON.stringify({images:paths.length,at:new Date().toISOString()})));
      message('تم حفظ الفهرس و'+paths.length+' صورة. ملفات PDF الأصلية غير مشمولة.');
    } catch {
      message('لم يكتمل الحفظ. تحقق من تركيب حزمة المراجعة، واتصال الخادم المحلي ومساحة التخزين، ثم أعد المحاولة.');
    } finally { busy=false; save.disabled=clear.disabled=false; progress.hidden=true; }
  }
  if (!panel) return;
  panel.hidden=false;
  addEventListener('beforeinstallprompt',event=>{event.preventDefault();prompt=event;install.hidden=false;});
  install.onclick=async()=>{if(!prompt)return;await prompt.prompt();prompt=null;install.hidden=true;};
  addEventListener('appinstalled',()=>{install.hidden=true;});
  if(!('serviceWorker' in navigator) || !('caches' in window) || !isSecureContext){
    message('التثبيت والحفظ دون اتصال يتطلبان متصفحًا داعمًا وعنوان localhost أو HTTPS.');return;
  }
  navigator.serviceWorker.register('sw.js').then(async()=>{
    await navigator.serviceWorker.ready;
    if(!local){message('يمكن تثبيت الواجهة إن أتاح المتصفح ذلك. حفظ الشروح الخاصة متاح على جهازك المحلي فقط.');return;}
    save.hidden=clear.hidden=false;
    const cache=await caches.open(name);
    const stored=await cache.match(marker);
    if(stored){const data=await stored.json();message('نسخة محفوظة: '+data.images+' صورة. يمكنك تحديثها أو حذفها.');}
    else message('يمكن حفظ الفهرس والصور بعد تركيب الحزمة الخاصة وتشغيل الخادم المحلي.');
  }).catch(()=>message('تعذّر تفعيل التشغيل دون اتصال في هذا المتصفح.'));
  save.onclick=download;
  clear.onclick=async()=>{if(busy)return;try{await caches.delete(name);message('حُذفت نسخة الشروح المحفوظة في المتصفح. ملفات جهازك الأصلية لم تتغير.');}catch{message('تعذّر حذف التخزين المحلي.');}};
})();
