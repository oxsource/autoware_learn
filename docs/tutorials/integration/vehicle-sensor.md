---
title: 实车集成：车辆/传感器模型与标定
description: Autoware 2.0.0 车辆与传感器模型：vehicle_info/mirror/simulator 参数与 URDF，sensor_kit_description 标定文件（不再使用 individual_params）、sensing.launch 管线、相机/GNSS/IMU 集成、标定类型矩阵与顺序。
---

# 实车集成：车辆/传感器模型与标定

> **一句话定位**：把车的尺寸、轮距、3D 模型写进车辆描述包，把每个传感器的安装位置与内外参写进传感器套件描述包，并按顺序完成标定，让感知/定位/规划共享同一套准确坐标。

<div class="page-meta">
  <span>教程 · 8 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 说出车辆模型与传感器模型各自包含哪些包，以及它们如何被 `vehicle_model` / `sensor_model` 加载。
- 填写 `vehicle_info.param.yaml`、`mirror.param.yaml`、`simulator_model.param.yaml`，更新 URDF/xacro 与 3D 模型。
- 解释 Autoware 2.0.0 的标定文件放在哪里，为什么不再使用 `individual_params`。
- 读懂 `sensor_kit_calibration.yaml`、`sensors_calibration.yaml` 与 `sensor_kit.xacro`/`sensors.xacro` 的关系。
- 搭建 LiDAR / 相机 / GNSS-INS / IMU 的 launch 管线，并知道相机与速度话题的关键约定。
- 按正确顺序完成手动外参初值、地面-LiDAR、LiDAR-LiDAR、相机内参、LiDAR-相机与 LiDAR-IMU 等标定。
- 避开包名不匹配、标定放错目录、相机未去畸变、GNSS 缺少朝向消息等常见坑。

## 本节精要

- **车辆模型**包含两个包：`YOUR_VEHICLE_description`（`vehicle_info.param.yaml`、`mirror.param.yaml`、`simulator_model.param.yaml`、3D 网格、`vehicle.xacro`）与 `YOUR_VEHICLE_launch`（`launch/vehicle_interface.launch.xml`）。启动参数 `vehicle_model:=YOUR_VEHICLE` 会加载这两个包。
- **传感器套件**包含两个包：`YOUR_SENSOR_KIT_description`（`config/` 下三个标定文件 + `urdf/` 两个 xacro）与 `YOUR_SENSOR_KIT_launch`（`launch/sensing.launch.xml` 等）。`sensor_model:=YOUR_SENSOR_KIT` 加载这两个包。
- **Autoware 2.0.0 不再使用 `individual_params` 包**（`autoware_individual_params` 已归档）。标定只保存在 `<sensor_model>_description/config/`：`sensors_calibration.yaml`（`sensor_kit_base_link` 等相对 `base_link`）、`sensor_kit_calibration.yaml`（各传感器相对 `sensor_kit_base_link`）、`imu_corrector.param.yaml`。
- 坐标约定：`base_link` 在后轴中心投影到地面处；`sensor_kit_base_link` 通常取主 LiDAR 底部；`sensors_calibration.yaml` 是 `sensor_kit_base_link` 相对 `base_link` 的位姿，`sensor_kit_calibration.yaml` 是各传感器相对 `sensor_kit_base_link` 的位姿，格式均为 `x, y, z, roll, pitch, yaw`。
- **标定顺序建议**：CAD/测量值做手动外参初值 → 地面-LiDAR（只调 z/roll/pitch）→ LiDAR-LiDAR（完整位姿）→ 相机内参 → LiDAR-相机外参 → LiDAR-IMU；每完成一步把结果写回 `config/` 并重新构建/启动验证。
- 传感器 launch 约定：LiDAR 驱动与预处理在各自命名空间的 `pointcloud_container` 中运行并拼接为 `/sensing/lidar/concatenated/pointcloud`；相机感知默认读 `/sensing/camera/cameraN/image_rect_color` 与 `camera_info`；`gnss_poser` 需要 GNSS 驱动提供 `GnssInsOrientationStamped`；速度转换默认读 `/vehicle/status/velocity_status`（`VelocityReport`）。

