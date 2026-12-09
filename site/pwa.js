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
  

  let prompt, busy = false;
  const message = text => { status.textContent = text; };
  const url = path => new URL(path, scope).href;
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
      const localData = await readJson('content/local-review/index.json', true);
      if (!Array.isArray(manifest.data.sources) || !manifest.data.sources.length || !Array.isArray(base.data) || !base.data.length || (localData && (!Array.isArray(localData.data.verses) || !localData.data.readings)) || typeof readings.data !== 'object') throw Error('Missing review data');
      const cache = await caches.open(name);
      await cache.delete(marker);
      const files = [manifest,base,readings,...(localData ? [localData] : [])];
      if (!localData) await cache.delete(url('content/local-review/index.json'));
      progress.max=files.length;progress.value=0;
      for (const item of files) {
        await cache.put(url(item.path),item.response);
        progress.value++;
      }
      await cache.put(marker,new Response(JSON.stringify({records:base.data.length+(localData?.data.verses.filter(v=>!v.pageReview).length || 0),at:new Date().toISOString()})));
      message('تم حفظ فهرس القراءات النصي للاستخدام دون اتصال.');

    } catch {
      message('لم يكتمل الحفظ. تحقق من الاتصال ومساحة التخزين، ثم أعد المحاولة.');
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

    save.hidden=clear.hidden=false;
    const cache=await caches.open(name);
    const stored=await cache.match(marker);
    if(stored){const data=await stored.json();message('توجد نسخة محفوظة. يمكنك تحديثها أو حذفها.');}
    else message('يمكن حفظ الفهرس الحالي للعمل دون إنترنت.');
  }).catch(()=>message('تعذّر تفعيل التشغيل دون اتصال في هذا المتصفح.'));
  save.onclick=download;
  clear.onclick=async()=>{if(busy)return;try{await caches.delete(name);message('حُذفت نسخة الشروح المحفوظة في المتصفح. ملفات جهازك الأصلية لم تتغير.');}catch{message('تعذّر حذف التخزين المحلي.');}};
})();
