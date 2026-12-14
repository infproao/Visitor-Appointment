# Demo 问题台账（登记 → 人工确认 → 共性回流）

> 用途：搭建 demo 过程中**实时**登记出现的问题，经人工确认后，把共性问题回流进 Skill（规则 / 组件 / 门禁 / 素材）。
> 这份台账是过程记录，不是规范正文；只有状态为「已收纳」的条目才进入 `design-principles.md`、组件库、门禁脚本等权威位置。
> 配套流程见 `page-generation-sop.md` 第 12 节「问题登记与共性回流闭环」。

## 一、状态机

```
待确认 ──人工确认──▶ 已确认 ──判定为共性──▶ 已收纳
   │                    │
   └──判定为个案──▶ 个案不入库（保留备查，不进规范）
```

| 状态 | 含义 | 谁来定 |
|---|---|---|
| `待确认` | 刚登记，根因 / 口径尚未经用户确认 | 搭建时 AI 先记 |
| `已确认` | 用户已确认根因与最终口径 | 人工 |
| `已收纳` | 判定为共性，已回流到对应层（规则 / 组件 / 门禁 / 素材）并填好落点 | AI 执行 + 人工复核 |
| `个案不入库` | 仅单页 / 一次性 / mock 数据问题，不沉淀进 Skill | 人工 |

## 二、字段定义

每条问题登记一行（表格列），字段如下：

| 字段 | 填什么 |
|---|---|
| 编号 | `ISS-###`，归类前缀见下；新条目顺序编号，不复用 |
| 归类 | `S` 样式 / `C` 组件 / `L` 交互逻辑 / `T` 文案多语言 / `E` 工程 / `A` 素材 |
| 来源 | 页面 / 组件 / 弹层名称，或截图位置 |
| 现象 | 用户原话或截图描述（被指出的实际表现） |
| 根因 | 技术定位：缺哪条规则、哪个组件能力、哪份素材未归位 |
| 用户裁决 | 人工确认后的最终口径 / 设计要求（未确认前留「待确认」） |
| 触发路径 | 怎么点到这个问题（便于复测） |
| 共性判定 | 跨页次数 / 是否跨工具复现 / 是否候选回流（是 / 否 + 理由） |
| 状态 | 待确认 / 已确认 / 已收纳 / 个案不入库 |
| 回流落点 | 已收纳条目：文件 + 条目或门禁 G 项编号 |

## 三、共性判定门槛（什么时候才回流进 Skill）

**候选回流（满足任一）**：
1. 同一问题在 **≥2 个页面 / 组件**重复出现；
2. **跨工具复现**（如 Kiro 搭过一次、豆包又出现一次）——说明是规则缺口，不是单次失误；
3. 根因是**规则缺失、组件能力缺口、素材未归位**，能被一条通用规则覆盖，换到别的业务页也成立。

**个案不入库**：
- 仅单个页面的临时布局微调；
- mock / 演示数据、演示用文案；
- 某条英 / 泰文翻译（翻译事项单独走 T 类，不进组件规则）；
- 一次性的环境、账号、托管问题。

> 拿不准时先挂 `待确认`，由人工判定；**AI 不擅自把个案写成通用规则**。

## 四、回流落点映射

| 问题类型 | 回流到哪里 | 配套动作 |
|---|---|---|
| 规则 / 口径 / 反例 | `design-principles.md`、`page-generation-sop.md`、`components/README.md` | 写清判据、可观测现象与反例；能写成可执行检查的优先进门禁 |
| 组件能力缺口 | 组件库 `src/components/figma/` + `component-registry.md` + 画廊 `ComponentGallery.vue` | 补 prop / 变体 / 样式；登记组件契约与状态 |
| 可脚本判定的硬错误 | `scripts/check-components.mjs` / `check-tokens.mjs` 新增 G 项 | `quality-gates.md` 同步登记门禁条目 |
| 素材位图 | `src/assets/` + `assets/README.md` | 归位用户原图，禁用 CSS 拼角 / SVG 重画 / 占位图 |

## 五、登记表（持续维护）

