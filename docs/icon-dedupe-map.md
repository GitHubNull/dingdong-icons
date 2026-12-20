# 主仓库依赖图标盘点与去重映射（dingdong-icons 0.3.0）

扫描范围：`dingdong-ui/src`（211 文件）+ `rustDingdong/src/frontend/src`（1042 文件）。

扫描结果（去重后）：
- `@remixicon/vue` 实际使用 **164** 个图标（UI 库 45、主应用 156，共用 37）；另有 `fas fa-exchange-alt` 实活令牌映射到 `RiExchangeLine`，共 165 个 Remix 来源。
- 实活 `fas fa-*` 令牌 16 个（`dingdong-ui` 3 个，`rustDingdong` 16 个，其中 3 个两仓共用），全部经 `fasIconMap` 解析到已有/已覆盖图标；`fa-xxx` 为占位符、`fa-x` 仅出现在注释、`utils/iconUtils.ts` 无引用（死代码），均不纳入。
- 组件内联 `<svg>` 9 处（GSpinner、RadialMenuRing、QrExportCard、PortGlowDisplay、lineNumberGutter 等）为自绘装饰/功能图形，不属于依赖图标，不纳入。

**归并结果：165 个 Remix 来源 → 137 个 dd-* 目标 = 26 个复用现有 dd-*（含变体归并）+ 111 个新增 dd-*（登记在新分组 `DD_ICON_NAMES_UI`）。**

## 复用现有 dd-*（26 个目标，纳入的 Remix 来源）

| dd-* 目标 | 归并的 Remix 来源 |
|---|---|
| `dd-bug` | `RiBugLine` |
| `dd-certificate` | `RiShieldKeyholeLine` |
| `dd-code` | `RiCodeLine`、`RiCodeBoxLine`、`RiCodeSSlashLine`、`RiHtml5Line` |
| `dd-empty-box` | `RiInboxLine` |
| `dd-environment` | `RiStackLine` |
| `dd-eye` | `RiEyeLine` |
| `dd-file` | `RiFileLine` |
| `dd-filter` | `RiFilterLine`、`RiFilter2Line`、`RiFilter3Line` |
| `dd-flag` | `RiFlagLine` |
| `dd-flash` | `RiFlashlightLine` |
| `dd-globe` | `RiGlobalLine` |
| `dd-history` | `RiHistoryLine` |
| `dd-link` | `RiLinksLine` |
| `dd-lock` | `RiLockLine` |
| `dd-mobile-qr` | `RiSmartphoneLine` |
| `dd-notes` | `RiStickyNoteLine` |
| `dd-plugins` | `RiPlugLine` |
| `dd-project` | `RiProjectorLine` |
| `dd-proxy` | `RiExchangeLine` |
| `dd-record` | `RiRecordCircleLine` |
| `dd-scan` | `RiRadarLine` |
| `dd-scope` | `RiFocus3Line` |
| `dd-search` | `RiSearchLine` |
| `dd-settings` | `RiSettingsLine`、`RiSettings3Line`、`RiSettings4Line`、`RiListSettingsLine` |
| `dd-shield` | `RiShieldLine`、`RiShieldCheckLine` |
| `dd-wand` | `RiMagicLine` |

其中包含变体归并：`RiFilterLine/2Line/3Line → dd-filter`、`RiSettingsLine/3Line/4Line/RiListSettingsLine → dd-settings`、`RiCodeLine/RiCodeBoxLine/RiCodeSSlashLine/RiHtml5Line → dd-code`、`RiShieldLine/RiShieldCheckLine → dd-shield`、`RiRecordCircleLine → dd-record`、`RiSmartphoneLine → dd-mobile-qr`、`RiInboxLine → dd-empty-box`、`RiProjectorLine → dd-project`、`RiStickyNoteLine → dd-notes`、`RiPlugLine → dd-plugins`、`RiMagicLine → dd-wand`、`RiFocus3Line → dd-scope`、`RiShieldKeyholeLine → dd-certificate`、`RiStackLine → dd-environment`、`RiRadarLine → dd-scan`、`RiExchangeLine(fas fa-exchange-alt) → dd-proxy`。

