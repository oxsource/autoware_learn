---
title: 实车集成：建图与地图
description: Autoware 2.0.0 实车建图：map_path 所需文件（lanelet2_map.osm、pointcloud_map.pcd、map_projector_info.yaml）、点云 SLAM 与预处理（降采样、分片、SOR）、Vector Map Builder 与 Lanelet2 元素、UTM→MGRS 转换、地图服务商与 planning simulator 验证。
---

# 实车集成：建图与地图

> **一句话定位**：Autoware 的 Map 组件需要三样东西——点云地图（`.pcd`）、Lanelet2 矢量地图（`.osm`）和投影信息（`map_projector_info.yaml`）；本页说明如何制作、预处理、转换投影并用规划仿真验证它们。

<div class="page-meta">
  <span>教程 · 8 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页后，你应该能够：

- 列出 `map_path` 目录中 Autoware 读取的地图文件与用途，区分几种投影类型。
- 选择点云建图路线（MMS 与 SLAM 工具），解释 SLAM 选择要点并了解常见开源方案的特点。
- 对原始点云做离群过滤与 0.1–0.2 m 降采样；在地图超过约 2 GB 时用 `autoware_pointcloud_divider` 分片并生成 metadata。
- 用 Vector Map Builder 创建 Lanelet2 地图，添加停止线、人行横道、红绿灯、减速带、检测区域等 regulatory elements，或用 `bag2lanelet` 快速生成简单车道。
- 判断何时需要 UTM→MGRS 转换，按步骤完成转换并写出正确的 `map_projector_info.yaml`。
- 用 `planning_simulator.launch.xml map_path:=...` 验证自己制作的地图，并避开投影、网格、路径名与点云过大等常见坑。
- 根据场景与资源在自建 SLAM、专业 MMS/服务商与快速验证三条路线间做选择。

## 本节精要

- `map_path` 目录至少包含：**`lanelet2_map.osm`**（矢量地图）、**`pointcloud_map.pcd`**（点云地图，单个文件或分片目录）、**`map_projector_info.yaml`**（投影信息）；分片点云还需要 `pointcloud_map_metadata.yaml`。
- `map_projector_info.yaml` 支持的 `projector_type`：`Local`、`MGRS`、`LocalCartesianUTM`、`LocalCartesian`、`TransverseMercator`。文件不存在时旧逻辑会从 Lanelet2 读取 MGRS，但该 fallback 已**弃用**，请显式写出投影文件。
- 点云地图：大型高精度场景常用 MMS，较小场景可用开源 LiDAR SLAM；SLAM 选择优先看**回环检测、图优化、是否支持 GNSS/IMU 与传感器要求**。官方对比只测了两套算法、单数据集与位置误差，不能当作通用排名。
- 点云要降采样到约 **0.1–0.2 m**；单文件约超过 **2 GB** 时改用动态分片加载：`autoware_pointcloud_divider`（autoware_tools，2.0.0 为 0.8.0）默认 20 m × 20 m 分格、0.2 m 降采样并写 metadata。注意工具会**清空输出目录**。
- 矢量地图：推荐 TIER IV **Vector Map Builder**（浏览器、需账号）或 Unity 的 **MapToolbox**；JOSM 需大量手工修改，不推荐。`bag2lanelet` 可从带自车位姿的 rosbag 快速生成**单车道**简单 lanelet，适合快速试验。
- Lanelet2 元素包括 lanelet/车道与线串，以及停止线、人行横道、红绿灯、减速带、检测区域等 regulatory elements；在规划仿真中对应到停车、通行、限速等行为/限制。
- 投影不是必须转 MGRS：只有需要 MGRS 时才用 `pc_utm_to_mgrs_converter`；该工具**硬编码 UTM 35 区北半球**（改源码才能换区/南半球），需要 EGM2008 geoid 数据，输出为 ASCII 且只保留 X/Y/Z 字段（不含 intensity）。

### 地图制作路线与流程

先选制作路线，再按步骤查看产物与风险；三条路线最终都交付同一套 `map_path` 三件套。

<MapCreationFlow initial-route="self" />

## 1. Autoware 读取的地图文件

