---
title: 组件栈（上）：传感、地图、定位、感知
description: Autoware 架构 1.0 前四个组件：Sensing 输入与预处理、Map 文件与节点、Localization 估计与融合、Perception 目标/障碍物/占用栅格/红绿灯输出。
---

# 组件栈（上）：传感、地图、定位、感知

> **一句话定位**：七栈的前四个组件负责把“真实世界”变成可用的数据：Sensing 统一原始传感器输入并预处理，Map 提供地图与投影，Localization 估计自车位姿与运动，Perception 识别目标、障碍物与信号灯，最终交给 Planning。

<div class="page-meta">
  <span>架构设计 · 7 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 画出前四栈与 Planning 之间的数据流，说出每个组件的主要输入与输出。
- 说出 Sensing 的职责、典型预处理模块与关键输出话题。
- 列出 `map_path` 下的地图文件与目录约定，解释矢量地图、点云地图、投影信息各自的作用。
- 解释 Localization 的推荐架构（位姿估计 + 融合滤波 + 初始化）与默认输出话题。
- 概括 Perception 的四个子能力，以及它给 Planning 的关键输出。
- 说出 2.0.0 中若干真实限制：相机无 Sensing 预处理节点、雷达不在默认传感器套件、超声波尚无处理、地图投影 `Local` 无法使用 GNSS 等。

## 本节精要

- **Sensing** 是对厂商数据格式的抽象与基础预处理：车辆速度、GNSS/INS、IMU、LiDAR 点云、雷达等变成标准化话题；相机图像由驱动直接发布，Sensing 默认没有图像预处理节点。
- **Map** 只读文件、不订阅其他组件话题：矢量地图（Lanelet2）是路线、信号灯识别与行为预测所需；点云地图（PCD）用于 LiDAR 定位与部分感知；投影信息把局部坐标与大地坐标关联起来。
- **Localization** 通过位姿估计器、速度/加速度估计器、初始位姿与融合滤波器输出 `/localization/kinematic_state`、`/localization/acceleration` 和 `map → base_link` 的 tf；默认使用 NDT + gyro_odom。
- **Perception** 输出四类结果给 Planning：动态目标 `PredictedObjects`、障碍物点云、占用栅格地图（盲区）与红绿灯状态；它还输出 `TrackedObjects` 供 Diffusion Planner 使用。
- **2.0.0 的真实边界**：没有默认雷达套件、没有超声波处理；默认地图投影 `Local` 没有地理参考，GNSS 定位与 AD API 的经纬度位置都不可用。

## 1. 前四栈在系统中的位置

<div class="env-flow" role="img" aria-label="前四栈数据流：Sensing 把预处理后的传感器数据送给 Map、Localization 与 Perception，三者共同为 Planning 提供地图、自车位姿与感知结果">
  <div class="env-flow-node env-flow-source">
    <strong>Sensing</strong>
    <span>原始传感器 → 标准化话题与预处理</span>
  </div>
  <div class="env-flow-arrows" aria-hidden="true">→</div>
  <div class="env-flow-core">
    <div class="env-flow-node">
      <strong>Map</strong>
      <span>Lanelet2 · PCD · 投影信息</span>
    </div>
    <div class="env-flow-node">
      <strong>Localization</strong>
      <span>位姿 · 速度 · 加速度</span>
    </div>
    <div class="env-flow-node">
      <strong>Perception</strong>
      <span>目标 · 障碍物 · 占用栅格 · 信号灯</span>
    </div>
  </div>
  <div class="env-flow-arrows" aria-hidden="true">→</div>
  <div class="env-flow-node env-flow-sink">
    <strong>Planning</strong>
    <span>消费地图、自车状态与环境信息</span>
  </div>
</div>

| 组件 | 一句话职责 | 主要输出 | 下游使用者 |
|---|---|---|---|
| **Sensing** | 抽象传感器数据格式并做基础预处理 | 拼接点云、IMU 校正、GNSS 位姿、车辆速度 twist、雷达目标 | Localization、Perception |
| **Map** | 加载矢量地图、点云地图与投影信息 | `/map/vector_map`、`/map/pointcloud_map`、`/map/map_projector_info` 等 | Localization、Perception、Planning、Control、AD API |
| **Localization** | 估计自车位姿、速度与加速度 | `/localization/kinematic_state`、`/localization/acceleration`、`map → base_link` tf | Planning、Control、Perception |
| **Perception** | 识别动态目标、障碍物、盲区与红绿灯 | `PredictedObjects`、障碍物点云、`OccupancyGrid`、红绿灯状态 | Planning（部分信息也给 AD API 与评估工具） |

