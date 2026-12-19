---
title: 实车集成：启动、调参与评测
description: Autoware 2.0.0 实车集成后四步：autoware.launch.xml 按模块启动与参数配置，定位/感知/规划调参示例，控制器性能与实时性能评测，AWSIM 车辆集成、相机等额外传感器与减少启动延迟。
---

# 实车集成：启动、调参与评测

> **一句话定位**：实车集成第 5–8 步——用 `autoware.launch.xml` 按模块启动并逐层验证，基于环境调定位/感知/规划参数，测量控制器与实时性能，再把车辆接入 AWSIM、接入相机等额外传感器。

<div class="page-meta">
  <span>教程 · 8 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 说出 `autoware.launch.xml` 与 `component_*.launch.xml`、`autoware_<component>_config` 参数包的协作方式，并用 `launch_*` 参数只启动需要调试的模块。
- 按模块核对 vehicle / system / map / sensing / localization / perception / planning / control 的启动要点。
- 解释官方 YTU 校园调参示例改了什么、为什么改，以及哪些值不能照搬到自己的车。
- 用 `autoware_control_performance_analysis` + PlotJuggler 评估控制器跟踪性能，并按隔离 CPU、单节点回放、PMU 计数器的方法分析实时性能。
- 把车辆模型、传感器 URDF 与环境集成进 AWSIM，并用 `e2e_simulator.launch.xml` 接入。
- 解释启动延迟的来源与调法（滤波器、换挡、制动、油门响应与初始加速度），并把相机等额外传感器接入感知链路。

## 本节精要

- `autoware_launch`（2.0.0 使用 **0.53.0**）的顶层入口是 `autoware.launch.xml`。它用 `launch_vehicle`、`launch_system`、`launch_map`、`launch_sensing`、`launch_sensing_driver`、`launch_localization`、`launch_perception`、`launch_planning`、`launch_control`、`launch_api` 控制各模块，默认全为 `true`。
- 启动前先满足前置：元仓库、车辆/传感器模型与标定、车辆接口、环境地图（[T2](/tutorials/integration/overview)–[T5](/tutorials/integration/maps)）。启动后先设初始位姿（GNSS 可自动初始化，否则按 `P`），按 `G` 设目标，再点 `AUTO` 或调用 AD API。
- 启动文件把 `autoware_<component>_config` 的参数交给节点，**覆盖节点默认值**；要改参数就改自己的 `autoware_launch` fork 里的 config 包。调试时可临时关掉无关模块，如只调定位就设 `launch_perception:=false launch_planning:=false launch_control:=false`。
- **调参没有万能值**：官方给的是 İstanbul Yıldız Technical University（YTU）校园环境的示例，每一步都是“改参数 → 看 RViz 效果 → 权衡副作用”。典型改动：NDT 输入范围/体素、地面分割坡度与高度阈值、聚类过滤与最小点数、减速带限速、避障车道类型与横向余量、路径优化器转向约束与 footprint 检查、障碍物停车点云检查。
- 评测分两条线：**控制器性能**用 `autoware_control_performance_analysis` + PlotJuggler 看跟踪误差并导出 CSV；**实时性能**用 CPU 隔离、`ros2_single_node_replayer`、`pmu_analyzer` 找出 callback 里的内存分配、缓存未命中与复杂度瓶颈。
- **AWSIM 集成**：在 Unity 工程中加入车辆 3D 模型、传感器 URDF 与环境，启动后用 `e2e_simulator.launch.xml` 指定你的 `map_path`、`vehicle_model`、`sensor_model`（默认 `simulator_type=awsim`、`use_sim_time=true`）。
- **减少启动延迟**：按定义测量“命令变非零 → 车速变正”的时间；分别处理滤波器、换挡、制动释放、油门响应；Autoware 侧可调 `velocity_smoother` 的 `engage_velocity`/`engage_acceleration` 或加速度-油门映射表。
- **第 8 步额外传感器**：相机只要以 `sensor_msgs/Image` 发布 BGR 图像即可接入，但还需驱动、标定、时间同步与感知配置（不是插上就能用）。

## 1. 启动前准备与总览

<TutorialPipeline initial-step="5" :focus-steps="[5, 6, 7]" />

官方 `launch-autoware` 的前提是已经完成：

1. 创建元仓库（[T2](/tutorials/integration/overview)）；
2. 创建车辆与传感器模型并完成标定（[T3](/tutorials/integration/vehicle-sensor)）；
3. 创建兼容的车辆接口（[T4](/tutorials/integration/vehicle-interface)）；
4. 创建环境地图（[T5](/tutorials/integration/maps)）。

### 1.1 `autoware_launch` 仓库布局

