---
title: Autoware Core 安装
description: Autoware Core 的定位与三种安装方式：Core Docker 镜像、Core 源码（--base-paths src/core）与 Debian 包，以及与 Universe 的范围、GPU 与版本差异。
---

# Autoware Core 安装

> **一句话定位**：只获取 Autoware Foundation 维护的质量基线包集合——用 **Core Docker**、**Core 源码** 或 **Core Debian 包** 三种方式之一安装，适合不需要完整 ML 栈的部署与 ROS 2 集成。

<div class="page-meta">
  <span>安装 · 6 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 解释 Autoware Core 的范围、质量定位，以及它和 Universe 的依赖关系。
- 判断自己应该选 Core 还是 Universe，以及何时选 Core 的 Docker / 源码 / Debian 路线。
- 拉取并启动 4 种 Core Docker 镜像（runtime / devel / CUDA），理解 entrypoint 的网络行为。
- 只导入并构建 `src/core`，不构建完整 Universe 工作空间。
- 用 `apt` 安装 `ros-jazzy-autoware-core` / `ros-humble-autoware-core`，并核对版本是否与发布标签一致。
- 避开 Core CUDA 镜像版本、Debian 版本滞后、运行镜像与开发镜像 source 差异等坑。

## 本节精要

- **Autoware Core** 是 AWF 维护的**质量基线**包集合，提供基础自动驾驶能力；**不依赖 NVIDIA**，目前**没有神经网络目标检测**。依赖方向始终是 **Universe → Core**，Core 不依赖 Universe。
- 三种获取方式：**Core Docker**（`core-*` 镜像）、**Core 源码**（`--base-paths src/core`）、**Core Debian**（`ros-jazzy-autoware-core` / `ros-humble-autoware-core`）。
- Core Docker 有四个基础变体：`core-jazzy`、`core-devel-jazzy`、`core-cuda-jazzy`、`core-devel-cuda-jazzy`；Ubuntu 22.04 把 `jazzy` 换成 `humble`。**Core CUDA 镜像在 2.0.0 发布之后才出现，因此没有 2.0.0 或更早的版本标签**。
- Core 源码只需用 `vcs import` 导入 `autoware.repos`，然后构建 `src/core`：`colcon build --symlink-install --base-paths src/core --cmake-args -DCMAKE_BUILD_TYPE=Release`。
- Debian 包最简单，但 ROS build farm 上的 `autoware_core` 版本**可能比发布标签固定的版本旧**（2.0.0 固定 `autoware_core` 1.10.0）；需要精确版本时用 Core 源码或 Core Docker。

## 1. Core 是什么、何时选 Core

| 维度 | Autoware Core | Autoware Universe |
|---|---|---|
| 定位 | AWF 维护的**质量基线**包集合，测试/覆盖率/静态分析要求更严格 | 更广泛的社区包集合，包含完整栈与前沿算法 |
| 包含能力 | 基础自动驾驶能力（车道行驶、障碍物检测等）；`autoware_core`、消息/工具仓库、`autoware_lanelet2_extension`、`autoware_rviz_plugins`、`autoware_simple_planning_simulator`、`autoware_system_designer`、`agnocast` 等 `core/` 下仓库 | Core 的全部依赖 + 完整感知/定位/规划/控制包与 ML 模型 |
| 依赖 NVIDIA | **不依赖**（CPU 镜像不需要 NVIDIA Container Toolkit） | 可选；神经网络检测、红绿灯等功能需要 GPU |
| 神经网络目标检测 | **目前没有** | 有（CenterPoint、YOLOX、Traffic Light 等） |
| 与对方关系 | **不依赖 Universe** | **依赖 Core**，不能脱离 Core 单独存在 |
| 适合 | 只需要基础能力、无 GPU、在 ROS 2 生态里集成 Core、做质量基线验证 | 需要完整 Autoware 栈、ML 感知/规划、仿真与最新功能 |

> Core 不是“功能被删减的完整体验版”，而是不同质量与范围定位的包集合。如果你的目标是跑通完整规划仿真、使用感知模型或红绿灯识别，应选 Universe；如果只需基础能力、无 NVIDIA 或想从 ROS 2 原生环境使用 Core，则选 Core。

## 2. 路线选择与命令流

先按目标确认路线（组件同样用于 [安装总览](/installation/)），再切换到 Core 查看三种方式的分步命令。

