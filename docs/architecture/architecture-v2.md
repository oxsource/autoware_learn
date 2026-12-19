---
title: 架构 2.0：生成器—选择器
description: Autoware 架构 2.0 的 Generator–Selector 框架、planning_setting 在 2.0.0 的实际取值、Diffusion Planner、Selector 未启用状态与 AI 模型分发。
---

# 架构 2.0：生成器—选择器

> **一句话定位**：架构 2.0 让 Generator 产生候选轨迹、Selector 做安全检查与排序；但在 Autoware 2.0.0 中，实际生效的是 `planning_setting` 二选一的单生成器，Selector 相关包尚未启动。

<div class="page-meta">
  <span>架构设计 · 7 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 说出固定管线在接入端到端（E2E）或扩散模型时遇到的困难，以及架构 2.0 如何抽象它。
- 用一句话分别解释 **Generator** 与 **Selector** 的职责。
- 说出 Autoware 2.0.0 中 `planning_setting` 的两个取值、默认值和各自的轨迹来源。
- 画出 `planning_setting:=diffusion_planner` 下的数据流，并指出 Selector 为什么没有运行。
- 说清 Diffusion Planner 的运行前提、模型目录与 AI 模型分发方式，以及 `autoware_tensorrt_vad`、Vision Pilot 的真实状态。
- 区分“Autoware 2.0.0 已发布的能力”与“架构路线图中的后续步骤”。

## 本节精要

- 传统固定管线适合规则规划器，但 E2E 与扩散模型会跳过或替换管线的多个环节；架构 2.0 把前半段抽象为“多个 Generator 产生候选轨迹 + Selector 统一检查挑选”。
- **Generator** 可以是规则/优化规划器、端到端模型或学习/采样规划器；它可以复用 Autoware 的传感、感知、定位、控制，也可以绕过它们，多个 Generator 可以并行运行。
- **Selector** 先做安全检查（交通规则、可行驶区域等），再按上下文或驾驶策略对安全候选排序，选出最佳轨迹；其功能以插件形式实现，便于定制安全约束与偏好。
- **Autoware 2.0.0 现状**：`planning_setting` 只支持 `rule_based`（默认）与 `diffusion_planner`；同一时间只运行一个生成器；Selector 的包在 Universe 中但**不被启动**，启动文件只保留占位，由 `autoware_trajectory_modifier` 把第一条候选交给规划校验器。
- Autoware 2.0.0 交付了框架所需消息和 **Step 1（学习型规划器 Diffusion Planner）**；Step 2/4 未进入版本，Step 3 的 `autoware_tensorrt_vad` 位于 Universe 但默认启动文件不会启动它。

## 1. 为什么需要从固定管线走向 Generator–Selector

传统的规则自动驾驶栈是一条固定管线：

```text
Sensing → Perception → Localization → Planning → Trajectory → Control
```

这条管线适合规则规划器，但新的规划方法不一定遵循同样的前处理步骤：

- 端到端模型可能直接从相机图像、LiDAR 点云或原始传感器数据输出轨迹，跳过显式的感知、定位或地图环节。
- 扩散/采样式规划器会生成多个候选轨迹，再从中挑选；固定管线默认只输出一条轨迹。
- 黑盒神经网络难以直接验证安全性，需要统一的后处理与安全约束机制。

架构 2.0 的做法不是废弃规则栈，而是把固定管线的“前半段”抽象掉，形成 Generator–Selector 框架：

<div class="gs-diagram" role="img" aria-label="Generator–Selector 概念图：多个生成器输出候选轨迹，Selector 经过拼接、安全检查、排序和适配后输出一条轨迹给控制。Autoware 2.0.0 中 Selector 尚未启动。">
  <div class="gs-label">Generators · Autoware 2.0.0 同时只启用一个</div>
  <div class="gs-generators">
    <div class="gs-node">
      <strong>规则规划栈</strong>
      <span>rule_based：默认，沿用 Autoware 1.x 行为</span>
    </div>
    <div class="gs-node">
      <strong>Diffusion Planner</strong>
      <span>diffusion_planner：可选的学习型规划器</span>
    </div>
    <div class="gs-node gs-node--ghost">
      <strong>其他 Generator</strong>
      <span>端到端模型、备用规则规划器或采样规划器</span>
    </div>
  </div>
  <div class="gs-arrow" aria-hidden="true">↓ 候选轨迹 CandidateTrajectories</div>
  <div class="gs-selector">
    <div class="gs-selector-title">Selector · Autoware 2.0.0 中未启动（启动文件保留占位）</div>
    <div class="gs-selector-steps">
      <span>Concatenate</span>
      <span>Safety Gate</span>
      <span>Ranking</span>
      <span>Adapt</span>
    </div>
    <div class="gs-selector-note">
      设计目标：统一处理多个 Generator 的候选轨迹。2.0.0 实际路径：
      <code>autoware_trajectory_modifier</code> 取第一条候选 → <code>autoware_planning_validator</code> 校验 → 发布 <code>/planning/trajectory</code>。
    </div>
  </div>
  <div class="gs-arrow" aria-hidden="true">↓ 最终轨迹 Trajectory</div>
  <div class="gs-output">
    <strong>Control</strong>
    <span>轨迹跟踪</span>
  </div>
