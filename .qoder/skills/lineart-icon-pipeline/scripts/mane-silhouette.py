#!/usr/bin/env python3
"""密集发丝/鬃毛类路径 → 外轮廓提取（栅格并集 + 形态学闭合 + 闭环平滑 + RDP 简化）。

教训：闭合轮廓直接 RDP 会因首尾重合（弦长为 0）塌缩成 2 个点，必须先在最远点切开成开放链。
用法: python3 mane-silhouette.py <skel.json> <keep_idx.csv> <out.json> [closing_radius_px] [eps]
  keep_idx.csv: 参与并集的路径索引，逗号分隔（通常是剔除五官/主体后的鬃毛丝集合）
输出 out.json: [[x,y],...] 24 网格坐标闭环，供 compose 脚本作为 closed 图元使用。
"""
import json
import os
import sys

try:
    import numpy as np
    from PIL import Image, ImageDraw
    from skimage import measure
    from skimage.morphology import closing, disk
except ModuleNotFoundError:
    # skimage/numpy 只装在仓库 uv venv：用仓库 venv 重新执行
    VENV_PY = os.path.join(os.path.dirname(__file__), '..', '..', '..', '..', '.venv', 'bin', 'python')
    os.execv(os.path.abspath(VENV_PY), [os.path.abspath(VENV_PY), os.path.abspath(__file__), *sys.argv[1:]])


def smooth_loop(a: np.ndarray, win: int, passes: int) -> np.ndarray:
    k = np.ones(win) / win
    for _ in range(passes):
        pad = np.vstack([a[-win:], a, a[:win]])
        xs = np.convolve(pad[:, 0], k, mode='same')[win:-win]
        ys = np.convolve(pad[:, 1], k, mode='same')[win:-win]
        a = np.stack([xs, ys], axis=1)
    return a


def rdp_open(points, eps):
    """开放链 RDP。切勿对闭环直接使用（弦长恒 0 会塌缩）。"""
    if len(points) < 3:
        return points
    (x1, y1), (x2, y2) = points[0], points[-1]
    dx, dy = x2 - x1, y2 - y1
    den = (dx * dx + dy * dy) ** 0.5 or 1e-9
    dists = [abs(dy * px - dx * py + dx * y1 - dy * x1) / den for px, py in points]
    i = int(np.argmax(dists))
    if dists[i] > eps:
        return rdp_open(points[:i + 1], eps)[:-1] + rdp_open(points[i:], eps)
    return [points[0], points[-1]]


def main():
    skel_path, keep_csv, out_path = sys.argv[1], sys.argv[2], sys.argv[3]
    close_r = int(sys.argv[4]) if len(sys.argv) > 4 else 28
    eps = float(sys.argv[5]) if len(sys.argv) > 5 else 0.15

    with open(skel_path) as f:
        paths = json.load(f)['paths']
    keep = [int(i) for i in keep_csv.split(',') if i.strip()]

    S = 40  # px / grid-unit
    im = Image.new('L', (24 * S, 24 * S), 0)
    dr = ImageDraw.Draw(im)
    for i in keep:
        dr.line([(x * S, y * S) for x, y in paths[i]], fill=255, width=3)
    a = closing(np.array(im) > 0, disk(close_r))
    contours = [c for c in measure.find_contours(a.astype(float), 0.5) if len(c) > 400]
    if not contours:
        sys.exit('no contour found; try smaller closing radius')
    c = max(contours, key=len)
    arr = np.array([(x / S, y / S) for y, x in c][:-1])  # 去闭合重复点

    arr = smooth_loop(arr, 61, 2)
    pts = [tuple(p) for p in arr]
    p0 = pts[0]
    fi = max(range(len(pts)), key=lambda i: (pts[i][0] - p0[0]) ** 2 + (pts[i][1] - p0[1]) ** 2)
    chain = pts[fi:] + pts[:fi]  # 最远点切开 → 开放链

    simp = rdp_open(chain, eps)
    with open(out_path, 'w') as f:
        json.dump([[round(x, 2), round(y, 2)] for x, y in simp], f)
    print(f'{out_path}: {len(simp)} pts from {len(keep)} paths')


if __name__ == '__main__':
    main()