> 前四栈的共同目标：把“车在哪里、周围有什么、哪里能走、红灯还是绿灯”变成 Planning 可以直接消费的 ROS 2 消息。各组件之间的接口细节见 接口设计（整理中）。

点击下方任一栈，查看默认配置下的输入、输出与职责（默认展开 Sensing）：

<ArchLayers initial="sensing" />

## 2. Sensing：传感器数据抽象与基础预处理

Sensing 是“对原始传感器数据做基础预处理”的模块集合，同时定义了传感器数据的输入格式。它的两个核心角色：

- **抽象数据格式**：让不同厂商的传感器能以统一消息接入 Autoware。
- **执行通用基础预处理**：把原始数据变成 Localization 与 Perception 可用的标准话题。

### 输入数据类型

| 传感器数据 | 消息类型 |
|---|---|
| 点云（LiDAR、深度相机等） | `sensor_msgs/msg/PointCloud2` |
| 相机图像 | `sensor_msgs/msg/Image`、`sensor_msgs/msg/CompressedImage` |
| 雷达扫描 / 跟踪 / 目标 | `radar_msgs/msg/RadarScan`、`radar_msgs/msg/RadarTracks`、`autoware_sensing_msgs/msg/RadarObjects` |
| GNSS-INS 位置 / 姿态 / 速度 / 加速度 | `sensor_msgs/msg/NavSatFix`、`autoware_sensing_msgs/msg/GnssInsOrientationStamped`、`TwistWithCovarianceStamped`、`AccelWithCovarianceStamped` |
| IMU | `sensor_msgs/msg/Imu` |
| 超声波 | `sensor_msgs/msg/Range` |
| 车辆速度 | `autoware_vehicle_msgs/msg/VelocityReport` |

> 注意：表中部分类型（例如 GNSS 速度/加速度、超声波）在 2.0.0 中**没有定义标准话题**，默认启动文件也不使用它们；它们是 Sensing 设计文档列出的输入类型，不应当当作现成可用的接口。

### 默认模块与输出话题

| 数据 | 包 / 模块 | 处理内容 | 主要输出话题 |
|---|---|---|---|
| 车辆速度 | `autoware_vehicle_velocity_converter`（Core） | 把 `VelocityReport` 转成带协方差的 twist | `/sensing/vehicle_velocity_converter/twist_with_covariance` |
| GNSS/INS | `autoware_gnss_poser`（Core） | 用地图投影把 GNSS 位置和 INS 姿态转成 `map` 坐标系下的 `base_link` 位姿 | `/sensing/gnss/pose_with_covariance` |
| IMU | `autoware_imu_corrector`（Universe） | 校正陀螺零偏、尺度与标准差，估计陀螺零偏 | `/sensing/imu/imu_data` |
| LiDAR | `autoware_pointcloud_preprocessor` 或 `autoware_cuda_pointcloud_preprocessor`（Universe） | 裁剪自车/后视镜、运动畸变校正、去噪、按时间戳拼接 | `/sensing/lidar/concatenated/pointcloud` |
| 相机 | Sensing 组件中**没有**预处理节点 | 相机驱动直接发布图像；Perception 与部分 Localization 模块读取驱动话题 | 如 `/sensing/camera/traffic_light/image_raw` |
| 雷达 | `autoware_radar_*` 包（Universe） | 过滤雷达噪声并把数据转换为 Autoware 消息 | `/sensing/radar/detected_objects` |

几个实现细节：

- **点云预处理链**：驱动发布 `pointcloud_raw_ex` → 裁剪自车与后视镜 → 运动畸变校正（使用车辆 twist 与 IMU 角速度）→ ring outlier 去噪（去除雨滴、昆虫等）→ `concatenate_data` 按时间戳合并所有 LiDAR 并变换到 `base_link`，发布 `/sensing/lidar/concatenated/pointcloud`。
- **Sensing 不降采样点云**：拼接后的点云直接交给下游；Perception 的障碍物分割与 Localization 的 NDT 匹配会按各自需要再裁剪和降采样。
- **点类型**：默认要求 LiDAR 驱动输出 `PointXYZIRCAEDT`（X/Y/Z、强度、return type、channel、azimuth/elevation/distance、时间）；拼接后的点云使用 `PointXYZIRC`。
- **相机**：Autoware 不做图像去畸变；相机目标检测读取已校正的 `image_rect_color`，红绿灯识别读取原始 `image_raw`；YabLoc 与 AR tag 定位器可选读取相机图像。
- **雷达**：`autoware_launch` 0.53.0 的任何传感器套件都不包含雷达。若接入雷达，需要由传感器套件把所有雷达目标合并到 `/sensing/radar/detected_objects`，Perception 默认只读这个统一话题。
- **超声波**：2.0.0 没有读取、过滤或使用超声波数据的包，也没有默认启动的超声波驱动；若要接入需自行编写驱动与处理。

