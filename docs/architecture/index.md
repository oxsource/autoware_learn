---
title: 架构总览
description: Autoware 2.0.0 的分层全景：microautonomy、Core/Universe/Index 仓库模型、七栈与规划生成器/选择器。
---

# 架构总览

> **一句话定位**：Autoware 2.0.0 的全局视角：用 microautonomy 组合可替换组件，用 Core/Universe/Index 组织仓库，以规则七栈为默认栈，并在架构 2.0 中引入 Generator–Selector 规划框架。

<div class="page-meta">
  <span>架构设计 · 7 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 用一句话解释 **microautonomy** 的含义，以及它的收益与代价。
- 画出 **Core → Universe → Index** 的依赖方向，并说出几个关键仓库的职责。
- 说出 **七栈** 各自做什么，以及架构 2.0 在 **Autoware 2.0.0** 里的真实状态。
- 根据自己的目标，在六个方向与知识索引中选出下一步阅读路径。

## 本节精要

- 规则栈（Sensing、Map、Localization、Perception、Planning、Control、Vehicle）仍是 **Autoware 2.0.0 的默认栈**。
- microautonomy 通过清晰接口组合小模块，代价是数据路径带来的计算开销，需要在模块化与可预测时延之间权衡。
- 仓库模型：**Core** 是 AWF 维护的质量基线，**Universe** 依赖 Core 且不反向依赖，**Index** 是社区包的注册表。
- 架构 2.0 的 **Generator** 产生候选轨迹、**Selector** 负责检查与排序；但 2.0.0 启动时只选择一个 `planning_setting`，**Selector 尚未启用**。
- 全站后续内容都建立在本页全景之上：先建立七栈与仓库的心智模型，再进入安装、仿真和实车教程。

## 必读顺序（架构设计 7 篇）

架构设计板块不必按编号机械阅读，推荐按“先全景、再边界、后细节”的顺序：

| 顺序 | 页面 | 为什么读 | 读完应能回答 |
|---:|---|---|---|
| 1 | [架构总览](/architecture/)（本页） | 建立全局坐标与术语 | 七栈是什么？架构 2.0 在 2.0.0 中落地到哪一步？ |
| 2 | [核心概念与仓库模型](/architecture/concepts-repos) | 理解设计理念与代码组织 | microautonomy 的代价是什么？Universe 为什么依赖 Core？ |
| 3 | [接口设计](/architecture/interfaces) | 先建立“边界”意识 | 三类接口是什么？四种通信方式如何映射到 ROS 2？ |
| 4 | [架构 2.0：生成器—选择器](/architecture/architecture-v2) | 看清规则规划与学习规划的关系 | `rule_based` 与 `diffusion_planner` 分别什么时候运行？ |
| 5 | [组件栈（上）](/architecture/components-environment) | 理解前端四个组件 | 传感、地图、定位、感知各向下游输出什么？ |
| 6 | [组件栈（下）](/architecture/components-planning) | 理解规划、控制与车辆接口 | 轨迹如何变成控制指令并送到线控底盘？ |
| 7 | [启动与运行架构](/architecture/launch-runtime) | 学会把模块装配成系统 | 三类 launch 配置如何用参数挂载车辆、传感器与地图？ |

## 一页速览表

| 维度 | 核心结论 | 继续阅读 |
|---|---|---|
| 设计理念 | microautonomy：用一组小而可替换的能力组合出不同车型与用例 | [核心概念与仓库模型](/architecture/concepts-repos) |
| 仓库组织 | Core 是质量基线；Universe 依赖 Core；Index 是社区扩展包注册表 | [核心概念与仓库模型](/architecture/concepts-repos) |
| 架构 1.0 | 七栈分层：Sensing、Map、Localization、Perception、Planning、Control、Vehicle | [组件栈（上）](/architecture/components-environment)、[组件栈（下）](/architecture/components-planning) |
| 架构 2.0 | Generator 输出候选轨迹，Selector 做安全检查与排序；2.0.0 中仅单个生成器生效 | 架构 2.0 |
| 接口 | 三类接口（AD API / 组件 / 局部）与四种通信方式 | [接口设计](/architecture/interfaces) |
| 启动装配 | `autoware_launch` 提供 planning、logging、e2e 三类启动配置 | [启动与运行架构](/architecture/launch-runtime) |
| 版本与平台 | 主线 Autoware 2.0.0；支持 Ubuntu 22.04 + Humble 与 24.04 + Jazzy | [安装总览](/installation/) |
| 数据目录 | 地图、模型等默认位于 `~/autoware_data`（如 `maps`、`ml_models`） | [数据准备](/installation/artifacts) |
| 验证入口 | 先跑规划仿真，再进入场景、Rosbag 回放、AWSIM 或场景评测 | [仿真总览](/simulation/) |
| 参考设计 | Deployment Profile + Reference Software Stack，按 TRL 等四问选择 | 参考设计总览 |

