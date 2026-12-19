# Autoware 中文学习手册 · 研究整理（单文件）

> 本文件是学习手册的研究/整理草稿，统一汇总散落的研究要点，**不随站点构建进入 `dist/`**。
> - 官方文档基线：`autoware-documentation` `main` @ `61389adf4fdea0545d77d3b02f668a39f91d351c`（2026-12-17 提交，2026-12-18 快照）
> - 主线版本：Autoware 2.0.0（Core 1.10.0 / Universe 0.53.1）
> - 正式页面：`docs/` 仅保留已完成并发布的页面（41/41 全部发布：首页 `/`、架构设计 A1–A7（7/7）、安装 I1–I6（6/6）、仿真 S1–S8（8/8）、教程 T1–T8（8/8）、参考设计 R1–R3（3/3）、数据集 D1–D3（3/3）与知识索引 K1–K5（5/5））：数据集含 `/datasets/`、`/datasets/catalog`、`/datasets/anonymization`；知识索引含 `/knowledge/`、`/knowledge/roadmap`、`/knowledge/official-index`、`/knowledge/glossary`、`/knowledge/cheatsheet`；发布路由集合同步维护在 `docs/.vitepress/data/published.ts`）
> - 附件目录：`docs/public/<模块>/`；构建后对应 `dist/<模块>/`
> - 研究过程文档：`process/PLAN.md`、`process/TASK.md`、本文件；均不进入 `docs/` 与 `dist/`

## 1. 六方向精要

### 架构设计（Architecture）

先看全景：Autoware 如何拆分模块、组织仓库与定义接口。

- microautonomy：用可替换的小组件组合出不同车辆与场景，而不是固定单体
- 仓库模型：Core 是质量基线，Universe 依赖 Core，Index 是社区扩展注册表
- 架构 1.0 用七栈描述组件；架构 2.0 引入 Generator–Selector，但 Selector 在 2.0.0 尚未启用
- 接口分三类：AD API、组件接口、局部接口；通信方式映射到 ROS 2 Service 与 Topic

必读：A1 架构总览、A2 核心概念与仓库模型、A6 接口设计、A3 架构 2.0：生成器—选择器

### 安装（Installation）

先确认平台，再选 Docker、源码或 Core；最后准备数据与模型。

- 支持 Ubuntu 22.04 + ROS 2 Humble 与 Ubuntu 24.04 + ROS 2 Jazzy（amd64/arm64）
- Docker 最快跑通完整 Universe；源码适合定制环境；Core 只含质量基线包
- 数据与模型默认放在 ~/autoware_data，2.0.0 的模型按变体目录组织
- 网络、DDS/CycloneDDS、Zenoh 与相关工具在开发者设置中按需配置

必读：I1 安装总览与路线选择、I2 Docker 安装（Universe）、I5 地图、模型与数据准备、I3 源码安装（Universe）

### 仿真（Simulation）

先跑规划仿真，再按需要进入回放、数字孪生或场景评测。

- 四类仿真：规划仿真、Rosbag 回放、数字孪生、场景仿真/评测
- 规划仿真主流程：启动 → 初始位姿（P）→ 目标位姿（G）→ 起步（Auto 或服务调用）
- Rosbag 回放用 logging_simulator；AWSIM 用 e2e_simulator 与 awsim_sensor_kit
- 常见坑：$HOME 不能写成 ~；默认限速约 15 km/h；回放注意时间戳与图像数据

必读：S1 仿真总览与选型、S2 规划仿真：车道行驶主流程、S6 Rosbag 回放仿真、S7 数字孪生仿真：AWSIM

### 教程（Tutorials）

从仿真到实车：按 8 步主线集成，模型训练与调试按需选读。

- 实车集成 8 步：建仓库 → 车辆/传感模型 → 车辆接口 → 建图 → 启动 → 调参评测 → AWSIM → 传感器
- 车辆/传感模型要完成几何描述与内外参标定，再由 launch 参数挂载
- vehicle_interface 负责接收控制命令驱动底盘，并回报车辆状态
- 建图需同时准备 PCD 点云、Lanelet2 矢量地图与投影信息；训练模型转 ONNX 后部署

必读：T1 教程总览与阅读地图、T2 实车集成：总体流程与仓库、T5 实车集成：建图与地图、T6 实车集成：启动、调参与评测、T7 模型训练与部署

### 参考设计（Reference Design）

用四问决策树找到适合你的设计指南、示例平台与参考硬件。

- Reference Design = Deployment Profile + Reference Software Stack
- 决策树四问：技术成熟度（TRL）→ 环境 → 位置 → 车辆尺寸
- 指南：PoV、LSA、Off-road、Racing robots（RoboRacer / GoKart）及示例平台
- Meta-info / Tech-info 用 0–5 分指标横向比较平台与方案

必读：R1 参考设计总览与选型、R2 参考设计指南与示例平台、R3 指标与参考硬件

### 数据集（Datasets）

下载官方合作数据集，回放验证，并在共享前做好匿名化。

- 官方数据集：Istanbul Open Dataset、Bus-ODD（ISUZU）、AutoCore.ai
- Istanbul 用 Google Drive；Bus-ODD 用 AWS CLI（约 10.9 GB）；AutoCore.ai 约 553 MB
- Bus-ODD 的 Applanix 原始消息需要先构建并 source applanix_msgs
- 共享数据前可用 autoware_rosbag2_anonymizer 匿名化图像中的隐私目标

必读：D1 数据集总览与使用方式、D2 数据集详解与下载、D3 数据匿名化与共享

## 2. 学习路线设计

### 快速跑通（Quick Start）

- 适合人群：第一次上手 Autoware，希望先看到车跑起来
- 路线摘要：用最短路径完成安装、规划仿真、场景操作、Rosbag 回放与 AWSIM 体验。

#### 阶段 1：安装并启动规划仿真

- 目标：用 Docker 准备环境与 ~/autoware_data，跑起 planning simulator。
- 必读页面：[Docker 安装（Universe）](/installation/docker)、[地图、模型与数据准备](/installation/artifacts)、[规划仿真：车道行驶主流程](/simulation/planning/lane-driving)
- 过关检查点：能设置初始位姿与目标位姿并让车辆起步，理解 $HOME 与 ~ 的区别。

#### 阶段 2：体验基础与进阶场景

- 目标：在规划仿真中操作泊车、变道、假车/假人与红绿灯等场景。
- 必读页面：[规划仿真：基础场景](/simulation/planning/basic-scenarios)、[规划仿真：进阶场景](/simulation/planning/advanced-scenarios)
- 过关检查点：能独立完成泊车与变道，并放置障碍物验证避障。

#### 阶段 3：真实数据与端到端

- 目标：用 Rosbag 回放真实数据，再用 AWSIM 跑端到端仿真。
- 必读页面：[Rosbag 回放仿真](/simulation/rosbag-replay)、[数字孪生仿真：AWSIM](/simulation/awsim)
- 过关检查点：能启动 logging simulator 回放 bag，并按顺序启动 AWSIM 与 e2e_simulator。

### 架构理解（Architecture Deep Dive）

- 适合人群：想读懂 Autoware 的设计逻辑，便于二次开发或技术选型
- 路线摘要：从仓库模型到架构 2.0、组件栈、接口与 launch 装配，建立完整心智模型。

#### 阶段 1：全景与仓库模型

- 目标：理解 microautonomy 与 Core/Universe/Index 的依赖关系。
- 必读页面：[架构总览](/architecture/)、[核心概念与仓库模型](/architecture/concepts-repos)
- 过关检查点：能画出 Core/Universe/Index 的嵌套与依赖方向，并说出七栈名称。

#### 阶段 2：架构 2.0 与组件栈

- 目标：分清 1.0 七栈与 2.0 Generator–Selector 的现状，理解上下半栈输入输出。
- 必读页面：[架构 2.0：生成器—选择器](/architecture/architecture-v2)、[组件栈（上）：传感、地图、定位、感知](/architecture/components-environment)、[组件栈（下）：规划、控制、车辆接口](/architecture/components-planning)
- 过关检查点：能解释 Selector 在 2.0.0 的状态，并串起感知 → 规划 → 控制 → 车辆接口链路。

#### 阶段 3：接口与运行装配

- 目标：掌握三类接口、四种通信方式，以及 launch 的装配参数。
- 必读页面：[接口设计](/architecture/interfaces)、[启动与运行架构](/architecture/launch-runtime)
- 过关检查点：能说出三类接口与四种通信方式，并解释 vehicle_model / sensor_model / map_path 的作用。

### 实车集成（Vehicle Integration）

- 适合人群：要把 Autoware 部署到真实车辆或硬件平台的工程师
- 路线摘要：沿官方 8 步集成主线，覆盖仓库、车辆/传感模型、线控接口、建图、启动调参与评测。

#### 阶段 1：建仓库与准备模型

- 目标：创建自己的 Autoware 元仓库，适配 vehicle 与 sensor kit 描述包。
- 必读页面：[教程总览与阅读地图](/tutorials/)、[实车集成：总体流程与仓库](/tutorials/integration/overview)、[实车集成：车辆/传感器模型与标定](/tutorials/integration/vehicle-sensor)
- 过关检查点：能用 planning simulator 加载自己的车辆与传感包，并完成传感器标定。

#### 阶段 2：车辆接口与地图

- 目标：实现 vehicle_interface，准备点云地图、Lanelet2 矢量地图与投影信息。
- 必读页面：[实车集成：车辆接口](/tutorials/integration/vehicle-interface)、[实车集成：建图与地图](/tutorials/integration/maps)
- 过关检查点：线控接口能收发控制与状态；地图可被 Autoware 正常加载与定位。

#### 阶段 3：启动、调参与评测

- 目标：按模块启动，定位并调整参数，完成控制器与实时性能评测。
- 必读页面：[实车集成：启动、调参与评测](/tutorials/integration/launch-tuning)、[数字孪生仿真：AWSIM](/simulation/awsim)
- 过关检查点：能分模块定位问题，并在 AWSIM 中完成车辆集成验证。

#### 阶段 4：参考设计选型

- 目标：用架构与参考设计指南判断适合自己平台的软硬件组合。
- 必读页面：[参考设计总览与选型](/reference-design/)、[参考设计指南与示例平台](/reference-design/guidelines)、[指标与参考硬件](/reference-design/metrics-hardware)
- 过关检查点：能按四问决策树说出适配的指南，并用 0–5 指标比较候选平台。

### 数据与模型（Data & Models）

- 适合人群：做数据闭环、模型训练、匿名化共享与评测的算法/数据工程师
- 路线摘要：从官方数据集下载与回放，到匿名化、模型训练部署与场景评测。

#### 阶段 1：数据获取与回放

- 目标：下载 Istanbul、Bus-ODD 或 AutoCore.ai 数据并在 Autoware 中回放。
- 必读页面：[数据集总览与使用方式](/datasets/)、[数据集详解与下载](/datasets/catalog)、[Rosbag 回放仿真](/simulation/rosbag-replay)
- 过关检查点：能按数据集文档下载、处理依赖（如 applanix_msgs）并完成回放。

#### 阶段 2：匿名化与共享

- 目标：用 autoware_rosbag2_anonymizer 模糊隐私目标后再共享 bag。
- 必读页面：[数据匿名化与共享](/datasets/anonymization)
- 过关检查点：能配置 validation.json prompts 并跑通 unified model 或 YOLO 流程。

#### 阶段 3：模型训练与部署

- 目标：训练红绿灯分类、CenterPoint 3D 或 YOLOX 检测模型并转 ONNX 部署。
- 必读页面：[模型训练与部署](/tutorials/ml-models)、[地图、模型与数据准备](/installation/artifacts)
- 过关检查点：能把 ONNX 模型放到 ~/autoware_data/ml_models 的正确变体目录并验证加载。

#### 阶段 4：评测与调试

- 目标：用场景评测与调试工具验证效果并定位问题。
- 必读页面：[场景仿真与评测（延伸）](/simulation/scenario-eval)、[开发与调试技巧](/tutorials/dev-debug)
- 过关检查点：能选择合适评测工具，并使用日志、RViz、rqt、ros2doctor 等排查问题。

## 3. 页面研究笔记（41 节点）

> 状态说明：`已发布` = 正式页面存在于 `docs/`；`研究中` = 要点暂存于本文件，正式页面完成后再加入 `docs/`。

### 架构设计（Architecture，7 页）

Autoware 如何拆分模块、组织仓库与定义接口：先看清全景。

#### A1 架构总览（Architecture Overview）

- 路径：`/architecture/`
- 状态：已发布
- 一句话定位：Autoware 2.0.0 的分层全景：microautonomy、Core/Universe/Index 仓库模型、七栈与规划生成器/选择器。
- 本节精要 / 研究要点：
  - Autoware 以 microautonomy 为理念：按需组合组件，而非固定单体
  - 仓库分层：Core（质量基线）← Universe（社区扩展）← Index（扩展注册表）
  - 架构 1.0 以七栈描述组件；架构 2.0 引入 Generator–Selector，Selector 在 2.0.0 尚未启用
  - 后续架构、安装、仿真与教程页面都建立在本页的全景之上
- 前置：H1 首页总览（/）
- 官方引用：
  - https://docs.autoware.org/main/design/
  - https://docs.autoware.org/main/design/autoware-concepts/
  - https://docs.autoware.org/main/design/autoware-system-capabilities/
  - https://docs.autoware.org/main/design/autoware-architecture-v1/
  - https://docs.autoware.org/main/design/autoware-architecture-v2/
  - https://docs.autoware.org/main/design/repository-structure/

#### A2 核心概念与仓库模型（Concepts & Repositories）

- 路径：`/architecture/concepts-repos`
- 状态：已发布
- 一句话定位：先理解 Autoware 如何用 microautonomy 拆分能力、用三类接口划清边界，再用 Core / Universe / Index 与 `.repos` 文件族把多个仓库固定到同一个版本。
- 本节精要 / 研究要点：
  - microautonomy 把自动驾驶拆成可替换的小能力，靠清晰接口组合；代价是数据路径开销，强调可预测的实时性
  - 三类接口：AD API 面向外部应用，组件接口连接内部组件，局部接口留在组件内部；AD API 实现本身也是组件
  - Core 由 AWF 维护、是质量基线；Universe 依赖 Core，Core 不反向依赖；Index 是社区扩展包注册表
  - 关键仓库：autoware 元仓库用 `repositories/*.repos` 固定版本；2.0.0 中 core 1.10.0、universe 0.53.1、launch 0.53.0
  - `.repos` 文件族：autoware / nightly / tools / simulator / extra-packages / autoware-index；Index 文件本地生成且被 Git 忽略
  - 发布四步：先发子仓库 → 更新 `autoware.repos` 引用 → 系统测试与 CI → 发布 Autoware；Autoware 版本不等于 core 版本
  - 2.0.0 尚未提供独立 CUDA 层；共享 GPU 基础包仍随 Universe 构建
- 前置：A1 架构总览（/architecture/）
- 官方引用：
  - https://docs.autoware.org/main/design/autoware-concepts/
  - https://docs.autoware.org/main/design/autoware-concepts/core-package-inclusion-criteria/
  - https://docs.autoware.org/main/design/autoware-concepts/difference-from-ai-and-auto/
  - https://docs.autoware.org/main/design/repository-structure/
  - https://docs.autoware.org/main/design/repos-files/
  - https://docs.autoware.org/main/design/versioning-and-release/
  - https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/
  - https://docs.autoware.org/main/installation/autoware/autoware-index/
  - https://github.com/autowarefoundation/autoware/blob/2.0.0/repositories/autoware.repos

#### A3 架构 2.0：生成器—选择器（Architecture 2.0: Generator–Selector）

- 路径：`/architecture/architecture-v2`
- 状态：已发布
- 一句话定位：架构 2.0 让 Generator 产生候选轨迹、Selector 做安全检查与排序；但 Autoware 2.0.0 中实际生效的是 `planning_setting` 二选一的单生成器，Selector 相关包尚未启动。
- 本节精要 / 研究要点：
  - 固定管线适合规则规划器；架构 2.0 把前半段抽象为 Generator–Selector，支持规则栈、E2E 与扩散模型共存
  - Generator 输出 CandidateTrajectories；可复用或绕过 Autoware 组件，可并行；Selector 负责安全门 + 排序 + 适配（0.53.1 的 selector 包未启动）
  - 2.0.0 中 `planning_setting:=rule_based`（默认）或 `diffusion_planner`；同时只运行一个生成器，启动文件为 Selector 保留占位
  - diffusion_planner 数据流：diffusion_planner → CandidateTrajectories → trajectory_modifier（首条 → /planning/trajectory_generator/trajectory）→ planning_validator → /planning/trajectory
  - 模型：artifacts 角色从 Hugging Face 按 tag 下载到 ~/autoware_data/ml_models；Diffusion Planner 2.0.0 用 v5.0，需要 NVIDIA GPU/TensorRT；首次启动构建 engine 较慢
  - tensorrt_vad 在 Universe e2e/，默认不启动；Vision Pilot 在 Index 独立仓库，不在 autoware.repos
  - 路线图：2.0.0 含 Step 1 学习型规划器；Step 2/4 未进入版本；Step 3 的 VAD 未默认启动
- 前置：A1 架构总览（/architecture/）；A2 核心概念与仓库模型（/architecture/concepts-repos）
- 官方引用：
  - https://docs.autoware.org/main/design/autoware-architecture-v2/
  - https://docs.autoware.org/main/design/
  - https://docs.autoware.org/main/design/autoware-architecture-v2/roadmap/detailed-architectural-interface/
  - https://docs.autoware.org/main/design/autoware-architecture-v2/roadmap/autonomous-driving-stack-architecture/
  - https://docs.autoware.org/main/design/autoware-architecture-v2/roadmap/development-roadmap/
  - https://docs.autoware.org/main/design/autoware-architecture-v2/roadmap/data-mlops-and-training/
  - https://docs.autoware.org/main/design/autoware-architecture-v2/roadmap/assessment-safety-and-benchmarks/
  - https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/components/planning/

#### A4 组件栈（上）：传感、地图、定位、感知（Components: Environment）

- 路径：`/architecture/components-environment`
- 状态：已发布
- 一句话定位：七栈前四个组件把真实世界变成可用数据：Sensing 统一传感器输入与预处理，Map 提供矢量/点云/投影，Localization 估计自车位姿与运动，Perception 输出目标、障碍物、占用栅格与信号灯供 Planning 使用。
- 本节精要 / 研究要点：
  - Sensing：抽象厂商数据格式并做基础预处理；输出拼接点云 `/sensing/lidar/concatenated/pointcloud`、IMU、GNSS 位姿、车辆 twist、雷达目标；相机无 Sensing 预处理节点；默认无雷达/超声波
  - Map：只读文件；`map_path` 含 lanelet2_map.osm、pointcloud_map.pcd、metadata、map_projector_info.yaml；vector_map 必需，点云地图可选；`Local` 投影不可用 GNSS 与经纬度
  - Localization：位姿估计器 + twist/accel 估计器 + 初始化 + EKF 融合；默认 pose_source=ndt、twist_source=gyro_odom；输出 kinematic_state、acceleration、map→base_link tf；pose_source 可多选并走 arbiter
  - Perception：目标识别 PredictedObjects、障碍物分割点云、占用栅格盲区、红绿灯状态；另有 TrackedObjects 供 Diffusion Planner；输入来自 sensing/map/localization/planning/external V2X
  - 2.0.0 参考实现：Detector → Multi-object tracker（最多 12 通道）→ Prediction；红绿灯识别含地图 ROI、fine detector、分类器、遮挡预测、多相机融合与 V2X 仲裁；可新增检测器并按通道配置可信字段
  - 默认数据流：点云预处理 → NDT + EKF → kinematic_state；感知消费点云/图像/地图/位姿 → 目标/障碍/占用/信号灯 → Planning
