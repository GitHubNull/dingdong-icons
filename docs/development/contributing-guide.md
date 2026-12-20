# dingdong-icons 开发维护教程（人类开发者）

本教程面向参与 `dingdong-icons` 设计、开发与发布的工程师。如果你使用 AI 编码代理协助维护，请同时阅读 [`AGENTS.md`](../../AGENTS.md) 与 [AI 开发维护指导教程](../ai/maintenance-guide.md)。

## 1. 仓库结构

```text
dingdong-icons/
├── assets/icons/            # 线性 SVG 源文件（dd-*.svg）
│   └── solid/               # 实心 SVG 源文件（dd-*.svg）
├── scripts/
│   ├── generate-icons.mjs   # 剥外层 <svg>，生成 TS 字符串表
│   ├── svg-geometry.mjs     # 路径展平、描边展开、外等距、点缀 IoU
│   ├── check-icons.mjs      # 静态契约门禁 + tmp/icon-preview.html
│   └── review-page.mjs      # 光栅化评审页 tmp/icon-review.html
├── src/
│   ├── DdIcon.vue           # 图标组件（线/实切换、尺寸、密度、点缀色）
│   ├── registry.ts          # 组装 10 组清单、类型守卫、内层 SVG 表
│   ├── ddIconNames*.ts      # 10 个业务分组清单
│   ├── density.ts           # 七档密度 token 与 provide/inject
│   ├── fasIconMap.ts        # fas 字符串/短名/dd-* → Vue 组件
│   ├── ddIconComponent.ts   # dd-* → 带缓存的 Vue 组件包装器
│   ├── generated/           # 自动生成目录（禁止手改）
│   ├── index.ts             # 根导出
│   └── remix.ts             # 转导出 @remixicon/vue
├── test/                    # Vitest 单元测试
├── docs/                    # 教程、去重映射与路线图
├── .github/workflows/ci.yml # verify + tag 触发的 npm 发布
├── AGENTS.md                # AI 代理工作规范
├── DISCLAIMER.md            # 法律免责声明
└── LICENSE                  # MIT License
```

## 2. 环境准备

- **Node.js**：`>=18`（CI 使用 Node 24）。
- **包管理器**：`pnpm@10`（可用 `corepack enable` 启用）。
- **IDE**：VS Code + Vue - Official（Volar），关闭旧版 Vetur。

```bash
git clone https://github.com/GitHubNull/dingdong-icons.git
cd dingdong-icons
pnpm install --frozen-lockfile
```

## 3. 常用命令

| 命令 | 作用 | 产物 |
|------|------|------|
| `pnpm icons:generate` | 扫描 `assets/icons` 与 `solid/`，剥掉外层 `<svg>` 生成纯 TS 表 | `src/generated/iconInner.ts` |
| `pnpm icons:check` | 校验根属性、内联色、线实配对、圆外径、退化多边形、点缀 IoU、清单与生成物同步 | `tmp/icon-preview.html` |
| `pnpm icons:review` | 生成光栅化评审页（96px 网格 + 24/16px + 浅深底 + `?icon=` 512px） | `tmp/icon-review.html` |
| `pnpm type-check` | `vue-tsc --noEmit` 类型检查 | 无 |
| `pnpm test` | `vitest run` 单元测试 | 无 |
| `pnpm pack` | 触发 `prepack` 自动跑 `icons:check` 后打包 | `dingdong-icons-<version>.tgz` |

## 4. 新增 / 修改图标全流程

### Step 1：业务核对与命名

1. 先在主仓库（如 `dingdong-ui`、`rustDingdong`）搜索真实业务调用，确认图标的实际用途，不凭名字猜语义。
2. 检索 `assets/icons/` 是否已有同义或近义图标，避免撞车（例如分享用三圆点 `dd-share`，不要与转发箭头混淆）。
3. 文件名采用 `dd-<kebab-case>.svg`，例如 `dd-file-pdf.svg`。
4. **分组边界**：
   - `DD_ICON_NAMES_PLUGIN` 与后端 `UI_ICONS` 白名单一一对应，改动必须与后端同步评审。
   - 其余分组由前端注册表直接解析，按业务域归入唯一清单文件。

### Step 2：编写线性 SVG

- 画布固定 `viewBox="0 0 24 24"`，主体视觉边界建议落在 `2.5 ~ 21.5` 格内并水平/垂直居中。
- 根节点统一：

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
  <!-- paths / circles -->
