---
title: 核心概念与仓库模型
description: Microautonomy、组件接口与 AD API、Core / Universe / Index 仓库模型、.repos 文件族与 Autoware 2.0.0 版本发布流程。
---

# 核心概念与仓库模型

> **一句话定位**：先理解 Autoware 如何用 microautonomy 拆分能力、用三类接口划清边界，再用 Core / Universe / Index 与 `.repos` 文件族把多个仓库固定到同一个版本。

<div class="page-meta">
  <span>架构设计 · 7 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 用自己的话解释 **microautonomy** 的含义、收益与代价。
- 区分 **AD API、组件接口与局部接口**，并说明 AD API 实现为什么本身也是一个组件。
- 画出 **Core → Universe → Index** 的层次与依赖方向，解释为什么 Core 不能依赖 Universe。
- 认出 `autoware` 元仓库与关键子仓库，并说出 `autoware_core`、`autoware_universe`、`autoware_launch` 在 2.0.0 中分别固定在哪个版本。
- 说出 `repositories/*.repos` 文件族各自负责什么，以及 Autoware 发布流程的四个步骤。

## 本节精要

- **microautonomy** 把自动驾驶拆成许多有清晰输入输出的可替换能力，再按车型与用例组合；代价是数据路径开销，因此自动驾驶更强调可预测的实时性，而不是单纯追求最低平均延迟。
- Autoware 有三类接口：**AD API** 面向外部应用，**组件接口** 连接 Autoware 内部组件，**局部接口** 留在组件内部；AD API 实现本身也是一个组件。
- 仓库模型是三层：**Core** 是 AWF 维护的质量基线，**Universe** 依赖 Core 且不反向依赖，**Index** 是社区扩展包注册表，不是第三个大代码仓库。
- `autoware` 是**元仓库**，自身不含全部源码，而是用 `repositories/*.repos` 引用子仓库；Autoware 2.0.0 对应 `autoware_core` 1.10.0、`autoware_universe` 0.53.1、`autoware_launch` 0.53.0。
- 版本发布遵循“先子仓库、再更新引用、系统测试、最后发布 Autoware”的顺序；**Autoware 版本号不等于 `autoware_core` 版本号**。

## 1. microautonomy：小能力组合，而不是固定单体

**microautonomy（微自治架构）** 是 Autoware 的核心设计理念：把“自动驾驶”拆成许多可替换的小能力，每个能力（例如目标检测、行为规划、车道级路由）都是一个有清晰输入输出的模块，再像积木一样组合成不同车辆与用例的系统。

官方用一个三步例子说明这种可替换性：

1. 从默认的感知管线开始。
2. 为特殊目标（例如锥桶或叉车）接入专用检测器。
3. 继续使用原来的规划器与控制器——它们只关心输入是“目标”，不关心目标由哪个检测器识别。

| 视角 | 关键结论 |
|---|---|
| 收益 | **复用**成熟模块，只定制独有的部分；**渐进演进**，逐个模块替换升级；围绕稳定接口**协作**，第三方便于贡献可插拔组件 |
| 代价 | 模块化会增加数据路径与计算开销，牺牲部分端到端性能；官方强调应优先保证**可预测的时延**，并借助实时性技术缓解开销 |
| 边界 | 模块之间靠接口协作：内部是**组件接口**，对外是 **AD API**；更细的接口分类见下节与 接口设计（整理中） |

> 学习提醒：microautonomy 不是“随便换代码”。可替换的前提是接口稳定、数据约定清楚；否则换掉一个组件往往会把下游一起拖垮。

## 2. 三类接口：组件接口 vs AD API

官方把 Autoware 接口分为三类，最容易混淆的是前两类：

| 接口类别 | 面向谁 | 作用 | 典型例子 | 稳定周期 |
|---|---|---|---|---|
| **AD API** | Autoware 外部的应用，如车队管理系统（FMS）、HMI、远程操作、仿真器或用户应用 | 用统一方式操作车辆、读取状态、规划路线等；隐藏内部版本与实现差异 | `/api/routing/route`、`/api/autoware/state` | 长期稳定 |
| **组件接口** | Autoware 内部组件之间 | 让感知、规划、控制等组件协作，也允许在同一组件位置替换实现 | `/planning/route`、`/control/command/control_cmd` | 中期稳定 |
| **局部接口** | 单个组件内部 | 组件内部模块之间的实现细节，不构成对外承诺 | 组件内私有话题、服务或库接口 | 随实现调整 |