## 1. 车辆模型

### 1.1 包结构

```text
YOUR_VEHICLE_launch/
├── YOUR_VEHICLE_description/
│   ├── config/
│   │   ├── mirror.param.yaml
│   │   ├── simulator_model.param.yaml
│   │   └── vehicle_info.param.yaml
│   ├── mesh/
│   │   └── <YOUR-VEHICLE-MESH-FILE>.dae (or .fbx)
│   └── urdf/
│       └── vehicle.xacro
└── YOUR_VEHICLE_launch/
    └── launch/
        └── vehicle_interface.launch.xml
```

复制 `sample_vehicle_launch` 后，记得修改两个包的 `package.xml` `<name>` 与 `CMakeLists.txt` `project(...)`：

```text
YOUR_VEHICLE_description
YOUR_VEHICLE_launch
```

启动参数 `vehicle_model:=YOUR_VEHICLE` 会加载 `YOUR_VEHICLE_description` 与 `YOUR_VEHICLE_launch`——规则就是 `<vehicle_model>_description` 与 `<vehicle_model>_launch`（例如 `sample_vehicle` 对应 `sample_vehicle_description` 与 `sample_vehicle_launch`）。关键是**启动参数拼接出的包名必须真实存在**。

只构建车辆相关包：

```bash
cd <YOUR-AUTOWARE-DIR>
colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release --packages-up-to YOUR_VEHICLE_description YOUR_VEHICLE_launch
```

### 1.2 `vehicle_info.param.yaml`：尺寸与运动学参数

这是规划、控制与感知最常使用的车辆尺寸文件。官方样例值（`sample_vehicle`）：

| 参数 | 含义 | 样例值 |
|---|---|---:|
| `wheel_radius` | 车轮半径（主要用于里程计换算） | 0.383 m |
| `wheel_width` | 轮胎横向宽度 | 0.235 m |
| `wheel_base` | 前轮中心到后轮中心距离（轴距） | 2.79 m |
| `wheel_tread` | 左/右轮中心横向距离（轮距） | 1.64 m |
| `front_overhang` | 前轮中心到车头 | 1.0 m |
| `rear_overhang` | 后轮中心到车尾 | 1.1 m |
| `left_overhang` | 左轮中心到车身左侧 | 0.128 m |
| `right_overhang` | 右轮中心到车身右侧 | 0.128 m |
| `vehicle_height` | 车高 | 2.5 m |
| `max_steer_angle` | 最大转向角（弧度） | 0.70 rad |

> 这些值必须按你的车实测/CAD 填写；差速底盘也需要给 `wheel_base` 设一个合理的伪值（见 T4）。

### 1.3 `mirror.param.yaml` 与后视镜裁剪

`mirror.param.yaml` 描述后视镜相对 `base_link` 的包围尺寸，用于点云预处理 CropBox 过滤掉车身与后视镜点。所有值单位为米，**右侧是负 y**（例如 `min_lateral_offset: -1.4`、`max_lateral_offset: 1.4`）。没有后视镜时全部设为 `0.0`。

传感器套件运行时**不直接读取**该文件；而是由脚本从 `vehicle_info.param.yaml` 与 `mirror.param.yaml` 生成传感器套件 `config/` 下的 `crop_box_filter_self.param.yaml` 与 `crop_box_filter_mirror.param.yaml`。改完车辆尺寸后要重新运行脚本（见 3.2）。

### 1.4 `simulator_model.param.yaml`

配置简单规划仿真器（`autoware_simple_planning_simulator`）的车辆模型行为：坐标系（`simulated_frame_id: "base_link"`、`origin_frame_id: "map"`）、`vehicle_model_type`（如 `DELAY_STEER_ACC_GEARED`）、初始化方式、采样时间、速度/加速度/转向限制与延迟、噪声开关、坡度仿真等。按你的车辆动力学参数填写。

