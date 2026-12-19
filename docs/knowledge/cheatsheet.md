---
title: 命令与场景速查卡
description: Autoware 高频命令与场景速查：安装构建（Docker/源码/Core/数据）、仿真三类 launch 与 RViz 快捷键、实车集成与建图调试、数据集下载与匿名化、排障入口。
---

# 命令与场景速查卡

> **一句话定位**：把安装、仿真、实车集成、数据集与排障中的高频命令、快捷键和场景操作集中到一页；每个代码块尽量标明执行目录、source 前提和占位符，方便复制后按自己的环境替换。

<div class="page-meta">
  <span>知识索引 · 5 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 在新终端快速确认应该 source 哪个环境（ROS 2 / Autoware / 自定义消息包），并避免 `~`、错误工作目录等高频错误。
- 复制并改写安装、构建、规划仿真、Rosbag 回放、实车启动、建图、数据集下载与匿名化的核心命令。
- 说出 RViz 中 `P` / `G` / `R`、假对象交互与红绿灯面板等快捷键/操作。
- 通过排障入口表快速定位“地图加载失败、模型缺失、无 CUDA、自定义消息报错”等问题。
- 知道速查卡只是索引：参数默认值、版本与边界条件仍以对应页面和官方引用为准。

## 本节精要

- **最大前提：每个新终端先 source**。源码安装 `source ~/autoware/install/setup.bash`；Docker runtime 进入容器环境已自动 source；Bus-ODD 等自定义消息还需 source 对应工作空间（如 `~/applanix_ws/install/setup.bash`）。
- **`$HOME` 不是 `~`**：`ros2 launch` 参数不会展开波浪号，`map_path:=$HOME/autoware_data/maps/...` 才能被正确读取。
- 命令按方向分组：安装构建、仿真操作、实车集成与建图/调试、数据集/匿名化、排障。占位符统一用 `<UPPER_CASE>`，复制后替换成自己的值。
- 高频入口：Docker/源码/Core 安装 → [I1–I6](/installation/)；三类仿真 → [S1–S8](/simulation/)；实车 8 步 → [T1–T8](/tutorials/)；数据集 → [D1–D3](/datasets/)。
- 参数默认值与模块 preset 可能随版本/配置变化；不确定时先 `ros2 launch <pkg> <file> --show-args` 或回对应页面核对。
- 本页不替代完整教程：首次操作请配合对应页面的步骤、注意事项与“常见误区”。

## 1. 使用前检查

```bash
# 查看当前 ROS 发行版与关键环境变量
echo "$ROS_DISTRO"
echo "$COLCON_PREFIX_PATH"
echo "$HOME"

# 源码安装：每次新终端 source（Docker runtime 容器内一般已自动 source）
source /opt/ros/$ROS_DISTRO/setup.bash
source ~/autoware/install/setup.bash

# 不确定 launch 参数时先看帮助
ros2 launch autoware_launch planning_simulator.launch.xml --show-args
```

