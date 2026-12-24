import { DD_ICON_NAMES_NAV } from './ddIconNamesNav'
import { DD_ICON_NAMES_PLUGIN } from './ddIconNamesPlugin'
import { DD_ICON_NAMES_DOMAIN } from './ddIconNamesDomain'
import { DD_ICON_NAMES_STATE } from './ddIconNamesState'
import { DD_ICON_NAMES_UI } from './ddIconNamesUi'
import { DD_ICON_NAMES_SECURITY } from './ddIconNamesSecurity'
import { DD_ICON_NAMES_NETWORK } from './ddIconNamesNetwork'
import { DD_ICON_NAMES_CODEC } from './ddIconNamesCodec'
import { DD_ICON_NAMES_WIDGET } from './ddIconNamesWidget'
import { DD_ICON_NAMES_PLATFORM } from './ddIconNamesPlatform'
import { DD_ICON_NAMES_ZODIAC } from './ddIconNamesZodiac'
import { DD_ICON_NAMES_SHANHAIJING } from './ddIconNamesShanhaijing'
import { DD_ICON_INNER as GENERATED_LINE_INNER, DD_ICON_SOLID_INNER as GENERATED_SOLID_INNER } from './generated/iconInner'

/** 全部 DdIcon 图标名称（联合类型，组件 props 与查表均以此为准）。 */
export const DD_ICON_NAMES = [
  ...DD_ICON_NAMES_NAV,
  ...DD_ICON_NAMES_PLUGIN,
  ...DD_ICON_NAMES_DOMAIN,
  ...DD_ICON_NAMES_STATE,
  ...DD_ICON_NAMES_UI,
  ...DD_ICON_NAMES_SECURITY,
  ...DD_ICON_NAMES_NETWORK,
  ...DD_ICON_NAMES_CODEC,
  ...DD_ICON_NAMES_WIDGET,
  ...DD_ICON_NAMES_PLATFORM,
  ...DD_ICON_NAMES_ZODIAC,
  ...DD_ICON_NAMES_SHANHAIJING
] as const

export type DdIconName = (typeof DD_ICON_NAMES)[number]

export const DD_ICON_NAME_SET: ReadonlySet<string> = new Set<string>(DD_ICON_NAMES)

export function isDdIconName(name: string): name is DdIconName {
  return DD_ICON_NAME_SET.has(name)
}

/** 线性图标内层片段（已剥外层标签，可直接嵌入 <svg viewBox="0 0 24 24">）。 */
export const DD_ICON_INNER: Record<DdIconName, string> = GENERATED_LINE_INNER

/** 实心变体内层片段；key 集合与线性版一致（scripts/check-icons.mjs 强校验）。 */
export const DD_ICON_SOLID_INNER: Record<DdIconName, string> = GENERATED_SOLID_INNER
