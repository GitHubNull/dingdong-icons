// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { fasIconMap, feedbackIconMap, resolveFasIcon } from '@/fasIconMap'
import * as Remix from '@/remix'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

describe('resolveFasIcon', () => {
  it('兼容 fas 完整类名与短名', () => {
    expect(resolveFasIcon('fas fa-search')).toBe(Remix.RiSearchLine)
    expect(resolveFasIcon('search')).toBe(Remix.RiSearchLine)
    expect(resolveFasIcon('fas fa-edit')).toBe(Remix.RiEditLine)
    expect(resolveFasIcon('trash-alt')).toBe(Remix.RiDeleteBinLine)
    expect(resolveFasIcon('pen')).toBe(Remix.RiPencilLine)
    expect(resolveFasIcon('paste')).toBe(Remix.RiClipboardLine)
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
    expect(feedbackIconMap).toEqual({
      success: Remix.RiCheckboxCircleLine,
      info: Remix.RiInformationLine,
      warning: Remix.RiAlertLine,
      error: Remix.RiCloseCircleLine
    })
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
