import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const output = join(root, 'dist');
const outputContent = join(output, 'content');
await rm(outputContent, { recursive: true, force: true });
await mkdir(outputContent, { recursive: true });
for (const filename of ['index.html', 'style.css', 'app.js', 'manifest.webmanifest', 'icon.svg', 'sw.js', 'pwa.js']) {
  await cp(join(root, 'site', filename), join(output, filename));
}
if (process.argv.includes('--with-review')) {
    await cp(join(root, 'site', 'content'), outputContent, { recursive: true });
} else {
    await writeFile(join(outputContent, 'manifest.json'), '{"sources":[]}\n');
}
