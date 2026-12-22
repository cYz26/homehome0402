# 西南主卧 · 双面 T 型衣柜草案

2026-11-07。房间为房屋**西南角最大的卧室**，对应既有空间 ID `master`。草案对照图为**床侧 r2 + 卫生间侧 r8**，待用户确认。[布局与分格数据](layout.json)

## 布局与两面功能

以用户原图1、2的床、南窗、飘窗坐柜与 T 型衣柜关系为布局依据。方案按床头靠西、窗在南、衣柜在床北侧理解；柜后更衣通道衔接入口及主卫方向。这是参考图向本户型的设计解释，尚未定位现场门窗偏距。

- **靠床面**：参考原图3，床头台与柜内台面形成 L 型，下设开放书格；床头转角配置小吊柜、侧层板和局部挂衣龛，向床尾过渡为通顶柜门。
- **卫生间侧 A 面**。由外到里是图示 80 mm 圆弧收口、两扇各 500 mm 的通顶对开门和一段 500 mm 开放柜。两只深色竖拉手在双门中缝两侧等高并排。最外端面用连续整板，无镜。
- **卫生间侧 B 面**。图纸标注 510 ＋ 510 mm，名义总宽 1020 mm。A 面里段与 B 面按参考图水平镜像做 L 型开放转角，中部两块横板同标高、同厚度，在内角齐平相接。A 面里段上挂衣、下挂裤。B 面台下靠转角的开放挂件格约 340 mm，靠卫生间墙的三抽柜约 680 mm，按镜像参考图目测约 1∶2 分配。[横板标注](../../../references/revisions/master-20261107/08-worktop-alignment-markup.png) · [下柜比例参考（已遮挡账号）](../../../references/revisions/master-20261107/04-dressing-side-redacted.png)

两面属于同一 T 型柜，不把它们分别当成独立全深衣柜。共同柜深、背板位置、床侧凹龛与背侧挂衣的空间分配留待尺寸深化。

## 主体色与材质外观

主体以用户再次提供的原图2为准，采用**偏灰的米色、低对比细竖向纹理和哑光外观**。通顶柜门、外露端板、小吊柜、开放格背板和抽屉面使用同一饰面。床头台和少量水平层板以浅木色点缀，柜门配细长深色拉手。

这是对图片外观的匹配，未据此确定真实板材基材、品牌、型号或实物色号。首轮大面积木色与纯白柜体配色仅保留为历史生成记录。

## 当前效果图

靠床面 · r2，保留原图3的收纳结构，主体材质已对齐原图1、2：

![AI方案预览：西南主卧靠床面，浅灰米色细竖纹柜体及L型床头收纳](../../../references/generated/master-t-wardrobe-20261107/03-bed-facing-greige-r2.png)

靠卫生间面 · r8。A、B 面中部台面齐平拼接，右侧三抽柜约占 B 面下柜总宽的三分之二。

![AI方案预览，卫生间侧中部 L 型台面齐平，右侧三抽柜加宽](../../../references/generated/master-t-wardrobe-20261107/08-dressing-level-worktop-wide-drawers-r8.png)

两张图为分别生成的 AI 外观机位，尚非同一几何场景的渲染；不能据图片推定两侧板件、净距或可施工尺寸完全对应。

## 来源、尺寸与当前边界

卫生间侧分格与 B 面比例来自用户补充的衣柜标记图。中缝拉手及主体饰面的最新要求随输入记录归档。[衣柜标记图](../../../references/revisions/master-20261107/05-bathroom-side-dimension-plan.png) · [输入记录](../../../references/revisions/master-20261107/intake.json)

内置 image_gen 的输入、完整提示词及输出按版本记录。[床侧材质 r2](../../../references/generated/master-t-wardrobe-20261107/generation-record-r2.json) · [卫生间侧 r8](../../../references/generated/master-t-wardrobe-20261107/generation-record-r8.json) · [历史 r7](../../../references/generated/master-t-wardrobe-20261107/generation-record-r7.json) · [历史结构 r3](../../../references/generated/master-t-wardrobe-20261107/generation-record-r3.json) · [历史单门 r4](../../../references/generated/master-t-wardrobe-20261107/generation-record-r4.json) · [首轮](../../../references/generated/master-t-wardrobe-20261107/generation-record.json)

各轮的选图和核对结果只代表当时的版本。记录用 `sha256:` 标识原附件与原输出，用 `run:` 指向同一记录内未单独归档的中间步骤。图 4 的链接指向脱敏副本，生成时使用的是遮挡前的图片。[图片核对](../../privacy-review.md#西南主卧衣柜草案--2026-12-22)

主卧南横 3.28 m、西侧 5.17 m、东侧 4.05 m 及北侧局部 1.0 / 1.37 m 沿用最新标注。南窗宽 2.23 m、高 1.74 m、离地 0.36 m，窗垛及“下 / 深”口径待核。A / B 面的名义分格用于外观比例，柜体加工尺寸及通道净距待现场复尺。[最新尺寸依据](../../dimension-status.md#用户附件3红字尺寸--2026-10-25)

下一步尺寸深化需核对门窗及主卫入口位置、双面柜深分配、柜门 / 抽屉开启与床及通道的关系。本方案仅作设计讨论归档，未应用到 `model/apartment.json`、Blender、GLB、网页或发布清单。
