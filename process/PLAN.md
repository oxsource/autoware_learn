# Autoware 中文学习手册 · 实施方案与任务清单

> 状态：**方案已确认（v2）· 已完成（2026-12-19）**（2026-12-18 冻结；目录与发布策略调整 2026-12-19；M0–M3 全部完成，任务进度与验收记录见 `process/TASK.md`，研究整理见 `process/RESEARCH.md`）
> 目标入口：
> - <https://docs.autoware.org/main/design/>
> - <https://docs.autoware.org/main/installation/>
> - <https://docs.autoware.org/main/simulation/>
> - <https://docs.autoware.org/main/tutorials/>
> - <https://docs.autoware.org/main/reference-design/>
> - <https://docs.autoware.org/main/datasets/>
>
> 目标读者：**准备上手 Autoware 的自动驾驶系统开发者 / 系统集成工程师 / 算法与仿真工程师**
> 站点定位：**不取代官方文档**，而是从学习整理的角度把散落在 6 个方向里的知识点整合到一起，提高学习效率；**官方文档是唯一事实来源**，每篇页面末尾保留涉及的原始文档引用链接，遇到歧义以官方原文为准。
> 设计参考：`../ros2_jazzy`（VitePress 1.6 + Vue 3 + 手写 SVG/CSS 图示 + 静态部署的工程范式与视觉语言）

---

## 0. 素材来源与已核对事实

- 已浅克隆官方文档源码 `autowarefoundation/autoware-documentation` 的 `main` 分支到 `/tmp/opencode/autoware-documentation`（2026-12-18），用于精读与核对；官网与源码同源。
- **官方基线（K0.2 记录）**：`autoware-documentation` `main` @ `61389adf4fdea0545d77d3b02f668a39f91d351c`（提交时间 `2026-12-17T19:08:25+09:00`，快照日期 2026-12-18）；对应 **Autoware 2.0.0**（Core `1.10.0`、Universe `0.53.1`；相关工具固定版本示例：`autoware_tools` 0.8.0、`scenario_simulator_v2` 22.0.0）。
- 已核对、写作时以此为基准的关键事实：
  - 当前主线版本 **Autoware 2.0.0**（2026-10 发布）；近期约 2–3 个月一个版本（1.8.0 / 1.9.0 / 2.0.0）。
  - 官方支持平台：**Ubuntu 22.04 + ROS 2 Humble** 与 **Ubuntu 24.04 + ROS 2 Jazzy**，amd64 / arm64；推荐最低 8 核 CPU、16 GB RAM；GPU 可选（神经网络功能需要 NVIDIA GPU）。
  - 安装路线：**Docker（Universe）**、**源码（Universe）**、**Debian 包（Core）**；Core 另有独立 Docker 与源码安装。
  - 仓库模型：**Autoware Core**（AWF 维护的质量基线）→ **Autoware Universe**（社区创新）→ **Autoware Index**（社区扩展包注册表，可生成 `.repos`）。依赖方向：Universe 依赖 Core，Core 不依赖 Universe。
  - 架构：**Architecture 1.0** 七栈（Sensing / Map / Localization / Perception / Planning / Control / Vehicle Interface）；**Architecture 2.0** 为 Generator–Selector 架构，2.0.0 中规则栈仍是默认栈，`planning_setting` 可选 `rule_based`（默认）或 `diffusion_planner`，Selector 尚未启用。
  - 接口三类：**AD API**（对外）、**组件接口**（组件间）、**局部接口**（组件内）；四种通信方式：Function Call / Notification / Reliable Stream / Realtime Stream。
  - 安装数据目录：`~/autoware_data/`，包含 `maps/`（`sample-map-planning`、`sample-map-rosbag`）、`ml_models/`（按 variant 分目录，如 `lidar_centerpoint/tiny/`）、`recordings/bags/sample-rosbag/`；由 Ansible 角色（`install_dev_env` / `artifacts` / `demo_artifacts`）下载配置。
  - 仿真四类：**Planning Simulation**（内置 simple planning simulator，无需额外仿真器）、**Rosbag Replay Simulation**（`logging_simulator.launch.xml` + 样例 rosbag）、**Digital Twin Simulation**（AWSIM / CARLA / MORAI / PanoSim）、**Scenario Simulation**（`scenario_simulator_v2`、`driving_log_replayer_v2`）；Planning Simulator 默认最高车速 15 km/h。
  - 启动文件：`autoware_launch` 下的 `planning_simulator.launch.xml`、`logging_simulator.launch.xml`、`e2e_simulator.launch.xml`；常用参数 `map_path`、`vehicle_model:=sample_vehicle`、`sensor_model:=sample_sensor_kit`（AWSIM 用 `awsim_sensor_kit`）。
  - 教程三部分：**Integrating Autoware**（实车集成 8 步：建仓库 → 车辆/传感器模型 → 车辆接口 → 建图 → 启动 → 调参 → AWSIM 集成 → 传感器集成）、**Training ML models**（红绿灯分类器 / CenterPoint 3D 检测 / YOLOX 红绿灯细检测，ONNX 部署）、**Others**（自定义消息、colcon 进阶、clang-tidy、依赖版本、调试、无 CUDA 运行、点云地图分片等）。
  - 参考设计：**Reference Design = Deployment Profile + Reference Software Stack**；决策树按技术成熟度（TRL 6 指南 vs TRL 7+ 生产）、环境、位置、车辆尺寸选型；指南含 PoV、LSA、Off-road、Racing robots（RoboRacer / GoKart）与其他示例（ITRI Bus、AutoSDV、Delivery vehicle）；另有 Meta-info / Tech-info 指标定义与参考硬件分类。
  - 数据集：**Istanbul Open Dataset**（Applanix POS LVX GNSS/INS + Hesai Pandar XT32 LiDAR，点云地图 + ROS 2 bag）、**Bus-ODD**（ISUZU 巴士：VLP16、2×VLP32C、Applanix POS LV 120、3×Lucid Vision Triton 5.4MP 相机、车辆状态，S3 约 10.9 GB）、**AutoCore.ai**（Ouster OS1-64 LiDAR 的 ROS 2 bag + pcap，约 553 MB）；匿名化工具 `autoware_rosbag2_anonymizer`（GroundingDINO + OpenCLIP + SAM 2 + YOLO）。
