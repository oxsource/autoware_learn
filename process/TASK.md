# TASK.md — Autoware 学习手册实施任务与进度

> 方案与验收口径：`process/PLAN.md`（冲突时以 PLAN 为准，改动先登记在本文件「偏差与决策记录」）。
> 用途：把实现拆成可独立完成、可验收的小任务，作为跨会话的上下文锚点；内容较多，一次只做一个任务，避免上下文失控。
> 最近更新：2026-12-19

---

## 0. 使用与同步规则

### 状态图例

| 状态 | 含义 | 标记时机 |
|---|---|---|
| `[ ]` | 待办 | 初始 / 重置 |
| `[~]` | 进行中 | 开工前标记；同一时间最多 1 个主任务 |
| `[x]` | 已完成 | 产出存在且验证通过后标记 |
| `[!]` | 阻塞 | 写清阻塞原因与待确认项 |
| `[-]` | 跳过 | 评审决定不做，写原因 |

### 执行约定

1. **上下文恢复**：每次开始工作先读本文件「当前状态」+ 本次任务所在表格 + 必要时再读 `PLAN.md` 对应小节；不整篇加载长文档。
2. **一次一个任务**：开工前一分钟把任务改为 `[~]`；完成后改为 `[x]` 并更新「进度总览」与顶部「最近更新」；阻塞改 `[!]`。
3. **完成定义（DoD）**：
   - 产出写入计划路径，无未完成占位；
   - 涉及构建/路由的通过 `npm run build` 与对应检查；
   - 满足 PLAN 模板（一句话定位 + 本节精要 + 正文 + 常见坑 + 相关页面 + 原始文档引用）；
   - 满足双端要求（PC 1280/1440px + 手机 360/390px）；
   - 文案用中文重写、自绘图示，不复制官方截图/整段英文。
4. **提交粒度**：一个任务或同波次小任务一次提交；message 用 `feat:` / `docs:` / `fix:` / `chore:` 前缀；未经要求不 `amend` / `push`。
5. **阶段门**：M0 确认完成 → M1 验收通过 → M2 全部完成（无占位）→ M3 最终验收；阶段切换时同步「进度总览」与「里程碑验收」。
6. **变更管理**：发现与 PLAN 不一致时，先写入文末「偏差与决策记录」，再继续实现；不静默改变口径。
7. **产物与过程隔离（2026-12-19 调整）**：
   - 过程文档与未发布研究草稿只放 `process/`：`process/PLAN.md`、`process/TASK.md`、`process/RESEARCH.md`，不进入 `docs/` 与 `dist/`。
   - `docs/` 只保存已完成并发布的正式页面；未完成页面**不生成占位 `.md`**，其研究要点统一记录在 `process/RESEARCH.md` 单文件中。
   - 附件资料按模块放 `docs/public/<模块>/`（`architecture`、`installation`、`simulation`、`tutorials`、`reference-design`、`datasets`、`knowledge`），构建后出现在 `dist/<模块>/`；站点导航与页面链接只指向已发布页面。

### 当前状态

- **当前阶段**：全部阶段已完成（M0 方案冻结 → M1 地基 → M2 内容与组件 → M3 部署与最终验收）
- **当前任务**：无（97/97 全部完成，交付收尾完成）
- **下一步顺序**：无（M0–M3 全部完成；后续按需维护内容、升级依赖或扩充页面，沿用本文件状态与验收约定）
- **已完成里程碑**：M0（基线冻结）、M1（地基可预览，4 个基础组件 + 41 路由占位，验收记录见第 8 节）、M2（内容与组件完成并验收通过：`H1`、`A1`–`A7`、`CA1`–`CA6`、`I1`–`I6`、`CI1`–`CI3`、`S1`–`S8`、`CS1`–`CS3`、`T1`–`T8`、`CT1`–`CT2`、`R1`–`R3`、`D1`–`D3`、`CR1`–`CR4`、`K1`、`K2`–`K5`、`CK1`–`CK4`、`V1`–`V4`）、M3（部署与最终验收完成：`M3-01`–`M3-10` 全部通过）
- **目录策略**：正式页面在 `docs/`（41/41 全部发布：首页、架构设计 7 页 A1–A7、安装 6 页 I1–I6、仿真 8 页 S1–S8、教程 8 页 T1–T8、参考设计 3 页 R1–R3、数据集 3 页 D1–D3 与知识索引 5 页 K1–K5）；研究单文件 `process/RESEARCH.md`；过程文档 `process/`；附件 `docs/public/<模块>/` → `dist/<模块>/`
- **已冻结基线**：`autoware-documentation` `main` @ `61389adf4fdea0545d77d3b02f668a39f91d351c`（2026-12-17 提交，2026-12-18 快照）/ Autoware 2.0.0
- **必需口径速记**：
  - 规模：41 页 = 首页 1 + 架构 7 + 安装 6 + 仿真 8 + 教程 8 + 参考设计 3 + 数据集 3 + 知识索引 5
  - 版本锚点：官方文档 `main` 分支 / Autoware 2.0.0（2026-12-18 快照）
  - 定位：学习整理站点，不取代官方文档；每页末尾保留相关原始文档引用链接
  - 双端：PC（1280/1440px）与手机（360/390px）均需阅读与操作友好
  - 提交基线：以 `git log --oneline -3` 实际结果为准（M3-10 最终交付提交为最新提交）

### 上下文恢复卡（可直接粘贴到新会话）

```text
请先读 /Users/moks/Develop/git/github/autoware_learn/process/TASK.md 的「当前状态」与对应阶段任务表，
再按 process/PLAN.md 对应小节执行下一个未完成任务。研究要点统一维护在 process/RESEARCH.md，
不要向 docs/ 添加占位 md；一次只做一个任务，完成后同步 TASK.md 状态、进度总览并提交。
```

---

## 1. 进度总览

| 阶段 | 任务总数 | 已完成 | 进行中 | 待办/阻塞 | 里程碑状态 |
|---|---:|---:|---:|---:|---|
| M0 方案冻结与基线 | 4 | 4 | 0 | 0 | `[x]` 已完成 |
| M1 地基可预览 | 16 | 16 | 0 | 0 | `[x]` 已完成 |
| M2 内容与组件 | 67 | 67 | 0 | 0 | `[x]` 已完成 |
| M3 部署与最终验收 | 10 | 10 | 0 | 0 | `[x]` 已完成 |
| **合计** | **97** | **97** | **0** | **0** | — |

交付物进度：正式页面 41/41 全部发布（`H1`、`A1`–`A7`、`I1`–`I6`、`S1`–`S8`、`T1`–`T8`、`R1`–`R3`、`D1`–`D3`、`K1`–`K5`；无占位 md）；交互组件完整度 23/23（`KnowledgeGraph` 完成 CK1：方向/优先级筛选、搜索含 keyPoints、邻接高亮与前置/后续详情、拖拽/缩放/重置、空结果提示、待发布禁用与发布集统一；`GlossaryTable` 完成 CK2：8 组筛选/搜索/重置/跳转；`OfficialIndex` 完成 CK3：方向/优先级/关键词筛选 + 本站页面映射；`PageIndex` 完成 CK4：全部 41 页按方向/关键词索引并接入 K1）；附件目录：7 个模块已在 `docs/public/<模块>/` 预留并映射到 `dist/<模块>/`；部署文件 4/4（GitHub Pages `build.yml` + `deploy.yml`、`deploy/nginx.conf`、`deploy/Dockerfile`、`deploy/README.md` 全部完成，另含 `.dockerignore`）；README 1/1；全部 97/97 任务完成。

---

## 2. M0 方案冻结与基线

| ID | 任务 | 产出 / 验收 | 依赖 | 状态 |
|---|---|---|---|---|
| K0.1 | 方案评审确认 | 确认 `PLAN.md` 第 8 节 11 项；用户指示开始 M0，按建议方案全部采用并冻结口径 | — | `[x]` |
| K0.2 | 记录官方基线 | 文档源码 `main` @ `61389adf4fdea0545d77d3b02f668a39f91d351c`（2026-12-17 提交 / 2026-12-18 快照）；Autoware 2.0.0（Core 1.10.0 / Universe 0.53.1）已写入 `PLAN.md` 第 0 节与第 7 节 | K0.1 | `[x]` |
| K0.3 | 盘点可复用资产 | 已整理 `ros2_jazzy` 的构建、主题、组件、数据、部署资产及改造点，见本文「附录 A」 | K0.1 | `[x]` |
| K0.4 | 建立 TASK.md 与同步规则 | 本文件创建完成，状态图例、进度总览、阶段任务表可用 | — | `[x]` |

---

## 3. M1 地基可预览

> 目标：可运行站点骨架 + 数据层 + 41 个路由占位 + 4 个基础交互组件；验收通过后才进入 M2。

