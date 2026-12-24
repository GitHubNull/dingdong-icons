// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { defineComponent, h, ref } from 'vue'
import { describe, expect, it, vi } from 'vitest'

import DdIcon from '@/DdIcon.vue'
import { DENSITY_KEY, useDdIconDensity, type ControlDensity } from '@/density'
import { ddIconComponent, ddMonoIconComponent } from '@/ddIconComponent'
import {
  DD_ICON_INNER,
  DD_ICON_NAMES,
  DD_ICON_NAME_SET,
  DD_ICON_SOLID_INNER,
  isDdIconName
} from '@/registry'
import { DD_ICON_NAMES_NAV } from '@/ddIconNamesNav'
import { DD_ICON_NAMES_PLUGIN } from '@/ddIconNamesPlugin'
import { DD_ICON_NAMES_DOMAIN } from '@/ddIconNamesDomain'
import { DD_ICON_NAMES_STATE } from '@/ddIconNamesState'
import { DD_ICON_NAMES_UI } from '@/ddIconNamesUi'
import { DD_ICON_NAMES_SECURITY } from '@/ddIconNamesSecurity'
import { DD_ICON_NAMES_NETWORK } from '@/ddIconNamesNetwork'
import { DD_ICON_NAMES_CODEC } from '@/ddIconNamesCodec'
import { DD_ICON_NAMES_WIDGET } from '@/ddIconNamesWidget'
import { DD_ICON_NAMES_PLATFORM } from '@/ddIconNamesPlatform'
import { DD_ICON_NAMES_ZODIAC } from '@/ddIconNamesZodiac'
import { DD_ICON_NAMES_SHANHAIJING } from '@/ddIconNamesShanhaijing'

vi.mock('vue', async () => {
  const { createRequire } = await import('node:module')
  return createRequire(import.meta.url)('vue') as typeof import('vue')
})

