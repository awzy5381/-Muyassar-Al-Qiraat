"""Build a private preview from original PDFs with PyMuPDF and Pillow."""
import hashlib
import json
import re
import sys
from pathlib import Path

import fitz
from PIL import Image

source_dir, output_dir = map(Path, sys.argv[1:])
output_dir.mkdir(parents=True, exist_ok=True)
files = []
raw = {}
seen = {}
for path in sorted(source_dir.glob('*.pdf')):
    source_id = hashlib.sha256(path.name.encode()).hexdigest()[:16]
    image_dir = output_dir / 'pages' / source_id
    image_dir.mkdir(parents=True, exist_ok=True)
    pages = []
    with fitz.open(path) as document:
        for index, page in enumerate(document, 1):
            image_path = image_dir / f'{index}.webp'
            pix = page.get_pixmap(matrix=fitz.Matrix(2, 2), alpha=False)
            fingerprint = hashlib.sha256(pix.samples).hexdigest()
            image = Image.frombytes('RGB', (pix.width, pix.height), pix.samples)
            image.save(image_path, lossless=True, method=0)
            key = f'{source_id}/{index}'
            raw[key] = page.get_text()
            heading = page.get_text(clip=fitz.Rect(0, 14, 720, 54))
            name = re.search(r'فرش\s+سور(?:ة|تي)\s+(.*?)\s*(?:من\s+)?الشاطبية', ' '.join(heading.split()))
            matches = []
            for block in page.get_text('dict')['blocks']:
                for line in block.get('lines', []):
                    x0, y0, x1, y1 = line['bbox']
                    label = ''.join(span['text'] for span in line['spans']).strip()
                    if index > 1 and 15 <= y0 < 40 and 185 <= x0 < x1 <= 525 and label:
                        matches.append({'label': label, 'rect': [x0/720, y0/540, x1/720, y1/540]})
            pages.append({
                'number': index,
                'image': image_path.relative_to(output_dir).as_posix(),
                'route': f'#page/{key}',
                'searchText': ' '.join(raw[key].split()),
                'surahLabel': name[1].strip() if name else None,
                'headingRegions': matches,
                'reviewStatus': 'needs-review',
                'duplicateOf': seen.get(fingerprint),
            })
            seen.setdefault(fingerprint, key)
    files.append({'id': source_id, 'filename': path.name, 'section': 'farsh', 'pages': pages})

if not files:
    raise SystemExit('No PDFs found')
(output_dir / 'manifest.json').write_text(json.dumps({'sources': files}, ensure_ascii=False), encoding='utf-8')
(output_dir.parent / 'raw.json').write_text(json.dumps(raw, ensure_ascii=False, indent=2), encoding='utf-8')
print(f'{len(files)} PDFs, {len(raw)} rendered pages, {len(raw)-len(seen)} identical rendered pages')
