#!/usr/bin/env node
/**
 * 读取 assets/icons 下的线性/实心 SVG，剥掉外层 <svg> 后生成纯 TS 字符串表。
 * 使运行时不依赖 Vite import.meta.glob 或 ?raw loader。
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
export const iconsDir = join(root, 'assets/icons')
export const solidDir = join(iconsDir, 'solid')
export const generatedPath = join(root, 'src/generated/iconInner.ts')

export function extractInner(svg) {
  return svg.replace(/<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim()
}

export function readSvgDir(dir) {
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((f) => f.endsWith('.svg'))
    .sort()
    .map((file) => [file.replace(/\.svg$/, ''), readFileSync(join(dir, file), 'utf8').trim()])
}

export function renderGeneratedModule(lineEntries, solidEntries) {
  const format = (entries) =>
    entries.map(([name, svg]) => `  ${JSON.stringify(name)}: ${JSON.stringify(extractInner(svg))}`).join(',\n')
  return [
    '// 由 scripts/generate-icons.mjs 自动生成，请勿手改；修改 SVG 后运行 pnpm icons:generate',
    '',
    'export const DD_ICON_INNER = {',
    format(lineEntries),
    '} as const',
    '',
    'export const DD_ICON_SOLID_INNER = {',
    format(solidEntries),
    '} as const',
    ''
  ].join('\n')
}

export function buildGeneratedSource() {
  return renderGeneratedModule(readSvgDir(iconsDir), readSvgDir(solidDir))
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  mkdirSync(dirname(generatedPath), { recursive: true })
  writeFileSync(generatedPath, buildGeneratedSource())
  console.log(`已生成 ${generatedPath}`)
}
