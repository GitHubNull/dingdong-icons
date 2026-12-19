/**
 * 零依赖 SVG 几何工具：
 *  - flattenPath：将 M/L/H/V/C/S/Q/T/A/Z 展平为折线子路径；
 *  - strokeOutline：将开放中心线按指定宽度展开为圆头、圆角连接的精确填充轮廓；
 *  - accentIoU：在 24×24 网格上采样线性点缀（描边/填充）与实心点缀（填充）的交并比。
 */

const fmt = (v) => {
  const s = Number(v.toFixed(3)).toString()
  return s === '-0' ? '0' : s
}

function simplifyDP(pts, eps) {
  if (pts.length <= 2) return pts
  const [ax, ay] = pts[0]
  const [bx, by] = pts.at(-1)
  const dx = bx - ax
  const dy = by - ay
  const len = Math.hypot(dx, dy)
  let maxDist = -1
  let idx = 0
  for (let k = 1; k < pts.length - 1; k++) {
    const [px, py] = pts[k]
    const dist = len < 1e-9
      ? Math.hypot(px - ax, py - ay)
      : Math.abs(dy * px - dx * py + bx * ay - by * ax) / len
    if (dist > maxDist) {
      maxDist = dist
      idx = k
    }
  }
  if (maxDist <= eps) return [pts[0], pts.at(-1)]
  const left = simplifyDP(pts.slice(0, idx + 1), eps)
  const right = simplifyDP(pts.slice(idx), eps)
  return [...left.slice(0, -1), ...right]
}