## 1. Autoware 的定位与能力

官方设计文档把 Autoware 描述为“面向自动驾驶系统开发的完整能力套件”。从学习视角看，可以先抓住四个关键词：

| 能力面 | Autoware 提供什么 | 对应学习入口 |
|---|---|---|
| 关键 AD 组件 | 定位、障碍物检测、路径规划、车辆控制等算法，可按需求选择与替换 | [架构设计](/architecture/) 与 组件栈 |
| 硬件集成 | 传感器、车辆、线控与算力平台的参考实现和集成指南 | 实车集成 与 参考设计 |
| 仿真支持 | 与仿真平台配合，在实车部署前验证算法与场景 | 仿真 |
| 工具链 | 传感器标定、建图、数据制作、诊断与场景测试等开发工具 | [开发者设置与工具](/installation/settings) |

> 学习提醒：Autoware 不是单个可执行程序，而是一套由许多组件、消息接口、启动配置与工具组成的系统。先理解“系统如何拆分和连接”，再进入具体命令与参数，效率会高很多。

## 2. microautonomy：组合小模块，而非固定单体

**microautonomy（微自治架构）** 是 Autoware 的核心设计理念：把“自动驾驶”拆成许多有清晰输入输出的可替换能力（如目标检测、行为规划、车道级路由），再像积木一样按车型与用例组合。

- **复用**：保留成熟的核心模块，只替换和定制与自身产品相关的部分。
- **渐进演进**：不必一次性重写整套系统，可以逐个模块升级。
- **协作**：围绕稳定接口，不同团队可以贡献可插拔组件。

这套设计也有明确代价：功能模块化会带来数据路径开销，从而牺牲一部分端到端计算性能。官方的观点是，自动驾驶系统更看重**可预测的时延（实时性）**，而不是单纯追求最低平均延迟；通过实时性技术可以在一定程度上弥补开销。学习时请同时记住这两面，而不是只记住“可替换”的好处。

模块之间通过两类接口协作：

- **AD API**：面向外部系统（车队管理、HMI、远程操作等）的稳定接口。
- **组件接口**：Autoware 内部组件之间的约定，例如感知向规划发送目标、规划向控制发送轨迹。

更细的接口分类见[接口设计](/architecture/interfaces)，仓库组织见 [核心概念与仓库模型](/architecture/concepts-repos)。

## 3. 仓库模型：Core / Universe / Index

Autoware 的软件生态按层组织，在质量保障与社区创新之间取得平衡：