</svg>
```

- 禁止写死颜色；同一文件内避免完全重复的子元素。
- 细杆类结构（放大镜手柄、链条、滑轨等）保持 1.5 描边，不要在 16px 下堆叠过多平行细线（间距建议 ≥1.2 格）。

### Step 3：精确派生实心 SVG

实心根节点为 `fill="currentColor"`，几何必须由线性派生，不要手估多边形：

| 线性元素 | 实心派生规则 |
|----------|--------------|
| 开放中心线（描边 1.5） | `strokeOutline(1.5, d)` 展开为圆头圆角闭合轮廓 |
| 闭合主体轮廓 | 向外等距 `+0.75`（`offsetClosedPath(0.75, d)`）后填充 |
| 空心主体 `<circle r="R">` | 同圆心 `<circle r="R + 0.75">`（外径一致） |
| 内部点缀色块 | 独立路径，禁止与深色主体混为一体导致细节隐形 |

在 Node 中直接调用几何库计算（ESM）：

```bash
node --input-type=module -e "
import { strokeOutline, offsetClosedPath, outlinePath } from './scripts/svg-geometry.mjs';
console.log(outlinePath(strokeOutline(1.5, 'M13.7 9.3L6.5 16.5')));
"
```

### Step 4：设计品牌点缀（`.dd-accent`）

- 点缀必须是**真实结构或功能件**：烧瓶液体、橡皮套袖、链条上环、文件格式标签牌、连接节点等；禁止无意义悬浮圆点或复制星星。
- 写法对照：

| 场景 | 线性写法 | 实心写法 |
|------|----------|----------|
| 开放描边（箭头、上链环） | `<path class="dd-accent" d="..."/>` | 同一中心线 `strokeOutline(1.5, d)` 的 `<path class="dd-accent" d="..."/>` |
| 闭合色块/圆点 | `<path class="dd-accent dd-accent-fill" d="..."/>` | `<path class="dd-accent" d="..."/>` |
| 粗细框不同的内部色块 | 收进较粗内框的内沿，线实共用同一 `d` | 同左 |
| 镂空标签牌/窗框 | `fill-rule="evenodd"` + `dd-accent dd-accent-fill` | `fill-rule="evenodd"` + `dd-accent` |
| 单点缀空心环 ↔ 实心点（如 `dd-share`） | `<circle class="dd-accent" cx=".." cy=".." r="R"/>` | `<circle class="dd-accent" cx=".." cy=".." r="R + 0.75"/>` |

- **硬约束**：
  - 线性闭合点缀若用普通 `class="dd-accent"`，会被门禁拦截（防止误渲染成空心环）；唯一例外是整枚图标仅此 1 处点缀圆且实心为同外径实心圆。
  - 实心点缀**禁止 `fill="none"`**，否则会被 `.dd-icon--solid .dd-accent { stroke: none }` 吞掉。
  - 线实点缀 `accentIoU` 必须 `≥ 0.95`（共用同一 `d` 时 IoU = 1.000）。

### Step 5：登记分组清单

编辑对应的 `src/ddIconNames*.ts`（按字母序或语义就近插入）：

```ts
export const DD_ICON_NAMES_CODEC = [
  // ...
  'dd-file-pdf',
  // ...
] as const
```

- 禁止在多个清单中重复登记。
- 若新增了整个分组，需同步修改 `src/registry.ts`、`src/index.ts`、`scripts/check-icons.mjs` 的 `NAME_LIST_FILES` 以及 `test/ddIcon.spec.ts`。

### Step 6：生成与静态门禁

```bash
pnpm icons:generate
pnpm icons:check
pnpm type-check
pnpm test
```

任何一项失败都必须先修复，不要跳过门禁。

### Step 7：浏览器多尺寸视觉验收

```bash
pnpm icons:review
```

用浏览器打开 `tmp/icon-review.html`：

1. **单图标细节**：访问 `tmp/icon-review.html?icon=dd-flask`，查看 512px 带网格线稿，检查路径折角、端帽、镂空内孔、点缀与主体的间距。
2. **全库实尺寸**：核对浅/深底两区的 96px、24px、16px，确保 16px 下仍可读。
3. **标红分流**：
   - `Δ(x,y) > 0.5`：线实重心偏移过大，需对齐主体位置。
   - `line/solid` 墨量比或 `IoU` 异常：检查是否线实不同粗、同图或点缀错位。
   - 纯功能字形（`dd-check`、`dd-plus`、`dd-chevron-*`）或细杆图标线实同宽属预期，目检确认即可。

## 5. 常见几何陷阱与修复

| 症状 | 根因 | 修复方法 |
|------|------|----------|
| 实心横杆/色块消失 | 多边形存在重复顶点或自交，面积为 0 | 清理重复顶点，拆成独立子路径 |
| 门禁报“四边形长条歪斜/退化” | 四点短边 `<0.95` 或邻边夹角正弦 `<0.5` | 改用平行四边形、加大短边，或用 `strokeOutline` 生成圆头长条 |
| 实心主体外出现小凸耳 | `evenodd` 切槽延伸出主体外壁，外部区域反向填充 | 切槽限制在主体内部，或拆成多个独立面板路径 |
| 曲线展开后出现尖锐折角 | 自交或急折返路径直接做 `strokeOutline` | 参考 Lucide 等成熟拓扑重画中心线，或拆为不相交子路径 |
| 箭头/连线端帽露出深色毛边 | 粗描边端帽超出接头或圆环内孔 | 杆件内收；空心环连线端点距圆心 `≥ r_inner + sw/2` 精确相切 |
| 文件右竖线穿过标签牌 | 标签牌透明内底未遮挡下层竖线 | 文件右竖线在标签牌高度处断开，端点藏入边框内 |
| 512px 截图出现莫名色块 | `file://` 同 URL 导航的合成层缓存或缩放伪影 | URL 加 `?v=` 时间戳强刷，或放大至 1024px 复核 |

