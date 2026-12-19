---
title: 仿真总览与选型
description: Autoware 2.0.0 四类仿真对比：规划仿真、Rosbag 回放、数字孪生与场景仿真各自验证什么；三类 launch 配置、选型路径与运行前检查清单。
---

# 仿真总览与选型

> **一句话定位**：先分清四类仿真各自模拟什么、验证哪些组件，再按目标选择规划仿真、Rosbag 回放、数字孪生或场景评测，避免一上来就跑错入口。

<div class="page-meta">
  <span>仿真 · 8 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 说出官方四类仿真各自模拟什么、验证 Autoware 的哪些组件。
- 根据自己的目标选择第一条仿真路线，而不是同时铺开所有仿真器。
- 区分 `planning_simulator.launch.xml`、`logging_simulator.launch.xml` 与 `e2e_simulator.launch.xml` 三类启动入口。
- 列出运行任一类仿真前必须完成的安装、数据与网络检查。
- 知道规划仿真、回放、数字孪生、场景评测之间的推荐阅读与进阶顺序。

## 本节精要

- 官方把无车仿真分为四类：**规划仿真**、**Rosbag 回放仿真**、**数字孪生仿真**、**场景仿真**；另有 **Evaluation** 与 **Launch GUI** 作为评测与管理入口。
- **规划仿真**只测 Planning 与 Control：模拟感知输出（假车/假人、红绿灯）、定位输出（任意摆车）、地图输出（验证 Lanelet2）；不需要 GPU 也能跑基础流程。
- **Rosbag 回放**用真实录制驱动 Sensing / Perception / Localization；**数字孪生**（AWSIM、CARLA 等）同时模拟传感器、车辆动力学与 NPC，可测全栈；**场景仿真**用 OpenSCENARIO 描述其他交通参与者与红绿灯，对 Planning / Control 做可重复测试。
- 三类常用 launch：`planning_simulator.launch.xml`（RViz 交互规划仿真）、`logging_simulator.launch.xml`（Rosbag 回放）、`e2e_simulator.launch.xml`（端到端/数字孪生）；底层都进入 `autoware.launch.xml` 的组件装配体系。
- 推荐顺序：**先跑通规划仿真车道行驶 → 按需进入基础/进阶场景、Rosbag 回放 → 再考虑数字孪生或场景评测**。第一次运行不需要先装完整仿真器。
- 运行前必须有：安装好的 Autoware（Docker 或源码）、`~/autoware_data/ml_models` 模型、对应样例地图/rosbag、正确的 DDS/网络设置；每次新终端先 `source` 工作空间。

## 1. 四类仿真对比

| 仿真类型 | 测什么（官方矩阵） | 模拟 / 回放什么 | 典型入口 | 详细页面 |
|---|---|---|---|---|
| **数字孪生仿真** | Sensing、Perception、Localization、Planning、Control（全栈） | 传感器（LiDAR、相机、GNSS/INS 等）、车辆动力学、NPC 与其他道路使用者 | AWSIM、CARLA 等仿真器 + `e2e_simulator.launch.xml` | [数字孪生：AWSIM](/simulation/awsim) |
| **规划仿真** | Planning、Control | 感知输出（假车/假人、红绿灯）、定位输出（任意摆车）、地图输出（Lanelet2 有效性） | RViz 交互 + `planning_simulator.launch.xml` | [车道行驶主流程](/simulation/planning/lane-driving)、[基础场景](/simulation/planning/basic-scenarios)、[进阶场景](/simulation/planning/advanced-scenarios) |
| **Rosbag 回放仿真** | Sensing、Perception、Localization | 回放真实录制：样例 bag 含左/右/顶 LiDAR、GNSS/INS、车辆状态；自己的 bag 可测更多组件 | `logging_simulator.launch.xml` + `ros2 bag play` | [Rosbag 回放仿真](/simulation/rosbag-replay) |
| **场景仿真** | Planning、Control | 按 OpenSCENARIO 模拟其他道路使用者与红绿灯、感知/定位输出，并判定场景成功/失败条件 | `scenario_test_runner`、`random_test_runner`；延伸可用 `driving_log_replayer_v2` | [场景仿真与评测](/simulation/scenario-eval) |

