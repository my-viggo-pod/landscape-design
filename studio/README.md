# Eucalyptus & Stone · 双语评审版

在交付压缩包内直接打开 index.html。中文入口为 zh/index.html。完整解压并保留 assets 目录。无需网络、服务器或安装依赖。

## 重建

在源码仓库 studio 目录使用 Python 3、Node.js 和 npm。执行 npm ci 后运行 npm run build。Python 模板生成 dist 下的离线源页面，Vite 独立编译十四个入口到 release。直接执行 python3 build.py 也可检查预编译版本。两目录都是生成文件，勿直接编辑。与旧版 r3f-app 独立，不会覆盖仓库根页面。

## 设计和实现

- build.py、base.css 提供共享头尾、独立语言路径、品牌标识与可手动切换的首页。首页无三维运行库。
- works.py 生成画廊热点、查看大图与项目故事，通过 project 查询参数切换。
- engineering.py 提供原创 SVG 轴测爆炸图。showroom.py 使用原生 WebGL2 做体块研究，用于先验收视角、日照和静态回退。最终 R3F 写实场景与 WebGPU 增强未交付。
- enquiry.py 仅做概念对比和内存摘要，无上传、后台、真实预约、AI 推理或支付。当前运行脚本为原生 JS。构建未调用模型或外部字体。
- 三张庭院静帧为本轮新生成的 AI 概念图，另附各自缩略图。它们没有对应的真实业主或竣工项目，不能用来证明公司业绩。未使用旧仓库待核实照片，也没有付费采购。概念图没有独立的 CC0 授权声明，按概念评审用途交付。正式发布前复核权属与开放许可要求，必要时更换自制三维渲染。构建工具许可见 package-lock.json。

## 测试

安装 Python Playwright 及兼容 Chromium 后，运行 SITE=release python3 verify.py，可通过 CHROMIUM 环境变量指定浏览器可执行文件。测试使用临时目录保存截图。WebGL 用例要求可用的 WebGL2 实现。记录见 REPORT.md。

## V3 · Red Hill

在 project.html 的 Red Hill 方案下方选择池畔、火塘或凉亭，进入对应实时机位。也可直接打开 showroom.html，切换四个视角，拖动查看或改变时间。默认 Red Hill 为 18:30，另外两座庭院仍为早期体块。浏览器没有 WebGL2 时，带 view 参数的细节页会显示对应离线渲染。无参数时显示概念图。

redhill/scene.js 和 redhill/cameras.json 作为几何与镜头数据源，离线重建见 redhill/README.md。运行 node redhill/check.mjs 检查空间约束。源文件与渲染工具不打包进静态站点。此阶段保留原有 WebGL2 预览器，用静态模板内嵌共享几何生成器，无需在 file:// 下请求 GLB。

## V4 · 画廊

解压后直接打开 gallery.html 或 zh/gallery.html。景深区域、交互脚本与画廊样式集中在 gallery 目录。技术范围、操作与回归命令见 gallery/REPORT.md。源代码包包含 V3 场景生成器，不含单独交付的 Blender 和 GLB 文件。

## Garden Walk

详见 [漫游路线和使用说明](walk/REPORT.md)。首页的机位坐标在 walk/entry.js，分镜之间的有向连接和景深分层在 walk/routes.js。gallery/renderer.js 供画廊和漫游共用。首页只内联入口和样式，首次点按后才加载 walk-runtime.js，再按需加载各机位的离线图像包。12 张 WebP 源图位于 assets/walk，每张 1672 × 941。修改后执行 npm run build，在配置 Playwright 的环境中用 CHROMIUM 指向 Chromium 可执行文件运行 python walk/test.py。

V6 的路线顺序、示意图、机位朝向和双语引导在 walk/guide.js。修改路线后运行 python walk/guide_test.py，核对每个推荐目的地都有对应的照片箭头。

V7 在 walk/atmosphere.js 中记录 12 个近景的轮廓、火源和局部运动区域。gallery/planes.js 生成深度和材质通道，gallery/renderer.js 负责画廊和漫游的 WebGL 2 着色。漫游静止时的环境动画目标上限约 30 fps，移动镜头时按帧间隔平滑跟随。设置 CHROMIUM 后执行 python walk/motion_test.py 验证静止视角的像素变化、暂停与系统偏好。

## V8 三维方案推演

操作方式见 [lab/REPORT.md](lab/REPORT.md)。showroom.py 在构建时内联 lab 目录中的面板、WebGL 着色和植物几何代码，仅供独立三维页面使用。运行 npm run build 后，把 CHROMIUM 环境变量设为浏览器路径并执行 python lab/test.py 及 SITE=release python verify.py。

## V9 首页

首页图文、构造预览、响应式样式、图片按需加载和摘要入口在 front 目录。图示复用 engineering.py 生成的构造层。详见 [首页说明](front/REPORT.md)。构建后配置 CHROMIUM 并运行 python front/test.py，覆盖双语、九种视口、首屏请求、图片解码、节点可点击性及咨询摘要选项传递。

## V10 发布与验收

在 studio 下执行 npm run build:deploy 分别生成 release（离线预览）和 deploy（HTTP 部署），再执行 python3 audit/check_release.py。站点地址、重新构建和测试方法见 [部署说明](audit/DEPLOY.md)。构建命令仅写入本地目录，不发布网站。

## V11 · 四向漫游

三个庭院各有总览和四个近景机位。前方使用原图，左、后、右为 AI 生成的独立概念视图，方向按每个机位的正面定义。构图为示意，未经实景测绘或全景拼接。首页上方箭头可直接进入指定朝向。漫游中点按地图扇形、主图上方按钮或键盘方向键切换，点击中心编号恢复正面。上一步会恢复机位和朝向。侧后视图使用渐变景深，正面保留手绘分层和动效。新增图片仅在选中后加载。