### 传感器套件如何启动 Sensing

一个 **sensor kit launch 包**负责启动某套传感器的驱动与预处理。`autoware_launch` 通过 `sensor_model` 参数选择套件，并把它的 `launch/sensing.launch.xml` 以 `/sensing` 命名空间包含进来。套件通常复用两个共享 launch 包：

- `autoware_sensor_driver_launch`：LiDAR 驱动（Nebula）等启动文件。
- `autoware_sensing_launch`：点云预处理、IMU corrector、雷达轨迹过滤等预处理启动文件。

## 3. Map：矢量地图、点云地图与投影信息

Map 组件为定位、路线规划、红绿灯检测以及行人/车辆轨迹预测提供高精地图。它有两个主要信息类型：

- **矢量地图（必须）**：描述道路网络、车道几何、交通灯等语义信息；路线规划、红绿灯检测、其他交通参与者路径预测都需要它。
- **点云地图（可选）**：用于 LiDAR 定位以及部分感知功能（例如与地图比较的障碍物分割）。如果车辆使用足够精确的其他定位方式（如基于相机定位），可以不使用点云地图。
- **投影信息（必须）**：定义局部地图坐标与大地坐标（经度、纬度、高度）的转换关系。

### `map_path` 目录结构

Map 组件只读文件，不订阅其他组件的话题。启动文件从 `map_path` 参数指向的目录读取地图：

```text
map_path/
├── lanelet2_map.osm               # 矢量地图（lanelet2_map_file 参数），可为单文件或目录
├── pointcloud_map.pcd             # 点云地图（pointcloud_map_file 参数），可为单文件或目录
├── pointcloud_map_metadata.yaml   # 分块点云地图的元数据（分块时必须）
├── lanelet2_map_metadata.yaml     # 分块矢量地图的元数据（可选）
└── map_projector_info.yaml        # 投影信息
```

### Map 节点与启动开关

这些节点运行在 `/map` 命名空间，由 `autoware_launch` 的 `component_map.launch.xml` 启动：

| 节点 | 包 | 作用 |
|---|---|---|
| `map_projection_loader` | `autoware_map_projection_loader`（Core） | 加载投影信息并发布；其他节点用它转换局部坐标与大地坐标 |
| `lanelet2_map_loader` | `autoware_map_loader`（Core） | 加载一个或一个目录的 Lanelet2 文件，按投影信息投影并发布矢量地图 |
| `pointcloud_map_loader` | `autoware_map_loader`（Core） | 加载一个或多个 PCD 文件，发布点云地图，并通过服务按区域提供地图 |
| `lanelet2_map_visualization` | `autoware_lanelet2_map_visualizer`（Core） | 把矢量地图转成 RViz 标记 |
| `vector_map_tf_generator` | `autoware_map_tf_generator`（Universe） | 在矢量地图中心广播 `viewer` 坐标系，仅 RViz 使用 |
| `map_hash_generator` | `autoware_map_loader`（Core） | 发布地图文件哈希，并通过服务提供 Lanelet2 文本 |

启动参数 `use_pointcloud_map`、`use_lanelet2_map`、`use_map_projection`、`use_map_tf_generator`、`use_map_hash_generator` 可分别开关各功能，默认全部为 `true`。

### 关键输出

| 输出 | 话题 / 服务 | 类型 | 主要用户 |
|---|---|---|---|
| 投影信息 | `/map/map_projector_info` | `autoware_map_msgs/msg/MapProjectorInfo` | GNSS poser、Localization、AD API、Lanelet2 loader |
| 矢量地图 | `/map/vector_map` | `autoware_map_msgs/msg/LaneletMapBin` | Localization、Perception、Planning、Control |
| 点云地图 | `/map/pointcloud_map` | `sensor_msgs/msg/PointCloud2` | Perception（如 compare map filter） |
| 分块点云服务 | `/map/get_partial_pointcloud_map`、`/map/get_differential_pointcloud_map`、`/map/get_selected_pointcloud_map` | 对应 `autoware_map_msgs/srv/*` | Localization（NDT 按需加载车辆周围地图）、Perception；`enable_selected_load` 默认 `false` |
| 分块矢量服务 | `/map/vector_map_metadata`、`/map/get_selected_vector_map` | `LaneletMapMetaData`、`GetSelectedLanelet2Map` | 2.0.0 默认无节点使用，需要开启 `enable_selected_map_loading` |

