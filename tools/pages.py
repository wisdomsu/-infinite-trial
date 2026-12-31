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


def extract(match):
    raw = base64.b64decode(match[1], validate=True)
    with Image.open(io.BytesIO(raw)) as image:
        if image.format == 'JPEG':
            ext = 'jpg'
        else:
            buf = io.BytesIO()
            image.save(buf, 'WEBP', quality=92, method=4)
            raw, ext = buf.getvalue(), 'webp'
    name = hashlib.sha256(raw).hexdigest()[:20] + '.' + ext
    (site / name).write_bytes(raw)
    return './' + name


html = (root / 'art/checks/chapter.html').read_text(encoding='utf8')
html, count = re.subn(r"""(?:data:image/png;base64,|(?<=['"]))([A-Za-z0-9+/=]{10000,})(?=['"])""", extract, html)
assert count >= 29 and len(html.encode()) < 1500000
assert '跳过序章' not in html and '跳过教学' not in html and '跳过战斗动画' not in html
first = re.search(r"const introPages=\['([^']+)'", html)[1]
html = html.replace('<title>', f'<link rel="preload" as="image" href="{first}"><title>')
html = html.replace('configureChapter();artReady.then(()=>spaceIntro())', 'spaceIntro();configureChapter()')
html = html.replace('img.src=bundled[url]', "img.fetchPriority='low';img.src=bundled[url]")
html = html.replace("image.src=url", "image.fetchPriority='low';image.src=url")
(site / 'index.html').write_text(html, encoding='utf8')
