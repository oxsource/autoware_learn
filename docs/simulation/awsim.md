---
title: 数字孪生仿真：AWSIM
description: Autoware 2.0.0 数字孪生仿真 AWSIM：定位与 URP/HDRP 版本选择、Shinjuku 地图、先启动 AWSIM 再用 e2e_simulator.launch.xml + awsim_sensor_kit 接入、Docker Compose 示例与 simulator_compatibility_test。
---

# 数字孪生仿真：AWSIM

> **一句话定位**：用 AWSIM 在虚拟城市（Shinjuku）中模拟传感器、车辆动力学与 NPC，再通过 `e2e_simulator.launch.xml` 接入 Autoware，验证完整端到端闭环；记住启动顺序是 **先 AWSIM，后 Autoware**。

<div class="page-meta">
  <span>仿真 · 8 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 解释 AWSIM 在 Autoware 仿真体系中的定位，以及数字孪生仿真测试哪些组件。
- 在 URP 轻量版与 HDRP 高画质版之间做出选择，并找到 Quick Start Demo 与 Shinjuku 地图。
- 按正确顺序启动 AWSIM 与 Autoware，使用 `awsim_sensor_kit` 与 `e2e_simulator.launch.xml`。
- 知道 AWSIM 直接发布 Autoware 消息，因此默认 `simulator_type` 为 `awsim`，不需要额外仿真器接口。
- 用 Docker Compose 示例在容器里运行同一个 launch，并理解 AWSIM 仍需在宿主机运行。
- 用 `simulator_compatibility_test` 验证其他数字孪生仿真器，并避开启动顺序、地图路径、版本与硬件相关坑。

## 本节精要

- **AWSIM** 是用于 Autoware 开发与测试的仿真器，最初由 TIER IV 开发，现由 Autoware Foundation GitHub 组织维护；官方同时提醒 **AWSIM Labs 已归档**（见官方公告），不要再按旧 Labs 教程走。
- 数字孪生仿真模拟**传感器（LiDAR、相机、GNSS/INS 等）、车辆动力学与 NPC/其他道路使用者**，可测试 Sensing、Perception、Localization、Planning、Control 全链路。
- **先按 AWSIM 的 Quick start demo 准备**（包含 PC 要求、网络设置与运行步骤）。Demo 有两个版本：
  - 🐇 **URP（Universal Render Pipeline）轻量版：`AWSIM-Demo-Lightweight.zip`** —— **官方推荐**；
  - 🐢 **HDRP（High Definition Render Pipeline）版：`AWSIM-Demo.zip`** —— 画质更高但非常吃硬件。
- Demo 场景在东京 Shinjuku。从 AWSIM Downloads 下载并解压 `Shinjuku-Map.zip`；其中 `map/` 目录包含 Autoware 使用的 Lanelet2 地图与点云地图。
- **启动顺序**：先启动 AWSIM，再启动 Autoware：

```bash
source ~/autoware/install/setup.bash
ros2 launch autoware_launch e2e_simulator.launch.xml \
  vehicle_model:=sample_vehicle \
  sensor_model:=awsim_sensor_kit \
  map_path:=<path-to-Shinjuku-Map>/map
```

- AWSIM 直接发布 Autoware 消息（`simulator_type` 默认即 `awsim`），该 launch 不会启动额外的仿真器接口；Docker 示例在 `docker/examples/demos/awsim`，在容器内运行同一条 launch，AWSIM 则在宿主机运行。
- 兼容性验证：`autoware_tools`（2.0.0 使用 0.8.0）中的 `simulator_compatibility_test` 通过发送控制命令并检查状态回报，验证数字孪生仿真器与 Autoware 的双向通信。

## 1. AWSIM 与数字孪生链路

