/** DdIcon 模块导航类图标名称（A 类）。 */
export const DD_ICON_NAMES_NAV = [
  'dd-proxy',
  'dd-traffic',
  'dd-repeater',
  'dd-mock',
  'dd-intruder',
  'dd-session',
  'dd-environment',
  'dd-authz',
  'dd-pipeline',
  'dd-hammer',
  'dd-decoder',
  'dd-target',
  'dd-log',
  'dd-plugins',
  'dd-settings'
] as const

export type DdIconNameNav = (typeof DD_ICON_NAMES_NAV)[number]
