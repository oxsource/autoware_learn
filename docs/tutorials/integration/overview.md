---
title: 实车集成：总体流程与仓库
description: Autoware 2.0.0 实车集成第 1 步：准备硬件、fork 元仓库与 autoware_launch、复制并适配 YOUR_VEHICLE_launch / YOUR_SENSOR_KIT_launch、修改 autoware.repos、在规划仿真验证描述包，以及后续接口/地图/启动/接管总览。
---

# 实车集成：总体流程与仓库

> **一句话定位**：实车集成的第 1 步——准备硬件，fork `autoware` 与 `autoware_launch`，准备自己的车辆/传感器描述包并挂进 `autoware.repos`，先在规划仿真里验证它们能加载。

<div class="page-meta">
  <span>教程 · 8 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 列出实车集成的硬件前置条件，以及 Autoware 2.0.0 中车辆/传感器描述包放在哪里。
- fork `autoware` 元仓库与 `autoware_launch`，复制示例并创建 `YOUR_VEHICLE_launch` 与 `YOUR_SENSOR_KIT_launch` 包骨架。
- 修改 `repositories/autoware.repos` 指向自己的 fork，并用 `vcs import` + `colcon build` 编译。
- 用 `planning_simulator.launch.xml` 指定自己的 `vehicle_model` / `sensor_model` 做第一次验证。
- 了解后续车辆接口、地图、启动、接管与调参在整体流程中的位置。
- 避开 2.0.0 仍使用旧独立仓库、包名不匹配、repos 未指向 fork 等常见坑。

## 本节精要

- 实车前置硬件：满足[安装要求](/installation/)的车载计算机 + **线控接口** + **LiDAR**；IMU、相机、GNSS 可选。
- Autoware 2.0.0 中，样例车辆与传感器套件位于 **`autoware_launch` 仓库**的 `vehicle/` 与 `sensor_kit/` 目录；旧的独立 `sample_vehicle_launch`、`sample_sensor_kit_launch`、`autoware_individual_params` 仓库已归档。
- 需要两个 fork：**`autoware` 元仓库**（管理 `.repos` 与工作空间）和 **`autoware_launch`**（包含 launch 与样例车辆/传感器包）；在 `autoware_launch` fork 中复制出 `YOUR_VEHICLE_launch` 与 `YOUR_SENSOR_KIT_launch`，并重命名内部 ROS 2 包。
- Autoware 通过启动参数 `vehicle_model` / `sensor_model` 查找包：`vehicle_model:=YOUR_VEHICLE` 会加载 `YOUR_VEHICLE_description` + `YOUR_VEHICLE_launch`；`sensor_model:=YOUR_SENSOR_KIT` 加载 `YOUR_SENSOR_KIT_description` + `YOUR_SENSOR_KIT_launch`。**包名必须符合 `<name>_description` / `<name>_launch` 规则**。
- 修改 `repositories/autoware.repos`，把 `launcher/autoware_launch` 的 url/version 指向你的 fork；如果车辆/传感器包放在独立仓库，也一并加入 `.repos`。
- 第一次验证不用实车、不用自己的地图：重新安装/构建后运行 `planning_simulator.launch.xml vehicle_model:=YOUR_VEHICLE sensor_model:=YOUR_SENSOR_KIT map_path:=/PATH/TO/YOUR/MAP`，确认能加载你的描述包。


### 本页在实车集成 8 步中的位置

<TutorialPipeline initial-step="1" />


## 1. 硬件前置条件

| 项目 | 要求 |
|---|---|
| 车载计算机 | 满足 [Autoware 安装前置](/installation/)；考虑实车供电、散热、防震与存储 |
| 线控接口 | 车辆支持线控驱动（转向、油门/刹车、挡位、灯光等）；记录底盘协议（CAN/串口等）与 Type A / Type B 能力 |
| LiDAR | 必需；记录型号、IP/端口、安装位置与朝向 |
| IMU | 可选；用于定位/里程计融合与点云畸变校正等 |
| 相机 | 可选；用于交通灯识别、相机-LiDAR 融合等 |
| GNSS | 可选；用于定位初始化与全局位姿；没有 GNSS 时需在 RViz 手动设初始位姿 |

> 如果车辆/传感器信息还没整理，先在表格中记录型号、坐标系、安装位置与 CAD 尺寸；T3 会直接用到这些数据。

## 2. 创建 Autoware 元仓库