| 层 | 角色 | 维护与质量 | 依赖关系 | 了解更多 |
|---|---|---|---|---|
| **Autoware Core** | 强测试、高可靠的基础包集合，提供基础自动驾驶能力 | 由 Autoware Foundation 维护，遵循更严格的测试、覆盖率与静态分析要求 | 不依赖 Universe | [Autoware Core 安装](/installation/core) |
| **Autoware Universe** | 更广泛的社区包集合，包含完整栈与前沿算法 | 由 AWF 与社区共同维护，包有各自的开发与质量实践 | 依赖 Core | [Docker 安装](/installation/docker)、[源码安装](/installation/source) |
| **Autoware Index** | 社区 ROS 2 包注册表 | 包位于各自独立仓库，通过索引发现 | 可作为源码工作空间的扩展 | [开发者设置与工具](/installation/settings#autoware-index-社区扩展包) |

交互查看三层嵌套、2.0.0 固定版本与依赖方向（默认展开 Universe）：

<RepoLayers initial="universe" />

几个最容易混淆的点：

- **依赖方向是单向的**：Universe 依赖 Core；Core 永远不会依赖 Universe。
- **Index 不是第三个大代码仓库**：它是索引/注册表，可配合 `aw-index-cli` 生成 `.repos` 来引入额外包。
- **Core 不等于“完整 Autoware”**：Core 提供基础能力且不依赖 NVIDIA；完整栈、神经网络感知与更前沿能力通常在 Universe。

### 关键仓库速查

官方仓库结构文档列出了 `autoware.repos` 组织下的主要仓库，入门阶段优先认识这些：

| 仓库 | 职责 | 关键点 |
|---|---|---|
| `autoware_core` | 基础自动驾驶包：感知、定位、规划、控制等 | AWF 维护，质量基线 |
| `autoware_universe` | 实验性与前沿包，含完整栈与学习型组件 | 社区与 AWF 共同维护 |
| `autoware_launch` | Autoware 的启动文件与样例车辆/传感器包 | 提供 planning / logging / e2e 等启动配置 |
| `autoware_msgs` | 组件间通信的消息定义 | 如感知到规划 |
| `autoware_internal_msgs` | 组件内部通信的消息定义 | 如感知组件内部使用 |
| `autoware_adapi_msgs` | 外部 AD API 的消息/服务定义 | 面向 HMI、车队管理、仿真器等 |
| `autoware_tools` | 开发、调试、调参、标定与地图工具 | 不参与自动驾驶运行时 |
| `agnocast` | 兼容 `rclcpp` 的零拷贝进程间通信中间件 | 用于实时性相关场景 |
| `autoware_system_designer` | 用 YAML 描述节点、模块与连接并生成产物 | 可用于生成启动文件、图示与参数模板 |

> 版本锚点：Autoware 2.0.0 对应的核心版本为 `autoware_core` 1.10.0、`autoware_universe` 0.53.1；具体版本由 `.repos` 文件与发布标签固定。更完整的仓库关系与文件族见 [核心概念与仓库模型](/architecture/concepts-repos)。

## 4. 七栈全景（交互）

Autoware 的规则栈由七个栈组成。它们既是架构页的骨架，也是安装、仿真、教程与接口的共同坐标系。点击下方任意一栈，查看它的职责、输入输出与关键接口：

<ArchLayers />

从数据流看，可以先把七栈串成一条主线：

```text
Sensing ──► Map / Localization / Perception ──► Planning ──► Control ──► Vehicle Interface
   │              │         │          │              │            │              │
 传感器         地图      位姿      目标/障碍物      轨迹速度     控制指令       线控执行
```

- 前端（Sensing、Map、Localization、Perception）负责把“世界和自车状态”变成规划可用的信息，详见 [组件栈（上）](/architecture/components-environment)。
- 后端（Planning、Control、Vehicle Interface）负责把“目标与约束”变成车辆可执行的动作，详见 [组件栈（下）](/architecture/components-planning)。
- 各栈的边界由**组件接口**定义；面向外部应用的入口是 **AD API**。两者不要混淆，见[接口设计](/architecture/interfaces)。

## 5. 架构 2.0：Generator–Selector 与 2.0.0 的真实状态

传统规则栈是固定管线：Sensing → Perception → Localization → Planning → Trajectory。为了同时容纳规则规划、端到端模型与扩散模型，架构 2.0 把前半段抽象为“生成器–选择器”：

| 概念 | 职责 | 说明 |
|---|---|---|
| **Generator（生成器）** | 输出候选轨迹 | 可以是基于感知与地图的规则/优化规划器、使用原始传感器的 E2E 模型，或学习/采样规划器；可以复用 Autoware 组件，也可以绕过它们；多个生成器可以并行运行 |
| **Selector（选择器）** | 检查并挑选候选轨迹 | 先做安全检查（如交通规则、可行驶区域），再按上下文或驾驶策略对安全候选排序，选出最佳轨迹交给控制器 |

但学习架构 2.0 时，**必须区分“设计愿景”与“Autoware 2.0.0 当前行为”**：

| 项目 | 在 Autoware 2.0.0 中的状态 | 说明 |
|---|---|---|
| `planning_setting:=rule_based`（默认） | **生效** | 规则场景规划器产生轨迹，行为与 Autoware 1.x 类似；规则栈仍是默认栈 |
| `planning_setting:=diffusion_planner` | **可选生效** | `autoware_diffusion_planner` 输出 `CandidateTrajectories`，经 `autoware_trajectory_modifier` 后交给规划校验器；需要 NVIDIA GPU 与 TensorRT |
| Selector 相关包（`autoware_trajectory_selector` 等） | **未启动** | 相关包存在于 Universe，但启动配置中只有占位；当前由 `autoware_trajectory_modifier` 把第一条候选轨迹交给规划校验器 |
| 备用生成器（`autoware_minimum_rule_based_planner`） | **未启动** | 沿 Lanelet 中心线生成候选轨迹，作为备份生成器方案 |
| `autoware_tensorrt_vad` | **独立组件** | 位于 Universe 的 `e2e/` 目录，有独立 launch，`autoware_launch` 0.53.0 尚未包含它 |
| Vision Pilot | **独立仓库** | 位于 Autoware Index，由独立仓库维护，不在默认的 `autoware.repos` 中 |

如果要用 Diffusion Planner 跑规划仿真，需要 NVIDIA GPU、已下载 `~/autoware_data/ml_models/diffusion_planner/v5.0/` 模型，并在启动参数中加入 `planning_setting:=diffusion_planner`；详细数据流、包表与操作步骤见 [架构 2.0：生成器—选择器](/architecture/architecture-v2) 与 车道行驶主流程。

> 一句话记忆：**架构 2.0 是框架，2.0.0 是“两个单生成器 + 选择器待启用”的落地状态。**

## 6. 全站阅读地图

知道“六个方向各自解决什么问题”之后，就可以按目标选择阅读顺序，而不是从第一页线性读到最后：

| 你的目标 | 先读 | 再读 | 对应路线 |
|---|---|---|---|
| 第一次跑起来 | [安装总览](/installation/) → [Docker 安装](/installation/docker) → [数据准备](/installation/artifacts) | [规划仿真主流程](/simulation/planning/lane-driving) → [基础场景](/simulation/planning/basic-scenarios) → [Rosbag 回放](/simulation/rosbag-replay) → [AWSIM](/simulation/awsim) | 快速跑通 |
| 理解系统设计 | 本页 → [核心概念与仓库模型](/architecture/concepts-repos) → [接口设计](/architecture/interfaces) | [架构 2.0](/architecture/architecture-v2) → [组件栈（上）](/architecture/components-environment) → [组件栈（下）](/architecture/components-planning) → [启动与运行架构](/architecture/launch-runtime) | 架构理解 |
| 部署到实车 | [教程总览](/tutorials/) → [整体流程与仓库](/tutorials/integration/overview) | [车辆/传感器模型与标定](/tutorials/integration/vehicle-sensor) → [车辆接口](/tutorials/integration/vehicle-interface) → [建图与地图](/tutorials/integration/maps) → [启动、调参与评测](/tutorials/integration/launch-tuning) | 实车集成 |
| 用数据与模型 | 数据集总览 → 数据集详解与下载 | 模型训练与部署 → 数据匿名化 → [场景评测](/simulation/scenario-eval) | 数据与模型 |
| 查漏补缺 / 查术语 | 知识图谱 → 官方文档全景索引 | 学习路线 → 术语速查表 → 命令速查卡 | 全路线辅助 |

> 每篇页面顶部都有「本节精要」，文末都保留涉及的**原始文档引用**；本站是学习整理站点，遇到差异请以官方原文为准。

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 以为“架构 2.0”意味着 Selector 已经在运行 | Autoware 2.0.0 启动时只通过 `planning_setting` 选择一个生成器；Selector 包未启动，当前由 `autoware_trajectory_modifier` 把第一条候选轨迹交给规划校验器 |
| 把 Core 当成完整 Autoware | Core 是 AWF 维护的质量基线，只提供基础能力且无 NVIDIA 依赖；完整栈与 ML 感知通常在 Universe |
| 把 Index 当成第三个大仓库 | Index 是社区包的注册表，包位于各自仓库，可通过 `aw-index-cli` 生成 `.repos` 引入 |
| 只背组件名，不看接口边界 | microautonomy 能替换组件的前提是接口约定；先分清 AD API、组件接口与局部接口，再看具体组件实现 |
| 以为规则栈在架构 2.0 中已被删除 | 规则栈仍是 2.0.0 默认栈，同时作为 Generator 框架中的一个规则生成器存在 |
| 一上来就钻命令和参数 | 先建立七栈与仓库全景，再进入安装与仿真；否则遇到报错时很难定位属于哪个层 |

## 相关页面

- [首页总览](/)
- 本页：[架构总览](/architecture/)
- [核心概念与仓库模型](/architecture/concepts-repos)
- [架构 2.0：生成器—选择器](/architecture/architecture-v2)
- [组件栈（上）：传感、地图、定位、感知](/architecture/components-environment)
- [组件栈（下）：规划、控制、车辆接口](/architecture/components-planning)
- [接口设计](/architecture/interfaces)
- [启动与运行架构](/architecture/launch-runtime)
- 安装方向：[安装总览](/installation/) · [源码安装](/installation/source) · [Core 安装](/installation/core) · [数据准备](/installation/artifacts) · [开发者设置与工具](/installation/settings)
- 仿真方向：[仿真总览](/simulation/) · [车道行驶主流程](/simulation/planning/lane-driving) · [基础场景](/simulation/planning/basic-scenarios) · [进阶场景](/simulation/planning/advanced-scenarios) · [Rosbag 回放](/simulation/rosbag-replay) · [AWSIM](/simulation/awsim) · [场景仿真与评测](/simulation/scenario-eval)
- 教程方向：[教程总览](/tutorials/) · [实车集成总体流程](/tutorials/integration/overview) · [车辆/传感器模型与标定](/tutorials/integration/vehicle-sensor) · [车辆接口](/tutorials/integration/vehicle-interface) · [建图与地图](/tutorials/integration/maps)

## 原始文档引用

- <https://docs.autoware.org/main/design/>
- <https://docs.autoware.org/main/design/autoware-concepts/>
- <https://docs.autoware.org/main/design/autoware-system-capabilities/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/>
- <https://docs.autoware.org/main/design/autoware-architecture-v2/>
- <https://docs.autoware.org/main/design/repository-structure/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