> 点云地图在 `enable_whole_load=true`（`autoware_launch` 默认）时会一次发布整张地图；分块地图应使用 partial/differential 服务加载车辆附近区域，避免整图加载与处理压力。

### 地图规格要点

**点云地图（PCD）**

- 与 `map_projection_loader` 发布的投影一致；支持单 PCD 文件或多 PCD 文件。
- 每个点必须含 X/Y/Z，可选 intensity 或 RGB。
- 覆盖整个运营区域，并留出与传感器探测范围匹配的缓冲区。
- 推荐点间距约 **0.1–0.2 m**；NDT 默认自行按 2.0 m 分辨率建立体素网格。
- 大型地图使用分块地图：沿平行于 x 轴、y 轴的线切成约 **20 m × 20 m** 的同样大小单元格，并附元数据；可用 `autoware_pointcloud_divider` 切分并生成元数据。
- 若要用 GNSS 定位，点云地图需使用全局坐标（地理参考）。

**矢量地图（Lanelet2）**

- 使用 Lanelet2 格式，并遵守 Autoware 的格式扩展规则。
- 必须包含车道形状与位置、交通灯、停止线、人行横道、停车位和停车场。
- 除道路起点/终点外，每条 Lanelet 都要有正确的前驱、后继、左邻与右邻连接。
- 每条 Lanelet 要包含交通规则：限速、通行权、行驶方向以及关联的交通灯、停止线与交通标志。
- 覆盖车辆整个运营区域；可以是单个 `.osm` 或目录（loader 会合并目录文件），多文件时需要 `lanelet2_map_metadata.yaml`。

**投影信息（`map_projector_info.yaml`）**

| 字段 | 含义 |
|---|---|
| `projector_type` | 投影类型：`Local`、`MGRS`、`LocalCartesianUTM`、`LocalCartesian` 或 `TransverseMercator`（区分大小写） |
| `vertical_datum` | 高程基准：`WGS84`（椭球）或 `EGM2008`（大地水准面）；除 `Local` 外都需要 |
| `mgrs_grid` | MGRS 网格，如 `54SUE`；仅 `MGRS` 使用 |
| `map_origin` | 地图原点的经纬度；用于 `LocalCartesianUTM`、`LocalCartesian`、`TransverseMercator` |
| `scale_factor` | `TransverseMercator` 的比例因子（默认 0.9996）；其他类型由 loader 设置固定值 |

重要限制：

- `Local` 投影下地图没有大地参考，**GNSS 定位与 AD API 的经纬度位置不可用**。
- `MGRS` 下地图所有点必须位于同一个 100 km 网格内；每个点的 X/Y 是该 MGRS 网格中的位置，Z 是高程。
- 若 `map_projector_info.yaml` 不存在，`map_projection_loader` 会回退为 `MGRS` 并从 Lanelet2 地图读取网格；该回退已废弃，不建议依赖。

## 4. Localization：估计位姿、速度与加速度

Localization 估计自车在 `map` 坐标系下的位姿、速度与加速度，供 Planning、Control 与 Perception 使用。设计目标包括：尽可能长时间稳定估计、能诊断估计稳定性并向错误监控系统报警、能适配不同传感器配置。官方也明确了非目标：不追求在所有环境下绝对可靠、不脱离预定义 ODD、不要求超过自动驾驶所需的精度。

### 典型传感器组合与适用边界

| 传感器组合 | 预期适用场景 | 可能失效的情况 | 能力 |
|---|---|---|---|
| 3D LiDAR + 点云地图 | 结构丰富的城市环境 | 乡村/高速/隧道等无结构环境；地图与环境不一致（积雪、施工）；遮挡；玻璃/反射/吸光物体；同频激光干扰 | 对点云地图定位误差约 **10 cm**；可夜间工作 |
| 3D LiDAR 或相机 + 矢量地图 | 车道线清晰、曲率平缓的公路或普通道路 | 车道线磨损/雨雪覆盖；急弯或路口；路面反光变化 | 横向位置校正；纵向可能不准，可融合 GNSS 改善 |
| GNSS | 开阔、遮挡少的乡村 | 隧道、建筑物遮挡信号 | 普通定位误差约 **10 m**；RTK-GNSS 可达约 **10 cm**；可不需要环境地图 |
| 相机（视觉里程计 / 视觉 SLAM） | 视觉纹理丰富的城市 | 无纹理环境；遮挡；强光照变化；黑暗 | 通过跟踪视觉特征估计里程计 |

