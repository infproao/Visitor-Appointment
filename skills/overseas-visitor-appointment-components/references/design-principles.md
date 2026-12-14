# 设计原则与交互规则（Design Principles）

> 本文件是**跨页面、跨组件**的设计原则与冻结口径，是接需求后的第一道约束。每条原则都给出「判据」，便于人工核对与 `npm run gate` 脚本判定。
> 逐组件 API 见 `components/README.md`；逐页面模式见 `pages/README.md`；精确数值见 `design-tokens.md` / `design-spec-from-figma.md` 第九节。

## 一、总纲：复用优先，不重新还原设计稿

> 用户 2026-11-12 裁决：「我搭建出模板和组件是希望接到需求后识别到已有页面或者符合直接调用，而不是去设计稿取精确数值」。

**模板 + 组件库是为了复用，不是为了每次重新还原设计稿。** 组件内部的视觉（尺寸、间距、字号、图标、颜色）是**已冻结的资产**，不是每轮需求都要重新去 Figma 取一遍数值再改一次。

### 接需求的标准顺序

1. 先查 `src/pages/` 有没有对应页面、模板工作台有没有对应卡片，再查 `components/README.md` / `component-registry.md` 第二节有没有对应组件；
2. **命中 → 只写组装层**：在页面里放组件、传 prop、给数据；组件内部一律不动；
3. 组件能力不够 → 优先用现有 prop；确实缺能力才补**最小**的那个 prop，不顺手重画视觉；
4. **只有两种情况才去 Figma 取精确数值**：① 首次沉淀一个全新组件 / 全新页面；② 用户明确说「按设计稿校准」或给了截图且要求逐像素对齐。其余一律不去；
5. 用户给了截图就按截图裁决，截图与 Figma 冲突时不再翻 Figma 争论，一句话说明差异即可。

**判据**：一轮需求里，若改了 `src/components/figma/` 下组件的内部样式、或调用了 Figma REST API 取数值，必须属于上述两种情况之一，否则视为绕路。

> 反面案例（2026-11-11）：需求只是「新建预约访客信息加同行人 / 车辆卡片并撑满」，组件和页面都在，却跑去 Figma `1087:25278` 取一整套数值、改 `ListCard` 内部间距和按钮字号、给组件加 3 个 prop、连带改另外两个页面。按总纲应只动 `AppointmentFormPage.vue`。

## 二、组装层优先：定位到页面位置直接加

> 用户 2026-11-11 裁决：「人员和车辆的卡片都是有的，新建页面也是有的，我的理解是定位到页面位置直接添加就好，现在反而绕了一大圈」。

- 「组件已有 + 页面已有 → 改一处」的需求，**默认只动目标页面 1 个文件**；能删几行 CSS 解决的，不要新增组件调用、不要加 prop、不要顺手改组件内部视觉。
- 诊断是必要的（组件可能已存在但被页面 CSS 隐藏 / 撑满规则失效），但**到此为止**；发现同类问题在别的页面，记下来、等用户决定，不要顺带清干净。
- 上一轮刚定的规则（如「页面不得覆盖组件布局」）是**约束不是任务**；遇到旧写法不必当轮全部整改。
- 扩面（改组件 API / 动其它页面 / 重打 zip / 全套回归）前先问一句，或至少在回复里说明「我多做了什么、可回退」。

## 三、组件能力不够或未覆盖 → 先问、等裁决、给交互方案

> 用户 2026-11-13 裁决。

命中「组件缺这个能力 / 注册表里没有这个组件」时，不得直接扩通用组件、自造页面结构、或用临时 HTML / 页面 CSS 绕过。必须先输出：

1. 缺的是什么能力、命中哪个组件 / 哪个 prop；
2. **2–3 个可行的交互方案**，各自说明改哪些文件、对现有页面与组件的影响、是否符合多语言换行 / 长标题 / 弹层底色等既有口径；
3. 推荐方案与理由。

**等用户明确裁决选一个后才动手**；裁决后仍优先用现有 prop，确实缺才补最小 prop。

当前登记在案的能力缺口：`Field` 只读态单行 `<input>` 无法换行（顶部园区名换行仍待裁决）、`CollapseItem` / `FieldCheckbox` / `ScanFrame` 未沉淀。（`IconBox` 图标集缺口已于 2026-12-14 裁决落地，不再列缺口。）

## 四、视觉与组件复用

