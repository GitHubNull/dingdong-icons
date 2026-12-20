/** DdIcon 组件控件与视图状态图标名称（J 类：表格/树/搜索/查看器/布局/导航/窗口/空态）。 */
export const DD_ICON_NAMES_WIDGET = [
  // 表格 / 树 / 列表（10）
  'dd-column-settings',
  'dd-column-resize',
  'dd-column-freeze',
  'dd-row-group',
  'dd-tree',
  'dd-kanban',
  'dd-timeline',
  'dd-virtual-scroll',
  'dd-pagination',
  'dd-select-all',
  // 搜索 / 查看器 / 编辑（9）
  'dd-search-regex',
  'dd-search-case',
  'dd-search-word',
  'dd-path-filter',
  'dd-line-numbers',
  'dd-auto-scroll',
  'dd-html-preview',
  'dd-find-replace',
  'dd-context-menu',
  // 布局 / 导航 / 窗口 / 反馈（14）
  'dd-layout-grid',
  'dd-layout-tabs',
  'dd-sidebar',
  'dd-sidebar-right',
  'dd-breadcrumb-home',
  'dd-home',
  'dd-notification',
  'dd-notification-off',
  'dd-minimize',
  'dd-restore',
  'dd-pin-off',
  'dd-folder',
  'dd-empty-data',
  'dd-drag-handle'
] as const

export type DdIconNameWidget = (typeof DD_ICON_NAMES_WIDGET)[number]