```text
<YOUR-AUTOWARE-DIR>/
└─ src/launcher/autoware_launch/
   ├─ autoware_launch/                 # autoware.launch.xml、components/、config/、rviz/
   ├─ autoware_universe_launch/
   │  ├─ autoware_control_launch/      autoware_control_config/
   │  ├─ autoware_localization_launch/ autoware_localization_config/
   │  ├─ autoware_map_launch/          autoware_map_config/
   │  ├─ autoware_perception_launch/   autoware_perception_config/
   │  ├─ autoware_planning_launch/     autoware_planning_config/
   │  ├─ autoware_sensing_launch/
   │  └─ autoware_sensor_driver_launch/
   ├─ tier4_universe_launch/
   │  ├─ tier4_autoware_api_launch/
   │  ├─ tier4_simulator_launch/
   │  ├─ tier4_system_launch/
   │  └─ tier4_vehicle_launch/
   ├─ sensor_kit/                      # sample_sensor_kit_launch 与自定义套件
   ├─ vehicle/                         # sample_vehicle_launch 与自定义车辆
   └─ autoware_sample_designs/         # 用 YAML 描述系统并生成 launch 的另一条路线
```

- `autoware.launch.xml` 直接 include `tier4_vehicle_launch` 的 `vehicle.launch.xml`；其他模块通过 `autoware_launch/launch/components/component_<name>.launch.xml` include 对应功能 launch。
- 功能 launch（如 `autoware_planning_launch`）再 include 具体模块，并把 `autoware_planning_config` 等参数文件传给节点。
- 许多组件 launch 有 `<component>_config_pkg` 参数，可切换到结构相同 `config/` 布局的另一配置包。
- `autoware_sample_designs` 是另一条低代码定义路线（YAML + Autoware System Designer 生成 launch），本页主线仍使用 `autoware.launch.xml`。

### 1.2 启动、初始化与接管

```bash
source <YOUR-AUTOWARE-DIR>/install/setup.bash
ros2 launch autoware_launch autoware.launch.xml \
  map_path:=<YOUR-MAP-PATH> \
  vehicle_model:=<YOUR-VEHICLE-MODEL> \
  sensor_model:=<YOUR-SENSOR-MODEL> \
  vehicle_id:=<YOUR-VEHICLE-ID>
```

| 操作 | 方法 | 注意 |
|---|---|---|
| 设初始位姿 | GNSS/INS 正常时 `gnss_poser` 可自动发送；否则 RViz `2D Pose Estimate` 或 `P`，按住左键拖拽方向 | 无 GNSS 时必须手动设置；位置/朝向错会让定位与路径全面异常 |
| 设目标位姿 | RViz `2D Goal Pose` 或 `G`，点击拖拽；成功后显示规划路径 | 普通 `G` 把目标放哪就停哪；靠边场景可用 `R` 粗目标 |
| 进入自动模式 | `AutowareStatePanel` 的 `AUTO`；或调用 AD API 服务 | 路线算出后 AUTO 才可用；随时可按 STOP |
| 退出 | 终端 `Ctrl+C` 或按 STOP/关闭 Autoware | 实车先确认安全接管条件 |

```bash
# 方式 A：点击 RViz 的 AutowareStatePanel → AUTO

# 方式 B：AD API 服务切换操作模式
source <YOUR-AUTOWARE-DIR>/install/setup.bash
ros2 service call /api/operation_mode/change_to_autonomous \
  autoware_adapi_v1_msgs/srv/ChangeOperationMode {}
```

### 1.3 只启动需要调试的模块

```bash
# 例：只调定位，关闭感知、规划和控制
ros2 launch autoware_launch autoware.launch.xml \
  map_path:=<YOUR-MAP-PATH> \
  vehicle_model:=<YOUR-VEHICLE-MODEL> \
  sensor_model:=<YOUR-SENSOR-MODEL> \
  vehicle_id:=<YOUR-VEHICLE-ID> \
  launch_perception:=false \
  launch_planning:=false \
  launch_control:=false
```

也可以在 fork 的 `autoware.launch.xml` 中把对应 `<arg ... default="true"/>` 改为 `false`。ROS 2 launch 的顶层参数会覆盖下层同名参数，命令行覆盖很方便，但**长期配置应写回 `autoware_launch` 的参数文件并纳入版本管理**。

## 2. 按模块核对启动配置

### 2.1 Vehicle（车辆）

- `vehicle.launch.xml` 启动 `robot_state_publisher`，读取 `tier4_vehicle_launch/urdf/vehicle.xacro` 从 `<vehicle_model>_description`、`<sensor_model>_description` 拼出的 URDF，发布车辆与传感器静态 TF。
- `launch_vehicle_interface=true` 时 include 你的 `<vehicle_model>_launch/launch/vehicle_interface.launch.xml`。调试时可 `launch_vehicle_interface:=false` 只运行 TF 与规划/控制而不驱动实车。
- `autoware.launch.xml` 还把 `<sensor_model>_description/config`（标定目录）与 `autoware_launch/config/vehicle/raw_vehicle_cmd_converter/raw_vehicle_cmd_converter.param.yaml` 传给车辆启动。
- 车辆参数本身在 T3 的车辆/传感器包里；车辆启动文件可配置项很少，重点确认包名、标定路径与接口 launch 已接好。

