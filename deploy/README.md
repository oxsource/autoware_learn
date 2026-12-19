# 部署指南

本站是纯静态站点，`npm run build` 的产物位于 `docs/.vitepress/dist/`，可以部署到任意静态托管服务。下面给出三种常用方式：

1. GitHub Pages（`.github/workflows/build.yml` 构建 + `.github/workflows/deploy.yml` 部署）
2. Nginx 直接托管（配置示例：`deploy/nginx.conf`）
3. Docker + Nginx（`deploy/Dockerfile`）

所有方式都支持通过环境变量 `BASE_PATH` 调整部署子路径（默认 `/`）。

---

## 1. 构建产物

```bash
npm ci
npm run build          # 输出到 docs/.vitepress/dist
npm run preview        # 本地预览构建产物（默认 http://localhost:4173）
```

如需部署到子路径（例如 `https://example.com/autoware-learn/`）：

```bash
BASE_PATH=/autoware-learn/ npm run build
```

`BASE_PATH` 必须以 `/` 开头并以 `/` 结尾。站点开启 `cleanUrls: true`，页面链接不带 `.html` 后缀；静态服务器需要支持把 `/foo` 解析到 `foo.html`（Nginx 配置和 GitHub Pages 均已处理）。

构建产物包含 41 个正式页面与 `404.html`。`process/` 下的过程文档不会进入构建产物。

---

## 2. GitHub Pages

仓库包含两个 workflow：

- `.github/workflows/build.yml`（`Build Site`）：推送 `v*` 版本标签（例如 `git tag v1.0.0 && git push origin v1.0.0`）或手动 `workflow_dispatch` 时构建站点，并上传 `site-dist` 产物。
- `.github/workflows/deploy.yml`（`Deploy to GitHub Pages`）：在 `Build Site` 成功后由 `workflow_run` 触发，在默认分支上下文下载同一次构建的产物并部署到 GitHub Pages。

这样即使 `github-pages` 环境的保护规则只允许默认分支部署（拒绝标签 ref），推送版本标签依然可以自动完成部署。普通分支推送不会触发构建与部署。也可在 Actions 页面手动对 `Build Site` 执行 `workflow_dispatch`。

### 首次配置

1. 将本工程推送到 GitHub 仓库。
2. 打开仓库 **Settings → Pages → Build and deployment**，把 **Source** 设为 **GitHub Actions**。
3. 推送版本标签（例如 `git tag v1.0.0 && git push origin v1.0.0`），等待 `Build Site` → `Deploy to GitHub Pages` 完成，访问输出的 Pages 地址。

### base 路径规则

`build.yml` 的 `Compute Pages base path` 步骤会自动判断仓库类型：

| 仓库类型 | 部署地址示例 | 自动计算的 `BASE_PATH` |
| --- | --- | --- |
| 项目仓库 `owner/repo` | `https://owner.github.io/repo/` | `/repo/` |
| 用户/组织主页仓库 `owner/owner.github.io` | `https://owner.github.io/` | `/` |

如果使用**自定义域名**（例如 `docs.example.com`，站点挂在域名根路径），可在仓库 **Settings → Secrets and variables → Actions → Variables** 新增变量 `BASE_PATH`，值为 `/`；workflow 会优先使用该变量。若子路径需要特殊形式，也可在变量中显式填写（以 `/` 开头和结尾）。

### 说明

- workflow 使用 Node 22 与 `npm ci`，依赖 `package-lock.json`。
- 部署 workflow 通过 `workflow_run` 下载标签构建产物并交给官方 Pages actions，无需 `gh-pages` 分支。
- 站点内组件的站内链接通过 VitePress 的 `withBase` 或 Markdown 链接生成，`BASE_PATH` 会作用于导航、侧边栏、知识图谱与页面索引；K1 的静态 HTML 内部卡片使用相对路径，同样兼容子路径。

---

## 3. Nginx 直接托管

适合自有服务器或内网环境。

### 根路径部署（默认）

```bash
# 在服务器/构建机上构建
npm ci
npm run build

# 复制静态文件
sudo mkdir -p /usr/share/nginx/html
sudo rsync -av --delete docs/.vitepress/dist/ /usr/share/nginx/html/

# 安装站点配置
sudo cp deploy/nginx.conf /etc/nginx/conf.d/autoware-learn.conf
sudo nginx -t
sudo nginx -s reload
```

### 子路径部署（例如 `/autoware-learn/`）