- 站点工程目录为 `/Users/moks/Develop/git/github/autoware_learn`；M0–M3 已全部完成并交付（41 个正式页面、23 个交互组件、GitHub Pages/Nginx/Docker 部署资产、使用与部署说明、最终验收记录见 `process/TASK.md`）。

---

## 1. 定位与写作原则

**不是翻译官方文档，也不取代官方文档；而是从学习整理的角度，把散落在 6 个官方方向里的知识点串联、提炼、重新组织成一套“精要、可索引、可上手”的学习地图。**

1. **官方文档为本，手册是学习索引**：所有事实、命令、参数以官方文档为准；本站的增量价值在于**整合关系、提炼结论、规划路线、补充交叉索引与图示**，而不是复制或替代官方文档。
2. **6 个方向全覆盖**：架构设计、安装、仿真、教程、参考设计、数据集；每个方向独立成栏，先总览选型、再细节、最后速查。
3. **精要优先**：
   - 每个页面顶部固定放 **「本节精要」**（3–5 条结构化要点 + 一句话定位），让读者 30 秒抓住主线。
   - 多用**表格 / 清单 / 步骤 / 对比矩阵**，少用长段落；每页结尾都给出“下一步 / 相关页面 / **原始文档引用**”。
   - 每个板块首页提供：**学习目标 → 必读顺序 → 一页速览表 → 常见误区**。
4. **命令可执行**：安装与教程/仿真页面保留官方原始命令（Ansible / vcs / rosdep / colcon / `ros2 launch` / `ros2 bag play` / `ros2 service call` / AWS CLI / 下载与构建命令），标注执行目录、环境变量（`$HOME` 与 `~` 的坑）、前提条件与预期结果。
5. **版本与边界明确**：以文档 `main` 分支（Autoware 2.0.0）为准；Ubuntu 22.04/Humble 与 24.04/Jazzy 差异用提示块标出；不臆造参数或包名。
6. **路线清晰**：在知识索引中给出 4 条明确路线（快速跑通 / 架构理解 / 实车集成 / 数据与模型），每个阶段有目标、页面链接与过关检查点。
7. **图谱可索引**：交互式知识图谱覆盖全部 6 个方向与所有核心页面节点，支持按方向/分类筛选、搜索、拖拽、缩放、点击跳转，把“线性目录”变成“可跳转的知识网络”。
8. **原始文档引用留痕**：每篇页面末尾统一列出来源文档（可多条，指向 `docs.autoware.org/main/...` 或对应 GitHub 固定 tag / 仓库路径），读者可随时回到官方原文核对与深入。
9. **原创整理**：中文重新组织并自绘 SVG/CSS 图示，不整段复制官方英文，不直接复制官方截图；外部参考设计文档以“精要总结 + 官方外链/引用”方式处理。
10. **PC 与手机双端友好**：桌面端和手机端都要能顺畅阅读、检索与操作——响应式布局、移动端折叠导航、表格/代码块/图示不溢出、触控友好的交互（知识图谱支持触控拖拽/缩放并提供列表视图）、可读的字体与行宽。

---

## 2. 信息架构总览

站点 = 1 个首页 + 6 个内容方向 + 1 个知识索引板块：

| 板块 | 路径前缀 | 解决的问题 | 页面数 |
|---|---|---|---:|
| 一、架构设计 | `/architecture/` | Autoware 由哪些组件、接口、仓库组成；1.0 与 2.0 架构关系 | 7 |
| 二、安装 | `/installation/` | 支持哪些平台；Docker / 源码 / Core 如何选与装；数据与模型如何准备 | 6 |
| 三、仿真 | `/simulation/` | 有哪几类仿真；Planning Simulator 主流程、基础/进阶场景、Rosbag 回放、AWSIM、场景评测 | 8 |
| 四、教程 | `/tutorials/` | 从仿真到实车：集成 8 步、车辆/传感器建模与标定、车辆接口、建图、启动调参、模型训练、开发调试 | 8 |
| 五、参考设计 | `/reference-design/` | 如何按场景选参考设计；PoV / LSA / Off-road / 赛车与示例平台；指标与参考硬件 | 3 |
| 六、数据集 | `/datasets/` | 官方合作数据集有哪些、怎么下载与回放；数据匿名化与共享 | 3 |
| 七、知识索引 | `/knowledge/` | 知识图谱、精要总结、学习路线、官方文档映射、术语表、命令速查卡 | 5 |
| 首页 | `/` | 定位、六大方向入口、核心心智模型、精要总结与推荐起点 | 1 |

**合计 41 页**（首页 1 + 架构 7 + 安装 6 + 仿真 8 + 教程 8 + 参考设计 3 + 数据集 3 + 知识索引 5）。

- **顶部导航**：首页 · 架构设计 · 安装 · 仿真 · 教程 · 参考设计 · 数据集 · 知识图谱。
- **侧边栏**：按 7 个板块分组；各板块内部按“总览 → 子主题 → 速查”排列。
- **每页**：顶部「本节精要」；右侧本页大纲；全站本地搜索；底部“相关页面 + 原始文档引用链接”；页脚统一声明“本站为学习整理，非官方文档，以官方原文为准”。
- **视觉**：沿用 Autoware 官方品牌色——靛蓝 `#3f2ee3`、青 `#00c8ff`、绿 `#00e678`，暗色模式深海军蓝 `#00002a`；保留 ros2_jazzy 的卡片化、提示块、暗色与响应式布局。

---

## 3. 详细页面清单

### 3.1 架构设计（7 篇，`/architecture/`）