- 前置：A1 架构总览（/architecture/）
- 官方引用：
  - https://docs.autoware.org/main/design/autoware-architecture-v1/components/sensing/
  - https://docs.autoware.org/main/design/autoware-architecture-v1/components/map/
  - https://docs.autoware.org/main/design/autoware-architecture-v1/components/localization/
  - https://docs.autoware.org/main/design/autoware-architecture-v1/components/perception/
  - https://docs.autoware.org/main/design/autoware-architecture-v1/components/perception/reference_implementation/
  - https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/components/sensing/
  - https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/components/map/
  - https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/components/localization/
  - https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/components/perception/

#### A5 组件栈（下）：规划、控制、车辆接口（Components: Planning & Control）

- 路径：`/architecture/components-planning`
- 状态：已发布
- 一句话定位：七栈后三个组件把“去哪、怎么走”变成真实动作：Planning 产出轨迹与灯语，Control 跟踪轨迹并选择安全命令源，Vehicle Interface 把通用控制量转为线控信号并回传车辆状态。
- 本节精要 / 研究要点：
  - Planning：Mission（路线）→ Behavior（路径/可行驶区域）→ Motion（速度/轨迹）→ Validation；输出 /planning/trajectory 与转向灯/危险灯；规划 preset 控制模块开关（planning_module_preset 默认 default）
  - Planning 模块化平台；当前实现有 scenario layer 与 behavior/motion 耦合差异；车道跟随由 behavior_path_planner 本身沿 Lanelet 中心线生成；支持插件模块、新 ROS 节点、新 scenario 扩展
  - 规划安全：Planning Validator（latency/trajectory/intersection/rear checkers）；AEB 在 Control 是最后安全层；MRM 在 System（mrm_handler + emergency/comfortable stop operators）
  - Control：Trajectory follower（横向 MPC 默认/pure_pursuit、纵向 PID）、Shift decider、Vehicle command gate（轨迹/外部操作员/MRM 选择 + 异常值限制）、Operation mode transition manager、External command selector/converter、Control checkers（control_validator/AEB/lane_departure/collision_detector 等）
  - 控制命令 /control/command/control_cmd 为通用量：横向 steering_tire_angle/rotation_rate，纵向 velocity/acceleration/jerk，不含踏板/制动压力；Type 2 车辆由 raw_vehicle_cmd_converter 转为 actuation_cmd
  - 车辆适配：Type 1 直接接受部分通用量；Type 2 需要 raw_vehicle_cmd_converter（accel/brake map、转向映射/PID、标定）；当前横向仅前轮转向；假定车辆具备 ABS/ESC
  - Vehicle Interface：输入 control_cmd、gear/turn/hazard、control_mode_request、可选 actuation_cmd；输出 velocity/steering/gear/turn/hazard/control_mode 等状态；速度状态经 Sensing 转 twist 给 Localization
  - Operation mode（Autoware 控制下）：Stop / Autonomous / Local / Remote；另有 Direct control；切换受诊断图（地图/定位/规划/感知/控制/车辆/系统）与 MRM DELEGATE 影响；is_in_transition 期间安全由操作员负责
  - MRM：状态 NORMAL / MRM_OPERATING / MRM_SUCCEEDED / MRM_FAILED；行为 NONE/EMERGENCY_STOP/COMFORTABLE_STOP/PULL_OVER；autoware_launch 默认 use_pull_over=false，只用舒适停车与紧急停车；请求策略 CANCEL/DELEGATE
  - Vehicle Interface 频率假设：状态设计 10 Hz（实际如 simple planning simulator 40 Hz）；控制命令约 33 Hz；没有手刹/大灯/喇叭/雨刮标准消息
- 前置：A1 架构总览（/architecture/）；A4 组件栈（上）：传感、地图、定位、感知（/architecture/components-environment）
- 官方引用：
  - https://docs.autoware.org/main/design/autoware-architecture-v1/components/planning/
  - https://docs.autoware.org/main/design/autoware-architecture-v1/components/control/
  - https://docs.autoware.org/main/design/autoware-architecture-v1/components/vehicle/
  - https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/components/planning/
  - https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/components/control/
  - https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/components/vehicle-interface/
  - https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/ad-api/features/fail-safe/
  - https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/ad-api/features/operation_mode/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/system/

#### A6 接口设计（Interface Design）

- 路径：`/architecture/interfaces`
- 状态：已发布
- 一句话定位：接口决定 Autoware 的边界：对外用 AD API，组件之间用组件接口，组件内部用局部接口；每种接口再按行为选择四种通信方式。
- 本节精要 / 研究要点：
  - 三类接口：AD API 面向外部应用（长期稳定）；组件接口连接内部组件（中期稳定）；局部接口留在组件内部（随实现调整）；AD API 实现本身也是组件；组件接口是规范不含实现
  - 四种通信方式：Function Call（Service / HTTP）、Notification（reliable + transient_local Topic / MQTT QoS=2, retain）、Reliable Stream（reliable + volatile / MQTT QoS=2）、Realtime Stream（best_effort + volatile / MQTT QoS=0）
  - 命名：当前组件接口 `/<component>/<interface>`、AD API 以 `/api` 开头；设计文档约定 `/<component>/api/<interface>`（AD API 省略组件名）；目前只有 AD API 遵循，尚无组件接口使用 `/<component>/api/`；`api` 命名空间仅限 AD API/组件接口
  - 数据约定：不在 AD API 之间共享类型除非显然相同；不在 AD API 中使用实现相关类型/组件接口类型；ROS 2 常量代替枚举；不使用默认值表示未赋值；明确时间戳与 Header；Function Call 使用统一 ResponseStatus（字段 status）
  - 行为限制：Service 写明响应时间/前后置条件/执行顺序/并发；Topic 写明延迟范围/频率范围/默认频率；Topic 可 rosbag 记录，Service 用 logger/包装记录
  - 规范与版本：`autoware_adapi_specs` 与 `autoware_component_interface_specs`（manifest JSON）；Autoware 2.0.0 的 AD API 接口版本 1.9.1；组件接口当前均 0.1.0（0.x 仍可变）；AD API 未知版本在主版本相同（不含主版本 0）时视为可用；AD API 不覆盖安全
  - 跨边界示例：FMS/HMI → `/api/routing/set_route`（AD API Function Call）→ `autoware_default_adapi` → `/planning/set_lanelet_route`（组件接口 Service）→ `/planning/trajectory`（可靠流）→ Control
  - 当前组件接口清单所有 Topic 使用 reliable；Realtime Stream 的 best_effort 仅为通信方式选项，具体以规范为准
- 前置：A1 架构总览（/architecture/）；A2 核心概念与仓库模型（/architecture/concepts-repos）
- 官方引用：
  - https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/
  - https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/components/
  - https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/ad-api/
  - https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/ad-api/list/
  - https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/components/vehicle-interface/
  - https://github.com/autowarefoundation/autoware_core/tree/1.10.0/common/autoware_component_interface_specs
  - https://github.com/autowarefoundation/autoware_core/tree/1.10.0/api/autoware_adapi_specs

#### A7 启动与运行架构（Launch & Runtime）

- 路径：`/architecture/launch-runtime`
- 状态：已发布
- 一句话定位：autoware_launch 用 planning_simulator、logging_simulator、e2e_simulator 三种启动配置进入 autoware.launch.xml，再按 vehicle_model、sensor_model、map_path 与组件开关装配运行系统。
- 本节精要 / 研究要点：
  - 三配置：planning_simulator（RViz 规划仿真，sample-map-planning）、logging_simulator（Rosbag 回放，sample-map-rosbag）、e2e_simulator（AWSIM/CARLA 等数字孪生）；最终都进入 autoware.launch.xml
  - autoware.launch.xml：launch_vehicle/system/map/sensing/sensing_driver/localization/perception/planning/control/api 默认全 true；本身只直接启动 RViz 与共享点云容器；Vehicle 直接包含 vehicle.launch.xml，其余经 component_<name>.launch.xml，System/API 用 tier4_*_launch
  - Vehicle：vehicle_model 选 `<vehicle_model>_launch`；vehicle.launch.xml 启动 robot_state_publisher，launch_vehicle_interface=true 时包含 vehicle_interface.launch.xml；传入传感器标定 config 与 raw_vehicle_cmd_converter 参数
  - Sensor kit：sensor_model 选 `<sensor_model>_launch`，component_sensing 在 /sensing 命名空间包含 sensing.launch.xml；launch_sensing_driver 作为 launch_driver 控制驱动（关驱动仍跑预处理）；复用 autoware_sensor_driver_launch 与 autoware_sensing_launch；0.53.0 套件无雷达
  - Map：map_path + pointcloud_map_file（默认 pointcloud_map.pcd）/ lanelet2_map_file（默认 lanelet2_map.osm）+ metadata + map_projector_info.yaml；5 个开关 use_pointcloud_map/use_lanelet2_map/use_map_tf_generator/use_map_hash_generator/use_map_projection 默认 true；地图节点为独立进程
  - Localization：pose_source 默认 ndt（可选 yabloc/eagleye/artag/lidar-marker，多选下划线连接并用 arbiter）；twist_source 默认 gyro_odom（或 eagleye）；input_pointcloud 默认 /sensing/lidar/concatenated/pointcloud；gnss_enabled 默认 true；非 NDT 定位需同步调整默认诊断图
  - Perception：无 perception_mode 参数；默认 LiDAR-only（object_recognition_lidar.launch.xml）；component_traffic_light 独立；traffic_light_recognition/use_high_accuracy_detection 默认 true；data_path 默认 $(env HOME)/autoware_data/ml_models
  - Planning/Control/System：planning_setting rule_based/diffusion_planner；planning_module_preset/control_module_preset 默认 default；lateral_controller_mode mpc/pure_pursuit；control 两容器 control_container/control_check_container；system_run_mode online/logging_simulation/planning_simulation；system 参数路径在 tier4_system_component.launch.xml 固定不可命令行覆盖
  - 运行：source 工作空间 → launch → GNSS 或 2D Pose Estimate 初始化位姿 → 2D Goal Pose 设目标 → AutowareStatePanel AUTO 或 AD API /api/operation_mode/change_to_autonomous
  - 节点图：官方 node diagram 只是默认规则栈概览；实际运行用 rqt_graph；或用 autoware_system_designer 构建 autoware_sample_designs 后打开 install/systems.html
- 前置：A1 架构总览（/architecture/）；A6 接口设计（/architecture/interfaces）
- 官方引用：
  - https://docs.autoware.org/main/design/autoware-architecture-v1/node-diagram/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/vehicle/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/sensing/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/map/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/localization/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/perception/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/planning/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/control/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/system/

### 安装（Installation，6 页）

Docker、源码、Core 三条路线，以及数据与模型的准备。

#### I1 安装总览与路线选择（Installation Overview）

- 路径：`/installation/`
- 状态：已发布
- 一句话定位：先确认 Ubuntu + ROS 2 平台与硬件，再在 Universe/Core/Index 和 Docker/源码/Debian 之间做选择，最后准备地图与模型所在的 ~/autoware_data。
- 本节精要 / 研究要点：
  - 平台：Ubuntu 22.04 + Humble、Ubuntu 24.04 + Jazzy；架构 amd64/arm64；推荐 8 核 CPU、16GB RAM、NVIDIA GPU 4GB 可选；LiDAR/相机目标检测与红绿灯检测分类必须 NVIDIA GPU
  - Universe 完整栈 + 第三方 + ML 感知/规划；Core 仅必要基础包（车道行驶、障碍物检测），无 NVIDIA 依赖且暂无神经网络目标检测；Index 是社区包注册表，非第三大版本
  - Docker：GHCR 多架构 runtime/devel/CUDA/Core 镜像，tag 格式 `<stage>-<ros_distro>[-<date>|-<version>]`；`universe-jazzy`（无 GPU）、`universe-cuda-jazzy`、`universe-jazzy-2.0.0`、`universe-devel-jazzy`、`core-jazzy`、`core-devel-jazzy` 等；Open AD Kit 提供部署扩展；CUDA 镜像需接受 NVIDIA 许可
  - 源码：细粒度控制/定制，推荐有经验用户；Ansible `install_dev_env` + vcs/rosdep/colcon；Core 可 `--tags core` 与 `--base-paths src/core`
  - Debian：仅 Core；`ros-jazzy-autoware-core` 或 `ros-humble-autoware-core`；ROS build farm 版本可能旧于发布标签固定版本（2.0.0 pins core 1.10.0）；需精确版本用源码或 Core Docker
  - 数据：`~/autoware_data/maps/` 与 `~/autoware_data/ml_models/`；`data_path` 默认 `$(env HOME)/autoware_data/ml_models`（不是整个 autoware_data），`map_path` 单独指向地图目录；`artifacts` 下载模型（如 diffusion_planner/v5.0、vad/v0.1），`demo_artifacts` 下载样例地图与 rosbag；Docker dev/basic 挂载 `~/autoware_data` 到 `/home/aw/autoware_data`
  - 相关工具按评估需要安装（如端到端仿真器）；开发者附加设置包含 console 与网络/DDS/CycloneDDS/Zenoh/lo 组播/多机
  - 决策：先跑丰富功能 → Docker Universe；改代码/调试 → 源码 Universe 或 Docker devel/devcontainer；仅 Core/无 GPU → Core Docker/源码/Debian；社区包 → 源码 + Index
- 前置：H1 首页总览（/）
- 官方引用：
  - https://docs.autoware.org/main/installation/
  - https://docs.autoware.org/main/installation/autoware/docker-installation/
  - https://docs.autoware.org/main/installation/autoware/source-installation/
  - https://docs.autoware.org/main/installation/autoware/core-docker-installation/
  - https://docs.autoware.org/main/installation/autoware/core-source-installation/
  - https://docs.autoware.org/main/installation/autoware/core-debian-installation/
  - https://docs.autoware.org/main/installation/autoware/autoware-index/
  - https://docs.autoware.org/main/installation/related-tools/
  - https://docs.autoware.org/main/installation/additional-settings-for-developers/

#### I2 Docker 安装（Universe）（Docker Installation）

