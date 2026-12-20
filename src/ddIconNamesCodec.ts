/** DdIcon 编解码、报文视图与数据格式图标名称（I 类：Decoder/Comparer/序列化/文件格式）。 */
export const DD_ICON_NAMES_CODEC = [
  // 编码 / 加解密 / 压缩（13）
  'dd-jwt',
  'dd-hash',
  'dd-hash-check',
  'dd-encrypt',
  'dd-decrypt',
  'dd-base64',
  'dd-url-encode',
  'dd-unicode',
  'dd-html-entity',
  'dd-gzip',
  'dd-archive',
  'dd-unarchive',
  'dd-qr-code',
  // 序列化与文件格式（12）
  'dd-json',
  'dd-xml',
  'dd-yaml',
  'dd-file-csv',
  'dd-file-har',
  'dd-file-json',
  'dd-file-xml',
  'dd-file-yaml',
  'dd-file-zip',
  'dd-file-html',
  'dd-file-binary',
  'dd-hex-edit',
  // 对比 / 报文视图 / 转换链（12）
  'dd-diff',
  'dd-word-diff',
  'dd-byte-diff',
  'dd-raw-view',
  'dd-pretty-view',
  'dd-render-view',
  'dd-copy-curl',
  'dd-copy-python',
  'dd-regex',
  'dd-charset',
  'dd-data-transform',
  'dd-escape'
] as const

export type DdIconNameCodec = (typeof DD_ICON_NAMES_CODEC)[number]