| # | 页面 | 路径 | 核心内容（精要） | 主要可视化 |
|---|---|---|---|---|
| A1 | 架构总览 | `/architecture/` | Autoware 定位与能力；2.0.0 事实；microautonomy；Core/Universe/Index；七栈 + 生成器-选择器全景；全站阅读地图 | `ArchLayers` 分层/七栈图 |
| A2 | 核心概念与仓库模型 | `/architecture/concepts-repos` | microautonomy；组件接口 vs AD API；Core/Universe/Index 演进；关键仓库表；`.repos` 文件族；版本与发布流程 | `RepoLayers` 嵌套层 + 依赖图 |
| A3 | 架构 2.0：生成器—选择器 | `/architecture/architecture-v2` | 固定管线 vs generator–selector；`planning_setting:=rule_based/diffusion_planner`；2.0.0 中 Selector 未启用；候选轨迹数据流；Diffusion Planner；AI 模型与 `tensorrt_vad` / Vision Pilot | `GeneratorSelector` 数据流图 |
| A4 | 组件栈（上）：传感、地图、定位、感知 | `/architecture/components-environment` | Sensing 输入类型与预处理；Map（Lanelet2、PCD、投影信息、目录结构）；Localization（传感器组合、EKF、输出）；Perception（目标识别、障碍物分割、红绿灯、输出） | `ComponentFlow` 可点击七栈链路 |
| A5 | 组件栈（下）：规划、控制、车辆接口 | `/architecture/components-planning` | Planning（mission / behavior / motion / validation）；Control（trajectory follower、shift decider、vehicle command gate、operation mode、MRM、checkers）；Vehicle interface | `ComponentFlow` + 控制命令链路 |
| A6 | 接口设计 | `/architecture/interfaces` | 三类接口（AD API / 组件 / 局部）；四种通信方式与 ROS 映射；命名约定；数据结构约定；接口分层与版本兼容 | `InterfaceMatrix` 矩阵 |
| A7 | 启动与运行架构 | `/architecture/launch-runtime` | `autoware_launch` 三种启动配置与参数；sensor kit / vehicle launch 装配；地图目录约定；planning simulator 组成；Agnocast；system_designer；节点图入口 | `LaunchArchitecture` 装配图 |

### 3.2 安装（6 篇，`/installation/`）

| # | 页面 | 路径 | 核心内容（精要） | 主要可视化 |
|---|---|---|---|---|
| I1 | 安装总览与路线选择 | `/installation/` | 目标平台与硬件要求；Universe vs Core vs Index；Docker / 源码 / Debian 对比与决策；`~/autoware_data` 概览；安装前准备 | `InstallDecision` 路线选择器 |
| I2 | Docker 安装（Universe） | `/installation/docker` | GHCR 镜像与关键 tag；前置（Docker / NVIDIA Container Toolkit / 驱动）；clone + `[checkout 2.0.0]`；Ansible `install_docker`；runtime quick start；demo Compose；devel 与 basic Compose；devcontainer；`docker buildx bake` | `InstallFlow` 分步时间线 |
| I3 | 源码安装（Universe） | `/installation/source` | OS/ROS 前置；clone + tag；`install_dev_env`（含/跳过 NVIDIA）；版本矩阵；`vcs import` / `rosdep` / `colcon build`；可选 repos；更新 workspace；ccache；网络与 console 设置入口；常见坑 | `SourceBuildFlow` 构建流程 |
| I4 | Autoware Core 安装 | `/installation/core` | Core 包含什么、何时选 Core；Core Docker；Core 源码；Core Debian 包；与 Universe 差异 | Core / Universe 对比表 |
| I5 | 地图、模型与数据准备 | `/installation/artifacts` | `~/autoware_data` 目录结构；Ansible tags（`artifacts` / `demo_artifacts`）；样例地图与 rosbag；Hugging Face 模型变体布局；核验命令；无 CUDA 说明 | `DataLayoutTree` 目录树 |
| I6 | 开发者附加设置、工具与部署 | `/installation/settings` | 网络配置（CycloneDDS、DDS、`lo` 多播、Zenoh、多机）；console 设置；相关工具（autoware_tools、仿真器、标定工具、Colcon Dashboard）；部署（Open AD Kit）；验收清单与排障入口 | 检查清单 / 分组卡片 |

### 3.3 仿真（8 篇，`/simulation/`）

| # | 页面 | 路径 | 核心内容（精要） | 主要可视化 |
|---|---|---|---|---|
| S1 | 仿真总览与选型 | `/simulation/` | 四类仿真 + 评测对比矩阵（测什么、模拟什么）；选型；三类 launch 文件总览；前置检查清单；相关包 | `SimCompare` 对比矩阵 |
| S2 | 规划仿真：车道行驶主流程 | `/simulation/planning/lane-driving` | 准备（样例地图、`ml_models`）；启动命令；四步：启动 → 初始位姿（`P`）→ 目标位姿（`G`）→ 起步（`Auto` 或服务调用）；`$HOME` 坑；15 km/h 限速与提高方法 | `SimWorkflow` 四步流程 |
| S3 | 规划仿真：基础场景 | `/simulation/planning/basic-scenarios` | 泊车；靠边驶出/靠边停车；变道；每个场景的操作差异与关键设置 | `ScenarioCards` |
| S4 | 规划仿真：进阶场景 | `/simulation/planning/advanced-scenarios` | 放置假车/假人（速度只影响新对象、Delete All、Interactive 模式与快捷键）；避障；红绿灯识别（设置/更新/重置）；人行横道行为逻辑 | `ScenarioCards` + 快捷键表 |
| S5 | CLI 与 Autoware Launch GUI | `/simulation/launch-gui` | 三种 launch 配置与常用参数速查；Launch GUI 安装与启动；GUI 启动车道行驶/logging 仿真；监控、Profile 与参数调整 | `LaunchProfiles` |
| S6 | Rosbag 回放仿真 | `/simulation/rosbag-replay` | 准备样例地图与 rosbag；启动 `logging_simulator.launch.xml`；`ros2 bag play ... -r 0.2`；RViz `Target Frame` / 视角；时间戳警告；样例 bag 无图像数据限制；GUI 步骤 | `SimWorkflow`（回放版） |
| S7 | 数字孪生仿真：AWSIM | `/simulation/awsim` | AWSIM 定位；Quick Start Demo 与 URP 轻量版（推荐）/ HDRP；Shinjuku-Map；先 AWSIM 后 `e2e_simulator.launch.xml` + `awsim_sensor_kit`；Docker Compose 提示；其他仿真器与兼容性测试入口 | 数字孪生链路图 |
| S8 | 场景仿真与评测（延伸） | `/simulation/scenario-eval` | `scenario_simulator_v2` 概览与构建（22.0.0）；scenario test / random test；`driving_log_replayer_v2` 原理与要求；Evaluation 入口；边界说明 | 流程对比卡片 |

### 3.4 教程（8 篇，`/tutorials/`）