export function flattenPath(d, steps = 24) {
  const tokens = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) || []
  let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0
  let prevCubic = null, prevQuad = null
  const subpaths = []
  let pts = []

  const push = (nx, ny) => {
    pts.push([nx, ny])
    x = nx
    y = ny
  }
  const cubic = (x0, y0, x1, y1, x2, y2, x3, y3) => {
    for (let k = 1; k <= steps; k++) {
      const t = k / steps, mt = 1 - t
      push(
        mt * mt * mt * x0 + 3 * mt * mt * t * x1 + 3 * mt * t * t * x2 + t * t * t * x3,
        mt * mt * mt * y0 + 3 * mt * mt * t * y1 + 3 * mt * t * t * y2 + t * t * t * y3
      )
    }
  }
  const quad = (x0, y0, x1, y1, x2, y2) => {
    cubic(x0, y0, x0 + (2 / 3) * (x1 - x0), y0 + (2 / 3) * (y1 - y0), x2 + (2 / 3) * (x1 - x2), y2 + (2 / 3) * (y1 - y2), x2, y2)
  }
  const arc = (x0, y0, rx, ry, phiDeg, laf, sf, x1, y1) => {
    if (rx === 0 || ry === 0) {
      push(x1, y1)
      return
    }
    rx = Math.abs(rx)
    ry = Math.abs(ry)
    const phi = (phiDeg * Math.PI) / 180
    const cp = Math.cos(phi), sp = Math.sin(phi)
    const dx = (x0 - x1) / 2, dy = (y0 - y1) / 2
    const x1p = cp * dx + sp * dy, y1p = -sp * dx + cp * dy
    const lam = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry)
    if (lam > 1) {
      const s = Math.sqrt(lam)
      rx *= s
      ry *= s
    }
    const num = Math.max(0, rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p)
    const den = rx * rx * y1p * y1p + ry * ry * x1p * x1p || 1
    const coef = (laf === sf ? -1 : 1) * Math.sqrt(num / den)
    const cxp = (coef * rx * y1p) / ry, cyp = (-coef * ry * x1p) / rx
    const cx = cp * cxp - sp * cyp + (x0 + x1) / 2
    const cy = sp * cxp + cp * cyp + (y0 + y1) / 2
    const ang = (ux, uy, vx, vy) => {
      const dot = ux * vx + uy * vy
      const l = Math.hypot(ux, uy) * Math.hypot(vx, vy) || 1
      let a = Math.acos(Math.max(-1, Math.min(1, dot / l)))
      if (ux * vy - uy * vx < 0) a = -a
      return a
    }
    const th0 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry)
    let dth = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry)
    if (!sf && dth > 0) dth -= 2 * Math.PI
    if (sf && dth < 0) dth += 2 * Math.PI
    const n = Math.max(8, Math.ceil((Math.abs(dth) * Math.max(rx, ry)) / 0.08))
    for (let k = 1; k <= n; k++) {
      const th = th0 + (dth * k) / n
      push(cx + rx * Math.cos(th) * cp - ry * Math.sin(th) * sp, cy + rx * Math.cos(th) * sp + ry * Math.sin(th) * cp)
    }
  }

  while (i < tokens.length) {
    if (/[a-z]/i.test(tokens[i])) cmd = tokens[i++]
    const rel = cmd === cmd.toLowerCase()
    const c = cmd.toUpperCase()
    if (c === 'M') {
      if (pts.length) subpaths.push(pts)
      pts = []
      const nx = parseFloat(tokens[i++]), ny = parseFloat(tokens[i++])
      push(rel ? x + nx : nx, rel ? y + ny : ny)
      sx = x
      sy = y
      cmd = rel ? 'l' : 'L'
      prevCubic = prevQuad = null
    } else if (c === 'L') {
      const nx = parseFloat(tokens[i++]), ny = parseFloat(tokens[i++])
      push(rel ? x + nx : nx, rel ? y + ny : ny)
      prevCubic = prevQuad = null
    } else if (c === 'H') {
      const nx = parseFloat(tokens[i++])
      push(rel ? x + nx : nx, y)
      prevCubic = prevQuad = null
    } else if (c === 'V') {
      const ny = parseFloat(tokens[i++])
      push(x, rel ? y + ny : ny)
      prevCubic = prevQuad = null
    } else if (c === 'C') {
      const x1 = rel ? x + parseFloat(tokens[i++]) : parseFloat(tokens[i++])
      const y1 = rel ? y + parseFloat(tokens[i++]) : parseFloat(tokens[i++])
      const x2 = rel ? x + parseFloat(tokens[i++]) : parseFloat(tokens[i++])
      const y2 = rel ? y + parseFloat(tokens[i++]) : parseFloat(tokens[i++])
      const nx = rel ? x + parseFloat(tokens[i++]) : parseFloat(tokens[i++])
      const ny = rel ? y + parseFloat(tokens[i++]) : parseFloat(tokens[i++])
      cubic(x, y, x1, y1, x2, y2, nx, ny)
      prevCubic = [x2, y2]
      prevQuad = null
    } else if (c === 'S') {
      const x1 = prevCubic ? 2 * x - prevCubic[0] : x
      const y1 = prevCubic ? 2 * y - prevCubic[1] : y
      const x2 = rel ? x + parseFloat(tokens[i++]) : parseFloat(tokens[i++])
      const y2 = rel ? y + parseFloat(tokens[i++]) : parseFloat(tokens[i++])
      const nx = rel ? x + parseFloat(tokens[i++]) : parseFloat(tokens[i++])
      const ny = rel ? y + parseFloat(tokens[i++]) : parseFloat(tokens[i++])
      cubic(x, y, x1, y1, x2, y2, nx, ny)
      prevCubic = [x2, y2]
      prevQuad = null
    } else if (c === 'Q') {
      const x1 = rel ? x + parseFloat(tokens[i++]) : parseFloat(tokens[i++])
      const y1 = rel ? y + parseFloat(tokens[i++]) : parseFloat(tokens[i++])
      const nx = rel ? x + parseFloat(tokens[i++]) : parseFloat(tokens[i++])
      const ny = rel ? y + parseFloat(tokens[i++]) : parseFloat(tokens[i++])
      quad(x, y, x1, y1, nx, ny)
      prevQuad = [x1, y1]
      prevCubic = null
    } else if (c === 'T') {
      const x1 = prevQuad ? 2 * x - prevQuad[0] : x
      const y1 = prevQuad ? 2 * y - prevQuad[1] : y
      const nx = rel ? x + parseFloat(tokens[i++]) : parseFloat(tokens[i++])
      const ny = rel ? y + parseFloat(tokens[i++]) : parseFloat(tokens[i++])
      quad(x, y, x1, y1, nx, ny)
      prevQuad = [x1, y1]
      prevCubic = null
    } else if (c === 'A') {
      const rx = parseFloat(tokens[i++]), ry = parseFloat(tokens[i++])
      const rot = parseFloat(tokens[i++]), laf = parseFloat(tokens[i++]), sf = parseFloat(tokens[i++])
      const nx = rel ? x + parseFloat(tokens[i++]) : parseFloat(tokens[i++])
      const ny = rel ? y + parseFloat(tokens[i++]) : parseFloat(tokens[i++])
      arc(x, y, rx, ry, rot, laf, sf, nx, ny)
      prevCubic = prevQuad = null
    } else if (c === 'Z') {
      if (pts.length) {
        push(sx, sy)
        subpaths.push(pts)
        pts = []
      }
      x = sx
      y = sy
      prevCubic = prevQuad = null
    } else break
  }
  if (pts.length) subpaths.push(pts)
  return subpaths
}

