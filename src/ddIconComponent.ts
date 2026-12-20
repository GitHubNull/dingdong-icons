import { defineComponent, h, type Component } from 'vue'
import DdIcon from './DdIcon.vue'
import type { DdIconName } from './registry'

export interface DdIconComponentOptions {
  /** 点缀色：'theme'（默认主题琥珀）| 'inherit'（跟随 currentColor）| 任意 CSS 颜色 */
  accent?: string
  /** 未显式传 size 时的默认尺寸；传 24 可绕过 density 继承并复现 RemixIcon 默认 24px */
  defaultSize?: number | string
  /** line=线性（默认）；solid=实心 */
  variant?: 'line' | 'solid'
}

const cache = new Map<string, Component>()

function cacheKey(name: DdIconName, options: DdIconComponentOptions): string {
  return `${name}|${options.accent ?? ''}|${options.defaultSize ?? ''}|${options.variant ?? ''}`
}

function presetProps(name: DdIconName, options: DdIconComponentOptions) {
  const props: Record<string, unknown> = { name }
  if (options.accent !== undefined) props.accent = options.accent
  if (options.defaultSize !== undefined) props.size = options.defaultSize
  if (options.variant !== undefined) props.variant = options.variant
  return props
}

/**
 * 将 dd-<kebab> 名称包装成 Vue 组件（透传 size/class/style 等 attrs），带实例缓存。
 * 可选项参与缓存键；显式传入的 attrs 覆盖选项中的默认值。
 */
export function ddIconComponent(name: DdIconName, options: DdIconComponentOptions = {}): Component {
  const key = cacheKey(name, options)
  let component = cache.get(key)
  if (!component) {
    const preset = presetProps(name, options)
    component = defineComponent({
      name: name.replace(/(^|-)(\w)/g, (_m, _sep, c: string) => c.toUpperCase()),
      inheritAttrs: true,
      setup: (_props, { attrs }) => () => h(DdIcon as Component, { ...preset, ...attrs })
    })
    cache.set(key, component)
  }
  return component
}

/**
 * 单色兼容组件：点缀色跟随 currentColor，未传 size 时默认 24px（对齐 RemixIcon 默认尺寸且不受 density 影响）。
 * 供迁移自 RemixIcon 的位置与历史 fas/feedback 兜底映射使用。
 */
export function ddMonoIconComponent(
  name: DdIconName,
  options: Omit<DdIconComponentOptions, 'accent'> = {}
): Component {
  return ddIconComponent(name, { accent: 'inherit', defaultSize: 24, ...options })
}
