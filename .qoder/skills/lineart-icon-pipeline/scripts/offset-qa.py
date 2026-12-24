#!/usr/bin/env python3
"""中心偏移 QA：光栅化后按墨点 bbox 中心与 24 网格中心 (12,12) 的偏差。

用法: python3 offset-qa.py <svg1> [svg2 ...]
门槛: |dx|,|dy| ≤ 0.5（AGENTS.md 评审页 Δ 口径）。
"""
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image


def main():
    for svg in sys.argv[1:]:
        tmp = tempfile.NamedTemporaryFile(suffix='.png', delete=False).name
        subprocess.run(['rsvg-convert', '-w', '512', svg, '-o', tmp], check=True)
        a = np.array(Image.open(tmp).convert('L'))
        ink = a < 128
        ys, xs = np.nonzero(ink)
        cx = (xs.min() + xs.max()) / 2 / 512 * 24
        cy = (ys.min() + ys.max()) / 2 / 512 * 24
        dx, dy = cx - 12, cy - 12
        flag = 'OK ' if abs(dx) <= 0.5 and abs(dy) <= 0.5 else 'FAIL'
        print(f'{flag} {svg.split("/")[-1]}: dx={dx:+.2f} dy={dy:+.2f}')


if __name__ == '__main__':
    main()
