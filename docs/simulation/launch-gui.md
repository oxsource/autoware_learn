---
title: CLI 与 Autoware Launch GUI
description: Autoware 2.0.0 三类 launch（planning/logging/e2e simulator）与常用参数速查；Autoware Launch GUI 安装、启动、Profile 管理、监控与参数调整、规划/Rosbag 回放操作。
---

# CLI 与 Autoware Launch GUI

> **一句话定位**：同一条 launch 命令既可以在终端里运行，也可以在 Autoware Launch GUI 中配置参数、保存 Profile 并实时查看 CPU/内存与日志；先分清三类 launch，再选你喜欢的入口。

<div class="page-meta">
  <span>仿真 · 8 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 区分 `planning_simulator.launch.xml`、`logging_simulator.launch.xml`、`e2e_simulator.launch.xml` 三种启动配置的用途与常用参数。
- 根据场景给对 `map_path`、`vehicle_model`、`sensor_model`，并避免 `$HOME` / `~` 坑。
- 安装并启动 Autoware Launch GUI（.deb 方式或按官方仓库说明）。
- 用 GUI 启动规划仿真（含车道行驶）与 logging 回放，调整参数并播放 rosbag。
- 用 Profile 保存常用参数组合，用监控面板查看 CPU/内存与日志，并知道修改参数后如何验证。
- 避开选错 launch、地图/模型不匹配、修改参数后没重启或没验证等常见坑。

## 本节精要