| 编号 | 归类 | 来源 | 现象 | 根因 | 用户裁决 | 触发路径 | 共性判定 | 状态 | 回流落点 |
|---|---|---|---|---|---|---|---|---|---|
| ISS-001 | C | `Popup.vue` / 同类弹层 | 弹层内容超出时没有统一滚动；背景跟着滚；抽屉没距顶 80px 上限 | 滚动归属与高度上限规则未收口 | 待确认 | 打开任意底部弹层 | 跨工具复现，候选回流 | 已确认 | 设计原则第七节「弹层滚动归属」；G6 弹层口径 |
| ISS-002 | L | `UserCard` / `VehicleCard` | 同一触发点叠了两层相同弹窗 | 组件自带弹层后，外层又套一层同类 Popup | 待确认 | 点同行人「更多」 | 候选回流 | 已确认 | 设计原则第七节「单层弹窗」 |
| ISS-003 | A | 发放 / 回收凭证页、通行凭证 | 取景框用 CSS 拼角重画、二维码挂旧占位图，没用用户原图 | 素材未归位，缺「位图必须用原图」规则 | 待确认 | 打开发放 / 回收弹层、通行凭证 | 跨页复现，候选回流 | 已收纳 | `assets/scan-frame.png`（SQ）、`assets/qr-code.png`（SCQ）；门禁 G9 素材来源 |
| ISS-004 | S | `ScanFrame.vue` | 矮屏上底部「模拟扫码」按钮被裁出屏外 | 取景页写死 `min-height: 812px` | 待确认 | 进入扫码层 | 规则缺口，候选回流 | 已收纳 | `ScanFrame.vue` 高度改 `100dvh`；设计原则弹层清单第 1 项 |
| ISS-005 | S | `VehicleCard.vue` | 详情态车辆行底色是纯色 `#E8F3FF`，设计稿为渐变 | 渐变在 demo 详情页 `:deep` 临时覆盖，没收口到组件；模板回流时只带了组件默认纯色 | 非 default 态（详情、填充·可编辑）车辆行渐变 `#E4EFFF → #FFFFFF`（2026-12-09 裁决填充态同样渐变） | 安保详情页「车辆」卡 / 画廊车辆卡片 | 规则 11 组件收口，候选回流 | 已收纳 | `VehicleCard.vue` 新增 `--gradient` 变体（`state !== 'default'`）；注册表 `VehicleCard` 备注补 S-11 |
| ISS-006 | C | 提示条（预约记录页 / 同行人授权进度 / 分享弹层顶部） | 模板未沉淀 Notice 组件，提示条样式散落在各页面 | 组件库缺通用提示条；四型颜色口径未登记 | 沉淀 `Notice`：info `#E8F3FF`、warning `#F7F8FA`+`#F53F3F`、success `#E8FFEA`+`#00B42A`、orange `#FFF7E8`+`#FF7D00`；圆角 12；文案换行不省略；`#extra` 插槽放右侧附加信息 | 预约记录页 / 同行人授权 / 分享弹层 | 跨页复现，候选回流 | 已收纳 | `Notice.vue` + `index.js` 导出；注册表 `Notice`；画廊 `Notice` 演示 |
| ISS-007 | S | 详情页底部操作栏（S-01） | 底栏高度 / 内边距不对、内容被遮挡；卡片与底栏间距变成 28px（卡片 margin 12 + 页脚 padding 16 叠加） | 固定底栏尺寸 / 间距口径未写成通用规范 | 底栏左右 16、上下 8，整条高 60；卡片与底栏间距 12；内容区底预留 72；间距只算一层，禁止叠加 | 任意带固定底栏的详情页 | 规则缺口，候选回流 | 已收纳 | `design-principles.md` 六·补「固定底部操作栏」 |
| ISS-008 | S | `Checkbox.vue`（S-10） | 无文字勾选框内缩 8px，与列表勾选框对不齐 | 无 slot 也保留空 `<span>` + 8px gap，空占位撑开间距 | 无文字时不渲染占位 span；有文字时 gap 8px 保持 | 全选行 / 人员列表勾选框 | 组件能力缺口，候选回流 | 已收纳 | `Checkbox.vue` 文字 span 加 `v-if="$slots.default"` |
| ISS-009 | C | 详情 / 卡片头部「更多」次要入口（S-02） | 更多入口需图标 + 文字，图标走图标包，不能自画三点 | 组件库缺无边框轻按钮；IconBox 无 more 图标 | 沉淀 `MoreButton`：44×44 纵向，三点图标 20 在上、「更多」12/16 在下，图标与文字 `#4E5969`，emit `more`；主操作仍用 Button | 人员 / 车辆「更多」弹层入口 | 组件能力缺口，候选回流 | 已收纳 | `MoreButton.vue` + `IconBox` 补 `more`；注册表 `MoreButton`；画廊 `MoreButton` 演示 |
| ISS-010 | S | `VehicleCard.vue`（S-11 续） | 上一轮只改详情态，填充·可编辑车辆行仍纯色 | 渐变条件只判 `state === 'detail'`，filled 落回默认纯色 | 填充·可编辑态同样使用渐变 `#E4EFFF → #FFFFFF` | 画廊车辆卡片「填充·可编辑」 | 同一规则补全，候选回流 | 已收纳 | 渐变 class 条件改为 `state !== 'default'` |
| ISS-011 | C | `QRCode.vue`（S-07） | 二维码强制正方形、最小 160，设计稿 200×176 非方形，也无法换图 | 组件缺 `src` / 宽高比 prop，尺寸被锁死 | 支持自定义 `src` 与非方形 `width` / `height`；`size` 保留为方形便捷写法，`object-fit: contain` | 通行凭证 / 分享 / 记录卡二维码 | 组件能力缺口，候选回流 | 已收纳 | `QRCode.vue` 新增 `src`/`width`/`height`；注册表 `QRCode` 备注 |
| ISS-012 | C | `Tabs.vue`（S-12） | 弹层内页签没有选中短横线，页面只能 `:deep` 关掉短横线和底边线 | 短横线与容器底边线写死，缺开关 prop | `underline`（选中短横线）/ `showLine`（容器底边线）两个 prop，默认显示；弹层内可关闭，不再 `:deep` 覆盖 | 记录弹层页签 | 组件能力缺口，候选回流 | 已收纳 | `Tabs.vue` 新增 `underline`/`showLine`；注册表 `Tabs` 备注 |
| ISS-013 | T | 全局文案（T-01） | 同一动作/状态在不同页面用词不一（如「确认」「确定」混用） | 缺文案一致性自查约束 | 同语义全局统一用词；新增文案前对照已有同语义用词，三语 key 与中文一致 | 任意页面按钮 / 状态标签 | 规则缺口，候选回流 | 已收纳 | `design-principles.md` 结果级约束第 10 条 |
| ISS-014 | C | `AppointmentRecordCard.vue`（C-07） | 授权进度提示条需要 `footer` 插槽承载，`click.stop` 不触发整卡点击 | 组件缺插槽 | **用户裁决：不加**，本轮不沉淀该插槽能力 | 预约记录卡 | 个案不入库 | 个案不入库 | 仅备查，不进组件库 / 规范 |
| ISS-015 | C | `Search.vue`（C-08） | 扫码返回后需 `focus()` 搜索框，组件未暴露方法 | 组件缺暴露方法 | **用户裁决：不加**，本轮不沉淀 `focus()` 暴露 | 安保搜索页 | 个案不入库 | 个案不入库 | 仅备查，不进组件库 / 规范 |
| ISS-016 | L | 扫码后 Toast（S-06） | 提示 Toast 消失太快 | 场景特定时长问题，不适用全局规范 | **用户裁决：不沉淀**，属单页体验微调 | 扫码 / 授权完成提示 | 个案不入库 | 个案不入库 | 仅备查 |
| ISS-017 | S | 授权进度条 / 提示色（S-08） | 灰底保持、橙/绿进度条、隐藏分享按钮等 | 业务规则，非基础组件通用口径 | **用户裁决：不进模板规范**，只沉淀基础组件；业务色随页面 | 同行人授权进度 | 个案不入库 | 个案不入库 | 仅备查 |
| ISS-018 | E | 单文件 HTML 分发（E-02） | 生成 HTML 文件分享用 | 外部交付 / 打包事项，非 Skill 组件规则 | **用户裁决：忽略**，不沉淀进模板 | 对外分享原型 | 个案不入库 | 个案不入库 | 仅备查 |
| ISS-019 | L | `SecurityDetailPage.vue` / 发放凭证弹层 | 弹层打开时，下层详情页固定底栏（凭证管理 / 发放凭证）从抽屉底部透出按钮半圆 | 背景页底栏用 `position: fixed` 相对视口定位；弹层遮罩 / 抽屉挂进并裁剪在 `.figma-phone` 画布内，画布未占满视口高度（上下留白），底栏底部一段落到画布之外，遮罩漏盖 | 弹层打开期间不渲染背景固定底栏：模态遮挡下背景操作条本就不可见，直接 `v-if` 去掉，不依赖层叠压盖 | 模板预览 → 安保端详情 → 发放凭证 | 跨工具复现（Kiro 搭过一次、豆包又出现），属弹层叠放规则缺口；当前仅安保详情页内嵌该弹层 | 已收纳 | `SecurityDetailPage.vue` `.sd-actions` 加 `panel !== 'issue'` 条件；`design-principles.md` 结果级约束第 12 条、弹层核对清单第 4 条；门禁 G10 |
| ISS-020 | C | `IconBox.vue` | 图标未采用 `@arco-iconbox/vue-pangea-mobile` 图标包，现状为从 Figma 节点手写导出 SVG path | 图标集来源口径未统一：Figma 节点导出 path 可保证视觉一致，但未接官方图标包，补图标需逐个人工导出 | **用户裁决 2026-12-14：需要**——接入 `@arco-iconbox/vue-pangea-mobile@1.0.25`，具名导入图标包组件；`scan-qr-code` 按裁决**不替换**、保留 Figma 形状 | 任意用到 IconBox 的组件 / 页面 | 组件能力缺口，已裁决共性；跨全部页面复现，候选回流 | 已收纳 | `IconBox.vue`（包具名导入 + name→组件映射）、`IconScanQrCode.vue`（scan-qr-code 保留形状）、`package.json` 依赖；注册表 `IconBox` 行。**例外**：`scan-qr-code` / `scan` 按用户要求保持 Figma 原始形状，由 `IconScanQrCode.vue` 承载，不使用图标包 |
| ISS-021 | C | `LanguagePopup.vue` / `DatePicker.vue` / `Uploader.vue` | 关闭 / 勾选 / 上传图标仍用 `van-icon`（`cross` / `success` / `photograph`），未统一走 `IconBox` | 这几处早于 IconBox 收口，图标未迁移；与「图标统一 IconBox」口径不一致 | **用户裁决 2026-12-14：接受**——全部替换为 `IconBox`（close / check / camera），并删除 `:deep(.van-icon)` 残留样式 | 语言切换弹层 / 日期选择弹层 / 图片上传 / 任意弹层头部 | 组件一致性缺口，跨 4 处复现，候选回流 | 已收纳 | `LanguagePopup.vue`（close / check）、`DatePicker.vue`（close）、`Popup.vue`（删残留样式）；**`Uploader.vue` 用户 2026-12-14 追加裁决：保留原 `van-icon photograph` 样式，不迁移**，故 `grep -rn "van-icon" src` 允许 1 处且仅限 `Uploader.vue`。**例外**：`Uploader.vue` 的相机图标保留 Vant 原生 `van-icon`（用户裁决接受） |
| ISS-022 | C | `ActionBar.vue` | 缺 `confirmDisabled`（主提交按钮禁用态）prop；现状 selection 按钮按 `count` 禁用，主提交按钮始终可点 | 组件能力缺口：设计稿若有「未满足条件不可提交」态，当前无对应 prop 表达 | **用户裁决 2026-12-14：接受**——补 `confirmDisabled`（Boolean，默认 false）；禁用态复用 `Button` 既有 `form="disabled"` 配色，不另造色值 | 底部动作栏提交 / 确定 / 下一步 | 组件能力缺口，已裁决共性 | 已收纳 | `ActionBar.vue`（`confirmDisabled` prop + `confirmForm`）、`ComponentGallery.vue` 示例、注册表 `ActionBar` 行 |
| ISS-023 | C | `ApprovalTimeline.vue` | 缺 `tags`（自定义标签数组）/ `external`（外链 / 外部动作）prop；现状 tag 从 `item.tag` 解析，无外链动作入口 | 组件能力缺口：流程记录若需自定义标签组或跳转外部链接，当前结构不支持 | **用户裁决 2026-12-14：接受**——`tags`（Array，字符串或 `{label,status}`）、`external`（`{label,href}`）；未传保持现状 | 出入记录 / 流程时间轴 | 组件能力缺口，已裁决共性 | 已收纳 | `ApprovalTimeline.vue`（`tags` / `external` prop + `tagList`）、`ComponentGallery.vue` 示例、注册表 `ApprovalTimeline` 行；`FlowRecordCard` 别名不变 |
| ISS-025 | C | `Cascader.vue` | 标题态园区选择需无边框标题 + 实心三角，不能沿用边框选择框 | `variant` 标题态此前未显式登记为核对口径 | **用户裁决 2026-12-14：接受**——`variant="title"` 无边框无底色、16/24 w600 + 12×12 实心三角；`field` 为默认边框选择框 | 安保首页 / 园区标题入口 | 组件能力缺口，已裁决共性 | 已收纳 | `Cascader.vue` `variant` prop / `.cascader--title` |
| ISS-026 | T | `LocaleSwitcher.vue` / `i18n.js` | 三语键须齐全，语言名取 `language.*`，不得缺 key 或留占位 | 多语言键一致性未列入防复发核对 | **用户裁决 2026-12-14：接受**——固定 `zh / en / th` 三语，新增文案三语同步 | 任意多语言页面 / 弹层 | 规则缺口，已裁决共性 | 已收纳 | `LocaleSwitcher.vue`、`i18n.js` 三语段 |
| ISS-027 | S | `HomePage.vue` 访客须知 | 编号列表 ol 内边距需清零，序号走 marker 着色，不自绘序号 | 列表默认内边距 / 序号样式未收口 | **用户裁决 2026-12-14：接受**——`ol` `margin/padding:0`、`list-style:none`，`li::marker` 主色 | 访客须知 / 协议列表弹层 | 规则缺口，已裁决共性 | 已收纳 | `HomePage.vue` `.regulations-sheet ol / li::marker` |
| ISS-028 | C | `CollapseItem.vue`（S-09） | 折叠 / 展开箭头需走 IconBox，不自绘三角 / 文字箭头 | 折叠图标来源口径未列入核对 | **用户裁决 2026-12-14：接受**——`showIcon` 开关，`IconBox name="down"` 12px，展开态旋转 | 审批记录 / 分组折叠项 | 组件能力缺口，已裁决共性 | 已收纳 | `CollapseItem.vue` `showIcon` / `IconBox down` |
| ISS-029 | C | ISS-020 实施时 `PageFrame.vue` 返回键 | 返回键由文字字形「‹」改为 `IconBox name="arrow-left"`（包内 `IconLeft`，chevron 无箭杆） | 返回键此前用 28px 文本字形充当图标，不符合「图标不手绘 / 不用字符自绘」口径，且与页面内其他返回键样式不一致 | **用户裁决 2026-12-14：接受**——统一走 `IconBox`，不用文字字形「‹」 | 所有带返回键的模板页 / 详情页 / 表单页 | 规则缺口，已裁决共性 | 已收纳 | `PageFrame.vue` `.page-header__back`、`SpecialPagesPreview.vue` `.template-overlay__back` |
> 新增条目从上往下追加；已收纳条目保留在表内备查，不删除。ISS-014 ~ ISS-018 为已裁定「不加 / 不沉淀 / 忽略」项，仅备查，不再作为遗漏重复登记。
