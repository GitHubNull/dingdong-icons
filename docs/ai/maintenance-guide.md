# AI 开发维护指导教程

本教程面向使用 AI 编码代理（Qoder、Claude Code、Cursor 等）维护 `dingdong-icons` 的开发者与代理本身，提供可复用的上下文加载、几何派生、审计验收与多代理协作 SOP。仓库级硬性约束以根目录 [`AGENTS.md`](../../AGENTS.md) 为准。

## 1. 会话启动检查单（每次任务必做）

在修改任何文件前，按顺序完成以下动作：

1. **加载规范**：阅读 `AGENTS.md` 与本教程，明确本轮任务范围（新增 / 审核 / 修复 / 发版）。
2. **冻结 Git 基线**：
   ```bash
   git status --porcelain
   git ls-files -- assets/icons/<name>.svg
   ```
   - `??` 表示本轮未跟踪新增文件，可放心迭代。
   - 已跟踪文件（无 `??` 标记）属于既有资产，**未经用户点名不得改动**；若代理误改，用 `Edit` 精确还原到 `HEAD` 内容，禁止对仓库路径执行破坏性 `git checkout --`。
3. **核对白名单**：确认 `src/ddIconNamesPlugin.ts` 是否在任务范围内；不在范围内则绝不触碰。
4. **确认授权边界**：默认**不 commit、不 push、不打 tag、不发版**；推 `v*` tag 会触发 npm 公开发布，必须获得用户显式确认。

## 2. 几何工具链与精确派生

### 2.1 核心库：`scripts/svg-geometry.mjs`

所有实心几何必须由该库计算，禁止凭感觉手写近似多边形：

| API | 用途 | 注意事项 |
|-----|------|----------|
| `flattenPath(d)` | 将 SVG 路径采样为 `[x, y][]` 子路径数组 | 返回值是二维数组，不是 `{x, y}` 对象，勿按对象属性读取导致 `NaN` |
| `strokeOutline(sw, d)` | 将开放中心线展开为指定宽度的圆头圆角闭合轮廓 | 仅用于**无自交、无急折返**的中心线 |
| `offsetClosedPath(delta, d)` | 闭合路径向外（正数）/向内（负数）等距偏移 | 用于闭合主体 `+sw/2` 外等距 |
| `outlinePath(polys)` | 将多边形子路径序列化为 SVG `d` 字符串 | 配合 `strokeOutline` 使用 |
| `accentIoU(lineSvg, solidSvg)` | 120×120 网格采样计算 `.dd-accent` 光栅 IoU | 原生支持 `fill-rule="evenodd"` |

### 2.2 全局技能 `icon-set-audit`（如已安装）

位于 `~/.qoder/skills/icon-set-audit/scripts/`：

```bash
# 单对图标点缀 IoU 复核
node ~/.qoder/skills/icon-set-audit/scripts/derive-solid.mjs iou assets/icons/dd-link.svg assets/icons/solid/dd-link.svg

# 导出全库点缀清单（含 path/rect/circle）
node ~/.qoder/skills/icon-set-audit/scripts/derive-solid.mjs list-accents assets/icons

# 通用静态门禁（传入全部 10 个清单）
node ~/.qoder/skills/icon-set-audit/scripts/check-icon-set.mjs \
  --lists "$(ls src/ddIconNames*.ts | paste -sd, -)"
```

> **规则差异提示**：仓库 `scripts/check-icons.mjs` 已支持“单一点缀圆：线性空心环 ↔ 实心同外径圆点”（如 `dd-share`）的外径对齐豁免；旧版通用技能脚本若未同步该规则，会对这类单圆环报 `IoU < 0.95`，此时以仓库门禁的几何推导与浏览器实图为准，并向用户说明差异，**不要为迎合旧阈值而篡改图标**。

## 3. 五步审计与修复闭环

### 第 1 步：语义与业务核对
- 在业务仓库搜索图标名与实际调用，核对是否图达意。
- 检查近义图标是否撞车（如转发箭头 vs 三圆点分享、单字母 P vs PDF 标签牌、中间横线 vs 半瓶液体）。
- 遵循全局 UI 约定：**导入 = ↑，导出 = ↓**。

### 第 2 步：静态几何门禁
运行 `pnpm icons:generate && pnpm icons:check`，重点排查：
- 根属性/内联颜色、缺失配对、清单孤儿或跨组重复。
- 线性闭合点缀缺 `dd-accent-fill`、实心点缀带 `fill="none"`。
- 实心多边形重复顶点、零面积退化、短边 `<0.95` 或 `sin <0.5` 的细歪四边形。
- 主体圆线实外径不一致、点缀数量不一致、点缀 `IoU < 0.95`。
- 完全重复的子元素（注意：相对 `m` moveto 导致的字符串相似不一定是重复，需核对实际坐标）。

### 第 3 步：光栅化 QA 指标分流
运行 `pnpm icons:review` 并在浏览器读取 `window.__ICON_QA__`：
- `|dx|, |dy| > 0.5`：线实重心偏移，需对齐板体/基线。
- `sizeRatio > 1.25` 或 `centerDrift > 1.0`：线实外轮廓不一致。
- `pixelIoU > 0.88 && inkRatio > 0.82`（`sameLook`）：线实同图嫌疑。**纯功能字形（`check`、`plus`、`chevron-*`）与 1.5 同宽细杆图标（`search`、`link`、`drag-handle`）属预期**，目检确认后分流，禁止为消提示强行加粗。
- `outlier`（偏离中位墨量 ±40%）：结合图形天然密度判断（如实心箭头、角色矩阵）。

