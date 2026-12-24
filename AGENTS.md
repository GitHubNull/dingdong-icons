# AGENTS.md — AI 代理工作规范

本文件面向在本仓库工作的 AI 编码代理（Qoder、Claude Code、Cursor 等）。人类开发者请阅读 [`docs/development/contributing-guide.md`](docs/development/contributing-guide.md)，AI 专项操作手册见 [`docs/ai/maintenance-guide.md`](docs/ai/maintenance-guide.md)。

## 1. 项目定位与技术形态

- **名称**：`dingdong-icons`（叮咚生态共享图标库，Vue 3 + TypeScript）。
- **发布形态**：**纯 TS / Vue SFC 源码发布**（`exports["."] = "./src/index.ts"`），运行时不依赖 `import.meta.glob` 或 `?raw`；消费方必须使用支持 Vue SFC + TS 的构建器（如 Vite、Nuxt）。
- **当前规模**：433 个 `dd-*` 图标 ×（线性 + 实心），分为 12 个清单组（Nav 15 / Plugin 20 / Domain 25 / State 9 / UI 113 / Security 48 / Network 45 / Codec 37 / Widget 33 / Platform 22 / Zodiac 36 / Shanhaijing 30）。
- **配套导出**：`DdIcon` 组件、七档密度（`density.ts`）、`fas` 字符串解析（`fasIconMap.ts`）、`dingdong-icons/remix` 统一导出。

## 2. 常用命令（必须先跑通再汇报）

```bash
pnpm install --frozen-lockfile
pnpm icons:generate   # 修改 assets/icons 后重新生成 src/generated/iconInner.ts
pnpm icons:check      # 静态门禁 + 生成 tmp/icon-preview.html
pnpm icons:review     # 生成光栅化评审页 tmp/icon-review.html（支持 ?icon=<name>）
pnpm type-check       # vue-tsc --noEmit
pnpm test             # vitest run
pnpm pack             # 触发 prepack 校验并打出 tgz（*.tgz 已被 gitignore）
```

## 3. 目录与改动边界

| 路径 | 说明 | 改动约束 |
|------|------|----------|
| `assets/icons/dd-*.svg` | 线性图标源文件 | 按任务修改；未点名的既有跟踪图标**禁止顺手改动** |
| `assets/icons/solid/dd-*.svg` | 实心图标源文件 | 必须与线性版一一配对、同构派生 |
| `src/ddIconNames*.ts` | 12 个业务分组清单 | 新增图标须登记进唯一分组，禁止跨组重复 |
| `src/generated/iconInner.ts` | 自动生成的内层 SVG 字符串表 | **禁止手改**，只能由 `pnpm icons:generate` 生成 |
| `src/DdIcon.vue`、`src/density.ts` | 组件与密度逻辑 | 修改需同步单测与使用教程 |
| `scripts/*.mjs` | 生成、几何、门禁、评审脚本 | 放宽规则必须有明确几何依据，禁止为过门禁而削弱校验 |
| `docs/` | 教程、映射、缺口清单与路线图 | 结构/API/流程变更须同步对应文档与链接；残留 RemixIcon 兜底登记在 `docs/icon-gap-list.md` |

**白名单红线**：`DD_ICON_NAMES_PLUGIN`（`src/ddIconNamesPlugin.ts`）与后端 `UI_ICONS` 白名单一一对应。未经用户明确要求，**不得增删或重命名 Plugin 组图标**；其余分组的 `dd-*` 由前端注册表直接解析。

## 4. SVG 几何与点缀契约（Non-negotiables）

1. **画布与根属性**：
   - 统一 `viewBox="0 0 24 24"`，文件名单行 kebab-case：`dd-<kebab>.svg`。
   - 线性根节点：`fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"`。
   - 实心根节点：`fill="currentColor"`。
   - 禁止任何内联颜色（`#hex`、`rgb()`、命名色），点缀只能通过 `class` 声明。
2. **线实同构（Line/Solid Parity）**：
   - 实心必须由线性中心线或外轮廓**精确派生**，禁止线实各画一套或“线实同图充数”。
   - 开放中心线：用 `strokeOutline(1.5, d)` 展开为圆头圆角填充轮廓。
   - 闭合主体：线性外沿 = 中心线 `+stroke-width/2`；`evenodd` 切槽不得延伸出主体外壁（否则产生反向凸耳）。
   - 空心主体圆：线性 `<circle>` 外半径 `r + stroke-width/2` 必须等于实心填充圆半径（误差 ≤0.05）。
   - 自交或急折返曲线禁止直接 `strokeOutline`，应拆分为互不相交的子路径或使用 Lucide 等可靠拓扑。