此外，轮速传感器可用于平地/平滑路面的速度与行驶距离估计；IMU 可观测加速度与角速度，但存在温度相关零偏与积分漂移；地磁传感器与磁钉也可作为特殊定位配置。

### 推荐架构

Localization 的“必需架构”只规定输入输出；“推荐架构”把实现拆成可复用模块：

```text
传感器 + 地图
  ├─ 位姿估计器（Pose estimator）─────► PoseWithCovarianceStamped ┐
  ├─ 速度/加速度估计器（Twist/Accel）──► TwistWithCovarianceStamped ┤
  └─ 位姿初始化（Pose initializer）────► 初始位姿                   │
                                                                  ▼
                                        Kinematics fusion filter
                                        （EKF + stop filter + twist2accel）
                                                                  ▼
                                  /localization/kinematic_state
                                  /localization/acceleration
                                  map → base_link tf
```

| 模块 | 作用 |
|---|---|
| **Pose estimator（位姿估计器）** | 将外部传感器观测与地图匹配，估计 `map` 坐标系下的位姿及协方差，送入融合滤波器 |
| **Twist / Accel estimator** | 从内部传感器观测得到速度、角速度、加速度与角加速度及其协方差；Autoware 中由 `autoware_twist2accel` 根据速度变化加低通滤波计算加速度 |
| **Kinematics fusion filter（融合滤波器）** | 融合位姿估计与速度/加速度估计，输出最可能的位姿、速度、加速度与协方差；在 Autoware 中包含 EKF localizer、stop filter 与 `autoware_twist2accel` |
| **Pose initializer（位姿初始化）** | 计算初始位姿并送入融合滤波器；可使用 GNSS 位姿、用户给定位姿，或用 NDT 在 GNSS 位姿附近对齐得到；同时报告初始化状态 |
| **Localization diagnostics** | 综合多个定位模块的信息，监控位姿估计的稳定性与可靠性，向错误监控系统报告异常 |

### 默认配置与关键接口

默认启动配置使用 **NDT 作为位姿估计器**、**gyro odometer 作为速度估计器**。`component_localization.launch.xml` 通过两个启动参数选择估计器：

- `pose_source`：可选 `ndt`、`yabloc`、`eagleye`、`artag`、`lidar-marker`，多个值用下划线连接（如 `ndt_yabloc`），默认 `ndt`；选择多个时运行位姿估计器仲裁器（pose estimator arbiter）。
- `twist_source`：可选 `gyro_odom` 或 `eagleye`，默认 `gyro_odom`。

| 方向 | 话题 / 服务 / tf | 类型 | 说明 |
|---|---|---|---|
| 输入 | `/sensing/lidar/concatenated/pointcloud` | `sensor_msgs/msg/PointCloud2` | 拼接后的 LiDAR 点云，用于 NDT 匹配（需先经过点云预处理） |
| 输入 | `/sensing/imu/imu_data` | `sensor_msgs/msg/Imu` | 校正后的角速度 |
| 输入 | `/sensing/vehicle_velocity_converter/twist_with_covariance` | `geometry_msgs/msg/TwistWithCovarianceStamped` | 由车辆速度转换得到 |
| 输入 | `/sensing/gnss/pose_with_covariance` | `geometry_msgs/msg/PoseWithCovarianceStamped` | 自动初始化与 NDT 正则化使用 |
| 输入 | `/localization/initialize`（服务） | `autoware_localization_msgs/srv/InitializeLocalization` | `AUTO` 用 NDT 对齐；`DIRECT` 直接使用给定位姿；AD API 调用此服务 |
| 输出 | `/localization/kinematic_state` | `nav_msgs/msg/Odometry` | **当前位姿与 twist**，供 Planning、Control、Perception 等使用 |
| 输出 | `/localization/acceleration` | `geometry_msgs/msg/AccelWithCovarianceStamped` | 由 `autoware_twist2accel` 计算 |
| 输出 | `/localization/initialization_state` | `autoware_adapi_v1_msgs/msg/LocalizationInitializationState` | 状态包括 `UNINITIALIZED`、`INITIALIZING`、`INITIALIZED`（首次报告前为 `UNKNOWN`） |
| 输出 | `/tf` | `tf2_msgs/msg/TFMessage` | 发布 `map → base_link`；EKF localizer 默认以 50 Hz 发布位姿/tf |
| 输出 | `/diagnostics` | `diagnostic_msgs/msg/DiagnosticArray` | 误差椭圆过大或稳定性异常时报告 |