| # | 页面 | 路径 | 核心内容（精要） | 主要可视化 |
|---|---|---|---|---|
| T1 | 教程总览与阅读地图 | `/tutorials/` | 官方教程三部分；前置假设（已安装并跑过仿真）；实车集成 8 步全流程与选择路径（先看哪几篇）；学习顺序与边界 | `TutorialPipeline` 8 步管线 |
| T2 | 实车集成：总体流程与仓库 | `/tutorials/integration/overview` | 硬件与前置要求；创建自己的 Autoware 元仓库（vehicle / sensor 仓库）；8 步总览；适配 `YOUR_VEHICLE_launch` 与 `YOUR_SENSOR_KIT_launch`；集成验收清单 | `TutorialPipeline`（高亮第 1 步） |
| T3 | 实车集成：车辆/传感器模型与标定 | `/tutorials/integration/vehicle-sensor` | 创建 vehicle model（尺寸与参数）；sensor model 与 individual params；标定工具与标定类型（内参、外参、LiDAR-Camera、LiDAR-IMU、LiDAR-LiDAR、地面 LiDAR）；相机集成要点 | 标定类型矩阵 |
| T4 | 实车集成：车辆接口 | `/tutorials/integration/vehicle-interface` | 创建 `vehicle_interface` 包；接口要求与架构；Ackermann 运动学模型；差速驱动定制；线控对接与验证 | 车辆接口链路图 |
| T5 | 实车集成：建图与地图 | `/tutorials/integration/maps` | Autoware 加载的地图文件（矢量 + 点云 + 投影）；点云地图制作；Lanelet2 矢量地图制作（元素类型、快速方法、工具、跨骑/停止线/红绿灯/检测区域/减速带）；开源 SLAM 方案对比表（FAST-LIO / LIO-SAM / SC 系列等）；点云预处理；UTM→MGRS；地图服务商入口 | `MapCreationFlow` 建图流程 |
| T6 | 实车集成：启动、调参与评测 | `/tutorials/integration/launch-tuning` | `launch-autoware` 各模块（sensing / map / localization / perception / planning / control / vehicle / system）；参数调优（定位 / 感知 / 规划）；评测（控制器性能、实时性能）；AWSIM 集成；减少启动延迟 | `TutorialPipeline`（高亮第 5–7 步） |
| T7 | 模型训练与部署 | `/tutorials/ml-models` | 训练红绿灯分类器；训练 CenterPoint 3D 检测；训练 YOLOX 红绿灯细检测；数据集格式（VOC 示例）；ONNX 转换与部署到 `ml_models` | 训练→转换→部署流程 |
| T8 | 开发与调试技巧 | `/tutorials/dev-debug` | 添加自定义 ROS 消息；colcon 进阶与 ccache；clang-tidy；固定依赖版本；分析组件依赖；调试 Autoware（日志 / CLI / RViz / rqt / ros2_graph / ros2doctor / gdb）；无 CUDA 运行；分片点云地图；评测与研究（新节点评测、时间性能指标、场景评测、车道线检测方法） | 工具速查表 |

### 3.5 参考设计（3 篇，`/reference-design/`）

| # | 页面 | 路径 | 核心内容（精要） | 主要可视化 |
|---|---|---|---|---|
| R1 | 参考设计总览与选型 | `/reference-design/` | Reference Design 定义（Deployment Profile + Reference Software Stack）；Autoware Index 标记；TRL 6 指南 vs TRL 7+ 生产；决策树四问（成熟度 / 环境 / 位置 / 尺寸）；生产平台示例（KingWayTek Micro LSV、Bus、RoboTaxi）；真实案例（TalTech iseAuto、NC A&T Aggie Auto）；速查表 | `ReferenceDecision` 决策树组件 |
| R2 | 参考设计指南与示例平台 | `/reference-design/guidelines` | PoV（Vision Pilot L2+/2++ → Vision Drive L4）；LSA（室内外低速）；Off-road（无图、AI、E2E）；Racing robots（RoboRacer、GoKart）；其他示例（ITRI Bus、AutoSDV、Delivery vehicle）；每个指南的适用场景/环境/定位/关键特征对比 | `GuidelineCards` |
| R3 | 指标与参考硬件 | `/reference-design/metrics-hardware` | Meta-info 指标（openness、vehicle length、hardware/software requirements、automation level、sensors、maturity、availability）与 Tech-info 指标（payload、cost、communication、speed、disengagement distance、power consumption）的 0–5 定义；参考硬件分类（传感器、LiDAR、雷达、相机、GNSS/IMU、计算单元、线控、远程驾驶、车辆平台）与查阅方式 | `MetricMatrix` |

### 3.6 数据集（3 篇，`/datasets/`）

| # | 页面 | 路径 | 核心内容（精要） | 主要可视化 |
|---|---|---|---|---|
| D1 | 数据集总览与使用方式 | `/datasets/` | 数据集一览（Istanbul、Bus-ODD：ISUZU、AutoCore.ai）；数据内容与格式（ROS 2 bag / PCD / PCAP / topic）；下载方式（Google Drive / AWS S3）；在 Autoware 中回放的一般流程；使用注意与来源说明；匿名化入口 | `DatasetCatalog` 目录卡片 |
| D2 | 数据集详解与下载 | `/datasets/catalog` | Istanbul：传感器配置、topic 表与消息解释、定位评测报告；Bus-ODD：传感器套件、`applanix_msgs` 构建、`applanix_msgs` 消息、AWS CLI 下载整包/单 bag（~10.9 GB）；AutoCore.ai：Ouster OS1-64 bag + pcap（~553 MB） | `DatasetCatalog` + topic 表 |
| D3 | 数据匿名化与共享 | `/datasets/anonymization` | `autoware_rosbag2_anonymizer` 概览与四模型组合；安装与模型下载；`validation.json` prompts 与配置文件；两种用法（unified model / YOLO 模型流程）；验证、排障与引用 | 流程卡片 |

### 3.7 知识索引（5 篇，`/knowledge/`）

