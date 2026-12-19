---
title: 数据集总览与使用方式
description: Autoware 官方合作数据集总览：Istanbul Open Dataset、Bus-ODD（ISUZU 巴士）与 AutoCore.ai 激光雷达数据的传感器、格式、下载方式、在 Autoware 中回放的一般流程、来源说明与匿名化入口。
---

# 数据集总览与使用方式

> **一句话定位**：Autoware 社区合作伙伴提供的三套公开数据——Istanbul（建图 + GNSS/INS + LiDAR）、Bus-ODD（多传感器巴士）与 AutoCore.ai（单一 Ouster LiDAR）——本页帮你选数据集、下载、在 Autoware 中回放，并在共享前做匿名化。

<div class="page-meta">
  <span>数据集 · 3 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 说出官方三套合作数据集各自的提供方、传感器、数据内容与大小，按验证目标选择一套。
- 区分 PCD、ROS 2 bag、PCAP/txt、压缩 bag 与 `applanix_msgs` 等格式，知道哪些需要额外构建或转换。
- 按“下载 → 校验 → 准备依赖 → 单独回放或接入 logging simulator → 分析”的顺序使用数据集。
- 知道这些数据集不包含什么（完整 Autoware 地图/车辆接口不一定齐全），避免把单一传感器数据当成全栈基准。
- 找到来源与使用注意事项，并在共享自己的 bag 前进入数据匿名化流程。

## 本节精要

- 官方合作数据集三套：

| 数据集 | 提供方 / 场景 | 核心传感器 | 格式 | 大小 / 下载 |
|---|---|---|---|---|
| **Istanbul Open Dataset** | Leo Drive 建图套件；桥梁、隧道、高速与密集城区 | Applanix POS LVX GNSS/INS + Hesai Pandar XT32 LiDAR | 点云地图（PCD）、ROS 2 bag、原始 PCAP/txt | Google Drive，按文件大小为准 |
| **Bus-ODD（ISUZU 巴士）** | Leo Drive / Bus ODD 项目；公交巴士多传感器 | 1×VLP16、2×VLP32C、Applanix POS LV 120、3×Lucid Triton 5.4MP 相机、车辆状态 | 压缩 ROS 2 bag、`applanix_msgs` | 整包约 **10.9 GB**，AWS CLI |
| **AutoCore.ai LiDAR** | AutoCore.ai；单一 LiDAR 数据 | Ouster OS1-64 | ROS 2 bag + PCAP | zip 约 **553 MB**，S3 直链 |

- **只回放消息**：单独 `ros2 bag play` 即可检查 topic/驱动；**接入 Autoware**：需要匹配的地图、模型、参数与工作空间，按 [Rosbag 回放仿真](/simulation/rosbag-replay) 的思路启动 `logging_simulator.launch.xml`。数据集并不保证自带可直接使用的 Lanelet2/点云地图或完整车辆接口。
- **必须先构建自定义消息**：Bus-ODD 含 `applanix_msgs/msg/NavigationPerformanceGsof50` 与 `NavigationSolutionGsof49`，播放前要 clone `autowarefoundation/applanix` 并 `colcon build --packages-select applanix_msgs`，再与 Autoware 工作空间一起 source。
- 下载方式：Istanbul 用 Google Drive；Bus-ODD 用 AWS CLI（`aws s3 sync ... --no-sign-request`，可整包或单 bag）；AutoCore.ai 直接下载 S3 zip 后解压。
- 官方页面没有统一声明三套数据的许可证/使用条款；**本站不镜像数据**，下载与使用前回官方页面/链接核对来源、许可与隐私要求。
- 共享自己的数据前，用 [D3 数据匿名化与共享](/datasets/anonymization) 的 `autoware_rosbag2_anonymizer` 模糊人脸、车牌等隐私目标；匿名化只处理图像，不自动解决所有隐私/合规问题（如轨迹、元数据与第三方权利）。

## 1. 数据集速查

点击卡片切换数据集，查看传感器、内容、下载命令、topic 与回放注意点；也可在下方对比表切换。

<DatasetCatalog initial-dataset="istanbul" />

### 1.1 按目标选数据集

| 你的目标 | 优先看 | 说明 |
|---|---|---|
| 验证建图、GNSS/INS 与 LiDAR 定位 | **Istanbul** | 含同步采集的点云地图、GNSS/INS 与 LiDAR bag，并附定位评测报告（2024-08-28） |
| 多 LiDAR + 相机 + GNSS/INS 多传感器数据 | **Bus-ODD** | 数据量大（约 10.9 GB），先构建 `applanix_msgs`；可只下单个 bag 试链路 |
| 快速验证 Ouster LiDAR bag/PCAP | **AutoCore.ai** | 最小（约 553 MB）、单一 LiDAR，适合驱动/点云链路，不适合全栈性能结论 |
| 想共享自己的 bag | 先看 [D3 匿名化](/datasets/anonymization) | 用 `autoware_rosbag2_anonymizer` 模糊隐私目标，再提交给社区 |

## 2. 数据内容与格式

