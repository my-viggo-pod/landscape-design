# V1 品牌样张评审 · 2026-12-23

解压后打开本目录 index.html。右上角切换语言，点击讨论项目查看演示边界。评审重点为 ES 线形标志、桉绿与黄铜组合、衬线标题和庭院制图语言。线稿仅用于此样张，正式首页仍用经过核实的摄影或自制写实静帧。

- 已生成两个静态 HTML。使用系统字体、原创 SVG，无第三方资源引用。
- 复测命令为 python build.py 和 python check_static.py，后者依赖 lxml。检查语言标记、相互链接、线稿元素、弹窗结构及外部请求相关标记。
- Chromium 启动器缺少 /usr/lib/chromium/chromium。自动化浏览器测试未运行成功。有 Playwright 和 Chromium 时可运行 python test_preview.py。390、768、1440px 实际渲染、焦点与退出、触控和性能尚待验证。
- 本阶段尚未替换现有站点、切换构建入口、接入真实服务或合并。后续阶段见 TODO.md。