- 路径：`/installation/docker`
- 状态：已发布
- 一句话定位：用 GHCR 上预构建的多架构 Universe 镜像快速运行或开发完整栈：Docker/CUDA 前置、Ansible install_docker、runtime/demo/dev Compose、devcontainer 与 buildx bake。
- 本节精要 / 研究要点：
  - GHCR 共 15 个镜像组成构建图；主要镜像 `ghcr.io/autowarefoundation/autoware:universe-cuda-jazzy`（CUDA/cuDNN/TensorRT）与 `universe-jazzy`（无 GPU）；Ubuntu 22.04 用 humble 替换 jazzy
  - tag 模式 `<stage>-<ros_distro>[-<date>|-<version>]`；无后缀跟踪最新，固定用版本（如 `universe-jazzy-2.0.0`）；CUDA 需接受 NVIDIA Deep Learning Container License；Jazzy CUDA13 驱动 580+/Humble CUDA12.8 驱动 570+
  - 前置与安装：clone autoware 仓库 + checkout 2.0.0；`install-ansible.sh` + ansible-galaxy collection + `install_docker --ask-become-pass`；无 NVIDIA 加 `--skip-tags nvidia`；artifacts 用 `install_dev_env --tags artifacts`
  - runtime：入口打开 Bash 并 source `/opt/ros/<distro>/setup.bash` 与 `/opt/autoware/setup.bash`，可直接 ros2 launch；规范 docker run 在 docker/README.md（挂载地图/模型卷、X11、GPU 等）；默认 CycloneDDS，跨主机需覆盖配置
  - demo Compose（docker/examples/demos）：planning-simulator（默认软件渲染/dri/nvidia overlays）、awsim（host network + e2e_simulator，需 NVIDIA）、scenario-simulator（scenario_simulator_v2 + CycloneDDS 配置）、carla（CARLA 0.9.16 + carla_interface + Autoware，需 NVIDIA）
  - basic Compose：dev-nvidia（NVIDIA 专有驱动）、dev-dri（Nouveau/Intel/AMD）、dev-cpu（无 GPU/无头）；镜像基于 universe-devel-*；挂载 ~/autoware_data 与源码；命令 xhost +local:docker、HOST_UID/GID、docker compose run；dev-dri 在 NVIDIA 专有驱动可能静默软件渲染，glxinfo -B 验证
  - 容器内工作空间：vcs import autoware.repos / nightly / extra-packages / Index；apt upgrade、rosdep update/install、colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release
  - 更新：1.9.0 及更早升级 2.0.0 需重新下载模型（模型按变体目录如 lidar_centerpoint/tiny/，2.0.0 launch 只读新布局）；autoware_livox_tag_filter 移至 Index；git pull + vcs import + vcs pull + apt/rosdep；依赖移动/删除时可 rm -rf src/* 重新 import（会删本地改动）
  - devcontainer：VS Code Dev Containers 或 CLI；三配置 core-devel（core-devel-jazzy）、universe-devel（universe-devel-jazzy）、universe-devel-cuda（universe-devel-cuda-jazzy）；挂载仓库至 /home/aw/autoware、~/autoware_data 至 /home/aw/autoware_data；initializeCommand 自动建 ~/autoware_data；CLI `devcontainer up/exec`；改配置加 --remove-existing-container
  - buildx bake：docker/docker-bake.hcl；除 base 外需先 vcs import src；默认组 15 镜像；指定 stage、ROS_DISTRO=humble、USE_LOCKFILE=true；Open AD Kit 用于部署与集成
- 前置：I1 安装总览与路线选择（/installation/）
- 官方引用：
  - https://docs.autoware.org/main/installation/autoware/docker-installation/
  - https://docs.autoware.org/main/installation/
  - https://docs.autoware.org/main/tutorials/others/running-autoware-without-cuda/
  - https://github.com/autowarefoundation/autoware/blob/main/docker/README.md
  - https://github.com/autowarefoundation/autoware/tree/main/docker/examples/demos
  - https://github.com/autowarefoundation/autoware/tree/main/docker/examples/basic
  - https://autowarefoundation.github.io/openadkit/
- 官方引用：
  - https://docs.autoware.org/main/installation/autoware/docker-installation/

#### I3 源码安装（Universe）（Source Installation）

- 路径：`/installation/source`
- 状态：已发布
- 一句话定位：需要细粒度控制环境或定制代码时，用 Ansible `install_dev_env` 准备开发环境，再以 `vcs` + `rosdep` + `colcon` 从源码构建完整 Universe。
- 本节精要 / 研究要点：
  - 前置与版本：Ubuntu 22.04 + Humble 或 Ubuntu 24.04 + Jazzy；Git；推荐 8 核/16GB，GPU 可选但神经网络检测/红绿灯需要 NVIDIA；稳定复现 `git checkout 2.0.0`（main 为开发分支）
  - `install_dev_env` 版本矩阵：22.04 → Humble / CUDA 12.8 / TensorRT 10.8（amd64）或 10.3（arm64 Jetson Orin）；24.04 → Jazzy / CUDA 13.0 / TensorRT 10.13；其他 Ubuntu 版本停止；无 GPU 加 `--skip-tags nvidia`；安装前需同意 CUDA/cuDNN/TensorRT 许可
  - 自动安装项：Ansible、构建/开发工具、geographiclib、RMW、ROS 2、ROS 2 开发工具、CUDA/cuDNN/TensorRT、spconv、acados、Agnocast、Autoware RViz 主题、artifacts；失败可按各角色 README 手工安装
  - 可选 repos：`autoware.repos` 必选；`autoware-nightly.repos` 不稳定最新开发；`extra-packages.repos` 特定硬件驱动（依赖可能需手工装）；`tools.repos`（autoware_tools 0.8.0）与 `simulator.repos`（scenario_simulator_v2 22.0.0）按需；`autoware-index.repos` 由 aw-index-cli/browse site 生成，不手改
  - 依赖与构建：`source /opt/ros/<distro>/setup.bash`（22.04 用 humble）→ `sudo apt update && sudo apt upgrade` → `rosdep update` → `rosdep install -y --from-paths src --ignore-src --rosdistro $ROS_DISTRO`；ccache 安装 + 60G 配置 + `.bashrc` 的 CC/CXX/CCACHE_DIR；`colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release`；始终在根目录构建，可用 `--packages-up-to`/`--packages-select`，默认/Debug 很慢
  - 运行前：源码安装必须配置网络（DDS 内核缓冲、CycloneDDS、lo 多播），console 可选；source 工作空间运行 planning simulator；launch 中必须用 `$HOME` 不能用 `~`
  - 更新：`git pull` + `vcs import` + `vcs pull` + apt/rosdep + colcon；`vcs import` 类似 checkout 不拉远端，`vcs pull` 类似 pull 不切分支；仓库移动/删除时可 `rm -rf src/*` 重导（会删本地改动）；1.9→2.0 需重跑 `--tags artifacts` 并迁移 `autoware_livox_tag_filter` 到 Index
- 前置：I1 安装总览与路线选择（/installation/）
- 官方引用：
  - https://docs.autoware.org/main/installation/autoware/source-installation/
  - https://docs.autoware.org/main/installation/autoware/autoware-index/
  - https://docs.autoware.org/main/tutorials/others/advanced-usage-of-colcon/
  - https://docs.autoware.org/main/community/support/troubleshooting/
  - https://github.com/autowarefoundation/autoware/tree/2.0.0/ansible/roles/artifacts

#### I4 Autoware Core 安装（Autoware Core Installation）

- 路径：`/installation/core`
- 状态：已发布
- 一句话定位：只安装 AWF 维护的质量基线包集合——Core Docker、Core 源码或 Core Debian 三种方式，适合不需要完整 ML 栈的部署与 ROS 2 集成。
- 本节精要 / 研究要点：
  - Core 定位：AWF 质量基线（测试/覆盖率/静态分析更严格），基础能力（车道行驶、障碍物检测）；不依赖 NVIDIA、目前无神经网络目标检测；依赖方向 Universe → Core，Core 不依赖 Universe；Core 不等于精简版 Universe
  - Core Docker 4 变体：`core-jazzy`（runtime）、`core-devel-jazzy`（含构建依赖与 /opt/autoware 下 Core 包）、`core-cuda-jazzy`（+ CUDA/TensorRT 与 autoware_cuda、cuda_blackboard、negotiated）、`core-devel-cuda-jazzy`；humble 替换 jazzy；Core CUDA 镜像在 2.0.0 后出现，无 2.0.0 及更早 release tag
  - Core Docker 前置：CPU-only 镜像不需要 NVIDIA Container Toolkit（Docker install 加 `--skip-tags nvidia`）；CUDA 镜像需 NVIDIA Container Toolkit/驱动并接受 NVIDIA 许可
  - 运行：`docker pull` + `docker run --rm -it --net host`（CUDA 加 `--gpus all`）；entrypoint 尝试 lo 多播与 DDS 内核设置，非 privileged 打印 `[entrypoint] WARN`；--net host 时在宿主机做 DDS/lo 配置或按需 privileged；runtime 自动 source ROS 与 `/opt/autoware/setup.bash`，devel 需手动 source `/opt/autoware/setup.bash`；VS Code 可用 core-devel devcontainer
  - Core 源码：Ubuntu/ROS/Git 前置；可 `install_dev_env --tags core`（ROS 2、ROS 2 开发工具、构建工具、RMW、Agnocast、推荐工具、RViz 主题，也装工具并 rosdep init）；手动工具 `git python3-colcon-common-extensions python3-rosdep python3-vcs2l` + `sudo rosdep init`；clone 到 `$HOME/autoware_core_workspace`，checkout 2.0.0，vcs import `autoware.repos`（nightly 可选）；`rosdep install --from-paths src/core`；`colcon build --symlink-install --base-paths src/core --cmake-args -DCMAKE_BUILD_TYPE=Release`
  - `src/core` 含 `autoware_core`、消息/工具仓库、`autoware_lanelet2_extension`、`autoware_rviz_plugins`、`autoware_simple_planning_simulator`、`autoware_system_designer`、`agnocast`
  - Core Debian：需 ROS 2 apt 源；`sudo apt install ros-jazzy-autoware-core` / `ros-humble-autoware-core`，`source /opt/ros/<distro>/setup.bash`；build farm 版本可能旧于 release 固定版本（2.0.0 固定 autoware_core 1.10.0）；用 `apt policy ros-jazzy-autoware-core` 核对，精确版本用 Core 源码或 `core-jazzy-2.0.0` Docker
  - 对比：Docker 快速/一致；源码精确版本/可定制但需 `--base-paths src/core`；Debian 最简单但版本可能滞后；需要 ML 感知/红绿灯/完整规划仿真则用 Universe
- 前置：I1 安装总览与路线选择（/installation/）
- 官方引用：
  - https://docs.autoware.org/main/installation/autoware/core-docker-installation/
  - https://docs.autoware.org/main/installation/autoware/core-source-installation/
  - https://docs.autoware.org/main/installation/autoware/core-debian-installation/

#### I5 地图、模型与数据准备（Maps, Models & Artifacts）

- 路径：`/installation/artifacts`
- 状态：已发布
- 一句话定位：运行前准备 `~/autoware_data`：maps、ml_models、recordings 等资产布局，artifacts 与 demo_artifacts 角色、Hugging Face 模型变体布局、核验与无 CUDA 运行要点。
- 本节精要 / 研究要点：
  - 资产型布局：`~/autoware_data/` 下 `assets/`、`maps/`、`ml_models/`、`recordings/`、`scenarios/`；`data_path` 默认 `$(env HOME)/autoware_data/ml_models`（不是整个根目录），`map_path` 指向具体地图目录；Docker basic/devcontainer 挂载至 `/home/aw/autoware_data`；launch 中必须 `$HOME` 不能 `~`
  - `artifacts` 角色：Hugging Face `AutowareFoundation` 固定 tag，用 `hf` CLI 下载到 `~/autoware_data/ml_models`；2.0.0 变体目录布局（如 `lidar_centerpoint/tiny/`、`diffusion_planner/v5.0/`、`vad/v0.1/`），launch 只读新布局；Diffusion Planner 角色下载 v3.0/v3.1/v4.0/v5.0，2.0.0 用 v5.0；完整性依赖 Hub 与传输，不是固定校验和；任务以运行 playbook 用户下载，仅 ownership 修正/pipx 安装需提权
  - 17 个模型顶层目录：bevfusion、calibration_status_classifier、camera_streampetr、diffusion_planner、image_projection_based_fusion、lidar_apollo_instance_segmentation、lidar_centerpoint、lidar_frnet、lidar_transfusion、ptv3、simpl_prediction、tensorrt_bevdet、tensorrt_yolox、traffic_light_classifier、traffic_light_fine_detector、vad、yabloc_pose_initializer
  - 旧布局迁移：`mkdir -p ~/autoware_data/ml_models`；`shopt -s extglob`；`mv ~/autoware_data/!(ml_models|maps|recordings|scenarios|assets) ~/autoware_data/ml_models/`；若用过 `~/autoware_map/` 移到 `maps/`；重跑 artifacts 安全
  - `demo_artifacts` 角色：默认 `~/autoware_data`，可 `-e demo_artifacts__autoware_data_dir=...`；S3 样例（固定 SHA-256）：`maps/sample-map-planning/`、`maps/sample-map-rosbag/`、`recordings/bags/sample-rosbag/`（同目录留 zip）；样例 rosbag 因隐私不含图像，不能测红绿灯且检测精度下降；样例地图版权 TIER IV 2020
  - CARLA 地图：`maps/carla-kashiwanoha/`（HF `map-carla-kashiwanoha` tag 0.2.0，排除 mp4；含 xodr + osm + projector，CARLA 用 xodr 建世界）；`maps/autoware_maps/Town10HD_Opt/`（HF `carla-ue5-maps` commit 682ddd4，约 24MB，含 osm/projector/pcd，适配 CARLA 0.10 世界；2.0.0 demo 仍用 0.9.16 + 自行下载 Town01，不可混用）
  - 核验：`ls ~/autoware_data/{maps,recordings/bags}`、`ml_models` 下 `ls -C -w 30` 见 17 目录；样例地图含 `lanelet2_map.osm`、`pointcloud_map.pcd`、`map_projector_info.yaml`；变体目录如 `lidar_centerpoint`、`diffusion_planner/v5.0`、`vad/v0.1`
  - 无 CUDA：`--skip-tags nvidia`（CMake 找不到 CUDA/TensorRT 时省略 GPU 代码）；LiDAR 检测在 `component_perception.launch.xml` 改 `lidar_detection_model` 默认值为 `clustering`（euclidean_cluster，CPU；其余 centerpoint/transfusion/bevfusion/apollo 需 TensorRT/CUDA；pointpainting 不在默认管线）；保持 `use_cuda_ground_segmentation`/`use_semantic_segmentation_ptv3`/`cuda_pointcloud_preprocessing` 为 false；红绿灯 `autoware.launch.xml` 的 `traffic_light_recognition/use_high_accuracy_detection` 改 false，`component_traffic_light.launch.xml` 的 car/pedestrian classifier_type 改 0（HSV filter；1=CNN、2=LAMP）；e2e 已设 false；改 launch 后按需重建
- 前置：I1 安装总览与路线选择（/installation/）
- 官方引用：
  - https://docs.autoware.org/main/installation/autoware/source-installation/
  - https://docs.autoware.org/main/installation/autoware/docker-installation/
  - https://docs.autoware.org/main/simulation/planning-simulation/
  - https://docs.autoware.org/main/simulation/rosbag-replay-simulation/
  - https://docs.autoware.org/main/tutorials/others/running-autoware-without-cuda/
  - https://github.com/autowarefoundation/autoware/tree/2.0.0/ansible/roles/artifacts
  - https://github.com/autowarefoundation/autoware/tree/2.0.0/ansible/roles/demo_artifacts

#### I6 开发者设置、工具与部署（Developer Settings & Tools）

- 路径：`/installation/settings`
- 状态：已发布
- 一句话定位：修改电脑与 shell 的开发者附加设置：网络/DDS/CycloneDDS/lo/Zenoh/多机/chrony、console、相关工具、Open AD Kit 与 Autoware Index 及验收排障。
- 本节精要 / 研究要点：
  - 定位：附加设置改变电脑与 shell 而非 Autoware 本身，建议安装后应用；源码安装运行前必须配置网络
  - 网络与 DDS：单机默认 CycloneDDS（`rmw_cyclonedds_cpp`，Ansible 写入 `.bashrc`）；Docker 镜像内置 lo CycloneDDS 配置，entrypoint 多播/内核设置需 `--privileged` 或 `--cap-add=NET_ADMIN`
  - 内核：`net.core.rmem_max=2147483647`（2GiB）、`net.ipv4.ipfrag_time=3`、`net.ipv4.ipfrag_high_thresh=134217728`（128MiB）；临时 sysctl -w 或永久 `/etc/sysctl.d/10-cyclone-max.conf`；`sysctl ...` 验证
  - lo 多播：临时 `sudo ip link set lo multicast on`；永久 `/etc/systemd/system/multicast-lo.service`（oneshot `ExecStart=/usr/sbin/ip link set lo multicast on`，WantedBy=multi-user.target），daemon-reload/enable/start，`ip link show lo` 出现 MULTICAST；卸载步骤
  - CycloneDDS XML：`~/cyclonedds.xml` 指定 `lo`、`ParticipantIndex=none`（Jazzy 默认约 32 上限，避免 participant index 报错）、MaxMessageSize 65500B、SocketReceiveBufferSize 10MB、WhcHigh 500kB；`.bashrc` 导出 `RMW_IMPLEMENTATION=rmw_cyclonedds_cpp`、`CYCLONEDDS_URI=file:///绝对路径`；不要设已废弃且导致错误的 `ROS_LOCALHOST_ONLY=1`；`ROS_DOMAIN_ID` 默认 0，Linux 建议 0–101，避免多机/测试冲突
  - Zenoh：Jazzy 推荐（修复 GuardCondition use-after-free）；`apt install ros-jazzy-rmw-zenoh-cpp`、`RMW_IMPLEMENTATION=rmw_zenoh_cpp`；先 `ros2 run rmw_zenoh_cpp rmw_zenohd` 再启动 Autoware；`RUST_LOG` 控制日志
  - 多机：所有机器 DDS 设置、同 ROS_DOMAIN_ID、同子网高带宽、UDP 防火墙放行；CycloneDDS `Interfaces` 改 `autodetermine="true"` 或实际网卡名（如 enp38s0，`ip -brief address` 查看）；改后重启节点 + `ros2 daemon stop`；Docker `--net host` 并挂载覆盖 `/home/aw/cyclonedds.xml`；验证 `ros2 multicast receive/send`（OS 选网卡，不受 XML 控制）、`ros2 doctor hello`；chrony 服务器 allow/客户端 server + makestep、restart、chronyc sources/tracking；官方案例 10GbE 约 50µs
  - Console：`RCUTILS_COLORIZED_OUTPUT=1`、`RCUTILS_CONSOLE_OUTPUT_FORMAT`（severity/time/name/message/function_name/file_name/line_number）、`GTEST_COLOR=1`
  - 相关工具（运行时不需要）：`autoware_tools`（`tools.repos`，2.0.0 固定 0.8.0）；规划仿真用 Core 自带 simple planning simulator；`scenario_simulator_v2`（`simulator.repos`，2.0.0 固定 22.0.0）；AWSIM/CARLA 与 Compose 示例；TIER IV 标定工具（wget calibration_tools_autoware.repos + vcs import + rosdep + colcon）；Colcon Dashboard（PPA `ppa:xmfcx/colcon-dashboard`、`python3-colcon-dashboard`、`colcon-dashboard --start-service`，打开 localhost:8642）
  - 部署与扩展：Open AD Kit（openadkit 仓库与文档站）；Autoware Index：`pipx install aw-index-cli`，`compose --rosdistro jazzy --packages/--repository/--tags/--reference-design`（多个筛选 AND，自动含 index_dependencies，2.0.0 时只有 jazzy），生成 `repositories/autoware-index.repos` 不手改且 git ignore；`aw-index-cli check` 退出码 0/1/2、`list --rosdistro jazzy`；browse site Repos builder；`autoware_livox_tag_filter` 已移到 Index
  - 验收清单：平台/版本、ROS source、sysctl、lo 多播、RMW/CycloneDDS 环境、17 模型、样例地图/rosbag、Jazzy participant index、多机发现与时钟、构建问题/Colcon Dashboard；官方排障入口
- 前置：I1 安装总览与路线选择（/installation/）
- 官方引用：
  - https://docs.autoware.org/main/installation/additional-settings-for-developers/
  - https://docs.autoware.org/main/installation/additional-settings-for-developers/console-settings/
  - https://docs.autoware.org/main/installation/additional-settings-for-developers/network-configuration/
  - https://docs.autoware.org/main/installation/additional-settings-for-developers/network-configuration/dds-settings/
  - https://docs.autoware.org/main/installation/additional-settings-for-developers/network-configuration/enable-multicast-for-lo/
  - https://docs.autoware.org/main/installation/additional-settings-for-developers/network-configuration/zenoh-settings/
  - https://docs.autoware.org/main/installation/additional-settings-for-developers/network-configuration/multiple-computers/
  - https://docs.autoware.org/main/installation/related-tools/
  - https://docs.autoware.org/main/installation/autoware/autoware-index/

### 仿真（Simulation，8 页）

规划仿真、Rosbag 回放、数字孪生与场景评测。

#### S1 仿真总览与选型（Simulation Overview）

- 路径：`/simulation/`
- 状态：已发布
- 一句话定位：先分清四类仿真各自模拟什么、验证哪些组件，再按目标选择规划仿真、Rosbag 回放、数字孪生或场景评测。
- 本节精要 / 研究要点：
  - 官方四类仿真矩阵：数字孪生（Sensing/Perception/Localization/Planning/Control 全栈，模拟传感器/车辆动力学/NPC）；规划仿真（Planning/Control，模拟感知输出/定位输出/地图输出）；Rosbag 回放（Sensing/Perception/Localization，回放 LiDAR、GNSS/INS、车辆状态等）；场景仿真（Planning/Control，OpenSCENARIO 描述 NPC/红绿灯、感知/定位输出与成败条件）
  - 三类 launch：`planning_simulator.launch.xml`、`logging_simulator.launch.xml`、`e2e_simulator.launch.xml`，底层进入 `autoware.launch.xml` 组件装配
  - 推荐路径：规划仿真车道行驶 → 基础/进阶场景、Rosbag 回放、Launch GUI → AWSIM 或场景评测；第一次不需要先装外部仿真器
  - 运行前检查：Autoware 安装/source、17 模型目录、样例地图/rosbag、DDS 网络配置、地图与场景匹配、GPU/显示、AWSIM 启动顺序；launch 路径必须 `$HOME` 不能 `~`
  - Evaluation 与 Launch GUI 作为评测与管理入口
- 前置：I1/I5
- 官方引用：
  - https://docs.autoware.org/main/simulation/
  - https://docs.autoware.org/main/simulation/planning-simulation/
  - https://docs.autoware.org/main/simulation/rosbag-replay-simulation/
  - https://docs.autoware.org/main/simulation/digital-twin-simulation/awsim-tutorial/
  - https://docs.autoware.org/main/simulation/scenario-simulation/driving-log-replayer/
  - https://docs.autoware.org/main/simulation/evaluation/

#### S2 规划仿真：车道行驶主流程（Planning Simulation: Lane Driving）

- 路径：`/simulation/planning/lane-driving`
- 状态：已发布
- 一句话定位：启动 planning simulator，P 设初始位姿、G 设目标位姿、Auto 或服务调用起步的四步主流程。
- 本节精要 / 研究要点：
  - 准备：样例地图 `~/autoware_data/maps/sample-map-planning`（lanelet2_map.osm、pointcloud_map.pcd、map_projector_info.yaml）、17 个模型目录、DDS 网络；样例地图版权 TIER IV 2020；`demo_artifacts`/`artifacts` 命令
  - 启动：`source ~/autoware/install/setup.bash`；`ros2 launch autoware_launch planning_simulator.launch.xml map_path:=$HOME/autoware_data/maps/sample-map-planning vehicle_model:=sample_vehicle sensor_model:=sample_sensor_kit`；Docker runtime 已自动 source；`$HOME` 不能写 `~`
  - 四步：启动 → `P`/`2D Pose Estimate` 按住左键拖拽设初始位姿且方向与车道箭头一致 → `G`/`2D Goal Pose` 设目标并出现规划路径 → `AutowareStatePanel` 的 `Auto` 按钮或 `ros2 service call /api/operation_mode/change_to_autonomous autoware_adapi_v1_msgs/srv/ChangeOperationMode {}`；Auto 后按钮选中置灰，到达后 Routing=Arrived
  - 15 km/h 默认限速：修改 `autoware_launch` 仓库 `autoware_universe_launch/autoware_planning_config/config/scenario_planning/common/common.param.yaml` 的 `max_vel`（例 20.0=72 km/h），重启后在 RViz 调速度滑块
  - 坑：`~`、初始方向反了、没设目标点 Auto、新终端没 source、缺模型/地图、滑块改不了速
- 前置：S1、I5
- 官方引用：
  - https://docs.autoware.org/main/simulation/planning-simulation/
  - https://docs.autoware.org/main/simulation/planning-simulation/lane-driving/

#### S3 规划仿真：基础场景（Planning Simulation: Basic Scenarios）

- 路径：`/simulation/planning/basic-scenarios`
- 状态：已发布
- 一句话定位：在车道行驶主流程上，通过初始/目标位姿和地图切换体验泊车、靠边驶出/停车与变道。
- 本节精要 / 研究要点：
  - 泊车（sample-map-planning，1 个停车场 5 个车位）：`LaneDriving` 沿车道进停车场，`autoware_scenario_selector` 在自车在停车场内、目标不在车道、自动驾驶已停止时切到 `Parking`；`autoware_freespace_planner`（hybrid A*）生成可含前进/倒车的自由空间路径，倒车段前会停车换挡；`launch_parking_module` 在 default_preset 控制开关（默认启用）；Routing 最终 Arrived；起点在停车场旁车道、G 在停车位内并指定朝向
  - Pull out / Pull over（sample-map-planning，1 条路肩车道）：start planner 负责路肩→车道（仅在自车停在路肩时运行，车道中央起点不触发）；goal planner 负责车道→路肩目标；用 `R`（2D Rough Goal Pose）可让 Autoware 移动目标便于靠边，用 `G` 把目标设在车道上则直接停在车道目标
  - 变道：Nishishinjuku 地图（不是 sample-map-planning）；下载 `wget -P ~/autoware_data/maps/ 'https://github.com/autowarefoundation/AWSIM/releases/download/v1.1.0/nishishinjuku_autoware_map.zip'` + `unzip -d ~/autoware_data/maps ...`；用 `$HOME/autoware_data/maps/nishishinjuku_autoware_map` 启动；P/G 放相邻车道后 Auto
  - 该 Nishishinjuku 地图也用于人行横道场景
- 前置：S2
- 官方引用：
  - https://docs.autoware.org/main/simulation/planning-simulation/parking/
  - https://docs.autoware.org/main/simulation/planning-simulation/pull-over-out/
  - https://docs.autoware.org/main/simulation/planning-simulation/lane-change/

#### S4 规划仿真：进阶场景（Planning Simulation: Advanced Scenarios）

- 路径：`/simulation/planning/advanced-scenarios`
- 状态：已发布
- 一句话定位：放置假车/假人、避障、红绿灯与人行横道等交互式规划验证场景。
- 本节精要 / 研究要点：
  - 假对象：`2D Dummy Car`/`2D Dummy Pedestrian`/`2D Dummy Bus`，地图点击拖拽设置位姿，`Tool Properties -> 2D Dummy ...` 设 velocity；改 velocity 只影响之后新放对象；`Delete All Objects` 后需点三维视图空白处；Interactive 默认关闭，在 Tool Properties 勾选并再点工具激活；`Shift+右键`添加、`Alt+右键`删除、右键按住拖拽移动
  - 避障：static obstacle avoidance 模块只避让静止车辆；公交放车道边缘、速度 0（bus 默认 0；car 默认 3 m/s 需先改 0）、不放路口；放车道中央会被判模糊目标，车辆停在后方等待操作者确认；步骤：同车道 P/G → 放 bus → Auto
  - 红绿灯：规划仿真不做真实识别，运行 `autoware_dummy_traffic_light_publisher`；默认 `dummy_traffic_light_mode:=empty` 发布空信号列表，所有灯按绿处理；显示 ID：Displays > Map > Lanelet2VectorMap > Namespaces 勾 `traffic_light_id`，点击 Map 两次重载；Panels > Add new panel > `tier4_traffic_light_rviz_plugin/TrafficLightPublishPanel`；填 ID/颜色 SET → PUBLISH，更新再 SET，RESET 移除；模式 `empty`/`standalone`（循环绿黄红）/`fixed`（`fixed_color` 默认红）；10Hz 发布 `/perception/traffic_light_recognition/traffic_signals`，面板与 dummy 同话题可能互相覆盖；dummy 转发 `/simulator/input/traffic_signals`，面板不发布到该话题
  - 人行横道：Nishishinjuku 地图；同时评估行人/物体与关联信号灯；无信号化：假人在人行横道上（不必在路径中央）→ 减速停车 → 等数秒 → 通过；信号化：绿灯+行人同无信号化；红灯无行人因 `traffic_light` 停；红灯+行人共同影响，片刻后可能只显示 `traffic_light`，移动行人可再显示两个标记；转绿后通过；推荐交互式假行人
  - 快捷键：P/G/R、Shift+右键、Alt+右键、右键拖拽
- 前置：S2
- 官方引用：
  - https://docs.autoware.org/main/simulation/planning-simulation/placing-objects/
  - https://docs.autoware.org/main/simulation/planning-simulation/avoidance/
  - https://docs.autoware.org/main/simulation/planning-simulation/traffic-light/
  - https://docs.autoware.org/main/simulation/planning-simulation/crosswalk/

#### S5 CLI 与 Autoware Launch GUI（CLI & Launch GUI）

- 路径：`/simulation/launch-gui`
- 状态：已发布
- 一句话定位：用命令行或 Launch GUI 管理三类启动配置、参数、Profile 与回放/监控。
- 本节精要 / 研究要点：
  - 三类 launch：planning_simulator（RViz 交互规划控制；sample-map-planning、sample_vehicle、sample_sensor_kit）；logging_simulator（真实 rosbag 回放；sample-map-rosbag、sample_vehicle、sample_sensor_kit）；e2e_simulator（AWSIM：Shinjuku map、sample_vehicle、awsim_sensor_kit；CARLA 对应套件）
  - 常用参数：map_path（目录且用 `$HOME`）、vehicle_model、sensor_model、planning_setting（rule_based/diffusion_planner）、use_sim_time、launch_* 开关；顶层参数覆盖下层同名，但部分路径固定在 component_*/tier4_* launch
  - Launch GUI：Tauri/NextJS 桌面应用；选择 launch/添加参数/启动、CPU/内存与日志监控搜索高亮、Profile 保存加载、编辑参数 YAML、标定工具、bag 查看/播放/录制（.db3/.mcap + flags）、话题列表/echo、SSH 远程启动、托盘与 CLI 启动
  - 安装：官方链接 `autowarefoundation/autoware-launch-gui#installation`；README .deb 依赖 `libwebkit2gtk-4.1-0 libjavascriptcoregtk-4.1-0 libsoup-3.0-0 libsoup-3.0-common`，`sudo apt install ./autoware-launch-gui_{version}_amd64.deb`，`autoware-launch-gui`；源码开发需 Rust+Node.js+pnpm `pnpm tauri dev`
  - GUI 规划仿真：设 Autoware path → 选 planning_simulator.launch.xml → 调 map_path/vehicle_model/sensor_model → 启动 → 按 S2 P/G/Auto；GUI Rosbag：选 logging_simulator.launch.xml → 启动 → Rosbag 标签选 bag、调速度（样例 0.2）、播放 → RViz base_link/Third Person Follower；Profile 与监控、参数修改后重启 launch 并用 RViz/AutowareStatePanel 验证
  - D-001：不新增独立 LaunchProfiles 组件，使用静态参数速查 + LaunchArchitecture/A7 链接