</div>

> 一句话记忆：**架构 2.0 是框架；2.0.0 的落地状态是“规则栈默认 + Diffusion Planner 可选 + Selector 待启用”。**

## 2. Generator–Selector 框架设计

### Generator：提出候选轨迹

Generator 是任何能输出“车辆可跟随的候选轨迹”的模块，例如：

- **传统机器人栈**：直接复用现有 Autoware 规则栈。
- **厂商 AI 模型**：Autoware Foundation 成员公司可以使用内部模型。
- **开源端到端模型**：Autoware E2E 模型或其他开源实现。
- **备用规划器**：例如沿 Lanelet 中心线生成的简单规则规划器。

关键特征：

- 一个 Generator 发布 `autoware_internal_planning_msgs/msg/CandidateTrajectories` 消息。
- 每条 `CandidateTrajectory` 带有 `generator_id`，`GeneratorInfo` 列表把 `generator_id` 映射到生成器名称。
- 多个 Generator 可以并行运行，也可以按场景选择性启用。
- 在 Autoware Universe 0.53.1 中，以下包会发布该消息：`autoware_diffusion_planner`、`autoware_minimum_rule_based_planner`、`autoware_tensorrt_vad`；`autoware_trajectory_modifier` 与 `autoware_trajectory_selector` 也会发布处理后的候选轨迹。

### Selector：安全检查与排序

Selector 对候选轨迹做两件事：

| 职责 | 做什么 | 例子 |
|---|---|---|
| **Safety Gate（安全保障）** | 校验 Generator 输出，保证最低安全要求 | 利用高精地图检查候选轨迹是否遵守交通信号；检查车辆限制、不可跨越的地图边界、人行横道规则等 |
| **Ranking（评估与选择）** | 评估并排序多个 Generator 的输出，选出最佳轨迹 | 有高精地图时优先规则方案，没有时回退到 E2E 模型；按安全性、舒适性或规则符合度打分 |

这些功能以插件形式实现，开发者可以自定义安全要求，也可以注入自己的驾驶策略偏好。

Universe 0.53.1 中的 `autoware_trajectory_selector` 实现了以下四步流程：

1. **Concatenate**：`autoware_trajectory_concatenator` 合并各 Generator 的最新候选，节点分别有面向生成式规划器和备用规划器的输入。
2. **Safety Gate**：`autoware_trajectory_validator` 的插件移除未通过检查的候选；内置插件检查车辆限制、不可跨越的地图边界、交通信号与人行横道。
3. **Ranking**：`autoware_trajectory_ranker` 根据安全风险等级、候选来源（Diffusion Planner 或备用规划器）以及可选的质量指标插件为每个候选打分。
4. **Adapt**：`autoware_trajectory_adapter` 把得分最高的候选转换为 `autoware_planning_msgs/msg/Trajectory`。

## 3. Autoware 2.0.0 的启动行为：只选一个生成器

在 Autoware 2.0.0 中，启动 Autoware 时通过 `planning_setting` 选择轨迹来源：

| `planning_setting` | 谁产生轨迹 | 2.0.0 状态 | 规划校验器读取的轨迹输入 |
|---|---|---|---|
| `rule_based`（默认） | 规则场景规划器（scenario planning），行为与 Autoware 1.x 类似 | **默认生效** | `/planning/scenario_planning/velocity_smoother/trajectory` |
| `diffusion_planner` | `autoware_diffusion_planner` + `autoware_trajectory_modifier` | **可选生效**；需要 NVIDIA GPU 与 TensorRT | `/planning/trajectory_generator/trajectory` |

