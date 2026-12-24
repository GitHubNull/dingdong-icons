#!/usr/bin/env python3
"""按角色分批生成 源图+线+实 对比 fragment。用法: build-frag.py <out.html> <wave-prefix> <name1,name2,...>
name 为 jobs 名（如 rat-serious）；源图 /tmp/icon-ref/<wave>-<name>-<cand>.png，SVG /tmp/icon-ref/traced/<wave>-<name>-<cand>-{line,solid}.svg"""
import base64
import io
import subprocess
import sys
import tempfile
from PIL import Image

ACCENT_CSS = ('<style>.dd-accent{fill:#f59e0b;stroke:none}'
              '.dd-accent-fill{fill:#f59e0b;stroke:none}</style>')
TEMPS = ['serious', 'cute', 'elegant']
RENDER_CELL = 170
SRC_CELL = 110


def render_svg(p, size):
    s = open(p).read().replace('</svg>', ACCENT_CSS + '</svg>')
    t = tempfile.NamedTemporaryFile('w', suffix='.svg', delete=False)
    t.write(s)
    t.close()
    o = tempfile.NamedTemporaryFile(suffix='.png', delete=False).name
    subprocess.run(['rsvg-convert', '-w', str(size), t.name, '-o', o], check=True)
    im = Image.open(o).convert('RGBA')
    return Image.alpha_composite(Image.new('RGBA', im.size, 'white'), im)


def b64(im):
    buf = io.BytesIO()
    im.convert('RGB').save(buf, 'PNG', optimize=True)
    return base64.b64encode(buf.getvalue()).decode()


out, wave, names = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
rows = []
for name in names:
    for temp in TEMPS:
        for cand in ['1', '2']:
            key = f'{name}-{temp}-{cand}'
            try:
                src = Image.open(f'/tmp/icon-ref/{wave}-{key}.png').convert('RGB')
                w0, h0 = src.size
                scale = SRC_CELL / max(w0, h0)
                src = src.resize((int(w0 * scale), int(h0 * scale)), Image.LANCZOS)
                line = render_svg(f'/tmp/icon-ref/traced/{wave}-{key}-line.svg', RENDER_CELL)
                solid = render_svg(f'/tmp/icon-ref/traced/{wave}-{key}-solid.svg', RENDER_CELL)
            except FileNotFoundError:
                continue
            rows.append((key, src, line, solid))

col_w = RENDER_CELL + 12
row_h = RENDER_CELL + 26
canvas = Image.new('RGB', (SRC_CELL + 8 + col_w * 2, row_h * len(rows) + 24), 'white')
from PIL import ImageDraw
dr = ImageDraw.Draw(canvas)
dr.text((6, 4), '源图 | 线性 | 实心（琥珀已上色）', fill='black')
y = 24
for key, src, line, solid in rows:
    canvas.paste(src, (4, y + (RENDER_CELL - src.height) // 2))
    canvas.paste(line, (SRC_CELL + 8, y), line)
    canvas.paste(solid, (SRC_CELL + 8 + col_w, y), solid)
    dr.text((4, y + RENDER_CELL + 6), key, fill='black')
    y += row_h
canvas.save(out.replace('.html', '.png'))
html = (f'<div style="font-family:sans-serif"><h3>{out}</h3>'
        f'<img src="data:image/png;base64,{b64(canvas)}"/></div>')
open(out, 'w').write(html)
print(f'{out}: {len(rows)} rows')