- 前置：S1
- 官方引用：
  - https://docs.autoware.org/main/simulation/planning-simulation/using-launch-gui/
  - https://docs.autoware.org/main/simulation/rosbag-replay-simulation/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/
  - https://github.com/autowarefoundation/autoware-launch-gui

#### S6 Rosbag 回放仿真（Rosbag Replay Simulation）

- 路径：`/simulation/rosbag-replay`
- 状态：已发布
- 一句话定位：用真实 rosbag 驱动 Autoware：准备样例地图/bag/模型，启动 logging simulator 后回放。
- 本节精要 / 研究要点：
  - 准备：`demo_artifacts` 下载 `~/autoware_data/maps/sample-map-rosbag/` 与 `~/autoware_data/recordings/bags/sample-rosbag/`；`artifacts` 确保 17 模型目录；样例版权 TIER IV 2020
  - 启动：`source ~/autoware/install/setup.bash`；`ros2 launch autoware_launch logging_simulator.launch.xml map_path:=$HOME/autoware_data/maps/sample-map-rosbag vehicle_model:=sample_vehicle sensor_model:=sample_sensor_kit`
  - 回放：另终端 `source ~/autoware/install/setup.bash`；`ros2 bag play ~/autoware_data/recordings/bags/sample-rosbag/ -r 0.2`（可按性能调速）
  - RViz：Views 面板 Target Frame `viewer`→`base_link` 聚焦自车；Type 改 `Third Person Follower` 等
  - 警告：播放前错误/警告在初始化后应消失；bag 时间戳与系统时间不一致的时间戳警告正常
  - 样例限制：无图像数据 → 无法测红绿灯识别，目标检测精度下降；Launch GUI 替代：logging + Rosbag 标签选 bag/调速/播放
- 前置：S1、I5
- 官方引用：
  - https://docs.autoware.org/main/simulation/rosbag-replay-simulation/
  - https://docs.autoware.org/main/simulation/planning-simulation/using-launch-gui/
  - https://github.com/autowarefoundation/autoware/tree/2.0.0/ansible/roles/demo_artifacts

#### S7 数字孪生仿真：AWSIM（Digital Twin: AWSIM）

- 路径：`/simulation/awsim`
- 状态：已发布
- 一句话定位：用 AWSIM 在虚拟 Shinjuku 中模拟传感器、车辆动力学与 NPC，再以 e2e_simulator + awsim_sensor_kit 接入 Autoware；先 AWSIM 后 Autoware。
- 本节精要 / 研究要点：
  - AWSIM 定位：Autoware 开发/测试仿真器，TIER IV 最初开发、现由 AWF GitHub 组织维护；AWSIM Labs 已归档（官方公告）；Quick Start Demo 列出 PC 要求/网络/运行步骤
  - 版本：URP 轻量版 `AWSIM-Demo-Lightweight.zip` 官方推荐；HDRP 版 `AWSIM-Demo.zip` 画质高但非常重；Demo 在东京 Shinjuku
  - 地图：AWSIM Downloads 下载 `Shinjuku-Map.zip` 解压；`map/` 含 Lanelet2、点云与投影；`map_path:=<path-to-Shinjuku-Map>/map`
  - 启动顺序：先 AWSIM；再 `source ~/autoware/install/setup.bash`；`ros2 launch autoware_launch e2e_simulator.launch.xml vehicle_model:=sample_vehicle sensor_model:=awsim_sensor_kit map_path:=<path-to-Shinjuku-Map>/map`
  - AWSIM 直接发布 Autoware 消息，默认 `simulator_type:=awsim`，不启动额外仿真器接口；Docker Compose `docker/examples/demos/awsim` 在容器跑同一 launch，AWSIM 在宿主机，需 `network_mode: host` 与 NVIDIA GPU
  - 其他仿真器：CARLA 1.0/0.9、MORAI Sim、PanoSim；CARLA 2.0.0 demo 用 0.9.16 + 自备 Town01，不混用 0.10 Town10HD_Opt
  - 兼容性测试：`autoware_tools` 0.8.0 的 `simulator_compatibility_test`（pytest+rclpy）；测试 gear/velocity/steering/turn indicators/hazard lights 命令与状态话题；test_base、test_sim_common_manual_testing（任何仿真器手动）、test_morai_sim（自动化）；命令 vcs tools.repos + colcon build --packages-select + pytest
- 前置：S1、I1
- 官方引用：
  - https://docs.autoware.org/main/simulation/digital-twin-simulation/awsim-tutorial/
  - https://docs.autoware.org/main/simulation/digital-twin-simulation/compatibility-test/
  - https://autowarefoundation.github.io/AWSIM/GettingStarted/QuickStartDemo/
  - https://autowarefoundation.github.io/AWSIM/Downloads/
  - https://github.com/autowarefoundation/autoware/tree/2.0.0/docker/examples/demos/awsim

#### S8 场景仿真与评测（延伸）（Scenario Simulation & Evaluation）

- 路径：`/simulation/scenario-eval`
- 状态：已发布
- 一句话定位：用 scenario_simulator_v2 做 scenario/random test，用 driving_log_replayer_v2 回放评测，并了解 evaluator 包与 Evaluation 入口；属于延伸评测能力。
- 本节精要 / 研究要点：
  - 场景仿真：OpenSCENARIO 场景描述 NPC/红绿灯、感知/定位输出与成败条件，测 Planning/Control；工具对比 scenario test / random test / DLR v2 / evaluator
  - scenario_simulator_v2：Autoware 2.0.0 `repositories/simulator.repos` 固定 22.0.0；`vcs import src < repositories/simulator.repos`；`source /opt/ros/humble/setup.bash`（24.04 换 jazzy）+ rosdep + `colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release`；Docker 示例 `docker/examples/demos/scenario-simulator` 两容器
  - scenario test 命令：`ros2 launch scenario_test_runner scenario_test_runner.launch.py architecture_type:=awf/universe/20250130 record:=false scenario:='$(find-pkg-share scenario_test_runner)/scenario/sample.yaml' sensor_model:=sample_sensor_kit vehicle_model:=sample_vehicle use_custom_centerline:=true rviz_config:=$(ros2 pkg prefix autoware_launch)/share/autoware_launch/rviz/scenario_simulator.rviz`
  - random test 命令：`ros2 launch random_test_runner random_test.launch.py architecture_type:=awf/universe/20250130 sensor_model:=sample_sensor_kit vehicle_model:=sample_vehicle`
  - DLR v2 原理：scenario.yaml → 启动 Autoware + 回放 rosbag → 评测节点检查输出 → `result.jsonl` + 结果 bag；use cases localization/perception/obstacle_segmentation/traffic_light/planning_control/diagnostics 等；v1 已归档
  - DLR v2 要求：源码 Autoware 工作空间、Ubuntu 22.04/Humble/Py3.10 或 24.04/Jazzy/Py3.12、评测感知需 NVIDIA GPU、`zstd`、`gdown`；`driving_log_replayer.repos` 含 perception_eval/driving_log_replayer_v2/ros2_numpy/ros2bag_extensions；还需 `tools.repos`（autoware_tools）；rosdep + colcon；main 跟随最新，2.0.0 不兼容时用对应时间 release tag
  - 样例 localization：gdown 下载 sample_dataset_v2.tar.zst 与 sample-map-planning.zip，tar -I zstd 解压，mv map 到 sample_dataset/map；复制 sample/localization/scenario.yaml；`ros2 launch driving_log_replayer_v2 driving_log_replayer_v2.launch.py scenario_path:=$HOME/driving_log_replayer_v2/localization.yaml`；结果 `~/driving_log_replayer_v2/out/<date-time>/` 与 `out/latest`；localization 启动不带感知/规划/控制的 logging simulator
  - 批量：`pipx install git+https://github.com/tier4/driving_log_replayer_v2.git`；`dlr2 simulation run <scenario-root>`（每子目录 scenario.yaml + 数据集）
  - Evaluation：evaluator 包（planning/control/localization/perception_online/kinematic/scenario_simulator_v2_adapter）；tier4_metrics_rviz_plugin 在 autoware_tools 的 RViz 显示 planning 指标；城市环境定位评估基于 Istanbul 数据集，但官方步骤为 2024 年 9 月 fork 分支，**不适用于 2.0.0 工作空间**（2.0.0 sample_sensor_kit_launch 已并入 autoware_launch、autoware.repos 不再导入 individual_params）；兼容性测试见 S7
  - 边界：先跑 S2 与 S6；Docker 示例按 README 共享 CycloneDDS 与样例地图/场景
- 前置：S1、S2
- 官方引用：
  - https://docs.autoware.org/main/simulation/scenario-simulation/scenario-simulator/installation/
  - https://docs.autoware.org/main/simulation/scenario-simulation/scenario-simulator/scenario-test-simulation/
  - https://docs.autoware.org/main/simulation/scenario-simulation/scenario-simulator/random-test-simulation/
  - https://docs.autoware.org/main/simulation/scenario-simulation/driving-log-replayer/
  - https://docs.autoware.org/main/simulation/evaluation/
  - https://docs.autoware.org/main/simulation/evaluation/urban-environment-localization/
  - https://tier4.github.io/driving_log_replayer_v2/

### 教程（Tutorials，8 页）

从仿真到实车：集成、建图、标定、调参、模型训练与调试。

#### T1 教程总览与阅读地图（Tutorials Overview）

- 路径：`/tutorials/`
- 状态：已发布
- 一句话定位：官方教程三部分与实车集成 8 步全流程阅读地图：知道先看哪篇、按什么顺序看。
- 本节精要 / 研究要点：
  - 官方教程三部分：Integrating Autoware（实车集成 8 步）、Training machine learning models（模型训练与部署）、Others（开发/运行调试/评测研究短文）
  - 前置假设：已安装 Autoware 并在仿真中运行过；否则回到安装与仿真。T1 给出前置能力表（安装、数据/模型、规划仿真、launch 参数、网络）
  - 实车集成 8 步：① 创建元仓库与描述包 ② 车辆/传感器模型与标定 ③ 车辆接口 ④ 地图 ⑤ 启动 Autoware ⑥ 调参与性能评测 ⑦ AWSIM 集成车辆 ⑧ 集成额外传感器（如相机）；本批发布 T2–T5 对应前 4 步，T6–T8 后续
  - 按目标选读：实车集成按 8 步顺序；模型训练/开发调试评测可独立选读；先验证描述包用样例地图跑规划仿真，再做地图与线控
  - 准备清单：计算平台、线控（Type A/B）、LiDAR/IMU/相机/GNSS、标定数据、网络/时钟、测试计划（规划仿真→自有地图→AWSIM→封闭场地）、fork 与 .repos 版本管理
  - 坑：没跑过仿真就上实车；跳步；2.0.0 仍找独立 sample_vehicle_launch/individual_params；跳过标定/地图调参
- 前置：S1 仿真总览与选型（/simulation/）
- 官方引用：
  - https://docs.autoware.org/main/tutorials/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/overview/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/creating-your-autoware-repositories/creating-autoware-repositories/

#### T2 实车集成：总体流程与仓库（Integration: Overview & Repositories）

- 路径：`/tutorials/integration/overview`
- 状态：已发布
- 一句话定位：实车集成第 1 步：准备硬件，fork autoware 与 autoware_launch，创建自己的车辆/传感器描述包并加入 .repos，先在规划仿真验证。
- 本节精要 / 研究要点：
  - 硬件前置：满足安装要求的车载计算机 + 线控接口 + LiDAR；IMU/相机/GNSS 可选
  - 元仓库：fork autowarefoundation/autoware 后克隆（多车可加 `.vehicle_A` 后缀）；`.repos` 管理子仓库与版本，vcs import + colcon build；自定义包也要通过 `.repos` 或工作空间纳入管理
  - 2.0.0 包位置：样例车辆/传感器包在 `autoware_launch` 仓库的 `vehicle/sample_vehicle_launch` 与 `sensor_kit/sample_sensor_kit_launch`；旧独立 sample_vehicle_launch/sample_sensor_kit_launch/autoware_individual_params 已归档；需 fork autoware_launch 并复制为 YOUR_VEHICLE_launch、YOUR_SENSOR_KIT_launch（含 description 与 launch 包，重命名 package.xml 与 CMakeLists project）
  - 包名规则：`vehicle_model:=YOUR_VEHICLE` 加载 `YOUR_VEHICLE_description` 与 `YOUR_VEHICLE_launch`；`sensor_model:=YOUR_SENSOR_KIT` 加载 `YOUR_SENSOR_KIT_description` 与 `YOUR_SENSOR_KIT_launch`（即 `<value>_description`/`<value>_launch`，样例 sample_vehicle）；独立仓库需另加 `.repos`
  - 修改 `repositories/autoware.repos` 的 `launcher/autoware_launch` url/version 指向 fork；示例 diff；`mkdir -p src; vcs import src < repositories/autoware.repos; colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release`；可 `--packages-up-to` 只构建描述/启动包
  - 首次验证：用 `planning_simulator.launch.xml vehicle_model:=YOUR_VEHICLE sensor_model:=YOUR_SENSOR_KIT map_path:=...`（可先用 sample-map-planning）跑 P/G/Auto
  - 后续概览：车辆接口两职责；地图 PCD+OSM+投影；autoware.launch.xml 启动 + P/G 设置 + AutowareStatePanel AUTO 或 `/api/operation_mode/change_to_autonomous` 服务；max_vel 默认 4.17 m/s（15 km/h）；验收清单与坑（规划仿真不启动车辆接口；vehicle_id 不再选标定）
