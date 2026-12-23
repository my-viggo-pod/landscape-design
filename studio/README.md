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
