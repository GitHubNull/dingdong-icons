#!/usr/bin/env node
/**
 * DdIcon 图标一致性校验（零依赖）：
 *  1. 文件名符合 dd-<kebab>.svg，根 <svg> 属性符合线/实规范，无内联颜色（点缀段用 class="dd-accent"）；
 *  2. 实心版与线性版名称一一对应；
 *  3. 磁盘 SVG 与 src/ddIconNames*.ts 清单完全一致（无缺失、无孤儿、无跨组重复）；
 *  4. src/generated/iconInner.ts 与 SVG 源同步；
 *  5. 生成 tmp/icon-preview.html 评审页（深/浅底、线性/实心并排）。
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildGeneratedSource, extractInner, generatedPath, iconsDir, readSvgDir, solidDir } from './generate-icons.mjs'
import { accentIoU } from './svg-geometry.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const previewPath = join(root, 'tmp/icon-preview.html')
const NAME_LIST_FILES = [
  'ddIconNamesNav.ts',
  'ddIconNamesPlugin.ts',
  'ddIconNamesDomain.ts',
  'ddIconNamesState.ts',
  'ddIconNamesUi.ts',
  'ddIconNamesSecurity.ts',
  'ddIconNamesNetwork.ts',
  'ddIconNamesCodec.ts',
  'ddIconNamesWidget.ts',
  'ddIconNamesPlatform.ts',
  'ddIconNamesZodiac.ts',
  'ddIconNamesShanhaijing.ts'
]
// 线性为开放折线箭头、实心为三角块箭头的点缀（共用同一箭头中心线，头部按线/实惯例区分）
const OPEN_CHEVRON_ARROW_ACCENTS = new Set(['dd-decoder', 'dd-websocket', 'dd-repeater'])

const errors = []
const fail = (msg) => errors.push(msg)

function checkCommon(file, content, tag) {
  if (!/^<svg[\s>][\s\S]*<\/svg>$/.test(content)) fail(`${tag}${file}: 必须是单一 <svg> 根元素`)
  if (!/viewBox="0 0 24 24"/.test(content)) fail(`${tag}${file}: 缺少 viewBox="0 0 24 24"`)
  const stripped = content
    .replace(/class="[^"]*"/g, '')
    .replace(/currentColor/g, '')
    .replace(/fill="none"/g, '')
  if (/#[0-9a-fA-F]{3,8}\b/.test(stripped) || /rgb(a)?\(/.test(stripped) || /(stroke|fill)="(?!currentColor|none)[a-z]+"/.test(stripped)) {
    fail(`${tag}${file}: 存在内联颜色，点缀段请用 class="dd-accent"`)
  }
}

const lineEntries = readSvgDir(iconsDir)
const solidEntries = readSvgDir(solidDir)
const svgs = new Map()
const solidSvgs = new Map()

for (const [name, content] of lineEntries) {
  const file = `${name}.svg`
  if (!/^dd-[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) {
    fail(`文件名不符合 dd-<kebab>.svg 规范：${file}`)
    continue
  }
  svgs.set(name, content)
  checkCommon(file, content, '')
  if (!/<svg[^>]*\bfill="none"/.test(content)) fail(`${file}: 根 <svg> 需 fill="none"`)
  if (!/<svg[^>]*\bstroke="currentColor"/.test(content)) fail(`${file}: 根 <svg> 需 stroke="currentColor"`)
  if (!/<svg[^>]*stroke-linecap="round"/.test(content)) fail(`${file}: 根 <svg> 需 stroke-linecap="round"`)
  if (!/<svg[^>]*stroke-linejoin="round"/.test(content)) fail(`${file}: 根 <svg> 需 stroke-linejoin="round"`)
  const pairedSolid = solidEntries.find(([n]) => n === name)?.[1]
  for (const m of content.matchAll(/<([a-z]+)\b[^>]*\bclass="dd-accent"[^>]*\/?>/g)) {
    if (m[1] === 'circle') {
      const num = (k) => parseFloat((m[0].match(new RegExp(`\\b${k}="([^"]+)"`)) || [])[1])
      const sw = num('stroke-width') || 1.5
      const isOuterAlignedRing = pairedSolid && [...pairedSolid.matchAll(/<circle\b[^>]*\bclass="dd-accent"[^>]*\/?>/g)].some((sm) => {
        const snum = (k) => parseFloat((sm[0].match(new RegExp(`\\b${k}="([^"]+)"`)) || [])[1])
        return snum('cx') === num('cx') && snum('cy') === num('cy') && Math.abs(snum('r') - (num('r') + sw / 2)) <= 0.05
      })
      if (!isOuterAlignedRing) {
        fail(`${file}: 线性版闭合 dd-accent（圆点/封闭路径）需改为 class="dd-accent dd-accent-fill"，避免渲染成空心环`)
      }
    } else if (/d="[^"]*[zZ]/.test(m[0])) {
      fail(`${file}: 线性版闭合 dd-accent（圆点/封闭路径）需改为 class="dd-accent dd-accent-fill"，避免渲染成空心环`)
    }
  }
}

for (const [name, content] of solidEntries) {
  const file = `solid/${name}.svg`
  if (!/^dd-[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) {
    fail(`文件名不符合 dd-<kebab>.svg 规范：${file}`)
    continue
  }
  solidSvgs.set(name, content)
  checkCommon(file, content, 'solid/')
  if (!/<svg[^>]*\bfill="currentColor"/.test(content)) fail(`${file}: 根 <svg> 需 fill="currentColor"`)
  if (/<[^>]+\bfill="none"[^>]*\bclass="dd-accent"|<[^>]+\bclass="dd-accent"[^>]*\bfill="none"/.test(content)) {
    fail(`${file}: dd-accent 元素带 fill="none"（实心版点缀会被 stroke:none 吞掉），请改为实心色块`)
  }
  checkSolidPolygons(file, content)
}

function parseStraightSubpaths(d) {
  if (!d || /[csqta]/i.test(d)) return []
  const tokens = d.match(/[mlhvz]|-?\d*\.?\d+(?:e-?\d+)?/gi) || []
  const subpaths = []
  let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, pts = []
  const flush = () => {
    if (pts.length > 1 && Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][1] - pts.at(-1)[1]) < 1e-6) pts.pop()
    if (pts.length >= 3) subpaths.push(pts)
    pts = []
  }
  while (i < tokens.length) {
    if (/[a-z]/i.test(tokens[i])) {
      cmd = tokens[i++]
      if (/z/i.test(cmd)) { flush(); x = sx; y = sy; continue }
    }
    const rel = cmd === cmd.toLowerCase()
    const c = cmd.toUpperCase()
    if (c === 'M') {
      flush()
      const nx = parseFloat(tokens[i++]), ny = parseFloat(tokens[i++])
      x = rel ? x + nx : nx; y = rel ? y + ny : ny
      sx = x; sy = y; pts.push([x, y])
      cmd = rel ? 'l' : 'L'
    } else if (c === 'L') {
      const nx = parseFloat(tokens[i++]), ny = parseFloat(tokens[i++])
      x = rel ? x + nx : nx; y = rel ? y + ny : ny; pts.push([x, y])
    } else if (c === 'H') {
      const nx = parseFloat(tokens[i++])
      x = rel ? x + nx : nx; pts.push([x, y])
    } else if (c === 'V') {
      const ny = parseFloat(tokens[i++])
      y = rel ? y + ny : ny; pts.push([x, y])
    } else break
  }
  flush()
  return subpaths
}

function checkSolidPolygons(file, content) {
  for (const m of content.matchAll(/<path\b[^>]*\/?>/g)) {
    const tag = m[0]
    if (/\bfill="none"/.test(tag) || /\bfill-rule="evenodd"/.test(tag)) continue
    const d = (tag.match(/\bd="([^"]+)"/) || [])[1] || ''
    const isAccent = /\bclass="dd-accent(?:\s+dd-accent-fill)?"/.test(tag)
    for (const pts of parseStraightSubpaths(d)) {
      if (isAccent) {
        const seen = new Set()
        for (const [px, py] of pts) {
          const key = `${px.toFixed(3)},${py.toFixed(3)}`
          if (seen.has(key)) {
            fail(`${file}: 实心版 dd-accent 多边形存在重复顶点 (${key})，自相交/退化会导致色块或横杆消失`)
            break
          }
          seen.add(key)
        }
        let sum = 0
        for (let k = 0; k < pts.length; k++) {
          const [x1, y1] = pts[k]
          const [x2, y2] = pts[(k + 1) % pts.length]
          sum += x1 * y2 - x2 * y1
        }
        if (Math.abs(sum) / 2 < 0.3) {
          fail(`${file}: 实心版 dd-accent 多边形面积退化（<0.3），请检查路径是否闭合正确`)
        }
      }
      if (pts.length === 4) {
        const edges = [0, 1, 2, 3].map((k) => {
          const [x1, y1] = pts[k]
          const [x2, y2] = pts[(k + 1) % 4]
          return [x2 - x1, y2 - y1]
        })
        const lens = edges.map(([ex, ey]) => Math.hypot(ex, ey))
        const cross = (a, b) => Math.abs(a[0] * b[1] - a[1] * b[0]) / (Math.hypot(...a) * Math.hypot(...b) || 1)
        const width = Math.min(...lens)
        const sinAngle = cross(edges[0], edges[1])
        if (cross(edges[0], edges[2]) > 0.08 || cross(edges[1], edges[3]) > 0.08 || width < 0.95 || sinAngle < 0.5) {
          fail(`${file}: 实心版四边形长条需为平行四边形、短边 ≥0.95 且邻边夹角正弦 ≥0.5（当前短边 ${width.toFixed(2)}，sin=${sinAngle.toFixed(2)}），避免细歪条/退化条失真`)
        }
      }
    }
  }
}

function accentShapes(svg, isLine) {
  const shapes = []
  for (const m of svg.matchAll(/<([a-z]+)\b([^>]*)\bclass="dd-accent(?:\s+dd-accent-fill)?"([^>]*)\/?>/g)) {
    const attrs = `${m[2]} ${m[3]}`
    const num = (k) => {
      const v = parseFloat((attrs.match(new RegExp(`\\b${k}="([^"]+)"`)) || [])[1])
      return Number.isNaN(v) ? null : v
    }
    const filled = /\bdd-accent-fill\b/.test(m[0]) || (isLine ? /fill="currentColor"/.test(attrs) : !/fill="none"/.test(attrs))
    const sw = num('stroke-width') ?? (isLine ? 1.5 : 0)
    const r = num('r')
    shapes.push({ tag: m[1], cx: num('cx'), cy: num('cy'), r, filled, outer: filled ? r : r + sw / 2 })
  }
  return shapes
}

function bodyCircles(svg, isLine) {
  const shapes = []
  for (const m of svg.matchAll(/<circle\b([^>]*)\/>/g)) {
    const attrs = m[1]
    if (attrs.includes('dd-accent')) continue
    const num = (k) => {
      const v = parseFloat((attrs.match(new RegExp(`\\b${k}="([^"]+)"`)) || [])[1])
      return Number.isNaN(v) ? null : v
    }
    const filled = isLine ? /fill="currentColor"/.test(attrs) : !/fill="none"/.test(attrs)
    const sw = num('stroke-width') ?? (isLine ? 1.5 : 0)
    const r = num('r')
    shapes.push({ cx: num('cx'), cy: num('cy'), r, outer: filled ? r : r + sw / 2 })
  }
  return shapes
}

for (const [name, lineContent] of svgs) {
  const solidContent = solidSvgs.get(name)
  if (!solidContent) continue
  const lb = bodyCircles(lineContent, true)
  const sb = bodyCircles(solidContent, false)
  if (lb.length === sb.length) {
    lb.forEach((l, i) => {
      const s = sb[i]
      if (Math.abs(l.cx - s.cx) > 0.05 || Math.abs(l.cy - s.cy) > 0.05 || Math.abs(l.outer - s.outer) > 0.05) {
        fail(`${name}: 第 ${i + 1} 个主体圆线实外轮廓不一致（线性圆心 ${l.cx},${l.cy} 外半径 ${l.outer.toFixed(2)} vs 实心圆心 ${s.cx},${s.cy} 外半径 ${s.outer.toFixed(2)}；线性描边圆外半径=r+stroke-width/2，需与实心填充圆外径对齐）`)
      }
    })
  }
  const la = accentShapes(lineContent, true)
  const sa = accentShapes(solidContent, false)
  if (la.length === 0 || sa.length === 0) {
    fail(`${name}: 缺少橙黄点缀（线性与实心版均需至少 1 处 class="dd-accent"）`)
    continue
  }
  if (la.length !== sa.length) {
    fail(`${name}: 线性版与实心版 dd-accent 形状数量不一致（线性 ${la.length} 处，实心 ${sa.length} 处）`)
    continue
  }
  let singleOuterAlignedCircle = false
  la.forEach((l, i) => {
    const s = sa[i]
    if (l.tag !== 'circle' || s.tag !== 'circle') return
    if (Math.abs(l.cx - s.cx) > 0.05 || Math.abs(l.cy - s.cy) > 0.05) {
      fail(`${name}: 第 ${i + 1} 个 dd-accent 圆点线实圆心不一致（线性 ${l.cx},${l.cy} vs 实心 ${s.cx},${s.cy}）`)
      return
    }
    if (Math.abs(l.r - s.r) <= 0.05) return
    if (la.length === 1 && !l.filled && s.filled && Math.abs(l.outer - s.outer) <= 0.05) {
      singleOuterAlignedCircle = true
      return
    }
    fail(`${name}: 第 ${i + 1} 个 dd-accent 圆点线实参数不一致（线性 ${l.cx},${l.cy},r=${l.r} vs 实心 ${s.cx},${s.cy},r=${s.r}）`)
  })
  const iou = accentIoU(lineContent, solidContent)
  const minIoU = OPEN_CHEVRON_ARROW_ACCENTS.has(name) ? 0.5 : 0.95
  if (!singleOuterAlignedCircle && iou < minIoU) {
    fail(`${name}: 线性版与实心版点缀形状不一致（IoU=${iou.toFixed(3)} < ${minIoU}），请由同一中心线或外轮廓派生，勿手写近似多边形`)
  }
}

for (const name of svgs.keys()) {
  if (!solidSvgs.has(name)) fail(`缺少实心变体：solid/${name}.svg`)
}
for (const name of solidSvgs.keys()) {
  if (!svgs.has(name)) fail(`孤儿实心变体：solid/${name}.svg 没有对应线性版`)
}

const listed = new Map()
for (const listFile of NAME_LIST_FILES) {
  const path = join(root, 'src', listFile)
  if (!existsSync(path)) {
    fail(`清单文件缺失：src/${listFile}`)
    continue
  }
  const text = readFileSync(path, 'utf8')
  for (const m of text.matchAll(/'(dd-[a-z0-9-]+)'/g)) {
    const name = m[1]
    if (listed.has(name)) fail(`${name} 在多个清单中重复（${listed.get(name)} 与 ${listFile}）`)
    listed.set(name, listFile)
    if (!svgs.has(name)) fail(`${listFile} 列出 ${name}，但缺少对应 SVG 文件`)
  }
}
for (const name of svgs.keys()) {
  if (!listed.has(name)) fail(`磁盘存在孤儿图标 ${name}.svg，未登记进任何 ddIconNames*.ts 清单`)
}

if (!existsSync(generatedPath)) {
  fail('缺少 src/generated/iconInner.ts，请先运行 pnpm icons:generate')
} else if (readFileSync(generatedPath, 'utf8') !== buildGeneratedSource()) {
  fail('src/generated/iconInner.ts 与 SVG 源不同步，请运行 pnpm icons:generate')
}

if (errors.length) {
  console.error(`DdIcon 校验失败（${errors.length} 项）：`)
  for (const e of errors) console.error(`  ✗ ${e}`)
  process.exit(1)
}

const toSvg = (svg) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${extractInner(svg)}</svg>`
const toSolidSvg = (svg) => `<svg viewBox="0 0 24 24" fill="currentColor">${extractInner(svg)}</svg>`
const groups = NAME_LIST_FILES.map((f) => ({
  title: f.replace(/^ddIconNames/, '').replace(/\.ts$/, ''),
  names: [...listed.entries()].filter(([, src]) => src === f).map(([name]) => name)
}))
const section = (g) => `
  <section>
    <h2>${g.title}（${g.names.length}）</h2>
    <div class="grid">${g.names
      .map(
        (n) => `<div class="cell"><div class="glyph">${toSvg(svgs.get(n))}${toSolidSvg(solidSvgs.get(n))}</div><div class="label">${n}</div></div>`
      )
      .join('')}</div>
  </section>`

const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>DdIcon 图标评审页</title>
<style>
  body { margin: 0; font-family: system-ui, sans-serif; background: #f8fafc; color: #0f172a; }
  header, section { padding: 12px 28px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 8px; }
  .cell { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px 6px; text-align: center; }
  .glyph svg { width: 24px; height: 24px; margin: 0 4px; }
  .dd-accent { stroke: #f59e0b; }
  .dd-accent-fill, [fill="currentColor"] .dd-accent { fill: #f59e0b; stroke: none; }
  .label { margin-top: 6px; font-size: 11px; color: #64748b; font-family: ui-monospace, monospace; word-break: break-all; }
  .dark { background: #0b1526; color: #e2e8f0; }
  .dark .cell { background: #101d33; border-color: #1e2c47; }
</style>
</head>
<body>
<header><h1>DdIcon 图标评审页（${svgs.size} 个 × 线性/实心）</h1><p>由 scripts/check-icons.mjs 生成。每格左线性右实心。</p></header>
${groups.map(section).join('\n')}
<div class="dark">${groups.map(section).join('\n')}</div>
</body>
</html>
`
mkdirSync(dirname(previewPath), { recursive: true })
writeFileSync(previewPath, html)
console.log(`DdIcon 校验通过：${svgs.size} 个图标（线性+实心）；预览页已生成 tmp/icon-preview.html`)