### 1.5 3D 模型与 `vehicle.xacro`

- 3D 模型可用 `.fbx` 或 `.dae`，放在 `mesh/`。
- `vehicle.xacro` 把 `base_link` 与 3D 网格连接，并加载 `vehicle_info.param.yaml`（`xacro.load_yaml('$(find ..._vehicle_description)/config/vehicle_info.param.yaml')`）。
- 修改包名、网格路径，以及网格相对 `base_link` 的平移/旋转/缩放，使其与真实车辆坐标系对齐。
- 实车接口准备好后，在 `YOUR_VEHICLE_launch/launch/vehicle_interface.launch.xml` 中 include 你的接口 launch（见 [T4](/tutorials/integration/vehicle-interface)）。

## 2. 传感器模型

### 2.1 包结构与共享 launch

```text
YOUR_SENSOR_KIT_launch/
├── YOUR_SENSOR_KIT_description/
│   ├── config/
│   │   ├── imu_corrector.param.yaml
│   │   ├── sensor_kit_calibration.yaml
│   │   └── sensors_calibration.yaml
│   └── urdf/
│       ├── sensor_kit.xacro
│       └── sensors.xacro
└── YOUR_SENSOR_KIT_launch/
    ├── config/
    │   ├── concatenate_and_time_sync_node.param.yaml
    │   ├── crop_box_filter_mirror.param.yaml
    │   ├── crop_box_filter_self.param.yaml
    │   └── ...
    ├── data/
    └── launch/
        ├── camera.launch.xml
        ├── gnss.launch.xml
        ├── imu.launch.xml
        ├── lidar.launch.xml
        └── sensing.launch.xml
```

传感器套件复用 `autoware_launch` 仓库中的两套共享 launch：

- `autoware_sensor_driver_launch`：LiDAR 等驱动 launch，每个 LiDAR 型号一个文件（Nebula 驱动）。
- `autoware_sensing_launch`：点云预处理、拼接等共享处理节点。

### 2.2 标定文件放哪里（2.0.0 重要变化）

| 文件 | 内容 | 被谁读取 |
|---|---|---|
| `sensors_calibration.yaml` | `sensor_kit_base_link`（及其他直接相对 `base_link` 的传感器）相对 `base_link` 的位姿 | `sensors.xacro` |
| `sensor_kit_calibration.yaml` | 各传感器相对 `sensor_kit_base_link` 的位姿 | `sensor_kit.xacro` |
| `imu_corrector.param.yaml` | IMU 角速度偏置与标准差等校正参数 | 传感器套件的 `imu.launch.xml` |

- 三个文件都在 `YOUR_SENSOR_KIT_description/config/`。
- **Autoware 2.0.0 不使用 `individual_params` 包**；`autoware_individual_params` 已归档。`autoware.launch.xml` 给 `tier4_vehicle_launch` 传 `config_dir = $(find-pkg-share <sensor_model>_description)/config`。
- 若旧工作空间还有 `individual_params`：把 `individual_params/config/<VEHICLE_ID>/<SENSOR_KIT>/` 的文件复制到 `YOUR_SENSOR_KIT_description/config/`；用 `grep -rn individual_params src/sensor_kit/YOUR_SENSOR_KIT_launch` 找出并改路径；从 `.repos` 与 `package.xml` 移除依赖；重新 `colcon build`。
- 多辆车共用同一套传感器型号时，为每辆车建一个独立的 sensor model（如 `vehicle_1_sensor_kit`、`vehicle_2_sensor_kit`，launch 相同、标定不同），启动时用 `sensor_model:=vehicle_1_sensor_kit` 选择。`vehicle_id` 仍存在，但不再用于选择标定；控制参数可用 `use_individual_control_param:=true` 按 `vehicle_id` 读取 `config/trajectory_follower/<VEHICLE_ID>/`。