| # | 原则 | 判据 |
|---|---|---|
| P1 | Figma 组件是视觉唯一来源；Vant 只提供行为，不使用默认 Vant 视觉 | 页面 / 组件里无裸 `van-*` 默认外观承担视觉 |
| P2 | 页面必须调用已注册组件，禁止用原生 HTML 或自绘结构替代 | `npm run gate` 的「组件复用」项通过 |
| P3 | 每个组件绑定 Figma Node ID，且必须带「所在页面 > 位置 > Figma 名称」，禁止只写裸 `数字:数字` | 查 `figma-node-index.md`，查不到标「待确认」 |
| P4 | 禁止「类推」与「默认值填空」：组件落地前逐属性读 Figma，实测用 `getBoundingClientRect` + `getComputedStyle` 回读，差值 > 1px 不通过 | 登记到 `component-fidelity-checklist.md` |
| P5 | 组件名全量去掉 `Figma` 前缀；CSS 类名 `figma-*`、目录 `components/figma/`、画布类 `.figma-phone` 保留 | 命名核对 |
| P6 | 位图素材必须引用用户提供并放入 `src/assets/` 的原图；禁止字符、默认图标、CSS 拼角或 SVG 重画顶替 | 资源索引见 `assets/README.md`；门禁 G9 拦占位图与自绘取景框 |
| P7 | 页面范围限 375 手机画布，禁止横向滚动；所有页面 `scrollWidth == clientWidth` | 浏览器实测 |
| P8 | 组件、页面模板、业务页面并行维护；组件与页面是一对多复用，不是一个页面一个组件 | 无重复实现 |

## 五、页面不得覆盖组件布局模型（规则 11 / 12）

> 起因：安保端详情页写 `.sd-tabs { display:block }`，把 `Tabs` 内部的 `display:flex` 静默顶掉，三个页签退回 72px 挤在左边。

组件根元素的 class 会与页面传入的 class **合并**，页面 scoped 样式与组件 scoped 样式特异性相同，打包后**谁声明在后谁生效**。因此：

- 页面**禁止**覆盖组件的 `display` / `flex` / `grid` / `position` / `float` 以及组件的 `padding`；
- **固定尺寸与底色**（`width` / `height` / `background`）也必须走 prop，不得在页面写死；
- 唯一允许的例外是「容器内自适应」的 `:deep(.x) { width: 100% }`（组件没有满宽 prop 时让它在卡片里铺开，不改变组件内部布局）；
- 组件缺 prop 时，**先给组件补 prop 再调用**；组件把「页面可调的外观」收敛成 prop 并在注册表 2.0 备注（参考 `Tabs` 的 `full` / `height` / `background`、`ListCard` 的 `full` / `padding` / `addIcon`）。

## 六、多语言与长标题：一律换行

> 用户 2026-11-12 裁决：「切换为多语言如果不允许截断或者隐藏，超出屏幕；可以进行换行多语言策略」。

- 可变文案（尤其泰语 / 英语长文案）**一律换行**，不允许截断、省略号、隐藏或溢出屏幕；
- 组件里**禁止**给 i18n 文案写 `white-space:nowrap + text-overflow:ellipsis + overflow:hidden` 三件套；需要单行省略的只限「姓名 / 值」这类有界数据，且要显式说明；
- 正确写法：`white-space:normal; overflow-wrap:anywhere; word-break:break-word`；勾选框 `align-self:flex-start` 保持首行对齐；
- **长弹层标题一律换行**，不允许截断、省略号或被右上关闭按钮遮挡：`Popup.vue` header 用 `min-height` + 左右 60px 安全内边距，`h2` 显式换行；
- 三语 `zh` / `en` / `th` 同一组 key 齐全，缺一个就会在控制台出现 `vue-i18n missing key`。

## 六·补、固定底部操作栏（S-01）

> 用户裁决：详情页底部按钮条第一版高度 / 内边距不对、内容被遮挡；白色卡片与底栏间距变成 28px（卡片自带 margin 12 + 页脚 padding 16 叠加）。

