"""Git clean filter. Remove Office author metadata without touching working files."""
import io, re, sys, zipfile

raw = sys.stdin.buffer.read()
out = io.BytesIO()
with zipfile.ZipFile(io.BytesIO(raw)) as src, zipfile.ZipFile(out, 'w') as dst:
    for entry in src.infolist():
        data = src.read(entry)
        if entry.filename == 'docProps/core.xml':
            data = re.sub(rb'<(dc:creator|cp:lastModifiedBy)\b[^>]*>[^<]*</\1>', b'', data)
        dst.writestr(entry, data)
sys.stdout.buffer.write(out.getvalue())