无论选择哪个值，`autoware_planning_validator` 都会检查轨迹并向控制发布 `/planning/trajectory`。但两条路径进入校验器的方式不同：

```text
planning_setting:=rule_based
  scenario planning ──► /planning/scenario_planning/velocity_smoother/trajectory
                                                      │
                                                      ▼
                                        autoware_planning_validator ──► /planning/trajectory

planning_setting:=diffusion_planner
  autoware_diffusion_planner ──► CandidateTrajectories
                                      │
                                      ▼
                          autoware_trajectory_modifier
                          ├─► /planning/trajectory_generator/trajectory
                          │          │
                          │          ▼
                          │   autoware_planning_validator ──► /planning/trajectory
                          └─► /planning/generator/candidate_trajectories
```

> 注意：2.0.0 的启动文件在 Selector 应处的位置保留了**占位**，并不会启动 `autoware_trajectory_selector`；也没有“多个生成器并行竞争、由 Selector 择优”的运行时路径。

## 4. 包与消息清单（Universe 0.53.1 / autoware_launch 0.53.0）

| 角色 | 包 | 2.0.0 中的状态 |
|---|---|---|
| Generator | `autoware_diffusion_planner` | 使用 `planning_setting:=diffusion_planner` 时运行 |
| Post-processing | `autoware_trajectory_modifier` | 使用 `planning_setting:=diffusion_planner` 时运行 |
| Backup generator | `autoware_minimum_rule_based_planner` | 未启动；沿 Lanelet 中心线生成并发布 `CandidateTrajectories` |
| Selector node | `autoware_trajectory_selector` | 未启动；设计上负责拼接、校验、排序候选并发布一条 `Trajectory` |
| Concatenation | `autoware_trajectory_concatenator` | 未启动；是 `autoware_trajectory_selector` 内部的库，合并所有 Generator 的候选 |
| Safety gate | `autoware_trajectory_validator` | 未启动；是 Selector 内部的库，插件移除不安全或违反规则的候选 |
| Ranking | `autoware_trajectory_ranker` | 未启动；是 Selector 内部的库，为每个候选打分 |
| Adapter | `autoware_trajectory_adapter` | 未启动；是 Selector 内部的库，把最佳候选转成 `Trajectory` |
| Messages | `autoware_internal_planning_msgs` | 提供 `CandidateTrajectories`、`CandidateTrajectory`、`GeneratorInfo`、`ScoredCandidateTrajectories`、`ScoredCandidateTrajectory` |

规划相关的启动文件位于 `autoware_launch` 0.53.0 的 `autoware_universe_launch/autoware_planning_launch/launch`。

## 5. 在规划仿真中运行 Diffusion Planner

Diffusion Planner 使用 TensorRT，因此需要 NVIDIA GPU。运行前要完成规划仿真的准备步骤，确保样例地图与 AI 模型已经下载。

### 确认模型目录

```bash
ls ~/autoware_data/ml_models/diffusion_planner/v5.0/
```

Autoware 2.0.0 使用 Diffusion Planner 的 `v5.0` 模型；如果目录不存在，先下载模型（见下节“AI 模型分发”）。

### 启动规划仿真

```bash
source ~/autoware/install/setup.bash
ros2 launch autoware_launch planning_simulator.launch.xml \
  map_path:=$HOME/autoware_data/maps/sample-map-planning \
  vehicle_model:=sample_vehicle \
  sensor_model:=sample_sensor_kit \
  planning_setting:=diffusion_planner
```

启动后在 RViz 中设置初始位姿与目标位姿，操作流程与规划仿真主流程一致（整理中）。

### 数据流细节

使用 `planning_setting:=diffusion_planner` 时：

1. `autoware_diffusion_planner` 在 `/planning/generator/diffusion_planner/candidate_trajectories` 上发布 `autoware_internal_planning_msgs/msg/CandidateTrajectories`。
2. `autoware_trajectory_modifier` 对每个候选应用 modifier 与 optimizer 插件；它在 `/planning/trajectory_generator/trajectory` 上发布第一条候选，并在 `/planning/generator/candidate_trajectories` 上发布所有处理后的候选。
3. `autoware_planning_validator` 读取该轨迹，并发布 `/planning/trajectory` 供控制栈使用。