| # | 页面 | 路径 | 内容 |
|---|---|---|---|
| K1 | 知识图谱与六方向精要 | `/knowledge/` | **交互式知识图谱**：覆盖 6 个方向全部核心页面节点，按方向着色、带依赖边；支持方向/分类筛选、搜索高亮、悬停邻接高亮、拖拽、缩放、重置、点击跳转；图谱下方为**六方向精要总结**（每方向 3–5 条核心要点 + 必读页面） |
| K2 | 学习路线 | `/knowledge/roadmap` | 4 条路线，每条含阶段目标、必读页面、过关检查点：① 快速跑通（安装 → Planning 主流程 → 场景 → Rosbag → AWSIM）；② 架构理解（总览 → 概念仓库 → 架构 2.0 → 组件栈 → 接口 → 启动运行）；③ 实车集成（教程总览 → 建仓库 → 车辆/传感器 → 车辆接口 → 建图 → 启动调参 → 参考设计选型）；④ 数据与模型（数据集 → 回放 → 匿名化 → 模型训练 → 评测） |
| K3 | 官方文档全景索引 | `/knowledge/official-index` | 6 个官方方向 + Home / Contributing / Community 的栏目映射：官方 URL、必掌握要点、对应本站页面、优先级（必读/选读/查阅） |
| K4 | 术语速查表 | `/knowledge/glossary` | 80+ 中英术语：Core/Universe/Index、microautonomy、generator/selector、AD API、Lanelet2、PCD、EKF、NDT、MRM、TRL、ODD、PoV/LSA、E2E、rosbag、MCAP、AWSIM 等；支持分组筛选与跳转 |
| K5 | 命令与场景速查卡 | `/knowledge/cheatsheet` | 按方向分组的可复制命令与要点：安装（Docker/源码/Core/数据）、仿真（三类 launch、快捷键、服务调用、rosbag）、教程（vcs/rosdep/colcon、标定、建图、调试）、数据集（S3/Drive、applanix_msgs、匿名化）、验收与排障 |

### 3.8 首页

- Hero：标题「散落的 Autoware 知识点，整理成一条可学习的地图」+ 两个主按钮（先跑通仿真 / 查看知识图谱）+ 一句定位说明（学习整理站点，不取代官方文档，每页附原始文档引用）。
- 关键数据：6 大方向 / 41 页 / 5 个交互图谱组件入口 / 4 条学习路线。
- 六大方向入口卡片（架构设计 / 安装 / 仿真 / 教程 / 参考设计 / 数据集）+ 知识图谱卡片。
- **学习总结（精要）**：6 条一行式要点，概括每个方向的核心结论。
- 架构速览：嵌入 `ArchLayers` 交互图。
- 清晰路线：4 步「今天就能开始的路径」（Docker 安装 → 规划仿真 → 理解七栈 → 选一条深入路线）。
- 版本事实卡（2.0.0 / Humble & Jazzy / 2026-12-18 文档快照）。

---

## 4. 技术方案

### 4.1 技术栈

- **VitePress 1.6.x + Vue 3**：零后端静态站点；Markdown 驱动；内置本地搜索、暗色模式、代码高亮、侧边栏、右侧大纲。
- 自定义主题与组件位于 `docs/.vitepress/theme/`，沿用 ros2_jazzy 工程结构。
- **手写 SVG/CSS 图示**，不引入 Mermaid 或重型图表库；支持 `BASE_PATH` 子路径构建与 `cleanUrls`。
- 输出 `docs/.vitepress/dist`，可静态托管（GitHub Pages / Nginx / 对象存储 / Docker）。

### 4.2 内容模板（强制）

每篇内容页统一结构：

1. **一句话定位**（引用块）
2. **本节精要**（3–5 条短句要点，列表）
3. 正文：机制 / 流程 / 对比表 / 步骤 / 命令（小标题清晰，表格优先）
4. **常见坑 / 注意事项**
5. **下一步与相关页面**（2–4 个站内链接）
6. **原始文档引用**（列出本页涉及的官方页面链接，可多条，指向 `docs.autoware.org/main/...` 或对应 GitHub 固定 tag / 仓库路径；并注明“以官方文档为准”）

每个板块首页额外提供：学习目标、必读顺序（编号步骤）、一页速览表、常见误区。

### 4.3 自定义组件清单

沿用 ros2_jazzy 的组件骨架并改造，新增六方向专属图示：

| 组件 | 用途 | 使用位置 |
|---|---|---|
| `HomeLanding.vue` | 首页落地页（六方向入口、精要总结、推荐路径、事实卡） | 首页 |
| `ArchLayers.vue` | 交互式七栈架构 + Architecture 2.0 标注 | 首页、A1、A4、A5 |
| `RepoLayers.vue` | Core / Universe / Index 嵌套层与关键仓库依赖 | A1、A2 |
| `GeneratorSelector.vue` | Generator → CandidateTrajectories → Selector → Trajectory 数据流，可切换 `rule_based` / `diffusion_planner` | A3、A5 |
| `ComponentFlow.vue` | 七栈可点击链路（Sensing → Map / Localization / Perception → Planning → Control → Vehicle） | A4、A5、S1 |
| `InterfaceMatrix.vue` | 三类接口 × 四种通信方式矩阵与命名约定 | A6 |
| `LaunchArchitecture.vue` | `autoware_launch` / sensor kit / vehicle launch / 组件 launch 装配关系 | A7、S5 |
| `InstallDecision.vue` | Docker / 源码 / Core 路线选择器 | I1、I4 |
| `InstallFlow.vue` | 分步安装命令流（Docker / 源码 / Core 复用） | I2、I3、I4 |
| `DataLayoutTree.vue` | `~/autoware_data` 目录树高亮 | I1、I5、S2、K5 |
| `SimCompare.vue` | 仿真类型对比矩阵（测什么/模拟什么/前置/入口） | S1、S8 |
| `SimWorkflow.vue` | 规划仿真/回放分步流程（启动 → 初始位姿 → 目标位姿 → 起步） | S2、S6 |
| `ScenarioCards.vue` | 基础/进阶场景卡片（要点、快捷键） | S3、S4 |
| `TutorialPipeline.vue` | 实车集成 8 步管线，可高亮当前步骤并跳转对应页面 | T1、T2、T6 |
| `MapCreationFlow.vue` | 点云地图 + 矢量地图 + 投影信息制作流程与方案选择 | T5 |
| `ReferenceDecision.vue` | 参考设计四问决策树（成熟度 → 环境 → 位置 → 尺寸 → 指南） | R1 |
| `GuidelineCards.vue` | PoV / LSA / Off-road / 赛车 / 示例平台对比卡片 | R2 |
| `MetricMatrix.vue` | Meta-info / Tech-info 指标 0–5 定义与参考硬件分类 | R3 |
| `DatasetCatalog.vue` | 数据集卡片/表格（传感器、大小、格式、下载、回放） | D1、D2 |
| `KnowledgeGraph.vue` | 交互式知识图谱（筛选、搜索、拖拽、缩放、点击跳转） | K1 |
| `GlossaryTable.vue` | 术语表筛选与分组 | K4 |
| `OfficialIndex.vue` | 官方文档全景映射表（筛选、优先级） | K3 |
| `PageIndex.vue` | 按方向/关键词筛选的全站页面索引 | K1 |