```text
<YOUR-MAP-DIRECTORY>/          # 传给 map_path 的目录
├── lanelet2_map.osm           # 矢量地图（Lanelet2）
├── pointcloud_map.pcd         # 点云地图（单文件，或分片 PCD 目录）
├── map_projector_info.yaml    # 投影信息
└── pointcloud_map_metadata.yaml  # 仅分片点云地图需要
```

- `map_path` 指向**目录**，不是 `.osm` 或 `.pcd` 文件。
- `map_projector_info.yaml` 告诉 `autoware_map_projection_loader` 使用哪种投影；支持的 `projector_type`：`Local`、`MGRS`、`LocalCartesianUTM`、`LocalCartesian`、`TransverseMercator`。
- 如果文件不存在，loader 会回退到 `MGRS` 并从 Lanelet2 地图读取 grid；**该 fallback 已弃用**，请显式创建投影文件。
- 如果地图文件名不是默认的 `lanelet2_map.osm` / `pointcloud_map.pcd`，启动时加 `lanelet2_map_file:=...` / `pointcloud_map_file:=...`。
- `autoware_tools`（`tools.repos`，2.0.0 固定 0.8.0）提供 `bag2lanelet`、`autoware_pointcloud_divider`、`autoware_pointcloud_projection_converter`（MGRS → Transverse Mercator）等地图工具；先按 [安装设置](/installation/settings) 导入 `tools.repos` 并构建。

## 2. 创建点云地图

### 2.1 MMS 还是 SLAM？

| 方案 | 适合 | 优点 | 代价 / 注意 |
|---|---|---|---|
| **MMS（移动测量系统）** | 高精度、大范围城市/高速 | 专业传感器与定位精度高，成品质量稳定 | 设备与作业成本高，不一定适合较小场地 |
| **开源 LiDAR SLAM** | 相对较小的区域、已有 LiDAR/IMU/GNSS 数据 | 成本低，可直接用录制数据生成 `.pcd` | 精度依赖场景、传感器与调参；需检查回环、漂移与后期处理 |

SLAM 选型先看：是否支持**回环检测（loop closure）**、**位姿图优化**、**GNSS/IMU**（可选或必需），以及你的 LiDAR 型号与 ROS 版本。LiDAR 里程计会累积漂移，回环/图优化/GNSS 用来压低漂移；不同算法对 IMU 轴数（6 轴/9 轴）要求不同。

### 2.2 常见开源 SLAM 速览

> 完整清单见官方 [Available Open Source SLAM](https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/open-source-slam/)。下表为常见选项摘要，具体支持型号与用法以各仓库 README 为准。

| 方案 | 传感器 | ROS 版本 | 回环 | 说明 |
|---|---|---|---|---|
| `lidar_slam_ros2` | LiDAR、IMU（可选）、GNSS（可选） | ROS 2 | 有 | 官方 Tips 提到的常用 ROS 2 方案；按 README 可写出 Autoware 兼容的 `pointcloud_map/`、`map_projector_info.yaml` 与 Lanelet2 地图 |
| `LIO-SAM` | LiDAR、IMU、GNSS（可选） | ROS 1 / ROS 2 | 有 | 经典 LiDAR-惯性因子图方案，输出精度依赖 IMU 与标定 |
| `hdl_graph_slam` | LiDAR、IMU（可选）、GNSS（可选） | ROS 1 | 有 | 3D Graph SLAM + NDT 里程计/回环，可加 GPS/IMU/地面约束 |
| `FAST-LIO-LC` / `FAST_LIO_SLAM` | LiDAR、IMU、GPS（可选） | ROS 1 | 有 | FAST-LIO 加回环/图优化或 SC-PGO |
| `LeGO-LOAM` / `LeGO-LOAM-BOR` | LiDAR、IMU（可选）/仅 LiDAR | ROS 1 / ROS 2 | 有 | 轻量 3D SLAM；BOR 版本有 ROS 2 fork |
| `SC-A-LOAM` / `SC-LeGO-LOAM` | LiDAR（+IMU） | ROS 1 | 有 | 基于 ScanContext 的回环 |
| `DLIO` | LiDAR、IMU | ROS 2 | 有 | 直接 LiDAR-惯性里程计（表中列出回环支持） |
| `KISS-ICP` / `GenZ-ICP` / `Kinematic-ICP` | LiDAR（+里程计） | ROS 2 | 无 | 轻量里程计；长时间大场景需另配回环/图优化或 GNSS |
| `IA-LIO-SAM` / `FD-SLAM` / `ISCLOAM` 等 | 按各自 README | 多为 ROS 1 | 多为有 | 研究型方案，按场景与传感器评估 |

