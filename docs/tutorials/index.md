---
title: 教程总览与阅读地图
description: Autoware 2.0.0 教程总览：官方三部分（实车集成 8 步、模型训练与部署、开发调试与评测）、前置假设、8 步全流程阅读地图与按目标选读路径。
---

# 教程总览与阅读地图

> **一句话定位**：官方教程分为三部分——把 Autoware 装到自己的车上（实车集成 8 步）、用自己的数据训练模型、以及开发/调试/评测短文；本页帮你判断先看哪篇、按什么顺序看。

<div class="page-meta">
  <span>教程 · 8 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 说出官方教程的三大部分，以及它们分别解决什么问题。
- 确认自己是否满足教程的前置假设（已安装并跑过仿真）。
- 画出实车集成 8 步主线，并知道每一步的输入、输出与对应页面。
- 按自己的目标（实车集成 / 模型训练 / 开发调试 / 评测）选择阅读顺序，而不是从第一页线性读到最后。
- 避开“没跑过仿真就上实车”“跳过车辆/传感器描述直接 launch”等常见误区。

## 本节精要

- 官方教程三部分：**Integrating Autoware**（实车集成 8 步）、**Training machine learning models**（模型训练与部署）、**Others**（开发、运行调试、评测与研究短文）。
- **前置假设**：官方教程假设你已经安装 Autoware，并在[仿真](/simulation/)里运行过它；如果还没做过，请先完成[安装](/installation/)与[仿真总览](/simulation/)。
- **实车集成主线（8 步）**：创建自己的 Autoware 仓库 → 创建车辆与传感器模型（含标定）→ 创建车辆接口 → 创建地图 → 启动 Autoware → 调参与性能评测 → 在 AWSIM 中集成车辆 → 集成相机等额外传感器。
- 实车集成按步骤顺序推进；**模型训练**与 **开发/调试/评测** 是可独立选读的专题，不要求先完成实车集成。
- 本批已整理实车集成第 1–4 步（[T2](/tutorials/integration/overview)–[T5](/tutorials/integration/maps)）；第 5–8 步与模型训练/开发调试页面后续补充。
- 第一次接触时不要被“8 步”吓到：先把 T2 的仓库与描述包跑进规划仿真，再用自己的地图和线控逐步替换示例。

## 1. 官方教程三部分

| 部分 | 解决什么问题 | 主要读者 | 本站状态 |
|---|---|---|---|
| **Integrating Autoware**（实车集成） | 从一辆新车辆到能用 Autoware 自动驾驶：仓库、模型、接口、地图、启动、调参评测、AWSIM 集成、额外传感器 | 要把 Autoware 部署到自己的车或线控平台上的开发者 | T2–T5 已发布；T6–T8 后续补充 |
| **Training machine learning models**（模型训练与部署） | 用自有数据训练红绿灯分类器、CenterPoint 3D 检测器、YOLOX 红绿灯细检测器，并转 ONNX 部署 | 需要替换或优化 ML 感知模型的开发者 | 后续页面补充 |
| **Others**（开发、调试、评测） | 自定义消息、colcon/ccache、clang-tidy、依赖分析、调试工具、无 CUDA 运行、分片点云、新节点评测、场景评测等单篇指南 | 所有开发者，可按主题查阅 | 后续页面补充；部分内容已在安装/仿真页覆盖 |

## 2. 教程前置假设

官方教程开头明确：**先安装 Autoware，并在仿真中运行过它**。对应到本站：

