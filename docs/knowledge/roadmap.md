---
title: 学习路线
description: Autoware 中文学习手册 4 条学习路线：快速跑通、架构理解、实车集成、数据与模型；每条含阶段目标、必读页面、过关检查点与建议节奏。
---

# 学习路线

> **一句话定位**：不按页号线性硬啃，而是按目标四选一——**快速跑通**先让车动起来，**架构理解**建立全景心智模型，**实车集成**沿 8 步上真车，**数据与模型**做数据闭环与模型评测；每条路线都有阶段目标、必读页面和过关检查点。

<div class="page-meta">
  <span>知识索引 · 5 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 根据自己的角色与目标，在 4 条路线中选出一条先走，而不是同时铺开所有方向。
- 说出每条路线的阶段目标、必读页面、过关检查点与完成标志。
- 用“过关检查点”自测是否真的掌握，而不是只浏览页面。
- 知道何时切换/串联另一条路线（例如快速跑通后再补架构、实车集成后补数据与模型）。
- 避开“没跑通就深挖源码”“只收藏不操作”“把学习路线当官方认证”等常见坑。

## 本节精要

- 四条路线：**快速跑通**（第一次上手，最短路径看到车动）、**架构理解**（读懂设计与仓库，面向二次开发/选型）、**实车集成**（把 Autoware 部署到真车或硬件平台）、**数据与模型**（数据集、匿名化、模型训练部署与评测）。
- 每条路线由 3–4 个阶段组成，每个阶段写明：**目标**、**必读页面**、**过关检查点**。
- **过关检查点都是可操作/可复述的**：例如能启动 planning simulator 并让车起步、能说出 Selector 在 2.0.0 的状态、能用 planning simulator 加载自己的描述包等；不能只靠“看过”。
- 推荐先把**快速跑通**走到至少第 1 阶段（或第 1 条路线的全部），再按目标切到其它路线；架构、实车、数据路线之间可交叉，遇到问题用 [K1 知识图谱](/knowledge/) 或 [K5 速查卡](/knowledge/cheatsheet) 回查。
- 路线只组织本站学习顺序，不是官方培训/认证大纲；页面内命令、版本与边界以正文和页末官方引用为准。

## 1. 选路线

