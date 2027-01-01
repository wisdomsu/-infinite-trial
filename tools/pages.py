"""Split the offline chapter into a small page and cacheable mobile assets."""
import base64
import hashlib
import io
import re
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1]
site = root / '_site' / '-infinite-trial'
site.mkdir(parents=True, exist_ok=True)
assets = set()


def extract(match):
    raw = base64.b64decode(match[1], validate=True)
    with Image.open(io.BytesIO(raw)) as image:
        buf = io.BytesIO()
        image.save(buf, 'WEBP', quality=86 if image.format == 'JPEG' else 92, method=4)
        raw, ext = buf.getvalue(), 'webp'
    name = hashlib.sha256(raw).hexdigest()[:20] + '.' + ext
    (site / name).write_bytes(raw)
    assets.add('./' + name)
    return './' + name


html = (root / 'art/checks/chapter.html').read_text(encoding='utf8')
html, count = re.subn(r"""(?:data:image/png;base64,|(?<=['"]))([A-Za-z0-9+/=]{10000,})(?=['"])""", extract, html)
assert count >= 29 and len(html.encode()) < 1500000
assert '跳过序章' not in html and '跳过教学' not in html and '跳过战斗动画' not in html
links = ''.join(f'<link rel="preload" as="image" href="{url}">' for url in sorted(assets))
html = html.replace('<title>', links + '<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Cpath fill=%22%23fad28b%22 d=%22M16 0 32 16 16 32 0 16Z%22/%3E%3C/svg%3E"><title>' )
assert 'const chapterReady=loadChapter()' in html and 'exitTrial' not in html
(site / 'index.html').write_text(html, encoding='utf8')