function lineIntersect(p, u, q, v) {
  const den = u[0] * v[1] - u[1] * v[0]
  if (Math.abs(den) < 1e-9) return q
  const t = ((q[0] - p[0]) * v[1] - (q[1] - p[1]) * v[0]) / den
  return [p[0] + u[0] * t, p[1] + u[1] * t]
}

export function strokeOutline(polylines, width) {
  const r = width / 2
  const out = []
  const joinArc = (to) => `A${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(to[0])} ${fmt(to[1])}`
  const capArc = (to) => `A${fmt(r)} ${fmt(r)} 0 1 0 ${fmt(to[0])} ${fmt(to[1])}`

  for (const raw0 of polylines) {
    const raw = simplifyDP(raw0, 0.005)
    const pts = raw.filter((p, idx) => idx === 0 || Math.hypot(p[0] - raw[idx - 1][0], p[1] - raw[idx - 1][1]) > 1e-5)
    if (pts.length < 2) continue
    const dirs = [], norms = []
    for (let k = 0; k < pts.length - 1; k++) {
      const dx = pts[k + 1][0] - pts[k][0], dy = pts[k + 1][1] - pts[k][1]
      const len = Math.hypot(dx, dy)
      const u = [dx / len, dy / len]
      dirs.push(u)
      norms.push([-u[1], u[0]])
    }
    const at = (p, n, s) => [p[0] + n[0] * r * s, p[1] + n[1] * r * s]
    const smoothNormal = (k) => {
      const nx = norms[k - 1][0] + norms[k][0], ny = norms[k - 1][1] + norms[k][1]
      const nl = Math.hypot(nx, ny) || 1
      return [nx / nl, ny / nl]
    }
    const cross = dirs.slice(0, -1).map((u, k) => u[0] * dirs[k + 1][1] - u[1] * dirs[k + 1][0])
    const dot = dirs.slice(0, -1).map((u, k) => u[0] * dirs[k + 1][0] + u[1] * dirs[k + 1][1])

    let d = `M${fmt(at(pts[0], norms[0], 1)[0])} ${fmt(at(pts[0], norms[0], 1)[1])}`
    for (let k = 1; k < pts.length - 1; k++) {
      if (dot[k - 1] > 0.995) {
        const p = at(pts[k], smoothNormal(k), 1)
        d += `L${fmt(p[0])} ${fmt(p[1])}`
        continue
      }
      const p1 = at(pts[k], norms[k - 1], 1)
      d += `L${fmt(p1[0])} ${fmt(p1[1])}`
      if (cross[k - 1] < -1e-6) d += joinArc(at(pts[k], norms[k], 1))
      else if (cross[k - 1] > 1e-6) {
        const p = lineIntersect(p1, dirs[k - 1], at(pts[k], norms[k], 1), dirs[k])
        d += `L${fmt(p[0])} ${fmt(p[1])}`
      }
    }
    const endL = at(pts.at(-1), norms.at(-1), 1)
    const endR = at(pts.at(-1), norms.at(-1), -1)
    d += `L${fmt(endL[0])} ${fmt(endL[1])}${capArc(endR)}`
    for (let k = pts.length - 2; k >= 1; k--) {
      if (dot[k - 1] > 0.995) {
        const p = at(pts[k], smoothNormal(k), -1)
        d += `L${fmt(p[0])} ${fmt(p[1])}`
        continue
      }
      const p1 = at(pts[k], norms[k], -1)
      d += `L${fmt(p1[0])} ${fmt(p1[1])}`
      if (cross[k - 1] > 1e-6) d += joinArc(at(pts[k], norms[k - 1], -1))
      else if (cross[k - 1] < -1e-6) {
        const p = lineIntersect(p1, [-dirs[k][0], -dirs[k][1]], at(pts[k], norms[k - 1], -1), [-dirs[k - 1][0], -dirs[k - 1][1]])
        d += `L${fmt(p[0])} ${fmt(p[1])}`
      }
    }
    const startR = at(pts[0], norms[0], -1)
    d += `L${fmt(startR[0])} ${fmt(startR[1])}${capArc(at(pts[0], norms[0], 1))}z`
    out.push(d)
  }
  return out.join('')
}

