/** DdIcon 工程协作、自动化与智能扩展图标名称（K 类：工程/环境/脚本/沙箱/MCP/AI/报告/Git）。 */
export const DD_ICON_NAMES_PLATFORM = [
  // 工程 / 环境 / 配置 / 快捷键（8）
  'dd-project-new',
  'dd-project-open',
  'dd-project-lock',
  'dd-project-recover',
  'dd-variable',
  'dd-env-import',
  'dd-config-import',
  'dd-hotkey',
  // 脚本 / 沙箱 / 自动化 / AI / 报告 / Git（14）
  'dd-script-go',
  'dd-script-debug',
  'dd-sandbox',
  'dd-mcp',
  'dd-ai-assistant',
  'dd-ai-summary',
  'dd-report',
  'dd-report-export',
  'dd-webhook',
  'dd-batch-replay',
  'dd-schedule',
  'dd-system-metrics',
  'dd-git-commit',
  'dd-pull-request'
] as const

export type DdIconNamePlatform = (typeof DD_ICON_NAMES_PLATFORM)[number]
