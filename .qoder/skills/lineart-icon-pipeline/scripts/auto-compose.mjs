// auto-pipeline.py 的组装端：auto.json → 线/实成对 SVG。
// 用法: node auto-compose.mjs <auto.json> <out-prefix> [--stroke <w>]
//   输出 <out-prefix>-line.svg / <out-prefix>-solid.svg
// auto.json: {paths: [[[x,y],...]], closed: [[[x,y],...]...], accents: [{x,y,r,ring}]}
// 白描追踪图标默认 --stroke 0.25：用户 2026-12-24 定档（1.5/1.0/0.75/0.5 全被否）。
// 注意：0.5 及以下仅适用于本白描批，标准 dd 图标仍 1.5；小尺寸可读性由极简源图（≤6笔）保障。
import { readFileSync, writeFileSync } from 'node:fs'
import { outlinePath } from '/home/wgh/.qoder/skills/icon-set-audit/scripts/svg-geometry.mjs'

const args = process.argv.slice(2)
const SW = (() => {
  const i = args.indexOf('--stroke')
  return i >= 0 ? Number(args[i + 1]) : 0.25
})()
const ROOT_LINE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round">`
const ROOT_SOLID = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">'
const toD = (pts) => 'M' + pts.map(([x, y]) => `${x} ${y}`).join('L')

const [autoJson, prefix] = args
if (!autoJson || !prefix) {
  console.error('usage: node auto-compose.mjs <auto.json> <out-prefix>')
  process.exit(1)
}
const { paths = [], closed = [], accents = [] } = JSON.parse(readFileSync(autoJson, 'utf8'))

const linePaths = paths.map(toD)
const solidPaths = paths.map((p) => outlinePath(toD(p), SW))
for (const pts of closed) {
  const d = toD(pts) + 'Z'
  linePaths.push(d)                       // 线性 = 外轮廓描边
  solidPaths.push(outlinePath(d, SW))     // 实心 = 同轮廓填充带（环）
}

const lineExtra = [], solidExtra = []
// 单点缀圆豁免仅适用 1 处点缀；多处点缀（刑天乳目/cute 双眼）一律同 r 实心点（线实 IoU=1）
for (const { x, y, r, ring } of accents) {
  if (ring && accents.length === 1) {
    // 环点缀：线性环必须显式声明 stroke-width，门禁按 r_line + stroke-width/2 = r_solid 校验外对齐
    lineExtra.push(`  <circle class="dd-accent" cx="${x}" cy="${y}" r="${r}" stroke-width="${SW}"/>`)
    solidExtra.push(`  <circle class="dd-accent" cx="${x}" cy="${y}" r="${+(r + SW / 2).toFixed(3)}"/>`)
  } else {
    lineExtra.push(`  <circle class="dd-accent dd-accent-fill" cx="${x}" cy="${y}" r="${r}"/>`)
    solidExtra.push(`  <circle class="dd-accent" cx="${x}" cy="${y}" r="${r}"/>`)
  }
}

writeFileSync(`${prefix}-line.svg`,
  `${ROOT_LINE}\n${linePaths.map((d) => `  <path d="${d}"/>`).join('\n')}\n${lineExtra.join('\n')}\n</svg>\n`)
writeFileSync(`${prefix}-solid.svg`,
  `${ROOT_SOLID}\n${solidPaths.map((d) => `  <path d="${d}"/>`).join('\n')}\n${solidExtra.join('\n')}\n</svg>\n`)
console.log(`${prefix}: ${linePaths.length} paths, ${closed.length} silhouettes, ${accents.length} accents`)
