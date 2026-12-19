---
title: 启动与运行架构
description: autoware_launch 三种启动配置、autoware.launch.xml 参数与组件装配、sensor kit/vehicle launch/map_path、组件参数与节点图入口。
---

# 启动与运行架构

> **一句话定位**：`autoware_launch` 用 `planning_simulator`、`logging_simulator`、`e2e_simulator` 三种启动配置进入 `autoware.launch.xml`，再按 `vehicle_model`、`sensor_model`、`map_path` 与组件开关把各包装配成一套运行系统。

<div class="page-meta">
  <span>架构设计 · 7 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 说出 `autoware_launch` 三种启动配置分别用于什么场景，以及它们背后的共同顶层入口。
- 列出 `autoware.launch.xml` 的主要组件开关参数，并知道怎样关闭不需要的组件做调试。
- 解释 `vehicle_model`、`sensor_model`、`map_path` 如何驱动 Vehicle、Sensor kit 与 Map 的装配。
- 说出 Localization、Perception、Planning、Control、System、API 的关键 launch 参数与常见默认值。
- 知道运行后如何用 `rqt_graph` 或 Autoware System Designer 查看实际节点图。
- 避开 2.0.0 中容易踩的 launch 配置坑，例如 `perception_mode` 不存在、非 NDT 定位的诊断依赖、参数路径不可命令行覆盖等。

## 本节精要

- 三种启动入口：`planning_simulator.launch.xml`（规划仿真）、`logging_simulator.launch.xml`（Rosbag 回放）、`e2e_simulator.launch.xml`（数字孪生/端到端仿真）；它们最终都进入 `autoware.launch.xml` 的组件装配逻辑。
- `autoware.launch.xml` 用 `launch_vehicle`、`launch_system`、`launch_map`、`launch_sensing`、`launch_sensing_driver`、`launch_localization`、`launch_perception`、`launch_planning`、`launch_control`、`launch_api` 等参数按需启动组件；它本身只直接启动 RViz 与共享点云容器。
- `sensor_model` 选择 `<sensor_model>_launch` 套件，套件在 `/sensing` 命名空间提供 `sensing.launch.xml`；`vehicle_model` 选择 `<vehicle_model>_launch`，决定 `vehicle_interface.launch.xml` 是否包含；`map_path` 提供地图文件与元数据。
- 2.0.0 的 Perception 启动没有 `perception_mode` 参数，默认 `component_perception.launch.xml` 是 LiDAR-only 识别管线，`autoware_launch` 的传感器套件没有雷达；需要相机/雷达时改组件 launch 文件。
- 常用调参入口：`planning_setting`（`rule_based` / `diffusion_planner`）、`planning_module_preset`、`control_module_preset`、`lateral_controller_mode`（`mpc` / `pure_pursuit`）；模型目录由 `data_path` 控制，默认 `$(env HOME)/autoware_data/ml_models`。
- 节点图：文档中的 node diagram 是默认规则栈的概览；实际运行图用 `rqt_graph` 查看，或用 Autoware System Designer 从 YAML 生成 `install/systems.html`。

## 1. 三种启动配置与装配总览

`autoware_launch` 是 Autoware 的启动与参数仓库；Autoware 2.0.0 使用 `autoware_launch` 0.53.0。下面切换启动配置与装配分支，查看典型命令、参数和依赖关系：

<LaunchArchitecture initial-mode="planning_simulator" initial-branch="components" />

| 启动文件 | 用途 | 典型场景 / 注意 |
|---|---|---|
| `planning_simulator.launch.xml` | 规划仿真 | 在 RViz 设置初始/目标位姿，使用 `sample-map-planning`；不需要真实车辆 |
| `logging_simulator.launch.xml` | Rosbag 回放仿真 | 回放录制的传感器 rosbag 与地图（如 `sample-map-rosbag`）；验证真实数据下的全栈 |
| `e2e_simulator.launch.xml` | 数字孪生 / 端到端仿真 | 连接 AWSIM、CARLA 等仿真器，使用对应 sensor kit（如 `awsim_sensor_kit`） |

> 三种配置不是三套不同算法栈，而是不同的**启动入口**：它们把不同的仿真器、sensor kit、地图与运行参数交给同一套 `autoware.launch.xml` / 组件装配体系。

### `autoware.launch.xml` 的组件开关

`autoware.launch.xml` 默认把各组件开关设为 `true`，可按需关闭：