- 前置：T1 教程总览与阅读地图（/tutorials/）
- 官方引用：
  - https://docs.autoware.org/main/tutorials/integrating-autoware/overview/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/creating-your-autoware-repositories/creating-autoware-repositories/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/

#### T3 实车集成：车辆/传感器模型与标定（Integration: Vehicle & Sensor Models）

- 路径：`/tutorials/integration/vehicle-sensor`
- 状态：已发布
- 一句话定位：描述车辆几何与 3D 模型、传感器安装与内外参，按顺序完成手动初值、地面-LiDAR、LiDAR-LiDAR、相机内参、LiDAR-相机与 LiDAR-IMU 标定。
- 本节精要 / 研究要点：
  - 车辆包：`YOUR_VEHICLE_description`（config/mirror.param.yaml、simulator_model.param.yaml、vehicle_info.param.yaml；mesh；urdf/vehicle.xacro）与 `YOUR_VEHICLE_launch`（vehicle_interface.launch.xml）；包名规则 `<vehicle_model>_description/_launch`
  - vehicle_info 参数：wheel_radius 0.383、wheel_width 0.235、wheel_base 2.79、wheel_tread 1.64、front/rear overhang 1.0/1.1、left/right overhang 0.128、vehicle_height 2.5、max_steer_angle 0.70（样例）；mirror 参数 min/max lateral（右为负，样例 ±1.4）用于 CropBox，无后视镜置 0；simulator_model 配置 simple planning sim 的模型/噪声/延迟/限值
  - 传感器包：`YOUR_SENSOR_KIT_description`（config/imu_corrector.param.yaml、sensor_kit_calibration.yaml、sensors_calibration.yaml；urdf/sensor_kit.xacro、sensors.xacro）与 `YOUR_SENSOR_KIT_launch`（config/concatenate_and_time_sync_node.param.yaml、crop_box_filter_*.yaml 等；launch/camera、gnss、imu、lidar、sensing）
  - 2.0.0 标定变化：不再使用 individual_params（仓库归档）；config_dir = `<sensor_model>_description/config`；sensors_calibration（base_link→sensor_kit_base_link/直接挂载传感器）、sensor_kit_calibration（sensor_kit_base_link→各传感器）、imu_corrector；旧包迁移步骤（复制、grep individual_params、改 launch 路径、移除依赖、重建）；多车用独立 sensor model，vehicle_id 仅用于接口/控制参数
  - 共享 launch：autoware_sensor_driver_launch（Nebula 驱动：velodyne/robosense/hesai 等）与 autoware_sensing_launch（点云预处理/拼接）；base_link 在后轴中心地面投影，sensor_kit_base_link 通常主 LiDAR 底部；x,y,z,roll,pitch,yaw 格式
  - LiDAR 管线：每组 pointcloud_container + 驱动 + pointcloud_preprocessor_cpu；raw_ex→before_sync；target_container 与命名空间一致；拼接 `pointcloud_concatenation_cpu.launch.xml` → `/sensing/lidar/concatenated/pointcloud`；concatenate param input_topics/offsets/noise 数量一致；generate_crop_box_params.py 从 vehicle_info/mirror 生成 CropBox 参数；可替换预处理节点
  - 相机：驱动放 src/sensor_component/external 并加入 .repos；sample sensing 默认不 include camera.launch.xml；默认话题 `/sensing/camera/cameraN/image_rect_color` 与 `camera_info`；需要去畸变，否则 image_proc RectifyNode；加入 package.xml exec_depend 并单独 launch 验证
  - GNSS/IMU：gnss_poser 需 NavSatFix（frame 与标定一致）+ GnssInsOrientationStamped（如 /autoware_orientation）；gnss.launch.xml 添加驱动分支与 navsatfix/orientation 参数；IMU 驱动与 imu_corrector/gyro_bias_estimator；速度转换默认 `/vehicle/status/velocity_status`，不同则改 input_vehicle_velocity_topic
  - 标定矩阵：手动外参初值（当前 CalibrationTools 不再有旧 extrinsic_calibration_manager，tunable_static_tf_broadcaster 默认 COLCON_IGNORE；用 YAML+RViz）→ 地面-LiDAR（ground_plane_calibrator，仅 z/roll/pitch，需平地与全 LiDAR bag）→ LiDAR-LiDAR（mapping_based_calibrator 全位姿或 2D；初值/前5秒静止/去离群；AutoCore LL-Calib 可选）→ 相机内参（棋盘/圆点/AprilTag 板，需先于 LiDAR-相机）→ LiDAR-相机（交互式 interactive_camera_lidar_calibrator 或 tag PnP；需内参+初值；压缩图 use_compressed）→ LiDAR-IMU（OA-LICalib/LI-Calib，ROS1 Docker，6 轴充分运动 bag）→ Base-LiDAR/雷达-LiDAR/车辆标定（accel_brake_map_calibrator、steer_offset_estimator）
  - 车辆构建/传感器构建 colcon --packages-up-to；标定后写回 config 重建/重启并 RViz 验证
- 前置：T2 实车集成：总体流程与仓库（/tutorials/integration/overview）
- 官方引用：
  - https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-and-sensor-model/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-and-sensor-model/creating-vehicle-model/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-and-sensor-model/creating-sensor-model/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-and-sensor-model/creating-individual-params/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-and-sensor-model/calibrating-sensors/

#### T4 实车集成：车辆接口（Integration: Vehicle Interface）

- 路径：`/tutorials/integration/vehicle-interface`
- 状态：已发布
- 一句话定位：实现 vehicle_interface：把 Autoware 控制命令转为底盘格式并驱动车辆，把底盘状态解码为 Autoware 状态话题；含 Type A/B、Ackermann 与差速转换。
- 本节精要 / 研究要点：
  - 职责：命令转换（转向轮角/转速、速度/加速度/jerk、挡位、转向灯、双闪、紧急等）与状态回报（速度、转向、挡位、控制模式、灯光、电池等）
  - Type A（目标转向+目标速度/加速度，线控底层闭环）vs Type B（油门/刹车、转向扭矩等广义执行命令，需要 raw_vehicle_cmd_converter + 油门/刹车图谱标定 + actuation_cmd/status）vs 混合（横/纵分开）；底层需支持挡位控制；CAN 可参考 ros2_socketcan
  - 命令话题：control_cmd（autoware_control_msgs/Control）、gear_cmd、current_gate_mode（tier4_control_msgs/GateMode）、emergency_cmd（tier4_vehicle_msgs/VehicleEmergencyStamped）、turn_indicators_cmd、hazard_lights_cmd、actuation_cmd（Type B，tier4_vehicle_msgs/ActuationCommandStamped）
  - 状态话题：control_mode（ControlModeReport）、gear_status（GearReport）、velocity_status（VelocityReport）、steering_status（SteeringReport）、turn_indicators_status、hazard_lights_status、battery_charge（tier4_vehicle_msgs/BatteryStatus）、actuation_status（Type B）；速度单位 m/s，sensing 的 vehicle_velocity_converter 默认读 velocity_status
  - 实现：src/vehicle/external 下 `ros2 pkg create --build-type ament_cmake my_vehicle_interface`；src 中实现订阅/发布（骨架示例）；单位/符号/枚举转换、超时/看门狗/急停；创建接口 launch 后 include 到 YOUR_VEHICLE_launch/launch/vehicle_interface.launch.xml，tier4_vehicle_launch 传 vehicle_id/raw_vehicle_cmd_converter_param_path/initial_engage_state
  - 构建 `colcon build --packages-select my_vehicle_interface YOUR_VEHICLE_launch YOUR_VEHICLE_description`；autoware.launch.xml 默认 launch_vehicle_interface=true；planning_simulator 默认不启动车辆接口（simple planning simulator 代替车辆，只用车辆描述）
  - Ackermann：Control 字段 lateral.steering_tire_angle（逆时针为正）、steering_tire_rotation_rate/is_defined...；longitudinal velocity/acceleration/jerk/is_defined...；差速公式 ω=v·tanδ/L、v_l=v−lω/2、v_r=v+lω/2（官方 C++ 片段）；差速伪 wheel_base 建议等于 wheel_tread，过小驶出路径/过大过于保守；已知运动模型不兼容（freespace 泊车可能前进/后退而非原地旋转）
  - 验证：话题 echo/hz 与单位枚举 → 控制模式/挡位 → 灯光/紧急 → 静态小转向/轻油门刹车方向与幅度 → 低速封闭场地闭环 → simulator_compatibility_test（gear/velocity/steering/turn/hazard，S7）
- 前置：T2 实车集成：总体流程与仓库（/tutorials/integration/overview）
- 官方引用：
  - https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-interface-package/vehicle-interface/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-interface-package/creating-vehicle-interface/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-interface-package/ackermann-kinematic-model/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-interface-package/customizing-for-differential-drive-model/

#### T5 实车集成：建图与地图（Integration: Maps）

- 路径：`/tutorials/integration/maps`
- 状态：已发布
- 一句话定位：制作并验证 map_path 所需点云地图、Lanelet2 矢量地图与投影信息：SLAM/预处理、Vector Map Builder 与 Lanelet2 元素、UTM→MGRS、SLAM 方案比较。
- 本节精要 / 研究要点：
  - 文件：lanelet2_map.osm、pointcloud_map.pcd（单文件或分片目录）、map_projector_info.yaml；分片另需 pointcloud_map_metadata.yaml；map_path 指向目录；projector_type 支持 Local/MGRS/LocalCartesianUTM/LocalCartesian/TransverseMercator；缺文件回退从 Lanelet2 读 MGRS 但弃用；非默认文件名用 lanelet2_map_file/pointcloud_map_file；autoware_tools 0.8.0 含 bag2lanelet、pointcloud_divider、projection_converter
  - 点云建图：MMS vs 开源 LiDAR SLAM；SLAM 选型看回环、图优化、GNSS/IMU、LiDAR 型号与 ROS 版本；常见方案 lidar_slam_ros2（ROS2，可输出 Autoware map bundle）、LIO-SAM、hdl_graph_slam、FAST-LIO-LC/FAST_LIO_SLAM、LeGO-LOAM(-BOR)、SC 系列、DLIO、KISS-ICP/GenZ-ICP/Kinematic-ICP（无回环）等
  - 官方对比：VLP-16+Applanix LVX（真值约 0.06m）；hdl_graph_slam 平均误差 x11.903/y3.888/z13.905m；lidarslam_ros2 x8.950/y2.819/z16.496m；仅单数据集、未用 IMU、仅位置误差、手工矩阵对齐，不是通用排名；自动回环失败可用 interactive_slam
  - 预处理：降采样到约 0.1–0.2m；CloudCompare snap：SOR 去离群 + Subsample Space 0.2m（按规模调整）；PCD 约 >2GB 用 pointcloud_divider（默认 20m×20m、leaf 0.2m）输出 `pointcloud_map.pcd/` 与 metadata；用绝对路径且输出目录会被清空；dynamic_object_removal 社区包 README 用旧包名 lidar_centerpoint（2.0.0 为 autoware_lidar_centerpoint）可能过时
  - 矢量地图：Vector Map Builder 推荐（浏览器需账号；Import PCD → Create Lanelet2Maps 填 MGRS 网格如 35T+PF → 建/连 lanelet、设限速、加 regulatory → Export）；MapToolbox（Unity）可选；JOSM 不推荐；bag2lanelet 从自车位姿 rosbag 快速生成单车道简单地图
  - Lanelet2 元素：lanelet/lane/linestring（路由/限速）、stop line（停止线行为，Abstraction > Stop Line）、crosswalk（人行横道）、traffic light（红绿灯）、speed bump（减速带）、detection area（检测区域）
  - 投影：非必须 MGRS；pc_utm_to_mgrs_converter 需 ros-$ROS_DISTRO-pcl-conversions、geographiclib-tools、`sudo geographiclib-get-geoids egm2008-1`；源码硬编码 `zone=35/northup=true`（其他区/南半球需改源码重建）；配置 Northing/Easting/EllipsoidHeight 与 input/output PCD；输出 ASCII 仅 X/Y/Z 无 intensity；写 `map_projector_info.yaml`：projector_type MGRS、vertical_datum EGM2008、mgrs_grid 如 35TPF（转换器不打印 grid，需在线换算），Lanelet2 必须用相同 MGRS grid；Vector Map Builder 原始 PCD 高程用 WGS84 则 vertical_datum WGS84
  - 服务商：MAP IV（SLAM，点云+矢量）、AISAN（MMS，点云+矢量）、TomTom（MMS，矢量 AutoStream 格式，非 Lanelet2，有早期 AutoStreamForAutoware 转换器）
  - 验证：planning_simulator.launch.xml map_path:=$HOME/... vehicle_model/sensor_model/vehicle_id；P/G 检查点云与 lanelet 对齐、路径、停止线/人行横道/红绿灯标记；3D 数据与投影一致性排障
- 前置：T2 实车集成：总体流程与仓库（/tutorials/integration/overview）
- 官方引用：
  - https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/creating-vector-map/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/open-source-slam/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/open-source-slam/slam-comparison/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/pointcloud-map-pre-processing/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/converting-utm-to-mgrs-map/

#### T6 实车集成：启动、调参与评测（Integration: Launch, Tune & Evaluate）

- 路径：`/tutorials/integration/launch-tuning`
- 状态：已发布
- 一句话定位：按模块启动 Autoware，定位瓶颈并调参，最后用指标评测控制与实时性能。
- 本节精要 / 研究要点：
  - launch-autoware 按模块组织：sensing / map / localization / perception / planning / control / vehicle / system
  - 启动后分模块验证：地图加载 → 定位 → 感知 → 规划 → 控制 → 车辆接口
  - 调参重点：定位、感知、规划；性能评测关注控制器性能与实时性/时延
  - 减少启动延迟需检查启动顺序与等待项；后续还要接入 AWSIM 与相机等传感器
- 前置：T3 实车集成：车辆/传感器模型与标定（/tutorials/integration/vehicle-sensor）；T4 实车集成：车辆接口（/tutorials/integration/vehicle-interface）；T5 实车集成：建图与地图（/tutorials/integration/maps）
- 官方引用：
  - https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/tuning-parameters-and-performance/tuning-parameters/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/tuning-parameters-and-performance/evaluation/evaluating-controller-performance/
  - https://docs.autoware.org/main/tutorials/integrating-autoware/tuning-parameters-and-performance/evaluation/evaluating-real-time-performance/
  - https://docs.autoware.org/main/tutorials/others/reducing-start-delays/

#### T7 模型训练与部署（Model Training & Deployment）

- 路径：`/tutorials/ml-models`
- 状态：已发布
- 一句话定位：训练红绿灯分类、CenterPoint 3D 检测与 YOLOX 细检测模型，并转 ONNX 部署。
- 本节精要 / 研究要点：
  - 支持训练红绿灯分类器、CenterPoint 3D 检测器、YOLOX 红绿灯细检测
  - 按文档准备自有数据与对应格式（如分类/VOC 示例、YOLOX 数据流程）
  - 训练后转换为 ONNX，并部署到 ~/autoware_data/ml_models 的对应变体目录
  - 部署后确认 launch 参数与 2.0.0 的 Hugging Face 目录布局一致
- 前置：T1 教程总览与阅读地图（/tutorials/）；I5 地图、模型与数据准备（/installation/artifacts）
- 官方引用：
  - https://docs.autoware.org/main/tutorials/training-machine-learning-models/training-models/
  - https://docs.autoware.org/main/installation/autoware/source-installation/

#### T8 开发与调试技巧（Development & Debugging）

- 路径：`/tutorials/dev-debug`
- 状态：已发布
- 一句话定位：开发、调试与评测常用技巧：自定义消息、colcon/ccache、调试工具、无 CUDA 运行等。
- 本节精要 / 研究要点：
  - 开发：添加自定义 ROS 消息、colcon 进阶与 ccache、clang-tidy、固定依赖版本、组件依赖分析
  - 调试：日志、ros2 CLI、RViz、rqt、ros2_graph、ros2doctor、gdb
  - 无 CUDA 环境可选 CPU 检测器/红绿灯识别；点云地图可切片后按需加载
  - 评测与研究：新节点评测流程、时间性能指标定义、场景评测、车道线检测方法比较
- 前置：T1 教程总览与阅读地图（/tutorials/）
- 官方引用：
  - https://docs.autoware.org/main/tutorials/others/debug-autoware/
  - https://docs.autoware.org/main/tutorials/others/advanced-usage-of-colcon/
  - https://docs.autoware.org/main/tutorials/others/running-autoware-without-cuda/
  - https://docs.autoware.org/main/tutorials/others/using-divided-map/
  - https://docs.autoware.org/main/tutorials/others/applying-clang-tidy-to-ros-packages/

### 参考设计（Reference Design，3 页）

按场景选择指南与平台，理解指标与参考硬件。

#### R1 参考设计总览与选型（Reference Design Overview）

- 路径：`/reference-design/`
- 状态：已发布
- 一句话定位：Reference Design 的定义、Autoware Index 标记与四问决策树。
- 本节精要 / 研究要点：
  - Reference Design = Deployment Profile（车辆/环境/用例）+ Reference Software Stack（模块/模型/参数）
  - Autoware Index 标记 Reference Design 条目；可在 index.autoware.org 查找
  - 决策树四问：技术成熟度（TRL）→ 环境 → 位置 → 车辆尺寸
  - TRL 7+ 参考生产平台示例；TRL 6 及以下从设计指南开始
  - 决策树细节：纯室内 -> LSA/竞速机器人；室内外混合 -> LSA；封闭园区 -> LSA 或 Delivery；公路 -> PoV；非铺装 -> Off-road；城市大型车 -> Bus、轿车尺寸 -> RoboTaxi；GoKart 无主树分支
  - 生产平台示例：KingWayTek Micro LSV（混合交通/低预算/RTK GNSS）、ITRI Bus（固定路线接驳）、RoboTaxi（按需出行）；概念指南含 PoV/LSA/Off-road/Truck(planned)/RoboRacer/GoKart/Delivery；真实案例 TalTech iseAuto（定制电动接驳车、3D LiDAR/车规相机/GNSS-IMU、私有 5G）与 NC A&T Aggie Auto（GEM e6、NovAtel 双天线、PACMod、25 mph）
- 前置：A1 架构总览（/architecture/）；T1 教程总览与阅读地图（/tutorials/）
- 官方引用：
  - https://docs.autoware.org/main/reference-design/
  - https://docs.autoware.org/main/reference-design/get-started/find-your-reference-design/
  - https://docs.autoware.org/main/reference-design/get-started/build-examples/

#### R2 参考设计指南与示例平台（Guidelines & Example Platforms）

