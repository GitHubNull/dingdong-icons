#!/usr/bin/env python3
"""全自动白描→dd 图标转换器（零手工几何）：

  1. 距离变换检测实心眼点（>1.45×中值笔画半宽的局部极大值）→ 点缀坐标直接从源图读出
  2. 扣除眼点后骨架化 → 中心线折线（RDP）→ 24 网格归一化
  3. 自动剔噪（碎点/孤立微环）；自动密纹剪影（并行短间距簇 → 外轮廓闭合图元）
  4. 点缀端帽感知间隙校验 → ring/fill 自动决策
  5. 输出 auto.json 供 auto-compose.mjs 生成线/实成对 SVG

用法: auto-pipeline.py <image.png> <out.json> [--style serious|cute|elegant]
                                     [--th 128] [--eps 1.2] [--eyes all|largest]
"""
import json
import os
import re
import subprocess
import sys
import tempfile

try:
    import numpy as np
    from PIL import Image
    from scipy import ndimage
    from skimage import measure
    from skimage.morphology import closing, disk, skeletonize
except ModuleNotFoundError:
    VENV_PY = os.path.join(os.path.dirname(__file__), '..', '..', '..', '..', '.venv', 'bin', 'python')
    os.execv(os.path.abspath(VENV_PY), [os.path.abspath(VENV_PY), os.path.abspath(__file__), *sys.argv[1:]])

N8 = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]


def walk_paths(skel):
    H, W = skel.shape

    def neighbors(p):
        y, x = p
        return [(y + dy, x + dx) for dy, dx in N8
                if 0 <= y + dy < H and 0 <= x + dx < W and skel[y + dy, x + dx]]

    deg = {p: len(neighbors(p)) for p in zip(*np.where(skel))}
    nodes = {p for p, d in deg.items() if d != 2}
    visited, paths = set(), []

    def edge_key(a, b):
        return (a, b) if a < b else (b, a)

    def walk(start, nxt):
        line = [start, nxt]
        visited.add(edge_key(start, nxt))
        prev, cur = start, nxt
        while cur not in nodes or cur == start:
            nxts = [p for p in neighbors(cur) if p != prev and edge_key(cur, p) not in visited]
            if not nxts:
                break
            nxt2 = nxts[0]
            visited.add(edge_key(cur, nxt2))
            line.append(nxt2)
            prev, cur = cur, nxt2
        return line

    for node in sorted(nodes):
        for nb in neighbors(node):
            if edge_key(node, nb) not in visited:
                paths.append(walk(node, nb))
    for p in sorted(deg):
        if deg[p] == 2 and all(edge_key(p, q) not in visited for q in neighbors(p)):
            paths.append(walk(p, neighbors(p)[0]))
    return paths


def rdp(line, eps):
    if len(line) < 3:
        return line
    (y0, x0), (y1, x1) = line[0], line[-1]
    dx, dy = x1 - x0, y1 - y0
    denom = (dx * dx + dy * dy) ** 0.5 or 1e-9
    dmax, idx = 0, 0
    for i in range(1, len(line) - 1):
        y, x = line[i]
        d = abs(dy * x - dx * y + x1 * y0 - y1 * x0) / denom
        if d > dmax:
            dmax, idx = d, i
    if dmax > eps:
        return rdp(line[:idx + 1], eps)[:-1] + rdp(line[idx:], eps)
    return [line[0], line[-1]]


def rdp_open(points, eps):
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


def smooth_loop(a, win, passes):
    k = np.ones(win) / win
    for _ in range(passes):
        pad = np.vstack([a[-win:], a, a[:win]])
        xs = np.convolve(pad[:, 0], k, mode='same')[win:-win]
        ys = np.convolve(pad[:, 1], k, mode='same')[win:-win]
        a = np.stack([xs, ys], axis=1)
    return a


def seg_point_dist(pts, px, py):
    """点到折线的最小距离。"""
    best = 1e9
    for i in range(len(pts) - 1):
        x1, y1 = pts[i]
        x2, y2 = pts[i + 1]
        dx, dy = x2 - x1, y2 - y1
        t = 0 if dx == dy == 0 else max(0, min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)))
        best = min(best, ((px - x1 - t * dx) ** 2 + (py - y1 - t * dy) ** 2) ** 0.5)
    return best