### 第 4 步：真实浏览器多尺寸验收
- **隔离上下文**：使用 Chrome DevTools MCP 时指定独立 `isolatedContext`（如 `icon-audit`），不占用或新开用户日常浏览器标签。
- **防缓存**：每次修改后 `ignoreCache: true` 刷新；若 `file://` 同 URL 截图仍显示旧位图，在 URL 追加 `?v=<timestamp>` 强制重新加载。
- **双视图核对**：
  - `tmp/icon-review.html?icon=<name>`：检查 512px 网格细节（端帽、折角、内孔、遮挡关系）。
  - 全库页：检查浅/深底下 96px、24px、16px 实尺寸。
- **伪影排查**：若 512px 视口截图疑似出现内孔色块，而 `elementsFromPoint` 探测无覆盖，可将 SVG 临时放大至 1024px 截图确认是否为视口合成缩放伪影。

### 第 5 步：回归与交付
- 跑通 `pnpm icons:check`、`pnpm type-check`、`pnpm test`、`git diff --check`。
- 用 `git status --porcelain` 核对已跟踪文件改动清单，确认无误伤。

## 4. 浏览器自动化避坑要点（Chrome DevTools MCP）

1. `evaluate_script` 的 `function` 必须是函数表达式（如 `() => { ... }`），不要传裸 IIFE 字符串；页面级工具必须带 `pageId`。
2. `?icon=<name>` 详情页**不挂载** `window.__ICON_QA__`；全库页标题中的 `READY x/734` 计数器可能滞后，只要 `window.__ICON_QA__.results.length === 734` 即已算完，按 `name` 去重后共 367 项。
3. 截图与上传文件的 `filePath` 使用 `/tmp/...`（工程/工作区根目录外限制）。
4. SVG 元素没有 `.click()` 方法，需要点击时用 `dispatchEvent`；`fixed` 元素判断可见性用 `getBoundingClientRect()`。
5. 截图连续超时时，不要反复重试故障页，换用新的 `isolatedContext` 页面。

## 5. 多代理并行协作规范

当任务拆分为多个子代理并行执行时：

1. **严格文件所有权**：每个代理只负责分配给自己的 `dd-*.svg` 与 `solid/dd-*.svg`，不越界改他人文件。
2. **共享文件归主代理**：`src/ddIconNames*.ts`、`src/generated/iconInner.ts`、`README.md`、`CHANGELOG.md` 由主代理统一修改与重新生成，避免写冲突。
3. **Edit 与 Bash 串行**：同一批 `Edit` 全部落盘后，再串行运行 `icons:generate` 与校验命令，禁止边写边跑生成器。
4. **后台任务规范**：显式 `cd`、日志重定向使用绝对路径、链尾输出退出码哨兵；长驻监控用单个哨兵并在完成后 `TaskStop` 收尸，禁止空转轮询。
5. **子代理结论复核**：代理汇报“已修复”不等于真实落盘，主代理须通过 `git diff` 与重新跑门禁亲自核验。

## 6. 典型修复案例库（v0.4.0 实战）

| 图标 | 问题 | 根因与修法 |
|------|------|------------|
| `dd-html-entity` | `&` 手绘曲线多轮呈“7/S/闪电” | 直接 `strokeOutline` 自交曲线产生伪影；改用 Lucide `ampersand` 可靠拓扑，配横向 `<&>` 与 evenodd 窗框 |
| `dd-map` | 实心折地图外壁出现黑色凸耳 | `evenodd` 切槽延伸出主体外壁导致反向填充；改为三块独立面板路径 |
| `dd-flask` | 中间黄色横线语义弱 | 改为下半瓶梯形圆角液体；粗细框不同的线实主体共用同一收进粗框内沿的 `d`，IoU=1.000 |
| `dd-file-pdf` | 单字母 `P` 与 PNG 混淆 | 改为右下凸出矩形标签牌 + 镂空 `PDF`；文件右竖线在标签牌高度处平切断开，端点藏入边框 |
| `dd-link` | 双环+中间小黄段生硬、实心粗边糊团 | 去掉中段，上橙下黑双对称环，利用绘制顺序让上环压下环；实心按 1.5 同宽展开 |
| `dd-share` | 转发箭头辨识度低 | 改为经典三圆点连接，左橙右深；线性空心环（1.5）/实心圆点（2.8）外径对齐；连线端点精确停在环带内避免内孔凸块，并扩展门禁支持单点缀圆外径对齐 |

## 7. 交付汇报模板

向用户汇报时，保持简洁并区分事实层级：

```markdown
已完成 <任务范围>：
- 改动文件：<列出新增/修改的 SVG、生成物、脚本或文档>
- 验证结果：<icons:check / type-check / test 通过数；点缀 IoU；512px 与 16/24px 浏览器实图结论>
- 边界确认：<既有跟踪图标改动数、Plugin 白名单是否未动>
- 未验证/待确认：<如实列出未覆盖项或需用户拍板的权衡>
- 版本状态：<未提交/已提交未推送/已发布及 registry 核验结果>
```
