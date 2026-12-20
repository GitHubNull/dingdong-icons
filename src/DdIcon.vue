<script setup lang="ts">
import { computed } from 'vue'
import { useDdIconDensity, type ControlDensity } from './density'
import { DD_ICON_INNER, DD_ICON_SOLID_INNER, type DdIconName } from './registry'

const props = withDefaults(
  defineProps<{
    name: DdIconName
    size?: number | string
    density?: ControlDensity
    /** line=线性（默认，RemixIcon 兼容）；solid=实心剪影 */
    variant?: 'line' | 'solid'
    /** 点缀色覆盖：'inherit' → currentColor；省略/theme 保持主题默认；也可传任意 CSS 颜色 */
    accent?: string
  }>(),
  { variant: 'line' }
)

const { tokens, densityStyle } = useDdIconDensity(() => props.density, 'dd-icon')
const effectiveSize = computed(() => props.size ?? tokens.value?.iconSize ?? 24)

const effectiveAccent = computed(() => {
  if (!props.accent || props.accent === 'theme') return undefined
  return props.accent === 'inherit' ? 'currentColor' : props.accent
})

const svgStyle = computed(() => {
  const style: Record<string, string> = { ...densityStyle.value }
  if (effectiveAccent.value) style['--dd-icon-accent'] = effectiveAccent.value
  return style
})

const inner = computed(
  () =>
    (props.variant === 'solid' ? DD_ICON_SOLID_INNER[props.name] : DD_ICON_INNER[props.name]) ?? ''
)
</script>

<template>
  <svg
    v-if="variant === 'solid'"
    class="dd-icon dd-icon--solid"
    :width="effectiveSize"
    :height="effectiveSize"
    :style="svgStyle"
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    v-html="inner"
  />
  <svg
    v-else
    class="dd-icon"
    :width="effectiveSize"
    :height="effectiveSize"
    :style="svgStyle"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    v-html="inner"
  />
</template>

<style scoped>
.dd-icon {
  display: inline-block;
  vertical-align: middle;
  flex-shrink: 0;
}

/* 线性版品牌点缀段（默认琥珀，可用 --dd-icon-accent 覆盖），开放路径用 dd-accent，闭合圆点/色块用 dd-accent dd-accent-fill */
.dd-icon:not(.dd-icon--solid) :deep(.dd-accent) {
  stroke: var(--dd-icon-accent, #f59e0b);
}

.dd-icon:not(.dd-icon--solid) :deep(.dd-accent-fill) {
  fill: var(--dd-icon-accent, #f59e0b);
  stroke: none;
}

/* 实心版点缀段为填充色块 */
.dd-icon--solid :deep(.dd-accent) {
  fill: var(--dd-icon-accent, #f59e0b);
  stroke: none;
}
</style>