| 参数 | 默认值 | 作用 |
|---|---|---|
| `launch_vehicle` | `true` | 包含 `vehicle.launch.xml`（`tier4_vehicle_launch`） |
| `launch_vehicle_interface` | `true` | 是否包含 `<vehicle_model>_launch/vehicle_interface.launch.xml` |
| `launch_system` | `true` | 包含 `system.launch.xml`（`tier4_system_launch`） |
| `launch_map` | `true` | 包含 `component_map.launch.xml` |
| `launch_sensing` | `true` | 包含 `component_sensing.launch.xml` |
| `launch_sensing_driver` | `true` | 作为 `launch_driver` 传给套件的 `sensing.launch.xml` |
| `launch_localization` | `true` | 包含 `component_localization.launch.xml` |
| `launch_perception` | `true` | 包含 `component_perception.launch.xml`（及红绿灯组件） |
| `launch_planning` | `true` | 包含 `component_planning.launch.xml` |
| `launch_control` | `true` | 包含 `component_control.launch.xml` |
| `launch_api` | `true` | 包含 API 启动文件（默认 AD API 实现） |

`autoware.launch.xml` 本身只直接启动 **RViz 与共享点云容器**；对于 Vehicle，它直接包含 `vehicle.launch.xml`，对于其余组件通过 `launch/components/component_<name>.launch.xml` 引入；System 与 API 使用 `tier4_<name>_launch` 包。

### 只启动部分组件做调试

例如调试定位时，可以关闭感知、规划与控制：

```bash
ros2 launch autoware_launch autoware.launch.xml \
  map_path:=<YOUR-MAP-PATH> \
  vehicle_model:=<YOUR-VEHICLE-MODEL> \
  sensor_model:=<YOUR-SENSOR-MODEL> \
  vehicle_id:=<YOUR-VEHICLE-ID> \
  launch_perception:=false \
  launch_planning:=false \
  launch_control:=false
```

也可以直接修改 `autoware.launch.xml` 中对应 `<arg>` 的默认值；这些参数同样可以在命令行覆盖。

## 2. 按参数装配：Vehicle、Sensor kit 与 Map

### Vehicle launch（`vehicle_model`）

- `vehicle_model` 选择 `<vehicle_model>_launch` 车辆 launch 包（如 `sample_vehicle_launch`）。
- `vehicle.launch.xml`（`tier4_vehicle_launch`）启动 `robot_state_publisher`；它读取由 `<vehicle_model>_description` 与 `<sensor_model>_description` 生成的 URDF，发布车辆与传感器静态 TF。
- 当 `launch_vehicle_interface=true` 时，`vehicle.launch.xml` 包含 `<vehicle_model>_launch/vehicle_interface.launch.xml` 以启动线控接口；`launch_vehicle_interface:=false` 时只保留 `robot_state_publisher`。
- `autoware.launch.xml` 还会把 `<sensor_model>_description` 的 `config` 目录（传感器标定文件）和 `raw_vehicle_cmd_converter.param.yaml` 的参数路径传给 `vehicle.launch.xml`。车辆与传感器的具体参数主要在自己的模型/套件包中。

### Sensor kit launch（`sensor_model`）

- `component_sensing.launch.xml` 在 `/sensing` 命名空间包含 `<sensor_model>_launch/sensing.launch.xml`。
- 套件包持有该车传感管线，并复用共享包：
  - `autoware_sensor_driver_launch`：Nebula LiDAR 驱动等 launch 文件（如 `velodyne_VLS128.launch.xml`、`hesai_XT32.launch.xml`）。
  - `autoware_sensing_launch`：预处理 launch 文件（点云预处理与拼接、IMU corrector 等）。
- `launch_sensing_driver` 作为 `launch_driver` 传给 `sensing.launch.xml`；设为 `false` 时驱动不连接传感器（可用于 rosbag 回放），但预处理仍运行。
- 相机驱动由套件或外部节点发布图像；Sensing 默认不做相机预处理。`autoware_launch` 0.53.0 的传感器套件不包含雷达。

### Map launch（`map_path`）