| ID | 任务 | 产出 / 文件 | 验收要点 | 依赖 | 状态 |
|---|---|---|---|---|---|
| M1-01 | 工程脚手架 | `package.json`、`.gitignore`、npm scripts（`dev`/`build`/`preview`）、VitePress 1.6 + Vue 3 依赖 | `npm install` 成功，脚本可执行 | K0.1 | `[x]` |
| M1-02 | VitePress 配置 | `docs/.vitepress/config.mts` | `BASE_PATH` 支持、本地搜索、`cleanUrls`、head/favicon、8 项顶部导航、7 个板块 41 路由侧边栏 | M1-01 | `[x]` |
| M1-03 | 主题入口与全局样式 | `docs/.vitepress/theme/index.ts`、`custom.css` | Autoware 品牌色、暗色模式、提示块、表格/代码/双端样式、页脚定位声明 | M1-02 | `[x]` |
| M1-04 | 品牌资源 | `docs/public/favicon.svg`、`logo.svg` | 站点图标与 logo 生效，无外部图片依赖 | M1-01 | `[x]` |
| M1-05 | 拓扑数据 | `docs/.vitepress/data/topology.ts` | 41 节点、六方向分类、路径、摘要、依赖边、官方链接、精要字段完整 | M1-02 | `[x]` |
| M1-06 | 总结与路线数据 | `docs/.vitepress/data/summary.ts` | 六方向精要总结 + 4 条学习路线阶段定义 + 自检点 | M1-05 | `[x]` |
| M1-07 | 官方文档映射数据 | `docs/.vitepress/data/official-index.ts` | 6 方向 + Home/Contributing/Community 栏目映射字段完整 | M1-02 | `[x]` |
| M1-08 | 术语数据 | `docs/.vitepress/data/glossary.ts` | 80+ 中英术语、分组、解释（当前 133 条 / 8 组） | M1-02 | `[x]` |
| M1-09 | 场景元数据 | `docs/.vitepress/data/scenarios.ts` | 基础/进阶场景、操作要点、快捷键、对应页面（7 个场景） | M1-05 | `[x]` |
| M1-10 | 数据集元数据 | `docs/.vitepress/data/datasets.ts` | Istanbul / Bus-ODD / AutoCore.ai 传感器、格式、大小、下载与回放入口 | M1-05 | `[x]` |
| M1-11 | 页面模板 + 41 路由占位 | `docs/**/*.md` 41 个页面 | 每页含一句话定位、本节精要（3–5 条）、原始文档引用占位；无 404 路由（2026-12-19 调整：占位 md 已移除，正式页面按 M2 逐个生成，研究要点合并至 `process/RESEARCH.md`） | M1-02、M1-03、M1-05 | `[x]` |
| M1-12 | `HomeLanding` 基础 | `theme/components/HomeLanding.vue` | Hero、六方向入口卡片、事实卡、主按钮可点击；PC/手机可用 | M1-05、M1-11 | `[x]` |
| M1-13 | `PageIndex` 基础 | `theme/components/PageIndex.vue` | 按方向/关键词筛选全部页面并跳转 | M1-05、M1-11 | `[x]` |
| M1-14 | `KnowledgeGraph` 基础 | `theme/components/KnowledgeGraph.vue` | 节点着色、筛选、搜索、拖拽、缩放、重置、点击跳转、手机列表视图基础 | M1-05、M1-11 | `[x]` |
| M1-15 | `ArchLayers` 基础 | `theme/components/ArchLayers.vue` | 七栈分层展示 + Architecture 2.0 标注，已嵌入首页与架构总览占位页 | M1-05 | `[x]` |
| M1-16 | M1 验收与进度同步 | 验收记录见第 8 节、TASK 状态、PLAN 执行记录 | `npm run build` / `dev` 可用；41 路由 200；PC + 390px 手机截图验证无页面级横向溢出；`/knowledge/` 默认手机列表视图 | M1-01～M1-15 | `[x]` |

---

## 4. M2 内容与组件

> 波次顺序：2A 首页+架构 → 2B 安装 → 2C 仿真 → 2D 教程 → 2E 参考设计+数据集 → 2F 知识索引 → 2G 验收。
> 每页必须遵循 PLAN 4.2 模板，并在文末列出涉及的原始文档引用链接（可多条）。

### 2A 首页与架构设计（`/architecture/`，7 页 + 首页 + 6 组件）

| ID | 任务 | 路径 / 文件 | 产出要点 | 依赖 | 状态 |
|---|---|---|---|---|---|
| H1 | 首页完整内容 | `docs/index.md` + `HomeLanding` 完整 | 六方向精要总结、4 步推荐路径、事实卡、方向入口、知识图谱入口卡片（41 节点 / 55 依赖边 / 7 分组 / 4 路线） | M1-16 | `[x]` |
| A1 | 架构总览 | `/architecture/` | 定位与能力、microautonomy、Core/Universe/Index、七栈全景、阅读地图 | M1-16 | `[x]` |
| A2 | 核心概念与仓库模型 | `/architecture/concepts-repos` | 组件接口 vs AD API、仓库演进、关键仓库表、`.repos` 文件族、发布流程 | M1-16 | `[x]` |
| A3 | 架构 2.0：生成器—选择器 | `/architecture/architecture-v2` | 固定管线 vs generator–selector、`planning_setting`、Selector 未启用、Diffusion Planner、AI 模型 | M1-16 | `[x]` |
| A4 | 组件栈（上） | `/architecture/components-environment` | Sensing / Map / Localization / Perception 输入输出与目录结构 | M1-16 | `[x]` |
| A5 | 组件栈（下） | `/architecture/components-planning` | Planning / Control / Vehicle interface、MRM、command gate、operation mode | M1-16 | `[x]` |
| A6 | 接口设计 | `/architecture/interfaces` | 三类接口、四种通信方式与 ROS 映射、命名/数据结构约定、版本兼容 | M1-16 | `[x]` |
| A7 | 启动与运行架构 | `/architecture/launch-runtime` | `autoware_launch` 三配置、sensor kit/vehicle launch、地图目录、节点图入口 | M1-16 | `[x]` |
| CA1 | `ArchLayers` 完整 | `theme/components/ArchLayers.vue` | 七栈交互分层与 2.0 标注完善，A1/A4/A5 复用 | M1-16 | `[x]` |
| CA2 | `RepoLayers` | `theme/components/RepoLayers.vue` | Core/Universe/Index 嵌套层与仓库依赖图 | M1-16 | `[x]` |
| CA3 | `GeneratorSelector` | `theme/components/GeneratorSelector.vue` | Generator → Candidate → Selector → Trajectory，可切 `rule_based`/`diffusion_planner` | M1-16 | `[x]` |
| CA4 | `ComponentFlow` | `theme/components/ComponentFlow.vue` | 七栈可点击链路，与 A4/A5/S1 联动 | M1-16 | `[x]` |
| CA5 | `InterfaceMatrix` | `theme/components/InterfaceMatrix.vue` | 三类接口 × 四种通信方式矩阵与命名约定 | M1-16 | `[x]` |
| CA6 | `LaunchArchitecture` | `theme/components/LaunchArchitecture.vue` | launch / sensor kit / vehicle / 组件装配关系 | M1-16 | `[x]` |

### 2B 安装（`/installation/`，6 页 + 3 组件）

| ID | 任务 | 路径 / 文件 | 产出要点 | 依赖 | 状态 |
|---|---|---|---|---|---|
| I1 | 安装总览与选型 | `/installation/` | 平台与硬件、Universe/Core/Index、Docker/源码/Debian 决策、`~/autoware_data` 概览 | 2A 完成 | `[x]` |
| I2 | Docker 安装 | `/installation/docker` | 镜像与 tag、前置、Ansible `install_docker`、quick start、demo/devel/basic Compose、devcontainer | 2A 完成 | `[x]` |
| I3 | 源码安装 | `/installation/source` | 前置、clone+tag、`install_dev_env`、`vcs`/`rosdep`/`colcon`、ccache、常见坑 | 2A 完成 | `[x]` |
| I4 | Autoware Core 安装 | `/installation/core` | Core 范围、何时选、Docker/源码/Debian、与 Universe 差异 | 2A 完成 | `[x]` |
| I5 | 地图、模型与数据准备 | `/installation/artifacts` | `~/autoware_data` 布局、Ansible tags、样例地图/bag、Hugging Face 模型、核验命令、无 CUDA | 2A 完成 | `[x]` |
| I6 | 附加设置、工具与部署 | `/installation/settings` | 网络/DDS/CycloneDDS/`lo`/Zenoh/多机、console、工具、Open AD Kit、验收与排障入口 | 2A 完成 | `[x]` |
| CI1 | `InstallDecision` | `theme/components/InstallDecision.vue` | Docker/源码/Core 路线选择器 | I1 | `[x]` |
| CI2 | `InstallFlow` | `theme/components/InstallFlow.vue` | 分步命令流（Docker/源码/Core 复用） | I2–I4 | `[x]` |
| CI3 | `DataLayoutTree` | `theme/components/DataLayoutTree.vue` | `~/autoware_data` 目录树高亮 | I1、I5 | `[x]` |

### 2C 仿真（`/simulation/`，8 页 + 3 组件）

| ID | 任务 | 路径 / 文件 | 产出要点 | 依赖 | 状态 |
|---|---|---|---|---|---|
| S1 | 仿真总览与选型 | `/simulation/` | 四类仿真对比矩阵、三类 launch 总览、前置检查清单 | 2B 完成 | `[x]` |
| S2 | 规划仿真主流程 | `/simulation/planning/lane-driving` | 准备、启动、初始/目标位姿、起步（`Auto`/服务调用）、`$HOME` 坑、15 km/h 限速 | 2B 完成 | `[x]` |
| S3 | 规划仿真：基础场景 | `/simulation/planning/basic-scenarios` | 泊车、靠边驶出/停车、变道操作差异 | S2 | `[x]` |
| S4 | 规划仿真：进阶场景 | `/simulation/planning/advanced-scenarios` | 假车/假人、避障、红绿灯、人行横道、快捷键 | S2 | `[x]` |
| S5 | CLI 与 Launch GUI | `/simulation/launch-gui` | 三配置参数速查、Launch GUI 安装启动、Profile 与调参 | S1 | `[x]` |
| S6 | Rosbag 回放仿真 | `/simulation/rosbag-replay` | 地图/bag 准备、`logging_simulator.launch.xml`、`ros2 bag play -r 0.2`、RViz、时间戳警告、样例限制 | S2 | `[x]` |
| S7 | 数字孪生仿真：AWSIM | `/simulation/awsim` | AWSIM 定位、Quick Start Demo/URP、Shinjuku-Map、`e2e_simulator.launch.xml`、`awsim_sensor_kit`、Docker Compose 提示 | S1 | `[x]` |
| S8 | 场景仿真与评测（延伸） | `/simulation/scenario-eval` | `scenario_simulator_v2`、scenario/random test、`driving_log_replayer_v2`、Evaluation 入口、边界说明 | S1 | `[x]` |
| CS1 | `SimCompare` | `theme/components/SimCompare.vue` | 仿真类型对比矩阵（测什么/模拟什么/前置/入口） | S1 | `[x]` |
| CS2 | `SimWorkflow` | `theme/components/SimWorkflow.vue` | 规划仿真/回放四步流程可复用 | S2、S6 | `[x]` |
| CS3 | `ScenarioCards` | `theme/components/ScenarioCards.vue` | 基础/进阶场景卡片与快捷键表 | S3、S4 | `[x]` |

> 备注：S5 的 `LaunchProfiles` 未列入 PLAN 4.3 组件表，按「偏差与决策记录」处理（独立组件或复用 `LaunchArchitecture`）。

