# dingdong-icons

叮咚生态共享图标库（Vue 3 + TypeScript），从 `dingdong-ui` 抽离独立发布。

- **DdIcon**：365 个 `dd-*` 自定义图标（线性 + 实心各 365 个），分 Nav 15 / Plugin 20 / Domain 25 / State 9 / UI 111 / Security 48 / Network 45 / Codec 37 / Widget 33 / Platform 22 十组，支持 `size`、`variant="line | solid"`、`density` 七档继承与 `--dd-icon-accent` 点缀色覆盖。
  - `UI` 组为 `dingdong-ui` 与 `rustDingdong` 现有依赖图标盘点去重后收编的通用图标（映射见 [`docs/icon-dedupe-map.md`](docs/icon-dedupe-map.md)）。
  - `Security / Network / Codec / Widget / Platform` 五组为面向主应用攻防、协议、编解码、工程化演进与组件库高级场景前瞻推演的储备图标（目录见 [`docs/icon-roadmap-catalog.md`](docs/icon-roadmap-catalog.md)）。
- **字符串解析**：`resolveFasIcon` 兼容 `fas fa-xxx`、短名 `xxx` 与 `dd-*`；`feedbackIconMap` 提供 success/info/warning/error 语义图标。
- **RemixIcon**：继续以 `@remixicon/vue` 为 peerDependency，并可通过 `dingdong-icons/remix` 统一导入。

## 安装

```bash
pnpm add dingdong-icons vue @remixicon/vue
```

## 使用

```vue
<script setup lang="ts">
import { DdIcon, resolveFasIcon, DD_ICON_NAMES } from 'dingdong-icons'
import { RiSearchLine } from 'dingdong-icons/remix'
</script>

<template>
  <DdIcon name="dd-proxy" :size="20" />
  <DdIcon name="dd-pipeline" variant="solid" density="sm" />
</template>
```

- 根导出：`DdIcon`、`DdIconName`、`DD_ICON_NAMES`、`DD_ICON_NAME_SET`、`isDdIconName`、`DD_ICON_INNER`、`DD_ICON_SOLID_INNER`、`DD_ICON_NAMES_NAV/PLUGIN/DOMAIN/STATE/UI/SECURITY/NETWORK/CODEC/WIDGET/PLATFORM`（及对应 `DdIconName*` 联合类型）、`ddIconComponent`、`resolveFasIcon`、`feedbackIconMap`、`fasIconMap`、`DENSITY_KEY`、`ControlDensity`。
- 源码发布：SVG 已在发布前编译为纯 TS 字符串表（`src/generated/iconInner.ts`），运行时不依赖 `import.meta.glob` 或 `?raw`，无需 `optimizeDeps.exclude`。
- 点缀色：SVG 内开放描边用 `class="dd-accent"`，闭合圆点/色块用 `class="dd-accent dd-accent-fill"`（线实均为实心填充），默认 `#f59e0b`，可在祖先元素设置 `--dd-icon-accent` 覆盖。单一点缀圆若与主体圆同为“线性空心圆环 ↔ 实心同外径圆点”（如 `dd-share`），按圆心一致且线性外半径 `r + stroke-width/2` 等于实心半径校验。`dd-check`、`dd-plus`、`dd-chevron-*` 等整枚由点缀构成的简单符号，状态色需同步设置 `--dd-icon-accent`（可设为 `currentColor` 跟随 `color`，或指定状态色），仅修改 `color` 不会覆盖默认琥珀色。

## 维护

```bash
pnpm icons:generate   # 修改 assets/icons 后重新生成 src/generated/iconInner.ts
pnpm icons:check      # 校验 SVG 规范、线实对应、主体圆外径、实心多边形退化、点缀 IoU、清单与生成物同步，并输出 tmp/icon-preview.html
pnpm icons:review     # 生成 tmp/icon-review.html 质量评审页（放大网格、深浅底、24/16px 实尺寸、?icon=<name> 512px 细节、中心偏移/线实比/像素 IoU）
pnpm type-check
pnpm test
pnpm pack
```

新增/修改图标须保持线性版与 `solid/` 一一对应，无内联颜色，并登记到 `src/ddIconNames*.ts` 之一（Nav/Plugin/Domain/State/UI/Security/Network/Codec/Widget/Platform；其中 Plugin 组与后端 `UI_ICONS` 白名单对应，其余 `dd-*` 由前端注册表直接解析）。

## 发布

推送 `v*` tag 触发 CI，通过 npm Trusted Publishing（OIDC）自动发布，无需 `NPM_TOKEN`：

```bash
git tag v0.1.0
git push origin main --tags
```

前提：npm 包设置的 Trusted Publisher 已绑定 `GitHubNull/dingdong-icons` 与 workflow `ci.yml`（允许 `npm publish`）。