### 2.2 System（系统监控与诊断）

- `component_system` → `system.launch.xml`，始终启动 `duplicated_node_checker`、`processing_time_checker`、`pipeline_latency_monitor`、`component_state_monitor`、`mrm_emergency_stop_operator`、`diagnostic_graph_aggregator`、`hazard_status_converter`，并 include `diagnostic_graph_utils/logging.launch.xml`。
- `launch_system_monitor` 默认 `true`；`use_control_command_gate` 默认 `false` 时启动 `mrm_comfortable_stop_operator` + `mrm_handler`，为 `true` 时改为 `command_mode_switcher` + `command_mode_decider`；`launch_dummy_diag_publisher` 默认 `false`。
- `system_run_mode` 默认 `online`，仿真为 `logging_simulation` / `planning_simulation`；诊断图路径由 `diagnostic_graph_aggregator_graph_path` 指定（默认 `autoware-main.yaml`）。
- 参数文件位于 `autoware_launch/config/system/`；若 `tier4_system_component.launch.xml` 用固定值传参，命令行改不了，需改 fork 中启动文件里的路径。

### 2.3 Map（地图加载）

`component_map.launch.xml` 在 `/map` 命名空间启动五个加载器（参数默认全 `true`），均为**独立进程**（2.0.0 起不再有 `map_container`）：

| 参数 | 启动文件 | 作用 |
|---|---|---|
| `use_pointcloud_map` | `pointcloud_map_loader.launch.xml` | 点云地图（单文件或分片） |
| `use_lanelet2_map` | `lanelet2_map_loader.launch.xml` | Lanelet2 地图 + 可视化 |
| `use_map_tf_generator` | `vector_map_tf_generator.launch.xml` | 地图原点 TF |
| `use_map_hash_generator` | `map_hash_generator.launch.xml` | 地图哈希 |
| `use_map_projection` | `map_projection_loader.launch.xml` | 读取 `map_projector_info.yaml` |

非默认文件名传 `pointcloud_map_file:=...`、`lanelet2_map_file:=...`；参数文件在 `autoware_map_config` 包。

### 2.4 Sensing（传感）

- `component_sensing.launch.xml` 在 `/sensing` 命名空间 include 你套件的 `sensing.launch.xml`，后者再 include `lidar` / `camera` / `gnss` / `imu`。
- `launch_sensing_driver:=false` 会传给 `sensing.launch.xml` 作为 `launch_driver`：样例套件中停止 GNSS 驱动与 Velodyne 监视器，Nebula LiDAR 驱动也不连接实际传感器，但**预处理仍运行**；适合回放 rosbag 传感器数据。
- 样例的 IMU 驱动被注释掉，需要按 T3 自行接入；共享 launch 来自 `autoware_sensor_driver_launch` 与 `autoware_sensing_launch`。

### 2.5 Localization（定位）

`component_localization.launch.xml` 有两个核心选择参数：

| 参数 | 默认 | 可选值 / 说明 |
|---|---|---|
| `pose_source` | `ndt` | `ndt`、`yabloc`、`eagleye`、`artag`、`lidar-marker`；多个用下划线连接（如 `ndt_yabloc`）会同时启动并加载 `pose_estimator_arbiter` 选择活跃估计器 |
| `twist_source` | `gyro_odom` | `gyro_odom` 或 `eagleye` |
| `input_pointcloud` | `/sensing/lidar/concatenated/pointcloud` | NDT 等定位输入点云；可改为单 LiDAR 的 `.../pointcloud_before_sync` |
| `gnss_enabled` | `true` | 是否用 GNSS 做初始位姿估计 |

- 除 NDT 以外的 pose source 会产生诊断问题：默认诊断图监控 NDT 的 `scan_matching_status`，NDT 没运行会判定定位错误而无法进 AUTO。需复制 `config/system/diagnostics` 整个目录并修改 `localization.yaml` 去掉该诊断节点，再把 `diagnostic_graph_aggregator_graph_path` 指向你的副本（同目录其他文件用相对 `$(dirname)` 引用，不能只复制一个文件）。
- 2.0.0 **没有单一 `localization.launch.xml`**；每个估计器有独立 launch，参数在 `autoware_localization_config`。部分题名是 launch 文件里的固定值，不能靠命令行改，需要改 fork。

### 2.6 Perception 与 Traffic Light（感知与红绿灯）

- `component_perception.launch.xml` 启动 **LiDAR 感知管线**（可选公共下采样、障碍物分割、占用栅格地图、目标识别）；默认 include `object_recognition_lidar.launch.xml`，**2.0.0 已无 `perception_mode` 参数**。
- 常用参数：