### 2.3 标定 YAML 格式

`x, y, z, roll, pitch, yaw`（欧拉角）为单位，初始可先写 `0`，后续用 CAD/测量值并标定。示例：

```yaml
# sensor_kit_calibration.yaml：sensor_kit_base_link -> 各传感器
sensor_kit_base_link:
  velodyne_top_base_link:
    x: 0.0
    y: 0.0
    z: 0.0
    roll: 0.0
    pitch: 0.0
    yaw: 0.0
  camera0/camera_link:
    x: 0.0
    y: 0.0
    z: 0.0
    roll: 0.0
    pitch: 0.0
    yaw: 0.0
```

```yaml
# sensors_calibration.yaml：base_link -> sensor_kit_base_link
base_link:
  sensor_kit_base_link:
    x: 0.0
    y: 0.0
    z: 0.0
    roll: 0.0
    pitch: 0.0
    yaw: 0.0
```

`sensor_kit.xacro` 用 `xacro.load_yaml` 读取 `sensor_kit_calibration.yaml`，把 `sensor_kit_base_link` 与每个传感器 frame 连接并实例化传感器宏；`sensors.xacro` 读取 `sensors_calibration.yaml`，把 `sensor_kit_base_link` 挂到 `base_link`，并可直接挂接少量相对 `base_link` 的传感器（如后 LiDAR）。

### 2.4 构建传感器包

```bash
cd <YOUR-AUTOWARE-DIR>
colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release --packages-up-to YOUR_SENSOR_KIT_description YOUR_SENSOR_KIT_launch
```

## 3. 传感器 launch 管线

`component_sensing.launch.xml` 在 `/sensing` 命名空间包含你的 `sensing.launch.xml`；`sensing.launch.xml` 再按架构 include `lidar.launch.xml`、`camera.launch.xml`、`gnss.launch.xml`、`imu.launch.xml`。

### 3.1 LiDAR 管线

每个 LiDAR 一个命名空间分组，组内三件事：

1. `autoware_sensing_launch/launch/pointcloud_container.launch.xml` 创建组件容器；
2. `autoware_sensor_driver_launch` 中对应型号的驱动 launch（如 `velodyne_VLP16.launch.xml`、`robosense_Bpearl.launch.xml`、`hesai_XT32.launch.xml`）把 Nebula 驱动加载进容器；
3. `autoware_sensing_launch/launch/pointcloud_preprocessor_cpu.launch.xml` 把 CropBox、畸变校正、Ring Outlier 等预处理节点加载进同一容器。

驱动发布 `<ns>/pointcloud_raw_ex`，预处理发布 `<ns>/pointcloud_before_sync`。注意 `target_container` 的绝对路径必须与组的命名空间一致。在 `lidar.launch.xml` 中替换 `sensor_frame`、`sensor_ip`、`data_port`、`max_range`、`scan_phase` 等；若 Nebula 没有对应型号 launch，可参考共享 launch 自写。

所有 LiDAR 的点云最后通过 `pointcloud_concatenation_cpu.launch.xml` 拼接为 `/sensing/lidar/concatenated/pointcloud`。在 `config/concatenate_and_time_sync_node.param.yaml` 中：

- `input_topics` 写入各 LiDAR 的 `pointcloud_before_sync` 话题；
- `lidar_timestamp_offsets` 与 `lidar_timestamp_noise_window` 长度必须与输入话题数量一致。

### 3.2 生成 CropBox 参数

修改车辆尺寸/后视镜参数后运行脚本，从车辆描述包生成传感器套件的 `crop_box_filter_self.param.yaml` 与 `crop_box_filter_mirror.param.yaml`：

```bash
cd <YOUR-AUTOWARE-DIR>
python3 src/launcher/autoware_launch/autoware_universe_launch/autoware_sensing_launch/scripts/generate_crop_box_params.py \
  src/vehicle/YOUR_VEHICLE_launch/YOUR_VEHICLE_description/config/vehicle_info.param.yaml \
  src/vehicle/YOUR_VEHICLE_launch/YOUR_VEHICLE_description/config/mirror.param.yaml \
  src/sensor_kit/YOUR_SENSOR_KIT_launch/YOUR_SENSOR_KIT_launch/config
```

