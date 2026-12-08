'use strict';

const content = 'content/';
const main = document.querySelector('main');
const dialog = document.querySelector('dialog');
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
let sourceError = false;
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
    .replace(/[٠-٩۰-۹]/g, digit => String(digit.codePointAt(0) % 16));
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
  main.append(hero, cards);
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
  main.append(...search(entries, state));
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
  main.append(el('h2', 'ملفات الفرش'));
  const list = cardList();
  entries.forEach(source => list.append(link(titleFor(source), `#source/${source.id}`)));
  main.append(list);
}

function missing() {
  main.append(el('h1', 'الصفحة غير متاحة'), link('الصفحة الرئيسية', '#', 'button'));
}

function sourceView(source) {
  main.append(el('h1', titleFor(source)), el('p', 'صفحات الملف بترتيبها الأصلي'));
  const list = cardList();
  source.pages.forEach(page => list.append(link(`صفحة ${page.number}`, page.route)));
  main.append(list);
}

function image(page, lazy = false) {
  return el('img', '', {
    src: content + page.image, alt: `صورة الصفحة ${page.number} من المصدر`,
    loading: lazy ? 'lazy' : 'eager', decoding: 'async', width: '1440', height: '1080',
  });
}

function showDetails(source, page) {
  const original = el('details', '', { open: '' });
  original.append(el('summary', 'صورة الصفحة الأصلية'), image(page, true));
  const close = el('button', 'إغلاق', { type: 'button', autofocus: '' });
  close.onclick = () => dialog.close();
  dialog.replaceChildren(close, el('h2', 'الشرح في المصدر', { id: 'details-title' }),
    el('p', `${source.filename} · الصفحة ${page.number}`), original);
  dialog.showModal();
}

function pageView(source, page) {
  main.append(el('h1', page.surahLabel || titleFor(source)));
  const nav = el('nav', '', { 'aria-label': 'التنقل بين الصفحات' });
  nav.append(link('فهرس الملف', `#source/${source.id}`, 'button'));
  const previous = source.pages[page.number - 2];
  const next = source.pages[page.number];
  if (previous) nav.append(link('السابقة', previous.route, 'button'));
  if (next) nav.append(link('التالية', next.route, 'button'));
  main.append(nav);
  const actions = el('div', '', { class: 'actions' });
  const zoom = el('button', 'تكبير الصورة', { type: 'button', 'aria-pressed': 'false' });
  const explanation = el('button', 'فتح الشرح الأصلي', { type: 'button' });
  actions.append(zoom, explanation);
  const area = el('div', '', { class: 'image-area', tabindex: '0', 'aria-label': 'صورة الصفحة' });
  const stage = el('figure', '', { class: 'stage' });
  stage.append(image(page));
  for (const region of page.headingRegions) {
    const hotspot = el('button', '', { class: 'hotspot', type: 'button', 'aria-label': 'عرض شرح العنوان المميز' });
    const [left, top, right, bottom] = region.rect;
    Object.assign(hotspot.style, {
      left: `${left * 100}%`, top: `${top * 100}%`,
      width: `${(right - left) * 100}%`, height: `${(bottom - top) * 100}%`,
    });
    hotspot.onclick = () => showDetails(source, page);
    stage.append(hotspot);
  }
  area.append(stage);
  zoom.onclick = () => {
    const enabled = area.classList.toggle('zoom');
    stage.style.width = enabled ? '175%' : '';
    zoom.setAttribute('aria-pressed', String(enabled));
    zoom.textContent = enabled ? 'إلغاء التكبير' : 'تكبير الصورة';
  };
  explanation.onclick = () => showDetails(source, page);
  main.append(actions, area, el('p', `${source.filename} · الصفحة ${page.number}`),
    el('p', 'تحتاج فهرسة هذه الصفحة ومواضع الضغط فيها إلى مراجعة.', { class: 'muted' }));
}

async function loadSources() {
  try {
    const response = await fetch(content + 'manifest.json');
    if (!response.ok) throw new Error('Missing local manifest');
    ({ sources } = await response.json());
  } catch {
    sourceError = true;
  }
}

async function render() {
  const version = ++renderVersion;
  if (dialog.open) dialog.close();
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