**官方对比页面**在单次数据（Velodyne VLP-16 + Applanix LVX GNSS/INS，真值平均位置精度约 0.06 m）上比较 `hdl_graph_slam` 与 `lidar_slam_ros2`：

| 算法（该次测试） | 平均位置误差 x | y | z |
|---|---:|---:|---:|
| `hdl_graph_slam` | 11.903 m | 3.888 m | 13.905 m |
| `lidarslam_ros2` | 8.950 m | 2.819 m | 16.496 m |

官方明确提醒：该结果只来自**一个数据集、一种传感器配置**，且未用 IMU、只测位置误差、不测姿态误差、按手工矩阵对齐而非 TF，**不能当作通用排名**；选型前必须用自己的车与环境数据测试。若自动回环失败，可考虑 `interactive_slam` 手动优化位姿图。

### 2.3 点云预处理

Autoware 使用的点云地图建议降采样到约 **0.1–0.2 m 体素**，以降低计算与显存/内存带宽占用。

**CloudCompare 处理（教程示例）**

```bash
sudo snap install cloudcompare
```

1. 导入原始点云；
2. 用 **SOR（Statistical Outlier Removal）** 去除离群点（默认参数可作为起点）；
3. 用 **Subsample / Space** 方式降采样（教程示例设为 `0.2` m，需按地图范围与机器性能调整）；
4. 保存为 `.pcd`。

**点云过大：分片加载**

如果地图仍太大（PCD 约 **2 GB** 以上），可用 `autoware_pointcloud_divider` 做动态分片加载：默认按 **20 m × 20 m** 分格，默认 leaf size **0.2 m**，并生成 `pointcloud_map_metadata.yaml`。

```bash
ros2 launch autoware_pointcloud_divider pointcloud_divider.launch.xml \
  input_pcd_or_dir:=<INPUT_DIR> \
  output_pcd_dir:=<OUTPUT_DIR> \
  prefix:=<PREFIX>
```

