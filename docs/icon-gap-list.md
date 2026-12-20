# 图标缺口清单（dingdong-icons）

本文件是「尚无语义等价 `dd-*` 图标的 RemixIcon 兜底映射」的唯一事实来源，供后续补充图标库时逐项消化。
主应用侧残留（生产代码 / 测试 / 动态兼容入口）汇总见 `rustDingdong/doc/ai/图标缺口清单.md`。

## 1. `fasIconMap` 保留 RemixIcon 的条目（8 条）

`src/fasIconMap.ts` 的 91 条历史映射中，83 条已指向 `dd-*` 单色兼容组件；以下 8 条因当前 365 个 `dd-*` 图标中没有语义/造型等价项而暂保留 RemixIcon 组件。补齐对应 `dd-*` 后，在 `fasIconMap.ts` 中改为 `ddMonoIconComponent('<dd-name>')` 并更新 `test/fasIconMap.spec.ts` 与本节。

| `fas` 令牌 | 现映射 RemixIcon | 建议新增 `dd-*` | 说明 / 造型要点 |
|---|---|---|---|
| `fas fa-align-left` | `RiAlignLeft` | `dd-align-left` | 文本左对齐：四条左对齐长短横线 |
| `fas fa-ban` | `RiForbidLine` | `dd-ban` | 禁止：圆环 + 45° 斜杠 |
| `fas fa-bars` | `RiMenuLine` | `dd-menu` | 汉堡菜单：三条等长横线 |
| `fas fa-bookmark` | `RiBookmarkLine` | `dd-bookmark` | 书签/收藏：底部凹口标签带 |
| `fas fa-file-video` | `RiVideoLine` | `dd-file-video` | 视频文件：折角文件 + 播放三角 |
| `fas fa-hand-paper` | `RiHand` | `dd-hand` | 手掌/停止：五指手掌轮廓 |
| `fas fa-heart` | `RiHeartLine` | `dd-heart` | 心形/喜欢 |
| `fas fa-star` | `RiStarLine` | `dd-star` | 五角星/评分/收藏 |

> 说明：`fas fa-plus-circle` / `fas fa-minus-circle` 已归并到 `dd-plus` / `dd-minus`；`fas fa-cloud-upload-alt` 归并到 `dd-upload`；`fas fa-tachometer-alt` 归并到 `dd-dashboard`；`fas fa-certificate` 归并到 `dd-certificate`；`fas fa-list-ul` 归并到 `dd-file-list`；`fas fa-inbox` 归并到 `dd-empty-box`；`fas fa-ellipsis-h` 归并到 `dd-more`；`fas fa-share` 归并到 `dd-share`。语义相近但非完全同形，权衡后按“操作语义优先”收编。

## 2. 兼容出口（非缺口，需长期保留）

| 入口 | 说明 |
|---|---|
| `dingdong-icons/remix`（`src/remix.ts`） | `export * from '@remixicon/vue'` 统一转出口，保证消费方与库内使用同一份 peer 实例。 |
| `@remixicon/vue` peerDependency | 上述 8 条缺口映射与外部消费方直接使用 RemixIcon 时仍需安装。 |

## 3. 迁移状态

- `feedbackIconMap`：已全部迁移为 `dd-*` 单色兼容组件，无残留。
- `fasIconMap`：83 / 91 迁移为 `dd-*`，8 条保留（见上表）。
- `docs/icon-dedupe-map.md`：165 个 Remix 来源 → 137 个 `dd-*` 目标，全部目标均在 0.4.1 目录中存在；主应用与 `dingdong-ui` 的组件级迁移见下游仓库。
