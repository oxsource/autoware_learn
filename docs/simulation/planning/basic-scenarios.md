---
title: 规划仿真：基础场景
description: Autoware 2.0.0 规划仿真基础场景：泊车（LaneDriving → Parking、自由空间 hybrid A*）、靠边驶出/靠边停车（start/goal planner、R 键粗目标）、变道（Nishishinjuku 地图下载与启动）。
---

# 规划仿真：基础场景

> **一句话定位**：在车道行驶主流程之上，不改代码、不换仿真器，只通过初始位姿、目标位姿和地图切换，就能体验泊车、靠边驶出/停车与变道三类基础规划行为。

<div class="page-meta">
  <span>仿真 · 8 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 说出三个基础场景分别由哪个规划模块负责，以及各用什么地图。
- 完成泊车实验：在停车场设目标位姿，观察 `LaneDriving` 切换到 `Parking` 与自由空间泊入。
- 完成靠边驶出（pull out）与靠边停车（pull over），并解释何时用 `R` 键设置粗目标。
- 下载 Nishishinjuku 地图并启动规划仿真，在相邻车道间触发变道。
- 避开 start planner 不触发、目标设在车道中央、地图路径错误等常见坑。

## 本节精要

- 三个基础场景共用 [规划仿真主流程](/simulation/planning/lane-driving) 的启动方式与 **P / G / Auto** 操作，只是初始/目标位姿或地图不同。
- **泊车 Parking**：使用 `sample-map-planning`（样例地图含 1 个停车场、5 个车位）。车辆先在 `LaneDriving` 场景沿车道进停车场并停下，再切换 `Parking`，由 `autoware_freespace_planner` 用 hybrid A* 规划自由空间路径，可包含前进与倒车段；当自车在停车场内、目标不在车道上且自车在自动驾驶模式下已停止时，`autoware_scenario_selector` 切换到 `Parking`。
- **靠边驶出 / 靠边停车 Pull out / Pull over**：使用 `sample-map-planning`（含路肩车道）。`start planner` 规划从路肩汇入车道；`goal planner` 规划从车道驶向路肩目标。`start planner` **只在自车停在路边/路肩时运行**，初始位姿在车道中央不会触发。
- **变道 Lane change**：使用 **Nishishinjuku 地图**（不是 `sample-map-planning`），先下载并解压到 `~/autoware_data/maps/nishishinjuku_autoware_map`，把初始位姿与目标位姿放在**相邻车道**，再按 `Auto`。该地图也用于人行横道场景。
- `2D Rough Goal Pose`（快捷键 `R`）设置的目标允许 Autoware 移动目标，适合靠边停车；如果用普通 `G` 把目标放在车道上，车辆会直接停在车道上的目标点，而不是驶向路肩。

## 1. 场景与地图速查