- `<INPUT_DIR>` 与 `<OUTPUT_DIR>` 使用**绝对路径**。
- ⚠️ 工具运行前会**删除 `<OUTPUT_DIR>` 下所有文件**；不要把地图目录本身作为输出目录。
- 输出为 `<OUTPUT_DIR>/pointcloud_map.pcd/`（分片 PCD 目录）与 `<OUTPUT_DIR>/pointcloud_map_metadata.yaml`；把两者复制到你的地图目录，与 `lanelet2_map.osm`、`map_projector_info.yaml` 放在一起。
- 分片点云目录结构参考 [分片点云地图教程](https://docs.autoware.org/main/tutorials/others/using-divided-map/)，操作步骤见 [T8 分片点云地图](/tutorials/dev-debug#_8-分片点云地图)。

**动态物体去除（可选，注意过时）**：社区有 `dynamic_object_removal` 用 LiDAR CenterPoint 检测结果移除点云中的动态物体，但官方警告该包可能过时：其 README 使用旧包名 `lidar_centerpoint`，在 2.0.0 中包名是 `autoware_lidar_centerpoint`。使用前检查仓库最新状态。

## 3. 创建矢量地图（Lanelet2）

### 3.1 工具选择

| 工具 | 类型 | 建议 |
|---|---|---|
| **Vector Map Builder**（TIER IV） | 浏览器 Web 工具（需 TIER IV 账号） | **推荐**；以点云为底图创建 lanelet、添加 regulatory elements；教程主线 |
| **MapToolbox**（AutoCore） | Unity 插件 | 开源可选，适合熟悉 Unity 的团队 |
| **JOSM** | Java OpenStreetMap 编辑器 | 开源但需要大量手工修改才能兼容 Autoware，**不推荐** |
| **bag2lanelet**（autoware_tools） | ROS 工具 | 从带自车位姿的 rosbag 自动生成简单 lanelet；**只能生成单车道地图**，适合快速试验（例如先人工驾驶采集路线再让 Autoware 回放），复杂路网仍用 Vector Map Builder |

### 3.2 用 Vector Map Builder 创建

1. 注册/登录 TIER IV 账号并打开 [Vector Map Builder](https://tools.tier4.jp/feature/vector_map_builder_ll2/)。
2. 点击 `File` → `Import PCD`，上传你的 `pointcloud_map.pcd` 作为底图。
3. 点击 `Create` → `Create Lanelet2Maps`，填写地图名与 **MGRS 网格**（教程示例 `35T` + `PF`，即 `35TPF`），点击 `Create`。
4. 在 `Lanelet2Maps` 栏开启 `Lanelet` 模式，沿点云创建车道；可修改 lanelet 宽度、连接两个/多个 lanelet，并在右侧设置 `speed limit`。
5. 添加需要的 regulatory elements（见 3.3）。
6. `File` → `Export Lanelet2Maps` 导出 `.osm`。
7. 把导出的 `lanelet2_map.osm`、点云 `pointcloud_map.pcd` 与 `map_projector_info.yaml` 放到同一目录。

投影文件示例（在 Vector Map Builder 中创建 lanelet 时填写的 MGRS 网格）：

```yaml
projector_type: MGRS
vertical_datum: WGS84
mgrs_grid: <YOUR-MGRS-GRID>   # 例如 35TPF
```

> `vertical_datum` 必须与点云一致：来自 UTM→MGRS 转换的点云使用 `EGM2008`；原始 PCD 使用 WGS84 高程则用 `WGS84`。若文件不存在会尝试从 Lanelet2 读取 MGRS，但 fallback 已弃用。

如果 `.osm` 或 `.pcd` 文件名不同于默认值，启动时加参数：

```bash
ros2 launch autoware_launch planning_simulator.launch.xml \
  map_path:=<YOUR-MAP-FOLDER-DIR> \
  vehicle_model:=<YOUR-VEHICLE-MODEL> \
  sensor_model:=<YOUR-SENSOR-KIT> \
  lanelet2_map_file:=<YOUR-LANELET-MAP-NAME>.osm \
  pointcloud_map_file:=<YOUR-POINTCLOUD-MAP-NAME>.pcd
```

### 3.3 Lanelet2 元素与规划行为

| 元素 | 作用 | 相关规划行为 / 教程 |
|---|---|---|
| **Lanelet / Lane / Linestring** | 描述车道边界、行驶方向、连接与速度限制 | 路由、车道保持、速度限制；是其他元素的基础 |
| **停止线 Stop Line** | 在车道指定位置设置停止线 | stop line velocity 模块：车辆在停止线前停下并重新起步；Vector Map Builder 在 `Abstraction` 中选择 `Stop Line` 放置 |
| **人行横道 Crosswalk** | 标注人行横道及关联信号灯 | crosswalk 模块：有行人/红灯时减速停车、等待再通行（见 [进阶场景](/simulation/planning/advanced-scenarios)） |
| **红绿灯 Traffic Light** | 交通灯位置、关联车道与信号 | 红绿灯速度/规划行为；配合仿真红绿灯发布或真实感知 |
| **减速带 Speed Bump** | 路面减速带位置 | 规划减速通过 |
| **检测区域 Detection Area** | 指定需要检测的区域 | 感知/规划在该区域关注目标 |

> 每个元素在 Vector Map Builder 中创建后，都建议用规划仿真验证：导出地图 → 启动 `planning_simulator.launch.xml` → 设置 `P`/`G` → 观察 RViz 中停止线/人行横道/红绿灯标记与车辆行为。

## 4. 投影：UTM→MGRS 转换

### 4.1 什么时候需要转换

Autoware 支持多种投影，**不是必须转 MGRS**。如果你的点云与矢量地图以及定位流程约定使用 MGRS，则用 Leo Drive 的 [pc_utm_to_mgrs_converter](https://github.com/leo-drive/pc_utm_to_mgrs_converter) 把 UTM 点云转换为 MGRS 格式，并把 `map_projector_info.yaml` 写成 MGRS。

### 4.2 安装与准备

依赖 ROS 2、PCL conversions 与 GeographicLib；转换会把椭球高转换为 EGM2008 正高，需要下载 geoid 数据：

```bash
sudo apt install ros-$ROS_DISTRO-pcl-conversions geographiclib-tools
sudo geographiclib-get-geoids egm2008-1
```

如果没有 geoid 数据，转换器会打印 `Failed to convert Height from Ellipsoid to Orthometric` 并把点高度设为 0。

```bash
cd <PATH-TO-YOUR-ROS-2-WORKSPACE>/src
git clone https://github.com/leo-drive/pc_utm_to_mgrs_converter.git
cd ..
colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release
```

> ⚠️ **硬编码警告**：转换器在 `src/pc_utm_to_mgrs_converter.cpp` 中固定使用 **UTM 35 区、北半球**（`gnss_stat_utm.zone = 35;`、`gnss_stat_utm.northup = true;`）。如果你的地图在别的 UTM 区或南半球，必须修改这两行后重新编译。

### 4.3 配置原点与运行

1. 从 GNSS/INS 的 `NavSatFix` 获取局部 UTM 原点的纬度、经度、椭球高，用在线工具转换为 UTM 的 **Northing、Easting** 与椭球高。
2. 修改 `pc_utm_to_mgrs_converter.param.yaml` 的 `Northing`、`Easting`、`ElipsoidHeight`。
3. 修改 `pc_utm_to_mgrs_converter.launch.xml` 的 `input_file_path` 与 `output_file_path` 为你的输入/输出 PCD 路径。
4. 启动转换：

```bash
ros2 launch pc_utm_to_mgrs_converter pc_utm_to_mgrs_converter.launch.xml
```

成功时终端会打印 `Saved <N> data points saved to <OUTPUT-MAP-PATH>`。注意输出为 **ASCII PCD**，只有 **X/Y/Z** 字段，不保留 intensity 等其它字段。

### 4.4 写 `map_projector_info.yaml`

```yaml
projector_type: MGRS
vertical_datum: EGM2008
mgrs_grid: <YOUR-MGRS-GRID>   # 例如 35TPF
```

- 转换器**不会打印 MGRS grid**；把原点经纬度用在线工具转换为 MGRS，取前段（网格带 + 100 km 方格，如 `35TPF`）。
- 因为转换器写的是正高，`vertical_datum` 用 `EGM2008`。
- 你的 `lanelet2_map.osm` 必须使用**相同的 MGRS 网格**；否则地图投影不一致会导致定位/规划异常。更多字段见 `autoware_map_projection_loader` README 与地图设计文档。

## 5. 地图服务商

如果无法自己建图，可以使用官方列出的 Autoware 兼容地图服务商：

| 服务商 | 建图技术 | 提供地图类型 |
|---|---|---|
| [MAP IV, Inc.](https://www.map4.jp/) | SLAM | 点云地图 + 矢量地图 |
| [AISAN TECHNOLOGY CO., LTD.](https://www.aisantec.co.jp/) | MMS | 点云地图 + 矢量地图 |
| [TomTom](https://www.tomtom.com/) | MMS | 矢量地图（AutoStream 专有格式） |

> TomTom 提供的是 AutoStream 格式，不是 Lanelet2；可用开源 AutoStreamForAutoware 转换，但转换器仍处于早期阶段并有已知限制。

## 6. 用规划仿真验证地图

```bash
source ~/autoware/install/setup.bash
ros2 launch autoware_launch planning_simulator.launch.xml \
  map_path:=$HOME/autoware_data/maps/tutorial_map/ \
  vehicle_model:=YOUR_VEHICLE \
  sensor_model:=YOUR_SENSOR_KIT \
  vehicle_id:=YOUR_VEHICLE_ID
```

按 [规划仿真主流程](/simulation/planning/lane-driving)：启动后在 RViz 用 `P` 设置初始位姿、`G` 设置目标位姿，检查：

- 地图点云是否显示、是否与 Lanelet2 车道对齐；
- 规划路径是否沿 lanelet 生成、是否出现预期速度限制/停止线/人行横道/红绿灯标记；
- 如果定位/坐标异常，优先检查 `map_projector_info.yaml` 的投影类型、`mgrs_grid`、`vertical_datum` 与 Lanelet2/PCD 是否一致；
- 地图有中文或空格路径不影响测试，但建议用简单路径；`map_path` 必须用 `$HOME`（或绝对路径），不要写 `~`。

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 地图文件都放在目录里但没写 `map_projector_info.yaml` | 文件存在时按它选投影；缺失会回退从 Lanelet2 读 MGRS，但 fallback 弃用，应显式写出投影文件 |
| 点云很大仍坚持单文件加载 | PCD 约 2 GB 以上建议用 `autoware_pointcloud_divider` 分片并保留 `pointcloud_map_metadata.yaml`，否则加载与定位负担很重 |
| 把地图目录本身作为 `pointcloud_divider` 的输出目录 | 工具会**先删除输出目录所有文件**；必须用独立输出目录，再把结果复制回地图目录 |
| 点云不做降采样直接用于定位 | 建议降采样到约 0.1–0.2 m，降低计算与内存带宽；CloudCompare 可用 SOR + Space 0.2 m 起步 |
| 把官方 SLAM 对比结果当通用排名 | 结果只来自一个数据集/传感器配置、无 IMU、只测位置误差；选型要用自己的数据实测 |
| 直接把 JOSM 导出的 `.osm` 当 Autoware 地图 | JOSM 需要大量手工修改才能兼容，官方不推荐；优先 Vector Map Builder 或 MapToolbox |
| 用 `bag2lanelet` 生成复杂路网 | 它只能生成单车道简单地图，适合试验；完整路网用 Vector Map Builder |
| Vector Map Builder 填的 MGRS 网格与实际点云不一致 | `map_projector_info.yaml` 的 `mgrs_grid` 必须与创建 lanelet 时填写、以及点云投影一致；否则定位/规划异常 |
| 点云来自 UTM→MGRS 却写 `vertical_datum: WGS84` | 转换器输出 EGM2008 正高，应用 `EGM2008`；`projector_type` 用 `MGRS` |
| 在非 UTM 35 区/南半球直接跑 `pc_utm_to_mgrs_converter` | 源码硬编码 `zone = 35`、`northup = true`；必须修改源码并重新编译 |
| 没下载 EGM2008 geoid 就转换 | 会打印 `Failed to convert Height from Ellipsoid to Orthometric` 并把高度设为 0；先 `sudo geographiclib-get-geoids egm2008-1` |
| 指望转换器保留 intensity 等字段 | 输出为 ASCII PCD 且只有 X/Y/Z；如需要 intensity 需自行处理或选择其他投影方案 |
| 地图文件名不是默认值却没传参 | 启动时加 `lanelet2_map_file:=...` 与 `pointcloud_map_file:=...` |
| 动态物体去除直接用 `lidar_centerpoint` | 该社区包 README 的旧包名在 2.0.0 是 `autoware_lidar_centerpoint`，且官方提示包可能过时，先检查仓库 |
| `map_path` 写 `~` 或指向 `.osm` 文件 | launch 不展开 `~`；`map_path` 是包含地图三件套的目录，不是单个文件 |

## 相关页面

- [首页总览](/)
- [教程总览与阅读地图](/tutorials/)
- [T2 实车集成：总体流程与仓库](/tutorials/integration/overview)
- [T3 实车集成：车辆/传感器模型与标定](/tutorials/integration/vehicle-sensor)
- [T4 实车集成：车辆接口](/tutorials/integration/vehicle-interface)
- 本页：实车集成：建图与地图
- [组件栈（上）：传感、地图、定位、感知](/architecture/components-environment)
- [规划仿真：车道行驶主流程](/simulation/planning/lane-driving)
- [地图、模型与数据准备](/installation/artifacts)
- [开发者附加设置、工具与部署](/installation/settings)

## 原始文档引用

- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/creating-vector-map/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/creating-vector-map/lanelet2/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/creating-vector-map/stop-line/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/creating-vector-map/crosswalk/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/creating-vector-map/traffic-light/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/creating-vector-map/speed-bump/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/creating-vector-map/detection-area/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/open-source-slam/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/open-source-slam/slam-comparison/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/pointcloud-map-pre-processing/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/converting-utm-to-mgrs-map/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/components/map/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