官方推荐直接 **fork** [autowarefoundation/autoware](https://github.com/autowarefoundation/autoware) 后克隆：

```bash
git clone https://github.com/YOUR_NAME/autoware.git
```

如果有多辆不同类型的车，建议给仓库加后缀区分，例如 `autoware.vehicle_A`、`autoware.vehicle_B`。之后所有工作空间都基于你的元仓库来管理。

### 2.1 元仓库与 `.repos` 的作用

- **元仓库（meta-repository）** 不包含全部源码，而是通过 `repositories/autoware.repos` 引用并固定许多子仓库。
- `vcs import src < repositories/autoware.repos` 按 `.repos` 把所有仓库克隆到 `src/`。
- 你的自定义描述包、接口包与地图工具等，应通过 `.repos` 或直接放在工作空间中被正确导入和构建；这样换一台电脑也能用同一条命令复现环境。

## 3. 创建车辆与传感器描述包

### 3.1 fork `autoware_launch`

在 Autoware 2.0.0 中，样例车辆/传感器包位于 `autoware_launch` 仓库的：

- `vehicle/sample_vehicle_launch/`（含 `sample_vehicle_description` 与 `sample_vehicle_launch`）
- `sensor_kit/sample_sensor_kit_launch/`（含 `sample_sensor_kit_description` 与 `sample_sensor_kit_launch`）

旧的独立 `sample_vehicle_launch`、`sample_sensor_kit_launch` 仓库已归档。请 fork [autowarefoundation/autoware_launch](https://github.com/autowarefoundation/autoware_launch)（可用名称如 `autoware_launch.YOUR_VEHICLE`）。

在你的 fork 中：

1. 把 `vehicle/sample_vehicle_launch` 复制并重命名为 `vehicle/YOUR_VEHICLE_launch`，其中包含：
   - `YOUR_VEHICLE_description`（URDF、车辆尺寸、3D 模型等）
   - `YOUR_VEHICLE_launch`（`launch/vehicle_interface.launch.xml` 等）
2. 把 `sensor_kit/sample_sensor_kit_launch` 复制并重命名为 `sensor_kit/YOUR_SENSOR_KIT_launch`，其中包含：
   - `YOUR_SENSOR_KIT_description`（传感器 URDF、标定 YAML 等）
   - `YOUR_SENSOR_KIT_launch`（`launch/sensing.launch.xml` 等）
3. 修改每个包的 `package.xml` 的 `<name>` 与 `CMakeLists.txt` 的 `project(...)`，确保包名是 `<name>_description` / `<name>_launch` 形式。

```text
autoware_launch/
├── vehicle/
│   ├── sample_vehicle_launch/            # 参考示例
│   └── YOUR_VEHICLE_launch/
│       ├── YOUR_VEHICLE_description/
│       └── YOUR_VEHICLE_launch/
└── sensor_kit/
    ├── sample_sensor_kit_launch/         # 参考示例
    └── YOUR_SENSOR_KIT_launch/
        ├── YOUR_SENSOR_KIT_description/
        └── YOUR_SENSOR_KIT_launch/
```

> 你也可以把车辆/传感器包放在**独立仓库**中；此时需要在 `repositories/autoware.repos` 里额外加入这些仓库。详细步骤与包结构见 [T3 车辆/传感器模型与标定](/tutorials/integration/vehicle-sensor)。

### 3.2 适配启动入口（最小要求）

| 包 | 最小要求 | 后续细节 |
|---|---|---|
| `YOUR_VEHICLE_description` | 定义车辆 URDF 与参数（尺寸、3D 模型） | [T3](/tutorials/integration/vehicle-sensor) |
| `YOUR_VEHICLE_launch` | 提供 `launch/vehicle_interface.launch.xml`（实车接口可先声明参数，后续再接） | [T4 车辆接口](/tutorials/integration/vehicle-interface) |
| `YOUR_SENSOR_KIT_description` | 定义各传感器 URDF、外参、标定 YAML；外参需要提前标定 | [T3](/tutorials/integration/vehicle-sensor) |
| `YOUR_SENSOR_KIT_launch` | 提供 `launch/sensing.launch.xml` 启动各传感器接口/驱动 | [T3](/tutorials/integration/vehicle-sensor) |

### 3.3 修改 `repositories/autoware.repos`

在你的 `autoware` 元仓库中打开 `repositories/autoware.repos`，把 `launcher/autoware_launch` 指向你的 fork：

```diff
  launcher/autoware_launch:
    type: git
-   url: https://github.com/autowarefoundation/autoware_launch.git
-   version: 0.53.0
+   url: https://github.com/YOUR_NAME/autoware_launch.git
+   version: main
```

如果车辆/传感器包在独立仓库，再追加（示例）：

```diff
+ sensor_kit/YOUR_SENSOR_KIT_launch:
+   type: git
+   url: https://github.com/YOUR_NAME/YOUR_SENSOR_KIT_launch.git
+   version: main
+ vehicle/YOUR_VEHICLE_launch:
+   type: git
+   url: https://github.com/YOUR_NAME/YOUR_VEHICLE_launch.git
+   version: main
```

### 3.4 导入、构建与安装

```bash
cd <YOUR-AUTOWARE-DIR>
mkdir -p src
vcs import src < repositories/autoware.repos
colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release
```

- 更完整的依赖安装（rosdep、ccache 等）与源码/ Docker 流程见 [源码安装](/installation/source) 与 [Docker 安装](/installation/docker)。
- 只改描述/启动包时，可先用 `colcon build --packages-up-to YOUR_VEHICLE_description YOUR_VEHICLE_launch YOUR_SENSOR_KIT_description YOUR_SENSOR_KIT_launch` 验证。

## 4. 第一次验证：在规划仿真加载自己的描述包

描述包建好后，先不要接实车或做自己的地图；用样例地图跑 planning simulator，确认 Autoware 能按 `vehicle_model` / `sensor_model` 找到你的包：

```bash
source <YOUR-AUTOWARE-DIR>/install/setup.bash
ros2 launch autoware_launch planning_simulator.launch.xml \
  vehicle_model:=YOUR_VEHICLE \
  sensor_model:=YOUR_SENSOR_KIT \
  map_path:=/PATH/TO/YOUR/MAP
```

- 想先用样例地图，可把 `map_path` 设为 `$HOME/autoware_data/maps/sample-map-planning`（确保数据已准备，见 [数据准备](/installation/artifacts)）。
- 按 [规划仿真：车道行驶主流程](/simulation/planning/lane-driving) 用 `P`/`G`/`Auto` 验证车辆能在规划仿真里行驶。
- 若找不到包，回到 3.1/3.2 检查 `package.xml` 的 `<name>`、目录名与 `colcon build`/source 是否完成。

## 5. 后续步骤总览

### 5.1 创建车辆接口（第 3 步）

车辆接口包需要做两件事：

1. 接收来自 `vehicle_cmd_gate` 的控制命令并驱动车辆；
2. 向 Autoware 发送车辆状态信息。

详细要求、Type A / Type B、Ackermann 与差速转换见 [T4 车辆接口](/tutorials/integration/vehicle-interface)。

### 5.2 创建地图（第 4 步）

Autoware 运行需要点云地图（`.pcd`）与矢量地图（Lanelet2 `.osm`），以及投影信息 `map_projector_info.yaml`。点云地图可用 LiDAR SLAM 制作，矢量地图推荐 TIER IV 的 Vector Map Builder。详见 [T5 建图与地图](/tutorials/integration/maps)。

### 5.3 启动 Autoware（第 5 步概览）

安装好 Autoware 后，用完整启动入口：

```bash
ros2 launch autoware_launch autoware.launch.xml \
  vehicle_model:=YOUR_VEHICLE \
  sensor_model:=YOUR_SENSOR_KIT \
  map_path:=/PATH/TO/YOUR/MAP
```

- **设置初始位姿**：有 GNSS 时车辆位姿可自动初始化；没有 GNSS 时在 RViz 用 `2D Pose Estimate`（`P` 键）设置，按住左键拖拽方向。
- **设置目标位姿**：用 `2D Goal Pose`（`G` 键）在 RViz 中点击拖拽；成功后能看到规划路径。
- **接管**：在 RViz 的 `AutowareStatePanel` 点击 **AUTO**，或在终端调用 AD API 服务：

```bash
source <YOUR-AUTOWARE-DIR>/install/setup.bash
ros2 service call /api/operation_mode/change_to_autonomous autoware_adapi_v1_msgs/srv/ChangeOperationMode {}
```

> 车辆接口相关 launch 是否随 `autoware.launch.xml` 启动由 `launch_vehicle_interface` 控制（默认 `true`）；`planning_simulator.launch.xml` 默认不启动你的车辆接口，因为 simple planning simulator 代替了真实车辆，只用车辆描述。

### 5.4 调参（第 6 步概览）

需要根据车辆与运行环境调参。例如最大速度由 `autoware_planning_config` 的 `common.param.yaml` 中 `max_vel` 控制，默认 **4.17 m/s（15 km/h）**；更高速度按 [主流程的 15 km/h 小节](/simulation/planning/lane-driving) 修改并重启。定位、感知、规划调参与性能评测、AWSIM 集成及额外传感器见 [T6 启动、调参与评测](/tutorials/integration/launch-tuning)。

## 6. 验收清单

| 检查项 | 通过标准 |
|---|---|
| 仓库 fork | 有 `YOUR_NAME/autoware` 与 `YOUR_NAME/autoware_launch`（或独立车辆/传感器仓库） |
| 包命名 | `YOUR_VEHICLE_description` / `YOUR_VEHICLE_launch`、`YOUR_SENSOR_KIT_description` / `YOUR_SENSOR_KIT_launch` 与启动参数匹配 |
| `.repos` | `repositories/autoware.repos` 中 `autoware_launch` 指向自己的 fork；自定义仓库已加入 |
| 导入与构建 | `vcs import src < repositories/autoware.repos` 与 `colcon build` 成功 |
| 规划仿真加载 | `planning_simulator.launch.xml vehicle_model:=YOUR_VEHICLE sensor_model:=YOUR_SENSOR_KIT map_path:=...` 能启动，`P`/`G`/`Auto` 可运行 |
| 后续准备 | 已列出车辆接口、地图、标定所需数据与负责人；按 T3 → T4/T5 推进 |

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 仍去克隆独立的 `sample_vehicle_launch` / `sample_sensor_kit_launch` 仓库 | 这两个独立仓库已归档；Autoware 2.0.0 的样例包在 `autoware_launch` 仓库的 `vehicle/` 与 `sensor_kit/` 下 |
| 只复制目录但没有改 `package.xml` / `CMakeLists.txt` 的包名 | 启动参数按 `<vehicle_model>_description` / `<vehicle_model>_launch` 查找包；包名不匹配会导致找不到包 |
| 改了 fork 但 `autoware.repos` 仍指向官方 url/version | 必须把 `launcher/autoware_launch` 的 `url` 和 `version` 改为自己的 fork，并重新 `vcs import` |
| 自定义包放在独立仓库却忘记加入 `.repos` | `vcs import` 不会自动发现未列出的仓库；把它们加入 `repositories/autoware.repos` |
| 没重新构建/source 就测试 | 改包后重新 `colcon build`，新终端 `source` 工作空间；否则仍加载旧包或找不到包 |
| 一开始就上实车/做自己的地图 | 先用样例地图 + 规划仿真验证描述包，再进入车辆接口、地图和实车 |
| 以为 `planning_simulator` 会启动真实车辆接口 | 规划仿真用 simple planning simulator 代替车辆，默认不启动 `vehicle_interface`；实车启动用 `autoware.launch.xml` |
| 以为 `vehicle_id` 在 2.0.0 仍会选择标定 | 2.0.0 不用 `individual_params`；`vehicle_id` 仍用于车辆接口/控制参数等，但标定只在 `<sensor_model>_description/config/`（详见 T3） |
| 跳过 T3 标定就调感知/定位 | 外参、内参不正确会让相机-LiDAR 融合、定位与点云配准失真；先完成基础标定 |
| 用 `~` 作为 launch 的 `map_path` | launch 不展开 `~`；写 `$HOME` 或绝对路径 |

## 相关页面

- [首页总览](/)
- [教程总览与阅读地图](/tutorials/)
- [安装总览与路线选择](/installation/)
- [源码安装（Universe）](/installation/source)
- [Docker 安装（Universe）](/installation/docker)
- [地图、模型与数据准备](/installation/artifacts)
- 本页：实车集成：总体流程与仓库
- [T3 实车集成：车辆/传感器模型与标定](/tutorials/integration/vehicle-sensor)
- [T4 实车集成：车辆接口](/tutorials/integration/vehicle-interface)
- [T5 实车集成：建图与地图](/tutorials/integration/maps)
- [T6 实车集成：启动、调参与评测](/tutorials/integration/launch-tuning)
- [T7 模型训练与部署](/tutorials/ml-models)
- [T8 开发与调试技巧](/tutorials/dev-debug)
- [启动与运行架构](/architecture/launch-runtime)
- [规划仿真：车道行驶主流程](/simulation/planning/lane-driving)
- [启动与运行架构](/architecture/launch-runtime)

## 原始文档引用

- <https://docs.autoware.org/main/tutorials/integrating-autoware/overview/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-your-autoware-repositories/creating-autoware-repositories/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-and-sensor-model/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-interface-package/vehicle-interface/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/awsim-integration/>
- <https://docs.autoware.org/main/tutorials/training-machine-learning-models/training-models/>
- <https://github.com/autowarefoundation/autoware_launch/tree/0.53.0>

> 以上链接指向官方文档或官方仓库原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