共享数据层（单一数据源）：

- `data/topology.ts`：全部页面节点、六方向分类、摘要、路径、依赖边、官方链接、精要要点。
- `data/official-index.ts`：官方栏目 → 本站页面映射。
- `data/glossary.ts`：术语表。
- `data/scenarios.ts`：仿真场景元数据。
- `data/datasets.ts`：数据集元数据。
- `data/summary.ts`：六方向精要总结与学习路线阶段定义。

### 4.4 视觉与交互

- 色彩：Autoware 靛蓝 `#3f2ee3` 主色，青 `#00c8ff`、绿 `#00e678` 辅助色；暗色模式深海军蓝 `#00002a`。
- 版式：沿用 ros2_jazzy 的正文宽度、行高、卡片化提示、warning/tip 容器与底部官方链接区块。
- 双端适配（PC 与手机均需友好）：
  - **桌面端**：左侧板块/页面导航 + 右侧本页大纲；宽表格与并排卡片正常展示；图谱支持鼠标拖拽/滚轮缩放/悬停高亮。
  - **手机端**：折叠菜单与可展开侧边栏；正文单列、表格与代码块可横向滚动或转为卡片；图示自动缩放/堆叠；知识图谱提供触控拖拽/双指缩放与**列表视图**；按钮与链接点击区域足够大；无页面级横向溢出。
  - **断点与验证**：至少覆盖 1440px / 1280px（桌面）与 390px / 360px（手机）视口；两种端均需验证首页、板块首页、普通内容页、图谱页与部署子路径。
- 可访问性：图谱支持键盘跳转与重置按钮；所有图示提供文字替代说明；触控与键盘均可完成核心操作。

### 4.5 目录结构（计划）

```text
autoware_learn/
├── process/                             # 过程与调研文档（不进入构建 / dist）
│   ├── PLAN.md                          # 本方案
│   ├── TASK.md                          # 任务与进度跟踪
│   └── RESEARCH.md                      # 研究结果单一汇总文件（未发布要点）
├── README.md                            # 使用说明、目录、来源与部署
├── package.json                         # dev / build / preview
├── .gitignore
├── docs/                                # 只放已完成并发布的正式页面
│   ├── index.md                         # 首页（已发布）
│   ├── public/                          # favicon.svg / logo.svg；<模块>/ 附件目录 -> dist/<模块>/
│   ├── architecture/                    # 一、架构设计（7/7 已发布）
│   │   ├── index.md                     # 已发布：架构总览
│   │   ├── concepts-repos.md            # 已发布：核心概念与仓库模型
│   │   ├── architecture-v2.md           # 已发布：架构 2.0：生成器—选择器
│   │   ├── components-environment.md    # 已发布：组件栈（上）：传感、地图、定位、感知
│   │   ├── components-planning.md       # 已发布：组件栈（下）：规划、控制、车辆接口
│   │   ├── interfaces.md                # 已发布：接口设计
│   │   └── launch-runtime.md            # 已发布：启动与运行架构
│   ├── installation/                    # 二、安装（6/6 已发布）
│   │   ├── index.md                     # 已发布：安装总览与路线选择
│   │   ├── docker.md                    # 已发布：Docker 安装（Universe）
│   │   ├── source.md                    # 已发布：源码安装（Universe）
│   │   ├── core.md                      # 已发布：Autoware Core 安装
│   │   ├── artifacts.md                 # 已发布：地图、模型与数据准备
│   │   └── settings.md                  # 已发布：开发者附加设置、工具与部署
│   ├── simulation/                      # 三、仿真（8/8 已发布）
│   │   ├── index.md                     # 已发布：仿真总览与选型
│   │   ├── launch-gui.md                # 已发布：CLI 与 Autoware Launch GUI
│   │   ├── rosbag-replay.md             # 已发布：Rosbag 回放仿真
│   │   ├── awsim.md                     # 已发布：数字孪生仿真：AWSIM
│   │   ├── scenario-eval.md             # 已发布：场景仿真与评测（延伸）
│   │   └── planning/
│   │       ├── lane-driving.md          # 已发布：规划仿真：车道行驶主流程
│   │       ├── basic-scenarios.md       # 已发布：规划仿真：基础场景
│   │       └── advanced-scenarios.md    # 已发布：规划仿真：进阶场景
│   ├── tutorials/                       # 四、教程（8/8 已发布）
│   │   ├── index.md                     # 已发布：教程总览与阅读地图
│   │   ├── ml-models.md                 # 已发布：模型训练与部署
│   │   ├── dev-debug.md                 # 已发布：开发与调试技巧
│   │   └── integration/
│   │       ├── overview.md              # 已发布：实车集成：总体流程与仓库
│   │       ├── vehicle-sensor.md        # 已发布：实车集成：车辆/传感器模型与标定
│   │       ├── vehicle-interface.md     # 已发布：实车集成：车辆接口
│   │       ├── maps.md                  # 已发布：实车集成：建图与地图
│   │       └── launch-tuning.md         # 已发布：实车集成：启动、调参与评测
│   ├── reference-design/                # 五、参考设计（3/3 已发布）
│   │   ├── index.md                     # 已发布：参考设计总览与选型
│   │   ├── guidelines.md                # 已发布：参考设计指南与示例平台
│   │   └── metrics-hardware.md          # 已发布：指标与参考硬件
│   ├── datasets/                        # 六、数据集（3/3 已发布）
│   │   ├── index.md                     # 已发布：数据集总览与使用方式
│   │   ├── catalog.md                   # 已发布：数据集详解与下载
│   │   └── anonymization.md             # 已发布：数据匿名化与共享
│   ├── knowledge/                       # 七、知识索引（5/5 已发布）
│   │   ├── index.md                     # 已发布：知识图谱与六方向精要
│   │   ├── roadmap.md                   # 已发布：学习路线
│   │   ├── official-index.md            # 已发布：官方文档全景索引
│   │   ├── glossary.md                  # 已发布：术语速查表
│   │   └── cheatsheet.md                # 已发布：命令与场景速查卡
│   └── .vitepress/
│       ├── config.mts
│       ├── data/{topology,official-index,glossary,scenarios,datasets,summary,published}.ts
│       └── theme/
│           ├── index.ts
│           ├── custom.css
│           └── components/*.vue
└── deploy/                              # M3 产出
    ├── Dockerfile
    ├── nginx.conf
    └── README.md
```