<InstallDecision initial-goal="core-no-gpu" />

<InstallFlow initial-mode="core" />

## 3. Core Docker 安装

### 3.1 四个镜像变体

| 镜像 | 类型 | 内容 |
|---|---|---|
| `ghcr.io/autowarefoundation/autoware:core-jazzy` | runtime | 仅编译好的 Autoware Core 包及其运行时依赖 |
| `ghcr.io/autowarefoundation/autoware:core-devel-jazzy` | develop | 构建依赖 + 编译好的 Core 包，位于 `/opt/autoware` |
| `ghcr.io/autowarefoundation/autoware:core-cuda-jazzy` | runtime + CUDA | 编译好的 Core 包 + Core 的 CUDA 层（`autoware_cuda`、`cuda_blackboard`、`negotiated`），带 CUDA 与 TensorRT |
| `ghcr.io/autowarefoundation/autoware:core-devel-cuda-jazzy` | develop + CUDA | 构建依赖 + 编译好的 Core 包 + Core CUDA 层，位于 `/opt/autoware` |

- Ubuntu 22.04 把标签中的 `jazzy` 换成 `humble`。
- 标签模式为 `<stage>-<ros_distro>[-<date>|-<version>]`，例如 `core-jazzy-2.0.0` 是 2.0.0 发布镜像。
- **Core CUDA 镜像在 2.0.0 之后才发布**，所以 `core-cuda-*` / `core-devel-cuda-*` **没有 2.0.0 或更早的 release 标签**；需要固定 release 的 Core CUDA 时要特别注意，必要时从源码构建。
- 完整镜像与标签清单见 `autoware/docker/README.md`。

### 3.2 前置与许可

