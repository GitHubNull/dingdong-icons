# 生肖 + 山海经图标扩充进度

## 锁定决策（2026-12-23 用户拍板）
- 生肖 12 × 3 气质 = 36 图标；山海经 10 角色（九尾狐/饕餮/烛龙/精卫/刑天/白泽/夸父/女娲/盘古/穷奇）× 3 气质 = 30 图标；共 66 图标 = 132 个 SVG（线性+实心成对）。
- 命名：dd-zodiac-<英文>（严肃/默认）/ -cute / -elegant；山海经 dd-sjh-<拼音> 同规则。
- 分组：新 ddIconNamesZodiac / ddIconNamesShanhaijing。
- 节奏：打样（鼠/虎/龙 × 3 气质）→ 用户确认 → 分批铺开。

## 波次
- [x] W0 脚手架：分组清单文件、check-icons.mjs NAME_LIST_FILES、registry/index 导出、测试数量更新（367→376）
- [x] W1 打样 9 图标（鼠/虎/龙 × 严肃/可爱/优雅）线实 SVG + 门禁全绿 + 浏览器验收（中心偏移已清零；rat-cute/tiger-cute 体量离群=设计如此）
- [x] W1 第二轮：用户否决优雅三枚+龙两枚（太抽象）→ 重画为强物种特征版（鼠侧影圆耳长尾尖、虎行走带纹、龙首角鬃须+火珠、萌龙角吻须+卷尾、优雅龙长身 S+角须+珍珠），终审通过
- [x] W1 第四轮（2026-12-23 终审通过）：用户拍板"按这个标准做"。三枚龙改为 AI 白描线稿流水线版——即梦 t2i（seedream_5.0_lite, 2K）生成白描 → 阈值 → skimage 骨架化 → 中心线折线（RDP）→ 24 网格归一化 → 线性=中心线描 1.5 / 实心=同中心线 outlinePath(1.5) 填充 + 琥珀点缀。已落盘替换 assets 旧打样，generate+check+type-check+test 全绿（376），中心偏移 |dx|,|dy|≤0.05，24/16px 验收可读（serious 偏繁=剪纸风格固有，设计如此）。**此流水线为 W2/W3 铺开标准**。
- [x] W1 第三轮（2026-12-23）：用户否决第二版"四不像"→ 下载 Lucide/Tabler/FontAwesome/GameIcons 参考（rat-lucide、dragon-tabler、dragon-fa、tiger-gameicons），提炼公式：鼠=弓背侧影+双圆耳+尖吻+拖地长尾（Lucide）；龙=蛇形 S 身+角+须+龙珠（Tabler/FA）；虎=全身条纹覆盖+圆耳+卷尾（GameIcons）。按公式重画 5 枚（dragon / dragon-cute / dragon-elegant / rat-elegant / tiger-elegant），线实成对 + 门禁全绿 + 居中 Δ≤0.5 + 浏览器浅/深 96/24px 验收
- [x] W1 龙终版落盘（2026-12-23）：skel-serious/cute/elegant 线实 6 文件替换 assets，用户"就先按这个标准来做吧"
- [x] W2 牛 ox × 3（2026-12-23 用户确认）：即梦二轮生成（首轮细节过密被 1.5 描边糊死，提示词加"极大留白、线条间距≥画面1/8"约束）；五官粘连路径剔除+手工正圆头/眼/鼻补件（compose-ox.mjs）；登记 ddIconNamesZodiac + 测试 376→379；门禁全绿，|dx|,|dy|≤0.23，评审页 512px 验收过
- [x] W2 兔 rabbit × 3（2026-12-23 用户确认）：serious-1/cute-1/elegant-2。新坑与修法：① 头+耳+眼相切 → 骨架单路径，剔除手工补件；② **offsetClosedPath 的 delta 是净偏移量须传 sw/2=0.75**（compose-ox 的鼻用 1.5 已过扩，用户已批不动）；③ 剔除粘连路径后归一化基准失效 → compose 脚本内 flatten 求 bbox 成组居中（centerShift）。落盘 382 枚全绿，偏移 ≤0.02
- [x] W2 蛇 snake × 3（2026-12-23 用户确认）：serious-1（眼镜蛇，眼部组件 idx5-9 换单琥珀眼）/cute-1（圆角蘑菇头手工补件）/elegant-2。**新修法：闭合图元实心派生须用 outlinePath(d, SW) 得填充带（环），offsetClosedPath 是外扩实体填充**（cute 头 15 单位宽时差异致命；兔耳已落盘不动）。compose-snake.mjs 手工件全部参数化（rr/quad），平移后生成。落盘 385 全绿，偏移 ≤0.05
- [x] W2 马 horse × 3（2026-12-23 用户确认，点缀返工后落盘）：cute 经三轮（圆头否决→手长脸"像狗猫"→**蛇参考图 i2i** 终版 ho2-2）；serious/elegant 沿用首轮。**点缀教训**：serious 眼点曾凭感觉放在耳基（应读源图：眉弧下 (9.65,8.3)）；elegant 头小不能用家族眼环（r+0.75 得到比头大的橙球），改 r0.32 小点。**i2i 密度传染教训**：蛇参考的密纹传染成马鬃 163 路径糊死。落盘 388 全绿，偏移 ≤0.02。**经验教训已固化 `.qoder/skills/lineart-icon-pipeline/`（含 5 个复用脚本）**
- [x] W2 羊 goat × 3（2026-12-23 用户三轮确认）：i2i 参考蛇-cute / 马-serious / 马-elegant 节点生成 6 候选挑 3（go-{cute,serious,elegant}-1）。**密纹外轮廓教训**：角脊/胡须排线 1.5 描边必糊死 → mane-silhouette 提外轮廓当 closed 图元（cute 双角+须、serious 角+须、elegant 角）；鬃毛丝浮空不成形直接剔除。**点缀教训②③**：源图眼位照搬到简化轮廓读感不对（serious 羊眼靠后上方→看似贴角）——按「渲染后读感」校正；**嘴线端帽教训**：中心距 ≥ 半宽+r 不够，圆头端帽会再探出半宽，须按端帽圆心距校验（serious 眼点返工三轮：(11.2,7.6)→(10.2,8.2) 贴嘴→终版 (11.5,6.9)→渲染 (12.13,6.88)，距嘴端帽 1.71、距角底边 3.84）；elegant (4.2,6.8) r0.32 在面三角内、距吻前角/颈背线 ≥1.3；眼环公式在嘴线近时让位实心点（ring 实心 r+0.75 会挤爆）。落盘 391 全绿，偏移 ≤0.02，评审页 512px 验收过
- [x] **W2 羊 goat 重制（2026-12-24，全自动流水线 v2 定版）**：用户指令"完全自动化、算法提取、零手工几何"。流水线 = 即梦生成（1:1，提示词直写橙黄 #f59e0b 圆点眼睛，直径≥3×线宽）→ auto-pipeline.py（颜色分割直读点缀坐标/半径，无琥珀时退回距离变换；>1280px 自动降采样 ~4× 提速）→ Vecline centerline 追踪（**坐标 (x,y) 序，汇合前须归一成 (y,x)，否则整体转置 90°**；vtracer CLI 无 centerline 模式已排除）→ 剔噪/密纹剪影 → 端帽感知 ring/fill 决策 → auto-compose.mjs 线实成对。三枚（serious-1/cute-2/elegant-2）已落盘替换旧手工版，391 枚门禁全绿。Serious 颈须并笔=源图密丝已知限制（与旧版一致）。
- [ ] **W5 全自动批次重制（2026-12-24 进行中）**：A 批 i2i 重生成 horse/ox/rabbit/snake ×3（24 候选）；B 批 t2i 新 rat/tiger/dragon ×3（18 候选）；C 批 t2i 猴/鸡/狗/猪 ×3（24 候选）；D 批山海经 10×3 t2i（60 候选，命名 dd-sjh-<拼音>）。**批次缺陷全扫修复**：① serious largest 眼过滤误杀正面脸第二只眼（牛/兔）→ 仅距离变换兜底路径启用 largest；② 眼环剔除误杀脸部轮廓段（兔 elegant"眼睛外边的皮面没连上"）→ 只剔 bbox 对角 <2.0 的短路径，长轮廓段永不剔除。
- [ ] W2 剩余 4 动物 × 3（猴/鸡/狗/猪）= W5 C 批
- [ ] W3 山海经 10 × 3（jiuweihu/taotie/zhulong/jingwei/xingtian/baize/kuafu/nvwa/pangu/qiongqi）= W5 D 批
- [x] W5-D 山海经 10×3 t2i（60 候选）落流水线（2026-12-24）：下载 60/60 → auto-pipeline 60/60（vecline 引擎，accent_source 全为 color）→ auto-compose 60 线实对 → offset-QA 全绿 → 评审 fragment 2 份已展示待用户挑选
- [x] W5 娃娃脸缺陷全批修复（2026-12-24，EditHere 点名蛇信子→同类扫描）：审计 66 枚定位 6 枚糊死（蛇/虎/猴/鸡/龙 serious）；稀疏头部提示词重生成 10 候选（蛇 v2 ×2 + 虎/猴/鸡/龙 v2 各 ×2，文件名 wa/wb-*-serious-{3,4}），流水线+QA+color 点缀 10/10 命中，评审已展示待用户挑选
- [ ] ~~W5 用户挑选~~ **作废（2026-12-24 用户否决：几乎全批描摹线条太粗、糊在一起，重来）**
- [x] **W6 X 波全量重制流水线完成（2026-12-24）**：66 枚按极简模板重生成（≤6 笔、间距≥1/5、禁排线纹理阴影，主体 60%），132 候选全链路：即梦 66 提交（gen/*.json 持久化）→ 下载 132/132 → auto-pipeline 132/132（vecline，accent_source 全 color）→ auto-compose 132 线实对 → offset-QA 全绿 → 评审 fragment 5 份已展示。**线宽教训**：用户三轮指正"算法描摹线太粗"（非源图问题）——1.5→1.0→0.75 仍否，**0.5 定稿**（auto-compose 默认 --stroke 0.5；蛇/龙缠绕结构样例验证，龙头在 1.0 糊死、0.5 分离）；演示样例必须用最易翻车的缠绕结构不能用平均值。生成器/脚本/jobs 全在 `.scratch/xwave/`（/tmp 被清理事故后改持久化）。即梦 project ID：6629f2b1-9223-4fc5-8bd5-b4de69fcb4f7
- [x] W6 用户挑选（2026-12-24 交互选择页双轮）：首轮 40/26（重画 26）→ R 波重画 26×3 候选 + 全量 66 组 0.5/0.25 双线宽对比页（中文标识/源图/悬停提示词/山海经介绍/重画批注输入框）→ 终轮 **63 组选定 + 3 组带批注重画**（dog-serious 耳朵/ pangu-serious 开天气势 / xingtian-serious 无头）→ **线宽用户定档 0.25**（0.5 不再生成/展示，auto-compose 默认改 0.25）
- [x] **W6 收尾完成（2026-12-24）**：picks-final（63 选定）+ picks-r2（3 组带批注：狗耳/盘古树斧/刑天无头，修提示词后用户终选）→ 66 枚全部落盘 assets（**线宽 0.25**，land.py 一键组装）。**组装端两处门禁适配**：①环点缀圆须显式声明 stroke-width（门禁按元素 stroke-width 算外对齐）；②多点缀（刑天乳目/cute 双眼）禁用环式豁免 → 一律同 r 实心点（IoU=1）。登记 ddIconNamesZodiac 36 名（补猴/鸡/狗/猪）+ ddIconNamesShanhaijing 30 名；测试计数 391→433；**门禁全绿**：icons:check 433、type-check、19/19 test；96/24/16px 浅深底浏览器验收过（评审页模板硬编码 1.5 描边不作数，须 rsvg 直渲资产）。工具链固化：`.scratch/xwave/`（build-jobs/run-gen/post-r/land/serve/select 页系列），线宽默认 0.25 在 auto-compose
- [x] W4 文档同步（2026-12-24 随 v0.7.0 发版完成：README/AGENTS/CHANGELOG/三教程/缺口清单/roadmap-catalog 计数与分组全量对齐 433/12 组）
- [x] W4 文档同步（2026-12-24 随 v0.7.0 发版完成：README/AGENTS/CHANGELOG/三教程/缺口清单/roadmap-catalog 计数与分组全量对齐 433/12 组）

## 打样清单（W1，全部完成线实成对）
- [x] dd-zodiac-rat / -cute / -elegant
- [x] dd-zodiac-tiger / -cute / -elegant
- [x] dd-zodiac-dragon / -cute / -elegant

## 打样设计手法（供铺开时复用）
- **AI 白描流水线（终审标准，W2/W3 一律走此路）**：tmp/skeleton-trace.py（骨架中心线→JSON）+ /tmp/icon-ref/build-skel.mjs（线/实派生）+ compose-*.mjs（手工补件组装）。提示词要点：白描线稿、均匀线宽、无填充色块、全身 ≤12 笔大弧线、**极大留白、线条间距≥画面 1/8**（首轮牛因细节过密整枚糊死，量化约束后通过）；每风格出 2 候选挑 1。反例教训：细密鳞片/排线糊死；鱼形风险动物（龙/蛇）必须写马首/鹿角/后掠鬃/长须等物种特征词。
- **五官粘连修正（牛的经验）**：AI 图五官常与轮廓线相交 → 骨架粘连成单路径被 RDP 抹平。修法：源图叠 24 网格线读坐标（tmp/grid-*.py），剔除粘连路径，手工补正圆头/双眼（dd-accent-fill 同 r）/椭圆鼻（offsetClosedPath）；眼睛一律手工琥珀点缀，不依赖骨架残留。
- 点缀：严肃=单琥珀眼（线空心环+实心点 r+sw/2）；可爱=琥珀双眼同 r（dd-accent-fill）；优雅=单琥珀眼。
- 严肃=正面头像自然比例；可爱=大圆脸+琥珀双眼（双 dd-accent-fill 同 r）；优雅=侧影/圆环构图+单点缀（尾尖/眼睛/珍珠）
- 点缀策略：单点缀=线性空心环+实心同外径圆点（豁免 IoU）；双眼睛=线实同 r 实心点（IoU=1）
- 实心派生：附体附属件（耳/角/须/尾）用 strokeOutline 胶囊与主体融合；面部细节（嘴/纹/鼻）作 evenodd 切槽；槽宽 1.2、胶囊宽 1.5（优雅龙脊 2.0）
- 工具：tmp/proto-solid.mjs 算 strokeOutline 派生路径；tmp/translate-svg.mjs 整体平移居中（已修复隐式命令分段粘连 bug）
- 居中门禁：评审页 Δ 绝对值 ≤0.5；动物头身体量普遍高于功能图标中位数，体量离群走目检分流
- [x] W6 猪 serious 耳朵修复（2026-12-24 用户点名"耳朵太大太宽，要纤细如内耳"）：AI 重生成两批（R1 带嘴线被否猥琐/搞笑，R2 无嘴线亦全否）→ 改走手工几何：以落盘版为基准，auto.json 路径级手术——idx1 大耳上弧（10.9,5.73→19.67,6.5 宽 8.8）替换为纤细叶形耳（基座同锚点、尖 (12.28,3.70)、宽 ≤0.6），idx5 耳下缘改贴头背线切向汇入背线起点消尖角（V3 方案；V1 颈后缺口方案被否）。earfix json 存档 .scratch/xwave/rauto-r-pig-earfix-v3.json；433 门禁全绿（check/type-check/19 test），96/24/16 浅深底 rsvg 验收过。**教训：AI 侧脸猪反复出猥琐/搞笑表情时，应直接改落盘几何而非无限重生成**
- [x] W6 猪耳朵纤细化翻车与回滚（2026-12-24）：手工叶形耳第一版太细≈改没耳朵（用户发火「能通过吗」）→ 立即回滚原版（rauto-r-pig-serious-3.json 重组合，逐字节还原）；候选 A/B（竖立纤细环耳+贴头背线消尖角）做完评审页待选，用户「算了就这个吧」=保留原版大圆耳。终态：assets 为原版，433 门禁+19 test 全绿。**教训：几何手术改动幅度必须以「实尺寸仍可辨」为底线，改后先给用户看再落盘；用户对某部位只要"纤细"时，先出多档尺寸候选而非单发**