| 你的目标 / 角色 | 推荐路线 | 建议先完成 | 完成标志 |
|---|---|---|---|
| 第一次接触 Autoware，想先看到车跑起来 | [路线一：快速跑通](#_1-路线一-快速跑通) | 路线一全部阶段 | 能用 Docker + 样例数据启动规划仿真，完成基础/进阶场景与 Rosbag/AWSIM 体验 |
| 做二次开发、技术选型或需要讲清架构 | [路线二：架构理解](#_2-路线二-架构理解) | 路线一第 1 阶段（先跑通过） | 能画出七栈数据流与 Core/Universe/Index 关系，说清三类接口与 launch 装配 |
| 要把 Autoware 部署到实车/线控平台 | [路线三：实车集成](#_3-路线三-实车集成) | 路线一第 1 阶段 + 架构总览/启动与运行 | 完成车辆/传感描述包、接口、地图、启动调参与评测，能按四问选参考设计 |
| 做数据闭环、模型训练、匿名化共享与评测 | [路线四：数据与模型](#_4-路线四-数据与模型) | 路线一第 1 阶段（环境与回放基础） | 能下载并回放一套数据集，跑通匿名化与模型部署，完成一次场景/调试评测 |
| 只想查术语 / 命令 / 官方链接 | 不必走完整路线 | — | 直接用 [K4 术语表](/knowledge/glossary)、[K5 速查卡](/knowledge/cheatsheet)、[K3 官方索引](/knowledge/official-index) |

### 路线之间的关系

```text
                ┌─────────────────────────────┐
                │  路线一：快速跑通（建议入口）  │
                └──────────┬──────────┬───────┘
                           │          │
              ┌────────────▼──┐   ┌───▼────────────┐
              │ 路线二：架构理解 │   │ 路线三：实车集成 │
              └───────────────┘   └───┬────────────┘
                                      │ 需要数据/模型/评测
                                ┌─────▼────────────┐
                                │ 路线四：数据与模型 │
                                └──────────────────┘
```

> 路线二与路线三可先后或交叉：实车集成遇到接口/启动问题时回路线二补架构；数据与模型路线可在快速跑通后独立进行。

## 2. 四条路线详解

### 1. 路线一：快速跑通

**适合**：第一次上手 Autoware，希望先看到车跑起来。  
**路线目标**：用最短路径完成安装、规划仿真、场景操作、Rosbag 回放与 AWSIM 体验。  
**建议节奏**：第 1 阶段先跑通；第 2–3 阶段按兴趣继续。

| 阶段 | 目标 | 必读页面 | 过关检查点 |
|---|---|---|---|
| ① 安装并启动规划仿真 | 用 Docker 准备环境与 `~/autoware_data`，跑起 planning simulator | [Docker 安装（Universe）](/installation/docker) → [地图、模型与数据准备](/installation/artifacts) → [规划仿真：车道行驶主流程](/simulation/planning/lane-driving) | 能启动 planning simulator，用 `P`/`G`/`Auto` 让车起步；能解释 `map_path` 为什么用 `$HOME` 而不是 `~` |
| ② 体验基础与进阶场景 | 在规划仿真中操作泊车、变道、假车/假人与红绿灯等场景 | [规划仿真：基础场景](/simulation/planning/basic-scenarios) → [规划仿真：进阶场景](/simulation/planning/advanced-scenarios) | 能独立完成泊车与变道，放置静止公交车验证避障，知道 start planner 只在路肩触发 |
| ③ 真实数据与端到端 | 用 Rosbag 回放真实数据，再用 AWSIM 跑端到端仿真 | [Rosbag 回放仿真](/simulation/rosbag-replay) → [数字孪生仿真：AWSIM](/simulation/awsim) | 能用 `logging_simulator` 回放样例 bag 并在 RViz 切换视角；能先启动 AWSIM 再用 `e2e_simulator` 接入 |
| ④（延伸）选择与评测 | 了解 CLI/GUI 与场景评测入口 | [CLI 与 Autoware Launch GUI](/simulation/launch-gui) → [场景仿真与评测（延伸）](/simulation/scenario-eval) | 能说出三类 launch 的区别，知道 scenario test 与 Driving Log Replayer 的用途 |

**完成标志**：在一个新终端可以独立复现“准备模型/地图 → 启动规划仿真 → 完成一个场景”，并能说清仿真总览矩阵中四类仿真分别测什么。

### 2. 路线二：架构理解

**适合**：想读懂 Autoware 的设计逻辑，便于二次开发或技术选型。  
**路线目标**：从仓库模型到架构 2.0、组件栈、接口与 launch 装配，建立完整心智模型。  
**建议节奏**：4 个阶段按顺序推进；每个阶段配合 A 系列页面的图示组件与常见误区。

| 阶段 | 目标 | 必读页面 | 过关检查点 |
|---|---|---|---|
| ① 全景与仓库模型 | 理解 `microautonomy` 与 Core/Universe/Index 的依赖关系 | [架构总览](/architecture/) → [核心概念与仓库模型](/architecture/concepts-repos) | 能画出 Core/Universe/Index 的嵌套与依赖方向，并说出七栈名称 |
| ② 架构 2.0 与组件栈 | 分清 1.0 七栈与 2.0 Generator–Selector 的现状，理解上下半栈输入输出 | [架构 2.0：生成器—选择器](/architecture/architecture-v2) → [组件栈（上）](/architecture/components-environment) → [组件栈（下）](/architecture/components-planning) | 能解释 Selector 在 2.0.0 的状态，并串起感知 → 规划 → 控制 → 车辆接口链路 |
| ③ 接口与运行装配 | 掌握三类接口、四种通信方式，以及 launch 的装配参数 | [接口设计](/architecture/interfaces) → [启动与运行架构](/architecture/launch-runtime) | 能说出三类接口与四种通信方式，并解释 `vehicle_model` / `sensor_model` / `map_path` 的作用 |
| ④ 延伸到安装与实现 | 把架构映射到具体安装、仿真与开发工具 | [安装总览](/installation/) → [源码安装](/installation/source) 或 [Docker 安装](/installation/docker) → [T8 开发与调试技巧](/tutorials/dev-debug) | 能解释 `.repos` 固定版本、launch 装配与配置包覆盖节点默认参数的流程 |

**完成标志**：不看页面能画出“七栈 + 三类接口 + planning_setting 现状”的一页架构图，并能回答“Selector 现在有没有运行 / 为什么 Core 不依赖 Universe”。

### 3. 路线三：实车集成

**适合**：要把 Autoware 部署到真实车辆或硬件平台的工程师。  
**路线目标**：沿官方 8 步集成主线，覆盖仓库、车辆/传感模型、线控接口、建图、启动调参与评测。  
**建议节奏**：先完成路线一第 1 阶段，再按 8 步顺序推进；每步都在规划仿真或小场景验证后再进入下一步。

| 阶段 | 目标 | 必读页面 | 过关检查点 |
|---|---|---|---|
| ① 建仓库与准备模型 | 创建自己的 Autoware 元仓库，适配 vehicle 与 sensor kit 描述包 | [教程总览](/tutorials/) → [实车集成：总体流程与仓库](/tutorials/integration/overview) → [车辆/传感器模型与标定](/tutorials/integration/vehicle-sensor) | 能用 planning simulator 加载自己的车辆与传感包，并完成基础标定；2.0.0 标定不再用 `individual_params` |
| ② 车辆接口与地图 | 实现 `vehicle_interface`，准备点云、Lanelet2 与投影信息 | [车辆接口](/tutorials/integration/vehicle-interface) → [建图与地图](/tutorials/integration/maps) | 线控接口能收发控制与状态；地图三件套可被 planning simulator 正常加载、路径与场景行为合理 |
| ③ 启动、调参与评测 | 按模块启动，定位并调整参数，完成控制器与实时性能评测 | [实车集成：启动、调参与评测](/tutorials/integration/launch-tuning) → [数字孪生仿真：AWSIM](/simulation/awsim) | 能分模块启动/关闭调试，改一个调参项并说明代价；能把车辆接入 AWSIM；会看控制器性能与实时性指标 |
| ④ 参考设计选型 | 用架构与参考设计指南判断适合自己平台的软硬件组合 | [参考设计总览](/reference-design/) → [指南与示例平台](/reference-design/guidelines) → [指标与参考硬件](/reference-design/metrics-hardware) | 能用四问决策树说出适配的指南，用 0–5 指标比较候选平台，并从参考硬件核对 ROS 2 驱动与测试状态 |

**完成标志**：能用 [TutorialPipeline](/tutorials/#_3-实车集成-8-步全流程) 说出 8 步的交付物与检查点，并用一页 ODD/硬件/软件/评测清单讲清自己的实车方案。

### 4. 路线四：数据与模型

**适合**：做数据闭环、模型训练、匿名化共享与评测的算法/数据工程师。  
**路线目标**：从官方数据集下载与回放，到匿名化、模型训练部署与场景评测。  
**建议节奏**：先完成路线一第 1 阶段获得可回放环境；可按“数据 → 匿名化 → 模型 → 评测”顺序，也可按工作需求直达某一阶段。

| 阶段 | 目标 | 必读页面 | 过关检查点 |
|---|---|---|---|
| ① 数据获取与回放 | 下载 Istanbul、Bus-ODD 或 AutoCore.ai 数据并在 Autoware 中回放 | [数据集总览](/datasets/) → [数据集详解与下载](/datasets/catalog) → [Rosbag 回放仿真](/simulation/rosbag-replay) | 能按数据集文档下载、`ros2 bag info` 核对 topic、处理 `applanix_msgs` 等依赖并完成回放 |
| ② 匿名化与共享 | 用 `autoware_rosbag2_anonymizer` 模糊隐私目标后再共享 bag | [数据匿名化与共享](/datasets/anonymization) | 能配置 `validation.json` prompts 并跑通 unified model 或 YOLO 流程；能说明匿名化不等于全面脱敏 |
| ③ 模型训练与部署 | 训练红绿灯分类、CenterPoint 3D 或 YOLOX 检测模型并转 ONNX 部署 | [模型训练与部署](/tutorials/ml-models) → [地图、模型与数据准备](/installation/artifacts) | 能把 ONNX 模型放到 `~/autoware_data/ml_models` 的正确变体目录，用同一段数据对比新旧模型并验证加载 |
| ④ 评测与调试 | 用场景评测与调试工具验证效果并定位问题 | [场景仿真与评测](/simulation/scenario-eval) → [T8 开发与调试技巧](/tutorials/dev-debug) | 能选择合适的评测工具（控制器性能/实时性能/场景评测），并用日志、RViz、rqt、ros2doctor 定位一次实际问题 |

**完成标志**：能独立完成“下载一套数据 → 回放 → 匿名化一份 bag → 部署一个自训模型 → 用可复现指标对比前后”的闭环，并保留配置、数据与回滚路径。

## 3. 如何用过关检查点自测

| 自测方式 | 做法 | 不合格时怎么办 |
|---|---|---|
| 操作复现 | 关掉笔记，在新终端从零执行该阶段核心命令，观察是否达到检查点 | 回到必读页面按步骤操作，重点看“常见误区”和命令前提 |
| 口述解释 | 用自己的话解释“为什么这样设计/为什么不能那样做” | 回看本节精要与对应架构/参考设计页面，画一张自己的流程图 |
| 迁移场景 | 把示例参数/地图/模型换成自己的，判断哪些会变、哪些不能照抄 | 查对应页面的参数表与官方引用，核对版本与单位 |
| 错误排查 | 故意制造一个常见错误（如 `map_path` 写 `~`、忘 source、缺模型），练习定位 | 对照页面常见误区与 [K5 速查卡](/knowledge/cheatsheet) 的排障入口 |

> 检查点的目的不是“考倒你”，而是确保下一阶段有可靠地基。比如没跑通规划仿真就开始做地图/标定，会让后续问题很难判断来源。

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 一上来就读完全部架构、教程、参考设计 | 先选定一条路线；新手先快速跑通，架构/数据路线可按需并行 |
| 把“看过页面”当过关 | 检查点要求能操作/复述/迁移；最好关掉笔记在新终端复现一次 |
| 路线必须严格线性、不能跳 | 路线是建议顺序；有经验的开发者可直接从目标阶段开始，但先确认前置环境与概念 |
| 实车集成只关注代码，不看参考设计 | 选型（传感器/ECU/线控/ODD）错误会让后续集成代价很高；路线三第 ④ 阶段补上 |
| 数据与模型路线只看模型训练 | 数据下载/回放、匿名化合规与评测可复现是完整闭环的一部分 |
| 把路线当官方认证体系 | 本站为学习整理；官方文档与引用才是事实依据 |
| 遇到问题重新从头读整条路线 | 用 [K1 知识图谱](/knowledge/) 搜前置/邻接页面，或用 [K5 速查卡](/knowledge/cheatsheet) 查命令与排障入口 |

## 相关页面

- [首页总览](/)
- [K1 知识图谱与六方向精要](/knowledge/)
- 本页：学习路线
- [K3 官方文档全景索引](/knowledge/official-index)
- [K4 术语速查表](/knowledge/glossary)
- [K5 命令与场景速查卡](/knowledge/cheatsheet)
- [安装总览与路线选择](/installation/)
- [架构总览](/architecture/)
- [仿真总览与选型](/simulation/)
- [教程总览与阅读地图](/tutorials/)
- [参考设计总览与选型](/reference-design/)
- [数据集总览与使用方式](/datasets/)

## 原始文档引用

- <https://docs.autoware.org/main/>
- <https://docs.autoware.org/main/installation/>
- <https://docs.autoware.org/main/design/>
- <https://docs.autoware.org/main/simulation/>
- <https://docs.autoware.org/main/tutorials/>
- <https://docs.autoware.org/main/reference-design/>
- <https://docs.autoware.org/main/datasets/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
