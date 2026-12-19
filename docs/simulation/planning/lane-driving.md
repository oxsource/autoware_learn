---
title: 规划仿真：车道行驶主流程
description: Autoware 2.0.0 规划仿真车道行驶四步主流程：准备样例地图与模型、启动 planning_simulator、P 键设初始位姿、G 键设目标位姿、Auto 按钮或 AD API 服务起步，以及 $HOME 与 15 km/h 限速等常见坑。
---

# 规划仿真：车道行驶主流程

> **一句话定位**：规划仿真的最小可用闭环——启动 `planning_simulator.launch.xml`，用 `P` 放车、用 `G` 设目标、用 `Auto` 或服务调用起步，让车沿车道行驶到目标。

<div class="page-meta">
  <span>仿真 · 8 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 准备好规划仿真所需的样例地图、模型与运行环境。
- 用一条命令启动 `planning_simulator.launch.xml` 并指定正确的车辆、传感器套件与地图。
- 按顺序完成：启动 → 设置初始位姿 → 设置目标位姿 → 起步。
- 用 `Auto` 按钮或 `/api/operation_mode/change_to_autonomous` 服务进入自动驾驶。
- 解释为什么地图参数必须用 `$HOME`，以及默认最高速度为何被限制在 15 km/h。
- 知道如何提高最高速度，以及哪里去找泊车、靠边、变道等后续场景。

## 本节精要

- 规划仿真只依赖 **Autoware Core 自带的 simple planning simulator**、样例地图与模型，不必安装 AWSIM/CARLA 等外部仿真器。
- 启动前：source 工作空间（源码安装）或在已 source 的 Docker runtime 中运行；确保样例地图 `~/autoware_data/maps/sample-map-planning` 与 `~/autoware_data/ml_models` 已就绪。
- 启动命令：`ros2 launch autoware_launch planning_simulator.launch.xml map_path:=$HOME/autoware_data/maps/sample-map-planning vehicle_model:=sample_vehicle sensor_model:=sample_sensor_kit`。
- 四步操作：**启动** → `P`（`2D Pose Estimate`）设初始位姿 → `G`（`2D Goal Pose`）设目标位姿 → 点击 `AutowareStatePanel` 的 **Auto** 按钮，或调用 `/api/operation_mode/change_to_autonomous` 服务。
- 地图参数必须用 **`$HOME`**，不能写 `~`；否则地图加载失败。初始位姿方向要与车道方向一致（看地图上的箭头）。
- 默认最高速度被限制在 **15 km/h**；提高速度需要修改 `autoware_launch` 仓库的 `common.param.yaml` 中 `max_vel`，重新启动后在 RViz 面板调高速度滑块。

## 1. 准备工作

