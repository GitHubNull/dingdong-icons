#!/usr/bin/env python3
"""图标多尺寸验收拼图：上排大图标 + 浅/深底 × 多尺寸网格，点缀按应用样式渲染为琥珀色。

用法: python3 showcase.py <out.png> <base1> [base2 ...]
  baseN: traced SVG 路径前缀（不含 -line/-solid 后缀），如 /tmp/icon-ref/traced/ho2-2
  每枚图标渲染 line+solid 两版；尺寸 96/48/24/16；深底 #1a1d24 下 currentColor→#e8eaf0。
"""
import subprocess
import sys
import tempfile

from PIL import Image

SIZES = [96, 48, 24, 16]
ACCENT_CSS = ('<style>.dd-accent{fill:#f59e0b;stroke:none}'
              '.dd-accent-fill{fill:#f59e0b;stroke:none}</style>')


def render(svg_path, out_path, size, dark):
    with open(svg_path) as f:
        s = f.read()
    s = s.replace('</svg>', ACCENT_CSS + '</svg>')
    if dark:
        s = s.replace('currentColor', '#e8eaf0')
    with tempfile.NamedTemporaryFile('w', suffix='.svg', delete=False) as f:
        f.write(s)
        tmp = f.name
    subprocess.run(['rsvg-convert', '-w', str(size), tmp, '-o', out_path], check=True)


def resolve(base, variant):
    """支持两种命名：<base>-line/-solid.svg（traced）或 <base>.svg + solid/<base>.svg（assets）。"""
    import os
    p = f'{base}-{variant}.svg'
    if os.path.exists(p):
        return p
    p = f'{base}.svg' if variant == 'line' else os.path.join(os.path.dirname(base), 'solid', os.path.basename(base) + '.svg')
    if os.path.exists(p):
        return p
    sys.exit(f'missing svg for {base} {variant}')


def main():
    out_path = sys.argv[1]
    bases = sys.argv[2:]
    tmp = tempfile.NamedTemporaryFile(suffix='.png', delete=False).name

    cell = 195
    top = Image.new('RGB', (len(bases) * 2 * cell, cell), 'white')
    for i, base in enumerate(bases):
        for j, v in enumerate(['line', 'solid']):
            render(resolve(base, v), tmp, 185, dark=False)
            c = Image.open(tmp)
            top.paste(c, ((i * 2 + j) * cell + 5, 5), c)

    cw, ch = 104, 128
    grid = Image.new('RGB', (cw * 4 * 2 * len(bases), ch * 2), 'white')
    for r, dark in enumerate([False, True]):
        for i, base in enumerate(bases):
            for j, v in enumerate(['line', 'solid']):
                for k, size in enumerate(SIZES):
                    col = (i * 2 + j) * 4 + k
                    if dark:
                        grid.paste(Image.new('RGB', (cw, ch), '#1a1d24'), (col * cw, r * ch))
                    render(resolve(base, v), tmp, size, dark=dark)
                    c = Image.open(tmp)
                    grid.paste(c, (col * cw + (cw - c.width) // 2, r * ch + (ch - c.height) // 2), c)

    w = max(top.width, grid.width)
    sheet = Image.new('RGB', (w, cell + grid.height + 10), 'white')
    sheet.paste(top, (0, 0))
    sheet.paste(grid, (0, cell + 5))
    sheet.save(out_path)
    print(f'{out_path}: {len(bases)} icons × line/solid × {SIZES}px, light+dark')


if __name__ == '__main__':
    main()