几个容易忽略但很重要的事实：

- **AD API 实现本身也是一个组件**。AD API 所需的功能元素在组件接口中定义，因此其他组件不需要直接感知 AD API；评估与调试工具（例如仿真器）则可以同时访问 AD API 与组件接口。
- **组件接口只是规范，不包含实现**。规范本身是代码：`autoware_adapi_specs` 定义 AD API，`autoware_component_interface_specs` 定义组件接口；默认 AD API 实现由 Core 的 `autoware_default_adapi` 与 Universe 的 `autoware_default_adapi_universe` 提供。
- **命名规则目前不完全对称**：现有组件接口形如 `/<component>/<interface>`；AD API 以 `/api` 开头。设计文档提出的 `/<component>/api/<interface>` 约定目前只有 AD API 按 `/api` 形式使用，尚无组件接口采用 `/<component>/api/` 形式。
- **AD API 不覆盖安全**（官方非目标）：应用侧仍需结合其他可靠机制保障整体安全。

> 更完整的命名约定、四种通信方式与 QoS 对照见 接口设计（整理中）；本页先建立“对外 AD API、对内组件接口、组件内部才用局部接口”的边界感。

## 3. 仓库演进：为什么会是 Core / Universe / Index

理解今天的仓库模型，最快的办法是看它解决了哪两代架构的问题：

| 阶段 | 时间与形态 | 目标 / 做法 | 遇到的问题或结局 |
|---|---|---|---|
| **Autoware.AI** | 2015 年起，基于 ROS 1 的“all-in-one”发行版 | 一个仓库覆盖感知、定位、规划、控制等多个方面 | 缺乏清晰的架构设计，模块耦合、责任不清；各包编码规范不一致、测试覆盖低；没有清楚定义可运行条件与支持用例。2022 年底结束生命周期，仓库已归档 |
| **Autoware.Auto** | 基于 ROS 2 从零重写 | 明确目标用例与 ODD（如自主代客泊车 AVP、货物配送），先做架构设计与测试代码 | 新开发者/研究者贡献门槛高，大型架构改动成本很大。已停止开发；Autoware 开发在 2022 年迁移到 Core / Universe |
| **Autoware Core / Universe** | 2022 年起，当前主线（含后续的 Index） | Core 提供稳定、经过测试的基础；Universe 承接社区创新与实验特性；Index 登记独立仓库中的社区扩展包 | 在“稳定可靠的基础平台”与“容易尝试前沿算法”之间分层，而不是让所有包都套用同一套严格门槛 |

可以把 Core / Universe 的分工记成一条自然管道：**在 Universe 中创新 → 按 Core 标准沉淀 → 在生产系统中使用 Core**。

## 4. Core / Universe / Index 仓库模型

下面是一张嵌套关系示意：外层是 Index 注册表，中间是 Universe，内层是 Core；依赖只向内指向 Core。

<div class="repo-model" role="img" aria-label="Autoware 仓库模型：Autoware Index 位于最外层，Autoware Universe 位于中间并依赖 Core，Autoware Core 位于最内层且不依赖 Universe">
  <div class="repo-layer repo-layer--index">
    <div class="repo-layer-head">
      <strong>Autoware Index</strong>
      <span>社区 ROS 2 包注册表 · 包在各自独立仓库</span>
    </div>
    <div class="repo-layer repo-layer--universe">
      <div class="repo-layer-head">
        <strong>Autoware Universe</strong>
        <span>社区与前沿包 · 依赖 Core</span>
      </div>
      <div class="repo-layer repo-layer--core">
        <div class="repo-layer-head">
          <strong>Autoware Core</strong>
          <span>AWF 维护的质量基线 · 不依赖 Universe</span>
        </div>
      </div>
    </div>
  </div>
  <p class="repo-dep-note"><strong>依赖方向</strong>：Universe → Core；Core 永不反向依赖 Universe</p>