3. **品牌点缀（`.dd-accent`）**：
   - 默认色 `var(--dd-icon-accent, #f59e0b)`；点缀必须是真实结构/功能件（液体、套袖、链环、标签牌等），禁止悬浮点、孤立菱形、复制星星。
   - 线性开放描边：`<path class="dd-accent" d="..."/>`。
   - 线性闭合圆点/色块：`<path|circle class="dd-accent dd-accent-fill" .../>`（`fill` 点缀色、`stroke:none`）。
   - 实心点缀：`<path|circle class="dd-accent" .../>`，**禁止 `fill="none"`**（会被 `stroke:none` 吞掉）。
   - 线实点缀数量必须一致，共用同一 `d` 或同一圆参数，光栅化 `accentIoU ≥ 0.95`。
   - **单一点缀圆例外**：当整枚图标仅有 1 处点缀圆，且为“线性空心圆环 ↔ 实心同外径圆点”（如 `dd-share`）时，按圆心一致且 `r_line + stroke-width/2 = r_solid` 校验，豁免面积 IoU；多点缀图标不适用。
   - 镂空/多子路径色块使用 `fill-rule="evenodd"`。
4. **语义与方向约定**：
   - 先查主仓库真实业务调用再命名/改图，不拿同库图标改两笔凑数，避免近义撞车。
   - **导入 = ↑，导出 = ↓**；二元开关、清除 × 等遵循主项目 UI 规范。
   - 箭头杆件需按 Chevron 内凹接头内收，避免实心深色端帽外露。

## 5. 标准工作流（修改图标的 6 步闭环）

1. **冻结基线**：运行 `git status` 与 `git ls-files -- <file>`，区分“本轮新增（`??`）”与“既有跟踪（`M`/已提交）”文件。
2. **编辑线实 SVG**：使用 `Edit`/`Write` 修改 `assets/icons/` 与 `assets/icons/solid/`。
3. **串行重新生成**：`Edit` 完成后，单独运行 `pnpm icons:generate`。
4. **静态门禁**：`pnpm icons:check` + `pnpm type-check` + `pnpm test` + `git diff --check`。
5. **浏览器多尺寸验收**：
   - 使用 Chrome DevTools MCP **隔离上下文**（如 `isolatedContext: "icon-audit"`），不占用用户日常浏览器标签。
   - 改后强制刷新（`ignoreCache: true`，必要时 URL 加 `?v=` 时间戳防 `file://` 合成缓存）。
   - 核对 `tmp/icon-review.html?icon=<name>` 的 512px 网格细节，以及浅/深底下 96px、24px、16px 实尺寸。
   - 对 QA 指标（`dx/dy > 0.5`、线实比、`sameLook`、`outlier`）做目检分流，不盲目为消提示破坏几何契约。
6. **如实汇报**：区分“已验证 / 未验证 / 设计如此 / 平台限制”，保留评审页供用户复核。

## 6. 提交与发版纪律

- **未经用户明确指令，绝不执行 `git commit`、`git push`、`git tag` 或发布**；`commit ≠ push ≠ tag ≠ release`。
- 暂存时按文件名精确 `git add`，排除 `*.log`、`*.tmp`、截图、`*.tgz`、`tmp/*`、`node_modules/`、`dist/`。
- 发版前确保 `package.json`、`CHANGELOG.md`（Keep a Changelog）、git tag 三者版本完全一致；打 **annotated tag**（`git tag -a vX.Y.Z -m "Release vX.Y.Z"`）。
- 推送 `main` 与 `v*` tag 会触发 `.github/workflows/ci.yml`：`verify`（check/type-check/test/pack）通过后由 `publish` 通过 npm Trusted Publishing（OIDC）公开发布。
- 发布后必须核对 GitHub Actions 日志与 `https://registry.npmjs.org/dingdong-icons` 的 `dist-tags.latest` 及 `shasum`；注意国内镜像（如 `registry.npmmirror.com`）同步有数分钟延迟。

---

## English Quick Contract

- **Source-only package**: ships raw `.ts` and `.vue` SFCs; consumers need a Vue 3 + TypeScript bundler (Vite/Nuxt).
- **Never hand-edit** `src/generated/iconInner.ts`; regenerate with `pnpm icons:generate` after any SVG edit.
- **Do not touch** existing tracked icons or `DD_ICON_NAMES_PLUGIN` (mirrors backend `UI_ICONS`) unless explicitly requested.
- **24×24 grid**: line = `fill="none" stroke="currentColor" stroke-width="1.5"` round caps/joins; solid = `fill="currentColor"`; no inline colors.
- **Derived parity**: solid geometry must derive from the same centerline/outline as line (`strokeOutline`, outward offset, or matching outer circle radius `r + sw/2`).
- **Accents**: use `.dd-accent` (open stroke / solid fill) and `.dd-accent dd-accent-fill` (closed line shapes); solid accents must never use `fill="none"`; paired accent IoU must be `≥ 0.95` (single outer-aligned hollow-ring/solid-dot accent circles exempt).
- **Semantics**: import = `↑`, export = `↓`; accents must represent real structural/functional parts.
- **Verification**: run `pnpm icons:check`, `pnpm type-check`, `pnpm test`, and visually inspect 512px + 16/24px in an isolated browser context.
- **Release**: never commit, push, tag, or publish without explicit user approval; keep `package.json`, `CHANGELOG.md`, and annotated tag `vX.Y.Z` in sync.