- `component_map.launch.xml` 从 `map_path`、`pointcloud_map_file`、`lanelet2_map_file` 拼出路径，并读取 `map_path` 下的 `pointcloud_map_metadata.yaml`、`lanelet2_map_metadata.yaml`、`map_projector_info.yaml`。
- 默认文件名为 `pointcloud_map.pcd` 与 `lanelet2_map.osm`，可用 `pointcloud_map_file`、`lanelet2_map_file` 参数改名。
- `component_map.launch.xml` 在 `/map` 命名空间启动 5 类 loader 节点（点云、Lanelet2、tf、hash、投影），由以下参数控制且默认均为 `true`：
  - `use_pointcloud_map`、`use_lanelet2_map`、`use_map_tf_generator`、`use_map_hash_generator`、`use_map_projection`。
- 2.0.0 中地图节点是独立进程，不再放进 `map_container`；参数文件位于 `autoware_map_config`。

## 3. 各组件 launch 与关键参数

### Localization

- `component_localization.launch.xml` 选择定位估计器并包含 `autoware_localization_launch` 的对应 launch 文件；2.0.0 已没有一个统一的 `localization.launch.xml`。
- 关键参数：
  - `pose_source`：`ndt`（默认）、`yabloc`、`eagleye`、`artag`、`lidar-marker`；多个用下划线连接（如 `ndt_yabloc`），此时同时启动力位姿估计器仲裁器。
  - `twist_source`：`gyro_odom`（默认）或 `eagleye`。
  - `input_pointcloud`：默认 `/sensing/lidar/concatenated/pointcloud`；可切换为单 LiDAR 话题，如 `/sensing/lidar/top/pointcloud_before_sync`。
  - `gnss_enabled`：默认 `true`，位姿初始化使用 GNSS 位姿。
- 诊断注意：默认诊断图监控 NDT 诊断；若改用 `yabloc`、`eagleye` 等非 NDT 定位而不调整诊断图，NDT 诊断状态会变 stale 被视为错误，导致定位状态错误且无法切换到自动驾驶模式。

### Perception 与红绿灯

- `component_perception.launch.xml` 启动 LiDAR 管线：点云预处理、障碍物分割、占用栅格地图与目标识别；默认使用 `object_recognition_lidar.launch.xml`。
- `component_traffic_light.launch.xml` 启动红绿灯识别。
- 2.0.0 **没有 `perception_mode` 参数**；默认目标是 LiDAR-only 管线，套件也不含雷达、目标识别不使用其相机。需要相机或雷达时，需 fork/修改组件 launch 文件以包含其他 launch（如 `object_recognition_camera_lidar_radar.launch.xml`）。
- 红绿灯高精度检测默认开启；可用 `traffic_light_recognition/use_high_accuracy_detection:=false` 改回仅粗 ROI 检测。
- 模型路径：`data_path` 默认 `$(env HOME)/autoware_data/ml_models`，感知、红绿灯与规划 launch 从该目录读取模型；可用 Ansible `artifacts` 角色下载到 `$HOME/autoware_data/ml_models`。

### Planning

- `component_planning.launch.xml` 包含 `autoware_planning_launch` 的 `planning.launch.xml`，并传递 `autoware.launch.xml` 的参数。
- 关键参数：
  - `planning_setting`：`rule_based`（默认）或 `diffusion_planner`；两种情况下规划校验器都会检查轨迹并发布 `/planning/trajectory`。
  - `planning_module_preset`：模块预设文件，默认 `default`（对应 `autoware_planning_config/config/preset/default_preset.yaml`）；可复制预设文件生成自定义名称并在启动时指定。
  - `planning_config_pkg`：可替换 `autoware_planning_config` 参数包。
- 预设文件通过 `launch_*` 参数开关模块（如 `launch_obstacle_cruise_module`、`launch_surround_obstacle_checker`）；默认 `launch_surround_obstacle_checker` 为 `false`。可用命令行覆盖这些参数（例如 `launch_surround_obstacle_checker:=true velocity_smoother_type:=L2`）。
- 2.0.0 不再有 `use_experimental_lane_change_function`、`cruise_planner_type`、`use_surround_obstacle_check` 等旧参数。

### Control

- `component_control.launch.xml` 包含 `autoware_control_launch` 的 `control.launch.xml`；参数位于 `autoware_control_config`。`control.launch.xml` 在 `/control` 命名空间把节点放入 `control_container` 与 `control_check_container`。
- 关键参数：
  - `lateral_controller_mode`：`mpc`（默认）或 `pure_pursuit`。
  - `control_module_preset` / `module_preset`：默认 `default`（`autoware_control_config/config/preset/default_preset.yaml`）。
  - `trajectory_follower_mode`：`trajectory_follower_node`（默认）、`smart_mpc_trajectory_follower` 或 `none`。
  - `use_individual_control_param`：默认 `false`；为 `true` 时横向/纵向控制器从 `autoware_control_config/config/trajectory_follower/<vehicle_id>/` 读取参数。
