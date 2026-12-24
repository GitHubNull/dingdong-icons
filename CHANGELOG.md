# Changelog

本项目的所有重要变更都会记录在此文件中，格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [SemVer](https://semver.org/lang/zh-CN/)。

## [Unreleased]

## [0.7.0] - 2026-12-24

### Added
- 新增 2 个主题分组、共 66 个 `dd-*` 图标（线性与实心各 66 个，图标总数 367 → 433，全部由「AI 白描线稿 → 中心线追踪 → 线实同构派生」流水线产出，见 `.qoder/skills/lineart-icon-pipeline/` 与 `.scratch/xwave/`）：
  - `Zodiac` 十二生肖（`DD_ICON_NAMES_ZODIAC` / `DdIconNameZodiac`，36 个）：鼠/牛/虎/兔/龙/蛇/马/羊/猴/鸡/狗/猪 × 严肃（默认名）/`-cute` 可爱/`-elegant` 优雅三种气质，点缀为琥珀眼（严肃/优雅单眼、可爱双眼）。
  - `Shanhaijing` 山海经（`DD_ICON_NAMES_SHANHAIJING` / `DdIconNameShanhaijing`，30 个）：九尾狐/饕餮/烛龙/精卫/刑天/白泽/夸父/女娲/盘古/穷奇 × 三种气质，命名 `dd-sjh-<拼音>`。
- 白描批采用 0.25 线宽（区别于标准 dd 图标的 1.5），极简源图（≤6 笔）保障小尺寸可读性。
- 新增清单文件 `src/ddIconNamesZodiac.ts`、`src/ddIconNamesShanhaijing.ts`，注册进 `src/registry.ts` 与根导出 `src/index.ts`；门禁 `scripts/check-icons.mjs` 清单同步为 12 组。

### Changed
- 测试计数断言 391 → 433（新增两组清单唯一性校验）；README / AGENTS / 使用与维护教程 / 缺口清单计数同步。
- `docs/icon-roadmap-catalog.md` 追加两个主题分组目录。

## [0.6.0] - 2026-12-23

### Added
- 新增 2 个图标（线性 + 实心，UI 组）：`dd-expand-diagonal`（对角向外展开双箭头）与 `dd-collapse-diagonal`（对角向内收起双箭头），用于代码区高度缩放等「展开/收起」状态切换按钮按状态换图；图标总数 365 → 367（UI 组 111 → 113）。
- 同步更新清单、生成表、计数断言与文档计数（AGENTS / README / 使用与维护教程 / 缺口清单）。

## [0.5.0] - 2026-12-20

### Added
- `DdIcon` 新增可选 `accent` prop（`'inherit'` 跟随 `currentColor`，省略/`'theme'` 保持主题琥珀，也可传任意 CSS 颜色）。
- `ddIconComponent` 支持可选配置 `{ accent, defaultSize, variant }`（选项参与缓存键，显式 attrs 覆盖默认值）；新增导出 `ddMonoIconComponent(name, options?)`：点缀色跟随 `currentColor`，未传 `size` 时默认 24px 且不受外层 `density` 影响，供自 RemixIcon 迁移的调用点与历史兜底映射复用。
- 新增 `docs/icon-gap-list.md`：登记 `fasIconMap` 中暂无语义等价 `dd-*`、仍保留 RemixIcon 的 8 个条目及建议补充的 `dd-*` 名称；`dingdong-icons/remix` 记录为兼容出口。

### Changed
- `feedbackIconMap` 四项（success/info/warning/error）全部改为 `dd-*` 单色兼容组件（`dd-check-circle` / `dd-info` / `dd-warning` / `dd-close-circle`）。
- `fasIconMap` 91 条映射保持键不变：83 条改指 `dd-*` 单色兼容组件（含 `fas fa-chevron-*` 指向 `dd-chevron-*`），其余 8 条保留 RemixIcon 并登记入缺口清单。
- 测试同步为 `dd-*` 兼容组件断言，新增 `accent` 选项、默认尺寸绕过 `density`、attrs 覆盖与缓存键测试；README 与使用教程补充兼容包装说明。

## [0.4.1] - 2026-12-20

### Added
- 新增根目录 `AGENTS.md`（AI 代理工作规范，中英关键条款）与 `DISCLAIMER.md`（法律免责声明，中英关键条款）。
- 新增 `docs/` 语义化子目录教程：`docs/usage/getting-started.md`（使用教程）、`docs/development/contributing-guide.md`（人类开发者开发维护教程）、`docs/ai/maintenance-guide.md`（AI 开发维护指导教程）。
- `README.md` 新增文档导航与开源协议/法律声明入口。

## [0.4.0] - 2026-12-20

### Added
- 基于 `rustDingdong` 当前业务逻辑/路线图与 `dingdong-ui` 组件体系前瞻推演，新增 5 个业务域分组、共 185 个 `dd-*` 图标（线性与实心各 185 个，图标总数由 180 增至 365，推演目录见 `docs/icon-roadmap-catalog.md`）：
  - `Security` 攻防安全（`DD_ICON_NAMES_SECURITY` / `DdIconNameSecurity`，48 个）：载荷与并发攻击模式、越权/会话/凭据、漏洞扫描/带外/熵与随机性、常见漏洞类型与绕过。
  - `Network` 协议与网络（`DD_ICON_NAMES_NETWORK` / `DdIconNameNetwork`，45 个）：HTTP/WebSocket/流式、TLS/证书/CA、DNS/防火墙/代理/端口/移动端连接与跨平台。
  - `Codec` 编解码与数据视图（`DD_ICON_NAMES_CODEC` / `DdIconNameCodec`，37 个）：加解密/哈希/JWT/压缩、序列化与文件格式家族、差异对比/报文视图/转换链。
  - `Widget` 高级组件与布局（`DD_ICON_NAMES_WIDGET` / `DdIconNameWidget`，33 个）：表格列配置/冻结/拖拽、树/看板/时间线/虚拟滚动/分页、搜索模式/查看器、布局/窗口/通知反馈。
  - `Platform` 工程与自动化平台（`DD_ICON_NAMES_PLATFORM` / `DdIconNamePlatform`，22 个）：工程管理/环境变量/快捷键、脚本调试/沙箱/MCP/AI/报告/Webhook/定时/Git。
- 根导出新增上述 5 组常量与联合类型；`scripts/check-icons.mjs` 校验清单纳入全部 10 个 `ddIconNames*.ts`。

### Changed
- 新增图标全部遵循线实同构规范（开放主体描边对齐、闭合容器 `evenodd` 挖孔、开放点缀 `strokeOutline` 精确展开、闭合点缀 `dd-accent-fill`），并通过浅/深底 96px/24px/16px 光栅化评审（新图标中心偏移 ≤0.5 格、线实轮廓比 ≤1.25）。
- 全库新增图标逐项审核修订：重做 `dd-link`（上橙下黑双对称链环叠压）、`dd-flask`（瓶内下半部橙黄液体块）、`dd-file-pdf`（右下凸出 `PDF` 镂空字标签牌）、`dd-share`（经典三圆点连接，线性空心环/实心圆点、左侧橙黄点缀）等结构语义；修正导入/导出箭头方向（导入 ↑、导出 ↓）、双色橡皮套袖比例、箭头端帽及近义图标撞车。
- `scripts/check-icons.mjs` 支持单一点缀圆按“线性空心圆环 ↔ 实心同外径圆点”外径对齐校验；README 补充 `--dd-icon-accent` 状态色覆盖与点缀圆契约说明。
- 测试同步为十类清单 365 个图标，新增五个业务域分组数量与代表图标覆盖断言；README 更新图标总数、分组、根导出与维护说明。

## [0.3.0] - 2026-12-20

### Added
- 扫描 `dingdong-ui/src` 与 `rustDingdong/src/frontend/src` 的全部依赖图标（`@remixicon/vue` 实际使用 164 个 + 实活 `fas fa-*` 令牌 16 个），整理去重为 137 个 dd-* 目标（映射见 `docs/icon-dedupe-map.md`）。
- 新增 `UI` 通用图标分组 `DD_ICON_NAMES_UI`（`src/ddIconNamesUi.ts`，111 个，线性与实心各 111 个，图标总数由 69 增至 180）：方向/导航、反馈/状态、基础操作、文件/时间、布局/视图、媒体/展示、窗口控制/多选、系统/网络/安全、文本/代码/数据、账号。
- 根导出新增 `DD_ICON_NAMES_UI` 与 `DdIconNameUi`；`scripts/check-icons.mjs` 校验清单纳入 `ddIconNamesUi.ts`。

### Changed
- 主仓库依赖图标的去重归并：复用现有 dd-* 26 个目标（如 `RiSearchLine → dd-search`、`RiFilterLine/2Line/3Line → dd-filter`、`RiSettingsLine/3Line/4Line/RiListSettingsLine → dd-settings`、`RiCodeLine/RiCodeBoxLine/RiCodeSSlashLine/RiHtml5Line → dd-code`、`RiStackLine → dd-environment`、`RiRadarLine → dd-scan`、`RiExchangeLine(fas fa-exchange-alt) → dd-proxy` 等）；其余变体合并为新图标（如 `RiDeleteBinLine/6Line → dd-delete`、`RiEditLine/Edit2Line/PencilLine → dd-edit`、`RiFileExcelLine/2Line → dd-file-excel`、`RiListUnordered/RiListCheck(fas fa-list) → dd-list`、`RiCheckboxCircleLine/Fill → dd-check-circle`、`RiAlertLine/ErrorWarningLine → dd-warning` 等）。
- 测试同步为五类清单 180 个图标，并补充 UI 分组覆盖断言；README 更新图标总数、分组与根导出说明。

## [0.2.0] - 2026-12-20

### Added
- 新增 3 个业务图标：`dd-scan`、`dd-dashboard`、`dd-organizer`（线性与实心各 3 个，总数由 66 增至 69）。
- `DdIcon` 线性版新增 `.dd-accent-fill` 规则：闭合圆点/封闭色块以 `--dd-icon-accent`（默认 `#f59e0b`）实心填充，避免渲染为空心环。
- 新增 `scripts/svg-geometry.mjs`（路径展平、圆头描边精确展开 `strokeOutline`、点缀采样 IoU）与 `scripts/review-page.mjs`（`pnpm icons:review` 质量评审页）。

### Changed
- 全库整改线实一致性：实心版统一由线性中心线/外轮廓派生（空心主体圆外半径按 `r + stroke-width/2` 对齐、闭合主体按 `+stroke-width/2` 外等距轮廓填充、四肢/指针/斜杠用描边展开），消除“线实两个东西”与“线实同图”。
- 全库审计并重做不合理的橙黄点缀：清除悬浮圆点、孤立菱形与复制星星，替换为符合物体结构与用途的语义部件（挂孔、数据分层带、封箱胶带、文本光标、箭头落点、锤击火花、镜片反光、能量芯等）。
- `pnpm icons:check` 新增静态门禁：线性闭合点缀必须带 `dd-accent-fill`、实心点缀禁止 `fill="none"`、实心多边形防重复顶点/零面积/歪斜细四边形、主体圆线实外径一致、点缀数量与圆参数一致、点缀 IoU ≥ 0.95。
- 质量评审页新增浅/深底 24px/16px 实尺寸、`?icon=<name>` 512px 细节模式，以及线实墨迹比与像素 IoU 指标。

### Fixed
- 修复 `dd-sitemap` 等连接线端点未接节点、`dd-history` 接头飞出、`dd-decoder` 实心横杆因重复顶点消失、`dd-dashboard` 指针左粗右细、`dd-settings` 轨道线穿过空心滑块、`dd-bug` 头身比失真、`dd-replay-send` 机头深色外沿露出等几何缺陷。
- 修正 `dd-log`、`dd-scan` 等图标的语义表达，避免与命令行、靶心等图标撞车。

## [0.1.0] - 2026-12-19

### Added
- 初始发布 `dingdong-icons` 独立图标库：66 个 `dd-*` 自定义图标（线性 + 实心）、`DdIcon` 组件、`fas` 字符串解析与 RemixIcon 统一导出。
- 接入 GitHub Actions 校验与 `v*` tag 触发的 npm Trusted Publishing（OIDC）自动发布。
