# 业务推演储备图标目录（v0.4.0，+185）

## 1. 推演依据与边界

本轮扩充以两个上游仓库的现状与演进方向为依据：

- **`rustDingdong`（主应用）**：当前已覆盖代理抓包、重放、Intruder 爆破、扫描、编解码、证书管理、插件系统等功能；后续在自动化攻防（并发攻击模式、越权/会话矩阵、OOB 带外验证、熵/随机性分析）、协议深化（WebSocket 帧控制、TLS 直通/客户端证书/证书链、上游代理链、DNS 覆盖、移动端 ADB 接入）、工程化（多工程、环境变量、脚本调试、沙箱、MCP/AI 助手、测试报告、Webhook 与定时任务、Git 集成）等方向存在明确的图标缺口。
- **`dingdong-ui`（组件库）**：现有基础组件已覆盖按钮、表单、弹窗、标签页等通用场景；面向复杂安全工具界面，还需要高级表格（列宽拖拽、冻结列、行分组、虚拟滚动）、多模式搜索（正则/大小写/全词）、代码与报文查看器（行号、自动滚动、查找替换、原始/美化/渲染视图）、工作台布局（侧边栏、面包屑、窗口最小化/还原）等配套图标。

交付边界：

- 仅扩充 `dingdong-icons` 仓库，不改动 `rustDingdong` / `dingdong-ui` 业务代码。
- 不改动既有 `Plugin` 组（20 个）：该组与主仓后端 `plugin/manifest.rs::UI_ICONS` 白名单硬编码绑定。
- 新增图标按业务域拆分为 5 个前端分组，注册为 `dd-*`，线性与实心各 185 个；全库由 180 个增至 **365 个**。

## 2. 分组总览

| 分组 | 清单文件 | 导出常量 / 类型 | 数量 | 定位 |
| --- | --- | --- | --- | --- |
| Security | `src/ddIconNamesSecurity.ts` | `DD_ICON_NAMES_SECURITY` / `DdIconNameSecurity` | 48 | 攻防载荷、并发模式、越权会话、漏洞扫描与漏洞类型 |
| Network | `src/ddIconNamesNetwork.ts` | `DD_ICON_NAMES_NETWORK` / `DdIconNameNetwork` | 45 | HTTP/WebSocket、TLS/证书、DNS/防火墙/代理/移动端 |
| Codec | `src/ddIconNamesCodec.ts` | `DD_ICON_NAMES_CODEC` / `DdIconNameCodec` | 37 | 加解密/压缩、序列化与文件格式、对比与报文视图 |
| Widget | `src/ddIconNamesWidget.ts` | `DD_ICON_NAMES_WIDGET` / `DdIconNameWidget` | 33 | 高级表格/树/列表、搜索/查看器、布局/窗口/反馈 |
| Platform | `src/ddIconNamesPlatform.ts` | `DD_ICON_NAMES_PLATFORM` / `DdIconNamePlatform` | 22 | 工程/环境/快捷键、脚本/沙箱/MCP/AI/报告/Git |
| **合计** | | | **185** | |

## 3. 详细目录

### 3.1 Security（48）

- **攻击载荷与并发（12）**：`dd-payload`（层叠载荷）、`dd-payload-marker`（§ 位置标记）、`dd-attack-mode`（单源分发模式）、`dd-sniper`（逐位置单发）、`dd-pitchfork`（双列同步配对）、`dd-cluster-bomb`（笛卡尔积组合）、`dd-resource-pool`（并发泳道资源池）、`dd-baseline`（基线对照）、`dd-race-condition`（竞态冲线）、`dd-throttle`（节流仪表）、`dd-grep-match`（命中高亮行）、`dd-dictionary`（字典/密码本）。
- **越权、会话与身份（10）**：`dd-role-matrix`（多角色权限矩阵）、`dd-idor`（身份替换）、`dd-anonymous`（匿名去凭证）、`dd-similarity`（相似度判决）、`dd-dedup`（响应去重）、`dd-session-replace`（会话替换）、`dd-session-plan`（域名级会话方案）、`dd-credential`（平台凭据）、`dd-api-key`（API 密钥）、`dd-token`（访问令牌）。
- **漏洞扫描、带外与随机性（14）**：`dd-vulnerability`、`dd-passive-finding`（被动发现）、`dd-active-scan`（主动探针波束）、`dd-oob-callback`（带外回传）、`dd-dns-callback`（DNS 带外解析）、`dd-entropy`（熵分析波形）、`dd-token-sampling`（随机采样试管）、`dd-sequence-chart`（时序分布）、`dd-severity-critical` / `dd-severity-high` / `dd-severity-medium` / `dd-severity-low`（严重等级信号条）、`dd-poc`（PoC 验证）、`dd-exploit`（漏洞利用穿透靶环）。
- **常见漏洞类型与绕过（12）**：`dd-brute-force`、`dd-fuzz`、`dd-waf-bypass`、`dd-xss`、`dd-sqli`、`dd-csrf`、`dd-ssrf`、`dd-rce`、`dd-path-traversal`、`dd-file-upload`、`dd-deserialization`、`dd-graphql`。

