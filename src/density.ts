import { computed, inject, provide, type ComputedRef, type InjectionKey } from 'vue'

export type ControlDensity = 'xxs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'

export const CONTROL_DENSITIES = ['xxs', 'xs', 'sm', 'md', 'lg', 'xl', 'xxl'] as const

export interface DensityTokens {
  px: number
  py: number
  gap: number
  minHeight: number
  iconSize: number
  rowHeight: number
  spacer: number
}

export const CONTROL_DENSITY_TOKENS: Record<ControlDensity, DensityTokens> = {
  xxs: { px: 4, py: 1, gap: 2, minHeight: 24, iconSize: 12, rowHeight: 32, spacer: 2 },
  xs: { px: 6, py: 2, gap: 3, minHeight: 28, iconSize: 14, rowHeight: 44, spacer: 4 },
  sm: { px: 8, py: 3, gap: 4, minHeight: 32, iconSize: 16, rowHeight: 44, spacer: 4 },
  md: { px: 12, py: 4, gap: 6, minHeight: 36, iconSize: 20, rowHeight: 64, spacer: 8 },
  lg: { px: 16, py: 6, gap: 8, minHeight: 40, iconSize: 24, rowHeight: 76, spacer: 12 },
  xl: { px: 20, py: 8, gap: 10, minHeight: 44, iconSize: 28, rowHeight: 76, spacer: 12 },
  xxl: { px: 24, py: 10, gap: 12, minHeight: 48, iconSize: 32, rowHeight: 100, spacer: 16 }
}

// 用 Symbol.for 保证 Vite 预打包与 .vue 源码分属不同模块实例时，provide/inject 仍共享同一 key
export const DENSITY_KEY: InjectionKey<ComputedRef<ControlDensity | undefined>> = Symbol.for('dingdong.density')

export function controlDensityOf(value: unknown): ControlDensity | undefined {
  if (typeof value !== 'string') return undefined
  return (CONTROL_DENSITIES as readonly string[]).includes(value) ? (value as ControlDensity) : undefined
}

function densityVariables(namespace: string, tokens: DensityTokens | undefined): Record<string, string> {
  const values = {
    px: tokens?.px,
    py: tokens?.py,
    gap: tokens?.gap,
    'min-height': tokens?.minHeight,
    'icon-size': tokens?.iconSize,
    'row-height': tokens?.rowHeight,
    spacer: tokens?.spacer
  }
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [
      `--${namespace}-density-${key}`,
      value === undefined ? 'initial' : `${value}px`
    ])
  )
}

export function useDdIconDensity(value: () => unknown, namespace = 'dd-icon') {
  const inherited = inject(DENSITY_KEY, computed<ControlDensity | undefined>(() => undefined))
  const local = computed(() => controlDensityOf(value()))
  const level = computed(() => local.value ?? inherited.value)
  provide(DENSITY_KEY, level)
  const tokens = computed(() => (level.value ? CONTROL_DENSITY_TOKENS[level.value] : undefined))
  const densityStyle = computed(() => densityVariables(namespace, tokens.value))
  return { level, tokens, densityStyle }
}