describe('DdIcon 注册表', () => {
  it('联合类型由十二类清单组装且全局唯一（433 个）', () => {
    const all = [
      ...DD_ICON_NAMES_NAV,
      ...DD_ICON_NAMES_PLUGIN,
      ...DD_ICON_NAMES_DOMAIN,
      ...DD_ICON_NAMES_STATE,
      ...DD_ICON_NAMES_UI,
      ...DD_ICON_NAMES_SECURITY,
      ...DD_ICON_NAMES_NETWORK,
      ...DD_ICON_NAMES_CODEC,
      ...DD_ICON_NAMES_WIDGET,
      ...DD_ICON_NAMES_PLATFORM,
      ...DD_ICON_NAMES_ZODIAC,
      ...DD_ICON_NAMES_SHANHAIJING
    ]
    expect(DD_ICON_NAMES).toHaveLength(433)
    expect([...DD_ICON_NAMES]).toEqual(all)
    expect(new Set(all).size).toBe(all.length)
  })

  it('覆盖主仓库依赖收编的通用 UI 图标', () => {
    for (const name of [
      'dd-arrow-up',
      'dd-chevron-right',
      'dd-sort-asc',
      'dd-check',
      'dd-close',
      'dd-plus',
      'dd-delete',
      'dd-edit',
      'dd-copy',
      'dd-download',
      'dd-upload',
      'dd-refresh',
      'dd-search',
      'dd-filter',
      'dd-file-text',
      'dd-calendar',
      'dd-clock',
      'dd-flask',
      'dd-user',
      'dd-warning'
    ] as const) {
      expect(isDdIconName(name), name).toBe(true)
    }
    expect([...DD_ICON_NAMES_UI].every((name) => DD_ICON_NAME_SET.has(name))).toBe(true)
  })

  it('覆盖主仓库导航独有图标与 UI 库空态图标', () => {
    for (const name of [
      'dd-authz',
      'dd-environment',
      'dd-pipeline',
      'dd-session',
      'dd-empty-box',
      'dd-empty-search',
      'dd-empty-filter',
      'dd-empty-log',
      'dd-empty-error'
    ] as const) {
      expect(isDdIconName(name), name).toBe(true)
    }
  })

  it('覆盖按业务域前置规划的五个新分组（185 个）', () => {
    expect(DD_ICON_NAMES_SECURITY).toHaveLength(48)
    expect(DD_ICON_NAMES_NETWORK).toHaveLength(45)
    expect(DD_ICON_NAMES_CODEC).toHaveLength(37)
    expect(DD_ICON_NAMES_WIDGET).toHaveLength(33)
    expect(DD_ICON_NAMES_PLATFORM).toHaveLength(22)
    for (const name of [
      'dd-payload',
      'dd-role-matrix',
      'dd-severity-critical',
      'dd-graphql',
      'dd-http-request',
      'dd-ca-install',
      'dd-ws-handshake',
      'dd-wifi',
      'dd-jwt',
      'dd-encrypt',
      'dd-diff',
      'dd-file-har',
      'dd-column-settings',
      'dd-search-regex',
      'dd-notification',
      'dd-layout-grid',
      'dd-project-new',
      'dd-variable',
      'dd-ai-assistant',
      'dd-mcp'
    ] as const) {
      expect(isDdIconName(name), name).toBe(true)
    }
  })

  it('每个登记名称都有无外壳、无内联颜色的线性/实心片段', () => {
    for (const name of DD_ICON_NAMES) {
      for (const inner of [DD_ICON_INNER[name], DD_ICON_SOLID_INNER[name]]) {
        expect(inner, name).toBeTruthy()
        expect(inner, name).not.toContain('<svg')
        expect(inner, name).not.toContain('</svg>')
        expect(inner, name).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
        expect(inner, name).not.toMatch(/rgb(a)?\(/)
      }
    }
    expect(Object.keys(DD_ICON_SOLID_INNER)).toHaveLength(DD_ICON_NAMES.length)
  })

  it('isDdIconName 只认登记名称', () => {
    expect(isDdIconName(DD_ICON_NAMES_NAV[0])).toBe(true)
    expect(isDdIconName('dd-not-exist')).toBe(false)
    expect(isDdIconName('RiSearchLine')).toBe(false)
    expect(DD_ICON_NAME_SET.size).toBe(DD_ICON_NAMES.length)
  })
})

describe('DdIcon 组件', () => {
  it('按名称渲染 24px 线性内联 SVG', () => {
    const wrapper = mount(DdIcon, { props: { name: 'dd-proxy' } })
    const svg = wrapper.find('svg')
    expect(svg.attributes('viewBox')).toBe('0 0 24 24')
    expect(svg.attributes('width')).toBe('24')
    expect(svg.attributes('stroke')).toBe('currentColor')
    expect(svg.attributes('stroke-width')).toBe('1.5')
    expect(svg.find('path').exists()).toBe(true)
  })

  it('variant=solid 渲染实心根，支持自定义尺寸与未知名兜底', () => {
    const solid = mount(DdIcon, { props: { name: 'dd-authz', variant: 'solid', size: 16 } })
    const svg = solid.find('svg.dd-icon--solid')
    expect(svg.attributes('fill')).toBe('currentColor')
    expect(svg.attributes('stroke')).toBeUndefined()
    expect(svg.attributes('width')).toBe('16')
    expect(svg.find('path').exists()).toBe(true)

    const unknown = mount(DdIcon, { props: { name: 'dd-proxy' as never } })
    expect(unknown.find('svg').exists()).toBe(true)
  })

  it('line/solid 两分支七档图形尺寸、精确 size 与动态继承', async () => {
    for (const variant of ['line', 'solid'] as const) {
      const inherited = ref<ControlDensity>()
      const local = ref<ControlDensity>()
      const size = ref<number | string>()
      const Host = defineComponent({
        setup() {
          useDdIconDensity(() => inherited.value)
          return () => h(DdIcon, {
            name: 'dd-proxy', variant, density: local.value, size: size.value,
            class: 'custom-icon', style: { color: 'red' }, 'data-icon': 'kept'
          })
        }
      })
      const wrapper = mount(Host)
      const svg = () => wrapper.find('svg')
      expect(svg().attributes('width')).toBe('24')
      for (const [index, density] of (['xxs', 'xs', 'sm', 'md', 'lg', 'xl', 'xxl'] as const).entries()) {
        inherited.value = density
        await wrapper.vm.$nextTick()
        expect(svg().attributes('width')).toBe(String([12, 14, 16, 20, 24, 28, 32][index]))
        expect(svg().attributes('density')).toBeUndefined()
      }
      local.value = 'xs'
      await wrapper.vm.$nextTick()
      expect(svg().attributes('width')).toBe('14')
      for (const exact of [24, 0, '2em']) {
        size.value = exact
        await wrapper.vm.$nextTick()
        expect(svg().attributes('width')).toBe(String(exact))
      }
      size.value = undefined
      local.value = undefined
      await wrapper.vm.$nextTick()
      expect(svg().attributes('width')).toBe('32')
      inherited.value = undefined
      await wrapper.vm.$nextTick()
      expect(svg().attributes('width')).toBe('24')
      expect(svg().classes()).toContain('custom-icon')
      expect(svg().attributes('style')).toContain('color: red')
      expect(svg().attributes('data-icon')).toBe('kept')
      wrapper.unmount()
    }
  })

  it('直接 provide DENSITY_KEY 时同样继承尺寸', () => {
    const Host = defineComponent({
      setup() {
        const { level } = useDdIconDensity(() => 'sm')
        return () => h('div', [h(DdIcon, { name: 'dd-pipeline' })])
      }
    })
    expect(mount(Host).find('svg').attributes('width')).toBe('16')
  })
})

describe('ddIconComponent 包装组件', () => {
  it('透传 size/class 并缓存实例', () => {
    const Comp = ddIconComponent('dd-settings')
    const wrapper = mount(Comp, { attrs: { size: '18', class: 'menu-icon' } })
    const svg = wrapper.find('svg.dd-icon')
    expect(svg.attributes('width')).toBe('18')
    expect(svg.classes()).toContain('menu-icon')
    expect(ddIconComponent('dd-settings')).toBe(Comp)
  })

  it('accent 选项与默认尺寸参与缓存键，attrs 可覆盖默认尺寸', () => {
    const mono = ddMonoIconComponent('dd-plus')
    expect(ddMonoIconComponent('dd-plus')).toBe(mono)
    expect(ddIconComponent('dd-plus')).not.toBe(mono)
    expect(ddMonoIconComponent('dd-plus', { variant: 'solid' })).toBe(
      ddIconComponent('dd-plus', { accent: 'inherit', defaultSize: 24, variant: 'solid' })
    )
    const svg = mount(mono, {
      attrs: { size: '14', class: 'x', style: { color: 'red' } }
    }).find('svg')
    expect(svg.attributes('width')).toBe('14')
    expect(svg.classes()).toContain('x')
    expect(svg.attributes('style')).toContain('color: red')
    expect(svg.attributes('style')).toContain('--dd-icon-accent: currentColor')
  })

  it('单色兼容组件未传 size 时默认 24px 且不受外层 density 影响', () => {
    const Host = defineComponent({
      setup() {
        useDdIconDensity(() => 'sm')
        return () => h(ddMonoIconComponent('dd-close'))
      }
    })
    const svg = mount(Host).find('svg')
    expect(svg.attributes('width')).toBe('24')
    expect(svg.attributes('style')).toContain('--dd-icon-accent: currentColor')
  })
})

describe('DdIcon accent', () => {
  it('默认不写内联点缀变量，inherit 跟随 currentColor，自定义颜色原样注入', () => {
    const def = mount(DdIcon, { props: { name: 'dd-close' } })
    expect(def.find('svg').attributes('style') ?? '').not.toContain('--dd-icon-accent')
    const inherit = mount(DdIcon, { props: { name: 'dd-close', accent: 'inherit' } })
    expect(inherit.find('svg').attributes('style')).toContain('--dd-icon-accent: currentColor')
    const custom = mount(DdIcon, { props: { name: 'dd-close', accent: '#123456' } })
    expect(custom.find('svg').attributes('style')).toContain('--dd-icon-accent: #123456')
  })
})