### 2.1 格式速查

| 格式 / 消息 | 是什么 | 怎么用 |
|---|---|---|
| **ROS 2 bag**（sqlite3 / mcap） | 记录 ROS 2 topic 与消息的容器；Bus-ODD 为压缩 bag 目录（`*_compressed`） | `ros2 bag info` 查看后 `ros2 bag play`；压缩图像需对应解压/传输流程 |
| **PCD** | 点云文件（Istanbul 提供完整/角点/面特征点云，0.2 m 与 0.5 m 体素降采样） | 可作 `pointcloud_map.pcd` 或离线分析；需与投影/Lanelet2 匹配才能作 `map_path` |
| **PCAP + txt** | 原始 LiDAR 网络包与 GNSS/INS 导出；AutoCore 也同时给 bag + pcap | 用于离线解析/复现建图；不是 ROS 2 bag，不能直接用 `ros2 bag play` |
| **applanix_msgs** | Applanix 原始 GNSS/INS 消息包（`NavigationPerformanceGsof50`、`NavigationSolutionGsof49`） | 先构建并 source 该消息包，才能回放 Bus-ODD 中的原始 Applanix 消息 |
| **NavSatFix / Imu / Odometry / PointCloud2 / TF** | 标准 ROS 2 消息 | 可直接查看/可视化；注意单位、坐标系与是否 wheel odometry（见 [D2](/datasets/catalog)） |

### 2.2 各数据集内容要点

- **Istanbul**：除同步采集的 ROS 2 bag 与点云地图外，还有原始 PCAP/txt。官方说明由于点云地图与 bag 同步采集，可假设点云地图与 GNSS/INS 数据是该 bag 的真值参考；`/tf_static` 提供传感器标定。定位评测报告见 GitHub Discussion #5135（文档日期 2024-08-28）。
- **Bus-ODD**：官方页面列出 VLP16、2×VLP32C、Applanix POS LV 120、3×Lucid Vision Triton 5.4MP 相机（左/右/前）与车辆状态报告；数据包含静态 `/tf`、NavSatFix GNSS 与 Applanix 原始消息。S3 目录包含 all-sensors-bag1..6_compressed 与 20/30 km/h 行驶片段。
- **AutoCore.ai**：Ouster OS1-64 的 PCAP 与 ROS 2 bag 同一时段录制，时长略有差异；官方未提供完整 topic 表。

## 3. 在 Autoware 中回放的一般流程

> 下面是一般流程；每个数据集的具体 topic、依赖与命令见 [D2 数据集详解与下载](/datasets/catalog)。先明确目标是“检查消息/驱动”还是“跑完整 Autoware 栈”，两者准备不同。

### 3.1 下载、解压与校验

```bash
# 进入足够空间的目录（Istanbul / Bus-ODD 按需）
mkdir -p ~/datasets/<name> && cd ~/datasets/<name>

# 下载/解压后，source ROS 2 并用 ros2 bag info 查看元信息
source /opt/ros/$ROS_DISTRO/setup.bash
ros2 bag info <BAG_DIRECTORY>
```

检查 storage 格式（sqlite3/mcap）、消息数量、时长、topic 名与消息类型；如果出现未知类型（如 Bus-ODD 的 `applanix_msgs`），先完成对应消息包构建，而不是忽略报错。

### 3.2 准备依赖

| 数据集 | 额外依赖 / 构建 | 说明 |
|---|---|---|
| Istanbul | Autoware Universe 工作空间；按需准备匹配的点云/地图与参数 | bag 的 `/applanix/lvx_client/*` 用于 GNSS/INS；点云为 `/pandar_points` |
| Bus-ODD | 构建 `applanix_msgs` + source Autoware Universe 工作空间 | `mkdir -p ~/applanix_ws/src && cd "$_"` → clone `autowarefoundation/applanix` → `colcon build --symlink-install --packages-select applanix_msgs` → `source ~/applanix_ws/install/setup.bash` |
| AutoCore.ai | 解压 zip；按需 ROS 2 bag/PCAP 工具 | 只含 Ouster LiDAR 数据，无完整车辆/地图依赖 |

### 3.3 回放方式 A：只检查 bag 与可视化

```bash
source /opt/ros/$ROS_DISTRO/setup.bash
# 若 bag 含自定义消息，还要 source 对应工作空间（如 ~/applanix_ws）
ros2 bag play <BAG_DIRECTORY> -r 0.2
# 新终端查看 topic/频率/内容
ros2 topic list
ros2 topic hz <TOPIC_NAME>
```

适合验证消息是否能被识别、时间戳是否合理、传感器数据是否完整；可用 RViz2 查看点云/图像/TF，但不会自动跑完整自动驾驶栈。

### 3.4 回放方式 B：接入 Autoware logging simulator