def parse_d(d):
    """SVG path d → 绝对坐标折线列表（M/L/H/V/C/Q/S/T/Z 及小写相对版；曲线取端点近似）。"""
    toks = re.findall(r'[A-Za-z]|-?\d*\.?\d+', d)
    out, pts = [], []
    i, cmd = 0, None
    x = y = sx = sy = 0.0

    def iscmd(t):
        return t.isalpha()

    nparams = {'C': 6, 'c': 6, 'S': 4, 's': 4, 'Q': 4, 'q': 4, 'T': 2, 't': 2, 'A': 7, 'a': 7}
    while i < len(toks):
        if iscmd(toks[i]):
            cmd = toks[i]
            i += 1
        if cmd in ('Z', 'z'):
            pts.append((sx, sy))
            out.append(pts)
            pts = []
            cmd = None
            continue
        if cmd is None:
            break
        c = cmd
        if c in ('M', 'm'):
            first = True
            while i + 1 < len(toks) and not iscmd(toks[i]):
                nx, ny = float(toks[i]), float(toks[i + 1])
                i += 2
                x, y = (x + nx, y + ny) if c == 'm' else (nx, ny)
                if first:
                    if pts:
                        out.append(pts)
                    pts = [(x, y)]
                    sx, sy = x, y
                    first = False
                    cmd = 'l' if c == 'm' else 'L'
                    c = cmd
                else:
                    pts.append((x, y))
        elif c in ('L', 'l'):
            while i + 1 < len(toks) and not iscmd(toks[i]):
                nx, ny = float(toks[i]), float(toks[i + 1])
                i += 2
                x, y = (x + nx, y + ny) if c == 'l' else (nx, ny)
                pts.append((x, y))
        elif c in ('H', 'h'):
            while i < len(toks) and not iscmd(toks[i]):
                nx = float(toks[i])
                i += 1
                x = x + nx if c == 'h' else nx
                pts.append((x, y))
        elif c in ('V', 'v'):
            while i < len(toks) and not iscmd(toks[i]):
                ny = float(toks[i])
                i += 1
                y = y + ny if c == 'v' else ny
                pts.append((x, y))
        elif c in nparams:
            n = nparams[c]
            while i < len(toks) and not iscmd(toks[i]):
                vals = []
                for k in range(n):
                    if i + k < len(toks) and not iscmd(toks[i + k]):
                        vals.append(float(toks[i + k]))
                i += n
                if len(vals) == n:
                    if c.upper() in ('C', 'S', 'Q', 'T'):
                        ex, ey = vals[-2], vals[-1]
                        x, y = (x + ex, y + ey) if c.islower() else (ex, ey)
                    pts.append((x, y))
                else:
                    break
    if pts:
        out.append(pts)
    return [p for p in out if len(p) >= 2]


def trace_vecline(img_path, th, vsimplify, vecline_bin):
    """Vecline centerline 引擎：成熟开源矢量化（Zhang-Suen 细化+图遍历+DP 简化）。
    返回全图像素坐标折线。"""
    tmp = tempfile.NamedTemporaryFile(suffix='.svg', delete=False)
    tmp.close()
    try:
        r = subprocess.run(
            [vecline_bin, 'centerline', img_path, '-o', tmp.name,
             '--threshold', str(th), '--simplify', str(vsimplify), '--min-length', '3'],
            capture_output=True, text=True, timeout=300)
        if r.returncode != 0:
            sys.exit(f'vecline failed: {r.stderr[-500:]}')
        svg = open(tmp.name).read()
    finally:
        os.unlink(tmp.name)
    paths = []
    for d in re.findall(r'\bd="([^"]+)"', svg):
        # parse_d 返回 (x,y)；统一成 skimage 分支的 (y,x) 像素坐标序，防整体转置
        paths.extend([[(y, x) for (x, y) in p] for p in parse_d(d)])
    if not paths:
        sys.exit('vecline produced no paths')
    return paths