### 2D 教程（`/tutorials/`，8 页 + 2 组件）

| ID | 任务 | 路径 / 文件 | 产出要点 | 依赖 | 状态 |
|---|---|---|---|---|---|
| T1 | 教程总览与阅读地图 | `/tutorials/` | 官方三部分、前置假设、8 步全流程与阅读顺序 | 2C 完成 | `[x]` |
| T2 | 实车集成：总体流程与仓库 | `/tutorials/integration/overview` | 硬件前置、元仓库（vehicle/sensor）、8 步总览、适配 launch、验收清单 | 2C 完成 | `[x]` |
| T3 | 实车集成：车辆/传感器模型与标定 | `/tutorials/integration/vehicle-sensor` | 车辆尺寸参数、sensor kit、individual params、标定类型矩阵、相机集成 | T2 | `[x]` |
| T4 | 实车集成：车辆接口 | `/tutorials/integration/vehicle-interface` | `vehicle_interface` 包、架构、Ackermann、差速定制、线控对接验证 | T2 | `[x]` |
| T5 | 实车集成：建图与地图 | `/tutorials/integration/maps` | 地图文件构成、点云与 Lanelet2 制作、SLAM 对比、UTM/MGRS、地图服务商 | T2 | `[x]` |
| T6 | 实车集成：启动、调参与评测 | `/tutorials/integration/launch-tuning` | 各模块 launch、定位/感知/规划调参、性能评测、AWSIM 集成、启动延迟 | T3–T5 | `[x]` |
| T7 | 模型训练与部署 | `/tutorials/ml-models` | 红绿灯分类、CenterPoint 3D、YOLOX 细检测、数据集格式、ONNX 转换与部署 | 2C 完成 | `[x]` |
| T8 | 开发与调试技巧 | `/tutorials/dev-debug` | 自定义消息、colcon/ccache、clang-tidy、依赖分析、调试工具、无 CUDA、分片点云、新节点评测 | 2C 完成 | `[x]` |
| CT1 | `TutorialPipeline` | `theme/components/TutorialPipeline.vue` | 8 步管线，高亮当前步骤并跳转对应页面 | T1、T2、T6 | `[x]` |
| CT2 | `MapCreationFlow` | `theme/components/MapCreationFlow.vue` | 点云 + 矢量 + 投影信息制作流程与方案选择 | T5 | `[x]` |

### 2E 参考设计与数据集（`/reference-design/` 3 页、`/datasets/` 3 页 + 4 组件）

| ID | 任务 | 路径 / 文件 | 产出要点 | 依赖 | 状态 |
|---|---|---|---|---|---|
| R1 | 参考设计总览与选型 | `/reference-design/` | Reference Design 定义、TRL、决策树四问、生产平台示例、真实案例、速查表 | 2D 完成 | `[x]` |
| R2 | 指南与示例平台 | `/reference-design/guidelines` | PoV、LSA、Off-road、赛车、ITRI Bus/AutoSDV/Delivery vehicle 对比卡 | R1 | `[x]` |
| R3 | 指标与参考硬件 | `/reference-design/metrics-hardware` | Meta-info / Tech-info 指标 0–5、参考硬件分类与查阅方式 | R1 | `[x]` |
| D1 | 数据集总览与使用方式 | `/datasets/` | 三数据集一览、格式与 topic、下载方式、回放流程、注意与来源、匿名化入口 | 2D 完成 | `[x]` |
| D2 | 数据集详解与下载 | `/datasets/catalog` | Istanbul 传感器/topic/报告；Bus-ODD `applanix_msgs` 与 AWS CLI；AutoCore bag+pcap | D1 | `[x]` |
| D3 | 数据匿名化与共享 | `/datasets/anonymization` | `autoware_rosbag2_anonymizer`、四模型、安装、prompts/配置、两种用法、排障与引用 | D1 | `[x]` |
| CR1 | `ReferenceDecision` | `theme/components/ReferenceDecision.vue` | 四问决策树（成熟度 → 环境 → 位置 → 尺寸 → 指南） | R1 | `[x]` |
| CR2 | `GuidelineCards` | `theme/components/GuidelineCards.vue` | PoV/LSA/Off-road/赛车/示例平台对比卡片 | R2 | `[x]` |
| CR3 | `MetricMatrix` | `theme/components/MetricMatrix.vue` | 指标 0–5 定义与参考硬件分类 | R3 | `[x]` |
| CR4 | `DatasetCatalog` | `theme/components/DatasetCatalog.vue` | 数据集卡片/表格与下载、回放、topic 表 | D1、D2 | `[x]` |

### 2F 知识索引（`/knowledge/`，5 页 + 4 组件）

| ID | 任务 | 路径 / 文件 | 产出要点 | 依赖 | 状态 |
|---|---|---|---|---|---|
| K1 | 知识图谱与六方向精要 | `/knowledge/` | 覆盖 41 页节点的交互图谱 + 六方向精要总结（每方向 3–5 条 + 必读页面） | 2E 完成、链接冻结 | `[x]` |
| K2 | 学习路线 | `/knowledge/roadmap` | 4 条路线（快速跑通/架构理解/实车集成/数据与模型），含目标、必读页面、过关检查点 | 2E 完成 | `[x]` |
| K3 | 官方文档全景索引 | `/knowledge/official-index` | 6 方向 + Home/Contributing/Community 映射、官方 URL、要点、对应页面、优先级 | 2E 完成 | `[x]` |
| K4 | 术语速查表 | `/knowledge/glossary` | 80+ 术语，分组筛选与跳转 | M1-08 | `[x]` |
| K5 | 命令与场景速查卡 | `/knowledge/cheatsheet` | 按方向分组的可复制命令（安装/仿真/教程/数据集）与排障入口 | 2E 完成 | `[x]` |
| CK1 | `KnowledgeGraph` 完整 | `theme/components/KnowledgeGraph.vue` | 六方向筛选、邻接高亮、搜索、拖拽/缩放/重置、跳转；手机触控与列表视图完整 | M1-14、K1 | `[x]` |
| CK2 | `GlossaryTable` | `theme/components/GlossaryTable.vue` | 分组筛选、搜索、跳转 | K4 | `[x]` |
| CK3 | `OfficialIndex` | `theme/components/OfficialIndex.vue` | 映射表筛选与优先级筛选 | K3 | `[x]` |
| CK4 | `PageIndex` 完整 | `theme/components/PageIndex.vue` | 全站页面按方向/关键词索引，与拓扑数据一致 | M1-13 | `[x]` |

### 2G M2 验收与同步

| ID | 任务 | 产出 / 验收 | 依赖 | 状态 |
|---|---|---|---|---|
| V1 | 构建与死链检查 | `npm run build` 通过；死链检查 0 报错；41 路由可访问；无未完成占位（42 HTML 含 404，2585 内部链接/874 锚点 0 错误，41 路由 200，40 内容页模板全通过） | 2F 完成 | `[x]` |
| V2 | 命令与版本核对 | 安装/仿真/教程/数据集页面命令逐条对照官方源码；Humble/Jazzy 与 2.0.0 差异标注清晰（25 页 146 个 shell 代码块/465 条命令核对；20 页内容页均标 2.0.0，安装/场景/Humble 差异明确，差异为 0） | V1 | `[x]` |
| V3 | 双端、暗色与组件走查 | PC 1280/1440 + 手机 360/390；亮/暗色；表格/代码/图示/卡片不截断可滚动；图谱触控与列表视图（492 个页面视口检查 0 溢出/0 控制台阻断，修复 launch-tuning 宽表与 DatasetCatalog 手机网格溢出，图谱桌面与手机列表走查通过） | V1 | `[x]` |
| V4 | M2 进度同步 | 更新 TASK.md 全部状态与进度总览；更新 PLAN.md 执行记录；提交 | V1–V3 | `[x]` |

---

## 5. M3 部署与最终验收

| ID | 任务 | 产出 / 文件 | 验收要点 | 依赖 | 状态 |
|---|---|---|---|---|---|
| M3-01 | GitHub Pages 部署 workflow | `.github/workflows/deploy.yml` + `.github/workflows/build.yml` | 构建并部署 Pages；按参考项目方式配置触发条件（`v*` tag / `workflow_dispatch` 构建，`workflow_run` 成功后部署；可按仓库变量覆盖 `BASE_PATH`） | M2 完成 | `[x]` |
| M3-02 | Nginx 配置 | `deploy/nginx.conf` | 静态托管、子路径、缓存与 clean URL/404 可用；`try_files` 支持根路径与 `/autoware-learn/` 子路径 | M2 完成 | `[x]` |
| M3-03 | Docker 镜像 | `deploy/Dockerfile` | Node 22 构建 + Nginx 托管静态站点；支持根路径与 `BASE_PATH` 子路径构建，带健康检查 | M3-02 | `[x]` |
| M3-04 | 部署说明 | `deploy/README.md` | 说明 GitHub Pages / Nginx / Docker / `BASE_PATH` 用法（含子路径步骤与验证清单） | M3-01～M3-03 | `[x]` |
| M3-05 | 使用说明 | `README.md` | 启动、构建、目录、部署、来源与定位声明完整（含快速开始、41 页内容地图、目录、功能、部署速览、交付验证与原创/许可声明） | M2 完成 | `[x]` |
| M3-06 | 子路径构建验证 | `BASE_PATH=/autoware-learn/` 构建 | 子路径下路由与静态资源正常加载（42 HTML、41 路由 200、资产/favicon/logo 200、SPA 导航正常；修复 favicon 未带 base 的问题） | M3-01～M3-03 | `[x]` |
| M3-07 | 全站最终构建/路由检查 | 检查记录 | 41 路由 200、每页有 H1、无控制台错误、内部与图谱动态链接 0 死链（42 HTML、2585 链接/874 锚点 0 错误、41 路由 0 控制台错误） | M3-05 | `[x]` |
| M3-08 | 双端与交互最终验收 | 验收矩阵记录 | PC/手机全 41 路由无页面级横向溢出；亮/暗色；图谱桌面与触控/列表视图复测通过（492 次最终视口检查 0 问题；图谱筛选/搜索/缩放/跳转/列表切换复测通过） | M3-07 | `[x]` |
| M3-09 | 官方链接与事实核对 | 核对记录 | 抽查 20+ 官方链接与 `autoware-documentation` 源码/官网路径一致；关键版本事实与 PLAN 第 0 节一致（161 条官方 docs 链接全部匹配本地源码；28 条实测 200；关键事实核对 0 偏差） | M3-07 | `[x]` |
| M3-10 | 交付收尾 | TASK/PLAN 更新与最终提交 | TASK 全部状态与进度总览同步；PLAN 各阶段执行记录更新；最终提交（97/97 完成） | M3-01～M3-09 | `[x]` |

