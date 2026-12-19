---
title: 场景仿真与评测（延伸）
description: Autoware 2.0.0 场景仿真与评测：scenario_simulator_v2 构建、scenario test / random test、driving_log_replayer_v2 构建与样例定位评测、evaluator 包与 Evaluation 入口及边界说明。
---

# 场景仿真与评测（延伸）

> **一句话定位**：用 `scenario_simulator_v2` 与 `driving_log_replayer_v2` 把“车能不能通过某个场景”变成可重复、可判定通过/失败的测试，并了解 evaluator 指标与 Evaluation 入口；属于跑通基础仿真之后的延伸能力。

<div class="page-meta">
  <span>仿真 · 8 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 区分 scenario test、random test 与 Driving Log Replayer 的用途与输入。
- 构建 `scenario_simulator_v2`（Autoware 2.0.0 固定 22.0.0），并运行官方 scenario test 与 random test 命令。
- 说出 `driving_log_replayer_v2` 的工作原理、依赖与构建步骤。
- 运行官方样例 localization 评测，并定位结果目录（`out/<date-time>`、`out/latest`）。
- 了解 evaluator 包、城市环境定位评估与兼容性测试，以及其中与 2.0.0 不兼容的旧步骤。
- 守住边界：先把规划仿真与 Rosbag 回放跑通，再进入场景仿真；不要把它当第一次仿真入口。

## 本节精要

- **场景仿真**模拟 OpenSCENARIO 描述的其他道路使用者/红绿灯、感知输出（检测框）、定位输出与场景成功/失败条件，主要测 **Planning 与 Control**；与规划仿真相比，它把测试**标准化、可重复**。
- **`scenario_simulator_v2`** 用于场景测试（`scenario_test_runner`）与随机测试（`random_test_runner`）；Autoware 2.0.0 的 `repositories/simulator.repos` 固定其版本 **22.0.0**。
- **`driving_log_replayer_v2`**（TIER IV 开发）把录制的 rosbag 回放给 Autoware，启动 `logging_simulator.launch.xml` 或 `planning_simulator.launch.xml`，按 `scenario.yaml` 条件评测输出话题，把结果写入 `result.jsonl` 与结果 bag；第一版 `driving_log_replayer` 已归档，不要再用。
- **Evaluation** 汇总指标评估：`autoware_universe` 的 evaluator 包（规划、控制、定位、感知在线、运动学、scenario_simulator_v2 adapter）在仿真或实车运行时计算指标；还有城市环境定位评估与数字孪生兼容性测试。
- **构建/运行前提**：官方场景仿真安装假设 Autoware 已构建；官方 Driving Log Replayer 教程要求**源码构建的 Autoware 工作空间**、Ubuntu 22.04 + Humble（Python 3.10）或 24.04 + Jazzy（Python 3.12）；评测感知需要 NVIDIA GPU。
- 官方提醒：`driving_log_replayer_v2` 的 `main` 分支跟随最新 Autoware；如果无法与 Autoware 2.0.0 构建，改用与 2.0.0 发布时间对应的 release tag。城市环境定位评估页的复现步骤基于 **2024 年 9 月**的旧分支，**不适用于 Autoware 2.0.0 工作空间**。
- Docker 也有 `docker/examples/demos/scenario-simulator` 示例：一个容器运行带 `scenario_simulation:=true` 的规划仿真，另一个运行 `scenario_test_runner`，使用官方示例场景与样例地图。

## 1. 三类场景/评测工具怎么选

先看场景仿真在 Autoware 四类仿真中的位置（可切换到其他类型对比）：

<SimCompare initial-type="scenario" />

在场景/评测内部，再按输入与目标区分三类工具：

| 工具 | 输入 | 做什么 | 适合 |
|---|---|---|---|
| **Scenario test**（`scenario_simulator_v2`） | OpenSCENARIO `.yaml` 场景文件 | 由场景描述 NPC/红绿灯/通过失败条件，运行 Autoware 并自动判定 | 固定场景回归测试、验证某交通场景行为 |
| **Random test**（`scenario_simulator_v2`） | 少量配置参数（车辆/传感器模型等） | 随机生成测试条件并运行 | 压力测试、发现边界问题 |
| **Driving Log Replayer v2** | 录制的 rosbag + `scenario.yaml` | 回放真实日志给 Autoware，按场景条件评测指定输出话题 | 用真实数据评估组件性能与回归测试 |
| **Evaluator 包 / Evaluation** | 运行中的 Autoware 话题/仿真器 | 计算规划、控制、定位、感知等指标；城市环境定位评估等 | 衡量质量、定位问题、比较改动前后 |

推荐先完成 [规划仿真主流程](/simulation/planning/lane-driving) 与 [Rosbag 回放](/simulation/rosbag-replay)，再按需要进入本页任一工具。