- **尺寸**：底栏左右 `16`、上下 `8`，固定在画布底部，整条高 `60`；按钮高 `40`；
- **间距**：卡片与底栏间距 `12`；内容区底部预留 `72`（底栏 60 + 间距 12），避免最后一张卡被底栏压住；
- **间距只算一层**：禁止卡片自带 `margin 12` 再叠加页脚 `padding 16` 得到 28px；底栏与内容的间距由内容区 `padding-bottom: 72` 统一表达；
- **组件复用**：底栏主操作复用 `Button`；无边框的次要「更多」入口用 `MoreButton`（S-02），不在页面自绘图标 + 文字；
- 数值以浏览器实测为准（`getBoundingClientRect` + `getComputedStyle` 回读高度 / 间距），不能只看代码。

## 七、弹层与协议交互

> 用户 2026-11-12 澄清：「背景是 F2F3F5，内容卡片是白底」。

- 底部 `Popup` / `LanguagePopup` / `MemberSelectionFlow` / `PersonListPopup` 外层背景 `#F2F3F5`，内部内容卡片（`.agreement-card` / `.list` / `.member-popup__list`）白底 `#FFFFFF`；
- 居中 `Dialog` 与日历 / 级联保持组件内白底，**不再全局强制 `van-popup` 根白底**；
- 协议确认 `Dialog` 按钮顺序：左「返回」、右「同意并继续」；
- 协议名称统一 `#00AAA6` 且可点击打开对应 `Popup`；
- Popup 内「我已阅读…」按钮会勾选对应协议并关闭弹层；
- 弹层统一经 `usePopupTeleport()` 挂进 `.figma-phone` 375 画布，不相对桌面视口居中；
- 关闭按钮 `×` 放**右侧**且用 flex 居中，不用文字 `×` + `line-height`。
- **弹层滚动归属**：弹层最大高度 = 屏高 − 80px；header 与关闭按钮固定不随滚动，内容区（`.body` / `__body`）独立 `overflow-y: auto`，`overscroll-behavior: contain`；弹层打开时**背景页面不滚动**（由 Vant lock-scroll 锁定 body，不要再写「允许整页滚动」的覆盖）；带搜索框的弹层，搜索框包在 `.popup-search` 内随内容滚动并吸顶。**内层卡片 / 列表只排布局**，不要再设 `min-height/max-height` 或自己的 `overflow-y`，否则双层滚动会把抽屉高度算小、底部背景留缝，透出背景页固定底栏按钮。
- **同一触发点只允许一层弹窗**：组件自带弹层（如 `UserCard` / `VehicleCard` 的人员 / 车辆列表 `PersonListPopup`）时，**页面不要再在外层套一层相同 Popup**；点「更多」只开组件内那一层。禁止两层相同叠层。

### 弹层交付核对清单（逐项过，门禁能判的已标注）

> 这些是跨工具反复踩过的坑：双层滚动、两层相同弹窗、底栏透出、按钮被裁、自绘占位素材。生成 / 修改弹层后按此核对。

| # | 必查项 | 判定 / 参照 | 门禁 |
|---|---|---|---|
| 1 | 抽屉最高 = 屏高 − 80px；全屏扫码页用 `100dvh`，**禁止写死 812px** 等固定高度 | `Popup.vue` / `ScanFrame.vue` | G8 宽度同款口径；高度人工回读 `getBoundingClientRect` |
| 2 | 只有 `.body` 一层滚动；内层卡片 / 列表**不套** `min/max-height`、不自写 `overflow-y`；背景被锁不滚动 | 见上「弹层滚动归属」 | G3 结构；双层滚动人工核对 |
| 3 | 同一触发点只一层弹窗；组件自带弹层时外层不再套同类 Popup | 见上「单层弹窗」 | 人工核对 |
| 4 | 弹层背景铺满到底，背景页 `fixed` 底栏被盖住，**不透出按钮半圆**。背景页固定底栏在弹层打开期间不渲染（`v-if` 去掉）：底栏 `fixed` 相对视口定位，遮罩 / 抽屉裁剪在手机画布内，画布未占满视口时底栏底部会落到画布外被漏盖；模态遮挡下背景操作条本就不可见 | 实测弹层 `bottom`、底栏 `z-index` 与弹层打开时底栏是否仍在 DOM | 人工核对 |
| 5 | 关闭钮右侧 `IconBox`；长标题换行、不被关闭钮遮挡；不使用文字 `×` + `line-height` | `Popup.vue` header | G5 长标题换行 |
| 6 | 外层 `#F2F3F5`、内容卡白底；不全局强制 `van-popup` 白底 `!important` | 见上「背景口径」 | G6 |
| 7 | 取景框 / 二维码 / 插画 / banner 用用户原图，禁 CSS 拼角、SVG 重画、`placeholder` 占位图 | `assets/README.md` 第三节 | G9 |
| 8 | 弹层交互保留：关闭、回填、选中、提示可用，不能当静态图 | `component-fidelity-checklist.md` | G7 组件交互 |