- 路径：`/reference-design/guidelines`
- 状态：已发布
- 一句话定位：按场景比较 PoV、LSA、Off-road、赛车指南与 ITRI Bus、AutoSDV、Delivery vehicle 等示例。
- 本节精要 / 研究要点：
  - 主要指南：PoV（高速私家车，Vision Pilot L2+/2++ → Vision Drive L4）、LSA（室内外低速）、Off-road（无图、AI/E2E）、Racing robots（RoboRacer、GoKart）
  - 示例平台/概念：ITRI Bus、AutoSDV、Delivery vehicle
  - 指南覆盖传感器、ECU、执行器、ODD、软件栈与评测，但不强制特定底盘
  - 先按决策树选指南，再读适用场景/环境/定位/关键特征对比；外部指南文档在页内给出外链
  - PoV：TRL-6 模块化指南，单相机 Vision Pilot（SAE L2+/2++）→ 多传感器 → Vision Drive（L4），端到端 ML 管线
  - RoboRacer（原 F1TENTH）：1/10 竞速/教育，Traxxas Slash 4x4/VESC 6 MK III、Hokuyo UTM-30LX 或 10LX、可选 ZED 2/RealSense、Jetson Xavier NX；历史集成 Ubuntu 20.04 + ROS 2 Galactic + JetPack 5.1.1，驱动栈现用 Humble，2.0.0 需重新适配
  - GoKart：室外卡丁车，TopKart 底盘、线控油门/转向/制动、Ouster OS1 或 Velodyne Velarray M1600、OAK-D、Septentrio RTK-GNSS、Adafruit 9-DoF、x86+GPU 笔记本与 STM32 Nucleo
  - ITRI Bus：Bus ODD 项目两车之一，2022 采用 Autoware Universe，2023 完成最终集成测试/公共道路演示；未公开硬件；AutoSDV：NTU NEWSLab 1/10 教育平台，AGX Orin 64GB/ZED X Mini/MPU9250，Autoware 2025.02 + JetPack 6.0 + ROS 2 Humble（develop v0.2.0 用 1.5.0）；Delivery AW1：2024-12 概念，3500×1900×2350–2660 mm、轴距 2800、20 km/h、4×22kW 轮毂电机、1000kg、96V/23kWh、四轮转向/蟹行、1 LiDAR+3相机+1短距雷达+1 GPS/IMU，线控/相机/GNSS-IMU 未定
  - LSA 五配置：Campus（AGX Orin 32/64GB+OS1-64+2–4 相机+双天线 RTK；LiDAR 10Hz/相机 15Hz/规划 10Hz/控制 50Hz/端到端 <200ms、ECU <50W）；Indoor（Orin+OSDome+LiDAR SLAM+AprilTag，无 GNSS）；High-Performance（x86+RTX 4090+OS2+OSDome+6–8相机+GNSS/SLAM 融合，150–450W）；Budget（Orin NX 16GB+OS0/OS1-32+1–2相机+单 GNSS）；Compact（Orin Nano/NX+OSDome+相机 SLAM）
- 前置：R1 参考设计总览与选型（/reference-design/）
- 官方引用：
  - https://docs.autoware.org/main/reference-design/
  - https://docs.autoware.org/main/reference-design/get-started/find-your-reference-design/
  - https://docs.autoware.org/main/reference-design/get-started/build-examples/
  - https://docs.autoware.org/main/reference-design/itri-bus/
  - https://docs.autoware.org/main/reference-design/get-started/AutoSDV/
  - https://docs.autoware.org/main/reference-design/get-started/Delivery/
  - https://docs.autoware.org/main/reference-design/get-started/GoKart/
  - https://docs.autoware.org/main/reference-design/get-started/RoboRacer/

#### R3 指标与参考硬件（Metrics & Reference Hardware）

- 路径：`/reference-design/metrics-hardware`
- 状态：已发布
- 一句话定位：Meta-info / Tech-info 0–5 分指标与参考硬件分类，用于横向比较平台。
- 本节精要 / 研究要点：
  - Meta-info 指标：openness、vehicle length、hardware/software requirements、automation level、sensors、maturity、availability 等
  - Tech-info 指标：payload、cost、communication、speed、disengagement distance、power consumption 等
  - 指标采用 0–5 分级，用于横向比较平台与参考设计
  - 参考硬件分类：传感器、LiDAR、雷达、相机、GNSS/IMU、计算单元、线控、远程驾驶、车辆平台
  - 已补齐 Meta-info 8 项（Openness、Vehicle length、Hardware/Software requirements、Automation level、Sensors、Maturity、Availability）与 Tech-info 6 项（Payload、Cost、Communication、Vehicle speed、Disengagement distance、Power consumption）0–5 定义；官方未定义 Payload 2–5/Communication 5，Vehicle speed 区间原文有重叠，Availability 4/5 原文同文
  - 参考硬件 11 类：AD 计算机、LiDAR、雷达、相机、热成像相机、IMU/AHRS/GNSS-INS、DBW、车辆平台、远程驾驶/急停、AD Sensor Kit、完整驱动清单；代表产品与规格已整理（如 TIER IV C1/C2/C3、Ouster OS1/OSDome、Smartmicro DRVEGRD、NovAtel/SBG/Applanix、Dataspeed/PACMod、LEO Drive/TIER IV ADK）
  - 硬件列表为社区贡献：有 ROS 2 驱动并经社区测试，但 AWF 不销售/不开发/不直接支持；热成像 FLIR ADK 无已测试 ROS 2 驱动，2.0.0 无专用热成像感知节点
- 前置：R1 参考设计总览与选型（/reference-design/）
- 官方引用：
  - https://docs.autoware.org/main/reference-design/metrics/
  - https://docs.autoware.org/main/reference-design/reference-hw/

### 数据集（Datasets，3 页）

官方合作数据集的下载、格式、回放与匿名化。

#### D1 数据集总览与使用方式（Datasets Overview）

- 路径：`/datasets/`
- 状态：已发布
- 一句话定位：官方合作数据集一览、格式与下载方式，以及如何在 Autoware 中回放。
- 本节精要 / 研究要点：
  - 官方合作数据集：Istanbul Open Dataset、Bus-ODD（ISUZU）、AutoCore.ai
  - 格式：ROS 2 bag、PCD 点云、PCAP、传感器原始数据与 topic 记录
  - 下载方式：Istanbul 使用 Google Drive；Bus-ODD 使用 AWS CLI；AutoCore.ai 直接下载 S3 zip
  - 下载后可在 Autoware 中回放；共享前可用匿名化工具处理隐私信息
  - 已明确回放边界：单独 `ros2 bag play` 与接入 `logging_simulator` 不同；数据集不保证自带 Lanelet2/点云地图或完整车辆接口；官方页面未统一声明许可证，本站不镜像
  - 页面接入 `DatasetCatalog`（默认 Istanbul）
- 前置：I1 安装总览与路线选择（/installation/）；S6 Rosbag 回放仿真（/simulation/rosbag-replay）
- 官方引用：
  - https://docs.autoware.org/main/datasets/
  - https://docs.autoware.org/main/datasets/data-anonymization/

#### D2 数据集详解与下载（Datasets Catalog & Download）

- 路径：`/datasets/catalog`
- 状态：已发布
- 一句话定位：Istanbul、Bus-ODD、AutoCore.ai 的传感器配置、topic、依赖与下载命令。
- 本节精要 / 研究要点：
  - Istanbul：Applanix POS LVX GNSS/INS + Hesai Pandar XT32；提供点云地图与 ROS 2 bag，以及 topic 列表和定位评测报告
  - Bus-ODD：VLP16、2×VLP32C、Applanix POS LV 120、3×Lucid Vision Triton 5.4MP；回放原始 Applanix 消息前需构建 applanix_msgs
  - Bus-ODD 整包约 10.9 GB；可用 aws s3 sync / ls 下载整包或单个 bag
  - AutoCore.ai：Ouster OS1-64 的 ROS 2 bag + pcap，约 553 MB
  - Istanbul 8 topic 表与官方消息说明：imu_raw 为 ENU 9 轴、odom 是 GeographicLib::LocalCartesian 起点相对位姿非轮速、gnss/fix 高度为 WGS84 椭球高；官方 topic 表 twist 命名与说明段不一致，需 `ros2 bag info` 核对
  - Bus-ODD S3 片段：all-sensors-bag1..6_compressed、driving_20/30_kmh；需 source applanix_ws 与 Autoware Universe；AutoCore 官方无 topic 表
  - 页面接入 `DatasetCatalog`（默认 Bus-ODD）
- 前置：D1 数据集总览与使用方式（/datasets/）
- 官方引用：
  - https://docs.autoware.org/main/datasets/

#### D3 数据匿名化与共享（Data Anonymization）

- 路径：`/datasets/anonymization`
- 状态：已发布
- 一句话定位：用 autoware_rosbag2_anonymizer 模糊图像中的隐私目标，再安全共享 bag。
- 本节精要 / 研究要点：
  - autoware_rosbag2_anonymizer 组合 GroundingDINO、OpenCLIP、SAM 2、YOLO 四个模型对图像目标模糊
  - 安装：clone 仓库、下载预训练权重、创建 venv 并 pip install；如用 mcap 先安装 rosbag2 storage mcap
  - 在 validation.json 配置 prompts，在 config/ 选择 unified model 或 YOLO 流程
  - 两种用法：统一模型直接匿名化；或先创建 YOLO 数据集/训练/验证，再做匿名化
  - 已补齐安装（5 个权重/配置、venv、mcap 依赖）、prompts JSON（should_inside）、五类 config 关键差异、Option 2 五步命令（含 split-dataset 与人工补标）、validation、CUDA OOM/处理慢/自定义消息排障、共享边界与三条 BibTeX；匿名化仅处理检测到的图像目标，不是全面脱敏
- 前置：D1 数据集总览与使用方式（/datasets/）
- 官方引用：
  - https://docs.autoware.org/main/datasets/data-anonymization/

### 知识索引（Knowledge，6 页）

知识图谱、学习路线、官方映射、术语与命令速查。

#### H1 首页总览（Home）

- 路径：`/`
- 状态：已发布
- 一句话定位：六个方向与知识索引的总入口：先定位，再选路线，最后进入页面。
- 本节精要 / 研究要点：
  - 6 个方向：架构设计、安装、仿真、教程、参考设计、数据集
  - 4 条学习路线：快速跑通、架构理解、实车集成、数据与模型
  - 每页顶部有「本节精要」，文末保留官方原文引用
  - 本站是学习整理站点，不取代官方文档，以官方原文为准
- 官方引用：
  - https://docs.autoware.org/main/

#### K1 知识图谱与六方向精要（Knowledge Graph & Summaries）

- 路径：`/knowledge/`
- 状态：已发布
- 一句话定位：把全部页面节点连成可筛选、可搜索、可拖拽的交互知识图谱，并给出六方向精要总结。
- 本节精要 / 研究要点：
  - 覆盖 6 个方向与知识索引全部页面；节点按方向着色并带前置依赖边
  - 支持方向筛选、搜索高亮、拖拽、缩放、重置与点击跳转；手机端提供列表视图
  - 图谱下方按六方向汇总核心要点与必读页面
  - 图谱只表达学习关系；具体事实以各页的官方引用为准
  - 已新增 `docs/.vitepress/data/published.ts` 发布集合并接入 KnowledgeGraph：41 个规划节点中未发布页面（K2–K5）显示虚线“待发布”、禁用跳转；列表卡片同样禁用；发布后只需更新发布集合
  - 修复 1440px 下图谱越界被侧栏遮挡：viewBox 缩为 1050×900、COL_GAP 136、NODE_W 150 并移除超宽 CSS；K1 手机默认列表视图正常
  - 六方向精要卡片（每方向 4 要点 + 必读页面）、读图说明、学习规划表与误区已交付；已注册 KnowledgeGraph 主题组件
  - K2–K5 发布后发布集合已包含全部 41 页，图谱 41 节点全部可跳转、无待发布节点；CK1 增强搜索（含 keyPoints）、详情邻接（前置/后续链接）与空结果提示；K1 新增 PageIndex 全站页面索引（CK4）
- 前置：H1 首页总览（/）
- 官方引用：
  - https://docs.autoware.org/main/

#### K2 学习路线（Learning Roadmap）

- 路径：`/knowledge/roadmap`
- 状态：已发布
- 一句话定位：4 条按目标划分的学习路线：每条含阶段目标、必读页面与过关检查点。
- 本节精要 / 研究要点：
  - 4 条路线：快速跑通、架构理解、实车集成、数据与模型
  - 每条路线包含阶段目标、必读页面与过关检查点
  - 按目标选一条路线走完，不必从第一页线性读到最后
  - 路线中的页面都可回到文末官方原文深入核对
  - 已交付：路线选择表、路线关系图、四条路线 4/3/4/4 阶段表（目标/必读页面/过关检查点）、自测方式、完成标志与误区；所有阶段页面均已发布可跳转
- 前置：K1 知识图谱与六方向精要（/knowledge/）
- 官方引用：
  - https://docs.autoware.org/main/

#### K3 官方文档全景索引（Official Documentation Index）

- 路径：`/knowledge/official-index`
- 状态：已发布
- 一句话定位：官方 6 个方向与 Home / Contributing / Community 到本站页面的映射表。
- 本节精要 / 研究要点：
  - 把官方 6 个方向以及 Home / Contributing / Community 映射到本站页面
  - 每条标注官方 URL、必掌握要点与优先级（必读/选读/查阅）
  - 适合查漏补缺，或判断某个主题在官方文档中的原文位置
  - 遇到与官方不一致时，以官方链接原文为准
  - 已交付 `OfficialIndex` 组件（33 条映射：必读 14/选读 8/查阅 11；方向/优先级/关键词筛选、重置、官方 URL 外链、本站页面映射、空结果）；页面补充九个官方入口说明、筛选技巧与本站/官方关系
- 前置：K1 知识图谱与六方向精要（/knowledge/）
- 官方引用：
  - https://docs.autoware.org/main/

#### K4 术语速查表（Glossary）

- 路径：`/knowledge/glossary`
- 状态：已发布
- 一句话定位：80+ Autoware / ROS 2 中英术语，按主题分组并支持搜索与跳转。
- 本节精要 / 研究要点：
  - 80+ Autoware / ROS 2 中英术语，按主题分组
  - 覆盖 Core/Universe/Index、microautonomy、Generator/Selector、AD API、Lanelet2、PCD、EKF、NDT、MRM、TRL、ODD、PoV/LSA、E2E、rosbag、MCAP、AWSIM 等
  - 支持关键词搜索、分组筛选，并可跳转到相关页面
  - 术语解释为学习整理；规范定义以官方文档与标准为准
  - 实际数据 133 条术语分 8 组：ROS 2 基础 24、架构与仓库 20、组件与算法 19、安装与工具 17、实车集成 17、仿真 9、数据与模型 12、参考设计与指标 15
  - 已交付 `GlossaryTable`（搜索/分组计数/重置/清空/空结果/相关页面跳转）；页面补充搜索技巧、易混术语速记（Core/Universe/Index、NDT/EKF、MRM/AEB、PoV/LSA/Off-road 等）
- 前置：H1 首页总览（/）
- 官方引用：
  - https://docs.autoware.org/main/

#### K5 命令与场景速查卡（Commands & Scenarios Cheatsheet）

- 路径：`/knowledge/cheatsheet`
- 状态：已发布
- 一句话定位：把安装、仿真、教程、数据集与排障中的高频命令集中成可复制速查卡。
- 本节精要 / 研究要点：
  - 按方向分组的可复制命令与要点：安装、仿真、教程、数据集、验收与排障
  - 涵盖 vcs/rosdep/colcon、三类 launch、ros2 bag play、S3/Drive 下载、匿名化等高频操作
  - 命令注明执行目录与 source 前提；保留官方原始写法
  - 命令参数以官方文档与对应页面引用为准
  - 已交付分组命令：使用前检查、Docker/源码/Core/artifacts（含 --skip-tags nvidia）、三类 launch、API 服务、RViz 快捷键与场景表、描述包/实车启动/分片点云/vcs/colcon graph/rqt、applanix_msgs/AWS CLI、AutoCore、匿名化与 controller/PlotJuggler；附排障入口表
- 前置：I1 安装总览与路线选择（/installation/）；T1 教程总览与阅读地图（/tutorials/）
- 官方引用：
  - https://docs.autoware.org/main/

## 4. 场景研究笔记

### 快捷键

| 按键 | 动作 |
|---|---|
| `P` | 2D Pose Estimate：设置初始位姿 |
| `G` | 2D Goal Pose：设置目标位姿 |
| `R` | 2D Rough Goal Pose：设置可调整目标，便于靠边等行为 |
| `Shift + 右键` | 添加交互式假车/假人 |
| `Alt + 右键` | 删除交互式假车/假人 |
| `右键按住拖拽` | 移动交互式假车/假人 |

### 泊车（Parking，基础）

- 所属页面：`/simulation/planning/basic-scenarios`
- 地图：sample-map-planning
- 摘要：车辆沿车道驶入停车场，随后从 LaneDriving 切换到 Parking，由自由空间规划完成泊入。
- 步骤：
  1. 用 sample map 启动 planning_simulator.launch.xml
  2. 在停车场旁的车道上设置初始位姿（P 键）
  3. 在停车位内设置目标位姿（G 键），用箭头指定泊入朝向
  4. 按 Auto 按钮：车辆沿车道进入停车场并停下，场景切换到 Parking 后规划并执行泊入（含倒车换挡）
- 要点 / 坑：
  - Parking 场景默认启用；可通过 planning 配置预设的 launch_parking_module 开关
  - 样例地图中有 1 个停车场、5 个车位；泊车路径可由服务示例中的 autoware_freespace_planner 生成
  - 路径包含倒车段时车辆会先停车换挡再倒车

### 靠边驶出 / 靠边停车（Pull Out / Pull Over，基础）

- 所属页面：`/simulation/planning/basic-scenarios`
- 地图：sample-map-planning
- 摘要：从路肩汇入车道（pull out）或从车道驶向路肩停车（pull over），由 start/goal planner 规划路径。
- 步骤：
  1. 用 sample map 启动 planning_simulator.launch.xml
  2. Pull out：把初始位姿放在路肩并朝车道方向，目标位姿设在车道前方，按 Auto
  3. Pull over：把初始位姿放在路肩前的车道，目标位姿设在路肩，按 Auto
  4. 观察 start planner / goal planner 生成的路径与车辆行为
- 要点 / 坑：
  - start planner 只在车辆停于路肩时运行；初始位姿在车道中央不会触发
  - 用 2D Rough Goal Pose（R 键）可让目标保持可调整，便于 goal planner 完成靠边

### 变道（Lane Change，基础）

- 所属页面：`/simulation/planning/basic-scenarios`
- 地图：nishishinjuku_autoware_map
- 摘要：在相邻车道设置初始与目标位姿，让规划器生成并执行变道路径。
- 步骤：
  1. 下载并解压 Nishishinjuku 地图到 ~/autoware_data/maps/nishishinjuku_autoware_map
  2. 用该地图启动 planning_simulator.launch.xml（sample_vehicle + sample_sensor_kit）
  3. 在相邻车道分别设置初始位姿与目标位姿（P / G）
  4. 按 Auto，车辆沿规划路径完成变道
- 要点 / 坑：
  - 变道场景使用 Nishishinjuku 地图，不是 sample-map-planning
  - 地图下载地址与解压命令见官方 lane-change 页面；后续人行横道场景也使用该地图

### 放置假车 / 假人（Placing Dummy Objects，进阶）

- 所属页面：`/simulation/planning/advanced-scenarios`
- 地图：sample-map-planning / nishishinjuku_autoware_map
- 摘要：在 RViz 中放置假车、假人或公交车，构造障碍物与交互测试场景。
- 步骤：
  1. 点击工具栏的 2D Dummy Car 或 2D Dummy Pedestrian
  2. 在地图上点击并拖拽设置目标位姿
  3. 在 Tool Properties 的 2D Dummy Car/Pedestrian 面板设置速度
  4. 需要交互操作时，在 Tool Properties 中勾选 Interactive，再用右键快捷操作
- 要点 / 坑：
  - 修改 velocity 只影响之后新放置的对象，已有对象速度不变
  - 点击工具栏 Delete All Objects，再点击三维视图空白处即可清空全部假对象
  - 交互模式默认关闭：在对应 Dummy 工具的 Tool Properties 中勾选 Interactive

### 避障（Avoidance，进阶）