## 2. scenario_simulator_v2

### 2.1 构建

前提：Autoware Core/Universe 已按 [源码安装](/installation/source) 构建并安装。然后：

```bash
cd ~/autoware
vcs import src < repositories/simulator.repos
```

> Autoware 2.0.0 的 `repositories/simulator.repos` 固定 `scenario_simulator_v2` **22.0.0**。

安装依赖并构建（官方文档示例在 Humble 上写 `source /opt/ros/humble/setup.bash`；Ubuntu 24.04 将 `humble` 换成 `jazzy`）：

```bash
source /opt/ros/humble/setup.bash
rosdep install -y --from-paths src --ignore-src --rosdistro $ROS_DISTRO
colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release
```

也可以复用 Docker 示例 `docker/examples/demos/scenario-simulator`（先读该目录 README）。

### 2.2 Scenario test

在工作空间根目录，先 `source install/setup.bash`，再运行官方样例场景：

```bash
source install/setup.bash
ros2 launch scenario_test_runner scenario_test_runner.launch.py \
  architecture_type:=awf/universe/20250130 \
  record:=false \
  scenario:='$(find-pkg-share scenario_test_runner)/scenario/sample.yaml' \
  sensor_model:=sample_sensor_kit \
  vehicle_model:=sample_vehicle \
  use_custom_centerline:=true \
  rviz_config:=$(ros2 pkg prefix autoware_launch)/share/autoware_launch/rviz/scenario_simulator.rviz
```

关键参数：`architecture_type:=awf/universe/20250130`、`record:=false`（不录制）、`scenario` 指向场景 YAML、`use_custom_centerline:=true`、`rviz_config` 使用 scenario simulator 专用配置。

### 2.3 Random test

```bash
source install/setup.bash
ros2 launch random_test_runner random_test.launch.py \
  architecture_type:=awf/universe/20250130 \
  sensor_model:=sample_sensor_kit \
  vehicle_model:=sample_vehicle
```