## 新增 dd-*（111 个，登记在 `src/ddIconNamesUi.ts`）

### 方向 / 导航（20）

| dd-* | 归并的 Remix 来源 |
|---|---|
| `dd-arrow-up` | `RiArrowUpLine`、`RiArrowUpWideLine` |
| `dd-arrow-down` | `RiArrowDownLine`、`RiArrowDownWideLine` |
| `dd-arrow-left` | `RiArrowLeftLine` |
| `dd-arrow-right` | `RiArrowRightLine` |
| `dd-chevron-up` | `RiArrowUpSLine` |
| `dd-chevron-down` | `RiArrowDownSLine` |
| `dd-chevron-left` | `RiArrowLeftSLine` |
| `dd-chevron-right` | `RiArrowRightSLine` |
| `dd-chevron-double-up` | `RiArrowUpDoubleLine` |
| `dd-chevron-double-down` | `RiArrowDownDoubleLine` |
| `dd-chevron-double-left` | `RiArrowLeftDoubleLine` |
| `dd-chevron-double-right` | `RiArrowRightDoubleLine` |
| `dd-sort` | `RiArrowUpDownLine` |
| `dd-sort-asc` | `RiSortAsc` |
| `dd-sort-desc` | `RiSortDesc` |
| `dd-expand` | `RiExpandUpDownLine` |
| `dd-collapse` | `RiContractUpDownLine` |
| `dd-undo` | `RiArrowGoBackLine` |
| `dd-redo` | `RiArrowGoForwardLine` |
| `dd-swap` | `RiArrowLeftRightLine` |

### 反馈 / 状态（6）

| dd-* | 归并的 Remix 来源 |
|---|---|
| `dd-info` | `RiInformationLine` |
| `dd-question` | `RiQuestionLine` |
| `dd-warning` | `RiAlertLine`、`RiErrorWarningLine` |
| `dd-check-circle` | `RiCheckboxCircleLine`、`RiCheckboxCircleFill` |
| `dd-close-circle` | `RiCloseCircleLine` |
| `dd-loader` | `RiLoader4Line` |

### 基础操作（21）

| dd-* | 归并的 Remix 来源 |
|---|---|
| `dd-plus` | `RiAddLine` |
| `dd-minus` | `RiSubtractLine` |
| `dd-close` | `RiCloseLine` |
| `dd-check` | `RiCheckLine` |
| `dd-delete` | `RiDeleteBinLine`、`RiDeleteBin6Line` |
| `dd-edit` | `RiEditLine`、`RiEdit2Line`、`RiPencilLine` |
| `dd-copy` | `RiFileCopyLine` |
| `dd-clipboard` | `RiClipboardLine` |
| `dd-download` | `RiDownloadLine` |
| `dd-upload` | `RiUploadLine` |
| `dd-refresh` | `RiCircleLine`、`RiRefreshLine`、`RiLoopLeftLine` |
| `dd-save` | `RiSaveLine` |
| `dd-external-link` | `RiExternalLinkLine` |
| `dd-share` | `RiShareForwardLine` |
| `dd-more` | `RiMore2Line` |
| `dd-drag` | `RiDraggable` |
| `dd-pin` | `RiPushpinLine`、`RiPushpinFill` |
| `dd-eraser` | `RiDeleteBack2Line`、`RiEraserLine` |
| `dd-cut` | `RiScissorsLine` |
| `dd-eye-off` | `RiEyeOffLine` |
| `dd-filter-off` | `RiFilterOffLine` |

### 文件 / 时间（12）