</div>

| 层次 | 是什么 | 质量与维护 | 依赖与使用 |
|---|---|---|---|
| **Autoware Core** | 由 Autoware Foundation 维护的基础包集合，提供质量可靠的基础能力 | 严格开发标准：单元测试、覆盖率门槛、更严格的静态分析规则、在每个受支持 ROS 发行版上运行 CI；公开稳定的 API 与行为，并按版本发布 | 只依赖 Core、经 rosdep 安装的 ROS 包与成熟第三方库；**不依赖任何 Universe 包** |
| **Autoware Universe** | 更广泛的社区包集合，覆盖前沿算法、完整栈与实验特性；包括感知、定位、规划、控制等 | 由原始作者或社区维护，各包可有自己的开发与质量实践；仓库托管在 `autowarefoundation` 组织下，通过 `CODEOWNERS` 让社区参与维护 | **依赖 Core**；是快速原型、实验与社区贡献的沙盒 |
| **Autoware Index** | 社区 ROS 2 包注册表，记录包是否存在、源码在哪里，以及是否能在最新 Autoware 版本上构建并通过测试 | 由社区注册与维护；注册合并后由 CI 验证并发布结果 | 包位于各自仓库；不要求常规源码安装使用，可用 `aw-index-cli` 或网页 Repos builder 生成 `.repos` 后引入 |

### 贡献进入 Universe 的两条路径

- **直接合入 Universe 仓库**：包托管在 Autoware Universe 中，随 Universe 一起维护。
- **独立仓库 + 登记 Index**：包保留在作者自己的仓库，通过 Autoware Index 让用户发现并导入。

### 从 Universe 进入 Core 的门槛

把包晋升到 Core 是长期承诺，不是复制过去就结束。官方给出的硬性要求可以归纳为：

| 要求 | 含义 |
|---|---|
| 只向下依赖 | 不依赖任何 Universe 包，只依赖其他 Core 包、通过 rosdep 获取的 ROS 包与成熟第三方库 |
| 使用厂商中立接口 | 不使用私有或带公司命名空间的消息（如 `tier4_*_msgs`）；通过标准消息与 `autoware_component_interface_specs` 通信 |
| 默认构建保持 CPU-only | 标准 Core 包不需要 GPU、CUDA 或 TensorRT；GPU 代码只能放在独立的可选 CUDA 层 |
| 宽松许可证 | Apache 2.0 或兼容许可证，不依赖限制性运行时组件 |
| 测试通过且持续为绿 | 单元测试、覆盖率门槛与完整 Core CI 在所有受支持发行版（当前为 Humble 与 Jazzy）通过；Core 的 clang-tidy 规则比 Universe 更严格 |
| 有明确维护者 | 在 `CODEOWNERS` 中列出真实维护者，遵循语义化版本，并通过 Core 发布 |

晋升步骤也很明确：**先清理依赖、替换为标准消息并补齐测试 → 先迁移消息、工具与基础层，再迁移上层 → 保持包名不变**，让下游代码在迁移后继续工作。

> **2.0.0 状态提醒**：官方文档描述了可选 CUDA 层的设计（`autoware_cuda`、`cuda_blackboard`、`negotiated` 等），但同时明确说明 **Autoware 2.0.0 尚未提供这一独立层**，这些共享 GPU 基础包在 2.0.0 中仍作为 Autoware Universe 的一部分构建。阅读 2.0.0 源码时不要在默认 Core 中寻找它们。

## 5. 关键仓库与 Autoware 2.0.0 版本锚点

`autoware` 本身是**元仓库**：它不包含全部 Autoware 源码，而是通过 `repositories/*.repos` 引用许多独立维护的仓库。下表列出官方“重要仓库”列表中的关键仓库，并补充 `autoware` 2.0.0 标签下 `repositories/autoware.repos` 的实际固定版本：