## 6. 修改组件与运行时逻辑

- **`DdIcon.vue`**：仅接收 `name`、`size`、`density`、`variant` 四个 props，不声明额外 emits/slots；内层 SVG 通过编译期生成的 `v-html` 注入。
- **`density.ts`**：新增密度档位需同步 `CONTROL_DENSITIES`、`CONTROL_DENSITY_TOKENS` 与使用教程表格；注入键必须保留 `Symbol.for('dingdong.density')`，避免 Vite 预打包双实例导致 `provide/inject` 失效。
- **`fasIconMap.ts`**：新增 `fas` 兼容映射时优先指向 `@remixicon/vue` 或 `dd-*`，并在 `test/fasIconMap.spec.ts` 补测。

## 7. 单元测试规范

- 测试框架：Vitest + `@vue/test-utils` + `happy-dom`。
- `test/ddIcon.spec.ts` 顶部通过 `vi.mock('vue', ...)` 统一使用 CJS 单实例 `vue`，避免响应式实例分裂。
- 新增图标后，如分组总数变化，更新总数断言并为代表性图标补充 `isDdIconName` 覆盖断言；组件行为变更需补充挂载测试。

## 8. 提交与发布

1. **提交前检查**：
   - `git status` 确认无日志、截图、`*.tgz`、`tmp/` 等临时文件混入。
   - `pnpm icons:check && pnpm type-check && pnpm test && pnpm pack` 全绿。
   - 在临时目录对打出的 `.tgz` 做一次无补丁干净安装验证。
2. **版本与日志**：
   - 遵循 SemVer 更新 `package.json` 的 `version`（不带 `v`）。
   - 在 `CHANGELOG.md` 顶部新增 `## [X.Y.Z] - YYYY-MM-DD`，按 Added / Changed / Fixed 记录实际改动。
3. **提交与 Tag**：
   ```bash
   git commit -m "feat(icons): <变更摘要>，发布 vX.Y.Z"
   git tag -a vX.Y.Z -m "Release vX.Y.Z"
   git push origin main
   git push origin vX.Y.Z
   ```
4. **CI 自动发布**：
   - `.github/workflows/ci.yml` 的 `verify` job 通过后，`publish` job 通过 npm Trusted Publishing（OIDC）执行 `npm publish --access public`。
   - 前提：npm 包 Trusted Publisher 已绑定 `GitHubNull/dingdong-icons` 与 `ci.yml`。
   - 推送 tag 会立即触发公开发布且不可撤销，操作前必须确认。
5. **发布后核验**：
   - 查看 GitHub Actions `publish` 日志确认 `+ dingdong-icons@X.Y.Z` 与 `shasum`。
   - npm 异步处理通常需要 1~3 分钟；直连 `https://registry.npmjs.org/dingdong-icons` 核对 `dist-tags.latest` 与 `shasum`。国内镜像（如 `registry.npmmirror.com`）同步有延迟属正常现象。

## 9. 文档同步清单

发生以下变更时，请同步更新对应文档：

| 变更内容 | 需同步的文档 |
|----------|--------------|
| 新增/修改图标 | `CHANGELOG.md`；必要时更新 `docs/icon-roadmap-catalog.md` / `docs/icon-dedupe-map.md` |
| 组件 Props、密度、点缀变量、导出 API | `docs/usage/getting-started.md`、`README.md`、`AGENTS.md` |
| 几何规范、门禁规则、评审流程 | `docs/development/contributing-guide.md`、`docs/ai/maintenance-guide.md`、`AGENTS.md` |
| 发布流程或 CI 配置 | 本教程第 8 节、`AGENTS.md`、`README.md` |