| 参数 | 默认 | 说明 |
|---|---|---|
| `lidar_detection_model` | `centerpoint` | `centerpoint` / `transfusion` / `bevfusion` / `apollo`（需 TensorRT CUDA），`clustering`（CPU 规则聚类） |
| `occupancy_grid_map_method` | `pointcloud_based` | `pointcloud_based` / `laserscan_based` / `multi_lidar_pointcloud_based` |
| `detected_objects_filter_method` | `lanelet_filter` | `lanelet_filter` 或 `position_filter` |
| `use_object_validator` | `false` | 开启后由 `detected_objects_validation_method` 选 `obstacle_pointcloud` 或 `occupancy_grid`（后者需 `laserscan_based`） |
| `use_cuda_ground_segmentation` / `use_semantic_segmentation_ptv3` | `false` | 可选 CUDA 地面分割或 PTv3 语义分割后端 |
| `use_traffic_light_recognition` | `true` | 是否启动 `component_traffic_light.launch.xml` |

- **相机/雷达**：默认套件无雷达，目标识别不用相机；有相机或雷达时改 fork 的 `component_perception.launch.xml`，include `object_recognition_camera_lidar_radar.launch.xml` 等并传 `number_of_cameras`、相机/ROI 话题。相机-LiDAR 融合需 2D 检测（默认 YOLOX 在另一台机器发 `/perception/object_recognition/detection/roisN`；同机可用 `enable_2d_detection:=true` 并在 `~/autoware_data/ml_models/tensorrt_yolox/` 放模型），同时按相机数量对齐 `fusion_common.param.yaml` 的数组长度。
- **红绿灯识别**由 `component_traffic_light.launch.xml` 启动：
  - `traffic_light_recognition/use_high_accuracy_detection` 默认 `true`，默认 `fine_detection`（YOLOX 细检测）；也可 `high_accuracy_detection_type:=whole_image_detection`。
  - 设为 `false` 时使用 map-based detector + rough 管线（CPU，适合无 CUDA）。
  - 分类器 CNN/LAMP 需 TensorRT；无 CUDA 时分类类型改 `0`（HSV）。

### 2.7 Planning 与 Control（规划与控制）

**Planning**：`component_planning.launch.xml` → `planning.launch.xml`，参数在 `autoware_planning_config`：

- `planning_setting`：`rule_based`（默认，场景规划模块生成轨迹）或 `diffusion_planner`（学习模型）；两者最后都经 planning validator 输出 `/planning/trajectory`。
- `planning_module_preset`：默认 `default`，读取 `config/preset/<preset>_preset.yaml`，控制各模块开关（如 `launch_obstacle_cruise_module`、`launch_obstacle_stop_module`、`launch_obstacle_slow_down_module`、`launch_surround_obstacle_checker`、`launch_parking_module`、`launch_speed_bump_module`、`launch_out_of_lane_module` 等）。
- 其他：`velocity_smoother_type`（默认 `JerkFiltered`，可换 `L2` 等）；2.0.0 无 `use_experimental_lane_change_function`、`cruise_planner_type`、`use_surround_obstacle_check`，旧需求分别迁到 lane change 的 `collision_check` 参数或 preset 开关。
- 复制 `default_preset.yaml` 为 `my_preset.yaml` 后需重新构建 `autoware_planning_config`，再用 `planning_module_preset:=my`。

**Control**：`component_control.launch.xml` → `control.launch.xml`，节点放入 `control_container` 与 `control_check_container`：

- `lateral_controller_mode`：默认 `mpc`，可换 `pure_pursuit`；`trajectory_follower_mode`：`trajectory_follower_node`（默认）、`smart_mpc_trajectory_follower`、`none`。
- `use_individual_control_param`：`true` 时按 `vehicle_id` 读取 `config/trajectory_follower/<vehicle_id>/` 参数。
- `control_module_preset` → `control_config/config/preset/default_preset.yaml`；AEB `launch_autonomous_emergency_braking` 默认 `true`，`launch_predicted_path_checker` 默认 `false`；2.0.0 已用 `launch_autonomous_emergency_braking`、`launch_predicted_path_checker` 取代旧 `enable_*` 参数。
- 参数示例路径 `autoware_control_config/config/trajectory_follower/lateral/mpc.param.yaml`。

## 3. 调参示例：以 YTU 校园为例

> 下列数值是官方教程在 YTU Davutpaşa 校园、特定测试车与传感器配置下的**案例**，不是 2.0.0 通用推荐值。先建立基线并记录每次改动，再按本车与环境实测调整。

### 3.1 定位调参

官方以 NDT 作为 `pose_source`、gyro odometer 作为 `twist_source`。遇到远离建筑、树木/崖边等特征弱区域时，默认 NDT 输入裁剪范围 60 m 可能不足；提高范围会显著增加计算量。