- 所属页面：`/simulation/planning/advanced-scenarios`
- 地图：sample-map-planning
- 摘要：在车道边放置静止公交车，车辆向旁侧偏移绕过障碍后再回到车道中心。
- 步骤：
  1. 用 sample map 启动 planning simulator，并在同一车道设置初始位姿与目标位姿
  2. 选择 2D Dummy Bus，在自车与目标之间的路边点击拖拽放置公交车，方向与车道一致
  3. 按 Auto，车辆按新路径绕过公交车
- 要点 / 坑：
  - 公交车要放在靠近车道边缘、不要放在车道中央或路口，速度保持 0
  - 若用 2D Dummy Car，需先把默认速度 3 m/s 改为 0；避障模块只避让判定为静止的车辆
  - 目标位于车道中央时会被判为模糊目标，车辆会停在后方等待操作者确认

### 红绿灯识别（Traffic Light，进阶）

- 所属页面：`/simulation/planning/advanced-scenarios`
- 地图：sample-map-planning / nishishinjuku_autoware_map
- 摘要：规划仿真默认不运行红绿灯识别，通过 TrafficLightPublishPanel 手动设置与更新信号灯状态。
- 步骤：
  1. 在 RViz 的 Map > Lanelet2VectorMap > Namespaces 中勾选 traffic_light_id，并双击 Map 刷新显示
  2. 通过 Panels > Add new panel 添加 tier4_traffic_light_rviz_plugin/TrafficLightPublishPanel
  3. 在面板设置信号灯 ID 与颜色，点击 SET，再点击 PUBLISH 发布给仿真器
  4. 要更新颜色时选择新颜色并再次 SET；要移除设置则点击 RESET
- 要点 / 坑：
  - 默认 dummy_traffic_light_mode 为 empty，会发布空信号列表，因此所有红绿灯被当作绿灯
  - planning simulator 不会运行真实红绿灯识别；该面板发布在 /perception/traffic_light_recognition/traffic_signals
  - 其他模式：standalone 循环绿黄红；fixed 固定为 fixed_color（默认红色）

### 人行横道（Crosswalk，进阶）

- 所属页面：`/simulation/planning/advanced-scenarios`
- 地图：nishishinjuku_autoware_map
- 摘要：验证车辆在有人行横道行人或红灯时减速停车、等待后恢复通行的行为。
- 步骤：
  1. 使用 Nishishinjuku 地图启动 planning simulator，并设置穿过人行横道的初始/目标位姿
  2. 推荐放置交互式假行人（Interactive Dummy Pedestrian），将其放在人行横道上
  3. 按 Auto：无信号灯人行横道有人时会减速停下，等待数秒后继续通行
  4. 有信号灯时同时评估信号灯与行人：红灯停下；红灯下有行人会继续停；转绿后通行
- 要点 / 坑：
  - 交互式假行人支持右键拖拽移动、Shift+右键添加、Alt+右键删除
  - 人行横道模块同时评估行人/物体与关联信号灯状态；信号灯与行人原因会共同作用于停车
  - 该场景依赖 Nishishinjuku 地图，与变道场景共用同一张图

## 5. 数据集调研

### 伊斯坦布尔开放数据集（Istanbul Open Dataset）

- 所属页面：`/datasets/catalog`
- 传感器：Applanix POS LVX GNSS/INS System；Hesai Pandar XT32 LiDAR
- 内容：点云地图：完整点云、角点特征点云、面特征点云（0.2 m / 0.5 m 体素降采样）；ROS 2 bag（与建图数据同步采集）；原始数据：PCAP 点云与 GNSS/INS txt；传感器标定与 /tf_static
- 格式：PCD / ROS 2 bag / PCAP
- 大小：以 Google Drive 实际文件为准
- 下载：
  - 点云地图（Google Drive）：https://drive.google.com/drive/folders/1_jiQod4lO6-V2NDEr3d-M3XF_Nqmc0Xf?usp=drive_link
  - ROS 2 bag（Google Drive）：https://drive.google.com/drive/folders/17zXiBeYlM90gQ5hV6EAWaoBTnNFoVPML?usp=drive_link
  - 原始采集数据（Google Drive）：https://drive.google.com/drive/folders/1HmWYkxF5XvVCR27R8W7ZqO7An4HlJ6lD?usp=drive_link