| 场景 | 使用地图 | 关键规划模块 | 触发条件 / 操作要点 |
|---|---|---|---|
| [泊车 Parking](#_2-泊车-parking) | `sample-map-planning` | `autoware_scenario_selector` + `autoware_freespace_planner`（hybrid A*） | 起点在停车场旁车道；`G` 设在停车位并指定朝向；`Auto` 后车辆进停车场停下并切换 `Parking` |
| [靠边驶出 Pull out](#_3-2-pull-out-靠边驶出) | `sample-map-planning` | `start planner`（behavior path planner） | 初始位姿在路肩并朝车道方向；目标在车道前方；`Auto` |
| [靠边停车 Pull over](#_3-3-pull-over-靠边停车) | `sample-map-planning` | `goal planner`（behavior path planner） | 初始位姿在路肩前的车道；目标在路肩；按需用 `R` 设置可移动粗目标 |
| [变道 Lane change](#_4-变道-lane-change) | `nishishinjuku_autoware_map` | 行为路径规划器（按规划路径执行） | 下载/解压 Nishishinjuku 地图；初始与目标位姿放在相邻车道；`Auto` |

## 2. 泊车（Parking）

样例地图中有 **1 个停车场、5 个车位**。整个过程涉及两个规划场景：

- `LaneDriving`：沿道路车道行驶到停车场。
- `Parking`：在停车场内部规划自由空间路径（`autoware_freespace_planner` 用 hybrid A*），路径可包含前进和倒车段。

`autoware_scenario_selector` 在以下条件满足时从 `LaneDriving` 切换到 `Parking`：自车在停车场内、目标不在车道上、自车在自动驾驶模式下已经停止。

### 步骤

1. 用样例地图启动 planning simulator（同 [主流程](/simulation/planning/lane-driving)）：

```bash
source ~/autoware/install/setup.bash
ros2 launch autoware_launch planning_simulator.launch.xml map_path:=$HOME/autoware_data/maps/sample-map-planning vehicle_model:=sample_vehicle sensor_model:=sample_sensor_kit
```

2. 在停车场旁的车道上设置初始位姿（`P` 键），方向与车道一致。
3. 按 `G` 键设置目标位姿：在地图上**其中一个停车位**内点击拖拽设置目标；箭头方向就是泊入后车辆的朝向。
4. 规划器会先给出一条沿车道通往停车场区域的路径；点击 `AutowareStatePanel` 的 **`Auto`**。

### 行驶阶段

1. 自车沿车道驶入停车场，然后停下。
2. 场景从 `LaneDriving` 切换为 `Parking`；自由空间规划器规划进入停车位的路径。
3. 自车执行泊入动作；**如果路径包含倒车段，车辆会先停下并换挡，再倒车**。
4. 到达目标后，`AutowareStatePanel` 的 `Routing` 状态变为 `Arrived`。

> 泊车场景默认启用；`planning module preset`（`default_preset.yaml`）里的 `launch_parking_module` 选项可以开启或关闭它。如果泊车模块被关闭，自车不会执行自由空间泊入。

## 3. 靠边驶出与靠边停车

样例地图包含 **1 条路肩车道**。两个行为路径规划模块分别负责：

- **start planner**：规划从路肩驶出并汇入车道的路径（pull out）。
- **goal planner**：规划从车道驶向路肩目标的路径（pull over）。

先用样例地图启动 planning simulator，再按下面操作。

### 3.1 共同准备

```bash
source ~/autoware/install/setup.bash
ros2 launch autoware_launch planning_simulator.launch.xml map_path:=$HOME/autoware_data/maps/sample-map-planning vehicle_model:=sample_vehicle sensor_model:=sample_sensor_kit
```

### 3.2 Pull out（靠边驶出）

1. 点击 `2D Pose Estimate` 或按 `P`。
2. 把自车初始位姿放在**路肩**上，朝向指向车道方向。
3. 按 `G`，把目标位姿设在前方的**车道**上。
4. 点击 `AutowareStatePanel` 的 **`Auto`**。

start planner 会规划一条从路肩进入车道的路径；自车跟随该路径汇入车道，再继续驶向目标。

> ⚠️ start planner **只在自车停止于路边/路肩时运行**；如果初始位姿放在车道中央，它不会触发。

### 3.3 Pull over（靠边停车）

1. 把初始位姿设在路肩前方的**车道**上（`P`）。
2. 按 `G`，把目标位姿设在**路肩**上。
3. 点击 **`Auto`**。

当自车接近目标时，goal planner 会规划一条从车道驶向路肩的路径；自车驶到路肩并在目标处停下。

**让 Autoware 移动目标（推荐用于靠边）**：用 `2D Rough Goal Pose`（快捷键 **`R`**）设置目标，Autoware 可以移动目标，于是即使你把目标大致放在车道附近，goal planner 也能把车靠边停到目标附近的路肩。若用普通 `2D Goal Pose` 把目标设在车道上，车辆会直接停在车道上的目标点。

## 4. 变道（Lane change）

变道场景需要 **Nishishinjuku 地图**（后续人行横道场景也使用同一张地图）。

### 4.1 下载并解压地图

```bash
mkdir -p ~/autoware_data/maps
wget -P ~/autoware_data/maps/ 'https://github.com/autowarefoundation/AWSIM/releases/download/v1.1.0/nishishinjuku_autoware_map.zip'
unzip -d ~/autoware_data/maps ~/autoware_data/maps/nishishinjuku_autoware_map.zip
```

解压后地图目录为 `~/autoware_data/maps/nishishinjuku_autoware_map/`。

### 4.2 用 Nishishinjuku 地图启动

```bash
source ~/autoware/install/setup.bash
ros2 launch autoware_launch planning_simulator.launch.xml map_path:=$HOME/autoware_data/maps/nishishinjuku_autoware_map vehicle_model:=sample_vehicle sensor_model:=sample_sensor_kit
```

### 4.3 设置相邻车道的起点与目标

1. 按 `P`，在一条车道上设置初始位姿。
2. 按 `G`，在**相邻车道**上设置目标位姿。
3. 点击 `Auto`。车辆会沿规划路径完成变道。

> 变道使用 Nishishinjuku 地图，不是 `sample-map-planning`；`map_path` 要用 `$HOME`，不要写 `~`。

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 泊车时把目标设在车道上 | 目标必须设在**停车位**内并指定朝向；自车先在车道行驶到停车场并停下，才满足切换 `Parking` 的条件 |
| 泊车过程中车辆停下换挡以为是故障 | 自由空间路径可能包含倒车段；车辆会停车换挡后再倒车，这是正常行为 |
| 找不到泊车行为 | 检查 `default_preset.yaml` 的 `launch_parking_module` 是否启用（默认启用） |
| Pull out 初始位姿放在车道中央 | start planner 只在自车停在路边/路肩时运行；必须把起点放在路肩上并朝车道方向 |
| 靠边停车用普通 `G` 设目标，车却停在车道里 | 普通 `G` 设在车道上的目标就是车道内停车点；要让车靠边，目标设在路肩，或用 `R` 设置可移动粗目标 |
| 用 `sample-map-planning` 跑变道或人行横道 | 这两个场景使用 Nishishinjuku 地图；必须先下载解压并用对应 `map_path` 启动 |
| 下载解压后路径写错 | 解压目录应为 `~/autoware_data/maps/nishishinjuku_autoware_map/`；启动时 `map_path:=$HOME/autoware_data/maps/nishishinjuku_autoware_map` |
| 忘记 `source` 或用了 `~` | 源码安装先 `source ~/autoware/install/setup.bash`；launch 参数用 `$HOME` 不用 `~` |
| 没做数据与网络准备就启动 | 确认 `sample-map-planning`、模型与 DDS/网络设置已就绪；见 [数据准备](/installation/artifacts) 与 [网络配置](/installation/settings#network-configuration) |

## 相关页面

- [首页总览](/)
- [仿真总览与选型](/simulation/)
- [规划仿真：车道行驶主流程](/simulation/planning/lane-driving)
- 本页：规划仿真：基础场景
- [规划仿真：进阶场景](/simulation/planning/advanced-scenarios)
- [CLI 与 Autoware Launch GUI](/simulation/launch-gui)
- [Rosbag 回放仿真](/simulation/rosbag-replay)
- [地图、模型与数据准备](/installation/artifacts)
- [组件栈（下）：规划、控制、车辆接口](/architecture/components-planning)

## 原始文档引用

- <https://docs.autoware.org/main/simulation/planning-simulation/parking/>
- <https://docs.autoware.org/main/simulation/planning-simulation/pull-over-out/>
- <https://docs.autoware.org/main/simulation/planning-simulation/lane-change/>
- <https://docs.autoware.org/main/simulation/planning-simulation/lane-driving/>
- <https://docs.autoware.org/main/simulation/planning-simulation/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