| 参数文件 | 参数 | 默认 → 示例 | 效果与代价 |
|---|---|---|---|
| `autoware_localization_config/config/ndt_scan_matcher/pointcloud_preprocessor/crop_box_filter_measurement_range.param.yaml` | `min_x/min_y/max_x/max_y` | `-60/60` → `-150/150` m | 纳入更远点云，配准更稳；点更多、CPU 更重 |
| 同上 | `min_z/max_z` | `-30/50` m | 保持合理高度范围，别把无用高层/地下点纳入 |
| `.../voxel_grid_filter.param.yaml` | `voxel_size_x/y/z` | `3.0` → `1.0`，保留 `# {OVERRIDE}` | 更密、更准；CPU/内存增加；工作流同步默认文件时不要丢掉 `{OVERRIDE}` 标记 |

RViz 可看 `/localization/pose_estimator/points_aligned`（绿色）判断配准点是否覆盖了环境特征。

### 3.2 感知调参

| 主题 | 参数 / 文件 | 默认 → 示例 | 效果与风险 |
|---|---|---|---|
| 地面分割 | `scan_ground_filter.param.yaml`：`global_slope_max_angle_deg` | `10.0` → `30.0` | 坡道/颠簸处减少把地面误判为非地面（ghost points）；但可能把真实坡面误删，出现 false negative |
| 地面分割 | `split_height_distance` | `0.2` → `0.35` m | 对阶梯状路面/多 LiDAR 错位更宽容 |
| 地面分割 | `non_ground_height_threshold` | `0.20` → `0.3` m | 减少近地误报，但低于阈值的小障碍可能漏掉 |
| 聚类目标过滤 | `component_perception.launch.xml` 的 `detected_objects_filter_method` | `lanelet_filter` → `position_filter` | 能检测 Lanelet 边界外的小动物/球/锥桶等；需同步放宽 `object_position_filter.param.yaml` |
| 位置过滤范围 | `object_position_filter.param.yaml` | `lower_bound_x/y`: `0/10` 等 → 约 `-100/100`；`UNKNOWN: true` → `false` | 覆盖自车周围并允许未知标签通过；范围过大可能引入远处噪声 |
| 聚类最小点数 | `voxel_grid_based_euclidean_cluster.param.yaml`：`min_points_per_cluster` | `10` → `1` | 能保留小鸟/小动物等小簇；代价是簇数量与后处理负担增加 |
| 相机-LiDAR 融合 | `component_perception.launch.xml` include 相机雷达管线；`fusion_common.param.yaml` | 数组改为实际相机数（如 4 路） | `rois_timestamp_offsets` 等数组长度必须与相机数一致；未测时间偏移先用 0，别盲抄默认 6 相机数组 |
| 高精度红绿灯检测 | `traffic_light_recognition/use_high_accuracy_detection` | `true` → `false`（无 CUDA/需轻量时） | 失去细检测精度，靠地图投影找灯；雨雾/遮挡下表现不同 |

官方地面分割示例的平滑参数说明：默认 `scan_ground_filter` 是三种算法（`ray_ground_filter`、`scan_ground_filter`、`ransac_ground_filter`）中的默认项；调参后仍需按道路条件验证，不能只看一张图。

### 3.3 规划调参

| 模块 | 参数 / 文件 | 默认 → 示例 | 效果与代价 |
|---|---|---|---|
| 行为速度：减速带 | `default_preset.yaml` 启用 `launch_speed_bump_module`；`speed_bump.param.yaml` | 打开模块；`min_speed` `1.39`→`1.11` m/s、`max_speed` `2.78`→`2.22` m/s、`slow_start_margin` `1.0`→`2.0` m | 以 15 km/h 巡航时过减速带更慢更平顺；margin 决定虚拟墙/提前减速距离，过大会在正常路段过早减速 |
| 行为路径：避障 | `static_obstacle_avoidance.param.yaml`：`use_lane_type` | `opposite_direction_lane` → `same_direction_lane` | 禁止借对向车道绕障；空间不足时停车而非压线绕行，适合不允许借道的园区 |
| 避障余量 | 同文件 `car.lateral_margin.soft_margin` | `0.5` → `0.3` m | 小车站位更灵活、能在窄车道内绕开；过小增加贴近风险 |
| 避障目标 | 同文件 `target_filtering.target_type.pedestrian` | `true` → `false`（官方示例） | 对行人更保守地不走绕行；把行人排除在避障目标外要谨慎，确认停车/让行策略仍覆盖行人 |
| 路径优化 | `path_optimizer.param.yaml`：`mpt.option.steer_limit_constraint` | `false` → `true` | 考虑车辆最大转向角限制，窄路/U 形弯/环岛不超出道路；可能降低可行解速度/成功率 |
| 可行驶区域检查 | 同文件 `use_footprint_polygon_for_outside_drivable_area_check` | `false` → `true` | 原来只查 footprint 四角，可能漏掉边越界；改为按多边形检查更安全，计算更重 |
| 障碍物停车 | `obstacle_stop.param.yaml`：`check_inside.pointcloud` | `false` → `true` | 除检测目标外，也对输入点云中障碍停车；可弥补漏检但容易受噪声/地面误报影响 |
| 点云停车横向余量 | 同文件 `lateral_margin.pointcloud` | `0.3` → `0.6` m | 扩大停车判定宽度；**不得超过** `motion_velocity_planner.param.yaml` 中 `pointcloud_preprocessing` 的横向 margin（默认 2.0 m），否则点在预处理就被裁掉 |

