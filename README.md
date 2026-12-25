# MCSheng's Profile

我的个人主页，使用 HTML + CSS + JavaScript 编写，通过 Cloudflare Workers 静态资源部署，并绑定自定义域名。

- 🌐 线上地址：https://mcsheng.dpdns.org/
- ⚡ Workers 地址：https://my-cloudflare-pages.mcsheng.workers.dev/
- 📦 仓库：https://github.com/MCSheng-1/my_Cloudflare_pages

## 功能

- 浅色 / 深色模式切换，自动记住选择
- 英文 / 中文切换，自动记住选择
- 响应式单页布局
- 外部徽章与 Typing SVG 动态展示

## 部署

仓库根目录包含：

- `index.html`：个人主页页面
- `wrangler.jsonc`：Cloudflare Workers 静态资源配置

Cloudflare Workers 会自动检测 GitHub 仓库更新并重新部署。