> 常见前置：样例地图/模型已准备（[I5](/installation/artifacts)）；DDS 网络已配置（[I6 网络配置](/installation/settings#network-configuration)）；执行目录在工作空间根目录（`colcon build` 尤其重要）。

## 2. 安装与构建

### 2.1 Docker（最快跑通）

```bash
# 拉取固定版本 Universe runtime（无 NVIDIA 用不带 cuda 的镜像标签；以下为示例标签）
docker pull ghcr.io/autowarefoundation/autoware:universe-jazzy-2.0.0

# Core CPU-only（无 NVIDIA Container Toolkit 也可运行）
docker pull ghcr.io/autowarefoundation/autoware:core-jazzy
docker run --rm -it --net host ghcr.io/autowarefoundation/autoware:core-jazzy
```

- 完整 `docker run`（挂载地图/模型卷、X11、GPU 透传）见官方 `docker/README.md` 的 Usage 或 `docker/examples/demos/` Compose 栈；无 GPU 去掉 NVIDIA 参数。
- Ansible 安装 Docker 与依赖（在 `autoware` 仓库根目录）：

```bash
ansible-playbook autoware.dev_env.install_docker --ask-become-pass
# 无 NVIDIA：
ansible-playbook autoware.dev_env.install_docker --skip-tags nvidia --ask-become-pass
```

### 2.2 源码 Universe

```bash
# 在 autoware 元仓库根目录（稳定复现先 git checkout 2.0.0）
ansible-playbook autoware.dev_env.install_dev_env --ask-become-pass
# 无 NVIDIA 环境：
# ansible-playbook autoware.dev_env.install_dev_env --skip-tags nvidia --ask-become-pass

mkdir -p src
vcs import src < repositories/autoware.repos
# 可选：nightly / extra-packages / tools / simulator / autoware-index，按需追加

source /opt/ros/$ROS_DISTRO/setup.bash
rosdep install -y --from-paths src --ignore-src --rosdistro $ROS_DISTRO
colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release

# 只重建改动包及其依赖（仍在工作空间根目录）
colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release \
  --packages-up-to <PACKAGE_NAME>
source install/setup.bash
```

> `vcs import` 是按 `.repos` checkout，不会拉取远端最新提交；更新已导入仓库用 `vcs pull src`。依赖被移动/删除导致构建失败时，必要时清理 `src/` 后重新导入（会删本地改动）。

### 2.3 Core 源码（无 Universe）

```bash
ansible-playbook autoware.dev_env.install_dev_env --tags core --ask-become-pass
source /opt/ros/$ROS_DISTRO/setup.bash
rosdep install -y --from-paths src/core --ignore-src --rosdistro $ROS_DISTRO
colcon build --symlink-install --base-paths src/core --cmake-args -DCMAKE_BUILD_TYPE=Release
```

### 2.4 准备模型、样例地图与 rosbag

```bash
# 在 autoware 仓库根目录
ansible-playbook autoware.dev_env.install_dev_env --tags artifacts --ask-become-pass
ansible-playbook autoware.dev_env.install_dev_env --tags demo_artifacts --ask-become-pass

# 核对模型顶层目录（2.0.0 按变体目录存放，如 lidar_centerpoint/tiny/）
ls ~/autoware_data/ml_models
```

> 详细说明与 17 个模型目录核对见 [I5 地图、模型与数据准备](/installation/artifacts)。

## 3. 仿真与操作

### 3.1 三类 launch

```bash
# 规划仿真：样例地图
source ~/autoware/install/setup.bash
ros2 launch autoware_launch planning_simulator.launch.xml \
  map_path:=$HOME/autoware_data/maps/sample-map-planning \
  vehicle_model:=sample_vehicle \
  sensor_model:=sample_sensor_kit

# Rosbag 回放：先启动 logging simulator
ros2 launch autoware_launch logging_simulator.launch.xml \
  map_path:=$HOME/autoware_data/maps/sample-map-rosbag \
  vehicle_model:=sample_vehicle \
  sensor_model:=sample_sensor_kit

# 数字孪生（AWSIM）：先启动 AWSIM，再运行
ros2 launch autoware_launch e2e_simulator.launch.xml \
  map_path:=$HOME/autoware_data/maps/<YOUR-MAP> \
  vehicle_model:=sample_vehicle \
  sensor_model:=awsim_sensor_kit
```

- 变道/人行横道用 Nishishinjuku 地图（`$HOME/autoware_data/maps/nishishinjuku_autoware_map`），泊车/靠边/避障用 `sample-map-planning`；不要混用。
- `map_path` 是目录且用 `$HOME`；非默认文件名加 `lanelet2_map_file:=...` / `pointcloud_map_file:=...`。
- 回放 bag（新终端）：

```bash
source ~/autoware/install/setup.bash
ros2 bag play ~/autoware_data/recordings/bags/sample-rosbag/ -r 0.2
```

### 3.2 进入自动驾驶

```bash
# 方式 A：RViz 中按 P 设初始位姿、G 设目标，然后点 AutowareStatePanel 的 AUTO

# 方式 B：调用 AD API 服务（新终端先 source）
source ~/autoware/install/setup.bash
ros2 service call /api/operation_mode/change_to_autonomous \
  autoware_adapi_v1_msgs/srv/ChangeOperationMode {}
```

### 3.3 RViz 快捷键与场景操作

| 按键 / 操作 | 作用 | 场景提示 |
|---|---|---|
| `P` | 2D Pose Estimate：设置初始位姿 | 方向与车道一致；Pull out 时起点放路肩且朝车道 |
| `G` | 2D Goal Pose：设置目标位姿与朝向 | 泊车目标放车位内；Pull over 时普通 `G` 放车道就停车道 |
| `R` | 2D Rough Goal Pose：可调整粗目标 | 靠边停车推荐；goal planner 可把目标挪到路肩 |
| `Shift + 右键` | 交互模式添加假车/假人 | 先在对应 Dummy 工具 Tool Properties 勾选 Interactive |
| `Alt + 右键` | 删除交互式假对象 | 假对象速度修改只影响之后新放的对象 |
| 按住右键拖拽 | 移动交互式假对象 | 避障放置静止公交车（速度 0，靠近车道边缘） |
| 工具栏 `Delete All Objects` | 清空所有假对象 | 点击后还需在三维视图空白处点一次 |
| `Auto` / `STOP` | 进入/退出自动驾驶 | 规划路径生成后 AUTO 才可用 |

| 场景 | 地图 | 关键操作 / 要点 |
|---|---|---|
| 泊车 Parking | `sample-map-planning` | 先 `LaneDriving` 沿车道到停车场并停下 → 切 `Parking` 自由空间泊入；目标在车位内；倒车段会停车换挡 |
| 靠边驶出 Pull out | `sample-map-planning` | 初始位姿在路肩朝车道，目标在前方车道；start planner 只在路肩停车时触发 |
| 靠边停车 Pull over | `sample-map-planning` | 初始在车道，目标在路肩（推荐 `R`）；goal planner 生成靠边路径 |
| 变道 Lane change | `nishishinjuku_autoware_map` | 初始与目标分别放在相邻车道 → `Auto` |
| 避障 Avoidance | `sample-map-planning` | 同一车道 P/G，障碍物放静止公交车（速度 0）靠近车道边缘 |
| 红绿灯 Traffic light | 视场景 | 默认 `dummy_traffic_light_mode=empty` 全当绿灯；用 TrafficLightPublishPanel `SET` → `PUBLISH`；`RESET` 移除 |
| 人行横道 Crosswalk | `nishishinjuku_autoware_map` | 放置交互式假行人；按 Auto 观察停车/等待恢复；有信号灯同时评估灯与行人 |

> 场景步骤与坑详见 [S3 基础场景](/simulation/planning/basic-scenarios)、[S4 进阶场景](/simulation/planning/advanced-scenarios)、[S2 主流程](/simulation/planning/lane-driving)。

## 4. 实车集成、建图与开发调试

### 4.1 构建自己的描述/接口包

```bash
# 在 autoware 工作空间根目录；按需只构建自定义包
colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release \
  --packages-up-to YOUR_VEHICLE_description YOUR_VEHICLE_launch \
                    YOUR_SENSOR_KIT_description YOUR_SENSOR_KIT_launch

# 用样例地图在规划仿真验证描述包（先 source）
ros2 launch autoware_launch planning_simulator.launch.xml \
  map_path:=$HOME/autoware_data/maps/sample-map-planning \
  vehicle_model:=YOUR_VEHICLE \
  sensor_model:=YOUR_SENSOR_KIT
```

### 4.2 实车完整启动与调试

```bash
# 实车启动（先确认 T2–T5 前置：仓库/模型/接口/地图）
ros2 launch autoware_launch autoware.launch.xml \
  map_path:=<YOUR-MAP-PATH> \
  vehicle_model:=YOUR_VEHICLE \
  sensor_model:=YOUR_SENSOR_KIT \
  vehicle_id:=YOUR_VEHICLE_ID

# 只调定位：关闭感知/规划/控制
ros2 launch autoware_launch autoware.launch.xml \
  map_path:=<YOUR-MAP-PATH> vehicle_model:=YOUR_VEHICLE \
  sensor_model:=YOUR_SENSOR_KIT vehicle_id:=YOUR_VEHICLE_ID \
  launch_perception:=false launch_planning:=false launch_control:=false
```

- `launch_vehicle_interface:=false` 可只运行 TF 不驱动底盘；`launch_sensing_driver:=false` 停驱动但保留预处理（适合回放）。参数与调参见 [T6](/tutorials/integration/launch-tuning)。

### 4.3 大图分片与调试

```bash
# 构建分片工具（在 autoware 工作空间根目录）
vcs import src < repositories/tools.repos
colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release \
  --packages-up-to autoware_pointcloud_divider
source install/setup.bash

# 分片（输出目录会被清空，必须独立；输入/输出用绝对路径）
ros2 launch autoware_pointcloud_divider pointcloud_divider.launch.xml \
  input_pcd_or_dir:=$HOME/autoware_data/maps/<MAP>/pointcloud_map.pcd \
  output_pcd_dir:=$HOME/autoware_data/maps/<MAP>-divided \
  prefix:=pointcloud_map leaf_size:=-1.0
```

```bash
# 固定依赖版本 / 恢复
vcs export src --exact > repositories/my_autoware.repos
vcs import src < repositories/my_autoware.repos

# 依赖与通信排查
colcon graph --dot --legend --packages-up-to autoware_perception_launch | dot -Tpng -o graph.png
ros2 run rqt_graph rqt_graph
ros2 topic list && ros2 topic hz <TOPIC>
ros2 doctor
```

- 无 CUDA：改 `component_perception.launch.xml` 的 `lidar_detection_model=clustering`；红绿灯 `use_high_accuracy_detection:=false`、分类器类型 `0`（HSV）；非 symlink 安装记得重建 `autoware_launch`。详见 [T8](/tutorials/dev-debug)。
- 控制器性能：启动 `autoware_control_performance_analysis control_performance_analysis.launch.xml`，新终端 `ros2 run plotjuggler plotjuggler`（buffer 100 + 导入 `controller_monitor.xml`）。

## 5. 数据集、匿名化与评测

### 5.1 Bus-ODD 的 `applanix_msgs` 与下载

```bash
# 构建 applanix_msgs + source
mkdir -p ~/applanix_ws/src && cd "$_"
git clone https://github.com/autowarefoundation/applanix.git
cd ..
colcon build --symlink-install --packages-select applanix_msgs
source ~/applanix_ws/install/setup.bash

# 查看 S3 文件列表 / 下载整包（约 10.9 GB）/ 单 bag
aws s3 ls s3://autoware-files/recordings/bags/2022-08-22_leo_drive_isuzu_bags/ --no-sign-request
aws s3 sync s3://autoware-files/recordings/bags/2022-08-22_leo_drive_isuzu_bags/ \
  ./2022-08-22_leo_drive_isuzu_bags --no-sign-request
aws s3 sync s3://autoware-files/recordings/bags/2022-08-22_leo_drive_isuzu_bags/all-sensors-bag1_compressed/ \
  ./all-sensors-bag1_compressed --no-sign-request

# 回放 Bus-ODD：source 消息包 + Autoware，再播放
source ~/applanix_ws/install/setup.bash
source ~/autoware/install/setup.bash
ros2 bag info <BAG_DIRECTORY> && ros2 bag play <BAG_DIRECTORY> -r 0.2
```

### 5.2 AutoCore.ai 与检查

```bash
wget https://autoware-files.s3.us-west-2.amazonaws.com/recordings/bags/Lidar_Data_220414_bag_pcap.zip
unzip Lidar_Data_220414_bag_pcap.zip
source /opt/ros/$ROS_DISTRO/setup.bash
ros2 bag info <AUTOCORE_BAG_DIRECTORY>
```

> Istanbul 从 [D2](/datasets/catalog) 的 Google Drive 链接下载点云地图/ROS 2 bag/原始数据；先 `ros2 bag info` 核对话题。

### 5.3 匿名化工具

```bash
# 安装：clone 仓库，下载模型，创建 venv 后 pip install（在仓库目录）
git clone https://github.com/autowarefoundation/autoware_rosbag2_anonymizer.git
cd autoware_rosbag2_anonymizer
python3 -m venv .venv && . .venv/bin/activate
python3 -m pip install pip -U && python3 -m pip install .

# 使用前：source ROS 2（mcap 需 ros-$ROS_DISTRO-rosbag2-storage-mcap）
source /opt/ros/$ROS_DISTRO/setup.bash
# 若 bag 含 Autoware 等自定义消息，先 source 对应工作空间

# 两种主要用法（先配置 config/ 与 validation.json）
python3 main.py config/anonymize_with_unified_model.yaml --anonymize_with_unified_model
# YOLO 流程：--yolo_create_dataset → 人工补标 → split-dataset → --yolo_train → --yolo_anonymize
python3 main.py config/validation.yaml --validation

# CUDA OOM 时：
export PYTORCH_CUDA_ALLOC_CONF=expandable_segments:True
```

> 权重下载、prompts 配置与 YOLO 步骤完整命令见 [D3 数据匿名化与共享](/datasets/anonymization)。

### 5.4 评测入口

```bash
# 控制器性能（先启动 Autoware、初始化位姿并设目标）
ros2 launch autoware_control_performance_analysis control_performance_analysis.launch.xml
source ~/autoware/install/setup.bash && ros2 run plotjuggler plotjuggler
```

- 场景评测、Driving Log Replayer v2 与时间性能指标见 [S8 场景仿真与评测](/simulation/scenario-eval)、[T6 性能评测](/tutorials/integration/launch-tuning#_4-性能评测) 与 [T8 评测与研究](/tutorials/dev-debug#_9-评测与研究)。

## 6. 排障入口

| 现象 | 先检查 | 去哪看 |
|---|---|---|
| 找不到包 / 新终端命令无效 | 是否 source ROS 2 与 `install/setup.bash`；Docker 是否进入正确容器 | [I2 Docker](/installation/docker)、[I3 源码](/installation/source) |
| 地图加载失败 / 路径不存在 | `map_path` 是否用 `$HOME` 而非 `~`；三件套是否齐全；文件名是否非默认需传参 | [S1 仿真总览](/simulation/)，[S2 主流程](/simulation/planning/lane-driving) |
| 模型报错 / 检测结果异常 | `~/autoware_data/ml_models` 是否是 2.0.0 变体布局；`data_path` 是否指向 ml_models | [I5 数据准备](/installation/artifacts) |
| 无 GPU 跑不起来 | 改用 `clustering`、关闭高精度红绿灯、分类器 HSV 0，构建加 `--skip-tags nvidia` | [T8 无 CUDA](/tutorials/dev-debug#_7-无-cuda-环境运行)、[I5](/installation/artifacts#_5-无-cuda-环境) |
| 回放 bag 报未知消息类型 | Bus-ODD 是否构建/source `applanix_msgs`；是否 source Autoware 工作空间 | [D2 数据集详解](/datasets/catalog) |
| 回放时收不到大消息/图像 | DDS 网络配置、CycloneDDS、内核缓冲、`lo` 多播 | [I6 网络配置](/installation/settings#network-configuration) |
| 车辆不动 / 无法进 AUTO | 诊断状态、初始位姿、目标是否生成路径、E-STOP/AUTO 是否满足；非 NDT 定位源需改诊断图 | [T6 进入自动驾驶](/tutorials/integration/launch-tuning) |
| 分片工具把文件删了 | 输出目录被工具清空；必须独立目录并先备份 | [T8 分片点云地图](/tutorials/dev-debug#_8-分片点云地图) |
| 匿名化 CUDA OOM / 很慢 | 设 `PYTORCH_CUDA_ALLOC_CONF=expandable_segments:True`；多模型处理慢属预期 | [D3 排障](/datasets/anonymization) |
| 场景不按预期触发（泊车/靠边/避障） | 地图是否用对、初始/目标位置、对象速度是否为 0、`R` 粗目标、preset 开关 | [S3 基础场景](/simulation/planning/basic-scenarios)、[S4 进阶场景](/simulation/planning/advanced-scenarios) |
| 构建缓存/overlay 引起怪错 | 是否在根目录构建；`echo $COLCON_PREFIX_PATH`；清理 `build/ install/` 对应包 | [T8 colcon 进阶](/tutorials/dev-debug) |
| 版本漂移 / 依赖不一致 | `vcs status src`；用固定 `.repos` 恢复；先 commit/stash 再 import | [T8 固定依赖版本](/tutorials/dev-debug) |

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 不 source 就直接跑命令 | 新终端先 source ROS 2/工作空间；Bus-ODD 还 source `applanix_msgs` 工作空间 |
| 在 launch 参数中写 `~` | launch 不展开 `~`，写 `$HOME` 或绝对路径 |
| 把样例地图用于所有场景 | 泊车/靠边/避障用 `sample-map-planning`；变道/人行横道用 Nishishinjuku；回放用 `sample-map-rosbag`；AWSIM 用对应地图 |
| 没构建 `applanix_msgs` 就播放 Bus-ODD | 先构建并 source；否则原始 Applanix 消息类型不可用 |
| 分片输出目录指向原地图 | 工具会先删除输出目录；用独立目录 |
| 用 `clang-tidy` 等命令忘了先 build compile_commands | 先 `colcon build --cmake-args -DCMAKE_EXPORT_COMPILE_COMMANDS=1` |
| 把速查卡当完整教程 | 命令只是索引；首次操作按对应页面步骤、前提与边界执行 |
| 忽略占位符与版本默认值 | 把 `<UPPER_CASE>` 换成自己的值；参数以页面/官方引用与 `--show-args` 为准 |

## 相关页面

- [首页总览](/)
- [K1 知识图谱与六方向精要](/knowledge/)
- [K2 学习路线](/knowledge/roadmap)
- [K3 官方文档全景索引](/knowledge/official-index)
- [K4 术语速查表](/knowledge/glossary)
- 本页：命令与场景速查卡
- [安装总览与路线选择](/installation/)
- [仿真总览与选型](/simulation/)
- [规划仿真：车道行驶主流程](/simulation/planning/lane-driving)
- [教程总览与阅读地图](/tutorials/)
- [T6 启动、调参与评测](/tutorials/integration/launch-tuning)
- [T8 开发与调试技巧](/tutorials/dev-debug)
- [D1 数据集总览](/datasets/)、[D2 数据集详解](/datasets/catalog)、[D3 匿名化](/datasets/anonymization)

## 原始文档引用

- <https://docs.autoware.org/main/>
- <https://docs.autoware.org/main/installation/>
- <https://docs.autoware.org/main/simulation/>
- <https://docs.autoware.org/main/tutorials/>
- <https://docs.autoware.org/main/datasets/>
- <https://docs.autoware.org/main/reference-design/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