| 前置能力 | 完成标志 | 去哪补齐 |
|---|---|---|
| 已安装 Autoware | Docker runtime 或源码工作空间可启动 planning simulator | [安装总览](/installation/)、[Docker 安装](/installation/docker)、[源码安装](/installation/source) |
| 准备模型与样例地图 | `~/autoware_data/ml_models` 有模型；`sample-map-planning` 存在 | [地图、模型与数据准备](/installation/artifacts) |
| 跑过规划仿真 | 会启动 planning simulator、`P`/`G`/`Auto` 让车沿车道行驶 | [规划仿真：车道行驶主流程](/simulation/planning/lane-driving) |
| 理解启动与参数 | 知道 `planning_simulator` / `logging_simulator` / `e2e_simulator` 与常用参数 | [CLI 与 Launch GUI](/simulation/launch-gui)、[启动与运行架构](/architecture/launch-runtime) |
| 网络/DDS 已配置 | CycloneDDS、内核缓冲、`lo` 多播可用 | [网络配置](/installation/settings#network-configuration) |

> 如果你还没在仿真中让车动起来，建议先完成上面的前置，再开始实车集成；否则遇到问题时很难判断是环境、模型还是车辆配置。

## 3. 实车集成 8 步全流程

```text
① 创建自己的 Autoware 仓库（元仓库 + autoware_launch fork + 车辆/传感器描述包）
        │
        ▼
② 创建车辆模型与传感器模型，完成标定（尺寸/URDF/外参/内参）
        │
        ▼
③ 创建车辆接口 vehicle_interface（控制命令 → 底盘；车辆状态 → Autoware）
        │
        ▼
④ 创建地图（点云 PCD + Lanelet2 矢量地图 + 投影信息）
        │
        ▼
⑤ 启动 Autoware（地图、定位、感知、规划、控制、车辆逐模块验证）
        │
        ▼
⑥ 调参与性能评测（定位/感知/规划调参、控制器与实时性能）
        │
        ▼
⑦ 在 AWSIM 中集成自己的车辆（在数字孪生里先验证）
        │
        ▼
⑧ 集成额外传感器（例如相机）
```

| 步骤 | 你要做什么 | 关键产物 | 本站页面 |
|---:|---|---|---|
| 1 | 创建元仓库与车辆/传感器描述包，适配 launch | 你的 `autoware` fork、`YOUR_VEHICLE_launch`、`YOUR_SENSOR_KIT_launch` | [T2 总体流程与仓库](/tutorials/integration/overview) |
| 2 | 写车辆与传感器模型并完成标定 | `vehicle_info.param.yaml`、URDF/xacro、传感器标定 YAML | [T3 车辆/传感器模型与标定](/tutorials/integration/vehicle-sensor) |
| 3 | 实现车辆接口并接到线控 | `vehicle_interface` 包与 launch | [T4 车辆接口](/tutorials/integration/vehicle-interface) |
| 4 | 制作点云地图、矢量地图与投影信息 | `pointcloud_map.pcd`、`lanelet2_map.osm`、`map_projector_info.yaml` | [T5 建图与地图](/tutorials/integration/maps) |
| 5 | 按模块启动并验证，设置初始位姿/目标位姿并接管 | 实车上可运行的全栈 | 后续页面将补充（启动/调参）；可先看 [启动与运行架构](/architecture/launch-runtime) |
| 6 | 调参、控制器性能与实时性能评测 | 适配你车辆与环境的参数 | 后续页面将补充；评测入口见 [场景仿真与评测](/simulation/scenario-eval#_4-evaluation) |
| 7 | 把车辆模型集成进 AWSIM | 仿真中可验证的车辆 | 后续页面将补充；先看 [AWSIM](/simulation/awsim) |
| 8 | 接入相机等额外传感器 | 相机驱动、标定与感知链路 | 后续页面将补充；相机集成见 T3 概览 |

## 4. 按目标选读路径

| 你的目标 | 推荐顺序 | 说明 |
|---|---|---|
| 要把 Autoware 装到自己的实车 | T2 → T3 → T4 → T5 → 后续启动/调参 → 后续 AWSIM 集成 → 后续额外传感器 | 严格按 8 步走；每完成一步都在规划仿真验证，再进实车 |
| 先验证车辆/传感器描述包是否能跑 | T2 → T3 → [规划仿真](/simulation/planning/lane-driving)（换成 `vehicle_model:=YOUR_VEHICLE` / `sensor_model:=YOUR_SENSOR_KIT`） | 先用样例地图，不急着做完整地图或线控 |
| 要接自己的线控底盘 | T2 → T3 → T4 | 先理解命令/状态话题与 Type A/Type B；Ackermann 与差速模型转换 |
| 要制作自己的运行区域地图 | [S1 仿真总览](/simulation/) → [S2 规划仿真](/simulation/planning/lane-driving) → T5 | 地图先在 planning simulator 里用 `map_path` 验证，再上实车 |
| 训练/替换 ML 模型 | 先完成安装与数据准备： [I5 数据准备](/installation/artifacts) → 后续模型训练专题 | 与实车集成主线相对独立；部署时注意 2.0.0 变体目录布局 |
| 开发、调试与评测 | [T2](/tutorials/integration/overview) 了解仓库结构 → 按主题查阅后续开发/调试/评测页面；已有内容见 [安装设置](/installation/settings) 与 [场景评测](/simulation/scenario-eval) | 可独立选读，不必按 8 步顺序 |
| 想了解参考硬件与系统方案 | 后续参考设计板块 | 实车集成之外的系统选型视角 |

## 5. 开始实车集成的准备清单

| 检查项 | 说明 |
|---|---|
| 车载计算平台 | 满足 [安装要求](/installation/)（Ubuntu + ROS 2、CPU/内存/GPU 与存储）；实车还需稳定供电与散热 |
| 线控接口 | 车辆支持线控驱动（转向/油门/刹车/挡位等）；确定属于 Type A 还是 Type B，或混合方式 |
| 传感器 | 必需 LiDAR；IMU、相机、GNSS 可选；记录型号、接口、IP/端口、安装位置与朝向 |
| 标定数据 | 准备标定板/场地与原始 rosbag（点云、图像、IMU、GNSS 等），按 T3 顺序标定 |
| 网络与时间 | 实车电脑网络、DDS 配置、时钟同步（必要时 chrony 或 GNSS 时间） |
| 测试计划 | 先规划仿真（样例地图 + 你的描述包）→ 再自有地图 → AWSIM → 封闭场地实车；每步有验收条件 |
| 版本管理 | fork `autoware` 与 `autoware_launch`，把自定义包加入 `repositories/autoware.repos`；不要手改上游文件而不记录 |

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 没跑过仿真就直接上实车 | 官方教程假设你已安装 Autoware 并运行过仿真；先完成 S2 再进入实车集成 |
| 实车集成的 8 步可以随便跳 | 主线按顺序依赖：仓库/模型 → 接口/地图 → 启动/调参 → AWSIM/传感器；跳步会让问题难以定位 |
| 以为模型训练必须先做完实车集成 | 模型训练（Training ML models）与开发/调试/评测属于独立专题，可按目标选读 |
| 在 2.0.0 还去找 `sample_vehicle_launch` 独立仓库 | Autoware 2.0.0 中样例车辆/传感器包位于 `autoware_launch` 仓库；旧的独立仓库已归档 |
| 以为 `individual_params` 仍是 2.0.0 的标定方式 | 2.0.0 不使用 `autoware_individual_params`；标定文件放在 `<sensor_model>_description/config/`，见 [T3](/tutorials/integration/vehicle-sensor) |
| 跳过地图/标定直接调规划 | 规划与定位高度依赖正确的地图与标定；先做 T3/T5 再调参 |
| 把后续未整理页面当成不存在 | 本批先完成 T1–T5；第 5–8 步与模型/开发页面将在后续批次补齐，当前可先用官方原文链接 |

## 相关页面

- [首页总览](/)
- [安装总览与路线选择](/installation/)
- [地图、模型与数据准备](/installation/artifacts)
- [仿真总览与选型](/simulation/)
- [规划仿真：车道行驶主流程](/simulation/planning/lane-driving)
- [启动与运行架构](/architecture/launch-runtime)
- 本页：教程总览与阅读地图
- [T2 实车集成：总体流程与仓库](/tutorials/integration/overview)
- [T3 实车集成：车辆/传感器模型与标定](/tutorials/integration/vehicle-sensor)
- [T4 实车集成：车辆接口](/tutorials/integration/vehicle-interface)
- [T5 实车集成：建图与地图](/tutorials/integration/maps)

## 原始文档引用

- <https://docs.autoware.org/main/tutorials/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/overview/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-your-autoware-repositories/creating-autoware-repositories/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-and-sensor-model/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-interface-package/vehicle-interface/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/>
- <https://docs.autoware.org/main/tutorials/training-machine-learning-models/training-models/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