---

## 6. 偏差与决策记录

> 实施中发现的方案偏差、临时决策、补充口径统一登记于此，并同步到 `PLAN.md`。

| 编号 | 日期 | 事项 | 决策 / 处理 | 状态 |
|---|---|---|---|---|
| D-001 | 2026-12-18 | `PLAN.md` 中 S5 提到 `LaunchProfiles`，但 4.3 组件清单未列 | S5 已发布：不新增独立 `LaunchProfiles` 组件，采用静态“三类 launch + 常用参数”速查表并链接 `LaunchArchitecture` 与 A7；后续如需图形化 Profile 展示，可扩展 `LaunchArchitecture` 或另增组件并同步 PLAN 4.3 | 已关闭 |
| D-002 | 2026-12-19 | M3-01 任务表只列 `deploy.yml`，参考项目采用“标签构建 + workflow_run 部署”双 workflow | 按参考项目拆为 `.github/workflows/build.yml`（`v*` tag / `workflow_dispatch` 构建并上传 `site-dist`）与 `deploy.yml`（`workflow_run` 成功后下载并部署），避免 `github-pages` 环境保护规则拒绝 tag ref；构建 workflow 同时支持仓库变量 `BASE_PATH` 覆盖 | 已关闭 |
| D-003 | 2026-12-19 | M3-03 子路径 Docker 镜像需要与 `BASE_PATH` 匹配的静态目录布局 | `deploy/Dockerfile` 按 `BASE_PATH` 自动把子路径构建的 dist 放到镜像内 `/usr/share/nginx/html/<prefix>/`，同时把 `404.html` 放到站点根，健康检查路径使用 `BASE_PATH`；同一份 `deploy/nginx.conf` 无需修改即可服务根路径与子路径镜像 | 已关闭 |

---

## 7. 附录 A：可复用资产清单（K0.3）

> 来源：`../ros2_jazzy`（参考仓库，共 36 个 md 页面 + 10 个组件）。仅复用工程骨架、主题与交互模式，内容与数据全部为 Autoware 重写。

| 类别 | ros2_jazzy 资产 | 规模 | 本站用法与改造点 |
|---|---|---|---|
| 工程 | `package.json`、`.gitignore` | 16 行 | 改项目名/描述为 Autoware 学习手册；保留 `dev`/`build`/`preview` 与 VitePress 1.6 + Vue 3 版本口径 |
| 配置 | `docs/.vitepress/config.mts` | 163 行 | 保留 `BASE_PATH`/`cleanUrls`/本地搜索/head 结构；替换导航为 8 项、侧边栏为 7 板块 41 路由、文案与关键词 |
| 主题 | `theme/index.ts`、`custom.css` | 30 / 228 行 | 注册 23 个组件（按需分阶段）；品牌色改为 `#3f2ee3` / `#00c8ff` / `#00e678`、暗色 `#00002a`；补充双端与表格/代码溢出规则 |
| 首页 | `components/HomeLanding.vue` | 1243 行 | 作为首页骨架：替换 Hero（学习整理定位）、6 方向卡片、六方向精要、4 步路径、事实卡；M1 先交付基础版，M2 补全 |
| 图谱 | `components/KnowledgeGraph.vue` | 887 行 | 复用 SVG 节点/边/拖拽/缩放/筛选模式；接入 41 节点拓扑，支持六方向筛选、手机触控与列表视图（M1 基础、M2 完整） |
| 架构图 | `components/ArchStack.vue` | 442 行 | 改造为 `ArchLayers`（七栈 + Architecture 2.0 标注） |
| 流程类 | `components/BuildFlow.vue`、`ExecPipeline.vue`、`LifecycleStates.vue` | 210 / 246 / 189 行 | 交互流程/时间线模式参考：用于 `InstallFlow`、`SimWorkflow`、`TutorialPipeline`、`MapCreationFlow`、`GeneratorSelector` 等 |
| 对比类 | `components/CommCompare.vue` | 389 行 | 交互对比模式改造为 `InterfaceMatrix`，并参考制作 `SimCompare`、`MetricMatrix` |
| 索引类 | `components/ConceptIndex.vue`、`GlossaryTable.vue`、`OfficialIndex.vue` | 372 / 226 / 393 行 | `ConceptIndex` → `PageIndex`；`GlossaryTable`/`OfficialIndex` 复用筛选排序交互，替换数据契约 |
| 数据层 | `data/topology.ts`、`official-index.ts`、`glossary.ts` | 337 / 681 / 76 行 | `ConceptNode/Category/edges` 结构扩展为 41 页拓扑（`summary`/`official`/精要等）；后两者按官方 6 方向与新术语表重写；另增 `summary.ts`、`scenarios.ts`、`datasets.ts` |
| 部署 | `deploy/`（`Dockerfile` 19、`nginx.conf` 64、`README.md` 122）、`.github/workflows/deploy.yml`（66 行） | — | M3 复用部署结构，调整品牌、仓库名与 `BASE_PATH`；workflow 触发方式参照 `v*` tag 与 `workflow_dispatch` |
| 文档 | `docs/**/*.md`（36 篇） | — | 不搬内容；参考 VitePress 页面/组件嵌入写法与样式类名 |

---

## 8. 阶段验收记录

### M1 地基可预览（2026-12-18，完成）

- 构建：`npm run build` 通过（VitePress 1.6.4）；`npm run dev` 可启动并可访问 `/` 与 `/knowledge/`（本机代理环境下用 `curl --noproxy '*'` 验证）。
- 路由：41/41 路由 HTTP 200 且含 `<h1>`；构建产物 42 个 HTML（41 页 + 404）。
- 数据：41 节点 / 55 依赖边 / 7 分类；术语 133 条（8 组）；官方映射 33 条；4 条学习路线；7 个场景；3 个数据集；数据引用校验无坏 ID。
- 组件：`HomeLanding`、`ArchLayers`、`PageIndex`、`KnowledgeGraph` 基础版完成并注册；首页嵌入 `ArchLayers`，`/architecture/` 嵌入 `ArchLayers`，`/knowledge/` 嵌入 `KnowledgeGraph` 与 `PageIndex`。
- 双端：Firefox 无头截图验证首页 1440×1000 / 390×844、知识图谱页 1440×1250 / 390×2400；手机端 `/knowledge/` 默认列表视图，页面图表/卡片可重排，无页面级横向溢出；图谱节点拖拽/缩放/筛选/搜索/跳转逻辑已实现，缩放控件移至状态栏避免遮挡列头。
- 范围说明：40 个内容页仍为 M1 占位（一句话 + 本节精要 + 相关页面 + 原始文档引用）；完整正文、命令与专属组件在 M2 按波次补齐。

### M2 内容与组件（2026-12-19，完成，V1–V4 验收通过）

- V1 构建与死链：`npm run build` 通过（VitePress 1.6.4，2.57s）；`docs/.vitepress/dist` 42 个 HTML（41 正式页 + 404）；2585 条内部链接、874 个锚点、436 条外链扫描 0 错误；41 条路由全部 HTTP 200；40 个内容页均具备一句话定位、本节精要、常见坑/注意事项、原始文档引用与 page-meta，正式发布 41/41 无占位页。
- V2 命令与版本：安装/仿真/教程/数据集 25 页共 146 个 shell 代码块、465 条命令逐条对照官方文档源码（`docs.autoware.org` 对应 md）与外部引用 README（Autoware Launch GUI 的依赖/安装命令、`demo_artifacts` 变量）；未发现命令偏差。所有内容页标注 Autoware 2.0.0；安装页明确 Ubuntu 22.04/Humble 与 24.04/Jazzy 的 tag、CUDA/驱动与 `/opt/ros/<distro>` 差异，场景仿真与匿名化页保留 Humble 示例并注明 Jazzy 替换，`datasets` 用 `$ROS_DISTRO`。
- V3 双端与暗色：Marionette 遍历 41 路由 × 1280/1440 × 亮/暗（328 次页面检查）与 360/390 精确视口 iframe 检查（164 次页面检查），合计 492 次：0 页面级横向溢出、0 个 H1 缺失、0 个表/代码块截断；实际主题切换按钮在 `/` 验证由亮切暗成功；`/knowledge/` 桌面 41 个 SVG 节点、手机默认列表 41 张卡片，触控/列表视图走查通过。
- V3 走查修复：① 全局 `.vp-doc table` 改为 `display:block; overflow-x:auto; max-width:100%`，消除 `/tutorials/integration/launch-tuning` 1280px 宽表导致 1349px 页面溢出；② `DatasetCatalog` 为 `.dc-columns .dc-section` 与 `.dc-download` 增加 `min-width:0`/自动换行，消除 `/datasets/catalog` 在窄屏的命令/下载栅格撑宽（983px→485px 视口内）。
- V3 截图抽查：首页 1440 亮/暗、launch-tuning 宽表 1280、datasets/catalog 1280 亮/暗、catalog 390/360、knowledge 390（列表）与 1440 暗色，构图/表格滚动/代码换行/卡片堆叠正常；截图存 `/tmp/opencode/aw_shots/v3_*`。
- V4：本记录、TASK 进度与状态、PLAN M2 执行状态同步并提交。

### M3 部署与最终验收（2026-12-19，完成，M3-01–M3-10）

