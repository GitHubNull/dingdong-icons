# dingdong-icons 使用教程

面向业务前端开发者的接入与使用指南。维护图标库本身请阅读[人类开发者维护教程](../development/contributing-guide.md)。

## 1. 环境要求

| 依赖 | 版本要求 | 说明 |
|------|----------|------|
| Vue | `^3.3.4` | peerDependency，使用 `<script setup>` 与 Composition API |
| `@remixicon/vue` | `^4.6.0` | peerDependency，`fas` 映射与 `dingdong-icons/remix` 依赖它 |
| Node.js | `>=18` | 仅构建期要求 |
| 构建工具 | Vite / Nuxt / Vue CLI 等 | **必须支持编译 TypeScript 与 Vue SFC** |

> **重要：源码发布形态**  
> `dingdong-icons` 直接发布 `.ts` 与 `.vue` 源码（`exports["."] = "./src/index.ts"`），未预编译为 `.js`。请在 Vite、Nuxt 或已配置 `vue-loader`/`ts-loader` 的项目中使用；**不能**在纯 Node.js 运行时中直接 `require('dingdong-icons')`。

## 2. 安装

```bash
pnpm add dingdong-icons @remixicon/vue vue
# 或 npm install dingdong-icons @remixicon/vue vue
```

如果项目使用 Vite 且遇到依赖预打包相关异常，无需配置 `optimizeDeps.exclude`（库内不依赖 `?raw` 或 `import.meta.glob`）。

## 3. 快速开始

### 3.1 局部引入（推荐，天然按需）

```vue
<script setup lang="ts">
import { DdIcon } from 'dingdong-icons'
</script>

<template>
  <DdIcon name="dd-search" />
  <DdIcon name="dd-flask" :size="20" variant="solid" />
  <DdIcon name="dd-share" :size="32" />
</template>
```

### 3.2 全局注册

```ts
import { createApp } from 'vue'
import { DdIcon } from 'dingdong-icons'
import App from './App.vue'

const app = createApp(App)
app.component('DdIcon', DdIcon)
app.mount('#app')
```

## 4. `<DdIcon>` 组件 API

### Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `name` | `DdIconName` | **必填** | 图标名，如 `'dd-search'`；有完整 TS 联合类型提示 |
| `size` | `number \| string` | 密度 `iconSize` 或 `24` | 宽高（px 数值或合法 CSS 长度，如 `20`、`'1.5em'`） |
| `variant` | `'line' \| 'solid'` | `'line'` | `line` 为 1.5 描边线性图标；`solid` 为同构实心剪影 |
| `density` | `ControlDensity` | 继承祖先或 `undefined` | 七档密度：`xxs` ~ `xxl`；显式传入 `size` 时优先用 `size` |

### 透传属性（Attrs）

组件根节点为原生 `<svg>`，`class`、`style`、`color`、`aria-*`、`data-*` 等属性会自动透传：

```vue
<template>
  <!-- currentColor 跟随文本颜色 -->
  <DdIcon name="dd-settings" class="text-slate-500 hover:text-slate-900" :size="18" />
  <DdIcon name="dd-delete" color="#dc2626" :size="18" />
</template>
```

> 组件默认带 `aria-hidden="true"`。若图标按钮无可见文字，请在按钮元素上添加 `aria-label`。

## 5. 线性与实心变体

- **`line`（默认）**：与 RemixIcon 的 `-line` 风格一致，适合表格、工具条、表单等高频界面。
- **`solid`**：实心剪影，适合选中态、强调状态、空态或深色底高对比场景。

```vue
<DdIcon name="dd-flask" variant="line" :size="24" />
<DdIcon name="dd-flask" variant="solid" :size="24" />
```

## 6. 七档密度（Control Density）

当不显式传 `size` 时，图标尺寸按以下优先级决定：**`props.size` → `props.density` → 祖先 `DENSITY_KEY` → `24`**。

| 密度 | `xxs` | `xs` | `sm` | `md` | `lg` | `xl` | `xxl` |
|------|-------|------|------|------|------|------|-------|
| `iconSize` (px) | 12 | 14 | 16 | 20 | 24 | 28 | 32 |
| `minHeight` (px) | 24 | 28 | 32 | 36 | 40 | 44 | 48 |
| `rowHeight` (px) | 32 | 44 | 44 | 64 | 76 | 76 | 100 |

在页面或面板根部统一注入密度，子树内所有 `DdIcon` 自动继承：

