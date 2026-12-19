---
title: 安装总览与路线选择
description: Autoware 2.0.0 支持平台与硬件要求、Universe/Core/Index 版本选择、Docker/源码/Debian 安装路线决策与 ~/autoware_data 数据目录概览。
---

# 安装总览与路线选择

> **一句话定位**：先确认 Ubuntu + ROS 2 平台与硬件，再在 **Autoware Universe / Core / Index** 和 **Docker / 源码 / Debian** 之间做选择，最后准备地图与模型所在的 `~/autoware_data`。

<div class="page-meta">
  <span>安装 · 6 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 说出 Autoware 2.0.0 官方支持的 Ubuntu / ROS 2 组合与推荐硬件。
- 解释 Autoware Universe、Autoware Core 与 Autoware Index 的定位差异。
- 根据目标在 Docker、源码与 Debian 三种安装方式之间做出选择。
- 区分 Docker 的 runtime / devel / CUDA 镜像与 Core 专属镜像的用途。
- 画出 `~/autoware_data` 的 `maps/` 与 `ml_models/` 结构，并解释 `data_path` 与 `map_path` 的分工。
- 避开安装选型中的常见误区，例如“Core 是精简版完整栈”“Debian 一定能装到 2.0.0 对应 Core”等。

## 本节精要

- 官方支持 **Ubuntu 22.04 + ROS 2 Humble** 与 **Ubuntu 24.04 + ROS 2 Jazzy**，架构 **amd64 / arm64**；推荐最低 **8 核 CPU、16 GB RAM**，GPU 可选（推荐 4 GB 显存）但部分神经网络功能必须使用 NVIDIA GPU。
- **Universe** 是完整 Autoware 栈 + 第三方包，包含基于机器学习的感知/规划能力；**Core** 只包含基础包（车道行驶与障碍物检测），**不依赖 NVIDIA、暂时没有神经网络目标检测**；**Index** 是社区包注册表，不是第三个大版本。
- 三条安装路线：**Docker**（GHCR 预构建多架构镜像，上手与统一环境最快）、**源码**（需要细粒度控制或定制，适合有经验的用户）、**Debian**（仅 Core，从 ROS build farm 安装，版本可能滞后于发布标签固定的版本）。
- 地图与模型默认放在 **`~/autoware_data`**：`maps/` 放地图，`ml_models/` 放模型；启动参数 `data_path` 默认指向 `$(env HOME)/autoware_data/ml_models`，`map_path` 单独指向地图目录，两者不要混淆。
- 典型决策：**先跑丰富功能 → Docker Universe**；**改代码/深调环境 → 源码 Universe**；**只要 Core 或无 GPU → Core 的 Docker/源码/Debian**；**需要社区包 → 源码工作空间 + Autoware Index**。

## 1. 平台与硬件要求

Autoware 2.0.0 官方支持以下组合：

| 项目 | 要求 |
|---|---|
| 操作系统 | Ubuntu 22.04 或 Ubuntu 24.04 |
| ROS 2 | Ubuntu 22.04 对应 **Humble**；Ubuntu 24.04 对应 **Jazzy** |
| CPU 架构 | **amd64**、**arm64** |
| CPU | 推荐 **8 核** |
| 内存 | 推荐 **16 GB RAM** |
| GPU | 可选，推荐约 **4 GB 显存** 的 NVIDIA GPU（CUDA + TensorRT 场景） |

说明：

- 上述是**一般性推荐**而非硬性下限；Autoware 可扩展并可使用分布式或性能较低的硬件，更多核数、内存与更高规格 GPU 会改善性能。
- 基本功能不强制 GPU，但以下神经网络相关功能**必须使用 GPU**：
  - 基于 LiDAR 的目标检测
  - 基于相机的目标检测
  - 红绿灯检测与分类
- 如果要无 GPU 启用这些功能，需要采用专门方案（参见官方文档 *Running Autoware without CUDA*，本站教程整理中）。

## 2. 版本选择：Universe、Core 与 Index

| 版本 / 层 | 包含什么 | 能力与限制 | 适合谁 |
|---|---|---|---|
| **Autoware Universe** | 完整 Autoware 栈 + 第三方包 | 包含完整栈与基于机器学习的感知/规划能力；可配合 NVIDIA GPU | 大多数学习者、需要完整栈或 ML 功能的人 |
| **Autoware Core** | 仅必要的 Autoware 基础包 | 车道行驶与障碍物检测等基础功能；**无 NVIDIA 依赖**；目前没有神经网络目标检测 | 只需要稳定基础能力、ROS 集成或无 GPU 场景 |
| **Autoware Index** | 社区 ROS 2 包注册表 | 不替代 Universe/Core；配合源码工作空间，用生成的 `.repos` 引入额外包 | 需要社区或额外扩展包的源码用户 |

> 版本锚点：Autoware 2.0.0 对应 `autoware_core` 1.10.0、`autoware_universe` 0.53.1；具体见 [核心概念与仓库模型](/architecture/concepts-repos)。

