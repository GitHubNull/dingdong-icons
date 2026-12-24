// 图标组装模板：骨架路径 + 手工件 + 点缀 → 线/实成对 SVG，成组 bbox 居中。
// 复制本文件为 compose-<批次>.mjs 后按注释修改；勿直接改模板。
// 用法: node compose-<批次>.mjs   （输出 /tmp/icon-ref/traced/<src>-{line,solid}.svg）
import { readFileSync, writeFileSync } from 'node:fs'
import { outlinePath, flattenPath } from '/home/wgh/.qoder/skills/icon-set-audit/scripts/svg-geometry.mjs'

const SW = 1.5
const ROOT_LINE = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'
const ROOT_SOLID = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">'
const toD = (pts) => 'M' + pts.map(([x, y]) => `${x} ${y}`).join('L')

// src: skel-<src>.json 前缀；keep: 保留的骨架路径索引（用 label-paths.py 标注图选）；
// genClosed: (XT,YT)=>d 手工闭合件列表（线=描边轮廓，实=outlinePath 填充带）；
// genOpen: 手工开放件列表（线=线，实=胶囊带）；accents: [x,y,r,ring]（ring=线性空心环/实心 r+sw/2）
function assemble(src, keep, opts = {}) {
  const { paths } = JSON.parse(readFileSync(`/tmp/icon-ref/skel-${src}.json`, 'utf8'))
  const skel = keep.map((i) => paths[i])
  const gens = [...(opts.genClosed || []), ...(opts.genOpen || [])]
  const I = (v) => v
  const pre = [...skel.map(toD), ...(gens.length ? gens.map((g) => g(I, I)) : [])]
  // 成组 bbox 居中：剔除粘连路径后归一化基准会失效，必须以最终几何整体求平移量
  let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9
  for (const d of pre) {
    for (const sub of flattenPath(d)) {
      for (const [x, y] of sub) {
        if (x < minx) minx = x; if (x > maxx) maxx = x
        if (y < miny) miny = y; if (y > maxy) maxy = y
      }
    }
  }
  const sx = +(12 - (minx + maxx) / 2).toFixed(2), sy = +(12 - (miny + maxy) / 2).toFixed(2)
  const XT = (v) => +(v + sx).toFixed(2), YT = (v) => +(v + sy).toFixed(2)
  const T = (pts) => pts.map(([x, y]) => [XT(x), YT(y)])
  const linePaths = skel.map((p) => toD(T(p)))
  const solidPaths = skel.map((p) => outlinePath(toD(T(p)), SW))
  for (const g of opts.genOpen || []) {
    const d = g(XT, YT)
    linePaths.push(d)
    solidPaths.push(outlinePath(d, SW))
  }
  for (const g of opts.genClosed || []) {
    const d = g(XT, YT)
    linePaths.push(d)
    // 实心=outlinePath 填充带（环），不是 offsetClosedPath（那是净偏移实体填充，宽带主体必糊死）
    solidPaths.push(outlinePath(d, SW))
  }
  const lineExtra = [], solidExtra = []
  for (const [x, y, r, ring] of opts.accents || []) {
    const cx = XT(x), cy = YT(y)
    if (ring) {
      lineExtra.push(`  <circle class="dd-accent" cx="${cx}" cy="${cy}" r="${r}"/>`)
      solidExtra.push(`  <circle class="dd-accent" cx="${cx}" cy="${cy}" r="${+(r + SW / 2).toFixed(2)}"/>`)
    } else {
      lineExtra.push(`  <circle class="dd-accent dd-accent-fill" cx="${cx}" cy="${cy}" r="${r}"/>`)
      solidExtra.push(`  <circle class="dd-accent" cx="${cx}" cy="${cy}" r="${r}"/>`)
    }
  }
  writeFileSync(`/tmp/icon-ref/traced/${src}-line.svg`,
    `${ROOT_LINE}\n${linePaths.map((d) => `  <path d="${d}"/>`).join('\n')}\n${lineExtra.join('\n')}\n</svg>\n`)
  writeFileSync(`/tmp/icon-ref/traced/${src}-solid.svg`,
    `${ROOT_SOLID}\n${solidPaths.map((d) => `  <path d="${d}"/>`).join('\n')}\n${solidExtra.join('\n')}\n</svg>\n`)
  console.log(src, 'shift', sx, sy)
}

// —— 示例（马 serious）：点缀坐标必须从源图网格叠加读，见 SKILL.md「点缀铁律」 ——
// assemble('ho-serious-2', [/* keep 索引 */], {
//   genOpen: [(XT, YT) => `M${XT(4.6)} ${YT(5.6)}Q${XT(4.1)} ${YT(4.3)} ${XT(3.8)} ${YT(3.1)}`],
//   accents: [[9.65, 8.3, 0.5, false]],
// })