TF 结构要点：`earth` 是可选帧，默认没有任何 Autoware 启动文件发布 `earth → map`，地图投影信息负责关联 `map` 与地球坐标；`base_link` 是自车参考位姿（后轴中心在地面上的投影）；`autoware_map_tf_generator` 发布的 `viewer` 帧仅用于 RViz。

## 5. Perception：目标、障碍物、占用栅格与红绿灯

Perception 基于 Sensing 提供的数据识别周围环境，为 Planning 提供动态目标、静态障碍物、盲区与交通信号信息。设计强调 microautonomy 的模块化与接口清晰，并把“支持所有 ODD、达到 100% 准确率、完全无识别错误”列为**非目标**：它提供可扩展的基础平台，而不是穷尽所有复杂场景。

### 四个子能力

| 子能力 | 做什么 | 输出话题 | 典型输出内容 |
|---|---|---|---|
| **Object recognition（目标识别）** | 识别当前帧动态目标与建图时不存在的物体，并预测未来轨迹 | `/perception/object_recognition/objects` | `PredictedObjects`：类别、存在概率、形状、当前运动状态与预测路径 |
| **Obstacle segmentation（障碍物分割）** | 从点云中找出车辆必须避让或停在其前方的障碍物点 | `/perception/obstacle_segmentation/pointcloud` | 非地面点云，包含动态目标与静态障碍物（路缘、护栏、树木、墙体等） |
| **Occupancy grid map（占用栅格地图）** | 找出“没有传感器信息”的盲区，提示动态目标可能突然出现的区域 | `/perception/occupancy_grid_map/map` | `nav_msgs/msg/OccupancyGrid`：每个单元格的障碍物概率，未知区域表示盲区 |
| **Traffic light recognition（红绿灯识别）** | 识别红绿灯颜色与箭头方向 | `/perception/traffic_light_recognition/traffic_signals` | `TrafficLightGroupArray`：颜色、形状、状态（亮/灭/闪烁等）与置信度 |

目标与障碍物的区别：

- **Object recognition** 输出带类别、ID/协方差与预测路径的语义目标；`ObjectClassification` 支持 `UNKNOWN`、`CAR`、`TRUCK`、`BUS`、`TRAILER`、`MOTORCYCLE`、`BICYCLE`、`PEDESTRIAN`、`ANIMAL`、`HAZARD`、`OVER_DRIVABLE`、`UNDER_DRIVABLE`。
- **Obstacle segmentation** 只回答“这些点是不是障碍物”，不提供类别、速度与预测路径；草、水花、烟雾/蒸汽、报纸、塑料袋不属于它关注的障碍物。
- **Occupancy grid map** 表达的是概率与未知盲区，和前两者的输出语义不同。

另一个常用话题是 `/perception/object_recognition/tracking/objects`（`TrackedObjects`）：它是预测之前的跟踪结果，**Diffusion Planner** 会使用它。

### 输入与输出

| 来源 | 输入 |
|---|---|
| Sensing | `/sensing/lidar/concatenated/pointcloud`；相机 `image_rect_color`（目标检测）与 `image_raw`（红绿灯识别）；`/sensing/radar/detected_objects`（可选雷达） |
| Map | `/map/vector_map`；点云地图服务（`/map/get_differential_pointcloud_map`）或 `/map/pointcloud_map` |
| Localization | `/localization/kinematic_state`（车辆位姿与速度） |
| Planning | `/planning/mission_planning/route`（红绿灯识别据此选出与本车相关的交通灯） |
| 外部系统 | `/perception/traffic_light_recognition/external/traffic_signals`（例如 V2X 信号，由红绿灯仲裁器合并） |