- M3-01 GitHub Pages：新增 `build.yml`（`v*` tag 与 `workflow_dispatch` 触发，Node 22 + `npm ci`，自动计算 `/repo/` 或 `/` base path，支持仓库变量 `BASE_PATH` 覆盖；上传 `site-dist` 1 天）与 `deploy.yml`（`workflow_run` 成功后下载同次构建产物，经 `configure-pages` / `upload-pages-artifact` / `deploy-pages` 部署）；YAML 经 Ruby YAML 解析器语法校验通过。
- M3-02 Nginx：`deploy/nginx.conf` 提供静态托管、gzip、安全响应头、`try_files` clean URL、`/assets/` 正则长期缓存（根路径与 `/autoware-learn/` 子路径均可匹配）、图片/字体缓存与自定义 404；README 给出根路径与子路径部署步骤。当前环境无 `nginx` 可执行文件，未运行 `nginx -t`。
- M3-03 Docker：`deploy/Dockerfile` 为 Node 22-alpine 构建 + nginx:1.27-alpine 运行；支持根路径与 `--build-arg BASE_PATH=/autoware-learn/` 子路径（构建阶段自动摆放目录、复制 404、健康检查使用 `BASE_PATH`）；新增 `.dockerignore` 排除宿主 `node_modules`、构建产物、缓存、`.git` 与 `process/`，避免本地构建时覆盖容器内依赖。本机无 `docker`/`podman`，未能实际构建镜像；已用脚本验证子路径目录摆放逻辑与 Dockerfile 指令检查。
- M3-04 部署说明：`deploy/README.md` 完成，覆盖构建产物与 `BASE_PATH`、GitHub Pages 首次配置/base 规则/变量覆盖、Nginx 根路径与子路径、Docker 根路径与子路径、部署后验证清单、回滚与更新。
- 阶段说明：M3-01–M3-04 部署资产已验证；受本机环境限制，未进行实际 GitHub Actions 触发、容器镜像构建与 `nginx -t`，限制已在 M3-01–M3-03 记录；M3-06 子路径构建与 M3-07 全站最终检查在后续任务中执行。
- M3-05 使用说明：新增 `README.md`，覆盖项目定位、官方基线、快速开始（Node 22 / `npm ci` / dev/build/preview）、`BASE_PATH`、41 页内容地图、目录结构、23 个交互组件与双端/暗色能力、GitHub Pages/Nginx/Docker 部署速览、最终交付验证、来源/原创/许可与免责声明。
- M3-06 子路径构建验证：`BASE_PATH=/autoware-learn/ npm run build` 通过，42 HTML（41 页 + 404）；子路径链接/锚点检查 2585/874 项 0 错误；用支持前缀与 clean URL 的本地静态服务器验证 41 条带前缀路由全部 200，首页引用的资产、`favicon.svg`、`logo.svg` 全部 200，根路径返回 404 符合预期；Firefox 验证首页与知识图谱（41 节点）样式加载（2 个 stylesheet）、导航与 SPA 点击跳转（`/autoware-learn/datasets/`）正常。修复 `config.mts` head 中 favicon 硬编码 `/favicon.svg`：改为 `${base}favicon.svg`，子路径下生成的 favicon 为 `/autoware-learn/favicon.svg`。
- M3-07 全站最终构建/路由检查（根路径最终构建）：`npm run build` 通过（VitePress 1.6.4，约 2.6s）；42 HTML（41 正式页 + 404）；链接检查 2585 内部链接/874 锚点/436 外链 0 错误；41 条路由全部 HTTP 200、每页唯一 H1；Firefox 逐路由打开 41 页控制台审计（`devtools.console.stdout.content`）0 个 JavaScript/console/resource 错误（修复 favicon 后重新构建）。
- M3-08 双端与交互最终验收：在最终根路径构建上复跑，Marionette 41 路由 × 1280/1440 × 亮/暗共 328 次 + 精确 360/390 视口 iframe 41 路由 × 亮/暗共 164 次，总计 492 次：0 页面级横向溢出、0 缺 H1、0 表/代码块截断；知识图谱桌面 41 节点、筛选「架构设计」后 7/41、关键词搜索 1/41、缩放 1→1.15 与重置、键盘 Enter 跳转首页；窄屏默认列表 41 卡片、搜索 Docker 4 卡片、图谱/列表切换与卡片跳转 `/architecture/` 正常；主题切换按钮与亮/暗样式正常。
- M3-09 官方链接与事实核对：站点页面中 161 条唯一 `docs.autoware.org/main/...` 链接全部匹配 `/tmp/opencode/autoware-documentation/docs` 下的本地官方 md 源码（0 缺失）；抽查 28 条官方链接（覆盖各板块，含 docs、GitHub 仓库/2.0.0 tag）实测全部 HTTP 200（其中 2 条首次超时、重试后 200）；官方文档基线 HEAD=`61389adf4fdea0545d77d3b02f668a39f91d351c`（提交 2026-12-17T13:08:25+03:00）与 PLAN 一致；GitHub 标签 `2.0.0` 存在、release `published_at=2026-10-29T10:15:51Z`；`autoware.repos` 2.0.0 中 `autoware_core=1.10.0`、`autoware_universe=0.53.1`、`autoware_launch=0.53.0`，`tools.repos` 的 `autoware_tools=0.8.0`、`simulator.repos` 的 `scenario_simulator_v2=22.0.0`；平台 Ubuntu 22.04/Humble + 24.04/Jazzy、amd64/arm64、8 核/16GB/4GB GPU 可选；规划仿真默认 15 km/h 与 `max_vel`；`planning_setting` 为 `rule_based`/`diffusion_planner` 且 Selector 未启动；2.0.0 模型按变体目录布局与 Core CUDA 无 2.0.0 旧 release tag——均与官方源码一致，无需改稿。
- M3-10 交付收尾：TASK/PLAN 更新为 97/97 完成；最终提交后工作区干净。M0–M3 全部完成。

## 9. 变更日志