- 预设参数：`launch_autonomous_emergency_braking` 默认 `true`；`launch_predicted_path_checker` 默认 `false`；另包含 `launch_lane_departure_checker`、`launch_control_validator`、`launch_collision_detector`、`launch_obstacle_collision_checker`、`launch_external_cmd_selector`、`launch_external_cmd_converter`、`launch_control_evaluator` 等。2.0.0 不再有 `enable_autonomous_emergency_braking` 或 `enable_predicted_path_checker` 参数。

### System 与 API

- `autoware.launch.xml` 在 `launch_system=true` 时包含 `tier4_system_component.launch.xml`，再包含 `tier4_system_launch` 的 `system.launch.xml`；`launch_api=true` 启动默认 AD API 实现。
- 系统参数（`autoware.launch.xml`）：
  - `system_run_mode`：`online`（默认）、`logging_simulation` 或 `planning_simulation`。
  - `launch_system_monitor`：默认 `true`。
  - `launch_dummy_diag_publisher`：默认 `false`。
  - `diagnostic_graph_aggregator_graph_path`：默认 `autoware_launch/config/system/diagnostics/autoware-main.yaml`。
- `system.launch.xml` 总是启动 `duplicated_node_checker`、`processing_time_checker`、`pipeline_latency_monitor`、`component_state_monitor`、`mrm_emergency_stop_operator`、`diagnostic_graph_aggregator`、`hazard_status_converter` 等；还可按条件启动 `mrm_comfortable_stop_operator` 与 `mrm_handler`（`use_control_command_gate=false` 默认）或命令模式切换/决策包（`use_control_command_gate=true`）。
- 系统包的参数文件路径在 `tier4_system_component.launch.xml` 中固定传递，**命令行不能覆盖**；要使用自己的参数文件（例如自定义 `mrm_handler.param.yaml`），需修改该 launch 文件中的 path。

## 4. 启动一次并运行到自动驾驶模式

在实车/完整系统上启动的典型命令（需要已完成车辆、传感器、线控接口与地图准备）：

```bash
source ~/autoware/install/setup.bash
ros2 launch autoware_launch autoware.launch.xml \
  map_path:=<YOUR-MAP-PATH> \
  vehicle_model:=<YOUR-VEHICLE-MODEL> \
  sensor_model:=<YOUR-SENSOR-MODEL> \
  vehicle_id:=<YOUR-VEHICLE-ID>
```

运行时的基本操作顺序：

1. **初始化位姿**：套件中的 `gnss.launch.xml` 若启动 `autoware_gnss_poser`，会自动提供 GNSS 位姿用于初始化；否则在 RViz 用 **2D Pose Estimate**（`P` 键）设置初始位姿。
2. **设置目标**：在 RViz 用 **2D Goal Pose**（`G` 键）设置目标，等待路线生成。
3. **进入自动驾驶模式**：使用 RViz 的 `AutowareStatePanel` 或 AD API 服务：
   ```bash
   ros2 service call /api/operation_mode/change_to_autonomous \
     autoware_adapi_v1_msgs/srv/ChangeOperationMode {}
   ```
   也可使用 `AutowareStatePanel` 的 **AUTO** 按钮；需要停止时按 **STOP**。

> 规划仿真的详细步骤（初始位姿→目标位姿→起步、约定速度限制等）见 [规划仿真：车道行驶主流程](/simulation/planning/lane-driving)；本页重点是启动与装配，不替代具体仿真/实车教程。

## 5. 查看实际节点图

官方 node diagram 是 **默认规则栈概览**；真实运行时节点更多，且很多节点是可选的或取决于 launch 参数。查看自己实际运行图有两种方式：

- **rqt_graph**：启动 Autoware（例如运行一个 planning simulator）后，在另一个终端运行：
  ```bash
  rqt_graph
  ```
  它显示当前运行中的节点与话题。