### 3.4 调参闭环

1. 复现并量化问题（记录 rosbag、参数快照、车辆/环境条件）。
2. 只改一个参数或一组强相关参数，写清预期与代价。
3. 在相同路线/场景重复测试，使用第 4 节指标或规划仿真对比。
4. 通过后写回 `autoware_<component>_config` 并提交到自己的 fork；保留 preset/参数备份。

## 4. 性能评测

### 4.1 控制器跟踪性能

`autoware_control_performance_analysis` 分析控制器跟踪性能并监控车辆行驶状态：

```bash
# 启动 Autoware、初始化车辆并发送目标以生成路线后：
ros2 launch autoware_control_performance_analysis control_performance_analysis.launch.xml

# 新终端（先 source）运行 PlotJuggler
source ~/autoware/install/setup.bash
ros2 run plotjuggler plotjuggler
```

- 若无 ROS 2 插件：`sudo apt install ros-$ROS_DISTRO-plotjuggler-ros`；Autoware `dev_tools` 角色只装 `ros-$ROS_DISTRO-plotjuggler`，不含 ROS 2 插件。
- PlotJuggler 把 buffer 加到最大 100，导入布局 `src/universe/autoware_universe/control/autoware_control_performance_analysis/config/controller_monitor.xml`。
- 指定/确认四个话题：`/localization/kinematic_state`、`/vehicle/status/steering_status`、`/control_performance/driving_status`、`/control_performance/performance_vars`；勾选 `If present, use the timestamp in the field [header.stamp]`。
- 驾驶后可在数据区导出统计值（min/max/average）或全部 CSV，便于不同控制器/参数对比；曲线噪声大可调 `control_performance_analysis.param.yaml` 的 `odom_interval`、`low_pass_filter_gain`。
- 提示：按住 Ctrl 选两条曲线后用右键拖拽可画 XY 轨迹；更多快捷键见 PlotJuggler Help → Cheatsheet。

### 4.2 实时性能：隔离测量方法

目标是最小化每个 callback 的响应时间；问题可能来自 OS（调度/内存分配）或用户代码。官方方法：

1. **单节点执行**：用 `ros2_single_node_replayer` 在全栈运行时录制目标节点的所有输入话题，再单独回放给该节点，消除其他节点干扰。注意 ROS 2 Humble 时该工具不支持 service/action 录制，主逻辑依赖 service/action 的节点效果有限。
2. **隔离 CPU 核**：固定频率、关闭 Turbo、减少定时器中断、offload RCU、隔离超线程配对核；需要支持 `CONFIG_NO_HZ_FULL`、`CONFIG_RCU_NOCB_CPU` 的自编内核，并用 `isolcpus=... rcu_nocbs=... rcu_nocb_poll nohz_full=... intel_pstate=disable` 等启动参数。可用 `cat /proc/softirqs` 检查，再切 `userspace` governor 并 `scaling_setspeed` 固定频率，`/sys/devices/system/cpu/cpufreq/boost` 写 0 关 Turbo。
3. **单独运行节点**：按 README 用回放工具启动节点，`taskset --cpu-list -p <target cpu> <pid>` 绑核；测量时尽量关闭其他应用以减少 LLC 干扰。
4. **测量与可视化**：在源码中埋时间戳/性能计数器，用 `pmu_analyzer` 测任意代码段耗时与硬件计数器（如 minor-faults、cache misses、instructions）。

官方案例的结论（思路比具体数字更有用）：

- **Sensing**（`ring_outlier_filter`）：主要波动来自 `minor-faults`（软缺页）与 LLC cache misses。用 `heaphook` 预分配/避免运行时堆分配；大点云尽量原地/零拷贝处理，减少 PCL `fromROSMsg`/`toROSMsg` 与额外 buffer；大消息如地图在全系统尽量只保留一份。
- **Planning**（behavior velocity `detection_area`）：默认 `for area → for point → within()` 复杂度约 O(N²·M)；先算 detection area 最小外接圆做快速排除，绝大多数点无需进入 `within()`，实际耗时显著下降。多条循环、点云/路径/多边形反复遍历是常见瓶颈，先看 Big O 再考虑微优化。

> 官方页面上的参考值时点较早，并非 2.0.0 实测；要与自己的系统/版本对照，先在目标机器测基线。

## 5. AWSIM 车辆集成（第 7 步）

1. **准备 Unity 工程**：按 AWSIM `Setup Unity Project` 文档配置 Unity。
2. **加入自己的车辆**：准备车辆 3D 模型（`.dae` 或 `.fbx`），按 AWSIM `AccelVehicle` 文档加入车辆并配置传感器 URDF。
3. **加入自定义环境**：推荐 `.fbx`；材质与贴图放在独立目录便于 Unity 导入/替换；按 AWSIM `Scene Class` 文档接入场景。
4. **用 `e2e_simulator.launch.xml` 启动 Autoware**：

