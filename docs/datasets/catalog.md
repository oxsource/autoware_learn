---
title: 数据集详解与下载
description: 三套 Autoware 官方合作数据集详解：Istanbul Open Dataset 传感器、数据链接、topic 表与消息解释、定位评测报告；Bus-ODD 传感器、applanix_msgs 构建与 AWS CLI 整包/单 bag 下载（约 10.9 GB）；AutoCore.ai Ouster OS1-64 bag+pcap（约 553 MB）。
---

# 数据集详解与下载

> **一句话定位**：把三套数据集拆开看——Istanbul 的 topic 表与消息含义、Bus-ODD 的 `applanix_msgs` 依赖与 AWS CLI 下载命令、AutoCore.ai 的 LiDAR bag+PCAP 包，以及下载后的校验与回放清单。

<div class="page-meta">
  <span>数据集 · 3 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 列出 Istanbul Open Dataset 的传感器、数据链接、8 个 topic 与各消息含义，以及官方定位评测报告入口。
- 搭建 `applanix_msgs` 工作空间，用 AWS CLI 下载 Bus-ODD 整包（约 10.9 GB）或单个 bag。
- 下载并解压 AutoCore.ai 的 Ouster OS1-64 bag + PCAP（约 553 MB）。
- 对每个数据集运行 `ros2 bag info` 核对 topic、时长与消息类型，再决定单独回放或接入 `logging_simulator`。
- 避开话题名不一致、未构建自定义消息、单一传感器数据过度外推等常见坑。

## 本节精要

- **Istanbul**：1×Applanix POS LVX GNSS/INS + 1×Hesai Pandar XT32；Google Drive 提供点云地图（完整/角点/面特征，0.2 m 与 0.5 m 体素）、同步 ROS 2 bag 和原始 PCAP+GNSS/INS txt；官方 topic 表 8 个话题，并有定位性能评测报告（GitHub Discussion #5135，2024-08-28）。
- **Bus-ODD（ISUZU 巴士）**：1×VLP16、2×VLP32C、1×Applanix POS LV 120、3×Lucid Vision Triton 5.4MP 相机（左/右/前）与车辆状态报告；整包约 **10.9 GB**，用 AWS CLI `--no-sign-request` 下载；含原始 Applanix 消息，回放前必须构建并 source `applanix_msgs`。
- **AutoCore.ai**：Ouster OS1-64 的 ROS 2 bag + PCAP（同一时段、时长略异），zip 约 **553 MB**，S3 直链下载。
- **下载后第一步永远是 `ros2 bag info <bag>`**：核对实际话题、消息类型与时长；官方页面可能未列全 topic（Bus-ODD、AutoCore），或表与说明有命名差异（Istanbul 的 twist_with_covariance）。
- 这些数据是传感器/建图数据，**不等于完整 Autoware 场景**：回放前按需准备地图、模型、参数与自定义消息包；只想检查消息时可 `ros2 bag play` + RViz/`ros2 topic`。

## 数据集速查与下载

<DatasetCatalog initial-dataset="bus-odd" />

## 1. Istanbul Open Dataset

### 1.1 路线与传感器

数据集采集路线包含（官方标注桥梁与隧道）：Galata Bridge（小桥）、Eurasia Tunnel（长隧道、高程变化大）、2nd Bosphorus Bridge（长桥）、Kagithane-Bomonti Tunnel（小隧道），以及高架桥、道路交叉口、高速公路与密集城区等。

| 项目 | 内容 |
|---|---|
| 提供方 / 设备 | Leo Drive 便携建图套件（Mapping kit） |
| GNSS/INS | 1 × Applanix POS LVX GNSS/INS System |
| LiDAR | 1 × Hesai Pandar XT32 |
| 标定 | 通过 `/tf_static` 提供传感器标定 |
| 消息类型 | 标准 ROS 2 消息 + `autoware_sensing_msgs/msg/GnssInsOrientationStamped` |

### 1.2 数据链接