## 八、结果级约束（生成产物必须满足）

> 这一节是 2026-11-13 跨模型实测后新增：仅有「先读什么」的过程约束不够，跳过后没有代价，必须规定**结果里必须有什么**。

1. **产物形态**：必须是可运行的 Vue 3 + Vite 工程，从 `templates/project-starter/` 复制；**禁止用纯单文件原生 HTML 替代 Skill 的组件库工程**。
2. **必用组件核对表**：按 `components/README.md` 第六节逐场景核对，缺一项即不合格。
3. **确认页只读字段**：必须 `Field state="readonly"` 的**上下结构**（标题在上、值在下）；**禁止** `.row__label` 左 + `.row__value` 右的两列键值行。
4. **同行人 / 车辆**：必须用 `UserCard` / `VehicleCard`（基于 `ListCard`）；禁止自绘 `.tags` / `.tag` / `.vehicles` / `.vehicle` / `.addbtn`；添加按钮无加号。
5. **不得把未确认的业务规则写成事实**：数量上限、字符长度、车牌规则等只来自需求输入。
6. **不得自造结构**：禁止 `document.createElement` 手拼业务列表、自绘 form-sheet 添加弹层、自绘 checkbox / popup / dialog。
7. **组件交互必须保留**：点击、回填、弹层、选中态、删除 / 清空、保存并继续保持聚焦，不能当静态图。
8. **页面根容器宽度自适应**：根容器一律 `width: 100%; max-width: 375px; margin: 0 auto`，在 390 / 414 等更宽真机上左右边距仍保持 16px；**禁止写死 `width: 375px`**（配 `@media (max-width:375px)` 兜底），否则宽屏上卡片距屏幕边会被撑成 24 / 36px。
9. **位图素材不得自绘 / 占位顶替**：取景框、二维码、空态插画、banner、照片等位图，必须引用用户提供并放入 `src/assets/` 的原图（如扫码取景 `scan-frame.png`=SQ.png、二维码 `qr-code.png`=SCQ.png）；**禁止**用 CSS 拼四角边框、SVG 重画、文件名带 `placeholder` 的占位图顶替。拿不到原图时，先在项目目录找最近新增的 png / svg；仍缺则标「待确认」，不得自行绘制。
10. **同语义文案全局一致**：同一个动作 / 状态在所有页面用同一套用词，不能一处叫「确认」、另一处叫「确定」，也不能同义混用；新增按钮 / 状态文案前先对照已有同语义用词，三语 `zh` / `en` / `th` 的 key 与中文语义保持一致（T-01）。
11. **踩过一次的坑不许出现第二次（防复发基线）**：`references/demo-issue-log.md` 中状态为「已确认 / 已收纳」的条目，是本产物**必须满足的硬性结果约束**，不是参考建议。生成或修改对应页面 / 组件 / 弹层前，先按台账同类条目对照；已被门禁覆盖的由 `npm run gate` 拦截，未覆盖的列入自检清单逐条核对。**同一问题在同一项目内不允许复发第二次**；新踩到、尚未判明是否共性的坑先登记台账，人工确认是共性后再回流成规则，AI 不擅自把个案写成通用约束。
12. **内嵌弹层页的固定底栏随弹层隐藏**：内嵌弹层（Popup / Dialog / 以 `Popup` 结尾的组件）打开期间，背景页 `position: fixed` 的固定底栏必须随弹层显隐（`v-if` 绑定弹层状态，如 `panel !== 'issue'`）。模态遮挡下背景操作条本就不可见，禁止只靠 z-index 压盖；底栏 `fixed` 相对视口定位，遮罩 / 抽屉裁剪在手机画布内，画布未占满视口时底栏会落到画布外被漏盖。

`npm run gate` 是可执行判定；未通过项如实标注，不写成已完成。

## 八·补、历史坑强制核对清单（防复发基线）

