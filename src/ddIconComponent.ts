import { defineComponent, h, type Component } from 'vue'
import DdIcon from './DdIcon.vue'
import type { DdIconName } from './registry'

const cache = new Map<DdIconName, Component>()

/** 将 dd-<kebab> 名称包装成 Vue 组件（透传 size/class 等 attrs），带实例缓存。 */
export function ddIconComponent(name: DdIconName): Component {
  let component = cache.get(name)
  if (!component) {
    component = defineComponent({
      name: name.replace(/(^|-)(\w)/g, (_m, _sep, c: string) => c.toUpperCase()),
      inheritAttrs: true,
      setup: (_props, { attrs }) => () => h(DdIcon, { name, ...attrs })
    })
    cache.set(name, component)
  }
  return component
}