```text
┌─────────────────────────────┐        ┌──────────────────────────────────┐
│ AWSIM（宿主机 / 仿真器）      │        │ Autoware（本机或容器）             │
│  · 传感器：LiDAR/相机/GNSS…  │──消息──▶│ e2e_simulator.launch.xml          │
│  · 车辆动力学                 │        │  · sensor_model:=awsim_sensor_kit │
│  · NPC / 道路参与者           │◀─控制──│  · 全栈感知/定位/规划/控制          │
│  · Shinjuku 世界              │        │  · simulator_type 默认 awsim      │
└─────────────────────────────┘        └──────────────────────────────────┘
```

- 与规划仿真的区别：规划仿真只模拟感知/定位/地图的**输出**来测规划控制；AWSIM 提供**真实传感器数据、车辆运动与场景参与者**，可测全栈。
- 与 Rosbag 回放的区别：回放是固定录制的传感器数据；AWSIM 是实时交互的虚拟世界与车辆闭环。
- AWSIM 直接发布 Autoware 定义的传感器/时钟等消息，因此 Autoware 侧不需要像 CARLA 那样再启动额外的 simulator interface；`e2e_simulator.launch.xml` 默认 `simulator_type:=awsim` 即对应这一点。

## 2. 准备 AWSIM 与 Shinjuku 地图

### 2.1 跟随官方 Quick Start Demo