- 三类 launch 是不同**入口与外部接口**，底层都进入 `autoware.launch.xml` 的组件装配：`planning_simulator`（RViz 交互测规划控制）、`logging_simulator`（真实 rosbag 回放）、`e2e_simulator`（连接 AWSIM/CARLA 等端到端仿真器）。
- 三个最常用参数：`map_path`（必须 `$HOME` 不能 `~`）、`vehicle_model`、`sensor_model`；它们必须与所选场景/地图/仿真器匹配（规划仿真用 `sample_vehicle` + `sample_sensor_kit`；AWSIM 用 `awsim_sensor_kit`；变道/人行横道用 Nishishinjuku 地图）。
- **Autoware Launch GUI** 是 Tauri / NextJS 桌面应用：无需记完整命令，可选择 launch 文件、添加参数、保存/加载 Profile、实时查看 CPU/内存与日志、编辑配置 YAML、管理 rosbag、查看话题与远程 SSH 启动。
- GUI 安装：官方文档指向 [autoware-launch-gui 的 Installation](https://github.com/autowarefoundation/autoware-launch-gui#installation)；README 提供的 .deb 方式需要先装 webkit 等依赖，再安装 `.deb` 并通过 `autoware-launch-gui` 启动（以仓库最新 release 说明为准）。
- 规划仿真在 GUI 中：设置 Autoware 路径 → 选 `planning_simulator.launch.xml` → 调整 `map_path` / `vehicle_model` / `sensor_model` → 启动 → 按 [车道行驶主流程](/simulation/planning/lane-driving) 操作 RViz。
- Rosbag 回放在 GUI 中：选 `logging_simulator.launch.xml` → 设置参数并启动 → 切到 `Rosbag` 标签选 bag、调速度、点击播放；在 RViz 中把 `Target Frame` 改为 `base_link` 并切换视角。
- 命令行与 GUI 等价：GUI 只是帮你拼命令与管理进程；遇到问题仍可用终端原命令复现。修改参数后按需重启对应 launch，并用 RViz 与 `AutowareStatePanel` 验证结果。

## 1. 三类 launch 与常用参数

### 1.1 三种启动配置

| Launch 文件 | 用途 | 何时用 | 典型 `map_path` / 模型 / 套件 |
|---|---|---|---|
| `planning_simulator.launch.xml` | 在 RViz 中摆车、设目标、放假对象，测试规划与控制 | 第一次体验；基础/进阶规划场景 | `$HOME/autoware_data/maps/sample-map-planning`（变道/人行横道换 Nishishinjuku 地图）；`sample_vehicle` + `sample_sensor_kit` |
| `logging_simulator.launch.xml` | 用真实 rosbag 驱动全栈，验证定位/感知等 | 回放样例或自有录制数据 | `$HOME/autoware_data/maps/sample-map-rosbag`；`sample_vehicle` + `sample_sensor_kit` |
| `e2e_simulator.launch.xml` | 连接端到端/数字孪生仿真器（AWSIM、CARLA 等） | 验证传感器、车辆动力学、NPC 与全栈闭环 | AWSIM：`<path-to-Shinjuku-Map>/map`；`sample_vehicle` + `awsim_sensor_kit` |

### 1.2 命令行骨架

```bash
# 1) 规划仿真（样例地图）
source ~/autoware/install/setup.bash
ros2 launch autoware_launch planning_simulator.launch.xml \
  map_path:=$HOME/autoware_data/maps/sample-map-planning \
  vehicle_model:=sample_vehicle \
  sensor_model:=sample_sensor_kit

# 2) Rosbag 回放仿真（启动后再播放 bag）
source ~/autoware/install/setup.bash
ros2 launch autoware_launch logging_simulator.launch.xml \
  map_path:=$HOME/autoware_data/maps/sample-map-rosbag \
  vehicle_model:=sample_vehicle \
  sensor_model:=sample_sensor_kit

# 3) AWSIM 端到端仿真（先启动 AWSIM，再运行本命令）
source ~/autoware/install/setup.bash
ros2 launch autoware_launch e2e_simulator.launch.xml \
  vehicle_model:=sample_vehicle \
  sensor_model:=awsim_sensor_kit \
  map_path:=<path-to-Shinjuku-Map>/map
```

> Docker runtime 进入容器后环境已自动 source，可直接执行 `ros2 launch`；容器内 map 路径按挂载点写（如 `/home/aw/autoware_data/maps/...`）。launch 参数里必须用 `$HOME`，不能写 `~`。

### 1.3 常用参数速查

| 参数 | 作用 | 取值 / 注意 |
|---|---|---|
| `map_path` | 地图目录（不是地图文件） | 指向包含 `lanelet2_map.osm`、`pointcloud_map.pcd`、`map_projector_info.yaml` 的目录；必须用 `$HOME` |
| `vehicle_model` | 车辆模型 launch 包前缀 | 样例为 `sample_vehicle`；实车替换为自己的车辆模型 |
| `sensor_model` | 传感器套件 launch 包前缀 | 规划仿真/回放为 `sample_sensor_kit`；AWSIM 为 `awsim_sensor_kit` |
| `planning_setting` | 规划设置 | 默认 `rule_based`；可选 `diffusion_planner`（需 NVIDIA GPU 与 v5.0 模型），详见 [架构 2.0](/architecture/architecture-v2) |
| `use_sim_time` | 使用仿真时钟 | 端到端/数字孪生场景按仿真器要求设置；不要用墙钟时间与仿真时间混用 |
| `launch_*` 开关 | 按组件启停（如 `launch_vehicle_interface`、`launch_sensing_driver`） | 更多开关与默认值见 [启动与运行架构](/architecture/launch-runtime) |

> 参数分三层：顶层 `autoware.launch.xml` 参数会覆盖下层同名参数，但部分路径直接固定在 `component_*` / `tier4_*` launch 文件中；复杂定制需要改 launch 文件或替换参数包。

## 2. Autoware Launch GUI

### 2.1 它是什么

Autoware Launch GUI 是一个 **Tauri / NextJS** 桌面应用，用图形界面替代手写完整命令，主要能力：

- 按所选 launch 文件填写并启动 Autoware 参数；
- 实时查看 **CPU/内存占用** 与 Autoware 日志（支持按 INFO/WARN/DEBUG/ERROR 与组件搜索高亮）；
- **Profile 管理**：保存/加载常用参数与目录组合；
- 编辑配置 YAML 参数文件、启动标定工具；
- 管理 `.db3` / `.mcap` bag：查看信息、播放、录制（含速度等 flags）；
- 查看话题列表/类型与 topic echo；
- 通过 SSH 在远程机器启动 Autoware；托盘图标最小化、命令行启动等。

### 2.2 安装与启动

最方便的方式是按官方仓库说明下载 `.deb` 包（见 [Releases](https://github.com/autowarefoundation/autoware-launch-gui/releases) 与 [Installation](https://github.com/autowarefoundation/autoware-launch-gui#installation)）。README 给出的 .deb 步骤：

```bash
# 1) 安装 .deb 运行所需的系统依赖
sudo apt install libwebkit2gtk-4.1-0 libjavascriptcoregtk-4.1-0 libsoup-3.0-0 libsoup-3.0-common

# 2) 安装下载好的 .deb（把 {version} 换成实际版本号）
sudo apt install ./autoware-launch-gui_{version}_amd64.deb

# 3) 启动（终端启动便于看到错误日志；也可从应用菜单打开）
autoware-launch-gui
```

> 仓库与 release 可能随开发更新；若包名/依赖有变化，以官方仓库 Installation 最新说明为准。需要从源码开发时，README 给出 Rust + Node.js + pnpm 的 `pnpm tauri dev` 流程。

### 2.3 用 GUI 启动规划仿真（车道行驶）

1. 打开应用，先设置 **Autoware path** 为你的 Autoware 安装/工作空间路径。
2. 选择 launch 文件：`planning_simulator.launch.xml`。
3. 在参数界面调整 `map_path`、`vehicle_model`、`sensor_model`（规划仿真默认用样例地图、`sample_vehicle`、`sample_sensor_kit`）。
4. 点击 launch 按钮启动仿真。
5. 之后按 [规划仿真：车道行驶主流程](/simulation/planning/lane-driving) 在 RViz 中依次设置初始位姿（`P`）、目标位姿（`G`）并点击 `Auto`。

### 2.4 用 GUI 启动 Rosbag 回放

1. 设置 Autoware 路径并选择 `logging_simulator.launch.xml`。
2. 调整 `map_path`（样例用 `$HOME/autoware_data/maps/sample-map-rosbag`）、`vehicle_model`、`sensor_model`，点击 launch。
3. 切到 **`Rosbag`** 标签，选择要播放的 bag（样例为 `~/autoware_data/recordings/bags/sample-rosbag/`）。
4. 按需调整播放速度及其他参数（例如样例推荐速度 0.2）。
5. 点击播放按钮，使用暂停/播放、停止与速度滑块控制回放。
6. 切换到 RViz 窗口查看结果；把 `Target Frame` 从 `viewer` 改为 `base_link`，并按需切换 `Type`（如 `Third Person Follower`）。

### 2.5 Profile、监控与参数调整

- **实时监控**：在 GUI 中查看 CPU/内存占用与 Autoware 日志；遇到错误可先用日志过滤定位组件。
- **Profile 管理**：保存常用 Autoware 路径、launch 文件与参数组合；下次直接加载 Profile 快速启动。
- **调整参数**：在 GUI 中修改参数（及配置 YAML）。启动参数的改动需要**重启对应 launch** 才会生效；配置 YAML 改动按组件需要重建/重启。
- **验证**：每次修改后回到 RViz 与 `AutowareStatePanel` 检查地图是否加载、规划路径/车辆行为是否符合预期；必要时用第 1 节的终端命令复现同一组参数。

## 3. 选 CLI 还是 GUI

| 需求 | 建议 |
|---|---|
| 第一次学习、快速理解参数与错误信息 | 先用 CLI 跑通原命令，再换 GUI；终端能看到完整输出，方便查官方文档 |
| 经常切换参数/地图/车辆套件并复用 | GUI + Profile，减少重复输入 |
| 需要播放/暂停/调速 bag 或查看话题 | GUI 的 Rosbag 与 Topic 面板；也可用 `ros2 bag play` 与 `ros2 topic` |
| 远程机器/无本地显示运行 | CLI 或 GUI 的 SSH 功能；网络与显示转发按 [Docker 安装](/installation/docker) 与 [多机通信](/installation/settings#多机通信与时钟同步) |
| 自动化/脚本/CI | CLI，GUI 不替代脚本与 launch 文件 |

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 把三类 launch 当成三套不同算法栈 | 它们只是不同启动入口与外部接口；底层都进入 `autoware.launch.xml` 与组件装配体系 |
| 规划仿真用 `awsim_sensor_kit` | 规划仿真/样例 Rosbag 回放用 `sample_sensor_kit`；AWSIM 才用 `awsim_sensor_kit` |
| `map_path` 写 `~` 或指向地图文件 | 必须写 `$HOME/...` 指向地图目录（目录内含 `.osm`、`.pcd`、投影信息）；写 `~` 会加载失败 |
| 在 GUI 里选错地图/模型 | 规划仿真样例用 `sample-map-planning`；回放用 `sample-map-rosbag`；AWSIM 用 Shinjuku 地图；模型不匹配会导致加载或运行异常 |
| 修改 GUI 启动参数后不重启就期待生效 | 启动参数在 launch 启动时读取；改完需重启对应 launch，并在 RViz / AutowareStatePanel 验证 |
| 以为 GUI 不用安装依赖 | .deb 方式需要 webkit/javascriptcore/libsoup 等运行依赖；按官方 Installation 说明安装 |
| 启动 AWSIM 时先跑 Autoware | 必须先启动 AWSIM，再运行 `e2e_simulator.launch.xml`；否则收不到仿真器消息 |
| 修改配置 YAML 后没生效 | 确认改的是当前安装/源码使用的文件；必要时重建或重启对应组件；`--symlink-install` 下检查 launch/参数路径 |
| 忘记 source 工作空间或网络配置 | 源码安装在每个终端先 `source ~/autoware/install/setup.bash`；运行前完成 [网络配置](/installation/settings#network-configuration) |
| 以为 GUI 的 Profile 会自动同步参数文件 | Profile 记录常用目录/launch/参数；是否写入 YAML 以 GUI 行为为准，关键参数改动要核对实际配置文件 |

## 相关页面

- [首页总览](/)
- [仿真总览与选型](/simulation/)
- [规划仿真：车道行驶主流程](/simulation/planning/lane-driving)
- [规划仿真：基础场景](/simulation/planning/basic-scenarios)
- [规划仿真：进阶场景](/simulation/planning/advanced-scenarios)
- 本页：CLI 与 Autoware Launch GUI
- [Rosbag 回放仿真](/simulation/rosbag-replay)
- [数字孪生仿真：AWSIM](/simulation/awsim)
- [启动与运行架构](/architecture/launch-runtime)
- [地图、模型与数据准备](/installation/artifacts)
- [开发者附加设置、工具与部署](/installation/settings)

## 原始文档引用

- <https://docs.autoware.org/main/simulation/planning-simulation/using-launch-gui/>
- <https://docs.autoware.org/main/simulation/rosbag-replay-simulation/>
- <https://docs.autoware.org/main/simulation/planning-simulation/>
- <https://docs.autoware.org/main/simulation/digital-twin-simulation/awsim-tutorial/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/>
- <https://github.com/autowarefoundation/autoware-launch-gui>

> 以上链接指向官方文档或官方仓库原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