| 仓库 | 主要职责 | 2.0.0 固定版本 | 分类 / 备注 |
|---|---|---:|---|
| `autoware`（元仓库） | 存放 `repositories/*.repos`、启动与 Docker 示例、Ansible 数据准备等；引用子仓库而不是包含全部源码 | `2.0.0` | 工作空间入口 |
| `autoware_core` | 高质量、经过充分测试的基础包，含感知、定位、规划、控制等 | `1.10.0` | Core，AWF 维护 |
| `autoware_universe` | 实验性与前沿包，含更完整的栈与学习型组件 | `0.53.1` | Universe，依赖 Core |
| `autoware_launch` | Autoware 启动文件与样例车辆、传感器包；提供 planning / logging / e2e 等配置 | `0.53.0` | `launcher/` |
| `autoware_msgs` | **组件间**通信的消息定义，例如感知到规划；也可供仿真软件与 Autoware 通信 | `1.13.0` | `core/` |
| `autoware_internal_msgs` | **组件内部**通信的消息定义，例如感知组件内部使用 | `1.16.0` | `core/` |
| `autoware_adapi_msgs` | **外部 AD API** 通信的消息与服务定义，面向 HMI、远程操作、车队管理、仿真器或用户应用 | `1.9.2` | `core/` |
| `autoware_utils` | 通用工具子包，例如数学、几何与系统工具 | `1.11.0` | `core/` |
| `autoware_simple_planning_simulator` | 规划仿真用的简单规划仿真器、假感知发布器与学习型车辆模型 | `1.1.0` | 原来自 Universe，独立仿真环境 |
| `autoware_system_designer` | 用 YAML 描述系统节点、模块与连接，并生成启动文件、图示与参数模板 | `v0.4.2` | `core/` |
| `agnocast` | 兼容 `rclcpp` 的零拷贝进程间通信中间件 | `2.4.1` | `core/agnocast` |
| `autoware_tools` | 开发、调试、标定、地图制作等工具集合，不预期在自动驾驶运行时执行 | 由 `tools.repos` 单独引入 | 见下节 `.repos` 文件族 |

> **版本核对口径**：`autoware_core` 1.10.0、`autoware_universe` 0.53.1、`autoware_launch` 0.53.0 等版本来自 **Autoware 2.0.0 发布标签下的 `repositories/autoware.repos`**，不是 `main` 分支的实时状态。本手册以 2.0.0 发布时的固定版本为学习基线。

工作空间被 `vcs import` 后，大致按下面的结构组织（仅示出与仓库模型相关的部分）：

```text
~/autoware/
├── repositories/
│   ├── autoware.repos          # 必需子仓库及固定版本
│   ├── autoware-nightly.repos  # 部分仓库切到开发分支
│   ├── tools.repos             # autoware_tools
│   ├── simulator.repos         # scenario_simulator_v2 等
│   ├── extra-packages.repos    # 可选驱动/接口仓库
│   └── autoware-index.repos    # 本地生成，不纳入 Git 跟踪
└── src/
    ├── core/                   # autoware_core、msgs、utils 等
    ├── universe/               # autoware_universe 及其外部依赖
    ├── launcher/               # autoware_launch
    └── ...                     # 其他按需引入的仓库
```

## 6. `repositories/*.repos` 文件族

Autoware 使用 **多个 Git 仓库 + 元仓库** 的方式管理源码，`vcs2l`（命令为 `vcs`）用 `.repos` 文件描述“要拉哪些仓库、拉哪个版本”。这些文件位于 `autoware` 仓库的 `repositories/` 目录。

| 文件 | 作用 | 使用要点 |
|---|---|---|
| `autoware.repos` | 引用 Autoware 必需的核心与配套仓库 | 入门先导入这个；它决定默认工作空间的组成与版本 |
| `autoware-nightly.repos` | 把 `autoware.repos` 中的部分仓库切换到开发分支（多数为 `main`） | 必须先导入 `autoware.repos`，再导入它 |
| `tools.repos` / `tools-nightly.repos` | 引用 `autoware_tools` 或将其切到开发分支 | 需要开发、调试、标定工具时按需导入 |
| `simulator.repos` / `simulator-nightly.repos` | 引用 `tier4/scenario_simulator_v2`；Autoware 2.0.0 的 `simulator-nightly.repos` 不包含任何仓库 | 需要场景仿真器时按需导入 |
| `extra-packages.repos` | 可选仓库，当前包含 `tier4/pacmod_interface` 与 `tier4/tamagawa_imu_driver` | 只在需要对应车辆接口或传感器驱动时导入 |
| `autoware-index.repos` | 从 Autoware Index 生成的社区扩展包列表 | 用户特定、由工具生成、被 Git 忽略；**不要手改，也不要提交** |