def main():
    img_path, out_path = sys.argv[1], sys.argv[2]
    style = 'serious'
    th, eps, eyes_mode = 128, 1.2, None
    engine, vsimplify = 'vecline', 1.0
    vecline_bin = os.path.expanduser('~/dev_env/vecline/node_modules/.bin/vecline')
    args = sys.argv[3:]
    for i, a in enumerate(args):
        if a == '--style':
            style = args[i + 1]
        elif a == '--th':
            th = int(args[i + 1])
        elif a == '--eps':
            eps = float(args[i + 1])
        elif a == '--eyes':
            eyes_mode = args[i + 1]
        elif a == '--engine':
            engine = args[i + 1]
        elif a == '--simplify':
            vsimplify = float(args[i + 1])
        elif a == '--vecline-bin':
            vecline_bin = args[i + 1]
    if eyes_mode is None:
        eyes_mode = 'all' if style == 'cute' else 'largest'

    a = np.asarray(Image.open(img_path).convert('RGB')).astype(np.int32)
    if max(a.shape[:2]) > 1280:
        # 2K 源图对 24 网格输出无增益，降采样 4 倍像素换 ~4× 提速（vecline/scipy 均随像素数缩放）
        im0 = Image.fromarray(a.astype(np.uint8))
        im0.thumbnail((1280, 1280), Image.LANCZOS)
        a = np.asarray(im0).astype(np.int32)
        tmp_down = tempfile.NamedTemporaryFile(suffix='.png', delete=False).name
        Image.fromarray(a.astype(np.uint8)).save(tmp_down)
        img_path = tmp_down
    ink = (a[:, :, 0] + a[:, :, 1] + a[:, :, 2]) < 3 * th
    ys, xs = np.where(ink)
    y0, x0 = int(ys.min()), int(xs.min())
    ink = ink[y0:ys.max() + 1, x0:xs.max() + 1]
    ink = np.pad(ink, 2, constant_values=False)
    report = {'image': img_path, 'style': style, 'grid': [24, 24], 'engine': engine}

    # —— 0. 琥珀点缀颜色分割：提示词要求 AI 直接画橙黄圆点，坐标/半径直读 ——
    R, G, B = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    amber_full = (R > 170) & (G > 90) & (G < 220) & (B < 140) & (R > G) & (G > B) & ((R - B) > 90)
    amber_full = ndimage.binary_opening(amber_full, structure=np.ones((2, 2)))
    amber = amber_full[y0:ys.max() + 1, x0:xs.max() + 1]
    amber = np.pad(amber, 2, constant_values=False)
    amber_raw = []
    alab, an = ndimage.label(amber)
    for i in range(1, an + 1):
        bys, bxs = np.where(alab == i)
        if len(bys) < 16:
            continue
        hh = bys.max() - bys.min() + 1
        ww = bxs.max() - bxs.min() + 1
        if max(hh, ww) / min(hh, ww) > 2.0:
            continue  # 长条色块非圆点
        H0, W0 = amber.shape
        cy, cx = int(bys.mean()), int(bxs.mean())
        if cy < 3 or cx < 3 or cy > H0 - 4 or cx > W0 - 4:
            continue  # 贴裁边界的色块=伪影
        amber_raw.append({'px': [float(cx), float(cy)], 'r_px': round((len(bys) / np.pi) ** 0.5, 1)})

    # —— 1. 眼点检测：优先琥珀色直读；无琥珀时退回距离变换局部极大值 ——
    dist = ndimage.distance_transform_edt(ink)
    skel_probe = skeletonize(ink)
    w2 = float(np.median(dist[skel_probe]))
    report['stroke_half_width_px'] = round(w2, 2)
    accents_raw = amber_raw
    excluded = np.zeros_like(ink)
    if accents_raw:
        report['accent_source'] = 'color'
        # 琥珀点不入墨：挖掉并外扩 2px 清掉抗锯齿毛边
        excluded = ndimage.binary_dilation(amber, iterations=2)
        ink = ink & ~excluded
        if engine == 'vecline':
            # vecline 从原图追踪：琥珀点涂白再追，从源头不描眼环
            clean = a.astype(np.uint8).copy()
            clean[amber_full] = 255
            tmp_clean = tempfile.NamedTemporaryFile(suffix='.png', delete=False)
            Image.fromarray(clean).save(tmp_clean.name)
            img_path = tmp_clean.name
    else:
        report['accent_source'] = 'distance-transform'
        # 阈值 2.4×半宽：粗线交叉口的内切半径实测 ≤1.9×半宽；眼点提示词要求直径≥3×线宽（=3×半宽半径）
        athresh = 2.4 * w2
        blob = dist >= athresh
        lab, n = ndimage.label(blob)
        ink_lab, _ = ndimage.label(ink)
        for i in range(1, n + 1):
            bys, bxs = np.where(lab == i)
            if len(bys) < 20:
                continue
            hh = bys.max() - bys.min() + 1
            ww = bxs.max() - bxs.min() + 1
            if max(hh, ww) / min(hh, ww) > 2.0:
                continue  # 粗线段/交叉口，非眼点（真眼点近圆形）
            j = int(np.argmax(dist[bys, bxs]))
            cy, cx = int(bys[j]), int(bxs[j])
            rmax = float(dist[cy, cx])
            H0, W0 = ink.shape
            if cy < 3 or cx < 3 or cy > H0 - 4 or cx > W0 - 4:
                continue  # 贴裁边界的粗点=轮廓端部伪影，眼点不会贴边
            # 排他：眼点通常独立成组件，整组件挖掉；粘连线条时只挖粗点本身
            ic = ink_lab[cy, cx]
            comp = ink_lab == ic
            if comp.sum() < 8 * len(bys):
                excluded |= comp
            else:
                excluded |= comp & (dist >= 0.75 * rmax) & (ndimage.distance_transform_edt(~(lab == i)) <= rmax)
            accents_raw.append({'px': [float(cx), float(cy)], 'r_px': round(rmax, 1)})

    # 近重复极大值合并（一个眼的双峰值）
    merged = []
    for ac in sorted(accents_raw, key=lambda v: -v['r_px']):
        if all(((ac['px'][0] - m['px'][0]) ** 2 + (ac['px'][1] - m['px'][1]) ** 2) ** 0.5 > 1.5 * w2
               for m in merged):
            merged.append(ac)
    accents_raw = merged
    report['eye_candidates'] = [{'px': ac['px'], 'r_px': ac['r_px']} for ac in accents_raw]

    # —— 2. 追踪引擎 ——
    if engine == 'vecline':
        raw_paths = trace_vecline(img_path, th, vsimplify, vecline_bin)
    else:
        ink2 = ink & ~excluded
        skel = skeletonize(ink2)
        raw_paths = [rdp(p, eps) for p in walk_paths(skel)]
        raw_paths = [p for p in raw_paths if len(p) >= 2]
        raw_paths = [p for p in raw_paths
                     if sum(((p[k + 1][0] - p[k][0]) ** 2 + (p[k + 1][1] - p[k][1]) ** 2) ** 0.5
                            for k in range(len(p) - 1)) >= 4]
    if not raw_paths:
        sys.exit('no paths after trace')

    # 归一化（以最终几何 bbox 为准）
    allx = [x for p in raw_paths for (_, x) in p]
    ally = [y for p in raw_paths for (y, _) in p]
    minx, maxx, miny, maxy = min(allx), max(allx), min(ally), max(ally)
    scale = (24 - 2.4) / max(maxx - minx, maxy - miny)
    ox = (24 - (maxx - minx) * scale) / 2 - minx * scale
    oy = (24 - (maxy - miny) * scale) / 2 - miny * scale
    if engine == 'vecline':
        # vecline 坐标=全图像素；眼点检测坐标=裁切后像素，需补回裁切偏移
        paths = [[[round(x * scale + ox, 2), round(y * scale + oy, 2)] for (y, x) in p] for p in raw_paths]
        ax0, ay0 = x0 + 2, y0 + 2  # ink 有 2px pad
    else:
        paths = [[[round(x * scale + ox, 2), round(y * scale + oy, 2)] for (y, x) in p] for p in raw_paths]
        ax0, ay0 = 0, 0

    # 点缀坐标（网格）—— 环/实决策与剔眼环共用
    grid_accents = []
    for ac in accents_raw:
        gx = (ac['px'][0] + ax0) * scale + ox
        gy = (ac['px'][1] + ay0) * scale + oy
        gr = min(max(ac['r_px'] * scale, 0.28), 0.6)
        grid_accents.append({'x': round(gx, 2), 'y': round(gy, 2), 'r': round(gr, 2)})
    if eyes_mode == 'largest' and report.get('accent_source') != 'color' and len(grid_accents) > 1:
        # 仅距离变换兜底路径做最大过滤（防交叉口误检多眼）；颜色直读的琥珀点全是真眼，全保留
        grid_accents = [max(grid_accents, key=lambda v: v['r'])]

    # 眼环剔除：只剔"短"路径（眼睑弧/眼点小环，bbox 对角 <2.0 单位）；
    # 长轮廓段（如兔头面线）即使质心离眼近也保留——皮面必须连通（兔 elegant 教训）
    if grid_accents:
        noeye = []
        for p in paths:
            diag = max(max(x for x, _ in p) - min(x for x, _ in p),
                       max(y for _, y in p) - min(y for _, y in p))
            if diag >= 2.0:
                noeye.append(p)
                continue
            cx = sum(q[0] for q in p) / len(p)
            cy = sum(q[1] for q in p) / len(p)
            if any(((cx - ac['x']) ** 2 + (cy - ac['y']) ** 2) ** 0.5 < ac['r'] + 1.2
                   for ac in grid_accents):
                continue
            noeye.append(p)
        report['eye_rings_dropped'] = len(paths) - len(noeye)
        paths = noeye

    # —— 3a. 剔噪：短碎路径 + 孤立微环 ——
    kept, dropped = [], []

    def plen(p):
        return sum(((p[k + 1][0] - p[k][0]) ** 2 + (p[k + 1][1] - p[k][1]) ** 2) ** 0.5
                   for k in range(len(p) - 1))

    def is_closed(p):
        return ((p[0][0] - p[-1][0]) ** 2 + (p[0][1] - p[-1][1]) ** 2) ** 0.5 < 0.3

    def bbox_diag(p):
        return max(max(x for x, _ in p) - min(x for x, _ in p),
                   max(y for _, y in p) - min(y for _, y in p))

    for i, p in enumerate(paths):
        if plen(p) < 0.5:
            dropped.append({'i': i, 'why': 'short', 'len': round(plen(p), 2)})
            continue
        if is_closed(p) and bbox_diag(p) < 0.8:
            near = min((seg_point_dist(q, p[0][0], p[0][1]) for q in paths if q is not p), default=9)
            if near > 1.5:
                dropped.append({'i': i, 'why': 'isolated_speck', 'diag': round(bbox_diag(p), 2)})
                continue
        kept.append(p)
    report['dropped'] = dropped
    paths = kept

    # —— 3b. 密纹簇自动剪影 ——
    S = 40
    from PIL import ImageDraw
    # 触距 = 渲染笔画宽 1.5 单位：中心线 3px 带外扩 0.75 单位（30px）后相交即渲染时糊成一片
    bands = []
    for i, p in enumerate(paths):
        im = Image.new('L', (24 * S, 24 * S), 0)
        ImageDraw.Draw(im).line([(x * S, y * S) for x, y in p], fill=255, width=3)
        bands.append(ndimage.binary_dilation(np.array(im) > 0, structure=disk(30)))
    parent = list(range(len(paths)))

    def find(v):
        while parent[v] != v:
            parent[v] = parent[parent[v]]
            v = parent[v]
        return v

    for i in range(len(paths)):
        for j in range(i + 1, len(paths)):
            if find(i) != find(j) and np.any(bands[i] & bands[j]):
                parent[find(i)] = find(j)
    groups = {}
    for i in range(len(paths)):
        groups.setdefault(find(i), []).append(i)
    clusters = list(groups.values())

    silhouettes, kept_idx = [], set()
    for comp in clusters:
        if len(comp) < 3:
            kept_idx.update(comp)
            continue
        pts = [pt for i in comp for pt in paths[i]]
        area = (max(x for x, _ in pts) - min(x for x, _ in pts)) * \
               (max(y for _, y in pts) - min(y for _, y in pts))
        total_len = sum(plen(paths[i]) for i in comp)
        density = total_len / max(area, 0.01)
        # 中心线最小间距（对本簇其它路径采样，不能含自身）
        thin_all = {}
        for i in comp:
            im = Image.new('L', (24 * S, 24 * S), 0)
            ImageDraw.Draw(im).line([(x * S, y * S) for x, y in paths[i]], fill=255, width=1)
            thin_all[i] = np.array(im) > 0
        minsp = 9.0
        for i in comp:
            others = np.zeros((24 * S, 24 * S), dtype=bool)
            for j in comp:
                if j != i:
                    others |= thin_all[j]
            tdist = ndimage.distance_transform_edt(~others)
            for (x, y) in paths[i][::max(1, len(paths[i]) // 20)]:
                minsp = min(minsp, float(tdist[int(y * S), int(x * S)]) / S)
        info = {'members': comp, 'density': round(density, 2), 'min_spacing': round(minsp, 2)}
        if minsp < 1.35 and density > 1.8:
            im = Image.new('L', (24 * S, 24 * S), 0)
            dr = ImageDraw.Draw(im)
            for i in comp:
                dr.line([(x * S, y * S) for x, y in paths[i]], fill=255, width=3)
            closed_img = closing(np.array(im) > 0, disk(18))
            contours = [c for c in measure.find_contours(closed_img.astype(float), 0.5) if len(c) > 400]
            if contours:
                c = max(contours, key=len)
                arr = np.array([(x / S, y / S) for y, x in c][:-1])
                arr = smooth_loop(arr, 61, 2)
                pt_list = [tuple(p) for p in arr]
                p0 = pt_list[0]
                fi = max(range(len(pt_list)),
                         key=lambda k: (pt_list[k][0] - p0[0]) ** 2 + (pt_list[k][1] - p0[1]) ** 2)
                chain = pt_list[fi:] + pt_list[:fi]
                simp = rdp_open(chain, 0.15)
                silhouettes.append([[round(x, 2), round(y, 2)] for x, y in simp])
                info['action'] = 'silhouette'
            else:
                kept_idx.update(comp)
                info['action'] = 'kept_no_contour'
        else:
            kept_idx.update(comp)
            info['action'] = 'kept'
        (report.setdefault('clusters', [])).append(info)

    paths = [paths[i] for i in sorted(kept_idx)]

    # —— 4. 点缀间隙校验（坐标已在上游算好） ——
    for ac in grid_accents:
        dmin = min(seg_point_dist(p, ac['x'], ac['y']) for p in paths) if paths else 9
        # 端帽感知：开放路径端点半宽探出
        cap = 0.0
        for p in paths:
            for (ex, ey) in (p[0], p[-1]):
                cap = max(cap, 0.75 - ((ex - ac['x']) ** 2 + (ey - ac['y']) ** 2) ** 0.5)
        ac['clearance'] = round(dmin - 0.75 - max(cap, 0), 2)
        # 家族约定：cute 双眼=线实同 r 实心点（IoU=1）；单点缀才允许眼环（间隙足时）
        ac['ring'] = bool(style != 'cute' and ac['clearance'] >= ac['r'] + 0.75 + 0.3)
    report['accents'] = grid_accents

    with open(out_path, 'w') as f:
        json.dump({'paths': paths, 'closed': silhouettes, 'accents': grid_accents}, f)
    report['counts'] = {'paths': len(paths), 'silhouettes': len(silhouettes),
                        'accents': len(grid_accents)}
    with open(out_path.replace('.json', '-report.json'), 'w') as f:
        json.dump(report, f, ensure_ascii=False, indent=1)
    print(json.dumps(report, ensure_ascii=False))


if __name__ == '__main__':
    main()
