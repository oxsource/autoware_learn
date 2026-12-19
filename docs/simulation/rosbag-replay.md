---
title: Rosbag 回放仿真
description: Autoware 2.0.0 Rosbag 回放仿真：准备样例地图与 rosbag、启动 logging_simulator、ros2 bag play -r 0.2 回放、RViz Target Frame 与视角调整、时间戳警告、样例无图像限制及 Launch GUI 替代流程。
---

# Rosbag 回放仿真

> **一句话定位**：用真实采集的 rosbag 驱动 Autoware——准备配套样例地图与模型，启动 `logging_simulator.launch.xml`，再回放 bag，让 Sensing / Perception / Localization 在真实传感器数据上运行。

<div class="page-meta">
  <span>仿真 · 8 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 准备 Rosbag 回放需要的样例地图、rosbag 与模型，并核验路径。
- 启动 `logging_simulator.launch.xml` 并用 `ros2 bag play` 以指定速率回放。
- 解释回放前后的终端警告哪些是正常的，以及时间戳不匹配警告的原因。
- 在 RViz 中把视角聚焦到自车（`Target Frame: base_link`）并切换 `Third Person Follower`。
- 说出样例 rosbag 的关键限制（无图像数据）及其对红绿灯识别与检测精度的影响。
- 用 Launch GUI 完成同样的回放流程。

## 本节精要

- 回放链路：**准备地图与 bag + 模型** → 启动 `logging_simulator.launch.xml` → 另一个终端 `ros2 bag play ...` → 在 RViz 观察定位/感知结果。
- 样例数据通过 `demo_artifacts` 下载：地图在 `~/autoware_data/maps/sample-map-rosbag/`，bag 在 `~/autoware_data/recordings/bags/sample-rosbag/`；模型仍需 `artifacts` 下载到 `~/autoware_data/ml_models`。
- 启动命令：`ros2 launch autoware_launch logging_simulator.launch.xml map_path:=$HOME/autoware_data/maps/sample-map-rosbag vehicle_model:=sample_vehicle sensor_model:=sample_sensor_kit`。
- 播放命令：`ros2 bag play ~/autoware_data/recordings/bags/sample-rosbag/ -r 0.2`（样例建议 0.2 倍速；`-r` 可按机器性能调整）。
- 在 RViz 的 `Views` 面板：把 `Target Frame` 从 `viewer` 改为 `base_link` 聚焦自车；把 `Type` 改为 `Third Person Follower` 等切换跟随视角。
- **样例限定**：因隐私原因样例 bag **不含图像数据**，因此**无法测试红绿灯识别**，目标检测精度也会下降；样例 bag 与地图版权归 TIER IV, Inc.（2020）。
- 回放前终端可能出现错误/警告，官方说明这些通常是正常的，回放开始并完成初始化后会消失；因 bag 时间戳与当前系统时间不一致产生的时间戳警告也是正常现象。

## 1. 准备地图、bag 与模型

在 `autoware` 仓库根目录执行：

```bash
cd ~/autoware
ansible-galaxy collection install -f -r "ansible-galaxy-requirements.yaml"
ansible-playbook autoware.dev_env.install_dev_env --tags demo_artifacts --ask-become-pass
```

执行后得到：

- 样例地图 → `~/autoware_data/maps/sample-map-rosbag/`
- 样例 rosbag → `~/autoware_data/recordings/bags/sample-rosbag/`

确认模型已下载（`~/autoware_data/ml_models` 下应有 17 个顶层模型目录）：

```bash
cd ~/autoware_data/ml_models
ls -C -w 30
```

如果没有，执行：

```bash
cd ~/autoware
ansible-playbook autoware.dev_env.install_dev_env --tags artifacts --ask-become-pass
```

> 样例地图与样例 rosbag：Copyright 2020 TIER IV, Inc.；数据由 `demo_artifacts` 从 S3 下载并校验 SHA-256。详见 [地图、模型与数据准备](/installation/artifacts)。

## 2. 回放四步

```text
① 准备：sample-map-rosbag + sample-rosbag + ml_models
        │
        ▼
② 终端 A：source 工作空间 → 启动 logging_simulator.launch.xml
        │   启动初期可能有报错/警告，先等待初始化
        ▼
③ 终端 B：source 工作空间 → ros2 bag play .../sample-rosbag/ -r 0.2
        │   时间戳不匹配警告属正常；bag 播放后系统开始初始化
        ▼
④ RViz：Target Frame 改为 base_link，按需切换 Third Person Follower
```

### 第 1 步：启动 Autoware（终端 A）

```bash
source ~/autoware/install/setup.bash
ros2 launch autoware_launch logging_simulator.launch.xml map_path:=$HOME/autoware_data/maps/sample-map-rosbag vehicle_model:=sample_vehicle sensor_model:=sample_sensor_kit
```

- `map_path` 必须用 `$HOME`，不能写 `~`（否则地图加载失败）。
- Docker runtime：进入容器后已自动 source，可直接运行 launch；容器内路径按挂载点写（如 `/home/aw/autoware_data/...`）。
- **启动后、播放 bag 前**终端里出现错误/警告消息可能是正常现象；官方说明这些应在 bag 开始播放并完成正确初始化后停止。

### 第 2 步：播放 rosbag（终端 B）

```bash
source ~/autoware/install/setup.bash
ros2 bag play ~/autoware_data/recordings/bags/sample-rosbag/ -r 0.2
```