- **Autoware System Designer**：`autoware_system_designer` 可以用 YAML 描述系统节点、模块与连接，并生成输出（包括节点图）。构建 `autoware_sample_designs` 后打开生成的 `install/systems.html`：
  ```bash
  colcon build --symlink-install --packages-select autoware_sample_designs \
    --cmake-args -DCMAKE_BUILD_TYPE=Release
  ```
  生成的页面按模式展示 `AutowareSample` 系统的全部节点、模块与话题连接。

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 把三种启动配置当成三套不同算法栈 | 它们只是不同启动入口（规划仿真 / Rosbag 回放 / 端到端仿真）；底层都进入 `autoware.launch.xml` 与组件装配体系 |
| 以为 `autoware.launch.xml` 直接启动所有节点 | 它只直接启动 RViz 与共享点云容器；Vehicle 经 `vehicle.launch.xml`，组件经 `component_<name>.launch.xml`，System/API 经 `tier4_*_launch` |
| 设置 `launch_sensing_driver:=false` 想停掉整个 Sensing 预处理 | 它只作为 `launch_driver` 关掉驱动；预处理仍运行（适合只回放 rosbag 的场景） |
| 设置 `launch_vehicle_interface:=false` 想停掉整个 Vehicle launch | `vehicle.launch.xml` 仍启动 `robot_state_publisher`，只是不包含 `<vehicle_model>_launch/vehicle_interface.launch.xml` |
| 以为地图只由 `map_path` 决定 | 默认文件名是 `pointcloud_map.pcd` 与 `lanelet2_map.osm`；还需 metadata 与投影文件，可用 `pointcloud_map_file`、`lanelet2_map_file` 改名 |
| 以为地图节点仍在 `map_container` 中 | 2.0.0 的地图节点是独立进程，由 `autoware_map_launch` 的 5 类 launch 文件分别启动 |
| 在 `autoware.launch.xml` 中找 `perception_mode` 参数 | 2.0.0 没有该参数；默认 perception 是 LiDAR-only，相机/雷达需要修改组件 launch 文件 |
| 以为默认传感器套件支持雷达或红绿灯高精度检测关闭即不可用 | 默认套件不含雷达；红绿灯高精度检测默认开启，可用 `traffic_light_recognition/use_high_accuracy_detection:=false` 关闭 |
| 改用非 NDT 定位后系统却报定位错误 | 默认诊断图按 NDT 诊断设计，非 NDT 定位的 NDT 诊断会 stale；需要同时修改诊断图配置 |
| 以为所有参数都能从命令行覆盖 | 顶层参数会覆盖下层同名参数，但部分路径在 `component_*` / `tier4_*` launch 文件中固定写入（如 `mrm_handler_param_path`），需改 launch 文件或替换参数包 |
| 忘记下载模型或改错 `data_path` | 默认 `data_path=$(env HOME)/autoware_data/ml_models`；感知、红绿灯与规划都从该目录读模型，缺失会导致启动/运行异常 |
| 以为系统 launch 参数与顶层参数无关 | `launch_system`、`system_run_mode`、`launch_system_monitor` 等在 `autoware.launch.xml` 控制；而系统节点参数路径在 `tier4_system_component.launch.xml` 中固定 |
| 以为官方 node diagram 包含所有节点 | 它只是默认规则栈概览；实际节点数更多，包含可选/按参数启动的节点，需用 `rqt_graph` 或 System Designer 查看 |
| 在实时或回放环境中直接照搬仿真参数 | 不确定时先用 `planning_simulator` 验证配置，再按需要切换 `logging_simulator` / `e2e_simulator` 或实车参数 |

## 相关页面

- [首页总览](/)
- [架构总览](/architecture/)
- [核心概念与仓库模型](/architecture/concepts-repos)
- [架构 2.0：生成器—选择器](/architecture/architecture-v2)
- [组件栈（上）：传感、地图、定位、感知](/architecture/components-environment)
- [组件栈（下）：规划、控制、车辆接口](/architecture/components-planning)
- [接口设计](/architecture/interfaces)
- 本页：启动与运行架构
- [安装总览与路线选择](/installation/)
- [Docker 安装（Universe）](/installation/docker)
- [源码安装（Universe）](/installation/source)
- [地图、模型与数据准备](/installation/artifacts)
- [开发者附加设置、工具与部署](/installation/settings)
- [规划仿真：车道行驶主流程](/simulation/planning/lane-driving)
- [CLI 与 Autoware Launch GUI](/simulation/launch-gui)
- [仿真总览与选型](/simulation/)

## 原始文档引用

- <https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/vehicle/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/sensing/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/map/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/localization/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/perception/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/planning/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/control/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/system/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/node-diagram/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
