#!/usr/bin/env node
/**
 * 图标质量评审页生成器：
 *  - 每个图标 96px 放大渲染（带 24 格像素网格线）+ 16/24px 实尺寸，浅/深底双背景；
 *  - 浏览器端 canvas 光栅化计算墨迹 bbox：中心偏移量（24 网格单位）与墨迹占比，
 *    中心偏移 >0.5 或占比离群（偏离中位数 ±40%）的单元格自动标红；
 *  - ?icon=<name> 进入单图标 512px 细节模式，用于修复后核对。
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { extractInner, iconsDir, readSvgDir, solidDir } from './generate-icons.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outPath = join(root, 'tmp/icon-review.html')

const lineEntries = readSvgDir(iconsDir)
const solidEntries = new Map(readSvgDir(solidDir))

const wrapLine = (inner) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`
const wrapSolid = (inner) => `<svg viewBox="0 0 24 24" fill="currentColor">${inner}</svg>`

const cells = lineEntries.map(([name, svg]) => {
  const line = wrapLine(extractInner(svg))
  const solid = wrapSolid(extractInner(solidEntries.get(name) ?? ''))
  return `    <div class="cell" data-name="${name}">
      <div class="row big">
        <div class="glyph" data-variant="line">${line}</div>
        <div class="glyph" data-variant="solid">${solid}</div>
      </div>
      <div class="row small">
        <span class="s24">${line}</span><span class="s16">${line}</span>
        <span class="s24">${solid}</span><span class="s16">${solid}</span>
      </div>
      <div class="label">${name}</div>
      <div class="metrics"></div>
    </div>`
})

const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>DdIcon 质量评审页</title>
<style>
  body { margin: 0; font-family: system-ui, sans-serif; background: #eef2f7; color: #0f172a; }
  header { padding: 14px 28px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 10px; padding: 0 28px 28px; }
  .cell { background: #fff; border: 1px solid #dbe3ec; border-radius: 10px; padding: 10px; text-align: center; }
  .cell.warn { border-color: #ef4444; box-shadow: 0 0 0 1px #ef4444; }
  .row.big { display: flex; justify-content: center; gap: 12px; }
  .glyph { width: 96px; height: 96px; background:
      linear-gradient(rgba(120,140,160,.25) 1px, transparent 1px) 0 0 / calc(96px/24) calc(96px/24),
      linear-gradient(90deg, rgba(120,140,160,.25) 1px, transparent 1px) 0 0 / calc(96px/24) calc(96px/24),
      #fff; border: 1px solid #cbd5e1; }
  .glyph svg { width: 96px; height: 96px; display: block; }
  .glyph[data-variant="solid"] { background-color: #f1f5f9; }
  .dark .glyph { background-color: #101d33; color: #e2e8f0; }
  .row.small { margin-top: 8px; display: flex; justify-content: center; align-items: flex-end; gap: 6px; }
  .row.small svg { display: block; }
  .s24 svg { width: 24px; height: 24px; }
  .s16 svg { width: 16px; height: 16px; }
  .label { margin-top: 8px; font: 12px ui-monospace, monospace; color: #334155; }
  .metrics { margin-top: 4px; font: 11px ui-monospace, monospace; color: #64748b; min-height: 14px; }
  .metrics .bad { color: #dc2626; font-weight: 700; }
  .dark { background: #0b1526; color: #e2e8f0; padding: 28px; }
  .dark .grid { padding: 0; }
  .dark .cell { background: #101d33; border-color: #1e2c47; }
  .dark .label { color: #94a3b8; }
  .dd-accent { stroke: #f59e0b; }
  .dd-accent-fill, [fill="currentColor"] .dd-accent { fill: #f59e0b; stroke: none; }
  .detail { padding: 28px; display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start; }
  .detail h2 { width: 100%; margin: 0; }
  .detail .glyph { width: 512px; height: 512px; flex-shrink: 0; }
  .detail svg { width: 512px; height: 512px; display: block; background:
    linear-gradient(rgba(120,140,160,.35) 1px, transparent 1px) 0 0 / calc(512px/24) calc(512px/24),
    linear-gradient(90deg, rgba(120,140,160,.35) 1px, transparent 1px) 0 0 / calc(512px/24) calc(512px/24),
    linear-gradient(rgba(239,68,68,.6) 2px, transparent 2px) calc(50% - 1px) 0 / 100% 100%,
    linear-gradient(90deg, rgba(239,68,68,.6) 2px, transparent 2px) 0 calc(50% - 1px) / 100% 100% no-repeat,
    #fff; }
</style>
</head>
<body>
<header><h1>DdIcon 质量评审页（${lineEntries.length} 个）</h1>
<p>红框 = 中心偏移 &gt;0.5 格或墨迹占比离群。网格=24×24 像素格，红线=画布中心。每格：左线性右实心，下行 24px/16px 实尺寸。</p></header>
<div class="grid">
${cells.join('\n')}
</div>
<div class="dark"><h2>深色底</h2><div class="grid">
${cells.join('\n')}
</div></div>
<script>
const RENDER = 192
function rasterize(svgEl) {
  const clone = svgEl.cloneNode(true)
  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style')
  style.textContent = '.dd-accent{stroke:#f59e0b}.dd-accent-fill,[fill="currentColor"] .dd-accent{fill:#f59e0b;stroke:none}'
  clone.insertBefore(style, clone.firstChild)
  const xml = new XMLSerializer().serializeToString(clone)
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml)
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const c = document.createElement('canvas')
      c.width = c.height = RENDER
      const ctx = c.getContext('2d')
      ctx.drawImage(img, 0, 0, RENDER, RENDER)
      const data = ctx.getImageData(0, 0, RENDER, RENDER).data
      let minX = RENDER, minY = RENDER, maxX = -1, maxY = -1, ink = 0
      const mask = new Uint8Array(RENDER * RENDER)
      for (let y = 0; y < RENDER; y++) for (let x = 0; x < RENDER; x++) {
        const a = data[(y * RENDER + x) * 4 + 3]
        if (a > 24) {
          ink++
          mask[y * RENDER + x] = 1
          if (x < minX) minX = x
          if (x > maxX) maxX = x
          if (y < minY) minY = y
          if (y > maxY) maxY = y
        }
      }
      resolve(ink ? {
        dx: ((minX + maxX + 1) / 2 - RENDER / 2) / RENDER * 24,
        dy: ((minY + maxY + 1) / 2 - RENDER / 2) / RENDER * 24,
        w: (maxX - minX + 1) / RENDER * 24,
        h: (maxY - minY + 1) / RENDER * 24,
        ink: ink / RENDER / RENDER,
        mask
      } : null)
    }
    img.onerror = () => resolve(null)
    img.src = url
  })
}
const params = new URLSearchParams(location.search)
const detail = params.get('icon')
if (detail) {
  const cell = document.querySelector('[data-name="' + detail + '"]')
  document.body.innerHTML = '<div class="detail"><h2>' + detail + '</h2>' + cell.querySelector('.row.big').innerHTML + '</div>'
} else {
  const jobs = []
  document.querySelectorAll('.cell').forEach((cell) => {
    const [lineGlyph, solidGlyph] = cell.querySelectorAll('.glyph')
    jobs.push((async () => {
      const [m, ms] = await Promise.all([rasterize(lineGlyph.querySelector('svg')), rasterize(solidGlyph.querySelector('svg'))])
      if (!m || !ms) return
      cell.dataset.dx = m.dx.toFixed(3)
      cell.dataset.dy = m.dy.toFixed(3)
      cell.dataset.ink = m.ink.toFixed(4)
      const box = cell.querySelector('.metrics')
      const offBad = Math.abs(m.dx) > 0.5 || Math.abs(m.dy) > 0.5
      const sizeRatio = Math.max(m.w / ms.w, ms.w / m.w, m.h / ms.h, ms.h / m.h)
      const centerDrift = Math.hypot(m.dx - ms.dx, m.dy - ms.dy)
      const parityBad = sizeRatio > 1.25 || centerDrift > 1.0
      let inter = 0, union = 0
      for (let i = 0; i < m.mask.length; i++) {
        if (m.mask[i] && ms.mask[i]) inter++
        if (m.mask[i] || ms.mask[i]) union++
      }
      const inkRatio = m.ink / ms.ink
      const iou = inter / union
      let html = 'Δ(' + m.dx.toFixed(2) + ',' + m.dy.toFixed(2) + ') 墨迹 ' + (m.ink * 100).toFixed(1) + '% · 线实比 ' + inkRatio.toFixed(2) + ' · IoU ' + iou.toFixed(2)
      if (offBad) html += ' <span class="bad">偏移!</span>'
      if (parityBad) html += ' <span class="bad">线实轮廓不一致!</span>'
      box.innerHTML = html
      if (offBad || parityBad) cell.classList.add('warn')
    })())
  })
  Promise.all(jobs).then(() => {
    const inks = [...document.querySelectorAll('.cell')].map((c) => parseFloat(c.dataset.ink)).filter((v) => !isNaN(v)).sort((a, b) => a - b)
    const med = inks[Math.floor(inks.length / 2)]
    document.querySelectorAll('.cell').forEach((cell) => {
      const ink = parseFloat(cell.dataset.ink)
      if (isNaN(ink)) return
      if (ink < med * 0.6 || ink > med * 1.4) {
        cell.classList.add('warn')
        cell.querySelector('.metrics').innerHTML += ' <span class="bad">体量离群!</span>'
      }
    })
    document.title = 'READY ' + document.querySelectorAll('.cell.warn').length + '/' + inks.length
  })
}
</script>
</body>
</html>
`
mkdirSync(dirname(outPath), { recursive: true })
writeFileSync(outPath, html)
console.log(`评审页已生成：${outPath}（${lineEntries.length} 个图标）`)
