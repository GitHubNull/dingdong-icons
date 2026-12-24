# dingdong-icons

叮咚生态共享图标库（Vue 3 + TypeScript），从 `dingdong-ui` 抽离独立发布。

- **DdIcon**：433 个 `dd-*` 自定义图标（线性 + 实心各 433 个），分 Nav 15 / Plugin 20 / Domain 25 / State 9 / UI 113 / Security 48 / Network 45 / Codec 37 / Widget 33 / Platform 22 / Zodiac 36 / Shanhaijing 30 十二组，支持 `size`、`variant="line | solid"`、`density` 七档继承与 `--dd-icon-accent` 点缀色覆盖。
  - `UI` 组为 `dingdong-ui` 与 `rustDingdong` 现有依赖图标盘点去重后收编的通用图标（映射见 [`docs/icon-dedupe-map.md`](docs/icon-dedupe-map.md)）。
  - `Security / Network / Codec / Widget / Platform` 五组为面向主应用攻防、协议、编解码、工程化演进与组件库高级场景前瞻推演的储备图标（目录见 [`docs/icon-roadmap-catalog.md`](docs/icon-roadmap-catalog.md)）。
  - `Zodiac / Shanhaijing` 两组为十二生肖（12×3 气质）与山海经角色（10×3 气质）主题图标，白描流水线产出、0.25 线宽，点缀为琥珀眼（目录见 [`docs/icon-roadmap-catalog.md`](docs/icon-roadmap-catalog.md)）。
- **字符串解析**：`resolveFasIcon` 兼容 `fas fa-xxx`、短名 `xxx` 与 `dd-*`，其中历史 `fas` 映射优先指向 `dd-*` 单色兼容组件，尚无语义等价的条目暂保留 RemixIcon（见 [`docs/icon-gap-list.md`](docs/icon-gap-list.md)）；`feedbackIconMap` 提供 success/info/warning/error 语义图标（全部为 `dd-*` 单色兼容组件）。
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

- 根导出：`DdIcon`、`DdIconName`、`DD_ICON_NAMES`、`DD_ICON_NAME_SET`、`isDdIconName`、`DD_ICON_INNER`、`DD_ICON_SOLID_INNER`、`DD_ICON_NAMES_NAV/PLUGIN/DOMAIN/STATE/UI/SECURITY/NETWORK/CODEC/WIDGET/PLATFORM/ZODIAC/SHANHAIJING`（及对应 `DdIconName*` 联合类型）、`ddIconComponent`、`ddMonoIconComponent`、`DdIconComponentOptions`、`resolveFasIcon`、`feedbackIconMap`、`fasIconMap`、`DENSITY_KEY`、`ControlDensity`。
- 源码发布：SVG 已在发布前编译为纯 TS 字符串表（`src/generated/iconInner.ts`），运行时不依赖 `import.meta.glob` 或 `?raw`，无需 `optimizeDeps.exclude`。
- 点缀色：SVG 内开放描边用 `class="dd-accent"`，闭合圆点/色块用 `class="dd-accent dd-accent-fill"`（线实均为实心填充），默认 `#f59e0b`，可在祖先元素设置 `--dd-icon-accent` 覆盖。单一点缀圆若与主体圆同为“线性空心圆环 ↔ 实心同外径圆点”（如 `dd-share`），按圆心一致且线性外半径 `r + stroke-width/2` 等于实心半径校验。`dd-check`、`dd-plus`、`dd-chevron-*` 等整枚由点缀构成的简单符号，状态色需同步设置 `--dd-icon-accent`（可设为 `currentColor` 跟随 `color`，或指定状态色），仅修改 `color` 不会覆盖默认琥珀色。`DdIcon` 支持 `accent="inherit"`（等同 `--dd-icon-accent: currentColor`）或任意 CSS 颜色；`ddMonoIconComponent(name)` 预置单色跟随 `currentColor` 且未传 `size` 时默认 24px（对齐 RemixIcon 默认尺寸，不受 `density` 影响），供自 RemixIcon 迁移的调用点复用。

## 维护

```bash
pnpm icons:generate   # 修改 assets/icons 后重新生成 src/generated/iconInner.ts
pnpm icons:check      # 校验 SVG 规范、线实对应、主体圆外径、实心多边形退化、点缀 IoU、清单与生成物同步，并输出 tmp/icon-preview.html
pnpm icons:review     # 生成 tmp/icon-review.html 质量评审页（放大网格、深浅底、24/16px 实尺寸、?icon=<name> 512px 细节、中心偏移/线实比/像素 IoU）
pnpm type-check
pnpm test
pnpm pack
```

新增/修改图标须保持线性版与 `solid/` 一一对应，无内联颜色，并登记到 `src/ddIconNames*.ts` 之一（Nav/Plugin/Domain/State/UI/Security/Network/Codec/Widget/Platform/Zodiac/Shanhaijing；其中 Plugin 组与后端 `UI_ICONS` 白名单对应，其余 `dd-*` 由前端注册表直接解析）。

## 发布

推送 `v*` tag 触发 CI，通过 npm Trusted Publishing（OIDC）自动发布，无需 `NPM_TOKEN`：

```bash
git tag v0.1.0
git push origin main --tags
```

前提：npm 包设置的 Trusted Publisher 已绑定 `GitHubNull/dingdong-icons` 与 workflow `ci.yml`（允许 `npm publish`）。

## 文档导航

| 文档 | 适用对象 | 内容 |
|------|----------|------|
| [使用教程](docs/usage/getting-started.md) | 业务前端开发者 | 安装、`DdIcon` API、七档密度、点缀状态色、`fas` 解析、Remix 混用与 FAQ |
| [开发维护教程](docs/development/contributing-guide.md) | 人类维护者 | 环境搭建、新增/修改图标七步流程、几何陷阱、测试与发版 |
| [AI 开发维护指导教程](docs/ai/maintenance-guide.md) | AI 代理与协作者 | 基线冻结、几何工具链、光栅 QA 分流、浏览器自动化与多代理协作 |
| [AGENTS.md](AGENTS.md) | AI 编码代理 | 仓库级红线、改动边界、验收门禁与提交发版纪律 |
| [去重映射表](docs/icon-dedupe-map.md) | 维护者 | 主仓库 `RemixIcon` / `fas` 依赖到 `dd-*` 的归并对照 |
| [图标缺口清单](docs/icon-gap-list.md) | 维护者 | 尚未迁移的 RemixIcon 兜底映射与建议补充的 `dd-*` 名称 |
| [路线图目录](docs/icon-roadmap-catalog.md) | 维护者 / 产品 | 五大业务域前瞻储备图标清单 |

## 开源协议与法律声明

- 本项目基于 [MIT License](LICENSE) 开源（`Copyright (c) 2026 GitHubNull`）。
- 使用本项目即表示同意[法律免责声明](DISCLAIMER.md)，包括无担保与责任限制、第三方商标与依赖许可归属，以及安全攻防类图标仅限授权测试、防御研究与教学的合规要求。