## 3. 三种安装方式如何选

| 安装方式 | 支持范围 | 适合场景 | 关键特点 |
|---|---|---|---|
| **Docker** | Universe 与 Core 都有镜像 | 想快速跑通、需要开发/部署环境一致、想避免手工解决依赖 | GHCR 预构建多架构镜像（runtime / devel / CUDA 变体）；依赖和网络/图形配置主要在容器内解决；Open AD Kit 提供进一步部署方案 |
| **源码** | Universe 与 Core 都可源码构建 | 需要细粒度控制安装环境、修改源码、自定义编译选项、调试 | 官方明确推荐给有经验的用户；依赖本机环境，可能出现环境相关问题；使用 Ansible `install_dev_env` + `vcs` + `rosdep` + `colcon` |
| **Debian 包** | **仅 Core** | 已在 ROS 2 环境里，想用 apt 简单安装 Core 并与 ROS 生态其他包配合 | 从 ROS build farm 安装 `ros-<distro>-autoware-core`；版本**可能比当前发布标签固定的版本旧** |

### 按目标做决策

| 你的目标 | 建议路线 | 理由 |
|---|---|---|
| 第一次体验完整 Autoware / 需要 ML 感知规划 | **Docker · Universe** | 预构建镜像包含完整栈，可避免手工配依赖；CUDA 变体支持 NVIDIA GPU |
| 要修改源码、调试节点或定制传感器/车辆 | **源码 · Universe**（或 Docker devel / devcontainer） | 需要细粒度控制与可重复构建；可配合容器开发环境降低本机依赖污染 |
| 只使用基础能力、不需要 NVIDIA | **Core**（Docker / 源码 / Debian 均可） | Core 无 NVIDIA 依赖，但也没有完整 ML 栈与神经网络目标检测 |
| 已搭好 ROS 2 环境，希望在 ROS 生态内快速使用 Core | **Debian · Core** | `apt install ros-<distro>-autoware-core` 最直接；但需接受版本可能滞后 |
| 源码工作空间需要社区扩展包（如 Reference Design） | **源码 + Autoware Index** | Index 提供包注册表，用 `aw-index-cli` 或网页 Repos builder 生成 `.repos` 后导入 |
| 需要跨平台部署与集成模式 | **Open AD Kit**（官方部署资料） | 官方将 Open AD Kit 作为容器化部署与平台集成的扩展方向 |

### Docker 镜像命名怎么理解

GHCR 上的标签模式为 `<stage>-<ros_distro>[-<date>|-<version>]`，并使用多架构（amd64、arm64）镜像：

| 镜像示例 | 用途 |
|---|---|
| `ghcr.io/autowarefoundation/autoware:universe-jazzy` | 完整 Universe 运行时（最新构建，不带 GPU/CUDA 支持） |
| `ghcr.io/autowarefoundation/autoware:universe-cuda-jazzy` | 完整 Universe 运行时 + CUDA / cuDNN / TensorRT |
| `ghcr.io/autowarefoundation/autoware:universe-jazzy-2.0.0` | 固定到 Autoware 2.0.0 发布版本的 Universe 镜像 |
| `ghcr.io/autowarefoundation/autoware:universe-devel-jazzy` | Universe 开发镜像，包含构建依赖，适合本地构建/开发 |
| `ghcr.io/autowarefoundation/autoware:core-jazzy` | Core 运行时镜像（仅编译好的 Core 包） |
| `ghcr.io/autowarefoundation/autoware:core-devel-jazzy` | Core 开发镜像（包含构建依赖） |

- Ubuntu 22.04 把 `jazzy` 换成 `humble`。
- 拉取 CUDA 镜像前需确认并接受 NVIDIA Deep Learning Container License；驱动版本要求随发行版不同（Jazzy CUDA 13.0 需要 580+ 驱动，Humble CUDA 12.8 需要 570+ 驱动）。
- 不带版本后缀的标签跟踪最新构建；要稳定复现请使用带版本后缀的标签（如 `...-2.0.0`）。

### 源码与 Debian 的关键提醒

- **源码**：官方推荐有经验的用户或需要定制环境的人；本机环境差异可能导致构建问题。Core 与 Universe 各有源码安装流程（后续 I2/I3/I4 详述）。
- **Debian**：ROS build farm 上的 `autoware_core` 版本可能早于 Autoware 发布标签所固定的版本。例如 Autoware 2.0.0 固定 `autoware_core` 1.10.0；可用 `apt policy ros-jazzy-autoware-core` 查看实际可装版本。若需要与发布标签完全一致的 Core 版本，应使用源码或 Core Docker。

## 4. 数据与模型目录：`~/autoware_data` 概览

Autoware 的地图与 AI 模型默认放在用户主目录下的 `autoware_data`：