function parseAttrs(s) {
  const o = {}
  for (const m of s.matchAll(/([a-zA-Z-]+)="([^"]*)"/g)) o[m[1]] = m[2]
  return o
}

function shapeToSubpaths(tag, a) {
  if (tag === 'path') return flattenPath(a.d || '')
  if (tag === 'circle') {
    const cx = +a.cx || 0, cy = +a.cy || 0, r = +a.r || 0
    const pts = []
    for (let k = 0; k < 48; k++) {
      const t = (k / 48) * Math.PI * 2
      pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)])
    }
    return [pts]
  }
  if (tag === 'rect') {
    const x = +a.x || 0, y = +a.y || 0, w = +a.width || 0, h = +a.height || 0
    const rx = Math.min(+(a.rx || 0), w / 2), ry = Math.min(+(a.ry || a.rx || 0), h / 2)
    if (!rx && !ry) return [[[x, y], [x + w, y], [x + w, y + h], [x, y + h]]]
    return flattenPath(`M${x + rx} ${y}H${x + w - rx}A${rx} ${ry} 0 0 1 ${x + w} ${y + ry}V${y + h - ry}A${rx} ${ry} 0 0 1 ${x + w - rx} ${y + h}H${x + rx}A${rx} ${ry} 0 0 1 ${x} ${y + h - ry}V${y + ry}A${rx} ${ry} 0 0 1 ${x + rx} ${y}z`)
  }
  return []
}

function pointInPolys(polys, x, y, evenodd) {
  let winding = 0, crossings = 0
  for (const pts of polys) {
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j]
      if ((yi > y) !== (yj > y)) {
        if (x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
          crossings++
          winding += yj > yi ? 1 : -1
        }
      }
    }
  }
  return evenodd ? crossings % 2 === 1 : winding !== 0
}

function distToSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay
  const l2 = dx * dx + dy * dy
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2))
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
}

function collectAccents(inner, isLine) {
  const filled = [], stroked = []
  const re = /<([a-z]+)\b([^>]*)\bclass="dd-accent(\s+dd-accent-fill)?"([^>]*)\/?>/g
  let m
  while ((m = re.exec(inner))) {
    const a = parseAttrs(m[2] + ' ' + m[4])
    const isStroke = isLine ? !m[3] : a.fill === 'none'
    if (isStroke) stroked.push({ polys: shapeToSubpaths(m[1], a), w: +(a['stroke-width'] || 1.5) })
    else filled.push({ polys: shapeToSubpaths(m[1], a), evenodd: a['fill-rule'] === 'evenodd' })
  }
  return { filled, stroked }
}

function sampleAccents({ filled, stroked }, N = 120) {
  const grid = new Uint8Array(N * N)
  for (let gy = 0; gy < N; gy++) {
    const y = ((gy + 0.5) / N) * 24
    for (let gx = 0; gx < N; gx++) {
      const x = ((gx + 0.5) / N) * 24
      let on = false
      for (const f of filled) {
        if (pointInPolys(f.polys, x, y, f.evenodd)) {
          on = true
          break
        }
      }
      if (!on) {
        for (const s of stroked) {
          for (const pts of s.polys) {
            for (let k = 0; k < pts.length - 1; k++) {
              if (distToSeg(x, y, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1]) <= s.w / 2) {
                on = true
                break
              }
            }
            if (on) break
          }
          if (on) break
        }
      }
      grid[gy * N + gx] = on ? 1 : 0
    }
  }
  return grid
}

export function accentIoU(lineInner, solidInner) {
  const la = sampleAccents(collectAccents(lineInner, true))
  const sa = sampleAccents(collectAccents(solidInner, false))
  let inter = 0, union = 0
  for (let i = 0; i < la.length; i++) {
    if (la[i] && sa[i]) inter++
    if (la[i] || sa[i]) union++
  }
  return union ? inter / union : 1
}