| dd-* | 归并的 Remix 来源 |
|---|---|
| `dd-file-text` | `RiFileTextLine` |
| `dd-file-add` | `RiFileAddLine` |
| `dd-file-code` | `RiFileCodeLine` |
| `dd-file-excel` | `RiFileExcelLine`、`RiFileExcel2Line` |
| `dd-file-list` | `RiFileListLine`、`RiFileList3Line` |
| `dd-file-pdf` | `RiFilePdfLine` |
| `dd-file-search` | `RiFileSearchLine` |
| `dd-file-warning` | `RiFileWarningLine` |
| `dd-folder-open` | `RiFolderOpenLine` |
| `dd-calendar` | `RiCalendarScheduleLine` |
| `dd-clock` | `RiTimeLine` |
| `dd-timer` | `RiTimerFlashLine` |

### 布局 / 视图（9）

| dd-* | 归并的 Remix 来源 |
|---|---|
| `dd-layout` | `RiLayoutLine` |
| `dd-layout-row` | `RiLayoutRowLine` |
| `dd-layout-column` | `RiLayoutColumnLine` |
| `dd-window` | `RiWindowLine` |
| `dd-table` | `RiTableLine` |
| `dd-join` | `RiMergeCellsHorizontal` |
| `dd-split` | `RiSplitCellsHorizontal` |
| `dd-float` | `RiPictureInPicture2Line` |
| `dd-dock` | `RiPictureInPictureExitLine` |

### 媒体 / 展示（8）

| dd-* | 归并的 Remix 来源 |
|---|---|
| `dd-play` | `RiPlayLine` |
| `dd-pause` | `RiPauseLine` |
| `dd-stop` | `RiStopLine` |
| `dd-music` | `RiMusicLine` |
| `dd-image` | `RiImageLine` |
| `dd-screenshot` | `RiScreenshotLine` |
| `dd-fullscreen` | `RiFullscreenLine` |
| `dd-fullscreen-exit` | `RiFullscreenExitLine` |

### 窗口控制 / 多选（2）

| dd-* | 归并的 Remix 来源 |
|---|---|
| `dd-maximize` | `RiCheckboxBlankLine` |
| `dd-checkbox-multiple` | `RiCheckboxMultipleBlankLine`、`RiCheckboxMultipleFill` |

### 系统 / 网络 / 安全（13）

| dd-* | 归并的 Remix 来源 |
|---|---|
| `dd-server` | `RiServerLine` |
| `dd-computer` | `RiComputerLine` |
| `dd-router` | `RiRouterLine` |
| `dd-wifi-off` | `RiWifiOffLine` |
| `dd-map` | `RiMap2Line` |
| `dd-scales` | `RiScalesLine` |
| `dd-unlock` | `RiLockUnlockLine` |
| `dd-user` | `RiUserLine`、`RiUserSharedLine` |
| `dd-flask` | `RiFlaskLine` |
| `dd-sun` | `RiSunLine` |
| `dd-moon` | `RiMoonLine` |
| `dd-keyboard` | `RiKeyboardLine` |
| `dd-mouse` | `RiMouseLine` |

### 文本 / 代码 / 数据（18）

| dd-* | 归并的 Remix 来源 |
|---|---|
| `dd-text` | `RiText` |
| `dd-paragraph` | `RiParagraph` |
| `dd-text-wrap` | `RiTextWrap` |
| `dd-font-size` | `RiFontSize` |
| `dd-format-clear` | `RiFormatClear` |
| `dd-list` | `RiListUnordered` |
| `dd-list-ordered` | `RiListOrdered`、`RiListOrdered2` |
| `dd-hashtag` | `RiHashtag` |
| `dd-braces` | `RiBracesLine` |
| `dd-function` | `RiFunctionLine` |
| `dd-terminal` | `RiTerminalBoxLine` |
| `dd-percent` | `RiPercentLine` |
| `dd-branch` | `RiGitBranchLine` |
| `dd-merge` | `RiGitMergeLine` |
| `dd-message` | `RiMessage2Line` |
| `dd-palette` | `RiPaletteLine`、`RiPaintLine` |
| `dd-quill` | `RiQuillPenLine` |
| `dd-send` | `RiSendPlaneLine` |

### 账号（2）

