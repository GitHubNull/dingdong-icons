// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { ddMonoIconComponent } from '@/ddIconComponent'
import { fasIconMap, feedbackIconMap, resolveFasIcon } from '@/fasIconMap'
import * as Remix from '@/remix'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

const GAP_KEYS = [
  'fas fa-align-left',
  'fas fa-ban',
  'fas fa-bars',
  'fas fa-bookmark',
  'fas fa-file-video',
  'fas fa-hand-paper',
  'fas fa-heart',
  'fas fa-star'
]

describe('resolveFasIcon', () => {
  it('兼容 fas 完整类名与短名，并优先解析为 dd-* 单色兼容组件', () => {
    const cases: [string, Parameters<typeof ddMonoIconComponent>[0]][] = [
      ['fas fa-search', 'dd-search'],
      ['search', 'dd-search'],
      ['fas fa-edit', 'dd-edit'],
      ['trash-alt', 'dd-delete'],
      ['pen', 'dd-edit'],
      ['paste', 'dd-clipboard'],
      ['fas fa-chevron-down', 'dd-chevron-down'],
      ['fas fa-chevron-right', 'dd-chevron-right'],
      ['fas fa-times', 'dd-close']
    ]
    for (const [input, dd] of cases) {
      const comp = resolveFasIcon(input)
      expect(comp, input).toBe(ddMonoIconComponent(dd))
      const svg = mount(comp!).find('svg.dd-icon')
      expect(svg.exists(), input).toBe(true)
      expect(svg.attributes('width'), input).toBe('24')
      expect(svg.attributes('style'), input).toContain('--dd-icon-accent: currentColor')
    }
  })

  it('缺口 fas 令牌暂时保留 RemixIcon 组件', () => {
    expect(resolveFasIcon('fas fa-star')).toBe(Remix.RiStarLine)
    expect(resolveFasIcon('fas fa-align-left')).toBe(Remix.RiAlignLeft)
    expect(resolveFasIcon('fas fa-file-video')).toBe(Remix.RiVideoLine)
    expect(resolveFasIcon('bogus')).toBeNull()
  })

  it('dd-* 解析为可渲染组件，未知输入返回 null', () => {
    const Comp = resolveFasIcon('dd-pipeline')
    expect(Comp).toBeTruthy()
    const wrapper = mount(Comp!)
    expect(wrapper.find('svg.dd-icon').exists()).toBe(true)
    expect(resolveFasIcon('dd-not-exist')).toBeNull()
    expect(resolveFasIcon('fas fa-not-exist')).toBeNull()
    expect(resolveFasIcon('')).toBeNull()
    expect(resolveFasIcon(null)).toBeNull()
    expect(resolveFasIcon(undefined)).toBeNull()
  })

  it('91 条历史映射与四态反馈映射全部有效', () => {
    expect(Object.keys(fasIconMap)).toHaveLength(91)
    for (const [key, comp] of Object.entries(fasIconMap)) {
      expect(comp, key).toBeTruthy()
    }
    const remixComponents = new Set<unknown>(Object.values(Remix))
    const stillRemix = Object.entries(fasIconMap)
      .filter(([, comp]) => remixComponents.has(comp))
      .map(([key]) => key)
      .sort()
    expect(stillRemix).toEqual(GAP_KEYS)
    for (const [key, comp] of Object.entries(fasIconMap)) {
      if (GAP_KEYS.includes(key)) continue
      expect(mount(comp).find('svg.dd-icon').exists(), key).toBe(true)
    }
    expect(feedbackIconMap).toEqual({
      success: ddMonoIconComponent('dd-check-circle'),
      info: ddMonoIconComponent('dd-info'),
      warning: ddMonoIconComponent('dd-warning'),
      error: ddMonoIconComponent('dd-close-circle')
    })
    for (const [name, comp] of Object.entries(feedbackIconMap)) {
      const svg = mount(comp).find('svg.dd-icon')
      expect(svg.exists(), name).toBe(true)
      expect(svg.attributes('style'), name).toContain('--dd-icon-accent: currentColor')
    }
  })
})

describe('remix 转出口', () => {
  it('覆盖主仓库与 UI 库直接引用的代表性图标', () => {
    for (const name of [
      'RiAddLine',
      'RiArrowLeftDoubleLine',
      'RiArrowRightDoubleLine',
      'RiFlaskLine',
      'RiLayoutLine',
      'RiListOrdered2',
      'RiPushpinFill',
      'RiPushpinLine',
      'RiSearchLine',
      'RiSettings3Line'
    ] as const) {
      expect(Remix[name], name).toBeTruthy()
    }
  })
})