```vue
<script setup lang="ts">
import { computed, provide, ref } from 'vue'
import { DENSITY_KEY, type ControlDensity } from 'dingdong-icons'

const density = ref<ControlDensity>('sm')
provide(DENSITY_KEY, computed(() => density.value))
</script>

<template>
  <section>
    <DdIcon name="dd-filter" /> <!-- 16px（sm） -->
    <DdIcon name="dd-filter" :size="24" /> <!-- 24px（显式 size 优先） -->
    <DdIcon name="dd-filter" density="xl" /> <!-- 28px（局部覆盖） -->
  </section>
</template>
```

> 底层使用 `Symbol.for('dingdong.density')` 作为注入键，即使依赖被 Vite 预打包为不同模块实例，`provide/inject` 依然共享同一 key。

## 7. 品牌点缀色与状态色

每个 `dd-*` 图标都带有一处或多处品牌点缀（`.dd-accent`），默认颜色为琥珀色 `#f59e0b`，可通过 CSS 变量 `--dd-icon-accent` 覆盖。

### 7.1 普通图标：只改 `--dd-icon-accent`

```vue
<template>
  <!-- 烧瓶液体变为蓝色 -->
  <DdIcon name="dd-flask" variant="solid" style="--dd-icon-accent: #3b82f6; color: #1e293b" />
</template>
```

### 7.2 纯点缀符号：必须同步设置 `--dd-icon-accent`

`dd-check`、`dd-close`、`dd-plus`、`dd-minus`、`dd-more`、`dd-chevron-*` 等符号**整枚由点缀路径构成**，其颜色由 `--dd-icon-accent` 决定，**仅修改 `color` 不会变色**：

```vue
<template>
  <!-- 正确：--dd-icon-accent 控制符号颜色；color 同步控制外围文字 -->
  <span style="color: #16a34a">
    <DdIcon name="dd-check" style="--dd-icon-accent: currentColor" /> 操作成功
  </span>
  <span style="color: #dc2626">
    <DdIcon name="dd-close" style="--dd-icon-accent: currentColor" /> 校验失败
  </span>
</template>
```

> **无障碍提示**：禁用或加载状态的按钮请勿直接对整颗按钮设置过低 `opacity`，以免图标与点缀色对比度跌破 3:1；建议单独设置禁用态前景色。

## 8. 字符串图标解析（兼容历史 `fas` 与动态图标）

### 8.1 `resolveFasIcon(name)`

支持三种输入，返回 Vue `Component`，未知名称返回 `null`：

1. `dd-*` 名称：如 `'dd-flask'`（内部经 `isDdIconName` 校验并调用 `ddIconComponent`）
2. 完整 FA 类名：如 `'fas fa-search'`
3. 短名：如 `'search'`（自动补全为 `'fas fa-search'`）

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { resolveFasIcon } from 'dingdong-icons'

const props = defineProps<{ icon?: string }>()
const iconComponent = computed(() => resolveFasIcon(props.icon))
</script>

<template>
  <component :is="iconComponent" v-if="iconComponent" :size="16" />
  <span v-else>未知图标</span>
</template>
```

### 8.2 `ddIconComponent(name)`、`ddMonoIconComponent(name)` 与 `feedbackIconMap`

- `ddIconComponent('dd-share', options?)`：将名称包装为带缓存的 Vue 组件，自动透传 `size`、`variant`、`density`、`class` 等 attrs；`options` 支持 `{ accent, defaultSize, variant }`，显式 attrs 会覆盖选项默认值。
- `ddMonoIconComponent('dd-share', options?)`：单色兼容组件——点缀色跟随 `currentColor`，未传 `size` 时默认 24px（对齐 RemixIcon 默认尺寸且不受外层 `density` 影响），供自 RemixIcon 迁移或需要单色图标的调用点使用。
- `DdIcon` 的 `accent` prop：`'inherit'` 跟随 `currentColor`，省略/`'theme'` 保持主题琥珀，也可传任意 CSS 颜色。
- `feedbackIconMap`：内置 `success`、`info`、`warning`、`error` 四种反馈语义，全部为 `dd-*` 单色兼容组件（`dd-check-circle` / `dd-info` / `dd-warning` / `dd-close-circle`）。
- `fasIconMap` 91 条历史映射中 83 条已指向 `dd-*`；其余 8 条保留 RemixIcon，见 [`../icon-gap-list.md`](../icon-gap-list.md)。

```ts
import { ddIconComponent, feedbackIconMap } from 'dingdong-icons'