> 目录与发布调整（2026-12-19）：`process/` 内的方案、任务与研究草稿不进入 `docs/` 与 `dist/`；未完成页面不再生成占位 `.md`，研究要点统一记录在 `process/RESEARCH.md` 单文件；`docs/` 只保留已完成并发布的正式页面；附件资料按模块放入 `docs/public/<模块>/`，构建后出现在 `dist/<模块>/`（当前已预留 `architecture` / `installation` / `simulation` / `tutorials` / `reference-design` / `datasets` / `knowledge`）。

---

## 5. 任务拆解

> 说明：`S/M/L` 为相对工作量；并行执行前先冻结「页面模板 + 数据模型 + 命令规范 + 图示组件接口」。
> 执行与进度跟踪见 `process/TASK.md`（M0–M3 分任务、状态标记与上下文恢复规则）；研究结果统一整理在 `process/RESEARCH.md`（单文件，不进入构建）。

| ID | 任务 | 产出 | 依赖 | 规模 | 并行 |
|---|---|---|---|---|---|
| T0 | 方案评审与口径冻结 | 确认技术栈、六方向范围、页面规模、版本锚点、交付节奏 | — | S | — |
| T1 | 工程脚手架 | package.json、VitePress 配置、主题入口、全局 CSS、导航/侧边栏、favicon/logo、`.gitignore` | T0 | M | 组 1 |
| T2 | 数据层与模板 | `topology.ts`、`official-index.ts`、`glossary.ts`、`scenarios.ts`、`datasets.ts`、`summary.ts`、页面模板、官方链接规范 | T0 | M | 组 1 |
| T3 | 架构设计 7 篇 | A1–A7 正文 + 图示 + 交叉链接 | T2 | L | 组 2 |
| T4 | 安装 6 篇 | I1–I6 正文 + 分步命令与坑点标注 | T2 | L | 组 2 |
| T5 | 仿真 8 篇 | S1–S8 正文 + 场景步骤与操作要点 | T2 | L | 组 2 |
| T6 | 教程 8 篇 | T1–T8 正文 + 集成/建图/训练/调试结构化清单 | T2 | L | 组 2 |
| T7 | 参考设计 3 篇 + 数据集 3 篇 | R1–R3、D1–D3 正文 + 决策/对比/下载命令 | T2 | M–L | 组 2 |
| T8 | 交互组件 | 首页与 3.3 节全部组件（Arch 系列、Install 系列、Sim 系列、Tutorial/Map 系列、Reference 系列、Dataset 系列、KnowledgeGraph、GlossaryTable、OfficialIndex、PageIndex） | T1、T2 | L | 组 1 / 组 3 |
| T9 | 知识索引 5 篇 | K1–K5（图谱 + 精要总结、学习路线、官方索引、术语、速查卡） | T2、T3–T8（链接冻结后） | M | 组 3 |
| T10 | 集成与验收 | 构建、死链检查、路由 200、响应式/暗色走查、官方链接核对、命令核对、问题修复 | T3–T9 | M | 组 4（串行收尾） |
| T11 | 部署与交付文档 | GitHub Pages workflow、`deploy/nginx.conf`、`deploy/Dockerfile`、`deploy/README.md`、`BASE_PATH` 验证、README、PLAN 更新 | T10 | S–M | 组 4 |

**执行波次（评审通过后）：**

1. **波次 1（地基）**：T1 + T2，产出可运行骨架、主题、模板、六方向数据层与 41 个占位路由。
2. **波次 2（并行生产）**：T3 / T4 / T5 / T6 / T7 按方向并行撰写；T8 组件与 K5 速查卡同步开发。
3. **波次 3（索引与集成）**：T9 收尾（图谱/路线在链接冻结后完成）→ T10 验收。
4. **波次 4（交付）**：T11 部署配置、子路径验证与交付文档。

**工作量占比预估**：脚手架与数据 10% ｜ 架构设计 16% ｜ 安装 14% ｜ 仿真 17% ｜ 教程 17% ｜ 参考设计 7% ｜ 数据集 6% ｜ 组件与知识索引 10% ｜ 验收与部署 3%。

---

## 6. 里程碑与验收标准

### M1 地基可预览

> 执行状态：`[x]` 已完成（2026-12-18；验收记录见 `TASK.md` 第 8 节）。

- `npm run dev` / `npm run build` 通过；首页、七个板块入口、导航、侧边栏、本地搜索、暗色模式可用。
- 数据层与内容模板冻结；全部 41 个路由建立（允许占位页）；`HomeLanding`、`ArchLayers`、`KnowledgeGraph`、`PageIndex` 基础可交互。
- 验收：无构建错误；各板块路由可访问；每页模板（一句话 + 本节精要）到位；PC 与手机（至少 390px 宽）首屏与导航可用、无页面级横向溢出。

### M2 内容完成

> 执行状态：`[x]` 已完成（2026-12-19；41 个正式页面全部发布，M2 验收 `V1`–`V4` 通过：构建 0 错误、2585 内部链接/874 锚点 0 错误、41 路由 200、命令核对差异 0、492 次双端亮暗视口检查 0 溢出；详见 `TASK.md` 第 8 节）。

- 架构 7 + 安装 6 + 仿真 8 + 教程 8 + 参考设计 3 + 数据集 3 + 知识索引 5 全部完成，无未完成占位。
- 每页具备：一句话定位、本节精要 3–5 条、结构化正文（表格/步骤/命令）、常见坑、相关页面、官方原文链接。
- 安装/仿真/教程/数据集页命令与官方源码逐条核对一致；版本差异（Humble/Jazzy、2.0.0）明确标注。
- 验收：VitePress 死链检查 0 报错；所有图示组件可用；六方向均可在首页与知识图谱中直达；PC 与手机端全站页面均无页面级横向溢出、表格/代码/图示可读可操作。

