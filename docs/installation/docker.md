---
title: Docker 安装（Universe）
description: 用 GHCR 预构建多架构镜像快速运行 Autoware Universe：镜像与 tag、前置与 Ansible install_docker、runtime quick start、demo/devel/basic Compose、devcontainer、workspace 更新与 buildx bake。
---

# Docker 安装（Universe）

> **一句话定位**：用 GHCR 上预构建的多架构 Autoware Universe 镜像快速跑通或开发完整栈：先装 Docker（与 NVIDIA Container Toolkit），再用 runtime、demo Compose、dev Compose 或 devcontainer 进入统一环境。

<div class="page-meta">
  <span>安装 · 6 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 根据是否有 GPU、用途是运行还是开发，选择正确的 Universe Docker 镜像与 tag。
- 说出 Docker 前置条件并用 Ansible `install_docker` 完成安装（含无 NVIDIA 变体）。
- 启动 runtime 镜像运行 `autoware_launch`，知道示例 Compose 场景有哪些及适用硬件。
- 用 basic Compose 或 devcontainer 进入开发环境，完成源码导入、依赖更新与构建。
- 更新已有 Docker 工作空间，并按需用 `docker buildx bake` 从源码构建镜像。
- 避开镜像 tag、GPU 驱动、`dev-dri` 软件渲染、模型布局变更等常见坑。

## 本节精要

- Autoware 在 GHCR 发布预构建多架构（amd64、arm64）镜像，共有 15 个镜像组成构建图；常用的是 `universe-jazzy`（完整运行、不带 GPU 支持）和 `universe-cuda-jazzy`（带 CUDA/cuDNN/TensorRT）；Ubuntu 22.04 把 `jazzy` 换成 `humble`。
- 标签模式 `<stage>-<ros_distro>[-<date>|-<version>]`；无后缀标签跟踪最新构建，固定发布用版本后缀，例如 `ghcr.io/autowarefoundation/autoware:universe-jazzy-2.0.0`。
- 前置：Docker、NVIDIA Container Toolkit 与 NVIDIA GPU 驱动（Jazzy CUDA 13.0 需要 580+ 驱动，Humble CUDA 12.8 需要 570+）；GPU 加速是目标检测、红绿灯检测/分类等功能的必要条件。
- 在 `autoware` 仓库内用 Ansible `autoware.dev_env.install_docker` 安装 Docker 环境；`--skip-tags nvidia` 可安装无 NVIDIA 版本；CUDA 镜像受 NVIDIA Deep Learning Container License 约束。
- 运行时镜像启动即进入 Bash 并自动 source ROS 2 与 `/opt/autoware/setup.bash`；开发可使用 `docker/examples/basic` 的 dev Compose、VS Code devcontainer（3 种配置）或 devcontainer CLI。
- **2.0.0 模型布局变更**：模型按变体目录存储（如 `lidar_centerpoint/tiny/`），更新后需要重新执行 `artifacts` 角色下载模型；`autoware_livox_tag_filter` 已移到 Autoware Index。

## 1. 镜像与 tag：先选对镜像

### 最重要的两个镜像

| 镜像 | 说明 |
|---|---|
| `ghcr.io/autowarefoundation/autoware:universe-cuda-jazzy` | 完整 Universe 运行时，内置 NVIDIA CUDA、cuDNN 与 TensorRT |
| `ghcr.io/autowarefoundation/autoware:universe-jazzy` | 完整 Universe 运行时，**不带 GPU 支持** |

- Ubuntu 22.04 使用 ROS 2 Humble：把 `jazzy` 换成 `humble`。
- 其他变体包括 runtime / devel / CUDA 等共 15 个镜像；完整镜像图和用途表见 `autoware` 仓库的 `docker/README.md`（Image Graph、Images、Pull from GHCR）。

### Tag 规则

```text
<stage>-<ros_distro>[-<date>|-<version>]
```