| 日期 | 变更 |
|---|---|
| 2026-12-18 | 创建 TASK.md：拆分 M0–M3 共 97 个任务，建立状态图例、进度总览、上下文恢复卡与偏差记录 |
| 2026-12-18 | 完成 M0：确认方案口径；记录官方基线 `61389ad` / 2.0.0；盘点 ros2_jazzy 可复用资产（附录 A）；进入 M1 |
| 2026-12-18 | 完成 M1：搭建 VitePress 站点、主题与数据层；建立 41 路由占位；交付 HomeLanding / ArchLayers / PageIndex / KnowledgeGraph 基础版；完成构建、路由与双端截图验收 |
| 2026-12-18 | 完成 M2-H1：补齐首页知识图谱入口卡片；确认六方向入口、六方向精要、4 步路径、事实卡与导航；`npm run build` 与桌面/手机截图验证通过 |
| 2026-12-18 | 完成 M2-A1 架构总览：补齐学习目标、本节精要、必读顺序、一页速览表、定位与能力、microautonomy、Core/Universe/Index 与关键仓库、ArchLayers 七栈交互、架构 2.0 在 2.0.0 的真实状态、全站阅读地图、常见误区与原始文档引用；桌面/手机截图验证通过 |
| 2026-12-19 | 目录策略调整：`PLAN.md`、`TASK.md` 移入 `process/`；新增单文件研究汇总 `process/RESEARCH.md`；移除 `docs/` 下 39 个占位 md（仅保留已发布首页与 A1）；`docs/public/<模块>/` 预留附件目录并映射到 `dist/<模块>/`；站点导航与首页链接仅指向已发布页面 |
| 2026-12-19 | 完成 M2-A2 核心概念与仓库模型：交付 `/architecture/concepts-repos`；覆盖 microautonomy、三类接口（组件接口 vs AD API）、Autoware.AI/Auto/Core-Universe 演进、Core/Universe/Index 嵌套与依赖图、Core 入选门槛、2.0.0 关键仓库固定版本、`.repos` 文件族与 Index 用法、版本与发布流程、常见误区；已加入侧边栏/首页发布集并更新 A1 链接；构建与桌面/手机截图验证通过 |
| 2026-12-19 | 完成 M2-A3 架构 2.0：生成器—选择器：交付 `/architecture/architecture-v2`；覆盖固定管线 vs Generator–Selector 图示、Generator/Selector 职责、2.0.0 `planning_setting` 行为与话题数据流、包与状态表、Diffusion Planner GPU/模型 v5.0 启动命令、AI 模型分发与 tensorrt_vad / Vision Pilot 状态、路线图 Step 1–4 现状、常见误区；已加入侧边栏/首页发布集并更新 A1/A2 链接；构建与桌面/手机截图验证通过 |
| 2026-12-19 | 完成 M2-A4 组件栈（上）：交付 `/architecture/components-environment`；覆盖前四栈数据流图示、Sensing 输入类型/预处理链/传感器套件、Map `map_path` 目录与 loader 节点/地图规格/投影字段、Localization 传感器组合/推荐架构/默认 NDT+gyro_odom/接口与 TF、Perception 四能力/输入输出/2.0.0 参考实现/新增检测器步骤、默认数据流串联与常见误区；已加入侧边栏/首页发布集并更新 A1/A2/A3 链接；构建与桌面/手机截图验证通过 |
| 2026-12-19 | 完成 M2-A5 组件栈（下）：交付 `/architecture/components-planning`；覆盖下半栈命令链图示、Planning 高层组成/输入输出/参考节点与预设/AD API 路线/安全功能、Control 部件/Control 消息字段/启动与车辆适配/能力限制、Vehicle Interface Type 1/2 与命令/状态话题/频率假设、Operation mode/Control mode/命令门/MRM/AEB 区分与状态行为、默认闭环与常见误区；已加入侧边栏/首页发布集并更新 A1/A2/A3/A4 链接；构建与桌面/手机截图验证通过 |
| 2026-12-19 | 完成 M2-CA1 `ArchLayers` 完整版：七栈数据对齐 2.0.0 实际输入/输出/关键接口与已发布页面链接；新增环境/决策分组、I/O 面板、`initial` 属性、方向键/Home/End 键盘导航、ARIA tablist/tabpanel；补充 Architecture 2.0 与七栈关系流程及 A3 链接；在 A1/A4/A5 与首页复用；构建与桌面/手机截图验证通过 |
| 2026-12-19 | 完成 M2-CA2 `RepoLayers`：Core/Universe/Index 三层交错 tablist 与详情面板（职责、依赖/使用、关键仓库或条目、注意事项）、Index 生成流程、2.0.0 元仓库/`vcs import`/固定版本（core 1.10.0、universe 0.53.1、launch 0.53.0）与 `.repos` 文件族依赖图；支持 `initial` 属性、方向键/Home/End 与 ARIA；替换 A2 静态仓库图并在 A1、A2 复用；注册主题组件；构建与桌面/手机截图验证通过 |
| 2026-12-19 | 完成 M2-CA3 `GeneratorSelector`：支持在 `planning_setting` 的 `rule_based`（默认）与 `diffusion_planner` 间切换；展示 Generator → Candidate/Post-process → Selector（未启动，含 Concatenate/Safety Gate/Ranking/Adapt）→ Validator/Trajectory 四阶段、模式要点、2.0.0 实际路径与设计目标说明；支持 `initial` 属性、左右方向键/Home/End、ARIA 按钮组；替换 A3 静态图并在 A3、A5 复用；注册主题组件；构建与桌面/手机截图验证通过 |
| 2026-12-19 | 完成 M2-CA4 `ComponentFlow`：抽取共享七栈数据 `data/stacks.ts`（ArchLayers 与 ComponentFlow 共用）；实现可点击七栈拓扑（Sensing → 并行 Map/Localization/Perception → Planning → Control → Vehicle Interface）、详情面板（概述、输入/输出、要点、页面与 A3 链接）、`initial` 属性、方向键/Home/End 与 ARIA tablist/tabpanel；替换 A4/A5 旧静态 `.env-flow`/`.cmd-chain` 图示并移除对应 CSS；注册主题组件；构建与桌面/手机截图验证通过 |
| 2026-12-19 | 完成 M2-CA5 `InterfaceMatrix`：三类接口 × 四种通信方式可点击矩阵，展示每格示例与详情（接口边界、稳定周期、ROS 2 映射/可选实现、行为约束、命名示例）；附当前命名与设计约定的对照及符合/不符合示例；支持 `initialType`/`initialMethod` 与 `aria-pressed`；注册主题组件，使用临时预览页完成桌面/手机验证后移除预览页；待 A6 页面接入 |
| 2026-12-19 | 完成 M2-CA6 `LaunchArchitecture`：三种启动配置（planning/logging/e2e simulator）切换及示例命令；启动装配树（启动文件 → autoware.launch.xml → Vehicle/Sensor kit/Map/Components 四分支）与参数开关、sensor kit/vehicle launch、组件 config 包和 `data_path` 说明；支持 `initialMode`/`initialBranch`、方向键/Home/End 与 `aria-pressed`；注册主题组件，使用临时预览页完成桌面/手机验证后移除预览页；待 A7/S5 页面接入 |
| 2026-12-19 | 完成 M2-A6 接口设计：交付 `/architecture/interfaces`；覆盖三类接口边界（AD API/组件接口/局部接口）、`InterfaceMatrix` 接入、四种通信方式与 ROS/MQTT 映射、命名现状与设计约定对照、数据类型/常量/时间戳/ResponseStatus 约定、Service/Topic 行为限制与日志、跨边界调用示例（`/api/routing/set_route` → `/planning/set_lanelet_route` → `/planning/trajectory`）、规范包（AD API 1.9.1、组件接口 0.1.0）与版本兼容、常见误区；已加入侧边栏/首页发布集并更新 A1–A5 链接；构建与桌面/手机截图验证通过 |
| 2026-12-19 | 完成 M2-A7 启动与运行架构：交付 `/architecture/launch-runtime` 并接入 `LaunchArchitecture`；覆盖三种启动配置与命令、`autoware.launch.xml` 组件开关与调试示例、Vehicle/Sensor kit/Map 装配、Localization/Perception/Planning/Control/System/API 关键启动参数与默认值、运行时初始化位姿/设目标/进入自动驾驶、`rqt_graph` 与 System Designer 节点图入口、常见误区；已加入侧边栏/首页发布集并更新 A1–A6 链接；构建与桌面/手机截图验证通过 |
| 2026-12-19 | 完成 M2-I1 安装总览与路线选择：交付 `/installation/`；覆盖官方平台/硬件要求、Universe/Core/Index 定位、Docker/源码/Debian 三条路线对比与决策、Docker 镜像命名及 runtime/devel/CUDA/Core 变体、源码/Debian 注意事项、`~/autoware_data` 的 `maps/` 与 `ml_models/`/`data_path`/`map_path` 分工与 artifacts 准备概览、相关工具/开发者设置入口、常见误区；已加入顶部导航/侧边栏/首页发布集并更新 A1/A2/A3/A4/A6/A7 链接；构建与桌面/手机截图验证通过 |
| 2026-12-19 | 完成 M2-I2 Docker 安装（Universe）：交付 `/installation/docker`；覆盖 GHCR 镜像与 tag 规则、CUDA 驱动版本与许可、前置与 Ansible `install_docker`（含 `--skip-tags nvidia` 与 artifacts）、runtime quick start、planning-simulator/awsim/scenario-simulator/carla Compose 示例、basic Compose 与 devcontainer 配置/CLI、工作空间 vcs/rosdep/colcon 与更新（含 1.9→2.0 模型布局变更与 livox 包迁移）、docker buildx bake 与 Open AD Kit、常见误区；已加入侧边栏/首页发布集并更新 I1/A1/A2/A3/A6/A7 链接；构建与桌面/手机截图验证通过 |
| 2026-12-19 | 完成 M2-I3 源码安装（Universe）：交付 `/installation/source`；覆盖 Ubuntu/ROS 前置与版本矩阵、Ansible `install_dev_env`（含 `--skip-tags nvidia`）、`vcs import` 与可选 repos、`rosdep` 环境、ccache、`colcon build`、网络/console 入口、更新流程与 1.9→2.0 模型/`autoware_livox_tag_filter` 迁移、常见误区；接入 `InstallFlow` 源码模式；已加入侧边栏/首页发布集并更新交叉链接；构建与桌面/手机截图验证通过 |
| 2026-12-19 | 完成 M2-I4 Autoware Core 安装：交付 `/installation/core`；覆盖 Core 与 Universe 定位/依赖/GPU/ML 差异、Core Docker 四个镜像变体与 CUDA 无 2.0.0 release 标签、Core 源码 `--tags core`/`--base-paths src/core`、Core Debian 安装与 `apt policy` 版本核对、三路线对比与常见误区；接入 `InstallDecision`（默认 Core 目标）与 `InstallFlow` Core 模式；构建与桌面/手机截图验证通过 |
| 2026-12-19 | 完成 M2-I5 地图、模型与数据准备：交付 `/installation/artifacts`；覆盖 `~/autoware_data` 资产布局、`artifacts` Hugging Face 固定 tag 与 17 个模型目录/变体布局/旧布局迁移、`demo_artifacts` 样例地图与 rosbag/CARLA 地图边界、核验命令、无 CUDA 运行设置与常见误区；接入 `DataLayoutTree`（16 节点 + 4 关注点视图）；构建与桌面/手机截图验证通过（修正长路径换行截断） |
| 2026-12-19 | 完成 M2-I6 开发者附加设置、工具与部署：交付 `/installation/settings`；覆盖 DDS 内核参数、lo 多播临时/systemd、CycloneDDS XML（含 Jazzy ParticipantIndex）、Zenoh、多机与 chrony、console 环境变量、autoware_tools/仿真器/标定工具/Colcon Dashboard、Open AD Kit、Autoware Index CLI 与验收排障清单、常见误区；已加入侧边栏/首页发布集；构建与桌面/手机截图验证通过 |
| 2026-12-19 | 完成 M2-CI1 `InstallDecision`：实现 5 个目标（首次体验/源码定制/Core 无 GPU/已有 ROS 2 用 Debian/社区扩展）的路线选择器，展示推荐路线、理由、关键命令、注意点与继续阅读链接，支持 `initialGoal` 与上一个/下一个切换、`aria-pressed`；注册主题组件并接入 I1、I4；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成 M2-CI2 `InstallFlow`：实现 Docker Universe、源码 Universe、Core 三个标签页；Core 内含 Docker/源码/Debian 子路线；分步步骤导航、命令展示与复制、注意事项、上下步按钮，支持 `initialMode`/`initialCoreRoute`；注册主题组件并接入 I2/I3/I4；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成 M2-CI3 `DataLayoutTree`：实现 `~/autoware_data` 16 节点交互目录树，展示节点用途/写入角色/读取方/启动参数/注意点与链接，提供整体布局/模型/样例与回放/启动参数 4 个关注点高亮，支持 `initialFocus`/`initialSelected`；注册主题组件并接入 I1、I5（替换 I1 静态目录树）；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成安装方向批次验收：`npm run build` 通过；构建产物 15 个页面内部链接/锚点检查 0 错误；6 个安装路由均 200；I1–I6 与 `InstallDecision`/`InstallFlow`/`DataLayoutTree` 桌面 1440px 与手机 390px 截图走查通过，组件内部代码块可横向滚动、无页面级横向溢出；清理安装页“后续 I*”与待发布链接占位 |
| 2026-12-19 | 完成 M2-S1 仿真总览与选型：交付 `/simulation/`；覆盖四类仿真（数字孪生/规划/Rosbag/场景）官方测试矩阵、选型路径与流程示意、三类 launch 总览与命令骨架、`$HOME` 注意、运行前检查清单、推荐学习顺序与常见误区；已加入顶部导航/仿真侧边栏/首页发布集并更新架构交叉链接；构建与桌面/手机截图验证通过 |
| 2026-12-19 | 完成 M2-S2 规划仿真：车道行驶主流程：交付 `/simulation/planning/lane-driving`；覆盖样例地图/模型/网络准备与命令、启动命令、四步主流程（P/G/Auto 或 `/api/operation_mode/change_to_autonomous` 服务）、15 km/h 限速与 `max_vel` 调整、$HOME 坑与常见误区；构建与桌面/手机截图验证通过 |
| 2026-12-19 | 完成 M2-S3 规划仿真：基础场景：交付 `/simulation/planning/basic-scenarios`；覆盖泊车（LaneDriving→Parking、free-space hybrid A*、倒车换挡、`launch_parking_module`）、靠边驶出/停车（start/goal planner、`R` 粗目标、start planner 触发条件）、变道（Nishishinjuku 地图下载解压与启动、相邻车道 P/G）、场景地图速查与常见误区；构建与桌面/手机截图验证通过 |
| 2026-12-19 | 完成 M2-S4 规划仿真：进阶场景：交付 `/simulation/planning/advanced-scenarios`；覆盖 RViz 快捷键与假对象放置/交互模式/Delete All、避障（静止障碍条件与放置位置）、红绿灯（dummy publisher `empty`/`standalone`/`fixed` 与 TrafficLightPublishPanel SET/PUBLISH/RESET）、人行横道非信号化与信号化实验、常见误区；构建与桌面/手机截图验证通过 |
| 2026-12-19 | 完成 M2-S5 CLI 与 Launch GUI：交付 `/simulation/launch-gui`；覆盖三类 launch/常用参数与命令骨架、GUI 功能与 .deb 安装依赖/命令、规划仿真与 Rosbag 回放 GUI 流程、Profile/监控/参数调整与验证、CLI/GUI 选择与常见误区；按 D-001 复用静态速查与 LaunchArchitecture 链接（不新增 LaunchProfiles 组件）；构建与桌面/手机截图验证通过 |
| 2026-12-19 | 完成 M2-S6 Rosbag 回放仿真：交付 `/simulation/rosbag-replay`；覆盖样例地图/rosbag/模型准备与核验、`logging_simulator.launch.xml` 启动、`ros2 bag play -r 0.2`、RViz Target Frame/Third Person Follower、时间戳与启动初期日志说明、样例无图像限制、Launch GUI 回放与常见误区；构建与桌面/手机截图验证通过 |
| 2026-12-19 | 完成 M2-S7 数字孪生仿真：AWSIM：交付 `/simulation/awsim`；覆盖 AWSIM 定位/全栈测试矩阵、Quick Start Demo、URP 轻量版（推荐）vs HDRP、Shinjuku-Map、先 AWSIM 后 `e2e_simulator.launch.xml` + `awsim_sensor_kit`、Docker Compose（宿主机 AWSIM）与兼容性测试 `simulator_compatibility_test`、常见误区；构建与桌面/手机截图验证通过 |
| 2026-12-19 | 完成 M2-S8 场景仿真与评测（延伸）：交付 `/simulation/scenario-eval`；覆盖 scenario/random test 与 Driving Log Replayer v2 选型、`scenario_simulator_v2` 22.0.0 构建与官方命令、DLR v2 原理/依赖/构建/样例 localization 评测/dlr2 批量运行、evaluator 包与 Evaluation/城市定位评估版本警告、边界与常见误区；构建与桌面/手机截图验证通过 |
| 2026-12-19 | 完成仿真方向批次验收：`npm run build` 通过；构建产物 23 个页面内部链接/锚点检查 0 错误；8 个仿真路由 200；S1–S8 桌面 1440px 与手机 390px 截图走查通过；导航/侧边栏/首页发布集与架构/安装交叉链接已更新；同步 D-001 决策记录 |
| 2026-12-19 | 完成 M2-CS1 `SimCompare`：实现四类仿真（规划/Rosbag/数字孪生/场景）可点击对比组件，展示官方测试组件矩阵（5 类勾选）、模拟内容、前置注意、入口与命令、继续阅读链接及上一个/下一个切换，支持 `initialType`/`aria-pressed`；注册主题组件并接入 S1（替换静态对比表）、S8；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成 M2-CS2 `SimWorkflow`：实现规划仿真四步（启动/P/G/Auto 或服务调用）与 Rosbag 回放四步（准备/启动 logging/播放/RViz 视角）切换、步骤详情、命令复制、上下步导航，支持 `initialMode`/`aria-pressed`；注册主题组件并接入 S2、S6（替换静态流程图）；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成 M2-CS3 `ScenarioCards`：实现基础场景（泊车/靠边驶出/靠边停车/变道）与进阶场景（假对象/避障/红绿灯/人行横道）卡片、步骤与要点面板、换道命令展示与 RViz 快捷键表，支持 `initialGroup`/`initialScenario`/`aria-pressed`；注册主题组件并接入 S3、S4（替换静态表格）；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成 M2-T1 教程总览与阅读地图：交付 `/tutorials/`；覆盖官方三部分（实车集成/模型训练/开发调试评测）、前置假设、实车集成 8 步流程图与步骤表、按目标选读路径、实车准备清单与常见误区；已加入顶部导航/教程侧边栏/首页发布集并更新架构交叉链接；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成 M2-T2 实车集成：总体流程与仓库：交付 `/tutorials/integration/overview`；覆盖硬件前置、fork autoware 元仓库与 autoware_launch、2.0.0 样例包位置、YOUR_VEHICLE/YOUR_SENSOR_KIT 描述包与包名规则、修改 autoware.repos、vcs/colcon、规划仿真验证、车辆接口/地图/启动/接管/调参概览与验收清单；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成 M2-T3 实车集成：车辆/传感器模型与标定：交付 `/tutorials/integration/vehicle-sensor`；覆盖车辆描述包与 vehicle_info/mirror/simulator 参数、3D 模型/xacro、传感器描述包与标定文件（2.0.0 不再使用 individual_params）、传感器 launch（LiDAR 容器/驱动/预处理/拼接、相机话题与去畸变、GNSS/IMU）、标定类型矩阵与顺序、常见误区；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成 M2-T4 实车集成：车辆接口：交付 `/tutorials/integration/vehicle-interface`；覆盖 Type A/Type B/混合、控制命令与车辆状态话题表、创建接口包与节点骨架、launch include 链、autoware.launch 与 planning simulator 差异、Ackermann 与 Control 字段、差速转换公式与伪 wheel_base、线控验证流程与常见误区；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成 M2-T5 实车集成：建图与地图：交付 `/tutorials/integration/maps`；覆盖 map_path 文件与投影类型/fallback、MMS vs SLAM 与开源 SLAM 速览及官方对比限制、点云降采样与 pointcloud_divider 分片、Vector Map Builder/MapToolbox/bag2lanelet 与 Lanelet2 元素、UTM→MGRS 转换（硬编码 35 区/EGM2008/字段限制）、地图服务商、规划仿真验证与常见误区；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成教程/组件批次验收：`npm run build` 通过；构建产物 28 个页面内部链接/锚点检查 0 错误；5 个教程路由与相关仿真路由均 200；SimCompare/SimWorkflow/ScenarioCards 与 T1–T5 桌面 1440px、手机 390px 截图走查通过；导航/侧边栏/首页发布集与架构交叉链接已更新 |
| 2026-12-19 | 完成 M2-T6 实车集成：启动、调参与评测：交付 `/tutorials/integration/launch-tuning`；接入 `TutorialPipeline`（高亮 5–7 步）；覆盖 autoware.launch.xml 参数与模块启动（vehicle/system/map/sensing/localization/perception/planning/control）、YTU 定位/感知/规划调参示例与风险、控制器性能与实时性能评测、AWSIM 车辆集成、相机额外传感器与启动延迟分析；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成 M2-T7 模型训练与部署：交付 `/tutorials/ml-models`；覆盖红绿灯分类器、CenterPoint 3D 检测与 YOLOX 红绿灯细检测的上游框架/数据/导出入口、官方基线指标、`~/autoware_data/ml_models` 变体布局、备份替换与验证清单、常见误区；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成 M2-T8 开发与调试技巧：交付 `/tutorials/dev-debug`；覆盖自定义 ROS 消息、colcon 与 ccache、clang-tidy、固定依赖版本、组件依赖分析、ROS 2/rqt/rviz/ros2_graph/ros2doctor/GDB 调试、无 CUDA 运行、分片点云地图、新节点评测、时间性能指标与场景/车道线评测入口；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成 M2-CT1 `TutorialPipeline`：实现实车集成 8 步管线组件，展示每步交付物/过关检查点与教程跳转、当前步骤高亮、本页重点虚线标记、上一步/下一步与 `aria-pressed`；支持 `initialStep`/`focusSteps`；注册主题组件并接入 T1、T2、T6（替换 T1 静态流程图与步骤表）；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成 M2-CT2 `MapCreationFlow`：实现自建 SLAM、专业 MMS/服务商、快速 bag2lanelet 三条路线切换；每路线展示适用/慎选、步骤详情、关键产物、注意风险与统一三件套契约；支持 `initialRoute`/`aria-pressed`；注册主题组件并接入 T5；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成 M2-R1 参考设计总览与选型：交付 `/reference-design/`；覆盖 Reference Design 定义、Autoware Index 标记、TRL 7+/6 分流、四问决策树、生产平台与概念指南速查、TalTech/NC A&T 真实案例与选型误区；加入参考设计导航/侧边栏/首页发布集；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成 M2-R2 参考设计指南与示例平台：交付 `/reference-design/guidelines`；覆盖 PoV/LSA/Off-road/Racing robots 对比、PoV Vision Pilot→Vision Drive、RoboRacer/GoKart 硬件与版本提醒、ITRI Bus/AutoSDV/Delivery vehicle 详情、LSA 五种配置与组件选择速查；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成 M2-R3 指标与参考硬件：交付 `/reference-design/metrics-hardware`；补齐 Meta-info 8 项与 Tech-info 6 项 0–5 定义（标注官方未定义档位与原文重叠）、参考硬件 11 类代表产品与规格摘要、查阅路径与选型核对项；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成教程/参考设计批次验收：`npm run build` 通过；构建产物 34 个页面内部链接/锚点检查 0 错误；T6–T8、R1–R3 与相关教程/仿真路由均 200；`TutorialPipeline`、`MapCreationFlow` 与 T6–T8、R1–R3 桌面 1440px/手机 390px 截图走查通过；同步教程页/架构/场景评测交叉链接与静态卡片样式 |
| 2026-12-19 | 完成 M2-D1 数据集总览与使用方式：交付 `/datasets/`；接入 `DatasetCatalog`（默认 Istanbul）；覆盖三数据集一览、格式（ROS 2 bag/PCD/PCAP/txt/applanix_msgs）、按目标选型、单独回放与 logging simulator 接入流程、来源与许可边界、匿名化入口及常见误区；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成 M2-D2 数据集详解与下载：交付 `/datasets/catalog`；接入 `DatasetCatalog`（默认 Bus-ODD）；补齐 Istanbul 传感器/数据链接/8 topic 表与消息解释（含 twist 命名差异与 WGS84 椭球高）、Bus-ODD 传感器/applanix_msgs 构建/AWS CLI 整包与单 bag 下载（约 10.9 GB）、AutoCore OS1-64 bag+PCAP（约 553 MB）与检查清单；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成 M2-D3 数据匿名化与共享：交付 `/datasets/anonymization`；覆盖四模型（GroundingDINO/OpenCLIP/SAM 2/YOLO）、权重与 venv/mcap 安装、validation.json prompts 与五类 config 要点、统一模型与 YOLO 五步流程、validation、CUDA OOM/自定义消息等排障、分享边界与 BibTeX 引用；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成 M2-CR1 `ReferenceDecision`：实现四问决策树（成熟度→环境→位置→尺寸），支持分支跳过（TRL7+ 直达生产示例、室内/混合直达指南）、进度/轨迹、上一步/重新选择与结果卡片（生产示例、指南、硬件与下一页链接），支持 `aria-pressed`；注册主题组件并替换 R1 静态决策树；构建与桌面验证通过 |
| 2026-12-19 | 完成 M2-CR2 `GuidelineCards`：实现 5 个指南（PoV/LSA/Off-road/RoboRacer/GoKart）与 3 个示例平台（ITRI Bus/AutoSDV/Delivery vehicle）的分类卡片与详情面板（环境/定位/关键特征/硬件/边界/链接），支持 `initialGroup`/`initialId`/`aria-pressed`；注册主题组件并接入 R2（替换静态指南卡片）；构建与桌面验证通过 |
| 2026-12-19 | 完成 M2-CR3 `MetricMatrix`：实现指标定义与参考硬件双视图；指标含 Meta-info 8 项与 Tech-info 6 项选择、0–5 分档（标注官方未定义档位/原文重叠/同文）与方向说明；参考硬件含 11 类选择、代表产品与选型核对；支持 `initialTab`/`initialGroup`/`initialMetric`/`initialCategory`；注册主题组件并接入 R3；构建与桌面验证通过 |
| 2026-12-19 | 完成 M2-CR4 `DatasetCatalog`：实现三数据集卡片切换、传感器/内容、下载入口、可复制命令、Istanbul topic 表、消息说明、回放/风险与三数据集对比表；支持 `initialDataset`；扩展 `data/datasets.ts`（topics/messages/commands/cautions 等）；注册主题组件并接入 D1、D2；构建与桌面验证通过 |
| 2026-12-19 | 完成 M2-K1 知识图谱与六方向精要：交付 `/knowledge/`；接入并注册 `KnowledgeGraph`，新增共享 `data/published.ts` 发布集与待发布节点禁用（41 规划节点中 K2–K5 显示虚线待发布）、修复 1440px 下图谱溢出/遮挡并压缩几何适配内容列；六方向精要卡片（每方向 4 条 + 必读链接）、读图说明、学习路径与误区；加入知识索引导航/侧边栏/首页发布集；构建与桌面/手机列表视图验证通过 |
| 2026-12-19 | 完成数据集与知识索引首批批次验收：`npm run build` 通过；构建产物 38 个页面内部链接/锚点检查 0 错误（含相对链接解析）；38 条路由全部 200；R1–R3、D1–D3、K1 与组件桌面 1440px/手机 390px 截图走查通过；修复 K1 粗体中文引号渲染与图谱响应式布局 |
| 2026-12-19 | 完成 M2-K2 学习路线：交付 `/knowledge/roadmap`；覆盖四条路线（快速跑通/架构理解/实车集成/数据与模型）的目标、阶段表（目标/必读页面/过关检查点）、路线关系图、选择表、自测方式与误区；所有阶段页面均可跳转；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成 M2-K3 官方文档全景索引：交付 `/knowledge/official-index`；接入 `OfficialIndex`，覆盖 33 条官方映射（必读 14/选读 8/查阅 11）、9 个官方入口说明、筛选/搜索/重置、官方 URL 与本站页面映射、优先级说明与边界；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成 M2-K4 术语速查表：交付 `/knowledge/glossary`；接入 `GlossaryTable`（133 条术语、8 组计数、搜索/分组/重置、空结果提示、相关页面跳转）；补充搜索技巧、易混术语速记与学习边界；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成 M2-K5 命令与场景速查卡：交付 `/knowledge/cheatsheet`；按使用前/安装构建/仿真操作/实车与建图调试/数据集与匿名化/排障入口分组，含 `$HOME`、source 前提、三类 launch、RViz 快捷键与场景表、applanix_msgs/AWS CLI、匿名化与验证命令；构建与桌面验证通过 |
| 2026-12-19 | 完成 M2-CK1 `KnowledgeGraph` 完整：增强搜索匹配 keyPoints、节点详情邻接（前置/后续可点击链接）、无结果提示、保留待发布禁用与 `published.ts` 统一发布集；更新发布集纳入 K2–K5 后 41 节点全部可跳转；修复图谱布局与移动端列表/触控交互，已接入 K1；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成 M2-CK2 `GlossaryTable`：分组 chips（含计数）、关键词搜索、清空/重置、按组 sections、术语卡片与相关页面链接、无结果状态；注册主题组件并接入 K4；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成 M2-CK3 `OfficialIndex`：方向/优先级 chips 与关键词搜索、结果计数、官方 URL 外链、本站页面标签与优先级徽章、空结果/重置；注册主题组件并接入 K3；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成 M2-CK4 `PageIndex` 完整：注册主题组件并接入 K1“全站页面索引”；按方向/关键词过滤 41 页、显示摘要与前置页面、withBase 跳转；与拓扑数据一致；构建与桌面/手机验证通过 |
| 2026-12-19 | 完成知识索引批次验收：`npm run build` 通过；构建产物 42 个页面内部链接/锚点检查 0 错误；42 条路由全部 200（41 正式页 + 首页）；K1–K5 与 OfficialIndex/GlossaryTable/PageIndex/KnowledgeGraph 桌面 1440px 与手机 390px 截图走查通过；同步发布集、导航/侧边栏、交叉链接与过程文档 |
| 2026-12-19 | 完成 M2 验收 V1 构建与死链检查：`npm run build` 通过；42 HTML（41 正式页 + 404）；2585 内部链接/874 锚点/436 外链 0 错误；41 路由全部 200；40 内容页模板字段、2.0.0 标注与原始引用齐全，无占位页 |
| 2026-12-19 | 完成 M2 验收 V2 命令与版本核对：安装/仿真/教程/数据集 25 页 146 个 shell 代码块、465 条命令对照官方 md 源码与外部 README，差异 0；Humble/Jazzy 与 2.0.0 差异标注清晰 |
| 2026-12-19 | 完成 M2 验收 V3 双端、暗色与组件走查：修复 `.vp-doc` 全宽表格滚动（launch-tuning 1280 溢出）与 DatasetCatalog 手机栅格撑宽（catalog 窄屏溢出）；492 次页面视口检查 0 溢出/0 截断；首页亮暗切换、知识图谱桌面与手机列表视图通过；截图存 `/tmp/opencode/aw_shots/v3_*` |
| 2026-12-19 | 完成 M2 验收 V4 进度同步：TASK/PLAN 更新 M2 完成与 87/97 进度；下一批前 4 项 V1–V4 完成，接着执行 M3-01–M3-04 部署任务 |
| 2026-12-19 | 完成 M3-01 GitHub Pages 部署 workflow：新增 `build.yml`（`v*` tag / `workflow_dispatch` 构建，自动计算 Pages 基路径并支持仓库变量 `BASE_PATH` 覆盖，上传 `site-dist`）与 `deploy.yml`（`workflow_run` 成功后用官方 Pages actions 部署）；YAML 语法校验通过；记录 D-002 |
| 2026-12-19 | 完成 M3-02 Nginx 配置：新增 `deploy/nginx.conf`，覆盖根路径/子路径静态托管、clean URL `try_files`、`/assets/` 与图片缓存、gzip/安全头与自定义 404；`deploy/README.md` 同步部署步骤 |
| 2026-12-19 | 完成 M3-03 Docker 镜像：新增 `deploy/Dockerfile`（Node 22 构建 + Nginx 1.27 运行，多阶段、健康检查）与 `.dockerignore`；支持根路径与 `BASE_PATH` 子路径构建（自动摆放子路径目录与 404）；本机无 Docker/Nginx，已记录验证限制；记录 D-003 |
| 2026-12-19 | 完成 M3-04 部署说明：新增 `deploy/README.md`，覆盖 GitHub Pages（含自定义域名/变量覆盖）、Nginx 根路径与子路径、Docker 根路径与子路径、`BASE_PATH`、验证清单与回滚更新；M3-01–M3-04 完成，M3 进度 4/10、总进度 91/97，下一任务 M3-05 README |
| 2026-12-19 | 完成 M3-05 使用说明：新增 `README.md`，含定位/基线/快速开始/内容地图/目录/功能/部署速览/交付验证/来源与许可声明 |
| 2026-12-19 | 完成 M3-06 子路径构建验证：`BASE_PATH=/autoware-learn/` 构建通过，41 条带前缀路由与资产/favicon/logo 全 200、链接 0 错误、SPA 导航正常；修复 `config.mts` favicon 未带 `BASE_PATH` 的问题 |
| 2026-12-19 | 完成 M3-07 全站最终构建/路由检查：根路径重建 42 HTML、2585 链接/874 锚点 0 错误、41 路由 200、每页 H1、41 页控制台审计 0 错误 |
| 2026-12-19 | 完成 M3-08 双端与交互最终验收：最终构建复跑 492 次视口检查 0 问题；知识图谱桌面筛选/搜索/缩放/键盘跳转与窄屏列表/切换/卡片跳转复测通过；截图与检查记录见 `/tmp/opencode/m3_*` |
| 2026-12-19 | 完成 M3-09 官方链接与事实核对：161 条官方 docs 链接全部匹配本地源码，28 条实测 200；基线、2.0.0 版本/仓库版本/硬件/15 km/h/planning_setting/模型布局等关键事实均一致 |
| 2026-12-19 | 完成 M3-10 交付收尾：TASK/PLAN 全部同步为 97/97 完成并最终提交；M0–M3 阶段全部完成 |