- CPU-only 镜像（`core-*`、`core-devel-*`）不需要 GPU，也**不需要 NVIDIA Container Toolkit**。
- 若通过 `autoware` 仓库的 Ansible 安装 Docker Engine，参考 Docker 安装第 2 步并加 `--skip-tags nvidia`。
- 拉取 `core-cuda-*` / `core-devel-cuda-*` 前，需要 NVIDIA Container Toolkit、NVIDIA GPU 驱动，并阅读接受 [NVIDIA Deep Learning Container License](https://developer.nvidia.com/ngc/nvidia-deep-learning-container-license)；此时不要加 `--skip-tags nvidia`。

### 3.3 拉取并启动

```bash
docker pull ghcr.io/autowarefoundation/autoware:core-jazzy
docker run --rm -it --net host ghcr.io/autowarefoundation/autoware:core-jazzy
```

Core CUDA 镜像额外加 `--gpus all`：

```bash
docker run --rm -it --net host --gpus all ghcr.io/autowarefoundation/autoware:core-cuda-jazzy
```

容器启动后会打开 Bash shell。关于网络与 source：

- entrypoint 会尝试在 `lo` 上启用多播并应用 DDS 内核设置；**没有 `--privileged` 时这些步骤会失败并打印 `[entrypoint] WARN`**。
- 使用 `--net host` 时容器共享宿主机网络。此时可以在**宿主机**上应用 [DDS 设置](/installation/settings#dds-settings) 与 [开启 lo 多播](/installation/settings#enable-multicast-for-lo)，或给容器加 `--privileged`（会扩大权限，按需使用）。
- **runtime 镜像**的 entrypoint 会自动 source `/opt/ros/<distro>/setup.bash` 与 `/opt/autoware/setup.bash`。
- **develop 镜像**不会自动 source `/opt/autoware/setup.bash`，使用 Core 包前需要自己执行：

```bash
source /opt/autoware/setup.bash
```

- 想用 VS Code 开发 Core，可使用 devcontainer 的 **`core-devel`** 配置，见 [Docker 安装：Devcontainer](/installation/docker#_7-devcontainer-在-vs-code-中开发)。
- 卷、显示与网络选项的完整 `docker run` 用法，见 `docker/README.md` 的 Usage 一节。

## 4. Core 源码安装

### 4.1 前置与可选的 Ansible

| 项目 | 要求 |
|---|---|
| 操作系统 | Ubuntu 22.04 或 Ubuntu 24.04 |
| ROS 2 | Ubuntu 22.04 → Humble；Ubuntu 24.04 → Jazzy |
| Git | 需要；建议注册 SSH key |
| 依赖工具 | `git`、`python3-colcon-common-extensions`、`python3-rosdep`、`python3-vcs2l` |

如果 ROS 2 还没装，可以让源码安装的 Ansible playbook 只安装 Core 所需部分。先只做下面的 `git clone` 和 `cd`，然后在仓库根目录执行：

```bash
git clone https://github.com/autowarefoundation/autoware.git $HOME/autoware_core_workspace
cd $HOME/autoware_core_workspace

bash ansible/scripts/install-ansible.sh
source ~/.bashrc
ansible-galaxy collection install -f -r ansible-galaxy-requirements.yaml
ansible-playbook autoware.dev_env.install_dev_env --tags core --ask-become-pass
```

`--tags core` 只安装 Core 需要的部分：ROS 2、ROS 2 开发工具、构建工具、RMW 实现、Agnocast、推荐开发工具与 RViz 主题；它也会安装第 4.2 步的工具并执行 `sudo rosdep init`，之后可以跳过第 4.2 步，直接继续第 4.3 步。

### 4.2 手动安装依赖工具（未用 Ansible 时）

Ubuntu 22.04 请将 `jazzy` 换成 `humble`。

```bash
sudo apt -y update
sudo apt -y install git python3-colcon-common-extensions python3-rosdep python3-vcs2l
sudo rosdep init
```

如果 `rosdep` 已初始化，`sudo rosdep init` 会报错，可以忽略。

### 4.3 建立工作空间并只导入 Core

```bash
git clone https://github.com/autowarefoundation/autoware.git $HOME/autoware_core_workspace
cd $HOME/autoware_core_workspace
git checkout 2.0.0  # 可选：使用发布标签代替 main 分支
mkdir -p src
vcs import src < repositories/autoware.repos
```

可选：切换到最新开发分支（nightly，不稳定）：

```bash
cd $HOME/autoware_core_workspace
vcs import src < repositories/autoware-nightly.repos
```

`src/core` 包含 `autoware.repos` 中 `core/` 下的仓库：`autoware_core`、消息与工具仓库、`autoware_lanelet2_extension`、`autoware_rviz_plugins`、`autoware_simple_planning_simulator`、`autoware_system_designer`、`agnocast` 等。

### 4.4 安装依赖并构建 Core

Ubuntu 22.04 把 `/opt/ros/jazzy/setup.bash` 换成 `humble`：

```bash
cd $HOME/autoware_core_workspace
source /opt/ros/jazzy/setup.bash
sudo apt update && sudo apt -y upgrade
rosdep update
rosdep install -y --from-paths src/core --ignore-src --rosdistro $ROS_DISTRO
```

```bash
cd $HOME/autoware_core_workspace
source /opt/ros/jazzy/setup.bash
colcon build --symlink-install --base-paths src/core --cmake-args -DCMAKE_BUILD_TYPE=Release
```

关键点是 `--from-paths src/core` 与 `--base-paths src/core`：只安装/构建 Core 仓库，避免构建整个 Universe。构建后运行前同样需要完成 [网络配置](/installation/settings#network-configuration)。

## 5. Core Debian 包安装

### 5.1 前置

- Ubuntu 22.04 或 Ubuntu 24.04，对应 ROS 2 Humble / Jazzy。
- 已配置 ROS 2 apt 仓库；如果还没装 ROS 2，按官方 [Humble](https://docs.ros.org/en/humble/Installation/Ubuntu-Install-Debs.html) 或 [Jazzy](https://docs.ros.org/en/jazzy/Installation/Ubuntu-Install-Debs.html) 指南安装。

### 5.2 安装与 source

```bash
sudo apt update

# Ubuntu 24.04（ROS 2 Jazzy）
sudo apt install ros-jazzy-autoware-core

# Ubuntu 22.04（ROS 2 Humble）
sudo apt install ros-humble-autoware-core

# source ROS 2 环境（Ubuntu 22.04 换成 humble）
source /opt/ros/jazzy/setup.bash
```

### 5.3 版本核对

ROS build farm 上的 `autoware_core` 版本可能旧于某个 Autoware release 在 `repositories/autoware.repos` 中固定的版本——例如 **Autoware 2.0.0 固定 `autoware_core` 1.10.0**。用下面的命令查看 apt 实际会安装的版本：

```bash
apt policy ros-jazzy-autoware-core
# Ubuntu 22.04：apt policy ros-humble-autoware-core
```

如果你需要与某个 release 标签完全一致的 Core 版本，请改用 **Core 源码**或 **Core Docker**。

## 6. 三种方式对比与选择

| 方式 | 适合场景 | 优点 | 限制 / 注意 |
|---|---|---|---|
| **Core Docker** | 想快速运行 Core、需要环境一致、开发 Core 包 | 预构建镜像、多架构、四种变体；Core CUDA 也可用 | Core CUDA 无 2.0.0 及更早 release tag；容器网络 entrypoint 在非 privileged 时只告警 |
| **Core 源码** | 需要精确 2.0.0 Core 版本、修改源码、定制编译 | 版本与 `.repos` 固定一致；可用 Ansible `--tags core` 装依赖 | 需要自己处理本机依赖与构建环境；构建命令需加 `--base-paths src/core` |
| **Core Debian** | 已有 ROS 2 环境，想用 apt 快速集成 Core | 安装最直接，与 ROS 生态包配合方便 | 版本可能落后于 release 固定版本；无法直接选 2.0.0 的精确 Core 1.10.0 |

**快速决策**：

- 只想无 GPU 跑 Core / 要可复现容器 → **Core Docker `core-jazzy`**。
- 要改 Core 代码或需要 2.0.0 精确版本 → **Core 源码**（`--tags core` 装依赖）。
- 已有 ROS 2、只做集成、能接受 build farm 版本 → **Core Debian**。
- 需要 ML 感知、红绿灯或完整规划仿真 → 不是 Core 的适用范围，改用 [Docker Universe](/installation/docker) 或 [源码 Universe](/installation/source)。

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 把 Core 当成精简版 Universe | Core 是 AWF 质量基线，范围与质量定位不同；没有神经网络目标检测，也不依赖 NVIDIA |
| 以为 Core 依赖 Universe | 依赖方向是 Universe → Core；Core 不依赖 Universe |
| 拉取 `core-cuda-jazzy-2.0.0` 这类标签 | Core CUDA 镜像在 2.0.0 之后才出现，没有 2.0.0 或更早的 release 标签 |
| 无 GPU 却给 Core CPU 镜像装 NVIDIA Container Toolkit | `core-*` 与 `core-devel-*` 是 CPU-only，不需要 NVIDIA Container Toolkit |
| 进入 `core-devel-*` 后直接使用 Core 包却找不到 | devel 镜像需手动 `source /opt/autoware/setup.bash`；runtime 镜像才由 entrypoint 自动 source |
| 看到容器打印 `[entrypoint] WARN` 以为镜像坏了 | 非 privileged 时 entrypoint 无法改 `lo` 多播/内核设置，会告警；可在宿主机配置 DDS 与多播，或按需 `--privileged` |
| 用 `--net host` 但宿主机没做 DDS/多播配置 | 容器共享宿主机网络后，需要应用宿主机的 DDS 设置与 `lo` 多播，或加 `--privileged` |
| Core 源码构建时没加 `--base-paths src/core` | 会尝试构建整个 `src/`；Core 应同时用 `--from-paths src/core` 与 `--base-paths src/core` |
| 以为 `apt install` 的 Core 就是 2.0.0 固定的 1.10.0 | build farm 版本可能更旧；用 `apt policy ros-jazzy-autoware-core` 核对，精确版本选源码或 Docker |
| 在 Core 工作空间里找 ML 模型 `~/autoware_data/ml_models` | Core 没有神经网络目标检测；需要 ML 能力应安装 Universe 并准备模型 |

## 相关页面

- [首页总览](/)
- [安装总览与路线选择](/installation/)
- [Docker 安装（Universe）](/installation/docker)
- [源码安装（Universe）](/installation/source)
- [地图、模型与数据准备](/installation/artifacts)
- [开发者附加设置、工具与部署](/installation/settings)
- [核心概念与仓库模型](/architecture/concepts-repos)
- 本页：Autoware Core 安装

## 原始文档引用

- <https://docs.autoware.org/main/installation/autoware/core-docker-installation/>
- <https://docs.autoware.org/main/installation/autoware/core-source-installation/>
- <https://docs.autoware.org/main/installation/autoware/core-debian-installation/>
- <https://docs.autoware.org/main/installation/autoware/source-installation/>
- <https://docs.autoware.org/main/installation/autoware/docker-installation/>
- <https://docs.autoware.org/main/installation/additional-settings-for-developers/network-configuration/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