第一次启动时，Diffusion Planner 会从 ONNX 模型构建 TensorRT engine，因此首次启动会比后续启动更慢。

## 6. AI 模型分发与相关学习型组件

### Hugging Face 与 `artifacts` 角色

Autoware 的 AI 模型托管在 [AutowareFoundation Hugging Face 组织](https://huggingface.co/AutowareFoundation)，每个模型是一个 Hugging Face 仓库，每个模型版本是一个标签（tag）。Autoware 2.0.0 的 `artifacts` Ansible 角色使用 `hf` CLI 按固定标签把模型下载到 `~/autoware_data/ml_models/`。

在 `autoware` 仓库根目录下载模型：

```bash
ansible-playbook autoware.dev_env.install_dev_env --tags artifacts --ask-become-pass
```

模型版本示例：

| 模型 | 标签 | 2.0.0 说明 |
|---|---|---|
| `diffusion_planner` | `v3.0`、`v3.1`、`v4.0`、`v5.0` | 2.0.0 使用 `v5.0`；启动文件通过 `$(var data_path)/diffusion_planner/v5.0` 读取 |
| `tensorrt_vad` | `v0.1` | 下载到 `~/autoware_data/ml_models/vad/v0.1` |
| 感知模型 | 多个版本 | 例如 `lidar_centerpoint`、`lidar_transfusion`、`bevfusion`、`tensorrt_yolox`、信号灯分类器、`simpl_prediction` 等 |

Autoware 2.0.0 **不包含训练代码**：每个模型有自己的训练仓库，发布版本只下载训练好的模型；其他 Foundation 模型（如 `auto_e2e`、`meteor`、`oneplanner`、`latent_drive`）托管在同一组织，但不在 2.0.0 发布内容中。

### `autoware_tensorrt_vad`

- 位于 Autoware Universe 0.53.1 的 `e2e/autoware_tensorrt_vad`。
- VAD（Vectorized Autonomous Driving）是一个单一网络，把六路相机图像映射为轨迹；模型在 **Bench2Drive** 数据集（CARLA 仿真数据）上训练，由 NVIDIA DL4AGX 针对 TensorRT 优化。
- 它有**自己的启动文件**，`autoware_launch` 0.53.0 不包含它；2.0.0 默认启动文件不会启动它。
- 它也会发布 `CandidateTrajectories`，并把最佳候选作为 `Trajectory` 发布。

### Vision Pilot

- Vision Pilot 是开源的端到端 Level 2 ADAS 系统，位于 **Autoware Index**，由独立仓库维护（[autowarefoundation/vision_pilot](https://github.com/autowarefoundation/vision_pilot)）。
- `autoware.repos` 不包含 Vision Pilot；它不在 Autoware 2.0.0 默认工作空间中。
- 在 Autoware Index 中它属于 Reference Design 条目；需要时可用 `aw-index-cli compose --rosdistro jazzy --reference-design` 等方式导入（见 [核心概念与仓库模型](/architecture/concepts-repos)）。

## 7. 路线图：2.0.0 走到了哪一步

架构 2.0 的路线图描述了从传统机器人栈到 AI 驱动的四个步骤。Autoware 2.0.0 的实际状态如下：

| 步骤 | 目标 | Autoware 2.0.0 状态 |
|---|---|---|
| **Step 1：学习型规划器** | 保留规则栈，引入学习型规划器 | **已包含**：用 `planning_setting:=diffusion_planner` 选择 Diffusion Planner |
| **Step 2：学习型感知 + 学习型规划** | 用学习模型替换感知，与学习型规划组成端到端栈（HD 地图或 2D 地图两种方案） | **未包含**：2.0.0 没有 Step 2 栈；规则栈中的部分感知模块已使用学习模型，例如 LiDAR 目标检测器 |
| **Step 3：学习型驾驶** | 单个单体网络直接从传感器输入输出轨迹，可配合 HD 地图或 2D/ADAS 地图 | **未作为默认栈提供**：`autoware_tensorrt_vad` 在 Universe 中，但默认启动文件不启动；其他 E2E 模型在 Foundation 的独立仓库中 |
| **Step 4：学习型混合方案** | 学习型驾驶模型 + 安全感知模块 + Safety Guardian | **未包含**：路线图标为产业界研发中；相关的 `autoware_trajectory_validator` 安全门在 Universe 中但 2.0.0 未启动 |

Generator–Selector 迁移本身的进度也可以从发布状态看出：

- 新消息 `CandidateTrajectories` 及相关消息已在 `autoware_internal_planning_msgs` 中。
- 控制器只读取 `/planning/trajectory`，轨迹跟随器、控制校验器与车辆命令门都使用该话题。
- Diffusion Planner 与 `autoware_trajectory_modifier` 已可通过 `planning_setting:=diffusion_planner` 运行。
- `autoware_trajectory_selector` 位于 Universe，但启动文件不启动；启动文件只有一个 Selector 占位。
- 完整的多 Generator 模块化流水线尚未在 2.0.0 中启用。

> 对学习者最重要的一句话：**不要把路线图中的“最终形态”当成 2.0.0 的现状。** 读源码或跑仿真时，先确认当前 `planning_setting`，再沿实际话题核对数据流。

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 以为架构 2.0 已经废弃规则栈 | 规则栈仍是 Autoware 2.0.0 的**默认栈**；它只是成为 Generator 框架中的一个生成器 |
| 以为 2.0.0 会自动运行多个生成器并由 Selector 择优 | 2.0.0 同时只运行 `planning_setting` 选定的一个生成器；Selector 包存在但未启动 |
| 以为 Selector 未启动等于没有安全检查 | 2.0.0 仍由 `autoware_planning_validator` 校验轨迹后再发 `/planning/trajectory`；但 Selector 设计中的多候选安全门与排序逻辑尚未启用，不要把路线图能力当作已生效保障 |
| 以为 `tensorrt_vad` 随 2.0.0 默认启动 | 它在 Universe 的 `e2e/` 目录，有自己的启动文件，`autoware_launch` 0.53.0 不包含它，默认启动不会运行 |
| 以为 Vision Pilot 在 `autoware.repos` 中 | Vision Pilot 在 Autoware Index 中由独立仓库维护，默认工作空间不包含它 |
| 把 Diffusion Planner 与 DiffusionDrive 混为一谈 | DiffusionDrive 是一篇已发表研究中的规划器；Autoware 2.0.0 的 Diffusion Planner 是 `autoware_diffusion_planner`，默认 `batch_size` 为 1，每个 batch 元素生成一条候选轨迹 |
| 以为 `planning_setting` 能直接启动 VAD 或其他 E2E 模型 | 2.0.0 的 `planning_setting` 只有 `rule_based` 与 `diffusion_planner` 两个取值 |
| 第一次启动 Diffusion Planner 很慢就以为卡住 | 首次启动会从 ONNX 构建 TensorRT engine，耗时更长属于预期行为 |
| 没下载模型或目录版本不对 | 先检查 `~/autoware_data/ml_models/diffusion_planner/v5.0/`；可用 `artifacts` 角色按固定标签下载模型 |
| 以为 Autoware 2.0.0 发布内容包含模型训练代码 | 发布内容下载训练好的模型；每个模型有自己的训练仓库，训练代码不在 2.0.0 中 |
| 以为 Generator 必须经过 Autoware 的感知/定位模块 | Generator 可以复用 Autoware 的传感、感知、定位与控制，也可以绕过它们直接读取原始传感器数据 |

## 相关页面

- [首页总览](/)
- [架构总览](/architecture/)
- [核心概念与仓库模型](/architecture/concepts-repos)
- 本页：架构 2.0：生成器—选择器
- [组件栈（上）：传感、地图、定位、感知](/architecture/components-environment)
- [组件栈（下）：规划、控制、车辆接口](/architecture/components-planning)
- 延伸阅读（整理中）：接口设计、启动与运行架构、规划仿真主流程、实车集成与地图、模型训练与部署

## 原始文档引用

- <https://docs.autoware.org/main/design/autoware-architecture-v2/>
- <https://docs.autoware.org/main/design/>
- <https://docs.autoware.org/main/design/autoware-architecture-v2/roadmap/detailed-architectural-interface/>
- <https://docs.autoware.org/main/design/autoware-architecture-v2/roadmap/autonomous-driving-stack-architecture/>
- <https://docs.autoware.org/main/design/autoware-architecture-v2/roadmap/development-roadmap/>
- <https://docs.autoware.org/main/design/autoware-architecture-v2/roadmap/data-mlops-and-training/>
- <https://docs.autoware.org/main/design/autoware-architecture-v2/roadmap/assessment-safety-and-benchmarks/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/components/planning/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
