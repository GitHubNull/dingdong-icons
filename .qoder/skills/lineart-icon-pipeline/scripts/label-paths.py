#!/usr/bin/env python3
"""骨架路径索引标注图：把 skeleton-trace 输出的 JSON 渲染成彩色编号叠加图。

用法: python3 label-paths.py <skel.json> <out.png> [width]
输出: 每条路径不同颜色 + 起点处索引号，用于人工识别哪条路径是什么部位。
"""
import json
import subprocess
import sys
import tempfile

COLORS = ['#e6194b', '#3cb44b', '#4363d8', '#f58231', '#911eb4', '#42d4f4', '#f032e6',
          '#bfef45', '#469990', '#9a6324', '#800000', '#000075', '#808000', '#e6beff',
          '#000000', '#aaffc3', '#ffd8b1', '#7f7f7f', '#fffac8', '#33ffdd', '#ff99ff', '#00ffff']


def main():
    skel_path, out_path = sys.argv[1], sys.argv[2]
    width = int(sys.argv[3]) if len(sys.argv) > 3 else 900
    with open(skel_path) as f:
        paths = json.load(f)['paths']
    parts = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" '
             'stroke-width="0.7" stroke-linecap="round">']
    for i, p in enumerate(paths):
        d = 'L'.join(f'{x:.2f} {y:.2f}' for x, y in p)
        parts.append(f'<path d="M{d}" stroke="{COLORS[i % len(COLORS)]}"/>')
    parts.append('</svg>')
    with tempfile.NamedTemporaryFile('w', suffix='.svg', delete=False) as f:
        f.write('\n'.join(parts))
        tmp_svg = f.name
    tmp_png = tempfile.NamedTemporaryFile(suffix='.png', delete=False).name
    subprocess.run(['rsvg-convert', '-w', str(width), tmp_svg, '-o', tmp_png], check=True)

    from PIL import Image, ImageDraw
    im = Image.open(tmp_png).convert('RGB')
    dr = ImageDraw.Draw(im)
    s = width / 24
    for i, p in enumerate(paths):
        dr.text((p[0][0] * s + 2, p[0][1] * s - 7), str(i), fill='black')
    im.save(out_path)
    print(f'{out_path}: {len(paths)} paths labeled')


if __name__ == '__main__':
    main()
