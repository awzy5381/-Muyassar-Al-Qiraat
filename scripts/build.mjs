import { cp, mkdir, rm, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const input = join(root, 'site', 'content');
const output = join(root, 'dist');
const read = async name => JSON.parse(await readFile(join(input, name), 'utf8'));
const manifest = await read('manifest.json');
const base = await read('verses.json');
const baseReadings = await read('readings.json');
// The complete text index must be supplied privately before building.
// Never publish the local-review folder or the original source assets.
const extra = await read('local-review/index.json').catch(error => {
  throw new Error('Complete private text index is required at site/content/local-review/index.json', { cause: error });
});
if (!Array.isArray(base) || !Array.isArray(extra.verses) || base.length < 184 ||
    extra.verses.filter(v => !v.pageReview).length < 1710) {
  throw new Error('Incomplete text index; refusing to create a partial release');
}
const pages = new Map(manifest.sources.map(s => [s.id, new Set(s.pages.map(p => String(p.number)))]));
const readings = { ...baseReadings };
for (const [key, rows] of Object.entries(extra.readings)) {
  if (Object.hasOwn(readings, key)) throw new Error('Duplicate reading key: ' + key);
  readings[key] = rows;
}
const ids = new Set();
const verses = [...base, ...extra.verses].map(v => {
  if (ids.has(v.id) || !pages.get(v.source)?.has(String(v.page))) throw new Error('Invalid source or duplicate record: ' + v.id);
  ids.add(v.id);
  const rows = readings[v.reading];
  if (!Array.isArray(rows) || (!v.pageReview && !rows.length) ||
      rows.some(row => !Array.isArray(row) || row.length !== 4 || row.some(value => typeof value !== 'string'))) {
    throw new Error('Incomplete reading rows: ' + v.id);
  }
  const relatedImages = [...new Set([...(v.relatedImages || []), ...(v.localPages || [])].map(p => String(p.page)))]
    .filter(p => p !== String(v.page) && pages.get(v.source).has(p)).map(page => ({ page }));
  const { localExcerpt, localPages, rect, imageOnly, relatedImages: oldRelated, ...text } = v;
  return { ...text, relatedImages };
});
await rm(output, { recursive: true, force: true });
await mkdir(join(output, 'content'), { recursive: true });
for (const filename of ['index.html', 'usul-al-shatibiyya.html', 'usul-al-durra.html', 'style.css', 'app.js', 'icon.svg']) {
  await cp(join(root, 'site', filename), join(output, filename));
}
for (const [name, data] of Object.entries({ manifest, verses, readings })) {
  await writeFile(join(output, 'content', name + '.json'), JSON.stringify(data) + '\n');
}
console.log('Text-only build: ' + verses.filter(v => !v.pageReview).length + ' verse records; ' +
  verses.filter(v => v.pageReview).length + ' pending page cards; no source images or PDFs.');
