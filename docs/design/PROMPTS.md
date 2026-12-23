# Eucalyptus & Stone · 可复用开发指令

每次复制总指令，再拼接一个专项和末尾验收指令。第四轮以 ADR-0007 为准。

## Master engineering prompt

在 my-viggo-pod/landscape-design 中工作。先读 GLOSSARY、ADR-0004 至 0007、STACK 和对应源码，指出与旧 TODO、CHECKLIST 的冲突。以最新 ADR 为产品约束。仅实现当前专项。先描述现状和可验证的差距，再改代码、运行测试并报告结果。保留现有可用组件与原始文件，避免双份生产入口。

为澳洲住宅业主制作 Eucalyptus & Stone 概念品牌网站。以 Discuss Your Project 为主要行动。用自然的澳式英语，清楚区分概念效果、真实业务和不可用服务。全站使用建筑杂志式构图、自然光、深桉绿、暖石灰白和少量黄铜。先构图再排字。首页不含重型运行时。所有独立页面直达可用，保留当前项目意向，支持键盘、触屏、返回和减少动态。只用自制或核实为免费、开放且可商用的资源，先查 RESOURCES.csv，未通过时用自制替代。禁止产生费用、发布或连接真实客户数据。

## 01 · index.html

把首页做成六章视觉叙事。Red Hill 暮色静帧中让火塘暖光引导视线，标题避开火焰、檐口和地平线。390px 手机重排构图，首屏可看见主按钮。第二章从亮色品牌理念进入三座庭院，后续介绍材料、展厅、工程、免费概念预览和咨询。没有可靠完工资料时用概念设计过程替代评价和改造对比。首图使用明确尺寸、响应式来源和高优先级加载，以下图片延迟。禁用脚本仍可读、可导航。提交网络记录。

## 02 · project.html

用场地约束、设计回应、材料细节、空间体验四段讲一个项目。Red Hill 聚焦林下聚会，Mosman 聚焦坡地视线和台阶，Bondi 聚焦曲线水岸与遮阳。按项目列出可访问的镜头和构件。未知 slug 显示可选择的项目目录。没有证据时不使用真实成本、完工日期、客户引语。询盘带入项目名并允许更改。

## 03 · gallery.html

从镜头的线性深度和独立遮罩构建近平面植被、中景火塘、水面、建筑与远景树冠。补齐遮挡空洞，硬直线采用刚性平面，水面反光与火焰只在局部遮罩内运动。相机偏移以不露边为上限，指针离开平滑归中。触屏支持拖动和显式复位，禁止默认采集陀螺仪。验证四角极限位置和过渡帧，失败时回到静帧。

## 04 · showroom.html

以 GardenShowroom3D 为起点，按场景拆分镜头、材质、环境、导览和性能控制。为每座庭院布置总览、入口、亭内、休息区、水岸、材质、步道、暮色八个构图角色，按实际空间调整位置。导览随输入停止。第一人称限制行走区域，另提供轨道和热点控制。06:00–22:00 连续光照，17:30 附近平滑点亮 2700K 灯具。验证晴、阴、雨后、薄雾和逆光树叶。高档启用菲涅耳反射、折射、焦散、火焰、火星和风场。设备降档时保留镜头和选择。切换项目后释放旧纹理和渲染目标。

## 05 · engineering.html

从同一份构件 ID 生成五组或九层。分组建议为场地准备（原地形、压实基层）、地下系统（排水、管线灌溉）、基础与面层（结构基础、铺装）、户外使用（建筑构件、家具照明）、种植（植物）。编号与真实施工顺序分开。采用正交轴测和可逆装配，支持剖切、隔离、透视、标注避让与材质检查。滑块与键盘共用同一进度。明确为概念示意，勿虚构尺寸或规范认证。

## 06 · visualiser.html

展示已标注 Sample concept 的静态参考方案，支持切换庭院风格、对比、清除选择和进入咨询演示。顾问提供示例问答。明确声明本页不生成图片、不发送数据。真实 AI 仅在单独的离线实验目录开发，禁止引入站点构建。

## 07 · consultation.html

用可选项目、需求和预算制作可清除的示例摘要。不收姓名、电话、邮箱和地址，不写入存储。说明未来专业咨询的内容，使用 Preview brief 按钮，显示未发送、未预约、未付款。支付契约仅在测试目录验证取消、异常与重复事件。

## 08 · 品牌与交付

以 review/brand 为视觉样张，保留 Eucalyptus & Stone。英文默认，中文独立 HTML，跨语言保留作品 ID。为标志、favicon、按钮、失效入口和分享封面提供明暗版本。禁止无依据的客户背书、B2B 建站套餐、登录后台、真实支付链接和虚构成功。每阶段输出可运行文件、测试环境、失败项和待确认决策，未确认不得合并。

## Art direction · Blender 镜头与图像提示词

以下英文片段可作为 Blender 场景制作说明或本地合规图像模型输入。统一母版决定空间关系，衍生画面不得自行改动平面。先制作 16:9 横构图和 9:16 竖构图，再检查网页文字安全区。

**Red Hill**
Photorealistic architectural visualisation of a sheltered Australian woodland garden at blue hour. A low charred-timber pavilion on the left frames a sunken basalt hearth. A slim reflecting pool draws the eye towards mature eucalyptus trunks. Keep the pool coping level, the fire below seated eye height and the pavilion posts vertical. Warm concealed 2700 K light grazes sandstone. Preserve quiet shadow detail and restrained highlights. Start at a seated viewpoint, 35 mm full-frame equivalent. Reserve a calm upper-left canopy for editorial type. For portrait, move the camera back and retain the hearth, pool edge and roofline.

**Mosman**
A terraced harbour garden on a steep Australian hillside. Board-formed concrete retaining walls, weathered steel edges, staggered sandstone stairs and dense native grasses. A diagonal ascent reveals a small distant harbour view. Side light catches the step edges. Use a level 28 mm architectural camera. Resolve the landing and retaining geometry clearly.

**Bondi**
Soft coastal morning light across a compact residential courtyard. A curved sandstone coping wraps a plunge pool beside a shaded terrace. Pale mineral walls, timber battens, wind-shaped foliage and restrained blue-green reflections. Keep continuous curves, realistic thresholds and legible walking space. Use a level 40 mm lens from the living-room threshold.

**Negative prompt**
No invented logos, text, professional credentials or awards. No warped stairs, floating structures, duplicated tree patterns, impossible reflections, cyan glow, oversaturated grass, crushed shadows, extreme bloom, fisheye distortion, plastic foliage, forced scroll, autoplay audio or simulated success messages.

## 验收与交付指令

列出修改文件、运行命令和可重复测试。附 390px、768px、1440px 的截图及失败场景，分别列出实际数值、目标和未测项。核对资产出处、许可、触摸操作、键盘焦点、返回路径和页面间资源隔离。缺少运行环境时写明具体缺口。严禁把示意图、预算目标或静态代码检查写成实际运行结果。
