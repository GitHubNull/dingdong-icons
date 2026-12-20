/**
 * Font Awesome 类名 / 短名称 → 图标组件映射
 *
 * 历史代码中以 'fas fa-xxx' 字符串传递图标，统一在此解析。
 * 能映射到 dd-* 的条目优先使用单色兼容组件（跟随 currentColor、默认 24px）；
 * 尚无语义等价 dd-* 的条目暂保留 RemixIcon 组件，缺口见 docs/icon-gap-list.md。
 */
import type { Component } from 'vue'
import { ddIconComponent, ddMonoIconComponent } from './ddIconComponent'
import { isDdIconName } from './registry'
import {
  RiAlignLeft,
  RiBookmarkLine,
  RiForbidLine,
  RiHand,
  RiHeartLine,
  RiMenuLine,
  RiStarLine,
  RiVideoLine
} from '@remixicon/vue'

export const fasIconMap: Record<string, Component> = {
  // 反馈类
  'fas fa-info-circle': ddMonoIconComponent('dd-info'),
  'fas fa-info': ddMonoIconComponent('dd-info'),
  'fas fa-exclamation-triangle': ddMonoIconComponent('dd-warning'),
  'fas fa-exclamation-circle': ddMonoIconComponent('dd-warning'),
  'fas fa-question-circle': ddMonoIconComponent('dd-question'),
  'fas fa-check-circle': ddMonoIconComponent('dd-check-circle'),
  'fas fa-times-circle': ddMonoIconComponent('dd-close-circle'),
  'fas fa-times': ddMonoIconComponent('dd-close'),
  // 操作类
  'fas fa-trash': ddMonoIconComponent('dd-delete'),
  'fas fa-trash-alt': ddMonoIconComponent('dd-delete'),
  'fas fa-edit': ddMonoIconComponent('dd-edit'),
  'fas fa-pen': ddMonoIconComponent('dd-edit'),
  'fas fa-copy': ddMonoIconComponent('dd-copy'),
  'fas fa-paste': ddMonoIconComponent('dd-clipboard'),
  'fas fa-redo': ddMonoIconComponent('dd-refresh'),
  'fas fa-sync-alt': ddMonoIconComponent('dd-refresh'),
  'fas fa-search': ddMonoIconComponent('dd-search'),
  'fas fa-plus': ddMonoIconComponent('dd-plus'),
  'fas fa-minus': ddMonoIconComponent('dd-minus'),
  'fas fa-play': ddMonoIconComponent('dd-play'),
  'fas fa-pause': ddMonoIconComponent('dd-pause'),
  'fas fa-stop': ddMonoIconComponent('dd-stop'),
  'fas fa-download': ddMonoIconComponent('dd-download'),
  'fas fa-upload': ddMonoIconComponent('dd-upload'),
  'fas fa-cloud-upload-alt': ddMonoIconComponent('dd-upload'),
  'fas fa-share': ddMonoIconComponent('dd-share'),
  'fas fa-paper-plane': ddMonoIconComponent('dd-send'),
  'fas fa-star': RiStarLine,
  'fas fa-heart': RiHeartLine,
  'fas fa-bookmark': RiBookmarkLine,
  'fas fa-eye': ddMonoIconComponent('dd-eye'),
  // 列表 / 排序
  'fas fa-list': ddMonoIconComponent('dd-list'),
  'fas fa-list-ol': ddMonoIconComponent('dd-list-ordered'),
  'fas fa-sort': ddMonoIconComponent('dd-sort-asc'),
  'fas fa-sort-up': ddMonoIconComponent('dd-sort-asc'),
  'fas fa-sort-down': ddMonoIconComponent('dd-sort-desc'),
  'fas fa-bars': RiMenuLine,
  'fas fa-ellipsis-h': ddMonoIconComponent('dd-more'),
  // 设置 / 工具
  'fas fa-cog': ddMonoIconComponent('dd-settings'),
  'fas fa-cogs': ddMonoIconComponent('dd-settings'),
  'fas fa-tools': ddMonoIconComponent('dd-tools'),
  'fas fa-tachometer-alt': ddMonoIconComponent('dd-dashboard'),
  'fas fa-palette': ddMonoIconComponent('dd-palette'),
  'fas fa-sliders-h': ddMonoIconComponent('dd-settings'),
  // 安全 / 证书
  'fas fa-shield-alt': ddMonoIconComponent('dd-shield'),
  'fas fa-lock': ddMonoIconComponent('dd-lock'),
  'fas fa-unlock': ddMonoIconComponent('dd-unlock'),
  'fas fa-certificate': ddMonoIconComponent('dd-certificate'),
  'fas fa-key': ddMonoIconComponent('dd-key'),
  'fas fa-bug': ddMonoIconComponent('dd-bug'),
  // 导航 / 箭头
  'fas fa-home': ddMonoIconComponent('dd-home'),
  'fas fa-arrow-up': ddMonoIconComponent('dd-arrow-up'),
  'fas fa-arrow-down': ddMonoIconComponent('dd-arrow-down'),
  'fas fa-arrow-left': ddMonoIconComponent('dd-arrow-left'),
  'fas fa-arrow-right': ddMonoIconComponent('dd-arrow-right'),
  'fas fa-chevron-up': ddMonoIconComponent('dd-chevron-up'),
  'fas fa-chevron-down': ddMonoIconComponent('dd-chevron-down'),
  'fas fa-chevron-left': ddMonoIconComponent('dd-chevron-left'),
  'fas fa-chevron-right': ddMonoIconComponent('dd-chevron-right'),
  'fas fa-exchange-alt': ddMonoIconComponent('dd-proxy'),
  // 文件 / 文件夹
  'fas fa-folder': ddMonoIconComponent('dd-folder'),
  'fas fa-folder-open': ddMonoIconComponent('dd-folder-open'),
  'fas fa-file': ddMonoIconComponent('dd-file'),
  'fas fa-file-alt': ddMonoIconComponent('dd-file-text'),
  'fas fa-file-archive': ddMonoIconComponent('dd-file-zip'),
  'fas fa-file-image': ddMonoIconComponent('dd-image'),
  'fas fa-file-audio': ddMonoIconComponent('dd-music'),
  'fas fa-file-video': RiVideoLine,
  'fas fa-columns': ddMonoIconComponent('dd-layout-column'),
  'fas fa-align-left': RiAlignLeft,
  'fas fa-code': ddMonoIconComponent('dd-code'),
  'fas fa-code-branch': ddMonoIconComponent('dd-branch'),
  'fas fa-history': ddMonoIconComponent('dd-history'),
  'fas fa-inbox': ddMonoIconComponent('dd-empty-box'),
  'fas fa-user': ddMonoIconComponent('dd-user'),
  'fas fa-wifi-off': ddMonoIconComponent('dd-wifi-off'),
  'fas fa-image': ddMonoIconComponent('dd-image'),
  'fas fa-hand-paper': RiHand,
  // 网络 / 系统
  'fas fa-wifi': ddMonoIconComponent('dd-wifi'),
  'fas fa-database': ddMonoIconComponent('dd-database'),
  'fas fa-server': ddMonoIconComponent('dd-server'),
  'fas fa-network-wired': ddMonoIconComponent('dd-globe'),
  'fas fa-terminal': ddMonoIconComponent('dd-terminal'),
  'fas fa-window-restore': ddMonoIconComponent('dd-window'),
  'fas fa-calendar-day': ddMonoIconComponent('dd-calendar'),
  'fas fa-clock': ddMonoIconComponent('dd-clock'),
  'fas fa-filter': ddMonoIconComponent('dd-filter'),
  'fas fa-plus-circle': ddMonoIconComponent('dd-plus'),
  'fas fa-minus-circle': ddMonoIconComponent('dd-minus'),
  'fas fa-list-ul': ddMonoIconComponent('dd-file-list'),
  'fas fa-ban': RiForbidLine,
}

/**
 * 将 'fas fa-xxx'、短名 'xxx' 或 'dd-<kebab>' 解析为图标组件。
 * 未知名称返回 null，由调用方决定兜底策略。
 */
export function resolveFasIcon(name?: string | null): Component | null {
  if (!name) return null
  if (name.startsWith('dd-')) {
    return isDdIconName(name) ? ddIconComponent(name) : null
  }
  const key = name.startsWith('fas ') ? name : `fas fa-${name}`
  return fasIconMap[key] ?? null
}

/** 反馈类型（success/info/warning/error）→ 语义图标组件（单色跟随 currentColor） */
export const feedbackIconMap: Record<string, Component> = {
  success: ddMonoIconComponent('dd-check-circle'),
  info: ddMonoIconComponent('dd-info'),
  warning: ddMonoIconComponent('dd-warning'),
  error: ddMonoIconComponent('dd-close-circle')
}
