'use strict';

const content = 'content/';
const main = document.querySelector('main');
const sections = {
  farsh: 'المصحف التفاعلي',
  shatibiyyah: 'أصول الشاطبية',
  durrah: 'أصول الدرة',
  supplements: 'التتمات',
};
const descriptions = {
  farsh: 'تصفّح مواضع الفرش في ملفات الشرح',
  shatibiyyah: 'تصفّح أبواب الشاطبية',
  durrah: 'تصفّح أبواب الدرة',
  supplements: 'تصفّح موضوعات التتمات',
};
let sources = [];
let verses = [];
let readings = {};
let sourceError = false;
let localReviewError = false;
let sourceRequest;
const routeState = new Map();
let currentRoute = location.hash;
let renderVersion = 0;

function el(tag, text, attrs = {}) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value);
  return element;
}

function link(label, route, className = 'card') {
  return el('a', label, { href: route, class: className });
}

function normalize(text) {
  return text.normalize('NFKC').replace(/[\p{M}\p{Cf}ـ]/gu, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي')
    .replace(/[٠-٩۰-۹]/g, digit => String('٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹'.indexOf(digit) % 10));
}

function cardList() {
  return el('div', '', { class: 'grid' });
}

function search(entries, state) {
  const label = el('label', 'البحث في ملفات الشرح', { for: 'search' });
  const input = el('input', '', { id: 'search', type: 'search', placeholder: 'اسم سورة أو كلمة أو موضوع' });
  const results = cardList();
  const status = el('p', '', { role: 'status' });
  const index = entries.flatMap(source => source.pages.map(page => ({
    source, page, text: normalize([titleFor(source), page.surahLabel, page.searchText].join(' ')),
  })));
  function showResults() {
    state.query = input.value;
    results.replaceChildren();
    const query = normalize(input.value.trim());
    status.textContent = '';
    if (!query) return;
    const terms = query.split(/\s+/);
    const hits = index.filter(entry => terms.every(term => entry.text.includes(term)));
    hits.slice(0, 60).forEach(({ source, page }) => {
      results.append(link(`${page.surahLabel || titleFor(source)} · ص ${page.number}`, page.route));
    });
    status.textContent = hits.length > 60 ? `أول 60 نتيجة من ${hits.length}، حدّد البحث للمزيد.` :
      hits.length ? `${hits.length} نتيجة من النص المستخرج آليًا` : 'لم تظهر نتائج في النص المتاح.';
  }
  input.value = state.query || '';
  input.addEventListener('input', showResults);
  showResults();
  return [label, input, status, results];
}

function titleFor(source) {
  return source.filename.replace(/^_+|\.pdf$/g, '').replaceAll('_', ' ')
    .replace(/\s+من الشاطبية والدرة\s*الراسخات\s*$|\s+الراسخات\s*$/g, '').trim();
}

function cover() {
  const hero = el('section', '', { class: 'hero' });
  hero.append(el('h1', 'مُيسّر القراءات'), el('p', 'القراءات العشر بين يديك'));
  const cards = cardList();
  for (const [key, title] of Object.entries(sections)) {
    const card = link('', `#section/${key}`);
    card.append(el('strong', title), el('div', descriptions[key], { class: 'muted' }));
    cards.append(card);
  }
  main.append(hero, link('افتح الآيات التفاعلية', '#verses', 'button primary'), cards);
}

function linkedPositions(source, page) {
  return verses.filter(verse => verse.source === source.id).flatMap(verse => {
    const placement = [verse, ...(verse.relatedImages || [])].find(item => String(item.page) === String(page.number));
    return placement ? [{ ...verse, rect: placement.rect }] : [];
  });
}

function coverageText(entries) {
  const studyPages = source => source.pages.filter(page => String(page.number) !== '1');
  const total = entries.reduce((sum, source) => sum + studyPages(source).length, 0);
  const linked = entries.reduce((sum, source) => sum + studyPages(source).filter(page => linkedPositions(source, page).length).length, 0);
  const format = new Intl.NumberFormat('ar');
  const wordLinked = entries.reduce((sum, source) => sum + studyPages(source).filter(page => linkedPositions(source, page).some(item => !item.pageReview)).length, 0);
  return `${format.format(linked)} من ${format.format(total)} صفحة شرح مرتبطة (بعد استبعاد الأغلفة؛ منها ${format.format(linked - wordLinked)} للمراجعة المصورة على مستوى الصفحة فقط) · لا يعني الربط اكتمال المراجعة العلمية.`;
}

function section(key, state) {
  if (!Object.hasOwn(sections, key)) return missing();
  main.append(el('h1', sections[key]));
  if (sourceError) {
    main.append(el('p', 'تُعرض ملفات الشرح في نسخة المراجعة الخاصة.'));
    return;
  }
  const entries = sources.filter(source => source.section === key);
  if (!entries.length) {
    main.append(el('p', 'لم تتوفر مادة مستقلة لهذا القسم في المرفقات الحالية.'));
    return;
  }
  main.append(el('p', coverageText(entries), { class: 'muted' }), ...search(entries, state));
  const groups = new Map();
  for (const source of entries) {
    for (const page of source.pages) {
      if (!page.surahLabel) continue;
      const pages = groups.get(page.surahLabel) || [];
      pages.push([source, page]);
      groups.set(page.surahLabel, pages);
    }
  }
  if (groups.size) {
    main.append(el('h2', 'عناوين السور في الصفحات'));
    for (const [name, entries] of groups) {
      const group = el('details');
      group.open = state.openGroups?.has(name) || false;
      group.addEventListener('toggle', () => {
        state.openGroups ??= new Set();
        if (group.open) state.openGroups.add(name);
        else state.openGroups.delete(name);
      });
      const cards = cardList();
      group.append(el('summary', name), cards);
      for (const [source, page] of entries) {
        cards.append(link(`${titleFor(source)} · ص ${page.number}`, page.route));
      }
      main.append(group);
    }
  }
  const pageCount = entries.reduce((total, source) => total + source.pages.length, 0);
  const number = new Intl.NumberFormat('ar');
  main.append(el('h2', 'ملفات الفرش'),
    el('p', `${number.format(entries.length)} ملفًا · ${number.format(pageCount)} صفحة`));
  const list = cardList();
  entries.forEach(source => {
    const card = link('', `#source/${source.id}`);
    card.append(el('strong', titleFor(source)), el('div', coverageText([source]), { class: 'muted' }));
    list.append(card);
  });
  main.append(list);
}

function missing() {
  main.append(el('h1', 'الصفحة غير متاحة'), link('الصفحة الرئيسية', '#', 'button'));
}

function verseRoute(verse) {
  return '#verse/' + verse.id;
}

function interactiveIndex() {
  main.append(el('h1', 'الآيات التفاعلية والمراجعة المصورة'),
    el('p', 'اختر موضع القراءة أو بطاقة صفحة الشرح. البطاقات المصورة ليست ربطًا مستقلًا لكل كلمة أو آية.'));
  if (localReviewError) main.append(el('p', 'تعذّر تحميل الإضافات المحلية؛ تُعرض المواضع الأساسية فقط.', { role: 'status' }));
  const label = el('label', 'ابحث بالسورة أو رقم الآية أو كلمة القراءة', { for: 'verse-search' });
  const input = el('input', '', { id: 'verse-search', type: 'search' });
  const status = el('p', '', { role: 'status' });
  const labelType = el('label', 'نوع الموضع', { for: 'verse-type' });
  const filter = el('select', '', { id: 'verse-type' });
  for (const [value, title] of [['all','الكل'],['words','مواضع الآيات'],['pages','بطاقات مراجعة الصفحات']]) filter.append(el('option', title, { value }));
  const list = cardList();
  const update = () => {
    const query = normalize(input.value).trim().split(/\s+/);
    const matches = verses.filter(verse => {
      if (filter.value === 'words' && verse.pageReview) return false;
      if (filter.value === 'pages' && !verse.pageReview) return false;
      const candidate = normalize([verse.reference, verse.word, verse.id].join(' '));
      return query.every(term => candidate.includes(term));
    });
    list.replaceChildren(...matches.map(verse => {
      const card = link('', verseRoute(verse));
      card.append(el('strong', verse.reference + ' · ' + verse.word));
      if (verse.pageReview) card.append(el('div', 'مراجعة مصورة للصفحة فقط', { class: 'muted' }));
      else if (verse.imageOnly) card.append(el('div', 'الأوجه في صورة المصدر', { class: 'muted' }));
      return card;
    }));
    const format = new Intl.NumberFormat('ar');
    const pages = matches.filter(verse => verse.pageReview).length;
    status.textContent = !verses.length ? 'تعذّر تحميل الفهرس.' :
      matches.length ? format.format(matches.length - pages) + ' موضع آية · ' + format.format(pages) + ' بطاقة مراجعة صفحة' : 'لا توجد نتائج مطابقة.';
  };
  input.addEventListener('input', update);
  filter.addEventListener('change', update);
  update();
  main.append(label, input, labelType, filter, status, list);
}

function verseView(verse, index) {
  const navigation = el('nav', '', { 'aria-label': 'التنقل بين المواضع' });
  navigation.append(link('فهرس الآيات', '#verses', 'button'));
  if (verses[index - 1]) navigation.append(link('الموضع السابق', verseRoute(verses[index - 1]), 'button'));
  if (verses[index + 1]) navigation.append(link('الموضع التالي', verseRoute(verses[index + 1]), 'button'));
  main.append(navigation);
  const sheet = el('article', '', { class: 'reading-sheet' });
  const title = el('header', '', { class: 'reading-title' });
  title.append(el('span', verse.reference), el('h1', verse.word));
  if (verse.pageReview) title.append(el('p', 'مراجعة صفحة الشرح بالصور · لم يُستكمل ربط الكلمات والآيات', { class: 'muted' }));
  sheet.append(title);

  const trigger = el('button', '', {
    class: 'ayah', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'readings',
  });
  if (verse.localExcerpt) {
    trigger.append(el('img', '', { src: content + verse.localExcerpt, alt: verse.reference + ' · ' + verse.word, style: 'display:block;max-width:100%;height:auto;margin:auto' }));
  } else {
    trigger.append(document.createTextNode(verse.before), el('mark', verse.word),
      document.createTextNode(verse.after));
  }
  const panel = el('section', '', { id: 'readings', hidden: '' });
  const choices = el('div', '', { class: 'reading-choices' });
  const guidance = el('div', '', { class: 'reading-guidance' });
  guidance.append(el('h3', 'التوجيه'));
  for (const [form, description, readers, explanation] of readings[verse.reading] || []) {
    const card = el('article', '', { class: 'reading-face' });
    card.append(el('h3', form), el('p', description), el('h4', 'من قرأ بها'),
      el('p', readers, { class: 'readers' }));
    const item = el('p');
    item.append(el('strong', form + ' '), document.createTextNode(explanation));
    choices.append(card);
    if (explanation) guidance.append(item);
  }
  if (choices.children.length) panel.append(el('h2', 'أوجه القراءة'), choices);
  else panel.append(el('p', 'الموضع مرتبط بصورة المصدر؛ نقل الأوجه إلى نص مستقل لم يُستكمل بعد.', { class: 'muted' }));
  if (guidance.children.length > 1) panel.append(guidance);
  if (verse.localPages?.length) {
    const original = el('details');
    original.append(el('summary', 'الشواهد والجداول والتوجيه في صفحات المصدر'));
    for (const item of verse.localPages) {
      original.append(el('p', 'صفحة ' + item.page), el('img', '', {
        src: content + item.image, alt: 'صفحة المصدر ' + item.page, loading: 'lazy',
        style: 'display:block;max-width:100%;height:auto;margin:auto'
      }));
    }
    if (verse.imageOnly) original.open = true;
    panel.append(original);
  }
  if (verse.localNote) panel.append(el('p', verse.localNote, { class: 'muted' }));
  trigger.onclick = () => {
    panel.hidden = !panel.hidden;
    trigger.setAttribute('aria-expanded', String(!panel.hidden));
  };
  const provenance = el('p', '', { class: 'verse-source' });
  const source = sources.find(item => item.id === verse.source);
  if (source) {
    provenance.append(el('span', titleFor(source) + ' · ص ' + verse.page + ' '));
    if (verse.pageReview) originalSourceLink(source, { number: verse.page }, provenance);
  }
  provenance.append(link('العودة إلى الموضع', '#page/' + verse.source + '/' + verse.page, 'button'));
  sheet.append(el('p', verse.pageReview ? 'اضغط صورة الصفحة لعرض الشرح الأصلي. يمكنك فتح PDF إن كان مثبتًا محليًا.' : verse.localExcerpt ? 'اضغط المقتطف المصوّر من المصدر لعرض الأوجه. هذه مراجعة محلية وليست نص الآية كاملة.' : 'اضغط الآية لعرض أوجه القراءة. النص برواية حفص.', { class: 'verse-hint' }),
    trigger, panel);
  main.append(sheet, provenance);
}

function originalSourceLink(source, page, parent) {
  if (!/^[a-f0-9]{16}$/.test(source.id)) return;
  const path = content + 'originals/' + source.id + '.pdf';
  fetch(path, { method: 'HEAD' }).then(response => {
    if (!response.ok || !/application\/pdf/i.test(response.headers.get('content-type') || '') || !parent.isConnected) return;
    const url = path + (page ? '#page=' + encodeURIComponent(page.number) : '');
    const anchor = el('a', page ? 'افتح الصفحة الأصلية (PDF)' : 'افتح ملف الشرح الأصلي (PDF)', { href: url, target: '_blank', rel: 'noopener', class: 'button' });
    parent.append(anchor);
  }).catch(() => {});
}

function sourceView(source) {
  main.append(el('h1', titleFor(source)), el('p', coverageText([source]), { class: 'muted' }));
  const original = el('div');
  main.append(original);
  originalSourceLink(source, null, original);
  const list = cardList();
  const available = source.pages.map(page => ({ page, matches: linkedPositions(source, page) }));
  const firstMissing = available.find(entry => String(entry.page.number) !== '1' && !entry.matches.length);
  if (firstMissing) main.append(link('أول صفحة غير مرتبطة', firstMissing.page.route, 'button'));
  const firstPageReview = available.find(entry => entry.matches.length && entry.matches.every(verse => verse.pageReview));
  if (firstPageReview) main.append(link('أول صفحة تنتظر ربط الكلمات', firstPageReview.page.route, 'button'));
  main.append(el('h2', 'جميع صفحات الملف'));
  const number = new Intl.NumberFormat('ar');
  for (const { page, matches } of available) {
    const card = link('', page.route);
    card.append(el('strong', 'صفحة ' + number.format(Number(page.number))),
      el('div', String(page.number) === '1' ? 'غلاف المصدر' : matches.length ? matches.every(verse => verse.pageReview) ? 'مراجعة مصورة فقط · ربط الكلمات غير مكتمل' : number.format(matches.filter(verse => !verse.pageReview).length) + ' موضع آية مرتبط' : 'لم تُربط بموضع تفاعلي بعد', { class: 'muted' }));
    list.append(card);
  }
  main.append(list);
}

function positionCard(verse, page) {
  const card = link('', verseRoute(verse), 'position-card');
  card.append(el('strong', verse.word), el('span', verse.reference));
  const localPage = verse.localPages?.find(item => String(item.page) === String(page.number));
  if (localPage) {
    card.prepend(el('img', '', { class: 'position-image', src: content + (String(verse.page) === String(page.number) ? verse.localExcerpt : localPage.image), alt: '', decoding: 'async', loading: 'lazy' }));
    return card;
  }
  if (!verse.rect) return card;
  const path = [verse.source, page.number, verse.id + '.webp'].join('/');
  card.prepend(el('img', '', {
    class: 'position-image', src: content + 'positions/' + path, alt: '', decoding: 'async',
  }));
  return card;
}

function pageView(source, page) {
  const matches = linkedPositions(source, page);
  const title = el('h1', titleFor(source));
  const nav = el('nav', '', { 'aria-label': 'التنقل بين المواضع' });
  nav.append(link('فهرس الآيات', '#verses', 'button'));
  nav.append(link('مواضع هذا الشرح', '#source/' + source.id, 'button'));
  const pageIndex = source.pages.findIndex(item => String(item.number) === String(page.number));
  if (source.pages[pageIndex - 1]) nav.append(link('الصفحة السابقة', source.pages[pageIndex - 1].route, 'button'));
  if (source.pages[pageIndex + 1]) nav.append(link('الصفحة التالية', source.pages[pageIndex + 1].route, 'button'));
  main.append(nav, title, el('p', 'صفحة ' + new Intl.NumberFormat('ar').format(Number(page.number)), { class: 'muted' }));
  const original = el('div');
  main.append(original);
  originalSourceLink(source, page, original);
  if (!matches.length) {
    main.append(el('p', 'لا يوجد موضع تفاعلي مرتبط بهذه الصفحة حاليًا. يمكنك قراءة الشرح الأصلي إذا كانت حزمة المصادر المحلية مثبتة.'));
    return;
  }
  const list = cardList();
  for (const verse of matches) list.append(positionCard(verse, page));
  main.append(el('p', 'اختر موضع القراءة أو بطاقة المراجعة المصورة لفتح الشرح.'), list);
}

async function loadSources() {
  try {
    const response = await fetch(content + 'manifest.json');
    if (!response.ok) throw new Error('Missing local manifest');
    ({ sources } = await response.json());
    const [addedVerses, addedReadings] = await Promise.all([
      fetch(content + 'verses.json').then(response => response.json()),
      fetch(content + 'readings.json').then(response => response.json()),
    ]).catch(() => [[], {}]);
    verses = addedVerses;
    readings = addedReadings;
    // Local-only supplemental records are never required for the public build.
    try {
      const localResponse = await fetch(content + 'local-review/index.json');
      if (localResponse.ok) {
        const local = await localResponse.json();
        if (!Array.isArray(local.verses) || !local.readings || typeof local.readings !== 'object') throw new Error('Invalid local data');
        const ids = new Set(verses.map(verse => verse.id));
        const localIds = new Set();
        const validPath = path => typeof path === 'string' && /^local-review\/[a-zA-Z0-9/_-]+\.webp$/.test(path);
        for (const verse of local.verses) {
          const source = sources.find(item => item.id === verse.source);
          if (!source || !source.pages.some(page => String(page.number) === String(verse.page)) ||
            ids.has(verse.id) || localIds.has(verse.id) || Object.hasOwn(readings, verse.reading) ||
            !Array.isArray(local.readings[verse.reading]) || !validPath(verse.localExcerpt) ||
            !Array.isArray(verse.localPages) || !verse.localPages.every(item => validPath(item.image) && source.pages.some(page => String(page.number) === String(item.page)))) throw new Error('Invalid local record');
          localIds.add(verse.id);
        }
        for (const verse of local.verses) {
          const last = verses.findLastIndex(item => item.source === verse.source);
          if (last >= 0) {
            verses.splice(last + 1, 0, verse);
          } else {
            const sourceOrder = sources.findIndex(item => item.id === verse.source);
            const nextSource = verses.findIndex(item => sources.findIndex(source => source.id === item.source) > sourceOrder);
            if (nextSource >= 0) verses.splice(nextSource, 0, verse);
            else verses.push(verse);
          }
          readings[verse.reading] = local.readings[verse.reading];
        }
      } else if (localResponse.status !== 404) throw new Error('Local data unavailable');
    } catch { localReviewError = true; }
  } catch {
    sourceError = true;
  }
}

async function render() {
  const version = ++renderVersion;
  main.replaceChildren();
  const route = location.hash;
  const [kind, id, number] = route.slice(1).split('/');
  if (!kind) return cover();
  main.append(link('الرئيسية', '#', 'button'));
  const status = el('p', 'جارٍ تحميل فهرس المصادر…', { role: 'status' });
  main.append(status);
  sourceRequest ??= loadSources();
  await sourceRequest;
  if (version !== renderVersion) return;
  status.remove();
  const state = routeState.get(route) || {};
  routeState.set(route, state);
  if (kind === 'section') return section(id, state);
  if (kind === 'verses') return interactiveIndex();
  if (kind === 'verse') {
    const index = verses.findIndex(verse => verse.id === id);
    return index < 0 ? missing() : verseView(verses[index], index);
  }
  const source = sources.find(item => item.id === id);
  if (!source) return missing();
  if (kind === 'source') return sourceView(source);
  const page = source.pages.find(item => String(item.number) === number);
  if (kind === 'page' && page) return pageView(source, page);
  missing();
}

history.scrollRestoration = 'manual';
render();
addEventListener('hashchange', async () => {
  const previous = routeState.get(currentRoute) || {};
  previous.scroll = scrollY;
  routeState.set(currentRoute, previous);
  const route = location.hash;
  currentRoute = route;
  await render();
  if (location.hash !== route) return;
  main.focus({ preventScroll: true });
  scrollTo(0, routeState.get(route)?.scroll || 0);
});