```bash
ros2 launch autoware_launch e2e_simulator.launch.xml \
  map_path:=<YOUR-MAP-PATH> \
  vehicle_model:=<YOUR-VEHICLE-MODEL> \
  sensor_model:=<YOUR-SENSOR-MODEL>
```

- 默认 `simulator_type=awsim`、`use_sim_time=true`；诊断图用 `config/system/diagnostics/autoware-awsim.yaml`。
- `autoware_launch` 0.53.0 自带 `vehicle/awsim_labs_vehicle_launch` 与 `sensor_kit/awsim_labs_sensor_kit_launch` 作为 AWSIM 车辆/套件示例。
- 还可按 AWSIM 文档加入交通流、NPC、由 Lanelet2 生成点云等。
- 实车与仿真的调试差异：仿真里指令响应几乎没有延迟，实车需要按第 7 节分析启动延迟。

## 6. 集成额外传感器：以相机为例（第 8 步）

官方相机集成要求：只要能以 `sensor_msgs/Image` 发布 BGR 图像即可；常用路线是 **V4L2**（USB UVC、GMSL2 经专用驱动暴露 `/dev/video*`）。

| 接口 | 快门触发 | 即插即用 | 时延/带宽特点 | 典型驱动与条件 |
|---|---|---|---|---|
| GMSL2 | 支持 | 否 | 超低时延、最高约 6 Gbps；车规首选 | 需相机+ECU 专用驱动、设备树、FSYNC 同步；可用 `ros2_v4l2_camera` / `gscam`；触发可用 `sensor_trigger` |
| USB3 | 需额外触发硬件 | 是（UVC） | 低时延、约 5 Gbps；即插即用 | `ros2_v4l2_camera` / `uvc_camera` / `gscam`；注意 `/dev/media*` 枚举异常时换线/换 USB3 口 |
| GigE | 需额外触发硬件 | 视产品 | 低时延、约 1 Gbps、最长约 100 m | 需解码 RTP 的 `gscam` 或专用驱动；配 IP/MTU/网卡 |

- `ros2_v4l2_camera` 关键参数：`video_device`（如 `/dev/video0`）、`image_size`（如 `[1920,1280]`）、`pixel_format`（`YUYV`/`UYVY`）、`camera_frame_id`、`camera_info_url`。
- 话题约定：原始图 `image_raw`，去畸变后 `image_rect_color`；Autoware 感知默认读 `/sensing/camera/cameraN/image_rect_color` 与 `camera_info`（相机未去畸变时需加 `image_proc` RectifyNode；具体见 [T3 相机集成](/tutorials/integration/vehicle-sensor)）。
- **标定**：内参用于去畸变与 3D→2D 投影/红绿灯识别；LiDAR-相机融合还需外参，按 T3 顺序完成。
- **时间同步**：无同步时图像检测/分割通常可用，低车速下红绿灯与 LiDAR-相机融合也可工作；高速/高精度场景需要快门触发与 FSYNC/SOF/SOE 对齐才能保证多相机与多传感器一致时序。
- 日志可选用 `accelerated_image_processor` 把 `Image` 压成 `CompressedImage`（`jpeg_quality` 如 80），但感知模块仍需要 `Image`。

## 7. 减少启动延迟

官方定义：**启动延迟** = (a) Autoware 输出的速度/加速度指令首次变为非零 → (b) 实测车速首次变为正值。仿真里响应近乎瞬时，实车会受到多个环节影响：

| 来源 | 现象 | 处理方向 |
|---|---|---|
| **滤波器延迟** | `vehicle_cmd_gate` 对加速度/加加速度变化做 jerk 过滤，从负加速度（停车保持）切到正加速度时可能几百毫秒不响应 | 确认滤波器参数与需求；避免把滤波器当成故障 |
| **换挡延迟** | 自车初始在 P 挡；控制器在挡位切到 D 前持续发停车指令；挡位执行与回报本身有延迟 | 只能优化底盘换挡速度与回报延迟；注意只影响初始 P 挡场景 |
| **制动延迟** | 制动系统机械/液压动作不能瞬时释放，残余制动力阻碍起步 | 通过车辆标定/底盘调校减少制动释放延迟 |
| **油门响应** | 推油门到车轮扭矩建立需要时间（惯性、电机响应）；过度优化会牺牲能效 | 底盘侧标定；Autoware 侧可提高初始油门但会带来高初始加速度、影响舒适性 |
| **初始加速度/油门映射** | `raw_vehicle_cmd_converter` 用加速度-油门映射表；默认表在零速时低于约 0.3 m/s² 的加速度对应 0 油门，导致起步迟滞 | 1) 调 `velocity_smoother` 的 `engage_velocity`、`engage_acceleration` 提高初始加速度；2) 调 `raw_vehicle_cmd_converter` 参数里的 `csv_path_accel_map` / `csv_path_brake_map` 或在表中提高初始加速度对应的油门 |

