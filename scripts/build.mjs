import { cp, mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const output = join(root, 'dist');
await mkdir(join(output, 'content'), { recursive: true });
for (const filename of ['index.html', 'style.css', 'app.js']) {
  await cp(join(root, 'site', filename), join(output, filename));
}
await writeFile(join(output, 'content', 'manifest.json'), '{"sources":[]}\n');