### 3.2 Network（45）

- **HTTP / WebSocket / 流式（11）**：`dd-http-request`、`dd-http-response`、`dd-http-status`、`dd-ws-handshake`、`dd-ws-ping`、`dd-ws-binary`、`dd-ws-text`、`dd-websocket-off`、`dd-frame-forward`、`dd-frame-drop`、`dd-stream`。
- **TLS / 证书 / CA（12）**：`dd-ca-install`、`dd-root-ca`、`dd-client-cert`、`dd-cert-chain`、`dd-cert-expired`、`dd-cert-revoked`、`dd-tls-passthrough`、`dd-cipher-suite`、`dd-fingerprint`、`dd-key-pair`、`dd-csr`、`dd-https`。
- **网络 / 代理 / 防火墙 / 移动端（22）**：`dd-dns-override`、`dd-dns`、`dd-firewall`、`dd-firewall-allow`、`dd-firewall-block`、`dd-socks5`、`dd-upstream-proxy`、`dd-proxy-chain`、`dd-port-forward`、`dd-port`、`dd-ethernet`、`dd-wifi`、`dd-bluetooth`、`dd-mobile`、`dd-mobile-connect`、`dd-adb-install`、`dd-usb`、`dd-cross-platform`、`dd-tunnel`、`dd-nat`、`dd-latency`、`dd-network-off`。

### 3.3 Codec（37）

- **编码 / 加解密 / 压缩（13）**：`dd-jwt`、`dd-hash`、`dd-hash-check`、`dd-encrypt`、`dd-decrypt`、`dd-base64`、`dd-url-encode`、`dd-unicode`、`dd-html-entity`、`dd-gzip`、`dd-archive`、`dd-unarchive`、`dd-qr-code`。
- **序列化与文件格式（12）**：`dd-json`、`dd-xml`、`dd-yaml`、`dd-file-csv`、`dd-file-har`、`dd-file-json`、`dd-file-xml`、`dd-file-yaml`、`dd-file-zip`、`dd-file-html`、`dd-file-binary`、`dd-hex-edit`。
- **对比 / 报文视图 / 转换链（12）**：`dd-diff`、`dd-word-diff`、`dd-byte-diff`、`dd-raw-view`、`dd-pretty-view`、`dd-render-view`、`dd-copy-curl`、`dd-copy-python`、`dd-regex`、`dd-charset`、`dd-data-transform`、`dd-escape`。

### 3.4 Widget（33）

- **表格 / 树 / 列表（10）**：`dd-column-settings`、`dd-column-resize`、`dd-column-freeze`、`dd-row-group`、`dd-tree`、`dd-kanban`、`dd-timeline`、`dd-virtual-scroll`、`dd-pagination`、`dd-select-all`。
- **搜索 / 查看器 / 编辑（9）**：`dd-search-regex`、`dd-search-case`、`dd-search-word`、`dd-path-filter`、`dd-line-numbers`、`dd-auto-scroll`、`dd-html-preview`、`dd-find-replace`、`dd-context-menu`。
- **布局 / 导航 / 窗口 / 反馈（14）**：`dd-layout-grid`、`dd-layout-tabs`、`dd-sidebar`、`dd-sidebar-right`、`dd-breadcrumb-home`、`dd-home`、`dd-notification`、`dd-notification-off`、`dd-minimize`、`dd-restore`、`dd-pin-off`、`dd-folder`、`dd-empty-data`、`dd-drag-handle`。

### 3.5 Platform（22）

- **工程 / 环境 / 配置 / 快捷键（8）**：`dd-project-new`、`dd-project-open`、`dd-project-lock`、`dd-project-recover`、`dd-variable`、`dd-env-import`、`dd-config-import`、`dd-hotkey`。
- **脚本 / 沙箱 / 自动化 / AI / 报告 / Git（14）**：`dd-script-go`、`dd-script-debug`、`dd-sandbox`、`dd-mcp`、`dd-ai-assistant`、`dd-ai-summary`、`dd-report`、`dd-report-export`、`dd-webhook`、`dd-batch-replay`、`dd-schedule`、`dd-system-metrics`、`dd-git-commit`、`dd-pull-request`。