const ShareIcon = ddIconComponent('dd-share')
const SuccessIcon = feedbackIconMap.success
```

## 9. 与 RemixIcon 混用

需要直接使用 RemixIcon 时，从 `dingdong-icons/remix` 导入，确保与库内 `@remixicon/vue` 版本一致：

```vue
<script setup lang="ts">
import { DdIcon } from 'dingdong-icons'
import { RiSearchLine } from 'dingdong-icons/remix'
</script>

<template>
  <DdIcon name="dd-flask" :size="18" />
  <RiSearchLine size="18" />
</template>
```

## 10. TypeScript 与分组清单

```ts
import {
  DD_ICON_NAMES,
  DD_ICON_NAMES_UI,
  DD_ICON_NAMES_SECURITY,
  isDdIconName,
  type DdIconName,
  type DdIconNameUi
} from 'dingdong-icons'

const name: DdIconName = 'dd-fuzz' // 拼错会触发 TS 编译错误
if (typeof raw === 'string' && isDdIconName(raw)) {
  // raw 在此收窄为 DdIconName
}
```

| 分组常量 | 类型 | 数量 | 用途 |
|----------|------|------|------|
| `DD_ICON_NAMES_NAV` | `DdIconNameNav` | 15 | 主模块导航 |
| `DD_ICON_NAMES_PLUGIN` | `DdIconNamePlugin` | 20 | 插件体系（对应后端 `UI_ICONS` 白名单） |
| `DD_ICON_NAMES_DOMAIN` | `DdIconNameDomain` | 25 | 通用业务域 |
| `DD_ICON_NAMES_STATE` | `DdIconNameState` | 9 | 状态反馈 |
| `DD_ICON_NAMES_UI` | `DdIconNameUi` | 113 | 主仓库收编的通用 UI 图标（见[去重映射](../icon-dedupe-map.md)） |
| `DD_ICON_NAMES_SECURITY` | `DdIconNameSecurity` | 48 | 攻防安全（见[路线图目录](../icon-roadmap-catalog.md)） |
| `DD_ICON_NAMES_NETWORK` | `DdIconNameNetwork` | 45 | 协议与网络 |
| `DD_ICON_NAMES_CODEC` | `DdIconNameCodec` | 37 | 编解码与数据视图 |
| `DD_ICON_NAMES_WIDGET` | `DdIconNameWidget` | 33 | 高级组件与布局 |
| `DD_ICON_NAMES_PLATFORM` | `DdIconNamePlatform` | 22 | 工程与自动化平台 |
| `DD_ICON_NAMES_ZODIAC` | `DdIconNameZodiac` | 36 | 十二生肖主题（12 × 严肃/可爱/优雅三气质） |
| `DD_ICON_NAMES_SHANHAIJING` | `DdIconNameShanhaijing` | 30 | 山海经角色主题（10 × 三气质，`dd-sjh-<拼音>`） |

## 11. 直接使用原始 SVG

如需在 HTML 原型、文档或第三方图标工具中使用原始 SVG，可通过子路径访问：

```ts
import searchLineSvg from 'dingdong-icons/assets/icons/dd-search.svg?raw'
import searchSolidSvg from 'dingdong-icons/assets/icons/solid/dd-search.svg?raw'
```

## 12. 常见问题（FAQ）

1. **修改 `color` 后 `dd-check` 没变颜色？**  
   `dd-check` 是纯点缀符号，请设置 `style="--dd-icon-accent: currentColor"`，或显式指定 `--dd-icon-accent`。
2. **TypeScript 提示 `Type '"dd-xxx"' is not assignable to type 'DdIconName'`？**  
   该图标不存在或名称拼写有误；先运行 `isDdIconName` 或查阅全库清单。新增图标需由库维护者发布新版本。
3. **Node.js / 纯 JS 脚本里 `import { DD_ICON_NAMES } from 'dingdong-icons'` 报错？**  
   本包发布的是 TS 源码，请在支持 TS 的运行器（如 `tsx`、`vite-node`）或前端构建工具中执行。
4. **升级同版本号本地 tgz 后页面没变化？**  
   删除消费方项目的 `node_modules/.vite` 缓存并重启 dev server。
5. **如何预览全部 433 个图标？**  
   在图标库仓库运行 `pnpm icons:review`，用浏览器打开生成的 `tmp/icon-review.html`。
