/**
 * DdIcon 山海经主题图标名称：默认=严肃气质，-cute=可爱调皮，-elegant=优雅。
 * 角色：九尾狐 jiuweihu、饕餮 taotie、烛龙 zhulong、精卫 jingwei、刑天 xingtian、
 * 白泽 baize、夸父 kuafu、女娲 nvwa、盘古 pangu、穷奇 qiongqi。
 */
export const DD_ICON_NAMES_SHANHAIJING = [
  'dd-sjh-jiuweihu',
  'dd-sjh-jiuweihu-cute',
  'dd-sjh-jiuweihu-elegant',
  'dd-sjh-taotie',
  'dd-sjh-taotie-cute',
  'dd-sjh-taotie-elegant',
  'dd-sjh-zhulong',
  'dd-sjh-zhulong-cute',
  'dd-sjh-zhulong-elegant',
  'dd-sjh-jingwei',
  'dd-sjh-jingwei-cute',
  'dd-sjh-jingwei-elegant',
  'dd-sjh-xingtian',
  'dd-sjh-xingtian-cute',
  'dd-sjh-xingtian-elegant',
  'dd-sjh-baize',
  'dd-sjh-baize-cute',
  'dd-sjh-baize-elegant',
  'dd-sjh-kuafu',
  'dd-sjh-kuafu-cute',
  'dd-sjh-kuafu-elegant',
  'dd-sjh-nvwa',
  'dd-sjh-nvwa-cute',
  'dd-sjh-nvwa-elegant',
  'dd-sjh-pangu',
  'dd-sjh-pangu-cute',
  'dd-sjh-pangu-elegant',
  'dd-sjh-qiongqi',
  'dd-sjh-qiongqi-cute',
  'dd-sjh-qiongqi-elegant'
] as const

export type DdIconNameShanhaijing = (typeof DD_ICON_NAMES_SHANHAIJING)[number]