> 官方说明：不同仿真模拟车辆与世界的不同部分，因此测试不同组件。**按你想验证的组件选仿真**，不要只看哪个仿真器画面更真实。

### 评估与启动管理入口

- **Evaluation**：evaluator 包在仿真或实车运行时计算指标（规划、控制、定位、感知在线、运动学等）；还有城市环境定位评估与仿真器兼容性测试。见 [场景仿真与评测：Evaluation](/simulation/scenario-eval#_4-evaluation)。
- **Autoware Launch GUI**：图形化管理三类 launch、参数 Profile、监控 CPU/内存与日志、回放 bag 等。见 [CLI 与 Launch GUI](/simulation/launch-gui)。

## 2. 按目标选择：先跑哪一类

```text
安装 + 数据准备（I1–I5）
        │
        ▼
规划仿真 · 车道行驶（S2）──────────────► 基础场景（S3）──► 进阶场景（S4）
        │                                        │
        │                                        └──► 需要更高速度 / 图形化管理 → Launch GUI（S5）
        ├──► 有真实录制数据 → Rosbag 回放（S6）
        ├──► 要验证全栈传感器与车辆动力学 → 数字孪生 AWSIM（S7）
        └──► 要可重复的标准化评测 → 场景仿真与 Evaluation（S8）
```

| 你的目标 | 建议先读 / 先跑 | 原因 |
|---|---|---|
| 第一次看到车在 Autoware 里动起来 | [S2 车道行驶主流程](/simulation/planning/lane-driving) | 不需要额外仿真器与 rosbag，只需样例地图与模型；最快验证规划、控制与 RViz 交互 |
| 测试泊车、靠边、变道等行为 | [S3 基础场景](/simulation/planning/basic-scenarios) | 在规划仿真里换初始/目标位姿或换地图即可；变道需要 Nishishinjuku 地图 |
| 测试障碍物、红绿灯、行人交互 | [S4 进阶场景](/simulation/planning/advanced-scenarios) | 用 RViz 假车/假人/红绿灯面板构造条件；无需真实传感器 |
| 验证真实传感器数据下的定位与感知 | [S6 Rosbag 回放](/simulation/rosbag-replay) | 回放真实 LiDAR、GNSS/INS 与车辆状态；样例 bag 不含图像 |
| 验证完整端到端链路（含传感器、车辆、NPC） | [S7 AWSIM](/simulation/awsim) | 数字孪生仿真器直接发布 Autoware 消息；需要更高硬件（推荐 NVIDIA GPU） |
| 用场景做回归测试或指标评测 | [S8 场景仿真与评测](/simulation/scenario-eval) | `scenario_simulator_v2` / `driving_log_replayer_v2`；属于延伸能力，先把 S2 与回放跑通 |
| 不想敲长命令或想保存参数组合 | [S5 CLI 与 Launch GUI](/simulation/launch-gui) | 先了解三类 launch 与参数，再用 GUI 启动、监控与回放 |

## 3. 三类 launch 总览

| Launch 文件 | 用途 | 典型搭配 | 常用命令骨架 |
|---|---|---|---|
| `planning_simulator.launch.xml` | 在 RViz 中摆车、设目标、放置假对象，验证规划与控制 | `sample_vehicle` + `sample_sensor_kit` + `sample-map-planning`（变道/人行横道用 Nishishinjuku 地图） | `ros2 launch autoware_launch planning_simulator.launch.xml map_path:=$HOME/autoware_data/maps/sample-map-planning vehicle_model:=sample_vehicle sensor_model:=sample_sensor_kit` |
| `logging_simulator.launch.xml` | 在真实录制数据上运行全栈，配合 `ros2 bag play` | 样例 `sample-map-rosbag` + `sample-rosbag`，或自己的匹配地图与 bag | `ros2 launch autoware_launch logging_simulator.launch.xml map_path:=$HOME/autoware_data/maps/sample-map-rosbag vehicle_model:=sample_vehicle sensor_model:=sample_sensor_kit` |
| `e2e_simulator.launch.xml` | 连接数字孪生/端到端仿真器，验证全栈闭环 | AWSIM：`sample_vehicle` + `awsim_sensor_kit` + `Shinjuku-Map/map`；CARLA 用对应 sensor kit 与接口 | `ros2 launch autoware_launch e2e_simulator.launch.xml vehicle_model:=sample_vehicle sensor_model:=awsim_sensor_kit map_path:=<path-to-Shinjuku-Map>/map` |

> 三类 launch 都会进入 `autoware.launch.xml` 的组件装配；区别在启动入口与外部仿真器接口。更细的组件开关、Vehicle/Sensor kit/Map 装配见 [启动与运行架构](/architecture/launch-runtime)。

### `$HOME` 与 `~`：所有仿真页的共同坑

在 `ros2 launch` 参数里**必须使用 `$HOME`，不能写 `~`**。launch 不会展开 shell 的波浪号，`map_path:=~/autoware_data/...` 会导致地图加载失败。

## 4. 运行前检查清单

| 检查项 | 应该确认什么 | 去哪看 |
|---|---|---|
| Autoware 已安装 | Docker runtime/开发环境或源码工作空间可用；能在新终端 source 工作空间 | [安装总览](/installation/)、[Docker 安装](/installation/docker)、[源码安装](/installation/source) |
| 模型齐全 | `~/autoware_data/ml_models` 下有 17 个模型顶层目录（如 `lidar_centerpoint`、`diffusion_planner`） | [地图、模型与数据准备](/installation/artifacts) |
| 样例数据 | `maps/sample-map-planning`、`maps/sample-map-rosbag`、`recordings/bags/sample-rosbag` 存在（按场景需要） | [数据准备](/installation/artifacts) |
| 网络配置 | CycloneDDS / 内核缓冲 / `lo` 多播已配置；`RMW_IMPLEMENTATION` 与 `CYCLONEDDS_URI` 已生效 | [网络配置](/installation/settings#network-configuration) |
| 终端环境 | 每次新开终端：`source ~/autoware/install/setup.bash`（源码）或进入对应容器（Docker） | [源码安装](/installation/source)、[Docker 安装](/installation/docker) |
| 地图与场景匹配 | 规划仿真用 `sample-map-planning`；变道/人行横道用 Nishishinjuku 地图；回放用 `sample-map-rosbag` 与配套 bag；AWSIM 用 Shinjuku 地图 | 本页与各场景页 |
| GPU 与显示 | 基础规划仿真不强依赖 GPU；AWSIM/CARLA 与 ML 感知需要 NVIDIA GPU 与可用图形显示；远端口用容器时注意 X11/`xhost` | [Docker 安装](/installation/docker)、[无 CUDA 环境](/installation/artifacts#_5-无-cuda-环境) |
| 启动顺序 | AWSIM 要先启动仿真器，再启动 Autoware；规划仿真/Rosbag 回放先启动 Autoware 再操作 RViz 或播放 bag | [AWSIM](/simulation/awsim)、[Rosbag 回放](/simulation/rosbag-replay) |

快速准备命令（在 `autoware` 仓库根目录）：

```bash
# 模型与样例地图 / rosbag
ansible-playbook autoware.dev_env.install_dev_env --tags artifacts --ask-become-pass
ansible-playbook autoware.dev_env.install_dev_env --tags demo_artifacts --ask-become-pass

# 检查模型顶层目录（应看到 17 个模型目录）
cd ~/autoware_data/ml_models && ls -C -w 30
```

> 第一次运行建议先验证 `sample-map-planning` 存在、模型目录齐全，并按 [网络配置](/installation/settings#network-configuration) 完成 DDS 调优；否则常见现象是地图加载失败或点云/图像等大消息收不到。

## 5. 推荐学习顺序

| 阶段 | 页面 | 完成标志 |
|---|---|---|
| ① 总览 | 本页 | 能说出四类仿真分别测什么，选好第一条路线 |
| ② 规划仿真主流程 | [S2 车道行驶](/simulation/planning/lane-driving) | 能启动规划仿真，设初始/目标位姿并让车沿车道行驶到目标 |
| ③ 规划场景扩展 | [S3 基础场景](/simulation/planning/basic-scenarios) → [S4 进阶场景](/simulation/planning/advanced-scenarios) | 会测泊车、靠边、变道、避障、红绿灯与人行横道 |
| ④ 命令行与 GUI | [S5 CLI 与 Launch GUI](/simulation/launch-gui) | 能解释三类 launch 参数，能用 GUI 启动/监控/保存 Profile |
| ⑤ 真实数据 | [S6 Rosbag 回放](/simulation/rosbag-replay) | 能启动 logging simulator，回放样例 bag 并在 RViz 中切换视角 |
| ⑥ 端到端数字孪生 | [S7 AWSIM](/simulation/awsim) | 能先启动 AWSIM，再用 `e2e_simulator.launch.xml` 接入 `awsim_sensor_kit` |
| ⑦ 场景评测（延伸） | [S8 场景仿真与评测](/simulation/scenario-eval) | 了解 scenario/random test、Driving Log Replayer v2 与 evaluator 入口 |

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 规划仿真是“简化版数字孪生” | 规划仿真不模拟真实传感器与车辆动力学细节，它模拟的是感知/定位/地图的**输出**，用来测规划与控制；全栈传感器仿真用数字孪生 |
| Rosbag 回放能测试所有组件 | 官方矩阵中样例回放主要测 Sensing/Perception/Localization；且样例 bag 不含图像，不能测红绿灯识别，目标检测精度也会下降 |
| 第一次跑仿真就要装 AWSIM/CARLA | 不需要；先跑规划仿真（只用 Core 的 simple planning simulator + 样例地图）就能验证规划与控制 |
| 在 launch 参数中写 `~` | launch 不展开 `~`，地图会加载失败；统一用 `$HOME` |
| 新终端忘记 source 工作空间 | 源码安装需在每次新终端 `source ~/autoware/install/setup.bash`；Docker 容器进入时也要确认环境已加载 |
| 地图与场景混用 | 泊车/靠边用 `sample-map-planning`；变道、人行横道用 Nishishinjuku 地图；回放用 `sample-map-rosbag`；AWSIM 用 Shinjuku 地图 |
| AWSIM 与 Autoware 谁先启动无所谓 | 必须先启动 AWSIM，再运行 `e2e_simulator.launch.xml`；否则收不到仿真器发布的传感器与时钟消息 |
| 场景仿真与规划仿真完全等价 | 场景仿真用 OpenSCENARIO 描述参与者、信号灯与通过/失败条件，可重复评测；但属于延伸能力，官方建议先完成安装与基础仿真 |
| 忽略网络配置与模型准备 | 点云/图像大消息可能收不到；缺模型会导致相关启动失败；见 [网络配置](/installation/settings#network-configuration) 与 [数据准备](/installation/artifacts) |

## 相关页面

- [首页总览](/)
- [安装总览与路线选择](/installation/)
- [Docker 安装（Universe）](/installation/docker)
- [源码安装（Universe）](/installation/source)
- [地图、模型与数据准备](/installation/artifacts)
- [开发者附加设置、工具与部署](/installation/settings)
- [启动与运行架构](/architecture/launch-runtime)
- 本页：仿真总览与选型
- [规划仿真：车道行驶主流程](/simulation/planning/lane-driving)
- [规划仿真：基础场景](/simulation/planning/basic-scenarios)
- [规划仿真：进阶场景](/simulation/planning/advanced-scenarios)
- [CLI 与 Autoware Launch GUI](/simulation/launch-gui)
- [Rosbag 回放仿真](/simulation/rosbag-replay)
- [数字孪生仿真：AWSIM](/simulation/awsim)
- [场景仿真与评测（延伸）](/simulation/scenario-eval)

## 原始文档引用

- <https://docs.autoware.org/main/simulation/>
- <https://docs.autoware.org/main/simulation/planning-simulation/>
- <https://docs.autoware.org/main/simulation/rosbag-replay-simulation/>
- <https://docs.autoware.org/main/simulation/digital-twin-simulation/awsim-tutorial/>
- <https://docs.autoware.org/main/simulation/scenario-simulation/scenario-simulator/installation/>
- <https://docs.autoware.org/main/simulation/scenario-simulation/driving-log-replayer/>
- <https://docs.autoware.org/main/simulation/evaluation/>
- <https://docs.autoware.org/main/simulation/digital-twin-simulation/compatibility-test/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