## 4. 与既有图标的语义去重约定

为避免同形异义或同义异形，新图标在构图上主动避让既有图标：

- `dd-active-scan` 使用卫星探针与发射波束，避让 `dd-scan` 的雷达扫描屏。
- `dd-entropy` / `dd-token-sampling` 分别使用波形面积块与采样试管，避让 `dd-sequencer` 的点阵序列盒。
- `dd-pull-request` 使用双分支 + 横向双向同步箭头，避让 `dd-merge` 的单侧汇入。
- `dd-sniper` / `dd-pitchfork` / `dd-cluster-bomb` 分别用「槽位命中 / 双列配对 / 3×3 网格」表达三种攻击模式，避让 `dd-intruder` 的准星。
- `dd-notification` / `dd-notification-off` 沿用品牌「铃弧 + 琥珀铃锤点」母题；`dd-folder` 采用闭合文件夹 + 琥珀唇边，避让 `dd-open` 等开启态图形。
- 文件格式家族（`dd-file-*`）统一采用「折角文件主体 + 橙黄格式符号」，与 `dd-file` / `dd-file-excel` 保持同一视觉语言。

## 5. 质量门禁与后续接入

- 全部 185 个新图标均通过 `pnpm icons:check`：24×24 网格、无内联颜色、线实一一对应、主体圆外径一致、实心多边形防退化、开放点缀 `strokeOutline` 精确展开（IoU ≥ 0.95）。
- 通过 `pnpm icons:review` 真实浏览器光栅化检查：新图标中心偏移均 ≤ 0.5 格，线实 bbox 比均 ≤ 1.25，并逐屏目检浅/深底 96px/24px/16px 表现。
- 主仓后续接入时，优先复用本目录中的 `dd-*` 名称；若某图标需开放给后端插件 manifest 使用，须先在后端 `UI_ICONS` 白名单登记，不要直接混入现有 `Plugin` 组。

---

# 主题图标目录（v0.7.0，+66）

## A. 分组总览

本轮扩充与业务推演无关，为十二生肖与山海经两个文化主题，全部由「AI 白描线稿 → 中心线追踪 → 线实同构派生」全自动流水线产出（工具链见 `.qoder/skills/lineart-icon-pipeline/`，批次记录见 `.scratch/xwave/`）。

| 分组 | 清单文件 | 导出常量 / 类型 | 数量 | 定位 |
| --- | --- | --- | --- | --- |
| Zodiac | `src/ddIconNamesZodiac.ts` | `DD_ICON_NAMES_ZODIAC` / `DdIconNameZodiac` | 36 | 十二生肖 × 严肃/可爱/优雅三气质 |
| Shanhaijing | `src/ddIconNamesShanhaijing.ts` | `DD_ICON_NAMES_SHANHAIJING` / `DdIconNameShanhaijing` | 30 | 山海经角色 × 三气质 |
| **合计** | | | **66** | |

## B. 命名与气质约定

- 生肖：`dd-zodiac-<动物英文>`（严肃 / 默认名）、`-cute`（可爱）、`-elegant`（优雅）；动物：rat / ox / tiger / rabbit / dragon / snake / horse / goat / monkey / rooster / dog / pig。
- 山海经：`dd-sjh-<拼音>` 同规则；角色：jiuweihu（九尾狐）/ taotie（饕餮）/ zhulong（烛龙）/ jingwei（精卫）/ xingtian（刑天）/ baize（白泽）/ kuafu（夸父）/ nvwa（女娲）/ pangu（盘古）/ qiongqi（穷奇）。
- 点缀约定：严肃/优雅为单琥珀眼（线性空心环 + 实心同外径圆点），可爱为琥珀双眼（线实同 r 实心点）；刑天双乳目等多点缀枚一律同 r 实心点。
- 线宽约定：本批为白描风格，根 `stroke-width="0.25"`（区别于标准 dd 图标的 1.5），源图按 ≤6 笔极简构图保障 24/16px 可读性。

## C. 质量门禁与验收

- 全部 66 个新图标通过 `pnpm icons:check`（433 个全量）与 `pnpm type-check`、`pnpm test`（19/19）。
- 经两轮「生成 → 评审页挑选 → 批注重画」闭环定稿（首轮 63 组直选 + 3 组带批注重画）；96/24/16px 浅/深底 rsvg 直渲逐枚验收。