### M3 部署与最终验收

> 执行状态：`[x]` 已完成（2026-12-19；`M3-01`–`M3-10` 全部完成：GitHub Pages 双 workflow、Nginx 配置、Dockerfile、部署说明、README、`BASE_PATH=/autoware-learn/` 子路径验证、全站最终构建/路由/控制台检查、492 次双端亮暗视口验收、161 条官方 docs 链接源码映射与 28 条实测、关键版本事实核对；详见 `TASK.md` 第 8 节）。

- `npm run build` 通过；全站 41 个路由返回 200、每个内容页有 H1、无控制台错误；内部链接与图谱动态链接 0 死链。
- **双端验收**：桌面端（1280/1440px）与手机端（360/390px）全站 41 个路由均能正常阅读与导航，无页面级横向溢出；亮/暗色抽查通过；表格、代码块、图示、卡片在手机端不截断、可滚动或自动堆叠；知识图谱在手机端支持触控拖拽/缩放与列表视图，桌面端拖拽/缩放/筛选/搜索/跳转复测通过。
- 抽查 20+ 官方链接与 `autoware-documentation` 源码/官网路径一致；关键版本事实与第 0 节一致。
- 部署示例完成：`.github/workflows/deploy.yml`、`deploy/nginx.conf`、`deploy/Dockerfile`、`deploy/README.md`；`BASE_PATH=/autoware-learn/` 子路径构建验证通过。
- `README.md` 完成（启动、构建、目录、部署、来源声明）；`PLAN.md` 更新各阶段执行记录。

---

## 7. 质量与准确性控制

- **单一事实来源**：`autowarefoundation/autoware-documentation` `main` 分支源码（`/tmp/opencode/autoware-documentation`）+ 必要时 `autoware` 仓库与官方页面交叉核对。
- **版本锚点**：以 2026-12-18 文档快照（`autoware-documentation` `main` @ `61389ad4`，Autoware 2.0.0）为准；页面标明版本与核对日期，避免误用旧参数。
- **命令规范**：每条命令注明执行目录与环境（如 `cd ~/autoware`、`source ~/autoware/install/setup.bash`、`source /opt/ros/jazzy/setup.bash`、`ROS_DISTRO`）；保留 `$HOME` 与 `~` 等易错点提示。
- **精要标准**：每页“本节精要”不超过 5 条、每条一句话；板块首页必须有“必读顺序”与“速览表”；表格优先于长段落。
- **过程与产物隔离**：`process/` 内的方案、任务与研究草稿不进入 `docs/` 与 `dist/`；`docs/` 只保留已完成并发布的正式页面，未完成内容不生成占位 `.md`，研究要点统一记录在 `process/RESEARCH.md`；附件放 `docs/public/<模块>/`，构建后位于 `dist/<模块>/`。
- **定位声明**：首页、知识索引与每页页脚均声明“本站为学习整理，非官方文档；以官方文档为准”，不暗示替代官方文档。
- **链接规范**：官方链接统一指向 `https://docs.autoware.org/main/...` 或对应 GitHub 仓库固定 tag / 官方文档站；每页文末保留本页涉及的**原始文档引用链接**（可多条）；站内链接使用 VitePress 路由。
- **原创性与来源**：中文重写与自绘图示；不整段搬运英文，不直接复制官方截图；外部参考设计文档只做精要提炼 + 外链引用。
- **一致性**：页面标题、分类、路径、摘要、精要统一放在 `data/` 中，导航、图谱、索引表共用。
- **可维护性**：新增页面只需加数据节点 + md 页面 + 侧边栏项。

---

## 8. 待评审确认项

| # | 事项 | 建议方案 | 备选 |
|---|---|---|---|
| 1 | 技术栈 | VitePress 1.6 + Vue 3，复用/改造 ros2_jazzy 主题与组件骨架 | 其他静态站框架 |
| 2 | 六方向范围 | 6 个官方方向全部成栏、完整覆盖；Home / Contributing / Community 只做索引与外链 | 仅部分方向展开 |
| 3 | 页面规模 | 41 页（首页 1 + 架构 7 + 安装 6 + 仿真 8 + 教程 8 + 参考设计 3 + 数据集 3 + 知识索引 5） | 精简到约 30 页或扩展到 45+ 页 |
| 4 | 版本口径 | 以文档 main（Autoware 2.0.0）为准，同时标注 Ubuntu 22.04/Humble 与 24.04/Jazzy 差异 | 仅写 Jazzy 或仅写 Humble |
| 5 | 精要呈现 | 每页顶部「本节精要」+ 板块首页必读顺序/速览表 + 知识图谱页六方向精要总结 | 仅正文不设精要块 |
| 6 | 知识图谱与路线 | 覆盖 41 页节点的交互图谱 + 4 条学习路线（快速跑通 / 架构理解 / 实车集成 / 数据与模型） | 单一路线或静态目录 |
| 7 | 外部参考设计文档 | 精要总结 + 官方外链，不复制外部指南全文 | 展开翻译各参考设计指南 |
| 8 | 图示与素材 | 自绘 SVG/CSS 图示，不直接复制官方图片；官方链接作事实来源 | 引用官方截图（注明版权） |
| 9 | 原始文档引用 | 每页末尾保留涉及的原始文档引用链接（可多条）+ “以官方为准”声明；首页与页脚统一声明定位 | 仅页面中部零散放链接 |
| 10 | 部署与 Git | 提供 GitHub Pages workflow + Nginx + Docker + `BASE_PATH` 支持；不初始化/提交 Git 仓库（除非评审要求） | 同时初始化 Git 仓库 |
| 11 | 双端适配 | PC 与手机均需友好：响应式布局、移动端折叠导航、表格/代码/图示可读、知识图谱触控与列表视图、按 1280/1440px 与 360/390px 视口验收 | 仅保证 PC 端 |

> 评审通过后进入 M1；按 M1 → M2 → M3 分批确认，每阶段完成后可本地预览再进入下一阶段。