按 [AWSIM Quick start demo](https://autowarefoundation.github.io/AWSIM/GettingStarted/QuickStartDemo/) 操作；该页面列出：

- PC 硬件要求与图形驱动要求；
- 网络与 DDS 设置；
- 启动 Demo 的步骤。

> 本页不替代 AWSIM 自身的 Quick Start；版本与下载链接以 AWSIM 文档为准。

### 2.2 选择 Demo 版本

| 版本 | 文件 | 特点 | 建议 |
|---|---|---|---|
| **URP（Universal Render Pipeline）** | `AWSIM-Demo-Lightweight.zip` | 轻量、性能更好 | ⭐ **官方推荐** |
| **HDRP（High Definition Render Pipeline）** | `AWSIM-Demo.zip` | 画质更高、非常重 | 仅在硬件足够强且需要高画质时选择 |

从 [AWSIM Downloads](https://autowarefoundation.github.io/AWSIM/Downloads/) 下载对应 Demo 与地图。

### 2.3 下载并解压 Shinjuku 地图

从 AWSIM Downloads 下载 `Shinjuku-Map.zip` 并解压。解压后，地图目录下应包含 Autoware 使用的 Lanelet2 地图与点云地图：

```text
Shinjuku-Map/
└── map/                  # 传给 map_path 的目录
    ├── lanelet2_map.osm
    ├── pointcloud_map.pcd
    └── map_projector_info.yaml
```

启动 launch 时 `map_path` 要指向 **`Shinjuku-Map/map`**（不是 Shinjuku-Map.zip，也不是 `map/` 下的某个文件）。

> 如果你的解压目录不同，把 `<path-to-Shinjuku-Map>/map` 替换为实际绝对路径；不要使用 `~`。

## 3. 启动 AWSIM 与 Autoware

### 3.1 先启动 AWSIM

按 AWSIM Quick Start 或 Demo 解压目录说明启动 AWSIM。官方 AWSIM 文档给出 PC 要求与启动步骤；官方 Autoware Core + AWSIM 示例中展示的启动方式类似：

```bash
cd $HOME/Downloads/AWSIM-Demo
./AWSIM-Demo.x86_64
```

> 文件名与路径以你下载的版本为准（URP 轻量版文件名可能不同）。确认 AWSIM 已运行并加载 Shinjuku 场景后，再启动 Autoware。

### 3.2 再启动 Autoware

```bash
source ~/autoware/install/setup.bash
ros2 launch autoware_launch e2e_simulator.launch.xml \
  vehicle_model:=sample_vehicle \
  sensor_model:=awsim_sensor_kit \
  map_path:=<path-to-Shinjuku-Map>/map
```

要点：

- **先启动 AWSIM**，再运行该 launch；否则 Autoware 收不到仿真器发布的传感器与时钟消息。
- 传感器套件使用 `sensor_model:=awsim_sensor_kit`，不是规划仿真用的 `sample_sensor_kit`。
- `map_path` 指向解压后的 `Shinjuku-Map/map`（绝对路径）。
- `simulator_type` 默认就是 `awsim`，AWSIM 直接发布 Autoware 消息，因此不需要额外启动仿真器接口。
- 启动后按 RViz 与 `AutowareStatePanel` 观察自车状态；初始位姿、目标位姿与 `Auto` 操作方式与规划仿真类似（以 AWSIM Demo 说明为准）。
- Docker runtime 中已自动 source，可直接在容器内运行同一条 `ros2 launch`（但容器需网络/显示与 GPU 配置满足要求）。

### 3.3 用 Docker Compose 运行 Autoware 侧

`autoware` 仓库提供 `docker/examples/demos/awsim` Compose 示例，它在容器中运行同一条 `e2e_simulator.launch.xml` 命令：

- **AWSIM 仍运行在宿主机**（Unity 仿真器不在容器内）；
- Compose 示例使用 `network_mode: host` 让容器与宿主机共享网络，从而与 AWSIM 通信；
- 需要 NVIDIA GPU 与 NVIDIA Container Toolkit；
- 启动前确认已准备 `~/autoware_data/ml_models` 等数据；具体命令以该目录 README 为准。

## 4. 其他仿真器与兼容性测试

### 4.1 其他数字孪生仿真器

官方 Simulation 总览还列出其他数字孪生选择：**CARLA 1.0**、**CARLA 0.9**、**MORAI Sim: Drive**、**PanoSim** 等；每个都有独立教程入口。它们与 Autoware 的连接方式（sensor kit、simulator interface）各不相同，按对应教程配置。

> 注意：官方 Autoware 2.0.0 的 CARLA Docker demo 仍固定 CARLA 0.9.16，并需要自行准备 `Town01`；`demo_artifacts` 下载的 `Town10HD_Opt` 地图面向 CARLA 0.10，不要混用。详见 [数据准备](/installation/artifacts)。

### 4.2 `simulator_compatibility_test`

`simulator_compatibility_test` 是 `autoware_tools` 中的 ROS 2 Python 包（pytest + rclpy），用于检查数字孪生仿真器是否能正确与 Autoware 收发消息。Autoware 2.0.0 使用 `autoware_tools` 0.8.0，由 `repositories/tools.repos` 导入。

测试逻辑：向仿真器发送控制命令，再读取仿真器回报的状态，匹配则通过。官方案例表：

| 测试文件 | 检查内容 | 命令话题 | 状态话题 |
|---|---|---|---|
| `test_02_change_gear_and_report.py` | 切换挡位 P/N/R/D 并回报 | `/control/command/gear_cmd` | `/vehicle/status/gear_status` |
| `test_03_longitudinal_command_and_report.py` | 命令 5 m/s 与 1 m/s²，10 秒后检查速度 > 5 m/s，再命令 0 m/s | `/control/command/control_cmd` | `/vehicle/status/velocity_status` |
| `test_04_lateral_command_and_report.py` | 转向轮角 +30°（左）/ -30°（右）再回 0 | `/control/command/control_cmd` | `/vehicle/status/steering_status` |
| `test_05_turn_indicators_cmd_and_report.py` | 左/右转向灯开，再全关 | `/control/command/turn_indicators_cmd` | `/vehicle/status/turn_indicators_status` |
| `test_06_hazard_lights_cmd_and_report.py` | 双闪开与关 | `/control/command/hazard_lights_cmd` | `/vehicle/status/hazard_lights_status` |

测试集：

- `test_base`：共享方法；
- `test_sim_common_manual_testing`：基础测试，任何仿真器可手动执行（自己启动仿真器、加载地图与自车）；
- `test_morai_sim`：针对 MORAI SIM: Drive 的自动化版本。

运行通用手动测试：

```bash
cd ~/autoware
vcs import src < repositories/tools.repos
colcon build --packages-select simulator_compatibility_test
source install/setup.bash

# 启动你的仿真器、加载地图与自车后，进入测试目录运行单个用例
cd src/tools/simulator/simulator_compatibility_test/test_sim_common_manual_testing
python -m pytest test_02_change_gear_and_report.py
```

确认仿真器界面/状态随命令变化（例：挡位切到 P/N/R/D），且 pytest 通过。重复跑其他测试文件即可。

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 先启动 Autoware，再启动 AWSIM | 必须先启动 AWSIM；否则 Autoware 收不到仿真器发布的传感器与时钟消息 |
| 还在按 AWSIM Labs 教程安装 | AWSIM Labs 已归档；使用当前 AWSIM 仓库与 Quick Start Demo，并查阅官方归档公告 |
| 配置不够却下载 HDRP `AWSIM-Demo.zip` | 官方推荐 URP 轻量版 `AWSIM-Demo-Lightweight.zip`；HDRP 画质高但非常重 |
| 忘记单独下载 Shinjuku 地图 | AWSIM Demo 与 `Shinjuku-Map.zip` 是分开的；Autoware 需要解压后的 `map/` 目录 |
| `map_path` 指向 zip 或单个文件 | 必须指向解压后的 `Shinjuku-Map/map` 目录（包含 `lanelet2_map.osm`、`pointcloud_map.pcd`、`map_projector_info.yaml`） |
| 使用 `sample_sensor_kit` 接 AWSIM | AWSIM 使用 `sensor_model:=awsim_sensor_kit`；`sample_sensor_kit` 用于规划仿真与样例回放 |
| 以为需要手动启动 simulator interface | AWSIM 直接发布 Autoware 消息，`simulator_type` 默认 `awsim`，该 launch 不启动额外接口 |
| 在 Docker 容器里同时运行 AWSIM | 官方 Compose 示例只容器化 Autoware 侧，AWSIM 在宿主机运行；容器需要 `--net host`/host 网络与 NVIDIA GPU 支持 |
| 把 AWSIM 输出当作有真实车辆动力学就不需核对模型 | 仍要确认 `vehicle_model`、`sensor_model`、`map_path` 与仿真器一致；使用 `simulator_compatibility_test` 验证命令/状态双向通信 |
| 拿 CARLA 0.10 地图去跑 2.0.0 的 0.9.16 demo | `demo_artifacts` 的 `autoware_maps/Town10HD_Opt` 面向 CARLA 0.10；2.0.0 CARLA demo 需自行准备 `Town01` |

## 相关页面

- [首页总览](/)
- [仿真总览与选型](/simulation/)
- [规划仿真：车道行驶主流程](/simulation/planning/lane-driving)
- [CLI 与 Autoware Launch GUI](/simulation/launch-gui)
- [Rosbag 回放仿真](/simulation/rosbag-replay)
- 本页：数字孪生仿真：AWSIM
- [场景仿真与评测（延伸）](/simulation/scenario-eval)
- [地图、模型与数据准备](/installation/artifacts)
- [Docker 安装（Universe）](/installation/docker)
- [启动与运行架构](/architecture/launch-runtime)

## 原始文档引用

- <https://docs.autoware.org/main/simulation/digital-twin-simulation/awsim-tutorial/>
- <https://docs.autoware.org/main/simulation/digital-twin-simulation/compatibility-test/>
- <https://docs.autoware.org/main/simulation/digital-twin-simulation/autoware-core-awsim/>
- <https://docs.autoware.org/main/simulation/>
- <https://autowarefoundation.github.io/AWSIM/GettingStarted/QuickStartDemo/>
- <https://autowarefoundation.github.io/AWSIM/Downloads/>
- <https://github.com/autowarefoundation/AWSIM>
- <https://github.com/autowarefoundation/autoware/tree/2.0.0/docker/examples/demos/awsim>

> 以上链接指向官方文档、官方文档站或官方仓库原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