更多支持的参数见 [random_test_runner 文档](https://tier4.github.io/scenario_simulator_v2-docs/user_guide/random_test_runner/Usage/#node-parameters)。

## 3. Driving Log Replayer v2

### 3.1 工作原理

1. 编写 `scenario.yaml`：声明 use case、车辆与传感器模型、数据集与通过条件。
2. Driving Log Replayer 启动 Autoware 并回放数据集的 rosbag。
3. 评测节点读取 Autoware 输出话题，对照条件检查。
4. 结果写入 `result.jsonl`（每行一个 JSON 对象）与结果 bag。

常用 use case 包括 `localization`、`perception`、`obstacle_segmentation`、`traffic_light`、`planning_control`、`diagnostics` 等，完整列表见官方 Evaluation use cases 文档。

### 3.2 依赖要求

- **源码构建的 Autoware 工作空间**（见 [源码安装](/installation/source)）；
- Ubuntu 22.04 + ROS 2 Humble + Python 3.10，或 Ubuntu 24.04 + ROS 2 Jazzy + Python 3.12；
- 如果评测感知：需要 **NVIDIA GPU**；
- `zstd` 用于解压样例数据：`sudo apt install zstd`；
- `gdown` 用于从 Google Drive 下载样例数据：`pipx install gdown`。

### 3.3 构建

1. 进入 Autoware 工作空间（如 `cd ~/autoware`）。
2. 在工作空间创建 `driving_log_replayer.repos`，写入以下依赖：

```yaml
repositories:
  simulator/perception_eval:
    type: git
    url: https://github.com/tier4/autoware_perception_evaluation.git
    version: main
  simulator/driving_log_replayer_v2:
    type: git
    url: https://github.com/tier4/driving_log_replayer_v2.git
    version: main
  simulator/vendor/ros2_numpy:
    type: git
    url: https://github.com/Box-Robotics/ros2_numpy.git
    version: humble # or jazzy
  simulator/vendor/ros2bag_extensions:
    type: git
    url: https://github.com/tier4/ros2bag_extensions.git
    version: main
```

3. 导入依赖（Driving Log Replayer 还需要 `autoware_tools`，由 `repositories/tools.repos` 导入）：

```bash
vcs import src < driving_log_replayer.repos
vcs import src < repositories/tools.repos
```

4. 安装 ROS 依赖并构建（Ubuntu 24.04 把 `humble` 换成 `jazzy`）：

```bash
source /opt/ros/humble/setup.bash
rosdep update
rosdep install -y --from-paths src --ignore-src --rosdistro $ROS_DISTRO
colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release
```

> ⚠️ `driving_log_replayer_v2` 的 `main` 分支跟随最新 Autoware；如果它无法与 Autoware 2.0.0 构建，请使用与 Autoware 2.0.0 发布时间对应的 [release tag](https://github.com/tier4/driving_log_replayer_v2/tags)。同时检查 `ros2_numpy` 的版本分支（`humble` 或 `jazzy`）是否匹配你的 ROS 2。

### 3.4 运行样例 localization 评测

官方样例数据集与样例地图版权归 TIER IV, Inc.（2022 / 2020）。

```bash
# 1) 下载并解压样例数据集与样例地图
mkdir -p ~/driving_log_replayer_v2
gdown -O ~/driving_log_replayer_v2/sample_dataset_v2.tar.zst 'https://docs.google.com/uc?export=download&id=1iCoykBBETI_rGfKEFYYb7LFydF-RJVkC'
tar -I zstd -xvf ~/driving_log_replayer_v2/sample_dataset_v2.tar.zst -C ~/driving_log_replayer_v2/
gdown -O ~/driving_log_replayer_v2/sample-map-planning.zip 'https://docs.google.com/uc?export=download&id=1499_nsbUbIeturZaDj7jhUownh5fvXHd'
unzip -d ~/driving_log_replayer_v2/ ~/driving_log_replayer_v2/sample-map-planning.zip
mv ~/driving_log_replayer_v2/sample-map-planning ~/driving_log_replayer_v2/sample_dataset/map

# 2) 把样例 localization 场景复制到数据集旁
cp ~/autoware/src/simulator/driving_log_replayer_v2/sample/localization/scenario.yaml ~/driving_log_replayer_v2/localization.yaml

# 3) 运行评测
source ~/autoware/install/setup.bash
ros2 launch driving_log_replayer_v2 driving_log_replayer_v2.launch.py scenario_path:=$HOME/driving_log_replayer_v2/localization.yaml
```

- localization use case 会启动**不带感知、规划、控制的 logging simulator**。
- rosbag 播放结束后，结果位于 `~/driving_log_replayer_v2/out/<date-time>/`；`out/latest` 链接指向最新一次运行的结果。
- 其他 use case 与样例数据准备见官方 [Driving Log Replayer v2 setup guide](https://tier4.github.io/driving_log_replayer_v2/quick_start/setup/)。

### 3.5 批量运行多个场景：`dlr2`

```bash
pipx install git+https://github.com/tier4/driving_log_replayer_v2.git
source ~/autoware/install/setup.bash
dlr2 simulation run <scenario-root>
```

`dlr2` 会依次为每个场景启动 `ros2 launch`；`<scenario-root>` 的每个子目录需要放一个 `scenario.yaml` 与其数据集。细节见官方 Command 文档。

## 4. Evaluation

### 4.1 Evaluator 包

`autoware_universe` 的 `evaluator/` 目录提供在 Autoware 运行时计算指标的节点，可用于所有仿真与实车：

| 包 | 用途 |
|---|---|
| `autoware_planning_evaluator` | 计算规划质量指标；实时发布并保存到 JSON 文件 |
| `autoware_control_evaluator` | 计算控制质量与自车运动学/位置指标 |
| `autoware_localization_evaluator` | 计算定位性能指标 |
| `autoware_perception_online_evaluator` | 在线评估感知输出（无需标注） |
| `autoware_kinematic_evaluator` | 统计自车速度等运动学指标 |
| `autoware_scenario_simulator_v2_adapter` | 将 Autoware 消息（如指标）转换为 `scenario_simulator_v2` 的 `UserDefinedValue` 消息 |

`autoware_tools` 的 `tier4_metrics_rviz_plugin` 可在 RViz 面板中显示 `planning_evaluator` 的输出。

### 4.2 城市环境定位评估（注意版本差异）

官方页面评估基于 NDT 的默认定位在伊斯坦布尔城市环境中的表现（数据来自官方 Istanbul Open Dataset，覆盖隧道与桥梁等挑战场景），对比真值并说明复现方法。

> ⚠️ **版本警告**：官方该页的复现步骤检查的是个人 fork 的 `autoware_launch`、`autoware_individual_params`、`sample_sensor_kit_launch` 的 `evaluate_localization_issue_7652` 分支，这些分支基于 **2024 年 8/9 月**的 Autoware，**不适用于 Autoware 2.0.0 工作空间**（2.0.0 中 `sample_sensor_kit_launch` 已并入 `autoware_launch` 仓库，且 `autoware.repos` 不再导入 `autoware_individual_params`）。若要复现该测试，应使用 2024 年 9 月的 Autoware 工作空间；在 2.0.0 上只把该页当作评估方法与结论参考。

### 4.3 兼容性测试与其他入口

- **数字孪生仿真器兼容性测试**：`autoware_tools` 的 `simulator_compatibility_test`，验证仿真器与 Autoware 的命令/状态双向通信，见 [AWSIM：其他仿真器与兼容性测试](/simulation/awsim#_4-其他仿真器与兼容性测试)。
- **Planning evaluation using scenarios**、**temporal performance metrics**、**评估新节点**、**控制器性能评估**、**实车实时性能评估**等教程入口，见官方 Evaluation 页的 Related pages；对应整理见 [T6 性能评测](/tutorials/integration/launch-tuning#_4-性能评测) 与 [T8 开发与调试技巧](/tutorials/dev-debug#_9-评测与研究)。

## 边界与建议

- 场景仿真与 Driving Log Replayer 不是第一次安装 Autoware 后的首选入口：先确认 [规划仿真主流程](/simulation/planning/lane-driving) 与 [Rosbag 回放](/simulation/rosbag-replay) 已跑通。
- `scenario_simulator_v2` 依赖你把工作空间构建好；Docker 用户可以用官方 compose 示例，但要按示例 README 准备并共享 CycloneDDS 配置。
- Driving Log Replayer 需要源码工作空间与额外依赖仓库；版本不匹配时优先换 `driving_log_replayer_v2` 的 release tag，而不是盲目跟随 `main`。
- Evaluation 的指标有明确适用版本与数据前提；遇到旧教程中的 fork/分支，先核对是否适用于 Autoware 2.0.0。

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 第一次仿真就从 scenario_simulator_v2 开始 | 先跑通规划仿真与 Rosbag 回放；场景仿真属于延伸能力，需要额外构建与场景/数据准备 |
| 把 scenario test 与 random test 当成同一个命令 | scenario test 用 `scenario_test_runner` + 场景 YAML；random test 用 `random_test_runner` + 随机配置参数 |
| 忘记 `architecture_type:=awf/universe/20250130` | 官方两个命令都显式传入该 architecture type；照官方命令保留 |
| 认为 `scenario_simulator_v2` 2.0.0 对应的版本是最新 main | Autoware 2.0.0 的 `simulator.repos` 固定 `scenario_simulator_v2` 22.0.0 |
| 用旧的 `driving_log_replayer`（v1） | v1 已归档；使用 `driving_log_replayer_v2` |
| `driving_log_replayer_v2` 的 main 构建失败还硬撑 | 使用与 Autoware 2.0.0 发布时间对应的 release tag；同时检查 `ros2_numpy` 的 humble/jazzy 分支 |
| 没有源码构建的 Autoware 工作空间就跑 DLR v2 | 官方要求源码构建工作空间，并需安装 `zstd`、`gdown`；评测感知还需 NVIDIA GPU |
| 在 `ros2_numpy` 的 YAML 中把版本留成不匹配的 `humble` | Ubuntu 24.04 / Jazzy 要改成 `jazzy`，否则依赖可能编译失败 |
| 按 2024 年的 fork 分支在 2.0.0 上复现定位评估 | 那些分支不适用于 2.0.0；在 2.0.0 上只把页面当方法/结论参考，复现需 2024 年 9 月工作空间 |
| 以为 evaluator 只能用于仿真 | evaluator 包可在所有仿真与实车上运行；RViz 显示规划指标需额外安装 `tier4_metrics_rviz_plugin`（autoware_tools） |
| 复制命令时不 `source install/setup.bash` | scenario test/random test 与 DLR 运行前都要先 source 工作空间（源码安装） |
| 使用 Docker 场景仿真示例却不看 README | 示例需要两个容器共享生成的 CycloneDDS 配置与样例地图/场景；按示例 README 操作 |

## 相关页面

- [首页总览](/)
- [仿真总览与选型](/simulation/)
- [规划仿真：车道行驶主流程](/simulation/planning/lane-driving)
- [Rosbag 回放仿真](/simulation/rosbag-replay)
- [数字孪生仿真：AWSIM](/simulation/awsim)
- 本页：场景仿真与评测（延伸）
- [源码安装（Universe）](/installation/source)
- [Docker 安装（Universe）](/installation/docker)
- [地图、模型与数据准备](/installation/artifacts)
- [启动与运行架构](/architecture/launch-runtime)

## 原始文档引用

- <https://docs.autoware.org/main/simulation/scenario-simulation/scenario-simulator/installation/>
- <https://docs.autoware.org/main/simulation/scenario-simulation/scenario-simulator/scenario-test-simulation/>
- <https://docs.autoware.org/main/simulation/scenario-simulation/scenario-simulator/random-test-simulation/>
- <https://docs.autoware.org/main/simulation/scenario-simulation/driving-log-replayer/>
- <https://docs.autoware.org/main/simulation/evaluation/>
- <https://docs.autoware.org/main/simulation/evaluation/urban-environment-localization/>
- <https://docs.autoware.org/main/simulation/digital-twin-simulation/compatibility-test/>
- <https://tier4.github.io/driving_log_replayer_v2/>
- <https://tier4.github.io/scenario_simulator_v2-docs/user_guide/random_test_runner/Usage/#node-parameters>

> 以上链接指向官方文档或官方文档站原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