若要改变预处理链路（如用 Dual Return Outlier 替代 Ring Outlier），不要简单 include `pointcloud_preprocessor_cpu.launch.xml`，而是参考它只把需要的节点加载到 LiDAR 容器。

### 3.3 相机集成

- 相机驱动可放在 `src/sensor_component/external/<YOUR-CAMERA-DRIVER>`，并记得加入 `repositories/autoware.repos`。
- 在 `camera.launch.xml` 启动驱动，并在 `sensing.launch.xml` include 它；`sample_sensor_kit_launch` 的 `sensing.launch.xml` 默认**不** include `camera.launch.xml`（样例车无相机驱动，只有交通灯相机转发）。
- 相机感知默认话题（`N` 从 0 起）：
  - `/sensing/camera/cameraN/image_rect_color`：去畸变图像，供 2D 检测（`autoware_tensorrt_yolox`）与相机-LiDAR 融合；
  - `/sensing/camera/cameraN/camera_info`：相机内参。
- 如果驱动话题名不同，在 `camera.launch.xml` 重映射或修改感知 launch；如果驱动不做去畸变，可用 `image_proc` 的 `RectifyNode` 生成去畸变图像。
- 把相机驱动加入传感器的 `package.xml`（`<exec_depend>`），构建传感器包后用 `ros2 launch <YOUR-SENSOR-KIT-LAUNCH> camera.launch.xml` 单独验证图像话题，再接入完整 launch。

### 3.4 GNSS/INS 与 IMU

- `gnss.launch.xml` 默认有 u-blox 与 Septentrio 选项；使用其他 GNSS/INS 时添加自己的驱动分支，并设置 `gnss_poser` 的 `navsatfix_topic_name` 与 `orientation_topic_name`。
- GNSS 驱动必须同时提供 **`autoware_sensing_msgs/msg/GnssInsOrientationStamped`**（如 `/autoware_orientation`），否则 `gnss_poser` 无法提供完整初始化姿态；`NavSatFix` 的 `header.frame_id` 必须是标定文件中定义的 GNSS 天线 frame。
- IMU 驱动加入 `imu.launch.xml`，更新 `imu_raw_name` 与 `imu_corrector_param_file`（指向你的 `_sensor_kit_description/config/imu_corrector.param.yaml`）；随后启动 `autoware_imu_corrector` 与 `gyro_bias_estimator`。若 GNSS/INS 已提供 IMU 话题，可直接用该话题作为 `imu_raw_name`，无需额外 IMU 驱动。
- `sensing.launch.xml` 还会启动 `autoware_vehicle_velocity_converter`，默认读取 `/vehicle/status/velocity_status`（`VelocityReport`）并输出给 `gyro_odometer`；如果你的车辆接口发布的话题不同，修改 `input_vehicle_velocity_topic`。

## 4. 标定类型与顺序