- 回放与注意：
  - 路线覆盖 Galata Bridge、Eurasia Tunnel、Bosphorus Bridge 等城市与高速路段
  - 关键 topic 含 /pandar_points、/applanix/lvx_client/*、/tf_static、/clock 等
  - 定位性能评测报告见官方讨论区：https://github.com/orgs/autowarefoundation/discussions/5135
- 官方文档：https://docs.autoware.org/main/datasets/

### Bus-ODD 数据集（ISUZU 巴士）（Bus-ODD (ISUZU bus) Dataset）

- 所属页面：`/datasets/catalog`
- 传感器：1 × Velodyne VLP16；2 × Velodyne VLP32C；Applanix POS LV 120 GNSS/INS；3 × Lucid Vision Triton 5.4MP 相机（左、右、前）；车辆状态报告
- 内容：多段压缩 ROS 2 bag（all-sensors-bag1..6，以及 20 km/h、30 km/h 行驶片段）；传感器静态变换 /tf；Applanix 原始消息：NavigationPerformanceGsof50、NavigationSolutionGsof49
- 格式：ROS 2 bag（压缩） / applanix_msgs
- 大小：整包约 10.9 GB
- 下载：
  - 整包下载（AWS CLI）：s3://autoware-files/recordings/bags/2022-08-22_leo_drive_isuzu_bags/（aws s3 sync <url> ./2022-08-22_leo_drive_isuzu_bags --no-sign-request）
  - 查看文件列表：s3://autoware-files/recordings/bags/2022-08-22_leo_drive_isuzu_bags/（aws s3 ls <url> --no-sign-request）
- 回放与注意：
  - 回放 Applanix 原始消息前，需要 clone autowarefoundation/applanix 并 colcon build --packages-select applanix_msgs
  - 还需 source Autoware Universe 工作空间，再 source ~/applanix_ws/install/setup.bash
  - 可只下载单个 bag：aws s3 sync s3://autoware-files/recordings/bags/2022-08-22_leo_drive_isuzu_bags/all-sensors-bag1_compressed/ ./all-sensors-bag1_compressed --no-sign-request
- 官方文档：https://docs.autoware.org/main/datasets/

### AutoCore.ai 激光雷达数据集（AutoCore.ai LiDAR Dataset）

- 所属页面：`/datasets/catalog`
- 传感器：Ouster OS1-64 LiDAR
- 内容：ROS 2 bag 文件；同一时段采集的 PCAP 文件（两者时长略有差异）
- 格式：ROS 2 bag / PCAP
- 大小：约 553 MB
- 下载：
  - 直接下载 zip（S3）：https://autoware-files.s3.us-west-2.amazonaws.com/recordings/bags/Lidar_Data_220414_bag_pcap.zip
- 回放与注意：
  - 数据背景见 autoware_universe#562 讨论：https://github.com/autowarefoundation/autoware_universe/issues/562#issuecomment-1102662448
  - 下载后解压即可获得 bag 与 pcap，可用 Autoware rosbag 回放流程测试
- 官方文档：https://docs.autoware.org/main/datasets/

## 6. 术语整理

### ROS 2 基础（24 条）

| 英文 | 中文 | 解释 | 相关页面 |
|---|---|---|---|
| ROS 2 | 机器人操作系统 2 | Autoware 所依赖的机器人中间件与工具生态，提供话题、服务、动作、参数、launch 与构建体系。 | — |
| ROS 2 Humble | Humble Hawksbill | Ubuntu 22.04 对应的 ROS 2 LTS 发行版，是 Autoware 2.0.0 官方支持的平台之一。 | `/installation/` |
| ROS 2 Jazzy | Jazzy Jalisco | Ubuntu 24.04 对应的 ROS 2 LTS 发行版，Autoware 2.0.0 同时支持 Humble 与 Jazzy。 | `/installation/` |
| DDS | 数据分发服务 | 提供分布式发现、发布/订阅与 QoS 的中间件标准，ROS 2 通过 RMW 使用它。 | `/architecture/interfaces` |
| RMW | ROS 中间件抽象接口 | 隔离 ROS 上层与具体 DDS 实现的接口层，可用 RMW_IMPLEMENTATION 选择实现。 | — |
| CycloneDDS | Cyclone DDS | 一种常用的 DDS 实现，Autoware 文档提供对应的网络与多播配置。 | `/installation/settings` |
| Zenoh | Zenoh 中间件 | Autoware 支持的可选通信中间件，配置方法见开发者网络设置与 Zenoh 设置。 | `/installation/settings` |
| QoS | 服务质量 | 一组通信策略（可靠性、持久性等）的组合；收发双方必须兼容才能通信。 | — |
| Topic | 话题 | 发布/订阅式的单向数据流；Autoware 的流式数据与通知类接口多基于 Topic。 | `/architecture/interfaces` |
| Service | 服务 | 请求-响应式通信，对应 Autoware 接口设计中的 Function Call。 | `/architecture/interfaces` |
| Action | 动作 | 带目标、反馈和结果的长耗时远程调用，可用于需要过程反馈的任务。 | — |
| Parameter | 参数 | 绑定到节点的运行时配置项；Autoware 的 launch 与各模块调参大量使用参数。 | — |
| Launch file | 启动文件 | 描述要启动的节点、参数、命名空间与重映射的配置；Autoware 以 launch.xml 组织系统。 | `/architecture/launch-runtime` |
| rosbag2 | ROS 2 录包/回放 | 记录与回放 ROS 2 话题数据的工具与格式，数据集与 Rosbag 回放仿真都依赖它。 | `/simulation/rosbag-replay` |
| MCAP | MCAP 录包格式 | rosbag2 支持的一种存储格式；匿名化工具可通过安装 rosbag2 storage mcap 处理 MCAP。 | `/datasets/anonymization` |
| ROS_DOMAIN_ID | ROS 域 ID | 用于隔离 DDS 通信域的整数标识，同一域内的节点才能互相发现。 | — |
| tf2 | 坐标变换库 | 管理坐标系与时间戳变换的 ROS 2 库；Autoware 的传感器标定与定位依赖它。 | — |
| RViz | ROS 可视化工具 | 三维可视化工具，用于显示地图、点云、感知结果、规划轨迹并设置初始/目标位姿。 | `/simulation/planning/lane-driving` |
| rqt | ROS Qt 工具箱 | 以插件方式查看话题、节点、参数、日志与 TF 等运行状态的图形工具。 | `/tutorials/dev-debug` |
| colcon | colcon 多包构建工具 | 按依赖顺序构建多个 ROS 2 包的元构建工具，Autoware 源码安装与自定义开发都使用它。 | `/installation/source` |
| rosdep | 依赖安装工具 | 根据 package.xml 中的依赖声明安装系统依赖的工具。 | `/installation/source` |
| vcstool | vcs 多仓库管理工具 | 按 .repos 文件批量拉取与更新多个 Git 仓库的工具（vcs import / vcs pull）。 | `/installation/source` |
| ament_cmake | ament CMake 构建体系 | ROS 2 的 CMake 扩展与包约定，用于构建、测试和安装 C++ 包。 | — |
| package.xml | ROS 包清单 | 声明包名、版本、依赖与构建类型的 XML 文件，由 rosdep 与 colcon 读取。 | — |

### 架构与仓库（20 条）

| 英文 | 中文 | 解释 | 相关页面 |
|---|---|---|---|
| Autoware | Autoware 自动驾驶软件栈 | 开源自动驾驶软件平台，以 microautonomy 理念由大量可替换组件组成，使用 ROS 2 通信。 | `/architecture/` |
| microautonomy | 微自治架构 | 把自动驾驶拆成许多有清晰输入输出的可替换小能力，再按车型/用例组合。 | `/architecture/concepts-repos` |
| Autoware Core | Autoware Core 质量基线 | 由 Autoware Foundation 维护、测试与版本发布要求更严格的基础包集合。 | `/installation/core` |
| Autoware Universe | Autoware 社区扩展集合 | 包含完整 Autoware 栈与第三方包的社区扩展集合；依赖 Core，Core 不反向依赖 Universe。 | `/installation/docker` |
| Autoware Index | Autoware 社区扩展包注册表 | 登记社区 ROS 2 包与参考设计的索引，可用 aw-index-cli 生成 .repos 引入源码工作空间。 | `/installation/settings` |
| autoware_launch | Autoware 启动配置仓库 | 提供 planning_simulator / logging_simulator / e2e_simulator 等启动配置及样例车辆与传感包。 | `/architecture/launch-runtime` |
| autoware_data | Autoware 数据目录 | 默认的数据与模型根目录 ~/autoware_data，包含 maps、ml_models 等子目录。 | `/installation/artifacts` |
| Generator | 轨迹生成器 | 架构 2.0 中生成候选轨迹的模块；2.0.0 通过 planning_setting 选择单一生成器。 | `/architecture/architecture-v2` |
| Selector | 轨迹选择器 | 架构 2.0 中评估候选轨迹并挑选的模块；在 Autoware 2.0.0 中尚未运行。 | `/architecture/architecture-v2` |
| Architecture 1.0 | Autoware 架构 1.0 | 以 Sensing、Map、Localization、Perception、Planning、Control、Vehicle 等组件栈描述的架构。 | `/architecture/` |
| Architecture 2.0 | Autoware 架构 2.0 | 引入 Generator–Selector 与 AI/E2E 组件的下一代架构方向，2026 年仍在演进。 | `/architecture/architecture-v2` |
| AD API | 自动驾驶外部应用接口 | Autoware 对外部应用（FMS、HMI 等）提供的稳定接口，路径通常以 /api 开头。 | `/architecture/interfaces` |
| Component interface | 组件接口 | Autoware 内部组件之间通信的接口规范，例如 /planning/route、/control/command/control_cmd。 | `/architecture/interfaces` |
| Function Call | 函数调用通信方式 | 需要立即得到结果的请求-响应通信，ROS 实现为 Service，可选 HTTP。 | `/architecture/interfaces` |
| Notification | 通知通信方式 | 事件变化通知，ROS 实现为 reliable + transient_local 的 Topic，可选 MQTT 保留消息。 | `/architecture/interfaces` |
| Reliable Stream | 可靠流通信方式 | 期望数据不丢失的连续数据流，ROS 实现为 reliable + volatile 的 Topic。 | `/architecture/interfaces` |
| Realtime Stream | 实时流通信方式 | 优先低延迟与最新数据的流，ROS 实现为 best_effort + volatile 的 Topic。 | `/architecture/interfaces` |
| Lanelet2 | Lanelet2 高精矢量地图格式 | Autoware 使用的矢量地图格式，以 lanelet、regulatory element 等元素描述道路与规则。 | `/tutorials/integration/maps` |
| PCD | 点云数据文件格式 | 常用于保存点云地图的文件格式（.pcd），由 SLAM 或点云处理工具生成。 | `/tutorials/integration/maps` |
| PointCloud2 | ROS 点云消息类型 | sensor_msgs/msg/PointCloud2，ROS 2 中传递三维点云的标准消息类型。 | — |

### 组件与算法（19 条）

| 英文 | 中文 | 解释 | 相关页面 |
|---|---|---|---|
| Sensing | 传感组件 | 接收 LiDAR、相机、雷达、GNSS/INS 等传感器原始数据并输出标准化消息。 | `/architecture/components-environment` |
| Map | 地图组件 | 加载 Lanelet2 矢量地图、PCD 点云与投影信息，为定位与规划提供地图数据。 | `/architecture/components-environment` |
| Localization | 定位组件 | 融合 GNSS/INS、LiDAR/相机匹配等估计车辆位姿与速度。 | `/architecture/components-environment` |
| Perception | 感知组件 | 处理传感器数据，输出目标识别、障碍物分割与红绿灯状态等结果。 | `/architecture/components-environment` |
| Planning | 规划组件 | 分为 mission / behavior / motion / validation 等层次，输出行驶轨迹与速度。 | `/architecture/components-planning` |
| Control | 控制组件 | 跟踪规划轨迹并生成车辆控制命令，包含轨迹跟踪、挡位决策与命令门控等。 | `/architecture/components-planning` |
| Vehicle Interface | 车辆接口 | 连接 Autoware 与线控底盘的组件/包：接收控制命令驱动车辆并回报车辆状态。 | `/tutorials/integration/vehicle-interface` |
| Vehicle Command Gate | 车辆命令门控 | 控制组件中的安全门控模块，在控制命令发往车辆前进行限幅与模式检查。 | `/architecture/components-planning` |
| MRM | 最小风险机动 | Minimal Risk Maneuver：系统失效或超出 ODD 时执行的安全停车/减速等动作。 | `/architecture/components-planning` |
| Operation Mode | 运行模式 | 车辆运行状态（如自动驾驶/手动/停止），通过 AD API 切换与查询。 | `/architecture/components-planning` |
| Behavior Planner | 行为规划器 | 规划层中负责车道保持、变道、靠边、避障等行为决策的部分。 | `/architecture/components-planning` |
| Motion Planner | 运动规划器 | 根据行为目标生成可行轨迹与速度曲线，供控制组件跟踪。 | `/architecture/components-planning` |
| EKF | 扩展卡尔曼滤波 | 用于融合多传感器定位结果的非线性状态估计算法。 | `/architecture/components-environment` |
| NDT | 正态分布变换配准 | 常见的 LiDAR 点云配准与定位算法，用于将当前点云与地图匹配。 | `/architecture/components-environment` |
| Diffusion Planner | 扩散模型规划器 | 架构 2.0 中基于扩散模型的轨迹生成器，可通过 planning_setting 选择。 | `/architecture/architecture-v2` |
| tensorrt_vad | TensorRT VAD 模型 | Autoware 中基于 TensorRT 的视觉端到端/VAD 相关模型组件，属于 AI 感知与规划方向。 | `/architecture/architecture-v2` |
| Vision Pilot | 视觉主导的参考设计 | PoV 参考设计路线中的单相机到多传感器方案，面向 L2+/2++，逐步走向 Vision Drive L4。 | `/reference-design/guidelines` |
| CenterPoint | CenterPoint 3D 目标检测 | 基于点云的 3D 目标检测模型，Autoware 教程提供使用自有数据训练的流程。 | `/tutorials/ml-models` |
| YOLOX | YOLOX 目标检测模型 | Anchor-free 目标检测模型，Autoware 用于红绿灯细检测训练与部署。 | `/tutorials/ml-models` |

### 安装与工具（17 条）

| 英文 | 中文 | 解释 | 相关页面 |
|---|---|---|---|
| Ansible | Ansible 自动化配置工具 | Autoware 安装脚本用它自动安装依赖、配置环境与下载数据（按 tags 选择任务）。 | `/installation/docker` |
| GHCR | GitHub Container Registry | Autoware 发布预构建容器镜像的仓库，镜像 tag 含发行版与版本号。 | `/installation/docker` |
| Docker Compose | Docker 编排工具 | 用 YAML 定义多容器服务，Autoware 提供 demo、devel、basic 等 Compose 示例。 | `/installation/docker` |
| NVIDIA Container Toolkit | NVIDIA 容器工具集 | 让容器访问宿主 NVIDIA GPU 的运行时支持，是 GPU 版 Autoware Docker 的前置。 | `/installation/docker` |
| CUDA | NVIDIA GPU 计算平台 | NVIDIA GPU 并行计算接口；无 CUDA 时可使用 CPU 版本的检测器与红绿灯识别。 | `/tutorials/dev-debug` |
| TensorRT | NVIDIA 推理优化库 | 用于加速神经网络推理的 NVIDIA 库，Autoware 的 TensorRT 模型依赖它。 | `/installation/artifacts` |
| Open AD Kit | 开放自动驾驶工具包 | 面向自动驾驶的容器化部署与集成参考（SOAFEE Blueprint），Autoware 文档给出入口。 | `/installation/settings` |
| autoware_tools | Autoware 辅助工具集 | 不参与运行时但用于基准测试、调试、调参、标定与地图工作的工具仓库。 | `/installation/settings` |
| Launch GUI | Autoware Launch 图形界面 | 用于启动与监控 Autoware 仿真、切换 Profile 与调整参数的图形工具。 | `/simulation/launch-gui` |
| Colcon Dashboard | Colcon 构建仪表盘 | 查看 colcon 构建过程与结果的可视化工具，减少多包构建排障成本。 | `/installation/settings` |
| ccache | C/C++ 编译缓存 | 缓存编译中间产物以加速重复构建，Autoware 源码构建与 colcon 进阶中常用。 | `/installation/source` |
| clang-tidy | C++ 静态检查工具 | 分析 C++ 代码并修复常见问题的静态检查器，可接入 ROS 2 包。 | `/tutorials/dev-debug` |
| gdb | GNU 调试器 | C/C++ 进程调试工具，可用于跟踪 Autoware 节点崩溃或异常。 | `/tutorials/dev-debug` |
| ros2doctor | ROS 2 自检工具 | 检查 ROS 2 环境、网络与配置问题的命令行诊断工具。 | `/tutorials/dev-debug` |
| ros2_graph | ROS 2 计算图可视化 | 生成 ROS 2 节点与话题连接图的工具，用于检查系统启动与话题连接。 | `/tutorials/dev-debug` |
| Hugging Face | 模型托管平台 | Autoware 2.0.0 下载 AI 模型的位置，模型按变体目录组织。 | `/installation/artifacts` |
| ONNX | 开放神经网络交换格式 | 跨框架的模型表示格式；Autoware 教程将训练好的模型转为 ONNX 后部署。 | `/tutorials/ml-models` |

### 仿真（9 条）

| 英文 | 中文 | 解释 | 相关页面 |
|---|---|---|---|
| Planning simulator | 规划仿真器 | 用 planning_simulator.launch.xml 启动，在简化车辆与传感模型下验证规划与控制逻辑。 | `/simulation/planning/lane-driving` |
| Logging simulator | 回放仿真器 | 用 logging_simulator.launch.xml 启动，配合 ros2 bag play 回放真实采集数据。 | `/simulation/rosbag-replay` |
| E2E simulator | 端到端仿真器 | 用 e2e_simulator.launch.xml 启动，配合 AWSIM 等数字孪生仿真器进行端到端测试。 | `/simulation/awsim` |
| AWSIM | 数字孪生自动驾驶仿真器 | Autoware 常用的数字孪生仿真器，可用 Shinjuku-Map 与 awsim_sensor_kit 进行 E2E 仿真。 | `/simulation/awsim` |
| CARLA | CARLA 开源自动驾驶仿真器 | 开源自动驾驶仿真器，Autoware 通过 autoware_carla_interface 连接；兼容性见官方时间线文档。 | — |
| scenario_simulator_v2 | 场景仿真器 v2 | 运行标准化场景测试与随机测试的仿真器；Autoware 2.0.0 对应 22.0.0 版本。 | `/simulation/scenario-eval` |
| driving_log_replayer_v2 | 行驶日志回放评测器 | 回放行驶日志并按场景评测 Autoware 行为的工具。 | `/simulation/scenario-eval` |
| ODD | 运行设计域 | Operational Design Domain：自动驾驶系统设计适用的道路、环境、速度与条件范围。 | `/reference-design/guidelines` |
| Autoware Evaluator | Autoware 评测工具 | 用于查看场景评测结果的工具，官方教程的评测研究页面有相关说明。 | `/simulation/scenario-eval` |

### 实车集成（17 条）

| 英文 | 中文 | 解释 | 相关页面 |
|---|---|---|---|
| Drive-by-wire | 线控底盘 | 通过电子信号控制转向、油门、制动与挡位的底盘接口，是实车集成的前置硬件。 | `/tutorials/integration/overview` |
| Ackermann | 阿克曼转向模型 | 车辆前后轮转向几何模型，Autoware 教程提供 Ackermann 底盘车辆接口实现指南。 | `/tutorials/integration/vehicle-interface` |
| Differential drive | 差速驱动 | 左右轮速度差实现转向的驱动形式，教程给出差速车型的车辆接口定制方法。 | `/tutorials/integration/vehicle-interface` |
| LiDAR | 激光雷达 | 通过激光测距获取三维点云的传感器，是 Autoware 定位、建图与感知的关键输入。 | `/tutorials/integration/vehicle-sensor` |
| GNSS | 全球导航卫星系统 | 提供全局位置与时间信息（如 GPS），常与 IMU/INS 组合进行定位。 | `/tutorials/integration/vehicle-sensor` |
| IMU | 惯性测量单元 | 测量加速度与角速度的传感器，可与 GNSS 融合提供高频位姿变化。 | `/tutorials/integration/vehicle-sensor` |
| INS | 惯性导航系统 | 组合 IMU 与 GNSS 等提供位置、姿态与速度的导航系统（如 Applanix）。 | `/tutorials/integration/vehicle-sensor` |
| Eagleye | Eagleye 定位组件 | Autoware 使用的低成本 GNSS/IMU 定位方法，教程提供 launch 集成入口。 | `/tutorials/integration/launch-tuning` |
| Extrinsic parameters | 外参 | 描述传感器相对于车辆或其他坐标系的安装位置与朝向，需要标定后写入模型。 | `/tutorials/integration/vehicle-sensor` |
| Intrinsic parameters | 内参 | 相机内部焦距、主点与畸变等参数，通过相机内参标定获得。 | `/tutorials/integration/vehicle-sensor` |
| URDF | 统一机器人描述格式 | 描述车辆与传感器的连杆、关节与几何关系的格式，用于描述模型与 TF。 | `/tutorials/integration/vehicle-sensor` |
| SLAM | 同步定位与建图 | 边移动边构建环境地图并估计自身位置的算法族，常用于制作点云地图。 | `/tutorials/integration/maps` |
| FAST-LIO | FAST-LIO 激光 SLAM | 基于 LiDAR/IMU 融合的 SLAM 方案之一，Autoware 建图文档对其进行比较与说明。 | `/tutorials/integration/maps` |
| LIO-SAM | LIO-SAM 激光惯性 SLAM | LiDAR-Inertial odometry/SLAM 方案之一，官方建图文档给出适用场景对比。 | `/tutorials/integration/maps` |
| UTM | 通用横轴墨卡托投影 | 将经纬度投影到平面坐标的坐标系，建图后常需从 UTM 转换到 MGRS。 | `/tutorials/integration/maps` |
| MGRS | 军用格网参考系统 | 基于 UTM 的格网坐标表示，Autoware 地图流程包含 UTM→MGRS 转换步骤。 | `/tutorials/integration/maps` |
| Vector Map Builder | 矢量地图制作工具 | 制作 Lanelet2 矢量地图（.osm）的工具，例如 TIER IV 的 Vector Map Builder。 | `/tutorials/integration/maps` |

### 数据与模型（12 条）

| 英文 | 中文 | 解释 | 相关页面 |
|---|---|---|---|
| Istanbul Open Dataset | 伊斯坦布尔开放数据集 | Leo Drive 采集的开放数据集：Applanix POS LVX + Hesai Pandar XT32，含点云地图与 ROS 2 bag。 | `/datasets/catalog` |
| Bus-ODD | 公交 ODD 数据集 | ISUZU 巴士数据集：VLP16、2×VLP32C、Applanix POS LV 120、3 个相机与车辆状态，约 10.9 GB。 | `/datasets/catalog` |
| AutoCore.ai dataset | AutoCore.ai 数据集 | Ouster OS1-64 LiDAR 的 ROS 2 bag 与 PCAP 数据，约 553 MB。 | `/datasets/catalog` |
| applanix_msgs | Applanix 消息包 | 回放 Bus-ODD 中 Applanix 原始消息前需要构建并 source 的消息包。 | `/datasets/catalog` |
| AWS CLI | AWS 命令行工具 | 用于从 S3 下载 Bus-ODD 数据（aws s3 sync / ls，--no-sign-request）。 | `/datasets/catalog` |
| PCAP | 数据包捕获文件 | 网络/传感器原始数据包记录格式，Istanbul 点云原始数据与 AutoCore.ai 数据包含 PCAP。 | `/datasets/catalog` |
| autoware_rosbag2_anonymizer | ROS 2 bag 匿名化工具 | 对 bag 图像中的目标进行模糊以保护隐私，再安全共享数据的工具。 | `/datasets/anonymization` |
| GroundingDINO | 开放词表目标检测模型 | 通过文本提示检测图像目标的模型，是匿名化工具组合模型的一部分。 | `/datasets/anonymization` |
| OpenCLIP | 开放视觉语言模型 | 用于验证检测结果与文本提示匹配程度的模型，在匿名化流程中过滤误检。 | `/datasets/anonymization` |
| SAM 2 | Segment Anything 2 | 分割一切模型第 2 代，用于在匿名化时生成目标掩码以精确模糊。 | `/datasets/anonymization` |
| YOLO | YOLO 目标检测系列 | 单阶段实时目标检测模型家族；匿名化工具使用 YOLO11x 模型辅助检测。 | `/datasets/anonymization` |
| Traffic light classifier | 红绿灯分类器 | 判断红绿灯颜色的神经网络模型，教程提供自有数据训练与 ONNX 部署流程。 | `/tutorials/ml-models` |

### 参考设计与指标（15 条）

| 英文 | 中文 | 解释 | 相关页面 |
|---|---|---|---|
| Reference Design | 参考设计 | Deployment Profile（车辆/环境/用例）+ Reference Software Stack（模块/模型/参数）的组合。 | `/reference-design/` |
| Deployment Profile | 部署配置画像 | 描述参考设计的车辆、运行环境与用例场景。 | `/reference-design/` |
| Reference Software Stack | 参考软件栈 | 列出参考设计使用的模块、模型版本与参数配置。 | `/reference-design/` |
| TRL | 技术就绪度等级 | Technology Readiness Level；文档用 TRL 6（指南）与 TRL 7+（接近生产）区分配置。 | `/reference-design/` |
| Meta-info | 元信息指标 | 描述平台开放度、车辆尺寸、软硬件要求、自动化等级、传感器、成熟度与可得性的 0–5 分指标。 | `/reference-design/metrics-hardware` |
| Tech-info | 技术信息指标 | 描述载荷、成本、通信、速度、接管距离、功耗等的 0–5 分指标。 | `/reference-design/metrics-hardware` |
| PoV | 私家车参考设计指南 | Privately Owned Vehicles 指南：面向高速场景，从 Vision Pilot L2+/2++ 走向 Vision Drive L4。 | `/reference-design/guidelines` |
| LSA | 低速自治参考设计指南 | Low Speed Autonomy 指南：面向园区/低速室内外场景，提供灵活底盘与硬件配置建议。 | `/reference-design/guidelines` |
| Off-road | 非道路参考设计指南 | 面向非道路车辆的指南，采用端到端基础模型、无图与 AI 使能。 | `/reference-design/guidelines` |
| RoboRacer | RoboRacer 赛车参考设计 | 面向室内赛道竞速与教育的 TRL-6 参考设计指南。 | `/reference-design/guidelines` |
| GoKart | GoKart 卡丁车参考设计 | 面向室外赛道竞速与开发的参考设计指南。 | `/reference-design/guidelines` |
| ITRI Bus | ITRI 公交示例平台 | 来自 Bus ODD 项目的公共道路公交示例平台。 | `/reference-design/guidelines` |
| AutoSDV | AutoSDV 教育平台 | 面向教育与研究的低成本 1/10 比例自动驾驶平台示例。 | `/reference-design/guidelines` |
| Delivery vehicle | 配送车概念参考设计 | 面向私人园区的配送车概念，采用对称车身与蟹行转向。 | `/reference-design/guidelines` |
| E2E | 端到端自动驾驶 | End-to-End：用统一模型从传感器输入直接学习规划/控制，如 Off-road 指南与 AI 规划方向。 | `/architecture/architecture-v2` |

## 7. 官方文档映射

| 方向 | 官方栏目 | 官方 URL | 要点 | 对应页面 ID | 优先级 |
|---|---|---|---|---|---|
| Home | 官方文档首页 | <https://docs.autoware.org/main/> | 官方文档总入口、Autoware 2.0 发布说明与全站导航。 | home | 必读 |
| Design | Design 总览 | <https://docs.autoware.org/main/design/> | Autoware 的架构原则、系统能力与设计文档入口。 | architecture-overview | 必读 |
| Design | Autoware concepts | <https://docs.autoware.org/main/design/autoware-concepts/> | microautonomy 与 Core/Universe/Index 仓库模型的核心概念。 | concepts-repos | 必读 |
| Design | Repository structure / repos files | <https://docs.autoware.org/main/design/repository-structure/> | 仓库结构与依赖关系，以及 .repos 文件如何固定版本。 | concepts-repos | 选读 |
| Design | Autoware Architecture v1 | <https://docs.autoware.org/main/design/autoware-architecture-v1/> | 以七栈组件描述 Autoware 1.0 架构与组件间关系。 | architecture-overview | 必读 |
| Design | Autoware Architecture v2 | <https://docs.autoware.org/main/design/autoware-architecture-v2/> | Generator–Selector 架构 2.0 的动机、数据流与路线图；2.0.0 中 Selector 尚未启用。 | architecture-v2 | 选读 |
| Design | Interfaces | <https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/> | 三类接口、四种通信方式、命名约定与数据结构约束。 | interfaces | 必读 |
| Design | Components（Sensing / Map / Localization / Perception / Planning / Control / Vehicle） | <https://docs.autoware.org/main/design/autoware-architecture-v1/components/sensing/> | 各组件职责、输入输出与参考实现。 | components-environment, components-planning | 必读 |
| Design | Node diagram | <https://docs.autoware.org/main/design/autoware-architecture-v1/node-diagram/> | 运行时的节点装配与数据流图入口。 | launch-runtime | 查阅 |
| Installation | Installation | <https://docs.autoware.org/main/installation/> | 官方支持平台、硬件要求、安装路线与扩展包入口。 | installation-overview | 必读 |
| Installation | Docker installation | <https://docs.autoware.org/main/installation/autoware/docker-installation/> | Universe Docker 镜像、Ansible 安装、quick start 与 Compose 示例。 | docker-installation | 必读 |
| Installation | Source installation | <https://docs.autoware.org/main/installation/autoware/source-installation/> | Universe 源码构建、依赖安装、vcs/rosdep/colcon 与数据下载。 | source-installation, artifacts | 选读 |
| Installation | Autoware Core installation | <https://docs.autoware.org/main/installation/autoware/core-docker-installation/> | Core 的 Docker、源码与 Debian 安装方式。 | core-installation | 查阅 |
| Installation | Autoware Index | <https://docs.autoware.org/main/installation/autoware/autoware-index/> | 用社区扩展包注册表与 aw-index-cli 获取额外包。 | settings-tools, concepts-repos | 查阅 |
| Installation | Additional settings & Related tools | <https://docs.autoware.org/main/installation/additional-settings-for-developers/> | 网络/DDS/Zenoh、console 设置、autoware_tools、仿真器与标定工具。 | settings-tools | 查阅 |
| Simulation | Simulation 总览 | <https://docs.autoware.org/main/simulation/> | 规划仿真、Rosbag 回放、数字孪生与场景评测入口。 | simulation-overview | 必读 |
| Simulation | Planning simulation | <https://docs.autoware.org/main/simulation/planning-simulation/> | 规划仿真主流程、基础/进阶场景与 Launch GUI。 | lane-driving, basic-scenarios, advanced-scenarios, launch-gui | 必读 |
| Simulation | Rosbag replay simulation | <https://docs.autoware.org/main/simulation/rosbag-replay-simulation/> | 用 logging simulator 与 ros2 bag play 回放真实数据。 | rosbag-replay | 选读 |
| Simulation | Digital twin simulation（AWSIM 等） | <https://docs.autoware.org/main/simulation/digital-twin-simulation/awsim-tutorial/> | AWSIM 教程、兼容性测试与其他数字孪生仿真器入口。 | awsim | 选读 |
| Simulation | Scenario simulation | <https://docs.autoware.org/main/simulation/scenario-simulation/scenario-simulator/installation/> | scenario_simulator_v2 与 driving_log_replayer_v2 的构建与场景测试。 | scenario-eval | 查阅 |
| Simulation | Evaluation | <https://docs.autoware.org/main/simulation/evaluation/> | 仿真评测方法与评测工具入口。 | scenario-eval | 查阅 |
| Tutorials | Tutorials | <https://docs.autoware.org/main/tutorials/> | 教程三部分：实车集成、模型训练、其他开发调试与评测指南。 | tutorials-overview | 必读 |
| Tutorials | Integrating Autoware | <https://docs.autoware.org/main/tutorials/integrating-autoware/overview/> | 实车集成 8 步主线：仓库、模型、接口、地图、启动、调参、AWSIM、传感器。 | integration-overview, vehicle-sensor, vehicle-interface, maps, launch-tuning | 必读 |
| Tutorials | Training machine learning models | <https://docs.autoware.org/main/tutorials/training-machine-learning-models/training-models/> | 训练红绿灯分类、CenterPoint 3D 检测、YOLOX 细检测并部署。 | ml-models | 选读 |
| Tutorials | Others（开发 / 调试 / 评测） | <https://docs.autoware.org/main/tutorials/others/debug-autoware/> | 自定义消息、colcon 进阶、clang-tidy、调试、无 CUDA、地图分片与评测方法。 | dev-debug | 查阅 |
| Reference Design | Reference design | <https://docs.autoware.org/main/reference-design/> | 参考设计定义、指南入口、示例平台与参考硬件。 | reference-overview | 选读 |
| Reference Design | Find your reference design | <https://docs.autoware.org/main/reference-design/get-started/find-your-reference-design/> | 四问决策树、示例生产平台与指南对比；外部指南文档链接也在此汇总。 | reference-overview, guidelines | 必读 |
| Reference Design | Metrics for meta-info and tech-info charts | <https://docs.autoware.org/main/reference-design/metrics/> | Meta-info / Tech-info 的 0–5 分指标定义。 | metrics-hardware | 查阅 |
| Reference Design | Reference hardware | <https://docs.autoware.org/main/reference-design/reference-hw/> | 传感器、LiDAR、雷达、相机、GNSS/IMU、计算单元、线控与车辆平台列表。 | metrics-hardware | 查阅 |
| Datasets | Datasets | <https://docs.autoware.org/main/datasets/> | Istanbul、Bus-ODD、AutoCore.ai 的传感器、topic、下载与回放说明。 | datasets-overview, datasets-catalog | 必读 |
| Datasets | Rosbag2 anonymizer | <https://docs.autoware.org/main/datasets/data-anonymization/> | autoware_rosbag2_anonymizer 的安装、配置、两种用法与验证。 | anonymization | 选读 |
| Contributing | Contributing | <https://docs.autoware.org/main/contributing/> | 参与 Autoware 贡献的编码、测试、文档、讨论与许可规范。 | — | 查阅 |
| Community | Community & Support | <https://docs.autoware.org/main/community/support/> | 社区支持渠道、文档指南与社区活动入口。 | — | 查阅 |

## 8. 发布与附件约定

- 研究草稿与过程文档只放 `process/`：`PLAN.md`、`TASK.md`、`RESEARCH.md`，不要放入 `docs/`。
- `docs/` 只保留正式页面；未完成内容不生成占位 `.md`，统一记录在本文件。
- 附件与资料按子项目放入 `docs/public/<模块>/`（`architecture` / `installation` / `simulation` / `tutorials` / `reference-design` / `datasets` / `knowledge`），VitePress 构建时会复制到 `dist/<模块>/`。
- 当前 `dist/` 预期只包含：`index.html`、`architecture/index.html`（正式页面）、站点静态资源，以及各子项目附件目录。