| 准备项 | 要求 / 检查方式 | 参考 |
|---|---|---|
| Autoware | Docker 或源码安装可用；源码安装先 `source ~/autoware/install/setup.bash`；Docker runtime 已自动 source `/opt/autoware/setup.bash` | [安装总览](/installation/)、[Docker 安装](/installation/docker)、[源码安装](/installation/source) |
| 样例地图 | `~/autoware_data/maps/sample-map-planning/` 存在，含 `lanelet2_map.osm`、`pointcloud_map.pcd`、`map_projector_info.yaml` | [数据准备](/installation/artifacts) |
| 模型 | `~/autoware_data/ml_models` 下有 17 个模型顶层目录 | [数据准备](/installation/artifacts) |
| 网络 | 已按官方要求配置 DDS 内核缓冲、CycloneDDS 与 `lo` 多播 | [网络配置](/installation/settings#network-configuration) |
| 显示 | 本机图形界面可运行 RViz；远程/容器场景注意 X11 转发与 `xhost` | [Docker 安装](/installation/docker) |

准备样例数据与模型（在 `autoware` 仓库根目录，仅缺失时执行）：

```bash
cd ~/autoware
ansible-galaxy collection install -f -r "ansible-galaxy-requirements.yaml"
ansible-playbook autoware.dev_env.install_dev_env --tags demo_artifacts --ask-become-pass
ansible-playbook autoware.dev_env.install_dev_env --tags artifacts --ask-become-pass
```

核验：

```bash
ls ~/autoware_data/maps/sample-map-planning
cd ~/autoware_data/ml_models && ls -C -w 30
```

> 样例地图：Copyright 2020 TIER IV, Inc.

## 2. 四步主流程

```text
① 启动 planning_simulator.launch.xml
        │   RViz 打开，加载 sample-map-planning
        ▼
② P 键 / 2D Pose Estimate：在地图上按住左键拖拽设置初始位姿
        │   箭头方向必须与所在车道方向一致
        ▼
③ G 键 / 2D Goal Pose：按住左键拖拽设置目标位姿
        │   规划器出现从起点到目标的路径
        ▼
④ 点击 AutowareStatePanel 的 Auto 按钮
   （或 ros2 service call /api/operation_mode/change_to_autonomous）
        │
        ▼
车辆沿规划路径行驶，AutowareStatePanel 状态推进到 Arrived
```

### 第 1 步：启动 Autoware

```bash
source ~/autoware/install/setup.bash
ros2 launch autoware_launch planning_simulator.launch.xml map_path:=$HOME/autoware_data/maps/sample-map-planning vehicle_model:=sample_vehicle sensor_model:=sample_sensor_kit
```

- 源码安装：在运行 launch 的终端先执行 `source ~/autoware/install/setup.bash`。
- Docker runtime：进入容器后环境已自动 source，可直接运行 `ros2 launch`；容器内路径按挂载点写（如 `/home/aw/autoware_data/maps/sample-map-planning`）。
- `map_path` 必须写 `$HOME`，不能写 `~`；如果写成 `~`，地图会加载失败。

### 第 2 步：设置初始位姿（`P`）

1. 点击工具栏的 **`2D Pose Estimate`**，或按键盘 **`P`**。
2. 在 3D 视图（RViz 地图区域）按住鼠标左键并拖拽，拉出箭头方向，设置初始位姿。
3. 正确设置后，地图上会出现代表自车（ego vehicle）的车辆图像。

> ⚠️ 初始位姿必须与所在**车道方向一致**；可通过地图上显示的箭头（arrowheads）确认车道方向。

### 第 3 步：设置目标位姿（`G`）

1. 点击工具栏的 **`2D Goal Pose`**，或按键盘 **`G`**。
2. 在地图上按住左键拖拽设置目标位姿与朝向。
3. 设置正确后，会看到从初始位姿到目标位姿的规划路径。

### 第 4 步：起步

方式 A：在 `AutowareStatePanel` 中点击 **`Auto`** 按钮。

方式 B：手动调用 AD API 服务（新开终端，源码安装同样先 source）：

```bash
source ~/autoware/install/setup.bash
ros2 service call /api/operation_mode/change_to_autonomous autoware_adapi_v1_msgs/srv/ChangeOperationMode {}
```

起步后，`Auto` 按钮会变为选中并置灰。接下来车辆沿规划路径行驶；到达目标后，`AutowareStatePanel` 中的 `Routing` 状态会变为 `Arrived`。

## 3. 提高最高速度（15 km/h 限速）

出于安全考虑，官方默认把最高速度限制为 **15 km/h**；在 RViz 面板中把速度滑块拖得更高也不会生效。

要提高速度，修改 `autoware_launch` 仓库中的：

```text
autoware_universe_launch/autoware_planning_config/config/scenario_planning/common/common.param.yaml
```

把 `max_vel` 改为目标值（单位 m/s）。例如改为 `20.0`（20 m/s = 72 km/h），然后重新启动 planning simulator，在 RViz 中放车并用速度滑块设置速度上限。

> 修改 YAML 参数文件后需要重新启动对应 launch 才会读取新值；若你是通过源码构建且修改了 launch/配置包，确认安装前缀或 `--symlink-install` 已指向修改后的文件。

## 4. 接下来可以做什么

| 想要体验 | 下一步 |
|---|---|
| 泊车、靠边驶出/停车、变道 | [规划仿真：基础场景](/simulation/planning/basic-scenarios) |
| 放置假车/假人、避障、红绿灯、人行横道 | [规划仿真：进阶场景](/simulation/planning/advanced-scenarios) |
| 用图形界面启动、监控或保存 Profile | [CLI 与 Launch GUI](/simulation/launch-gui) |
| 回放真实录制数据 | [Rosbag 回放仿真](/simulation/rosbag-replay) |
| 自建地图 | 后续教程页将补充建图与自定义地图流程；本页先用样例地图 |
| 了解参数与装配原理 | [启动与运行架构](/architecture/launch-runtime) |

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 在 `map_path` 里写 `~` | launch 不展开 `~`，地图会加载失败；必须写 `$HOME` |
| 初始位姿方向与车道相反 | 规划可能失败或车辆来回调整；设置时看车道箭头，箭头方向要与车道一致 |
| 还没设目标位姿就点 `Auto` | 没有路线无法正常行驶；必须先用 `P` 设起点、`G` 设目标，看到规划路径后再起步 |
| 新终端 `ros2 launch` 报找不到包 | 源码安装需先 `source ~/autoware/install/setup.bash`；或直接用 Docker runtime 容器 |
| 模型或样例地图没下载 | 缺模型会启动/运行异常；缺地图会加载失败；按 [数据准备](/installation/artifacts) 执行 `artifacts` 与 `demo_artifacts` |
| 在 RViz 中拖动速度滑块但速度上不去 | 默认 `max_vel` 限速 15 km/h；需修改 `common.param.yaml` 的 `max_vel` 并重启 |
| 以为调整速度滑块会立即改变规划路径 | 滑块设置的是速度上限；限速由配置的 `max_vel` 约束，修改配置后需重启 |
| 运行前没做 DDS/网络设置 | 可能收不到点云/图像等大消息；先完成 [网络配置](/installation/settings#network-configuration) |
| 以为规划仿真需要真实传感器或 GPU | 规划仿真只模拟感知/定位/地图输出，测试规划与控制；基础流程不需要真实传感器，也不强制 GPU |

## 相关页面

- [首页总览](/)
- [仿真总览与选型](/simulation/)
- [地图、模型与数据准备](/installation/artifacts)
- [源码安装（Universe）](/installation/source)
- [Docker 安装（Universe）](/installation/docker)
- [开发者附加设置、工具与部署](/installation/settings)
- [启动与运行架构](/architecture/launch-runtime)
- 本页：规划仿真：车道行驶主流程
- [规划仿真：基础场景](/simulation/planning/basic-scenarios)
- [规划仿真：进阶场景](/simulation/planning/advanced-scenarios)
- [CLI 与 Autoware Launch GUI](/simulation/launch-gui)
- [Rosbag 回放仿真](/simulation/rosbag-replay)

## 原始文档引用

- <https://docs.autoware.org/main/simulation/planning-simulation/>
- <https://docs.autoware.org/main/simulation/planning-simulation/lane-driving/>
- <https://docs.autoware.org/main/simulation/planning-simulation/using-launch-gui/>
- <https://docs.autoware.org/main/simulation/rosbag-replay-simulation/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/ad-api/>
- <https://github.com/autowarefoundation/autoware_launch/blob/main/autoware_universe_launch/autoware_planning_config/config/scenario_planning/common/common.param.yaml>

> 以上链接指向官方文档或官方仓库原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
