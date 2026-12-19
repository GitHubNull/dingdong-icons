# Changelog

本项目的所有重要变更都会记录在此文件中，格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [SemVer](https://semver.org/lang/zh-CN/)。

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