1. 按 [Rosbag 回放仿真](/simulation/rosbag-replay) 准备 `logging_simulator.launch.xml`：地图 `map_path`、`vehicle_model`、`sensor_model` 与模型/网络。
2. 数据集若没有可直接使用的 Autoware 地图（Lanelet2 + 点云 + 投影），需另备匹配地图；没有车辆接口数据时规划/控制可能无法形成闭环，只验证部分组件。
3. 启动 logging simulator 后播放 bag（必要时降速 `-r`，自定义消息工作空间要提前 source）；在 RViz 检查数据流与关键话题。
4. 记录实际 topic 与官方说明的差异（特别是 Istanbul 的 twist_with_covariance 话题名与 Bus-ODD 未给出完整 topic 表）。

### 3.5 结果记录

记录：数据集名称/下载日期、bag 片段与时长、Autoware 版本/提交、地图与参数、topic 重映射、观察到的现象与限制。只基于 AutoCore 等单一传感器数据的结果不要外推为全栈结论。

## 4. 来源、许可与使用注意

- 数据由 Autoware 社区合作伙伴提供：Leo Drive（Istanbul 建图套件与 Bus-ODD ISUZU 巴士）、AutoCore.ai（Ouster LiDAR 数据）；页面链接指向各提供方的 Google Drive 或 Autoware Foundation S3。
- 官方数据集页本身**没有在页面正文统一给出许可证文本**；使用、再分发或商用前请查看对应数据入口/提供方的条款与署名要求，并以官方最新页面为准。
- 本站不托管、不镜像这些数据，也不保证链接长期有效或文件内容/大小不变。
- 版本差异：数据集记录时的驱动/消息与 Autoware 2.0.0 可能存在接口或话题命名差异；先 `ros2 bag info` 与 `ros2 topic echo` 核对，再重映射。
- 隐私与合规：公开数据集也可能包含人脸、车牌、位置轨迹等信息；使用与再次共享时应遵守适用法律与机构政策。

## 5. 匿名化与共享入口

如果你要共享自己的 ROS 2 bag 给社区，官方推荐使用 [`autoware_rosbag2_anonymizer`](https://github.com/autowarefoundation/autoware_rosbag2_anonymizer) 模糊图像中的目标（人脸、车牌等），再向 `autoware-documentation` 提交 issue/PR。安装、prompts/config、两种运行方式、验证与排障见：

- [D3 数据匿名化与共享](/datasets/anonymization)

> 匿名化工具只在图像上模糊被识别的目标，不会自动删除/脱敏所有元数据、轨迹、音频或其他传感器信息；共享前仍需人工复核与合规评估。

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 把三套数据集都当成完整自动驾驶场景包 | 它们是传感器/建图/多传感器数据，不一定自带可用的 Lanelet2 地图、完整车辆接口或全部传感器 |
| 不构建 `applanix_msgs` 直接回放 Bus-ODD | 原始 Applanix 消息类型未知会报错/丢失；先构建并 source `applanix_msgs` |
| 在错误目录/未 source 工作空间下播放 | 新终端先 source ROS 2（以及 `applanix_msgs`、Autoware Universe）；压缩 bag 还需对应解压/存储支持 |
| 把 PCD 直接当 `map_path` | `map_path` 需要目录与 Lanelet2、点云、投影文件配套；单个 PCD 只能作点云数据或离线分析 |
| 用 AutoCore 单一 LiDAR 评估定位/规划全栈 | 只含 Ouster OS1-64 数据，没有完整 GNSS/INS、相机、车辆接口，最多验证 LiDAR 链路 |
| 直接相信页面上的话题名而不检查 bag | 官方文档可能存在命名不一致（如 Istanbul 的 twist_with_covariance）；用 `ros2 bag info` 为准 |
| 认为下载后 `ros2 bag play` 就能启动完整 Autoware | 完整栈还需地图、模型、参数与 launch；单纯 play 只是发布话题 |
| 共享 bag 只改文件名或只裁掉图像 | 隐私可能藏在图像、轨迹、元数据中；需匿名化、复核并遵守数据来源条款 |
| 把本站整理当作数据许可声明 | 官方页面未统一给出许可证；使用前回到官方数据入口核对条款与署名 |

## 相关页面

- [首页总览](/)
- 本页：数据集总览与使用方式
- [D2 数据集详解与下载](/datasets/catalog)
- [D3 数据匿名化与共享](/datasets/anonymization)
- [Rosbag 回放仿真](/simulation/rosbag-replay)
- [规划仿真：车道行驶主流程](/simulation/planning/lane-driving)
- [地图、模型与数据准备](/installation/artifacts)
- [安装总览与路线选择](/installation/)
- [建图与地图](/tutorials/integration/maps)
- [T8 开发与调试技巧](/tutorials/dev-debug)
- [参考设计指南与示例平台](/reference-design/guidelines)

## 原始文档引用

- <https://docs.autoware.org/main/datasets/>
- <https://docs.autoware.org/main/datasets/data-anonymization/>
- <https://github.com/autowarefoundation/autoware_rosbag2_anonymizer>
- <https://github.com/autowarefoundation/applanix>
- <https://github.com/orgs/autowarefoundation/discussions/5135>

> 以上链接指向官方文档、官方仓库或数据集入口；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