- 不带日期/版本后缀的 tag 跟踪**最新构建**。
- 需要稳定复现时加版本后缀，例如：

```bash
docker pull ghcr.io/autowarefoundation/autoware:universe-jazzy-2.0.0
```

- 带日期与发布版本的镜像也会发布在 GHCR（`ghcr.io/autowarefoundation/autoware`），用于固定版本。
- 拉取 CUDA 镜像前必须确认并接受 [NVIDIA Deep Learning Container License](https://developer.nvidia.com/ngc/nvidia-deep-learning-container-license)；拉取即视为接受条款。

### GPU 驱动要求

| 发行版 | CUDA | GPU 驱动最低版本 |
|---|---|---|
| Ubuntu 24.04 + ROS 2 Jazzy | CUDA 13.0 | **580 或更新** |
| Ubuntu 22.04 + ROS 2 Humble | CUDA 12.8 | **570 或更新** |

GPU 加速是以下功能的必要条件：目标检测、红绿灯检测/分类等。无 GPU 时需要参考官方 *Running Autoware without CUDA* 方案，见 [无 CUDA 环境](/installation/artifacts#_5-无-cuda-环境)。

## 2. 前置条件与 Ansible 安装

前置：Docker、NVIDIA Container Toolkit（推荐）、NVIDIA GPU 驱动（推荐）。在宿主机的 `autoware` 仓库根目录执行：

```bash
git clone https://github.com/autowarefoundation/autoware.git
cd autoware
git checkout 2.0.0  # 可选：使用发布标签；默认 main 为开发分支

bash ansible/scripts/install-ansible.sh
source ~/.bashrc
ansible-galaxy collection install -f -r ansible-galaxy-requirements.yaml
ansible-playbook autoware.dev_env.install_docker --ask-become-pass
```

不安装 NVIDIA 支持（CPU-only 宿主或无 GPU）：

```bash
ansible-playbook autoware.dev_env.install_docker --skip-tags nvidia --ask-become-pass
```

只下载模型 artifacts：

```bash
ansible-playbook autoware.dev_env.install_dev_env --tags artifacts --ask-become-pass
```

> `install_docker` 会安装 Docker / NVIDIA 相关依赖；如果已经手工安装了不同版本的依赖，可对照 Ansible 角色手动处理，或参考官方 `docker/README.md` 的宿主配置说明。

## 3. Runtime Quick Start：直接运行 Autoware

先切换步骤查看 Docker 路线的完整命令流（组件也会在源码与 Core 页面复用）：

<InstallFlow initial-mode="docker" />

runtime 镜像启动后会打开 Bash shell；入口脚本会自动 source：

- `/opt/ros/<distro>/setup.bash`
- `/opt/autoware/setup.bash`

因此进入容器后可直接运行 `ros2 launch autoware_launch ...`。完整的规范 `docker run` 命令（挂载地图与模型卷、转发 X11、透传 GPU 等）见 `docker/README.md` 的 Usage 一节；不使用 GPU 时去掉 NVIDIA 相关参数即可。

- 地图卷与模型卷通常对应宿主机的 `~/autoware_data/maps` 与 `~/autoware_data/ml_models`（见 [安装总览](/installation/)）。
- 默认使用容器内 CycloneDDS 配置；如果 ROS 2 节点需要跨主机通信，需按多机 DDS 文档覆盖默认配置。
- 容器内可继续运行 [规划仿真](/simulation/) 或 [Rosbag 回放](/simulation/rosbag-replay)；运行前按 [地图、模型与数据准备](/installation/artifacts) 确认模型与样例地图齐全。

## 4. 预配置示例 Compose 场景

不想手写 `docker run`，可直接使用 `docker/examples/demos/` 下的 Compose 栈（每个示例都有独立 README）：

| 示例 | 做什么 | 硬件 / 网络要点 |
|---|---|---|
| **planning-simulator** | 使用样例地图、车辆与传感器套件的规划仿真 | 三种渲染路径：默认软件渲染；`docker-compose.dri.yaml` 用于 Intel/AMD/Nouveau；`docker-compose.nvidia.yaml` 用于 NVIDIA 专有驱动 |
| **awsim** | 通过 `network_mode: host` 把 Autoware 接到 AWSIM Unity 仿真器，并启动 `e2e_simulator.launch.xml` | 需要 NVIDIA GPU + NVIDIA Container Toolkit |
| **scenario-simulator** | 将 `scenario_simulator_v2` 场景发送到运行中的 Autoware 规划栈，两个服务共享生成的 CycloneDDS 配置 | 需要按示例 README 准备 |
| **carla** | 以独立服务运行 CARLA 0.9.16、`autoware_carla_interface` 与 Autoware（`e2e_simulator.launch.xml` + `simulator_type:=carla`），通过 `network_mode: host` 通信 | 需要 NVIDIA GPU + NVIDIA Container Toolkit |

> 每个示例的启动命令与前置步骤以对应示例目录的 README 为准；它们是“开箱即用”的示例，不替代自己的车辆/传感器/地图配置。

## 5. 开发：Basic Compose 与工作空间

### Basic Compose（在容器里开发）

`docker/examples/basic/` 提供三个基于 `universe-devel-*` 镜像的 Compose 文件：容器会挂载 `~/autoware_data`（包含 `maps/` 与 `ml_models/`）以及 `autoware` 源码树，进入后即可构建与运行。

| 宿主 GPU / 驱动 | Compose 文件 |
|---|---|
| NVIDIA + 专有驱动 | `dev-nvidia.compose.yaml`（推荐） |
| NVIDIA + Nouveau 开源驱动 | `dev-dri.compose.yaml` |
| Intel / AMD | `dev-dri.compose.yaml` |
| 无 GPU / 无头 | `dev-cpu.compose.yaml`（软件渲染） |

在 `autoware` 仓库根目录：

```bash
xhost +local:docker
HOST_UID=$(id -u) HOST_GID=$(id -g) \
  docker compose -f docker/examples/basic/dev-nvidia.compose.yaml run --rm autoware
```

- `xhost +local:docker` 允许容器访问 X11 显示。
- `HOST_UID`、`HOST_GID` 让容器内用户与宿主用户一致，避免生成 root 所有的构建产物。
- 更多细节见 `docker/examples/basic/README.md`：如何用 `glxinfo -B` 验证硬件加速、为何 `dev-dri` 在 NVIDIA 专有驱动上可能静默回退到软件渲染、如何再开一个终端进入已运行容器。

### 在容器内建立工作空间

以下步骤在开发容器/工作空间根目录（`autoware` 目录）执行：

```bash
mkdir -p src
vcs import src < repositories/autoware.repos

# 可选：nightly 仓库（最新开发分支，不稳定，谨慎使用）
vcs import src < repositories/autoware-nightly.repos

# 可选：特定硬件驱动等附加仓库（可能需手动安装依赖）
vcs import src < repositories/extra-packages.repos
```

- `tools.repos` 用于引入 `autoware_tools`，`simulator.repos` 用于引入 `scenario_simulator_v2`；只在需要时导入。
- 需要社区扩展包时，按 [核心概念与仓库模型](/architecture/concepts-repos) 的 Autoware Index 流程生成 `repositories/autoware-index.repos`，再执行：

```bash
vcs import src < repositories/autoware-index.repos
```

更新依赖并构建：

```bash
# 确保 ros-$ROS_DISTRO-* 包为最新版本
sudo apt update && sudo apt upgrade
rosdep update
rosdep install -y --from-paths src --ignore-src --rosdistro $ROS_DISTRO

colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release
```

> 镜像创建后依赖可能已升级，因此 `rosdep install` 与 `apt upgrade` 不能省略。构建问题可参考官方 Troubleshooting 的 Build issues。

## 6. 更新工作空间与模型（重要：1.9.0 → 2.0.0）

如果你从 1.9.0 或更早版本升级到 2.0.0，先注意两个变化：

1. **模型布局变化**：Autoware 2.0.0 从 Hugging Face 下载 AI 模型，模型按变体目录存放（如 `lidar_centerpoint/tiny/`）；2.0.0 的启动文件只读取这一新布局。更新工作空间后需在宿主机重新下载模型：

```bash
ansible-galaxy collection install -f -r ansible-galaxy-requirements.yaml
ansible-playbook autoware.dev_env.install_dev_env --tags artifacts --ask-become-pass
```

2. **`autoware_livox_tag_filter`** 已从 `autoware_universe` 移到 Autoware Index；如果使用它，需要用 `aw-index-cli` 加入工作空间。

一般更新流程：

```bash
cd autoware
git pull
vcs import src < repositories/autoware.repos
# 如果使用 nightly 仓库，也执行：
vcs import src < repositories/autoware-nightly.repos

vcs pull src
# 确保 ros-$ROS_DISTRO-* 包为最新版本
sudo apt update && sudo apt upgrade
rosdep update
rosdep install -y --from-paths src --ignore-src --rosdistro $ROS_DISTRO
```

如果 `vcs import` 后构建失败，可能是依赖仓库被移动/删除，而 vcs2l 当前不会自动清理这些目录；此时可以清理并重新导入：

```bash
rm -rf src/*
vcs import src < repositories/autoware.repos
# 如使用 nightly 仓库，也执行：
vcs import src < repositories/autoware-nightly.repos
```

> ⚠️ `rm -rf src/*` 会删除 `src/` 下的本地源码与未提交改动，请先确认/备份。

## 7. Devcontainer：在 VS Code 中开发

VS Code 安装 Dev Containers 扩展后，在命令面板执行 `Dev Containers: Reopen in Container`，从 `.devcontainer/` 选择配置：

| 配置 | 使用镜像 | 用途 |
|---|---|---|
| `core-devel` | `core-devel-jazzy` | 开发 Autoware Core 包 |
| `universe-devel` | `universe-devel-jazzy` | 开发 Universe（不带 CUDA） |
| `universe-devel-cuda` | `universe-devel-cuda-jazzy` | 开发 Universe（带 CUDA） |

每个配置都会：

- 把仓库挂载到 `/home/aw/autoware`；
- 把宿主机的 `~/autoware_data` 挂载到 `/home/aw/autoware_data`；
- `initializeCommand` 在宿主机 `~/autoware_data` 不存在时自动创建。

也可以用 devcontainer CLI 启动：

```bash
devcontainer up --workspace-folder . --config .devcontainer/universe-devel-cuda/devcontainer.json
devcontainer exec --workspace-folder . --config .devcontainer/universe-devel-cuda/devcontainer.json bash
```

更新基础镜像或修改 `devcontainer.json` 后，给 `devcontainer up` 加上 `--remove-existing-container` 重建容器。

## 8. 从源码构建镜像：`docker buildx bake`

镜像构建流水线使用 `docker buildx bake`，入口是 `docker/docker-bake.hcl`。构建除 `base` 以外的 target 前，必须先把 autoware 源码仓库检出版本到 `src/`：

```bash
cd autoware/
vcs import src < repositories/autoware.repos
docker buildx bake -f docker/docker-bake.hcl
```

- 上述命令构建 `default` 组，包含镜像图中的全部 15 个镜像。
- 要只构建某个阶段，可把 stage 作为参数传入（例如 `core-devel` 或 `base-cuda-runtime`），依赖会自动解析。
- 构建 Humble 版本在命令前加 `ROS_DISTRO=humble`。
- 把基础镜像与包版本锁定到 lockfile：命令前加 `USE_LOCKFILE=true`。
- 完整 target 列表与多架构流程见 `docker/README.md` 的 Build locally 一节。

## 9. 部署扩展：Open AD Kit

Open AD Kit 提供面向不同平台与场景的容器化部署模式与集成方式（第一个 SOAFEE Blueprint，面向自动驾驶）。本地开发之外，如果要把 Autoware 部署到边缘/车载/云环境，可参考：

- <https://github.com/autowarefoundation/openadkit>
- <https://autowarefoundation.github.io/openadkit/>

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 直接拉不带版本后缀的 tag 用于生产复现 | 无后缀标签跟踪最新构建；固定复现请用 `...-2.0.0` 或带日期/版本的 tag |
| 在 Ubuntu 22.04 上继续用 `jazzy` 标签 | Ubuntu 22.04 + ROS 2 Humble 需要把标签中的 `jazzy` 换成 `humble` |
| 以为 `universe-jazzy` 默认带 CUDA | 它不带 GPU 支持；GPU 功能请用 `universe-cuda-jazzy`（并满足驱动版本要求） |
| 忽略 NVIDIA 许可与驱动版本要求 | 拉取 CUDA 镜像需接受 NVIDIA Deep Learning Container License；Jazzy CUDA 13.0 需 580+ 驱动，Humble CUDA 12.8 需 570+ |
| 无 GPU 时以为 `install_docker` 默认会跳过 NVIDIA | 需要显式加 `--skip-tags nvidia`；否则可能安装/检查 NVIDIA 相关依赖 |
| 进入 runtime 容器后找不到 `ros2` | runtime 入口会自动 source ROS 2 与 `/opt/autoware/setup.bash`；如果使用 devel 镜像或自定义 shell，手动 `source /opt/autoware/setup.bash` |
| 在 NVIDIA 专有驱动上使用 `dev-dri.compose.yaml` 却以为有硬件加速 | `dev-dri` 可能静默回退到软件渲染；NVIDIA 专有驱动应使用 `dev-nvidia.compose.yaml`，并用 `glxinfo -B` 验证 |
| 更新 1.9.0 → 2.0.0 后不重新下载模型 | 2.0.0 模型使用变体目录布局，必须重新执行 `artifacts` 角色；旧模型布局可能读取失败 |
| 更新后找不到 `autoware_livox_tag_filter` | 该包已从 Universe 移到 Autoware Index，需要用 `aw-index-cli` 加入工作空间 |
| 依赖移动/删除后仍反复重试 `vcs import` | `vcs` 不会自动清理已删除仓库对应目录；必要时清理 `src/` 后重新导入（注意会删本地改动） |
| 在没导入源码时直接跑 `docker buildx bake` | 除 `base` 外 target 都要求 `src/` 已检出；先 `vcs import src < repositories/autoware.repos` |
| devcontainer 修改配置后没生效 | 使用 `devcontainer up --remove-existing-container` 重建容器，或让 VS Code 重建 |

## 相关页面

- [首页总览](/)
- [架构设计](/architecture/)
- [启动与运行架构](/architecture/launch-runtime)
- [安装总览与路线选择](/installation/)
- 本页：Docker 安装（Universe）
- [源码安装（Universe）](/installation/source)
- [Autoware Core 安装](/installation/core)
- [地图、模型与数据准备](/installation/artifacts)
- [开发者附加设置、工具与部署](/installation/settings)
- [仿真总览与选型](/simulation/)
- [规划仿真：车道行驶主流程](/simulation/planning/lane-driving)
- [Rosbag 回放仿真](/simulation/rosbag-replay)

## 原始文档引用

- <https://docs.autoware.org/main/installation/autoware/docker-installation/>
- <https://docs.autoware.org/main/installation/>
- <https://docs.autoware.org/main/tutorials/others/running-autoware-without-cuda/>
- <https://github.com/autowarefoundation/autoware/blob/main/docker/README.md>
- <https://github.com/autowarefoundation/autoware/tree/main/docker/examples/demos>
- <https://github.com/autowarefoundation/autoware/tree/main/docker/examples/basic>
- <https://autowarefoundation.github.io/openadkit/>

> 以上链接指向官方文档或官方仓库原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