| 输出 | 话题 | 类型 | 说明 |
|---|---|---|---|
| 动态目标 | `/perception/object_recognition/objects` | `autoware_perception_msgs/msg/PredictedObjects` | 当前帧/跟踪目标及其预测路径 |
| 跟踪目标 | `/perception/object_recognition/tracking/objects` | `autoware_perception_msgs/msg/TrackedObjects` | 预测之前的跟踪结果，Diffusion Planner 使用 |
| 障碍物 | `/perception/obstacle_segmentation/pointcloud` | `sensor_msgs/msg/PointCloud2` | 非地面障碍物点云，包含动态与静态障碍物 |
| 占用栅格 | `/perception/occupancy_grid_map/map` | `nav_msgs/msg/OccupancyGrid` | 盲区与占用概率 |
| 红绿灯 | `/perception/traffic_light_recognition/traffic_signals` | `autoware_perception_msgs/msg/TrafficLightGroupArray` | 红绿灯组状态、颜色、箭头方向等 |

### 2.0.0 参考实现要点

- `autoware.launch.xml` 用两个组件 launch 启动 Perception：
  - `component_perception.launch.xml`：LiDAR 管线（点云预处理、障碍物分割、占用栅格地图、目标识别）。
  - `component_traffic_light.launch.xml`：红绿灯识别。
- 参数位于 `autoware_perception_config`；可通过 `perception_config_pkg` 指定其他参数包。
- 目标识别按传感器配置提供不同 launch 文件：默认 `object_recognition_lidar.launch.xml`（LiDAR DNN 检测器 + LiDAR 聚类）；还提供 LiDAR + 相机 + 雷达、仅相机等版本。`lidar_detection_model` 参数按 `model_type/model_name` 选择模型，默认 `centerpoint`，还支持 `transfusion`、`bevfusion`、`pointpainting`、`apollo`、`clustering` 等。
- 典型对象识别流程：**检测器（Detector）→ 多目标跟踪器（Multi-object tracker）→ 预测（Prediction）**。检测器逐帧发布 `DetectedObjects`；跟踪器最多接收 12 路检测输入通道，为每个目标分配 ID 并估计速度（默认约 10 Hz 在定时器上发布）；`autoware_map_based_prediction` 结合矢量地图预测路径，并发布 `/perception/object_recognition/objects`。
- 障碍物分割默认使用 `autoware_ground_segmentation` 的裁剪与地面滤波；可选 CUDA 版本或 PTv3 语义分割。占用栅格默认使用 `autoware_probabilistic_occupancy_grid_map` 的 `pointcloud_based` 方法。
- 红绿灯识别默认对 `camera6` 与 `camera7` 运行：地图投影得到粗 ROI → fine detector 用 YOLOX 精定位 → 分类器判断机动车/行人信号灯颜色与箭头 → 用 LiDAR 点云预测遮挡 → 多相机融合 → 与外部 V2X 信号仲裁（arbiter）→ 人行横道信号灯估计器输出最终结果。

### 如何接入一个新的目标检测器

1. 让检测器发布 `autoware_perception_msgs/msg/DetectedObjects`，例如发布到 `/perception/object_recognition/detection` 命名空间。
2. 在目标识别 launch 文件中把它接到多目标跟踪器的一个空闲输入通道（`input/detection01` 至 `input/detection12`），并给通道起名。
3. 在 `autoware_perception_config` 的 `input_channels.param.yaml` 中配置该通道可信任的字段：存在概率、尺寸、类别、朝向，以及该通道能否创建新轨迹。

## 6. 把前四栈串成一条默认数据流

以 2.0.0 默认配置为例，可以看到前四栈如何接在一起：

1. **Sensing**：LiDAR 驱动发布原始点云 → 点云预处理与拼接 → `/sensing/lidar/concatenated/pointcloud`；同时 IMU 校正、GNSS 位姿、车辆速度 twist 发布到 `/sensing/...`。
2. **Map**：启动时读取 `map_path` 下的 `lanelet2_map.osm`、`pointcloud_map.pcd` 与 `map_projector_info.yaml`，发布 `/map/vector_map`、`/map/pointcloud_map`、`/map/map_projector_info`（分块地图通过服务按需返回）。
3. **Localization**：NDT 用拼接点云与点云地图匹配，EKF 融合 GNSS/IMU/车辆速度 → `/localization/kinematic_state`、`/localization/acceleration` 和 `map → base_link` tf。
4. **Perception**：拼接点云、相机图像、矢量地图、自车位姿与路线 → `PredictedObjects`、障碍物点云、占用栅格地图、红绿灯状态。
5. **Planning**：消费自车位姿与速度、矢量地图、目标/障碍物/盲区/信号灯信息，生成轨迹并交给 Control（见 组件栈（下），整理中）。

