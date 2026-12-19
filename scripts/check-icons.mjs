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

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const previewPath = join(root, 'tmp/icon-preview.html')
const NAME_LIST_FILES = [
  'ddIconNamesNav.ts',
  'ddIconNamesPlugin.ts',
  'ddIconNamesDomain.ts',
  'ddIconNamesState.ts'
]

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
  [fill="currentColor"] .dd-accent { fill: #f59e0b; stroke: none; }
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