### 基本用法

在 Autoware 工作空间根目录（已克隆的 `autoware` 目录）执行：

```bash
# 安装 vcs2l，提供 vcs 命令
sudo apt install python3-vcs2l

# 先导入必需仓库
vcs import src < repositories/autoware.repos

# 需要 nightly 版本时再导入（依赖上一步）
vcs import src < repositories/autoware-nightly.repos

# 按需追加工具与场景仿真器
vcs import src < repositories/tools.repos
vcs import src < repositories/simulator.repos
```

日常更新与检查：

```bash
# 更新所有仓库（有未提交改动时可能需要手动处理）
vcs pull src

# 查看各仓库工作区状态
vcs status src
```

> 官方还提示：`vcs` 另有 `branch`、`diff`、`export`、`log`、`remotes`、`validate` 等子命令，必要时用 `vcs help` 查看。

## 7. 使用 Autoware Index 引入社区扩展包

[Autoware Index](https://index.autoware.org/) 是社区 ROS 2 包的注册表。**常规源码安装不需要它**；只有当你想使用默认工作空间之外的社区包或扩展包时，才从注册表挑选包并生成 `.repos` 文件。

### 两种生成方式

- **命令行 `aw-index-cli`**：适合终端工作流与 CI 检查。
- **网页 Repos builder**：在 <https://index.autoware.org/> 勾选包，下载 `autoware-index.repos`，放入 `repositories/` 后导入。

### 命令行流程

```bash
# 安装或升级 CLI
pipx install aw-index-cli
pipx upgrade aw-index-cli

# 在 autoware 工作空间根目录：按包名组合
cd ~/autoware
aw-index-cli compose --rosdistro jazzy --packages <package_name>

# 也可以按仓库注册键、标签或 Reference Design 过滤
aw-index-cli compose --rosdistro jazzy --repository <repository_name>
aw-index-cli compose --rosdistro jazzy --tags sensing perception
aw-index-cli compose --rosdistro jazzy --reference-design

# 导入并照常构建
vcs import src < repositories/autoware-index.repos
rosdep install -y --from-paths src --ignore-src --rosdistro $ROS_DISTRO
colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release
```

需要知道的细节：

- `compose` 默认写入 `repositories/autoware-index.repos`；多个过滤条件之间是 **AND** 关系，并且会自动包含所选包依赖的已登记仓库（`index_dependencies`）。
- `--rosdistro` 要填当前使用的 ROS 2 发行版；在 Autoware 2.0.0 发布时，注册表只有 `jazzy` 一种发行版。
- `--reference-design` 需要 `aw-index-cli` 0.5.0 或更新版本；Reference Design 是完整、可复现的系统，例如 Vision Pilot。
- 导入的仓库可能包含未在 Index 登记的额外包；只想构建所选内容时，用 `colcon build --packages-up-to <package_name>` 限定范围。
- `aw-index-cli check` 可检查 `.repos` 是否与注册表及最新验证结果一致：退出码 `0` 表示全部通过，`1` 表示有包验证失败、偏离注册表或被移除，`2` 表示工具无法运行（例如文件缺失或注册表无法加载）。

## 8. 版本号与发布流程

Autoware 使用语义化版本（SemVer），近期大约每 2–3 个月发布一次：`1.8.0`（2026-05）、`1.9.0`（2026-07）、`2.0.0`（2026-10）。每个子仓库各自维护版本号，**Autoware 版本不跟随 `autoware_core` 版本**：

- Autoware 2.0.0 使用 `autoware_core` **1.10.0**。
- Autoware 1.5.0 到 1.9.0 期间，Autoware 版本曾与 `autoware_core` 一致；补丁 `1.7.1` 是例外，它使用 `autoware_core` 1.7.0。
- 每个 Autoware 发布标签下的 `repositories/autoware.repos` 记录了全部子仓库当时的版本；在 1.5.0 及更早版本中，该文件位于仓库根目录的 `autoware.repos`。

### 发布流程四步

| 步骤 | 做什么 | 学习要点 |
|---:|---|---|
| 1 | **发布子仓库**：发布 `autoware_core`、`autoware_universe` 等必需子仓库；未变化的仓库保留原版本 | 子仓库先独立打标签 |
| 2 | **更新引用**：把子仓库版本写入 `repositories/autoware.repos` | Autoware 版本通过 `.repos` 把一组版本“锁”在一起 |
| 3 | **测试系统**：在仿真中人工测试，并确保构建 CI 通过 | 多个独立仓库需要作为一个整体验证 |
| 4 | **发布 Autoware**：发布元仓库的新版本标签 | 用户用该标签下的 `.repos` 可复现同一版本组合 |

如果出现必须修复的关键缺陷，则先给受影响的子仓库打补丁版本，再发布 Autoware 补丁版本。

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 把 Core 当成“完整 Autoware” | Core 是质量基线，只提供基础能力且默认无 GPU 依赖；完整栈、神经网络感知与前沿特性通常在 Universe |
| 把 Index 当成第三个大代码仓库 | Index 是社区包注册表；包位于各自仓库，通过 `aw-index-cli` 或网页生成 `.repos` 后引入 |
| 以为 Universe 可以反向被 Core 依赖 | 依赖只能向内：Universe 依赖 Core，Core 永不依赖 Universe；这是 Core 入选的硬性要求 |
| 把 Autoware 版本等同于 `autoware_core` 版本 | Autoware 有自己的发布版本；2.0.0 对应 `autoware_core` 1.10.0，具体以发布标签下的 `autoware.repos` 为准 |
| 先导入 `autoware-nightly.repos` 再导入 `autoware.repos` | 必须先把 `autoware.repos` 导入，再导入 `autoware-nightly.repos` 覆盖部分仓库到开发分支 |
| 手动编辑或提交 `autoware-index.repos` | 它是本地生成、用户特定且被 Git 忽略的文件；重新运行 `aw-index-cli compose` 更新 |
| 把 AD API 与组件接口混为一谈 | AD API 面向外部应用；组件接口面向 Autoware 内部组件；AD API 实现本身也是一个组件 |
| 把局部接口当公共接口 | 局部接口是组件内部实现细节，不构成跨组件或对外承诺 |
| 以为 2.0.0 已经启用独立 CUDA 层 | 官方明确说明 2.0.0 尚无该层，共享 GPU 基础包仍随 Universe 构建；Core 默认包保持 CPU-only |
| 以为 `autoware_tools` 在 `autoware.repos` 中默认拉取 | 它由 `tools.repos` 单独引入，且工具不预期在自动驾驶运行时执行 |
| 直接源码构建整个导入仓库 | Index 仓库可能包含未登记包；使用 `--packages-up-to <package_name>` 限定构建范围 |

## 相关页面

- [首页总览](/)
- [架构总览](/architecture/)
- 本页：核心概念与仓库模型
- [架构 2.0：生成器—选择器](/architecture/architecture-v2)
- [组件栈（上）：传感、地图、定位、感知](/architecture/components-environment)
- [组件栈（下）：规划、控制、车辆接口](/architecture/components-planning)
- 延伸阅读（整理中）：接口设计、启动与运行架构、安装总览、源码安装、Docker 安装

## 原始文档引用

- <https://docs.autoware.org/main/design/autoware-concepts/>
- <https://docs.autoware.org/main/design/autoware-concepts/core-package-inclusion-criteria/>
- <https://docs.autoware.org/main/design/autoware-concepts/difference-from-ai-and-auto/>
- <https://docs.autoware.org/main/design/repository-structure/>
- <https://docs.autoware.org/main/design/repos-files/>
- <https://docs.autoware.org/main/design/versioning-and-release/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/>
- <https://docs.autoware.org/main/installation/autoware/autoware-index/>
- <https://github.com/autowarefoundation/autoware/blob/2.0.0/repositories/autoware.repos>

> 以上链接指向官方文档或官方仓库原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