> 复习时先沿着“话题”检查每一步是否连通，再看某个具体算法。例如 NDT 没输出，先确认 `/sensing/lidar/concatenated/pointcloud` 与 `/map/get_differential_pointcloud_map` 是否正常，而不是直接改 EKF 参数。

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 把 Map 当成一个节点或一个话题 | Map 由多个 loader 节点组成，分别发布投影信息、矢量地图、点云地图与元数据/服务；Map 只读文件，不订阅其他组件的话题 |
| 以为点云地图永远必需 | 矢量地图是路线、红绿灯与预测所需；如果采用足够精确的非 LiDAR 定位方法（如相机定位），可以不用点云地图 |
| 矢量地图只画车道几何 | Lanelet2 还必须包含车道连接关系、交通规则、交通灯、停止线、人行横道、停车位与停车场，并遵守 Autoware 的扩展格式 |
| 点云地图与投影/矢量地图各用一套坐标 | 点云地图、矢量地图与 `map_projector_info.yaml` 必须使用一致投影，否则不同坐标系会互相错位 |
| 使用 `Local` 投影却期待 GNSS 与经纬度 | `Local` 没有大地参考，GNSS 定位与 AD API 的经纬度位置都不可用；GNSS 定位环境下应选合适的大地投影 |
| 分块地图不带元数据 | 分块点云地图必须提供 `pointcloud_map_metadata.yaml`；点云地图单元格约 20 m × 20 m，可用 `autoware_pointcloud_divider` 生成 |
| 以为 Sensing 负责相机预处理与雷达驱动 | 相机驱动直接发布图像，Sensing 默认不包含相机预处理节点；`autoware_launch` 0.53.0 没有默认雷达，也不启动任何超声波驱动 |
| 以为雷达扫描是默认输入 | Sensing 讨论的雷达输入是 `RadarScan` 等类型，但 2.0.0 默认 launch 不使用；雷达目标需要合并到 `/sensing/radar/detected_objects` |
| 以为定位只有 NDT 一个模块 | 默认 pose_source 是 `ndt`，但还支持 `yabloc`、`eagleye`、`artag`、`lidar-marker`；选择多个时会运行位姿估计器仲裁器；twist_source 可选 `gyro_odom` 或 `eagleye` |
| 把 `/localization/kinematic_state` 当成只有位姿 | 它是 `nav_msgs/msg/Odometry`，同时包含位姿与 twist；加速度单独发布在 `/localization/acceleration` |
| 以为 `earth` 帧默认已发布 | `earth` 是可选帧，默认没有任何 Autoware 启动文件发布 `earth → map`；地图投影信息负责关联 `map` 与地球坐标 |
| 把 Perception 的输出只记成“目标列表” | Perception 有动态目标、障碍物点云、占用栅格地图、红绿灯四类输出，语义分别不同；还有 Tracking 输出供 Diffusion Planner 使用 |
| 把 `PredictedObjects` 与 `TrackedObjects` 混为一谈 | `TrackedObjects` 是预测之前的跟踪结果，`PredictedObjects` 包含未来路径预测 |
| 以为障碍物分割会输出类别与速度 | 障碍物分割只输出障碍物点云，不带类别、速度与预测；类别与轨迹信息来自 Object recognition |
| 以为红绿灯识别只看相机图像 | 默认管线包括地图 ROI 投影、fine detector、分类器、LiDAR 遮挡预测、多相机融合与 V2X 信号仲裁 |
| 期待 Perception 支持所有 ODD、100% 准确率 | 这是官方明确列出的非目标；Perception 提供可扩展的基础能力与平台，具体 ODD 需要自行验证和扩展 |

## 相关页面

- [首页总览](/)
- [架构总览](/architecture/)
- [核心概念与仓库模型](/architecture/concepts-repos)
- [架构 2.0：生成器—选择器](/architecture/architecture-v2)
- 本页：组件栈（上）：传感、地图、定位、感知
- [组件栈（下）：规划、控制、车辆接口](/architecture/components-planning)
- 延伸阅读（整理中）：接口设计、启动与运行架构、安装总览、规划仿真主流程、建图与地图、开发与调试技巧

## 原始文档引用

- <https://docs.autoware.org/main/design/autoware-architecture-v1/components/sensing/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/components/map/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/components/localization/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/components/perception/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/components/perception/reference_implementation/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/components/sensing/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/components/map/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/components/localization/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/components/perception/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
