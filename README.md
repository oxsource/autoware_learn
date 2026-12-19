# Autoware 中文学习手册

把散落在 Autoware 官方文档六个方向里的知识点，整理成一套**精要、可索引、可上手**的中文学习地图。

> 本站是**学习整理站点，不是官方文档，也不取代官方文档**。所有事实、命令与参数以 [Autoware 官方文档](https://docs.autoware.org/main/) 为准；每页末尾保留原始文档引用，遇到歧义请回到官方原文核对。

- 官方基线：`autowarefoundation/autoware-documentation` `main` @ `61389adf4fdea0545d77d3b02f668a39f91d351c`（2026-12-17 提交，2026-12-18 快照）
- 版本锚点：**Autoware 2.0.0**（`autoware_core` 1.10.0 / `autoware_universe` 0.53.1）
- 技术栈：VitePress 1.6 + Vue 3，纯静态站点，支持 `BASE_PATH` 子路径部署
- 交付规模：**41 个正式页面**（首页 1 + 架构 7 + 安装 6 + 仿真 8 + 教程 8 + 参考设计 3 + 数据集 3 + 知识索引 5）、**23 个交互组件**

---

## 快速开始

环境要求：Node.js 22（或兼容的较新 LTS）与 npm。

```bash
npm ci            # 按 package-lock.json 安装依赖
npm run dev       # 启动开发服务器
npm run build     # 构建静态站点，输出到 docs/.vitepress/dist
npm run preview   # 本地预览构建产物（默认 http://localhost:4173）
```

子路径构建示例：

```bash
BASE_PATH=/autoware-learn/ npm run build
```

`BASE_PATH` 需要以 `/` 开头并以 `/` 结尾；`favicon`、logo、导航、页面链接、知识图谱与页面索引都会使用该前缀。

---

## 内容地图

| 板块 | 路径前缀 | 页面 | 你能在这里学到 |
|---|---|---|---:|
| 首页 | `/` | 1 | 站点定位、六方向入口、学习总结与推荐路径 |
| 架构设计 | `/architecture/` | 7 | 七栈与 Architecture 2.0、核心概念与仓库模型、组件栈、接口设计、启动与运行架构 |
| 安装 | `/installation/` | 6 | Docker/源码/Core 路线选择与安装、地图/模型/数据准备、开发者设置与工具 |
| 仿真 | `/simulation/` | 8 | 规划仿真主流程与基础/进阶场景、Launch GUI、Rosbag 回放、AWSIM、场景仿真与评测 |
| 教程 | `/tutorials/` | 8 | 实车集成 8 步（仓库/车辆与传感器/车辆接口/建图/启动调参）、模型训练部署、开发调试 |
| 参考设计 | `/reference-design/` | 3 | Reference Design 选型、PoV/LSA/Off-road/赛车与示例平台、指标与参考硬件 |
| 数据集 | `/datasets/` | 3 | Istanbul / Bus-ODD / AutoCore.ai、下载与回放、数据匿名化与共享 |
| 知识索引 | `/knowledge/` | 5 | 交互式知识图谱、六方向精要、4 条学习路线、官方文档全景索引、术语表、命令速查卡 |

高频入口：

- 想先跑起来：首页 → [安装总览](/installation/) → [规划仿真：车道行驶](/simulation/planning/lane-driving)
- 想建立全景：首页 → [架构总览](/architecture/) → [核心概念与仓库模型](/architecture/concepts-repos) → [知识图谱](/knowledge/)
- 想上实车：首页 → [教程总览](/tutorials/) → [实车集成](/tutorials/integration/overview) → [参考设计选型](/reference-design/)
- 想按路线学：[学习路线](/knowledge/roadmap) · [官方文档全景索引](/knowledge/official-index) · [术语速查表](/knowledge/glossary) · [命令与场景速查卡](/knowledge/cheatsheet)

---

## 目录结构

```text
autoware_learn/
├── .github/workflows/        # GitHub Pages：build.yml（构建）+ deploy.yml（部署）
├── .dockerignore             # Docker 构建上下文排除项
├── deploy/                   # 部署资产
│   ├── Dockerfile            # Node 22 构建 + Nginx 1.27 静态托管（支持 BASE_PATH）
│   ├── nginx.conf            # Nginx 配置示例（根路径 / 子路径、缓存、clean URL、404）
│   └── README.md             # 部署指南（GitHub Pages / Nginx / Docker / BASE_PATH）
├── docs/                     # 正式站点内容（只放已发布页面）
│   ├── index.md              # 首页（HomeLanding 组件）
│   ├── architecture/         # 架构设计（7 页）
│   ├── installation/         # 安装（6 页）
│   ├── simulation/           # 仿真（8 页，含 planning/ 子目录）
│   ├── tutorials/            # 教程（8 页，含 integration/ 子目录）
│   ├── reference-design/     # 参考设计（3 页）
│   ├── datasets/             # 数据集（3 页）
│   ├── knowledge/            # 知识索引（5 页）
│   ├── public/               # favicon、logo 与分模块附件目录
│   └── .vitepress/
│       ├── config.mts        # 导航/侧边栏/搜索/BASE_PATH/cleanUrls
│       ├── data/             # 单一数据源：topology、summary、official-index、glossary、datasets、scenarios、published、stacks
│       └── theme/            # 主题入口、全局样式、23 个交互组件
├── process/                  # 过程文档（不进入构建产物）
│   ├── PLAN.md               # 实施方案与验收口径
│   ├── TASK.md               # 任务拆分、进度与验收记录
│   └── RESEARCH.md           # 官方资料研究要点汇总
├── package.json
├── package-lock.json
└── README.md
```

内容维护约定：

- `docs/` 只保存已完成并发布的正式页面，不生成未完成占位页；未发布研究要点统一记录在 `process/RESEARCH.md`。
- `process/` 不进入 `docs/` 与 `dist/`；构建产物只包含站点内容与 `docs/public/` 资产。
- 页面标题、分类、摘要、精要、依赖边与发布集统一维护在 `docs/.vitepress/data/`，导航、知识图谱、页面索引共用同一份数据。
- 新增页面时同步：`docs/` 下的 md、`data/topology.ts` 节点与依赖边、`data/published.ts` 发布集、侧边栏与必要交叉链接；重新构建后检查链接与锚点。

---

## 功能与交互

- **本地搜索**（Ctrl/⌘ + K）、亮/暗色外观切换、移动端折叠导航。
- **知识图谱** `KnowledgeGraph`：41 个节点按 7 个分组/方向着色，支持筛选、关键词搜索、邻接高亮、拖拽、缩放/重置、点击跳转；手机 ≤860px 默认列表视图，可切换图谱视图。
- **安装/仿真/教程/参考设计/数据集/知识索引** 专属组件：路线选择器、分步命令流、对比矩阵、仿真流程、场景卡片、实车集成管线、建图流程、决策树、参考平台与指标矩阵、数据集目录与命令复制、术语表筛选、官方映射索引、全站页面索引等。
- **双端适配**：桌面 1280/1440px、手机 360/390px 均无页面级横向溢出；宽表格与代码块可横向滚动或自动堆叠；亮/暗色均有对应样式。
- **原始文档引用**：每个内容页末尾列出涉及的官方文档/仓库链接，并统一声明“以官方文档为准”。

---

## 部署

完整步骤与排障见 [deploy/README.md](./deploy/README.md)。速览：

### GitHub Pages

仓库提供两个 workflow：

- `.github/workflows/build.yml`：推送 `v*` 标签（如 `git tag v1.0.0 && git push origin v1.0.0`）或手动 `workflow_dispatch` 时构建，并上传 `site-dist`。
- `.github/workflows/deploy.yml`：`Build Site` 成功后通过 `workflow_run` 下载同次构建产物并部署到 GitHub Pages。

首次使用在仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。项目仓库自动使用 `/<repo>/` 作为 `BASE_PATH`，`*.github.io` 仓库使用 `/`；使用自定义域名时可在 **Settings → Secrets and variables → Actions → Variables** 设置仓库变量 `BASE_PATH`（站点在域名根路径时为 `/`）。

### Nginx 直接托管

```bash
npm ci && npm run build
sudo rsync -av --delete docs/.vitepress/dist/ /usr/share/nginx/html/
sudo cp deploy/nginx.conf /etc/nginx/conf.d/autoware-learn.conf
sudo nginx -t && sudo nginx -s reload
```

子路径部署（`BASE_PATH=/autoware-learn/`）与 404 前缀修改步骤见 [deploy/README.md](./deploy/README.md)。

### Docker

```bash
docker build -f deploy/Dockerfile -t autoware-learn-handbook .
docker run --rm -p 8080:80 autoware-learn-handbook
# http://localhost:8080/

# 子路径镜像
docker build -f deploy/Dockerfile --build-arg BASE_PATH=/autoware-learn/ -t autoware-learn-handbook:subpath .
docker run --rm -p 8080:80 autoware-learn-handbook:subpath
# http://localhost:8080/autoware-learn/
```

---

## 交付验证

2026-12-19 最终验收结果：

- `npm run build` 通过（VitePress 1.6.4）；构建产物 42 个 HTML（41 个正式页面 + `404.html`）。
- 41 条路由全部 HTTP 200；每页均有唯一 `<h1>`；内部链接与锚点检查 0 错误（根路径与 `/autoware-learn/` 子路径各 2585 条内部链接、874 个锚点，436 条外链不纳入本地可达性检查）。
- 子路径 `BASE_PATH=/autoware-learn/` 构建：41 条带前缀路由全部 200，资产、favicon、logo 与 SPA 导航均带正确前缀并正常加载。
- 浏览器自动化遍历 41 路由 × PC 1280/1440 × 手机 360/390 × 亮/暗共 492 次视口检查：0 页面级横向溢出、0 缺 H1、0 表/代码块截断；知识图谱桌面 41 节点、手机默认 41 卡片列表、主题切换与触控走查通过。
- 命令核对：安装/仿真/教程/数据集 25 页 146 个 shell 代码块、465 条命令逐条对照官方文档源码与相关 README，未发现偏差；所有内容页标注 Autoware 2.0.0，并注明 Humble/Jazzy 必要差异。
- 官方链接抽查与关键版本事实核对记录见 `process/TASK.md` 第 8 节。

---

## 来源、原创与定位声明

- **事实来源**：官方文档源码 [autowarefoundation/autoware-documentation](https://github.com/autowarefoundation/autoware-documentation) 的 `main` 分支快照（`61389adf4fdea0545d77d3b02f668a39f91d351c`，2026-12-18），以及其链接指向的 Autoware 官方仓库、参考设计资料、数据集页面与工具 README。
- **原创整理**：本站中文正文为重新组织与提炼，图示与交互组件为自绘 SVG/CSS/Vue 实现；不整段复制官方英文，不直接使用官方截图。
- **引用与许可**：官方文档、官方仓库、第三方参考设计资料与数据集内容版权归 Autoware Foundation、各项目作者或数据提供方所有；引用链接仅用于溯源与延伸阅读，使用、转载或商用前请核对对应来源的许可、商标与数据条款。
- **学习定位**：本站是学习整理站点，不提供官方承诺、不替代官方文档，也不构成任何车辆量产、功能安全或合规认证依据；实际开发、集成与部署请以官方文档和你所在组织的工程/安全流程为准。
