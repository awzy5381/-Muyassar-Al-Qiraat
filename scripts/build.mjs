import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const output = join(root, 'dist');
const outputContent = join(output, 'content');
await rm(outputContent, { recursive: true, force: true });
await mkdir(outputContent, { recursive: true });
for (const filename of ['index.html', 'usul-al-shatibiyya.html', 'usul-al-durra.html', 'style.css', 'app.js', 'manifest.webmanifest', 'icon.svg', 'sw.js', 'pwa.js', 'review-import.js']) {
  await cp(join(root, 'site', filename), join(output, filename));
}
if (process.argv.includes('--with-review')) {
    await cp(join(root, 'site', 'content'), outputContent, { recursive: true });
} else if (process.argv.includes('--vercel-preview') && process.env.VERCEL_ENV === 'preview') {
    // Only committed basic data; never include private local-review or original PDFs.
    for (const filename of ['manifest.json', 'verses.json', 'readings.json']) {
        await cp(join(root, 'site', 'content', filename), join(outputContent, filename), { recursive: true });
    }
} else {
    await writeFile(join(outputContent, 'manifest.json'), '{"sources":[]}\n');
}