| 数据 | 链接 | 说明 |
|---|---|---|
| 点云地图 | [Google Drive](https://drive.google.com/drive/folders/1_jiQod4lO6-V2NDEr3d-M3XF_Nqmc0Xf?usp=drive_link) | 完整点云、角点特征点云、面特征点云；以 0.2 m 与 0.5 m 体素降采样导出 |
| ROS 2 bag | [Google Drive](https://drive.google.com/drive/folders/17zXiBeYlM90gQ5hV6EAWaoBTnNFoVPML?usp=drive_link) | 与建图数据同步采集；可假设点云地图与 GNSS/INS 数据为该 bag 的真值参考 |
| 原始采集数据 | [Google Drive](https://drive.google.com/drive/folders/1HmWYkxF5XvVCR27R8W7ZqO7An4HlJ6lD?usp=drive_link) | PCAP 点云 + 特征匹配后的 GNSS/INS txt |
| 定位性能评测报告 | [GitHub Discussion #5135](https://github.com/orgs/autowarefoundation/discussions/5135) | 报告日期 **2024-08-28**，用于参考该数据上的当前 Autoware 定位表现 |

### 1.3 Topic 列表

采集驱动：GNSS/INS 使用 [autowarefoundation/applanix](https://github.com/autowarefoundation/applanix)；LiDAR 使用 [tier4/nebula](https://github.com/tier4/nebula/tree/6d55141ef3cf39d5612e34f2646834d6cd4a7ae3)。

| Topic Name | Message Type | 用途 / 说明 |
|---|---|---|
| `/applanix/lvx_client/autoware_orientation` | `autoware_sensing_msgs/msg/GnssInsOrientationStamped` | GNSS/INS 姿态输出，可用于定位初始/朝向 |
| `/applanix/lvx_client/imu_raw` | `sensor_msgs/msg/Imu` | INS 的 9 轴 IMU 输出（ENU）；`yaw` 表示传感器朝向 |
| `/localization/twist_estimator/twist_with_covariance` | `geometry_msgs/msg/TwistWithCovarianceStamped` | 官方 topic 表所列 twist；说明段写作 `/applanix/lvx_client/twist_with_covariance`，**以 bag 内实际为准** |
| `/applanix/lvx_client/odom` | `nav_msgs/msg/Odometry` | 传感器相对驱动起点的位姿（`GeographicLib::LocalCartesian`）；**不是轮速里程计** |
| `/applanix/lvx_client/gnss/fix` | `sensor_msgs/msg/NavSatFix` | 纬度、经度、高度；高度为 **WGS84 椭球高** |
| `/clock` | `rosgraph_msgs/msg/Clock` | 回放/仿真时钟 |
| `/pandar_points` | `sensor_msgs/msg/PointCloud2` | Hesai Pandar XT32 点云 |
| `/tf_static` | `tf2_msgs/msg/TFMessage` | 传感器静态标定变换 |

### 1.4 消息解释与使用提示

- 驱动对大多数传感器发布标准 ROS 2 消息，并附自有消息类型作为补充；`/applanix/lvx_client/imu_raw` 提供 ENU 下的 9 轴 IMU 输出，`yaw` 为传感器航向。
- `/applanix/lvx_client/twist_with_covariance`（说明段命名）给出传感器的 twist 输出；回放前用 `ros2 bag info` 查清实际话题名。
- `/applanix/lvx_client/odom` 是从驱动起点起算的传感器位姿，采用 `GeographicLib::LocalCartesian`，**不要当轮速里程计**使用。
- `/applanix/lvx_client/gnss/fix` 给出纬度/经度/高度，其中高度是 WGS84 椭球高（不是正高/海拔；与地图高程基准比较时注意）。
- `/pandar_points` 为 LiDAR 点云；`/tf_static` 提供标定，可用于 RViz 中同时显示点云与传感器坐标。
- 可用 `/applanix/lvx_client/gnss/fix` 与点云地图做定位对照，并结合 Discussion #5135 报告设置评估流程。

```bash
# 下载并解压后（目录名以 Google Drive 实际文件为准）
source /opt/ros/$ROS_DISTRO/setup.bash
ros2 bag info <ISTANBUL_BAG_DIRECTORY>
```

## 2. Bus-ODD（ISUZU 巴士）

### 2.1 传感器与数据内容

| 项目 | 内容 |
|---|---|
| 项目 | Bus ODD（Operational Design Domain）项目，Leo Drive 的 ISUZU 巴士数据 |
| LiDAR | 1 × Velodyne VLP16；2 × Velodyne VLP32C |
| GNSS/INS | 1 × Applanix POS LV 120 |
| 相机 | 3 × Lucid Vision Triton 5.4 MP（左、右、前） |
| 其他 | 车辆状态报告（vehicle status report） |
| 静态变换 | 包含 `/tf` 话题 |
| 自定义原始消息 | `applanix_msgs/msg/NavigationPerformanceGsof50`、`applanix_msgs/msg/NavigationSolutionGsof49`（标准 GNSS 还有 `sensor_msgs/msg/NavSatFix`） |

S3 目录包含这些片段（官方 `aws s3 ls` 输出）：

```text
all-sensors-bag1_compressed/
all-sensors-bag2_compressed/
all-sensors-bag3_compressed/
all-sensors-bag4_compressed/
all-sensors-bag5_compressed/
all-sensors-bag6_compressed/
driving_20_kmh_2022_06_10-16_01_55_compressed/
driving_30_kmh_2022_06_10-15_47_42_compressed/
```

### 2.2 构建 `applanix_msgs`

回放 Applanix 原始消息前，必须构建并 source `applanix_msgs`（官方命令）：

```bash
# 创建并克隆工作空间
mkdir -p ~/applanix_ws/src && cd "$_"
git clone https://github.com/autowarefoundation/applanix.git
cd ..

# 构建 applanix_msgs 消息包
colcon build --symlink-install --packages-select applanix_msgs

# source applanix 工作空间（同时确保已 source Autoware Universe 工作空间）
source ~/applanix_ws/install/setup.bash
```

- 构建后新开终端也要 source `~/applanix_ws/install/setup.bash`（以及 ROS 2/Autoware 工作空间），否则仍无法识别原始消息类型。
- 官方页面未给出完整数据集 topic 表；下载后先 `ros2 bag info <bag>` 查看实际话题与类型，不要自行假设相机/车辆状态的话题名。

### 2.3 安装 AWS CLI 并下载

按 [AWS CLI 官方安装指南](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html) 安装。官方给出的 Linux x86_64 命令：

```bash
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install
```

下载整包（约 **10.9 GB**，无需 AWS 账号）：

```bash
aws s3 sync s3://autoware-files/recordings/bags/2022-08-22_leo_drive_isuzu_bags/ \
  ./2022-08-22_leo_drive_isuzu_bags --no-sign-request
```

查看可用文件：

```bash
aws s3 ls s3://autoware-files/recordings/bags/2022-08-22_leo_drive_isuzu_bags/ --no-sign-request
```

只下载单个 bag（示例：`all-sensors-bag1_compressed`）：

```bash
aws s3 sync s3://autoware-files/recordings/bags/2022-08-22_leo_drive_isuzu_bags/all-sensors-bag1_compressed/ \
  ./all-sensors-bag1_compressed --no-sign-request
```

### 2.4 回放步骤

1. 构建并 source `applanix_msgs`，同时 source Autoware Universe 工作空间。
2. 终端 A 启动 `logging_simulator.launch.xml`（按 [Rosbag 回放仿真](/simulation/rosbag-replay) 准备地图、模型与参数；若只验证消息可不启动 Autoware）。
3. 终端 B source 两个工作空间并播放 bag（按机器性能降速）：

```bash
source ~/applanix_ws/install/setup.bash
source ~/autoware/install/setup.bash
ros2 bag play <BAG_DIRECTORY> -r 0.2
```

4. 检查 `/tf`、LiDAR 点云、相机图像与 GNSS/Applanix 消息；记录实际话题并做必要重映射。

> 官方说明：数据集未提供逐 topic 的完整表，且包含压缩 bag（`*_compressed`）；先 `ros2 bag info` 确认存储格式、压缩图像话题与消息类型。

## 3. AutoCore.ai LiDAR 数据集

### 3.1 内容与背景

- 提供方：AutoCore.ai。
- 传感器：**Ouster OS1-64** LiDAR。
- 内容：同一时段录制的 **PCAP** 与 **ROS 2 bag** 文件，两者时长略有差异。
- 大小：zip 约 **553 MB**。
- 背景：[autoware_universe#562 评论](https://github.com/autowarefoundation/autoware_universe/issues/562#issuecomment-1102662448)。

```bash
# 下载并解压（S3 直链）
wget https://autoware-files.s3.us-west-2.amazonaws.com/recordings/bags/Lidar_Data_220414_bag_pcap.zip
unzip Lidar_Data_220414_bag_pcap.zip
```

### 3.2 校验与回放

```bash
source /opt/ros/$ROS_DISTRO/setup.bash
ros2 bag info <AUTOCORE_BAG_DIRECTORY>
ros2 bag play <AUTOCORE_BAG_DIRECTORY> -r 0.2
```

- 官方页面**未列出 topic 表**；解压后根据 `ros2 bag info` 确认话题，再决定是否重映射到 Autoware sensing 输入。
- PCAP 可用于离线解析/算法复现；由于 PCAP 与 bag 时长略有差异，按时间戳对齐后再比较。
- 只有单一 LiDAR，没有完整 GNSS/INS、相机与车辆接口；用它验证 LiDAR 驱动/点云链路，不要直接给出定位/规划全栈结论。

## 4. 下载与回放检查清单

| 步骤 | Istanbul | Bus-ODD | AutoCore.ai |
|---|---|---|---|
| 下载方式 | Google Drive（按需选点云/bag/原始） | AWS CLI `--no-sign-request`（整包约 10.9 GB 或单 bag） | S3 zip 直链（约 553 MB） |
| 额外消息/构建 | 标准消息 + `autoware_sensing_msgs`；无需额外 clone | **必须构建 `applanix_msgs`** | 无自定义消息 |
| 推荐首检 | `ros2 bag info` 核对 twist 话题名 | `ros2 bag info` 查 topic；确认 `applanix_msgs` 可解析 | `ros2 bag info` 查 LiDAR 话题 |
| 回放目标 | GNSS/INS + LiDAR 定位/建图对照 | 多传感器数据流与原始 Applanix 回放 | Ouster LiDAR 链路检查 |
| 官方特殊提示 | 点云地图与 GNSS/INS 可视为同步 bag 的真值参考；评测报告 2024-08-28 | 压缩 bag；官方未给完整 topic 表 | bag 与 PCAP 时长略有差异；官方未给 topic 表 |
| 共享前 | 见 [D3 匿名化](/datasets/anonymization) | 见 [D3 匿名化](/datasets/anonymization) | 见 [D3 匿名化](/datasets/anonymization) |

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| Bus-ODD 不构建 `applanix_msgs` 直接播放 | 会因未知消息类型失败或丢原始 Applanix 消息；先 clone `applanix` 并构建该消息包，再 source |
| 只 source Autoware 工作空间 | Bus-ODD 还需 `source ~/applanix_ws/install/setup.bash`；否则消息类型不可用 |
| 把 Istanbul 的 `odom` 当轮速里程计 | 它是 Applanix 驱动的 `GeographicLib::LocalCartesian` 传感器位姿（相对起点） |
| 把 `gnss/fix` 高程当海拔正高 | 那是 WGS84 椭球高；与地图正高/EGM2008 比较时需转换 |
| 不核对话题名直接重映射 | 官方 Istanbul 表中 twist 话题与说明段命名不一致；以 `ros2 bag info` 实际输出为准 |
| 把 Bus-ODD 的下载命令带上 `$` 提示符 | 官方文档里的 `$` 只是终端提示符；复制时不要包含 |
| 下载整包前没看空间 | Bus-ODD 整包约 10.9 GB，解压/后续处理还需额外空间；也可先只下单个 bag |
| 解压 AutoCore 后假设有完整 topic 表 | 官方只说明 Ouster OS1-64 bag+PCAP；用 `ros2 bag info` 查实际话题 |
| 用 AutoCore 结果评价完整 Autoware | 只有单一 LiDAR，没有完整定位/规划/车辆接口依赖 |
| 下载后直接当可商用/可再分发数据 | 官方页面未统一给出许可证；回数据入口核对来源与条款，本站不镜像数据 |

## 相关页面

- [首页总览](/)
- [D1 数据集总览与使用方式](/datasets/)
- 本页：数据集详解与下载
- [D3 数据匿名化与共享](/datasets/anonymization)
- [Rosbag 回放仿真](/simulation/rosbag-replay)
- [地图、模型与数据准备](/installation/artifacts)
- [建图与地图](/tutorials/integration/maps)
- [T8 开发与调试技巧](/tutorials/dev-debug)

## 原始文档引用

- <https://docs.autoware.org/main/datasets/>
- <https://github.com/autowarefoundation/applanix>
- <https://github.com/tier4/nebula/tree/6d55141ef3cf39d5612e34f2646834d6cd4a7ae3>
- <https://github.com/orgs/autowarefoundation/discussions/5135>
- <https://github.com/autowarefoundation/autoware_universe/issues/562#issuecomment-1102662448>
- <https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html>

> 以上链接指向官方文档、官方仓库或数据集入口；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
