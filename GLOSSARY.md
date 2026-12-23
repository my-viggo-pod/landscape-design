# Eucalyptus & Stone 项目术语表

依据 [ADR-0004](docs/adr/0004-homeowner-acquisition.md)。以下定义约束页面、文案和验收。

| 术语 | 项目中的含义 |
|---|---|
| 业主获客 Homeowner acquisition | 澳洲园林公司的潜在客户主动提出项目需求。浏览展厅、购买图片、提交询盘分别统计。 |
| 轻量落地页 Landing page | 可直接查看服务、作品与联系入口的首页。首访无需下载三维资源。 |
| 独立体验页 Standalone experience | 有独立 HTML 地址的重交互页面。可从首页进入、直接访问并返回询盘入口。 |
| 建筑编辑设计 Architectural editorial | 用项目主图、图注、留白和字体层级组织阅读顺序。 |
| 电影感 Cinematic composition | 通过构图、自然光、景深与画面顺序营造空间感。首页静帧也能表达这种效果。 |
| 克制奢华 Quiet luxury | 以材质细节、字体比例和有限的强调色表达品质。 |
| 建筑可视化 Architectural visualisation / ArchViz | 展示设计意图的渲染或交互场景。写实程度与是否已建成分开标注。 |
| 实景摄影 Project photography | 有来源和使用授权的实拍照片。只有核实归属后才作为本公司完工作品展示。 |
| AI 概念预览 AI concept preview | 依据用户输入生成设计意向图，标明生成性质。工程报价及施工文件另行确认。 |
| 预约申请 Consultation request | 系统成功接收的联系请求。只有确认具体时段后才称为已预约。 |

## 首页与转化术语（ADR-0005）

| 术语 | 项目中的含义 |
|---|---|
| Art direction 分端构图 | 同一场景为手机、桌面分别设计主体位置、裁切和标题留白。 |
| Selected Works 精选项目 | 首页展示的少量代表作品，可进入单个项目详情。 |
| Project enquiry 项目询盘 | 业主通过 Discuss Your Project 主动联系，提交不产生付费预约。 |
| Lead qualification 询盘筛选 | 根据业主自行提供的区域、预算与需求判断项目匹配度。 |
| Paid consultation 付费专业咨询 | 业主主动选择的专业服务，服务范围、收费及时间需单独确认。 |

## 三维制作与交互术语（ADR-0006）

| 术语 | 本项目用途 |
|---|---|
| Scene master 场景母版 | 统一几何、比例、构件编号、相机和材质的源文件。 |
| Camera matching 机位匹配 | 对齐离线与实时画面的视点、视场角和地平线。 |
| PBR 物理材质 | 独立描述基础色、粗糙度、金属度与表面法线。 |
| Lightmap 光照贴图 | 保存静态间接照明，避免把会移动的太阳阴影烘入底色。 |
| IBL 图像照明 | 从环境图取得间接光与反射参考。 |
| LOD 细节层级 | 依据屏幕占比切换网格密度。 |
| Instancing 实例化 | 多株同种植物共享网格并变化姿态。 |
| Fresnel 菲涅耳效应 | 控制掠射角下水面的反射强度。 |
| Caustics 焦散 | 水面折射后在池底聚集的动态光纹。 |
| Depth map 深度图 | 保存相机到表面的深度，辅助画廊计算视差。 |
| Occlusion 遮挡 | 镜头移动后前景显露背景，需补齐原本不可见的区域。 |
| Exploded axonometric 爆炸轴测 | 正交投影下按结构关系分离构件。 |
| Clipping plane 剖切面 | 临时隐藏平面一侧的几何，用于查看埋藏层。 |
| Frame time 帧时间 | 观察连续帧耗时与卡顿，决定是否降档。 |
| Idempotency 幂等性 | 同一请求重试时只创建一条预约或处理一次支付事件。 |

## 第四轮交付边界

- 静态演示（Static demo）仅在浏览器展示示例，用户不能发起真实交易或预约。
- 离线实验（Offline experiment）在开发者本机独立运行，公开页面不依赖它。
- 画质保护（Adaptive quality）在帧耗时持续超标时降低实际画质，保留用户偏好。
- 评审样张（Design study）用于验证品牌和版式，未经确认不替换生产入口。
