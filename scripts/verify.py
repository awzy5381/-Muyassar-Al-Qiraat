"""Verify page coverage, local routes and images for a private build."""
import json
import sys
from pathlib import Path

from PIL import Image

root = Path(sys.argv[1])
manifest = json.loads((root / 'manifest.json').read_text())
raw = json.loads((root.parent / 'raw.json').read_text())
ids, keys, images = set(), set(), set()
for source in manifest['sources']:
    assert source['id'] not in ids
    ids.add(source['id'])
    for number, page in enumerate(source['pages'], 1):
        key = f"{source['id']}/{number}"
        image = f'pages/{key}.webp'
        assert page['number'] == number and page['route'] == f'#page/{key}'
        assert page['image'] == image
        assert page['searchText'] == ' '.join(raw[key].split())
        assert page['reviewStatus'] in ('needs-review', 'verified')
        for region in page['headingRegions']:
            x0, y0, x1, y1 = region['rect']
            assert 0 <= x0 < x1 <= 1 and 0 <= y0 < y1 <= 1
        with Image.open(root / image) as file:
            assert file.format == 'WEBP' and file.size == (1440, 1080)
            file.load()
        keys.add(key)
        images.add(image)
assert keys == raw.keys()
assert images == {path.relative_to(root).as_posix() for path in root.rglob('*.webp')}
print(f'Validated {len(ids)} sources and {len(keys)} linked page images')