```bash
BASE_PATH=/autoware-learn/ npm run build

# 把 dist 内容放到与 URL 前缀同名的目录
sudo mkdir -p /usr/share/nginx/html/autoware-learn
sudo rsync -av --delete docs/.vitepress/dist/ /usr/share/nginx/html/autoware-learn/

# 安装配置，并按 deploy/nginx.conf 顶部注释把 404 路径改为 /autoware-learn/404.html
sudo cp deploy/nginx.conf /etc/nginx/conf.d/autoware-learn.conf
# 编辑 /etc/nginx/conf.d/autoware-learn.conf：
#   error_page 404 /autoware-learn/404.html;
#   location = /autoware-learn/404.html { internal; }
sudo nginx -t
sudo nginx -s reload
```

`deploy/nginx.conf` 的关键配置：

- `try_files $uri $uri.html $uri/ =404;`：支持干净 URL（`/installation/docker` → `docker.html`），也覆盖子路径下的页面与目录首页。
- 静态资源使用正则 `location ~* /assets/`：同时匹配根路径 `/assets/` 与子路径 `/autoware-learn/assets/`，带哈希文件设置 30 天不可变缓存；图片/字体设置 7 天缓存。
- 开启 gzip 与基础安全响应头；提供自定义 404 页面。
- 子路径部署时，`location /` 与静态资源正则按请求 URI 查找文件，只要把 dist 放到 `/usr/share/nginx/html/<前缀>/`，无需重写 location 规则；仅 404 页面路径需要按注释改前缀。

### HTTPS

可以使用 certbot 自动为 Nginx 申请并配置 Let's Encrypt 证书：

```bash
sudo certbot --nginx -d docs.example.com
```

---

## 4. Docker + Nginx

`deploy/Dockerfile` 是多阶段构建：第一阶段用 Node 22 构建，第二阶段用 Nginx 提供静态服务。

### 根路径

```bash
docker build -f deploy/Dockerfile -t autoware-learn-handbook .
docker run --rm -p 8080:80 autoware-learn-handbook
# 浏览器打开 http://localhost:8080/
```

### 子路径

```bash
docker build -f deploy/Dockerfile \
  --build-arg BASE_PATH=/autoware-learn/ \
  -t autoware-learn-handbook:subpath .
docker run --rm -p 8080:80 autoware-learn-handbook:subpath
# 浏览器打开 http://localhost:8080/autoware-learn/
```

Dockerfile 的构建阶段会把子路径构建的 dist 放到镜像内 `/usr/share/nginx/html/autoware-learn/`，并把 `404.html` 放到站点根，因此 `deploy/nginx.conf` 无需手动修改即可服务子路径镜像；容器健康检查也会使用 `BASE_PATH` 作为探测路径。

---

## 5. 验证清单（部署后）

- [ ] 首页、顶部导航（架构设计 / 安装 / 仿真 / 教程 / 参考设计 / 数据集 / 知识索引）均可访问。
- [ ] 任意打开一篇内容页，例如 `/installation/docker` 或 `/knowledge/`，样式、代码高亮与页面内链正常。
- [ ] 刷新深层链接不出现 404（检验 clean URLs 的 `try_files` 配置）。
- [ ] 知识图谱可筛选、搜索、点击节点跳转；桌面从与手机列表视图（≤860px 默认列表）可用；本地搜索（Ctrl/⌘ + K）可用。
- [ ] 若部署在子路径，确认 `/assets/`、favicon 与站内导航均带正确前缀（如 `/autoware-learn/`），根路径返回 404 属于预期。
- [ ] **手机端（360px / 390px 宽度）**：首页、内容页、数据集页与知识图谱页无页面级横向溢出，文字可读，按钮/输入框可点按。
- [ ] **手机端表格与代码**：宽表格可左右滑动查看完整内容，代码块可横向滑动，单元格不被压成单字换行。
- [ ] **手机端知识图谱**：默认列表视图（41 页卡片）可筛选与跳转，也可切到图谱视图进行触控/缩放；图表页无横向溢出。
- [ ] **暗色模式**：导航栏外观切换按钮可切换并保持；表格、代码块、图示卡片对比度正常。
- [ ] Docker 容器 `docker ps` 显示 `healthy`（根路径镜像探测 `/`，子路径镜像探测 `BASE_PATH`）。

---

## 6. 回滚与更新

- 本站无后端与数据库，更新即重新构建并替换静态产物。
- GitHub Pages 可在 Actions 中重新运行历史 workflow；Nginx 部署可保留上一版 `dist` 目录快速回滚。
- 内容更新流程：修改 `docs/` → `npm run build` 本地验证 → 提交推送到 `main` → 打版本标签并推送标签触发部署（`git tag v1.0.1 && git push origin v1.0.1`）。
- 过程文档（`process/PLAN.md`、`process/TASK.md`、`process/RESEARCH.md`）不进入站点产物；需要随代码追踪时直接提交到仓库即可。
