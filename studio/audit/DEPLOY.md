# Eucalyptus & Stone · V10

## 文件用途

- Preview 供离线评审。整包解压后用浏览器打开 index.html 或 zh/index.html。保留 noindex 和离线纹理包。
- Deploy 是静态站点根目录，需由 HTTP 或 HTTPS 提供服务。不要双击 Deploy 的 HTML 进行离线评审。此版本允许搜索引擎抓取。站点仍为虚构工作室的概念演示，咨询页只生成本地摘要。
- Source 包含 studio 目录的生成器、原图、响应式资源、交互源码和自动化测试。
- Audit 包含本地移动端 Lighthouse HTML 报告和验收记录。报告里的本地主机地址只标识测试环境。

## 发布路径

本次构建采用 https://my-viggo-pod.github.io/landscape-design/ 作为预期站点根地址。未执行线上发布、域名绑定或索引提交。线上使用不同路径时，在 studio 目录设置 SITE_URL 为实际 HTTPS 根地址（包含子目录），重新生成部署目录。生产站点需将 deploy 目录中的内容作为发布根，不要把整个源码仓库用作发布根。

## 复现

使用 Node.js、npm 和 Python 3。在解压后的 studio 目录中运行以下命令。

```sh
npm ci
npm run build:deploy
python3 audit/check_release.py
python3 -m http.server 8000 --bind 127.0.0.1 --directory deploy
```

本地访问 http://127.0.0.1:8000/ 或 http://127.0.0.1:8000/zh/。单独生成离线包可执行 npm run build。AVIF 已随源码提供。更新首图时可用支持 libaom-av1 的 FFmpeg 执行 sh audit/encode.sh。

### 检查项

- 发布前检查 14 个页面的标题、摘要、规范链接、hreflang、JSON-LD、sitemap.xml 和 robots.txt。项目与相机参数共享所在页面的规范 URL。
- 若使用自有静态服务器，启用 HTML、CSS、JS 和 SVG 的 Brotli 或 gzip 压缩，确保 .avif 使用 image/avif，.webp 使用 image/webp。文件名不带内容哈希，更新后应重新验证缓存。
- 发布后从真实域名检查 HTTPS、静态资源状态、移动端首图、语言跳转和漫游入口。真实访客的 LCP、INP、CLS 仍需上线流量验证。未接入跟踪脚本。
- 浏览器回归需要 Python Playwright 及其浏览器。CHROMIUM 可指定本地 Chromium，AXE_PATH 指向 axe-core 4.10.3 的 axe.min.js。运行 python3 audit/acceptance.py、python3 audit/axe.py、python3 front/test.py、python3 walk/test.py 和 SITE=release python3 verify.py。