> 这里汇总台账中所有「已收纳」的历史问题：**凡是踩过一次、已经修正的坑，都不允许出现第二次**。生成或修改对应页面 / 组件 / 弹层后，逐条核对相关条目；已被门禁脚本覆盖的由 `npm run gate` 拦截，脚本未覆盖的必须人工核对并在验收记录注明，**不得因「没有脚本拦」就跳过**。个案不入库条目（ISS-014/015/016/017/018）不在本表。

| ISS | 类别 | 已收口口径（不许复发的反例） | 核对方式 | 落点 |
|---|---|---|---|---|
| ISS-001 | 弹层滚动 | 弹层最高 = 屏高 − 80px；仅 `.body` 独立滚动；背景页被锁不滚动；内层卡片 / 列表不套 `min/max-height`、不自写 `overflow-y`，否则双层滚动留缝透出底栏 | 门禁 G3 + 人工回读 | 第七节「弹层滚动归属」；清单 #2 |
| ISS-002 | 单层弹窗 | 组件自带弹层时，外层页面不再套一层相同 Popup；同一触发点只允许一层弹窗 | 人工核对 | 第七节「单层弹窗」；清单 #3 |
| ISS-003 | 素材位图 | 取景框、二维码、插画、banner、照片必须用用户原图放入 `src/assets/`；禁 CSS 拼角、SVG 重画、`placeholder` 占位图顶替 | 门禁 G9 | `assets/README.md` 第三节 |
| ISS-004 | 扫码层高度 | 全屏扫码页用 `100dvh`，**禁止写死 `812px`** 等固定高度，矮屏按钮不被裁 | 人工核对（实测 `getBoundingClientRect`） | 清单 #1 |
| ISS-005 / ISS-010 | 组件收口 | 车辆行非 default 态（详情、填充·可编辑）渐变 `#E4EFFF → #FFFFFF`，收口到 `VehicleCard` 组件；**禁止在页面 `:deep` 临时覆盖** | 人工核对（查页面无该类 `:deep` 覆盖） | `VehicleCard.vue` `--gradient` 变体 |
| ISS-006 | 组件复用 | 提示条统一复用 `Notice`，四型 info / warning / success / orange 色值，不各页自绘 | 门禁 G2 + 人工核对 | `Notice.vue`、注册表 |
| ISS-007 | 固定底栏 | 底栏高 60、左右 16、上下 8；卡片与底栏间距 12；内容区底预留 72；间距只算一层，禁止 margin + padding 叠加成 28px | 人工核对（实测间距） | 第六节·补「固定底部操作栏」 |
| ISS-008 | 组件行为 | `Checkbox` 无文字时不渲染占位 span，避免空占位内缩 8px 对不齐；有文字时 gap 8px | 人工核对 | `Checkbox.vue` |
| ISS-009 | 组件复用 | 卡片头部「更多」次要入口用 `MoreButton`（图标 + 文字），不在页面自绘三点图标 + 文字 | 门禁 G2 + 人工核对 | `MoreButton.vue`、注册表 |
| ISS-011 | 组件能力 | `QRCode` 支持 `src` 换图与非方形 `width/height`，`object-fit: contain`，不锁死正方形 160 | 人工核对 | `QRCode.vue` |
| ISS-012 | 组件能力 | `Tabs` 提供 `underline`（选中短横线）/ `showLine`（容器底边线）开关；弹层内可关闭，不再 `:deep` 覆盖 | 人工核对 | `Tabs.vue` |
| ISS-013 | 文案一致 | 同一动作 / 状态全局同一用词，不「确认 / 确定」混用；三语 `zh/en/th` key 与中文语义一致 | 人工核对 | 结果级约束第 10 条 |
| ISS-019 | 弹层叠放 | 内嵌弹层打开期间，背景页 `fixed` 固定底栏随弹层 `v-if` 隐藏；禁止只靠 z-index 压盖，避免底栏落到画布外漏盖 | 门禁 G10 | 结果级约束第 12 条；清单 #4 |
| ISS-020 | 图标来源 | 图标统一走 `IconBox`，来源为 `@arco-iconbox/vue-pangea-mobile@1.0.25` 的具名导入组件；**禁止手写 Figma 导出的 SVG path**、禁止 emoji 自绘字形。`scan-qr-code`（别名 `scan`）为唯一例外（用户裁决保留 Figma 形状，由内部 `IconScanQrCode.vue` 承载） | 人工核对：查组件内无 `<svg><path d=…>` 手写图标；`IconBox` 映射表外的新图标必须先补映射 | `IconBox.vue` `ICONS` 映射 / `IconScanQrCode.vue` |
| ISS-021 | 图标复用 | 不用 Vant 图标组件（`van-icon`）；语言弹层关闭 / 勾选、日期弹层关闭一律用 `IconBox`（`close` / `check`），并删除 `:deep(.van-icon)` 残留样式；`Uploader.vue` 为用户裁决例外，保留原 `van-icon photograph` 样式，不迁移、不改尺寸 | 可执行核对：`grep -rn "van-icon" templates/project-starter/src` 必须为 0（唯一例外：`Uploader.vue` 保留原 `van-icon photograph`，用户 2026-12-14 裁决） | `LanguagePopup.vue`、`DatePicker.vue`、`Popup.vue`（Uploader 例外） |
| ISS-022 | 组件能力 | `ActionBar` 支持 `confirmDisabled`：`true` 时主提交按钮禁用并走 `Button` 既有 `form="disabled"` 配色；`selection` 摘要按钮仍按 `count` 独立启停，两套逻辑不得互相牵连 | 人工核对：传 `confirm-disabled`，主提交不可点击、摘要按钮仍按 count 变化 | `ActionBar.vue` `confirmDisabled` / `confirmForm` |
| ISS-023 | 组件能力 | `ApprovalTimeline` 支持 `tags`（字符串或 `{ label, status }`，样式沿用 `item.tag` 的 `Tag` 口径）与 `external`（`{ label, href }` 最小结构，外部入口）；均未传时保持原表现；`FlowRecordCard` 别名不变 | 人工核对：不传两 prop 与原视觉一致；传了才出现额外标签组与外部链接 | `ApprovalTimeline.vue` `tags` / `external` |
| ISS-025 | 组件能力 | `Cascader` 标题场景用 `variant="title"`：无边框无底色、16/24 w600 标题文字 + 12×12 实心三角；`field`（默认）才是带边框选择框 + 下拉箭头；标题态不得套边框 | 人工核对：标题入口传 `variant="title"`，不沿用 field 边框态 | `Cascader.vue` `variant` prop / `.cascader--title` |
| ISS-026 | 多语言 | 语言切换固定三语 `zh / en / th`，语言名取 `language.*`；新增 / 改动文案三语 key 同步齐全，不缺 key、不留未翻译占位 | 人工核对：`LocaleSwitcher.vue` `languageKeys` 与 `i18n.js` 三语段逐条对照 | `LocaleSwitcher.vue`、`i18n.js` |
| ISS-027 | 列表样式 | 访客须知等编号列表用 `ol`，`margin/padding` 清零、`list-style: none`，序号走 `li::marker` 主色；不叠加默认 ol/ul 内边距，不另起自绘序号 | 人工核对：查须知列表 `ol` 样式与 marker 着色 | `HomePage.vue` `.regulations-sheet ol / li::marker` |
| ISS-028 | 组件复用 | 折叠 / 展开箭头走 `IconBox name="down"`（12px，展开态旋转），由 `showIcon` 开关；不自绘三角、不用文字箭头、不用 Vant 图标 | 人工核对：折叠项箭头为 IconBox，open 态旋转正确 | `CollapseItem.vue` `showIcon` / `IconBox down` |
| ISS-029 | 返回键 | 返回键统一用 `IconBox name="arrow-left"`（包内 `IconLeft`，chevron 无箭杆），不用文字字形「‹」、不自绘 | 可执行核对：`grep -rn "‹" templates/project-starter/src` 必须为 0 条 | `PageFrame.vue` `.page-header__back`、`SpecialPagesPreview.vue` `.template-overlay__back` |

> 新踩到的坑先登记 `demo-issue-log.md`；经人工判定为共性后再回流进本表，并在对应层补规则 / 组件 / 门禁。

## 九、需求与产物纪律

- 需求未确认前不生成页面代码；需求已按 `requirements-input.md` 结构化输入后，按决策树 + SOP 生成；
- 待确认项标「待确认」，不推测、不补成事实；
- 一律 mock 数据，不写后端请求、不写个人绝对路径或临时 Figma URL；
- 涉及视觉或代码的改动，先在组件预览页经用户确认后再提交推送；
- **发布授权不跨轮**：用户说「先不着急发布，我先在本地测试好」后，本轮及后续只做本地验证与打包，不主动发布。