| dd-* | 归并的 Remix 来源 |
|---|---|
| `dd-login` | `RiLoginBoxLine`、`RiLoginCircleLine` |
| `dd-logout` | `RiLogoutBoxLine`、`RiLogoutCircleRLine` |

变体归并示例：`RiDeleteBinLine/RiDeleteBin6Line → dd-delete`、`RiEditLine/RiEdit2Line/RiPencilLine → dd-edit`、`RiFileExcelLine/2Line → dd-file-excel`、`RiFileListLine/3Line → dd-file-list`、`RiListOrdered/RiListOrdered2 → dd-list-ordered`、`RiListUnordered/RiListCheck(fas fa-list) → dd-list`、`RiLoginBoxLine/RiLoginCircleLine → dd-login`、`RiLogoutBoxLine/RiLogoutCircleRLine → dd-logout`、`RiPushpinLine/RiPushpinFill → dd-pin`、`RiRefreshLine/RiLoopLeftLine/RiCircleLine → dd-refresh`、`RiCheckboxCircleLine/Fill → dd-check-circle`、`RiAlertLine/RiErrorWarningLine → dd-warning`、`RiArrowUpWideLine → dd-arrow-up`、`RiArrowDownWideLine → dd-arrow-down`、`RiDeleteBack2Line → dd-eraser`、`RiPaintLine/RiPaletteLine → dd-palette`、`RiUserSharedLine → dd-user`、`RiCheckboxMultipleBlankLine/Fill → dd-checkbox-multiple`。

## 实活 `fas fa-*` 令牌 → dd-* 对照

| fa 令牌 | 出现位置 | 目标 dd-* |
|---|---|---|
| `fas fa-chevron-down` | GAccordion（ui/app） | `dd-chevron-down` |
| `fas fa-chevron-right` | GAccordion、GBreadcrumb（ui/app） | `dd-chevron-right` |
| `fas fa-times` | GAlert（ui/app） | `dd-close` |
| `fas fa-code` | layout/types.ts（app） | `dd-code` |
| `fas fa-cog` | BorderLayoutMain.vue（app） | `dd-settings` |
| `fas fa-exchange-alt` | BorderLayoutMain.vue（app） | `dd-proxy` |
| `fas fa-file-alt` | BorderLayoutMain.vue（app） | `dd-file-text` |
| `fas fa-info-circle` | layout/types.ts（app） | `dd-info` |
| `fas fa-list` | layout/types.ts（app） | `dd-list` |
| `fas fa-network-wired` | uiDefaults.ts（app） | `dd-globe` |
| `fas fa-redo` | BorderLayoutMain.vue（app） | `dd-refresh` |
| `fas fa-shield-alt` | layout/types.ts（app） | `dd-shield` |
| `fas fa-sort / fa-sort-up` | useRequestFiltering.ts（app） | `dd-sort-asc` |
| `fas fa-sort-down` | useRequestFiltering.ts（app） | `dd-sort-desc` |
| `fas fa-tools` | layout/types.ts（app） | `dd-tools` |

## 校验

```bash
pnpm icons:generate && pnpm icons:check && pnpm icons:review && pnpm type-check && pnpm test
```

## 迁移执行状态（2026-12-20，dingdong-icons 0.5.0）

- 本映射共 165 个 Remix 来源 → 137 个 `dd-*` 目标，全部目标已存在于 0.4.1 起的图标目录。
- 主仓库补充映射（扫描后新增的 3 个来源）：`RiFolderLine → dd-folder`、`RiLink → dd-link`、`RiFlowChart → dd-pipeline`。
- `dingdong-icons` 内部兜底：`feedbackIconMap` 已全部改为 `dd-*` 单色兼容组件；`fasIconMap` 83/91 改为 `dd-*`，剩余 8 条保留 RemixIcon 并记录在 [`icon-gap-list.md`](icon-gap-list.md)。
- `dingdong-ui` 与 `rustDingdong` 主应用的组件级 `Ri*` → `dd-*` 迁移随 `dingdong-ui@0.9.0` / 主应用对应分支落地。