Autoware 需要多传感器融合，因此所有传感器的坐标系统一、位姿准确是前提。官方以 TIER IV [CalibrationTools](https://github.com/tier4/CalibrationTools) 为主线，也列出其他可选工具。

```text
CAD/测量值 + 手动外参初值（sensors_calibration / sensor_kit_calibration）
      │
      ├─► 地面-LiDAR 标定（z / roll / pitch）
      ├─► LiDAR-LiDAR 标定（完整位姿，依赖初值）
      ├─► 相机内参标定（标定板/棋盘格；先于 LiDAR-相机）
      │        └─► LiDAR-相机外参（依赖内参 + 手动初值）
      └─► LiDAR-IMU 标定（依赖初值；OA-LICalib 走 ROS 1 Docker）
```

| 标定类型 | 调整量 / 目标 | TIER IV 工具示例 | 数据与前置 |
|---|---|---|---|
| 手动外参初值 | 各传感器 x/y/z/roll/pitch/yaw 初值 | 直接改两个 `*_calibration.yaml` + RViz 观察 | 测量/CAD 数据、含原始 LiDAR/图像的 rosbag；当前 CalibrationTools 不再提供旧 `extrinsic_calibration_manager`，`tunable_static_tf_broadcaster` 默认被 `COLCON_IGNORE`，所以此步用描述包 + RViz 完成 |
| 地面-LiDAR | 仅 z、roll、pitch（相对 `base_link` 地面） | `ground_plane_calibrator` + `sensor_calibration_manager` | 尽量大而平的场地；bag 含**所有**要标定的 LiDAR 原始点云；x/y/yaw 仍需其他方法 |
| LiDAR-LiDAR | 子 LiDAR 相对主 LiDAR 完整位姿 | `mapping_based_calibrator`（全位姿）或 LiDAR-LiDAR 2D calibrator（x/y/yaw） | 手动初值；bag 含原始 LiDAR；建议前 5 秒静止；用去离群/去自车点云建图；AutoCore LL-Calib 也可选 |
| 相机内参 | 焦距、主点、畸变系数 | 相机内参标定工具（棋盘/圆点/AprilTag 板） | 棋盘格/标定板；可实时或 bag 的 `image_raw`；可参考 ROS `camera_calibration`、AutoCore 工具 |
| LiDAR-相机外参 | LiDAR 到相机图像刚性变换 | 交互式 `interactive_camera_lidar_calibrator`；tag-based PnP 自动标定 | **先完成相机内参** + 手动外参初值；bag 含 LiDAR 与相机图像/`camera_info`（压缩图像要设 `use_compressed`）；也可用 MATLAB/OpenCV/AutoCore 工具 |
| LiDAR-IMU | 6DoF 外参与时间偏移 | OA-LICalib / LI-Calib | bag 含 `PointCloud2` 与 `Imu`，采集时 6 轴充分运动；参考工具是 **ROS 1**，官方用 Docker 镜像提供环境 |
| Base-LiDAR | 与车体基准（如 z/roll/pitch） | `ground_plane_calibrator` 或 mapping-based base-lidar | 地面/自然特征 |
| 雷达-LiDAR | x/y/yaw | marker radar-lidar calibrator | 雷达反射标记 |
| 车辆标定 | 油门/刹车图谱、转向零偏 | `autoware_accel_brake_map_calibrator`、`autoware_steer_offset_estimator` | 属于车辆而非传感器标定，用于 Type B 或转向修正 |

> 标定完成后，把结果写回 `config/` 下的 YAML；重新构建传感器描述包（或确认 `--symlink-install` 生效）并重启相关 launch；在 RViz 中检查点云/图像重投影是否对齐，再进入实车。

## 5. 验证与常见误区

最小验证路径：

1. 构建车辆与传感器包；
2. 在规划仿真中启动：`ros2 launch autoware_launch planning_simulator.launch.xml vehicle_model:=YOUR_VEHICLE sensor_model:=YOUR_SENSOR_KIT map_path:=...`；
3. 用 `ros2 launch <YOUR-SENSOR-KIT-LAUNCH> sensing.launch.xml` 或完整 launch 检查传感器话题（`ros2 topic list`、RViz 点云/图像）；
4. 标定后用 RViz 检查 LiDAR 拼接、LiDAR-相机投影与定位初始化。

| 误区 / 坑 | 正确理解 |
|---|---|
| 仍在 `individual_params` 包中找标定 | Autoware 2.0.0 已归档该仓库；标定只在 `<sensor_model>_description/config/` 的三个文件里 |
| `vehicle_model` 值拼不出实际包名 | 启动参数会加载 `<value>_description` 与 `<value>_launch`；改包名后要同步 `package.xml`、`CMakeLists.txt`、目录名与启动参数 |
| 车辆尺寸改了但 CropBox 没更新 | CropBox 参数由脚本从 `vehicle_info.param.yaml` 与 `mirror.param.yaml` 生成；改尺寸后重新跑 `generate_crop_box_params.py` |
| `mirror.param.yaml` 右侧偏移写正数 | 右侧 y 为负；`min_lateral_offset` 通常为负（样例 -1.4） |
| `sensor_kit_calibration.yaml` 与 `sensors_calibration.yaml` 搞混 | 前者父坐标系是 `sensor_kit_base_link`（各传感器挂载），后者父坐标系是 `base_link`（整个套件安装）；格式是 x/y/z/roll/pitch/yaw |
| 直接跳过手动初值做 LiDAR-LiDAR / LiDAR-相机 | 这些工具需要合理的初始外参才容易收敛；先用 CAD/测量值与 RViz 修正初值 |
| 没做相机内参就做 LiDAR-相机外参 | 官方明确要求先完成相机内参，再使用交互式/自动 LiDAR-相机标定 |
| LiDAR 拼接话题数量对不上 | `concatenate_and_time_sync_node.param.yaml` 的 `input_topics`、`lidar_timestamp_offsets`、`lidar_timestamp_noise_window` 必须逐个对应 |
| 相机话题名不匹配 | 默认读 `/sensing/camera/cameraN/image_rect_color`（已去畸变）与 `camera_info`；不匹配要重映射或修改感知 launch；未去畸变可用 `image_proc` |
| GNSS 驱动只发 `NavSatFix` | `gnss_poser` 还需要 `GnssInsOrientationStamped`（如 `/autoware_orientation`）；`NavSatFix` 的 `frame_id` 要与标定里的 GNSS frame 一致 |
| `sample_sensor_kit_launch` 的 sensing 会帮你启动相机驱动 | 样例默认**不** include `camera.launch.xml`；需自己添加并 include |
| 以为当前 CalibrationTools 还有旧手动外参管理器 | 当前仓库已移除 `extrinsic_calibration_manager`，`tunable_static_tf_broadcaster` 默认禁用；手动初值直接用标定 YAML + RViz |
| 把 LiDAR-IMU 标定工具当 ROS 2 原生工具 | OA-LICalib 是 ROS 1 工具，官方通过 Docker 镜像提供环境；准备好 6 轴充分运动的 bag |
| 车辆接口速度话题名假设固定 | `sensing.launch.xml` 的 `vehicle_velocity_converter` 默认读 `/vehicle/status/velocity_status`；不同则改 `input_vehicle_velocity_topic` |

## 相关页面

- [首页总览](/)
- [教程总览与阅读地图](/tutorials/)
- [T2 实车集成：总体流程与仓库](/tutorials/integration/overview)
- 本页：实车集成：车辆/传感器模型与标定
- [T4 实车集成：车辆接口](/tutorials/integration/vehicle-interface)
- [T5 实车集成：建图与地图](/tutorials/integration/maps)
- [组件栈（上）：传感、地图、定位、感知](/architecture/components-environment)
- [启动与运行架构](/architecture/launch-runtime)
- [数据准备](/installation/artifacts)

## 原始文档引用

- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-and-sensor-model/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-and-sensor-model/creating-vehicle-model/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-and-sensor-model/creating-sensor-model/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-and-sensor-model/creating-individual-params/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-and-sensor-model/calibrating-sensors/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-and-sensor-model/calibrating-sensors/calibration-tools/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-and-sensor-model/calibrating-sensors/extrinsic-manual-calibration/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-and-sensor-model/calibrating-sensors/ground-lidar-calibration/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-and-sensor-model/calibrating-sensors/lidar-lidar-calibration/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-and-sensor-model/calibrating-sensors/intrinsic-camera-calibration/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-and-sensor-model/calibrating-sensors/lidar-camera-calibration/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-and-sensor-model/calibrating-sensors/lidar-imu-calibration/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