```text
~/autoware_data/
├── maps/                    # 地图目录；具体页面/启动由 map_path 指定
│   ├── sample-map-planning/ # 规划仿真样例地图
│   └── sample-map-rosbag/   # Rosbag 回放样例地图
└── ml_models/               # AI 模型（模型 artifacts）目录
    ├── diffusion_planner/
    │   └── v5.0/            # Autoware 2.0.0 使用的 Diffusion Planner 模型
    ├── vad/
    │   └── v0.1/            # tensorrt_vad 模型
    └── ...                  # 感知模型等
```

容易混淆的两个参数：

- **`map_path`** 指向地图目录（例如 `$HOME/autoware_data/maps/sample-map-planning`），由 Map 组件及启动文件读取。
- **`data_path`** 默认是 **`$(env HOME)/autoware_data/ml_models`**，不是整个 `~/autoware_data`；它是感知、红绿灯与规划读取模型文件的目录。

准备方式概览（详细步骤见后续 I5）：

- `artifacts` Ansible 角色下载模型文件到 `$HOME/autoware_data/ml_models`（由 `install_dev_env` 或 Docker 安装流程调用）。
- `demo_artifacts` 可下载样例地图与样例 rosbag，用于规划仿真/回放验证。
- Docker 开发示例（`docker/examples/basic`）会把宿主机 `~/autoware_data` 挂载到容器的 `/home/aw/autoware_data`；devcontainer 也会在宿主机目录不存在时创建它。

## 5. 相关工具与开发者设置

安装完基础环境后，还可能按需配置：

- **相关工具**：取决于要做的评估，例如运行端到端仿真需要安装对应仿真器。
- **开发者附加设置**：ROS 2 控制台输出、网络配置（DDS / CycloneDDS、Zenoh、`lo` 组播、多机通信）等。
- 这些内容将在后续 I6 页面展开，本页只建立选型与整体坐标。

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 以为 2.0.0 支持任意 Ubuntu + ROS 2 组合 | 官方支持 Ubuntu 22.04 + Humble 与 Ubuntu 24.04 + Jazzy 两种组合 |
| 以为 8 核 / 16 GB 是硬性门槛 | 官方给出的是推荐配置，Autoware 可扩展并可使用更弱或分布式硬件，但性能会受影响 |
| 以为 GPU 对任何功能都可有可无 | 基本功能可不用 GPU，但 LiDAR/相机目标检测与红绿灯检测分类必须使用 GPU；无 GPU 需要专门方案 |
| 把 Core 当成完整 Universe 的精简版 | Core 只有基础包，且目前没有神经网络目标检测；完整栈与 ML 感知/规划在 Universe |
| 以为 Debian 装到的就是发布标签固定的 Core | ROS build farm 上的 `autoware_core` 可能比 2.0.0 固定的 1.10.0 旧；需要精确版本请用源码或 Core Docker |
| 以为 Docker 只能运行不能开发 | Docker 同时提供 runtime、devel、CUDA 与 Core 变体，还有 devcontainer 与开发用 Compose 示例 |
| 推荐所有人都从源码安装 | 官方把源码安装定位为需要细粒度控制或定制环境的方案，推荐有经验的用户；普通使用可先用 Docker |
| 以为 Autoware Index 是安装必备组件 | Index 是源码工作空间的可选扩展注册表，常规源码安装不需要它 |
| 把整个 `~/autoware_data` 当作 `data_path` | `data_path` 默认指向 `~/autoware_data/ml_models`；地图目录由 `map_path` 单独指定 |
| 安装完就以为模型自动齐全 | 需要 `artifacts` 角色下载模型（或使用带模型的挂载/拷贝）；缺失会导致感知与规划失败 |
| 在无 GPU 机器上直接启用默认神经网络功能 | 需关闭相关模型或采用无 CUDA 方案（如 CPU 替代），否则启动/运行会失败 |

## 相关页面

- [首页总览](/)
- [架构总览](/architecture/)
- [核心概念与仓库模型](/architecture/concepts-repos)
- [接口设计](/architecture/interfaces)
- [启动与运行架构](/architecture/launch-runtime)
- 本页：安装总览与路线选择
- [Docker 安装（Universe）](/installation/docker)
- 延伸阅读（整理中）：源码安装、Autoware Core 安装、地图模型与数据准备、开发者附加设置与工具

## 原始文档引用

- <https://docs.autoware.org/main/installation/>
- <https://docs.autoware.org/main/installation/autoware/docker-installation/>
- <https://docs.autoware.org/main/installation/autoware/source-installation/>
- <https://docs.autoware.org/main/installation/autoware/core-docker-installation/>
- <https://docs.autoware.org/main/installation/autoware/core-source-installation/>
- <https://docs.autoware.org/main/installation/autoware/core-debian-installation/>
- <https://docs.autoware.org/main/installation/autoware/autoware-index/>
- <https://docs.autoware.org/main/installation/related-tools/>
- <https://docs.autoware.org/main/installation/additional-settings-for-developers/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