- `-r 0.2` 是样例建议的回放速率（0.2 倍速）；可按机器性能调整，但过快可能导致处理不及时。
- **时间戳警告**：由于 rosbag 中的时间戳与当前系统时间存在差异，Autoware 可能在终端输出时间戳不匹配警告；官方说明这是正常行为。
- 回放开始后，RViz 中会逐渐出现定位、感知与规划相关结果。

### 第 3 步：聚焦自车并切换视角（RViz）

1. 在 RViz 的 `Views` 面板中，把 `Target Frame` 从 `viewer` 改为 **`base_link`**，视角会聚焦到自车。
2. 在同一个 `Views` 面板中，把 `Type` 改为 **`Third Person Follower`**（或其它合适类型）切换跟随视角，便于观察自车周围的点云与检测结果。

### 第 4 步：观察与结束

- 观察感知目标、定位与路径是否符合预期；回放结束后可终止 bag 播放或关闭 launch。
- 若需要换成自己的数据，请确保 bag 与地图匹配，并使用对应的 `map_path` / `vehicle_model` / `sensor_model`；样例限制见下一节。

## 3. 样例数据限制与警告

| 项目 | 说明 |
|---|---|
| 图像数据 | 因隐私原因，样例 rosbag **不含图像数据** |
| 红绿灯识别 | 无法用样例 bag 测试红绿灯识别（没有相机图像输入） |
| 目标检测精度 | 缺少图像数据会导致目标检测精度下降；官方明确提示 |
| 时间戳 | bag 时间戳与当前系统时间不一致会触发警告，属正常现象 |
| 启动初期日志 | 播放 bag 前的错误/警告在初始化完成后应消失；若持续请查 [排障入口](/installation/settings#安装验收清单与排障入口) |
| 地图 / bag 版权 | 样例地图与 rosbag：Copyright 2020 TIER IV, Inc. |
| 回放速度 | 官方样例命令为 `-r 0.2`；不要默认认为 1 倍速一定流畅，按机器性能调整 |

## 4. 使用 Launch GUI 回放

如果已安装 [Autoware Launch GUI](/simulation/launch-gui#_2-autoware-launch-gui)，可以不用手写命令：

1. 打开 GUI 并设置 Autoware 路径。
2. 选择 `logging_simulator.launch.xml`。
3. 调整 `map_path`、`vehicle_model`、`sensor_model` 等参数并点击 launch。
4. 切到 **`Rosbag`** 标签，选择样例 bag 文件 `~/autoware_data/recordings/bags/sample-rosbag/`（或对应 bag）。
5. 调整回放速度（样例可设 0.2）及其他需要的参数。
6. 点击播放按钮，使用播放/暂停、停止与速度滑块控制回放。
7. 切到 RViz，把 `Target Frame` 从 `viewer` 改为 `base_link`，按需切换 `Third Person Follower` 等视角。

> GUI 与 CLI 是同一套底层 launch 与 rosbag 播放；遇到问题时可用第 2 节的终端命令复现，便于查看完整日志。

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 用 `sample-map-planning` 做 Rosbag 回放 | 回放样例配套地图是 `sample-map-rosbag`；两个样例地图用途不同 |
| 在 `map_path` 中写 `~` | launch 不展开 `~`，地图加载失败；必须用 `$HOME` |
| 一启动看到报错就以为环境坏了 | 官方说明播放 bag 前的错误/警告可能是正常的；播放后完成初始化应消失，持续报错再排查 |
| 看到时间戳警告就停止回放 | bag 时间戳与系统时间不一致导致的时间戳警告是正常现象 |
| 用样例 bag 测试红绿灯识别 | 样例 bag 不含图像数据，红绿灯识别无法测试，目标检测精度也会下降 |
| 忘记 `source` 工作空间就播放 bag | bag 播放终端也需要 `source ~/autoware/install/setup.bash`（Docker runtime 已自动 source） |
| 视角一直停在 `viewer` 找不到自车 | 在 RViz `Views` 把 `Target Frame` 改为 `base_link`，`Type` 可改为 `Third Person Follower` |
| 用 1 倍速播放导致处理不过来 | 官方样例用 `-r 0.2`；按机器性能调低倍速，避免消息积压 |
| 没下载模型就回放 | 回放可能启动失败或感知异常；先用 `--tags artifacts` 准备 `ml_models` |
| 用 GUI 时选错 bag 或忘记调速度 | 在 `Rosbag` 标签选择正确 bag 目录，调整速度后再点击播放；必要时检查标的 `map_path` 是否匹配 |

## 相关页面

- [首页总览](/)
- [仿真总览与选型](/simulation/)
- [规划仿真：车道行驶主流程](/simulation/planning/lane-driving)
- [CLI 与 Autoware Launch GUI](/simulation/launch-gui)
- 本页：Rosbag 回放仿真
- [数字孪生仿真：AWSIM](/simulation/awsim)
- [地图、模型与数据准备](/installation/artifacts)
- [开发者附加设置、工具与部署](/installation/settings)
- [启动与运行架构](/architecture/launch-runtime)

## 原始文档引用

- <https://docs.autoware.org/main/simulation/rosbag-replay-simulation/>
- <https://docs.autoware.org/main/simulation/planning-simulation/using-launch-gui/>
- <https://docs.autoware.org/main/installation/autoware/source-installation/>
- <https://github.com/autowarefoundation/autoware/tree/2.0.0/ansible/roles/demo_artifacts>
- <https://github.com/autowarefoundation/autoware/tree/2.0.0/ansible/roles/artifacts>

> 以上链接指向官方文档或官方仓库原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