```text
autoware_launch/config/vehicle/raw_vehicle_cmd_converter/raw_vehicle_cmd_converter.param.yaml
  csv_path_accel_map / csv_path_brake_map → 指向你的标定表
默认表位于 autoware_universe/.../autoware_raw_vehicle_cmd_converter/data/default/
  accel_map.csv、brake_map.csv（改 accel 表后通常也要同步更新 brake 表）
```

- 让自动驾驶更“跟手”时，先量化当前延迟来自哪一环，再决定改车辆还是改 Autoware；不要靠盲目加大初始加速度掩盖机械/通信延迟。

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 所有模块都必须能单独启动后才算正常 | 模块联动靠话题/诊断状态；调试时可关无关模块，但最终验收要在完整启动下检查 `diagnostic_graph` 与组件状态 |
| 改参数只改命令行不写回配置 | 命令行适合试验；确认后写回 `autoware_<component>_config` 并重新构建（非 symlink 安装时尤其需要） |
| 直接照抄官方 YTU 调参数值 | 那是特定校园、车辆、传感器组合的示例；先测基线，明确 trade-off 再调 |
| 用 NDT 以外的定位源却沿用默认诊断图 | 默认诊断图依赖 NDT 的 scan_matching_status；不改 `localization.yaml` 会无法进入 AUTO |
| 打开相机/雷达只需改 `perception_mode` | 2.0.0 无此参数；须在 fork 中 include 相机雷达识别 launch，并配置相机/ROI 话题、YOLOX 模型与 fusion 数组长度 |
| 无 CUDA 还开高精度红绿灯检测/CNN 分类 | 默认 `use_high_accuracy_detection=true` 与 CNN 需要 TensorRT/CUDA；改 false 与分类类型 0（HSV） |
| `detected_objects_filter_method` 改 position 后却以为过滤范围自动同步 | 还要改 `object_position_filter.param.yaml` 的范围/UNKNOWN 开关；否则目标仍被裁掉 |
| 减小 `soft_margin`/提高点云停车余量无上限 | 点云横向余量不能超过 motion_velocity_planner 预处理的横向 margin，否则点在预处理就被去掉 |
| PlotJuggler 没装 ROS 插件/没改 buffer | 需 `ros-$ROS_DISTRO-plotjuggler-ros`、buffer 调到 100、按布局指定四个话题并勾选 header.stamp |
| 把实测延迟都归因于 Autoware | 换挡、制动释放、油门响应、机械与通信延迟都算启动延迟；分环节测量再改 |
| 相机接上 `image_raw` 就完事 | 还需去畸变/内参、外参（相机-LiDAR）、时间同步与感知 launch/fusion 配置；默认 `component_perception` 不启用相机 |
| 把 AWSIM 与实车启动顺序混用 | 先启动 AWSIM，再启动 `e2e_simulator.launch.xml`；实车用 `autoware.launch.xml` |

## 相关页面

- [教程总览与阅读地图](/tutorials/)
- [T2 实车集成：总体流程与仓库](/tutorials/integration/overview)
- [T3 实车集成：车辆/传感器模型与标定](/tutorials/integration/vehicle-sensor)
- [T4 实车集成：车辆接口](/tutorials/integration/vehicle-interface)
- [T5 实车集成：建图与地图](/tutorials/integration/maps)
- 本页：T6 实车集成：启动、调参与评测
- [T7 模型训练与部署](/tutorials/ml-models)
- [T8 开发与调试技巧](/tutorials/dev-debug)
- [启动与运行架构](/architecture/launch-runtime)
- [数字孪生仿真：AWSIM](/simulation/awsim)
- [场景仿真与评测（延伸）](/simulation/scenario-eval)
- [地图、模型与数据准备](/installation/artifacts)
- [无 CUDA 环境](/installation/artifacts#_5-无-cuda-环境)

## 原始文档引用

- <https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/vehicle/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/system/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/map/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/sensing/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/localization/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/perception/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/planning/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/control/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/tuning-parameters-and-performance/tuning-parameters/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/tuning-parameters-and-performance/tuning-parameters/localization-tuning/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/tuning-parameters-and-performance/tuning-parameters/perception-tuning/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/tuning-parameters-and-performance/tuning-parameters/planning-tuning/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/tuning-parameters-and-performance/evaluation/evaluating-controller-performance/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/tuning-parameters-and-performance/evaluation/evaluating-real-time-performance/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/awsim-integration/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/integrating-sensors/integrating-cameras/>
- <https://docs.autoware.org/main/tutorials/others/reducing-start-delays/>
- <https://github.com/autowarefoundation/autoware_launch/tree/0.53.0>

> 以上链接指向官方文档原文或固定版本仓库；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
