---
title: 源码安装（Universe）
description: Autoware 2.0.0 Universe 源码安装：Ubuntu/ROS 前置、install_dev_env 与 NVIDIA 版本矩阵、vcs/rosdep/colcon 构建、ccache、工作空间更新与 1.9→2.0 模型迁移。
---

# 源码安装（Universe）

> **一句话定位**：当你需要细粒度控制环境、修改源码或定制编译选项时，用 Ansible 准备开发环境，再以 `vcs` + `rosdep` + `colcon` 从源码构建完整的 Autoware Universe。

<div class="page-meta">
  <span>安装 · 6 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 判断源码安装是否适合当前目标，并说清它对 Ubuntu / ROS 2 的前置要求。
- 用 `install_dev_env` 一次装好开发环境，并在无 NVIDIA 机器上跳过 GPU 依赖。
- 走完 `vcs import` → `rosdep install` → `colcon build` 的完整构建流程。
- 知道 `nightly`、`extra-packages`、`tools`、`simulator`、`autoware-index` 这些可选 repos 分别何时导入。
- 更新已有工作空间，并处理 1.9.0 → 2.0.0 的模型布局与 `autoware_livox_tag_filter` 迁移。
- 避开 `$HOME`/`~`、rosdep 环境、清理 `src/` 与 overlay 工作空间等常见坑。

## 本节精要

- 官方支持 **Ubuntu 22.04 + ROS 2 Humble** 或 **Ubuntu 24.04 + ROS 2 Jazzy**。源码安装面向需要细粒度控制或定制环境的**有经验用户**；只想快速跑通用 [Docker](/installation/docker)。
- 推荐流程：clone `autoware` 仓库（稳定复现请 `git checkout 2.0.0`）→ Ansible `install_dev_env` 装依赖 → `mkdir -p src` → `vcs import` → `rosdep install` → `colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release`。
- `install_dev_env` 会按 Ubuntu 版本自动选择 ROS 2、CUDA 与 TensorRT：**22.04 / Humble / CUDA 12.8 / TensorRT 10.8（amd64）或 10.3（arm64 Jetson Orin）**；**24.04 / Jazzy / CUDA 13.0 / TensorRT 10.13**；其他 Ubuntu 版本会停止。无 GPU 加 `--skip-tags nvidia`。
- `autoware.repos` 是默认工作空间；`nightly` 是**不稳定**的最新开发分支，`extra-packages` 是特定硬件驱动，`tools`/`simulator` 按需加入，社区扩展包用 Autoware Index 生成 `autoware-index.repos`。
- 安装后**必须**按官方配置网络（CycloneDDS、内核缓冲、`lo` 多播）再运行；console 与 ccache 是强烈推荐的可选优化。1.9.0 及更早升级到 2.0.0 要**重新下载模型**。

## 1. 前置条件与版本矩阵

| 项目 | 要求 |
|---|---|
| 操作系统 | Ubuntu 22.04 或 Ubuntu 24.04；其他版本不被 `install_dev_env` 支持 |
| ROS 2 | Ubuntu 22.04 → **Humble**；Ubuntu 24.04 → **Jazzy** |
| Git | 需要；官方建议把 SSH key 注册到 GitHub（用 SSH 更顺畅） |
| 硬件 | 推荐 8 核 CPU、16 GB 内存；NVIDIA GPU 可选，但神经网络检测/红绿灯功能需要 GPU |

`install_dev_env` 自动选择的版本组合：

| Ubuntu | ROS 2 | CUDA | TensorRT |
|---|---|---|---|
| 22.04 | Humble | 12.8 | 10.8（amd64）、10.3（arm64 / Jetson Orin） |
| 24.04 | Jazzy | 13.0 | 10.13 |

> 安装 NVIDIA 库前，请先阅读并同意 CUDA、cuDNN 与 TensorRT 的许可协议。没有 NVIDIA GPU 时不必强行安装这些库，使用 `--skip-tags nvidia` 即可。

## 2. 分步命令流

切换步骤查看每一步的命令、说明和注意点；本组件也会在 Docker 与 Core 安装页复用。

<InstallFlow initial-mode="source" />

## 3. 准备开发环境

### 3.1 Clone 仓库并选择版本

```bash
git clone https://github.com/autowarefoundation/autoware.git
cd autoware
```

默认分支 `main` 包含最新开发改动；要使用稳定发布版本，切换到对应标签（`2.0.0` 同时兼容 Humble 与 Jazzy）：

```bash
git checkout 2.0.0
```

可用标签见 [autoware releases](https://github.com/autowarefoundation/autoware/releases)。

### 3.2 用 Ansible 安装依赖

首次安装时，在 `autoware` 仓库根目录执行：

```bash
bash ansible/scripts/install-ansible.sh
source ~/.bashrc
ansible-galaxy collection install -f -r ansible-galaxy-requirements.yaml
ansible-playbook autoware.dev_env.install_dev_env --ask-become-pass
```

不安装 NVIDIA GPU 支持：

```bash
ansible-playbook autoware.dev_env.install_dev_env --skip-tags nvidia --ask-become-pass
```

Playbook 会自动安装以下项目（若脚本失败或你已装有不同版本，可按官方各角色文档手工安装）：

| 类别 | 内容 |
|---|---|
| 工具与基础库 | Ansible、构建工具、开发工具、geographiclib、RMW 实现（CycloneDDS） |
| ROS 2 | ROS 2 本体、ROS 2 开发工具 |
| NVIDIA 相关 | CUDA、cuDNN、TensorRT、spconv（稀疏卷积） |
| 其他 | acados、Agnocast、Autoware RViz 主题 |
| 模型 | `artifacts` 角色（用于感知推理的模型下载，详见 [数据准备](/installation/artifacts)） |

> 如果遇到构建问题，先查看官方 Troubleshooting 的 **Build issues**。模型会在安装阶段由 `artifacts` 角色下载，也可以之后单独补下。

## 4. 构建工作空间

### 4.1 导入源码

Autoware 使用 `vcs2l`（命令 `vcs`）管理工作空间：

```bash
cd autoware
mkdir -p src
vcs import src < repositories/autoware.repos
```

按需追加可选仓库：

```bash
# 可选：nightly 仓库（最新开发分支，不稳定，谨慎使用）
vcs import src < repositories/autoware-nightly.repos

# 可选：特定硬件的驱动仓库（不影响默认构建和运行，但可能需要手动安装其依赖）
vcs import src < repositories/extra-packages.repos
```

| Repos 文件 | 用途 | 何时导入 |
|---|---|---|
| `autoware.repos` | 默认工作空间：Core、Universe 与启动/消息等仓库 | **必选**，每次初始化都导入 |
| `autoware-nightly.repos` | 夜间最新开发仓库 | 想跟踪最新改动时；不稳定，可能含 bug |
| `extra-packages.repos` | 特定硬件驱动 | 使用对应硬件时；依赖可能需手工安装，见各包 README |
| `tools.repos` | `autoware_tools`（基准、调试、调参、标定、地图工具） | 需要工具时；2.0.0 固定版本 0.8.0 |
| `simulator.repos` | `scenario_simulator_v2` | 需要场景仿真时；2.0.0 固定版本 22.0.0 |
| `autoware-index.repos` | Autoware Index 社区扩展包 | 需要社区包时，由 `aw-index-cli` 或 browse site 生成 |

例如只加入工具或场景仿真：

```bash
vcs import src < repositories/tools.repos
vcs import src < repositories/simulator.repos
```

需要社区包时（`autoware-index.repos` 是由工具生成的用户专属文件，已加入 git ignore，不要手改）：

```bash
pipx install aw-index-cli
aw-index-cli compose --rosdistro jazzy --packages <package_name>
vcs import src < repositories/autoware-index.repos
```

### 4.2 安装依赖的 ROS 包

Ubuntu 22.04 请将 `jazzy` 换成 `humble`：

```bash
source /opt/ros/jazzy/setup.bash
# 确保已安装的 ros-$ROS_DISTRO-* 包升级到最新
sudo apt update && sudo apt upgrade
rosdep update
rosdep install -y --from-paths src --ignore-src --rosdistro $ROS_DISTRO
```

> `rosdep` 需要在已 `source` 的 ROS 2 环境中执行，`$ROS_DISTRO` 才能解析为 `jazzy` 或 `humble`。如果还没有工作空间 `install/setup.bash`，此时只需要 source `/opt/ros/<distro>/setup.bash`。

### 4.3 配置 ccache（可选但强烈推荐）

ccache 会缓存编译结果，显著加速二次编译。先安装 ccache，再把它接入编译环境：

```bash
sudo apt update && sudo apt install ccache
mkdir -p ~/.cache/ccache
touch ~/.cache/ccache/ccache.conf
echo "max_size = 60G" >> ~/.cache/ccache/ccache.conf
```

把以下内容加入 `~/.bashrc`，然后重开终端或 `source ~/.bashrc`：

```bash
export CC="/usr/lib/ccache/gcc"
export CXX="/usr/lib/ccache/g++"
export CCACHE_DIR="$HOME/.cache/ccache/"
```

用 `ccache -s` 查看命中统计；缓存大小 `60G` 可按磁盘空间调整。

### 4.4 构建

```bash
colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release
```

- **始终在工作空间根目录运行 `colcon build`**；在其他目录运行会构建错误目录或失败。
- 必须指定 `Release`（或至少 `RelWithDebInfo`），默认/`Debug` 构建整个 Autoware 会非常慢。
- 想减少等待时可只构建部分包：

```bash
# 只构建指定包
colcon build --packages-select <package_name1> <package_name2> ...

# 构建指定包及其依赖
colcon build --packages-up-to <package_name1> <package_name2> ...
```

- 构建过程可在浏览器中观察，见 [Colcon Dashboard](/installation/settings#colcon-dashboard)。
- 如构建失败，先检查是否误在非工作空间根目录构建或存在 overlay 工作空间，再参考官方 Troubleshooting。

## 5. 运行前设置与验证

源码安装完成后、第一次运行 Autoware 前：

1. **配置网络**：官方明确要求先按 [网络配置](/installation/settings#network-configuration) 设置内核缓冲、CycloneDDS 与 `lo` 多播，否则点云/图像等大消息可能收不到。
2. **配置 console（可选）**：按 [Console 设置](/installation/settings#console-settings) 给日志加颜色、函数名与行号，并给 `colcon test` 输出着色。
3. **打开新终端或 `source ~/.bashrc`**，确认 `RMW_IMPLEMENTATION`、`CYCLONEDDS_URI` 等已生效。
4. **source 工作空间并运行**：

```bash
source ~/autoware/install/setup.bash
ros2 launch autoware_launch planning_simulator.launch.xml map_path:=$HOME/autoware_data/maps/sample-map-planning vehicle_model:=sample_vehicle sensor_model:=sample_sensor_kit
```

> 地图路径必须用 `$HOME`，不能写 `~`；否则地图会加载失败。运行前先确认样例地图与模型已按 [地图、模型与数据准备](/installation/artifacts) 下载。完整交互步骤见 [规划仿真：车道行驶主流程](/simulation/planning/lane-driving)。

## 6. 更新工作空间与 1.9.0 → 2.0.0 迁移

### 6.1 升级到 2.0.0 的两个必做项

1. **模型布局变化**：Autoware 2.0.0 从 Hugging Face 下载 AI 模型，模型按变体目录存放（如 `lidar_centerpoint/tiny/`）。2.0.0 的 launch 文件只读这一新布局，更新工作空间后要重新下载模型：

```bash
ansible-galaxy collection install -f -r ansible-galaxy-requirements.yaml
ansible-playbook autoware.dev_env.install_dev_env --tags artifacts --ask-become-pass
```

2. **`autoware_livox_tag_filter` 已迁移**：该包从 `autoware_universe` 移到 Autoware Index；如果使用它，需要用 `aw-index-cli` 加入工作空间。

### 6.2 常规更新步骤

```bash
cd autoware
git pull <remote> <your branch>
vcs import src < repositories/autoware.repos
# 如果使用 nightly 仓库，也执行：
vcs import src < repositories/autoware-nightly.repos

vcs pull src
# 确保 ros-$ROS_DISTRO-* 包升级到最新
sudo apt update && sudo apt upgrade
rosdep update
rosdep install -y --from-paths src --ignore-src --rosdistro $ROS_DISTRO
colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release
```

理解 `vcs import` 与 `vcs pull` 的分工很重要：

| 命令 | 类似 Git 的 | 作用 |
|---|---|---|
| `vcs import src < *.repos` | `git checkout` | 按 `.repos` 创建/切到对应仓库与版本；**不会从远端拉取最新提交** |
| `vcs pull src` | `git pull` | 拉取已导入仓库的最新提交；**不会切换分支** |

> 如果依赖仓库被移动或删除，`vcs import` 不会自动清理旧目录，可能导致构建失败。这时可清理 `src/` 后重新导入：

```bash
rm -rf src/*
vcs import src < repositories/autoware.repos
# 如使用 nightly 仓库，也执行：
vcs import src < repositories/autoware-nightly.repos
```

> ⚠️ `rm -rf src/*` 会删除 `src/` 下的本地源码与未提交改动，请先确认或备份。

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 使用 Ubuntu 20.04 或 22.04 + Jazzy | 官方只支持 22.04 + Humble 与 24.04 + Jazzy；`install_dev_env` 在其他 Ubuntu 版本上会停止 |
| 没有 NVIDIA GPU 却直接运行默认 `install_dev_env` | 显式加 `--skip-tags nvidia`，否则仍会尝试安装/检查 NVIDIA 相关依赖 |
| 随手 `git clone` 后直接构建，没有固定版本 | 默认 `main` 是最新开发分支；复现 2.0.0 请 `git checkout 2.0.0` |
| 以为 `vcs import` 会更新代码 | `vcs import` 类似 checkout，不拉取远端；更新代码需要 `vcs pull src` |
| 更新后构建失败却反复 `vcs import` | 可能是仓库已移动/删除，vcs 不会清理旧目录；必要时清理 `src/` 重导（会删本地改动） |
| 在任意目录运行 `colcon build` | 只在当前目录下查找并构建包；必须回到工作空间根目录 |
| 多次 source 其他工作空间后构建异常 | overlay 会影响构建；用 `echo $COLCON_PREFIX_PATH` 检查，重开终端清除环境后再构建 |
| 没 source `/opt/ros/<distro>/setup.bash` 就运行 rosdep | `$ROS_DISTRO` 可能为空或错误，rosdep 无法找到正确依赖 |
| 构建完不配置网络就直接启动 | 大消息（点云、图像）可能接收失败；必须先做 CycloneDDS / 内核缓冲 / `lo` 多播配置 |
| 升级到 2.0.0 后沿用旧模型目录 | 2.0.0 只读 Hugging Face 变体目录布局（如 `lidar_centerpoint/tiny/`），需重新执行 `artifacts` |
| 在 launch 参数里用 `~` 代替 `$HOME` | launch 不会展开 shell 的 `~`，地图会加载失败；统一使用 `$HOME` |
| 修改了包但没重新 `colcon build` | 即使使用 `--symlink-install`，新增/修改 CMake 或 launch 等文件后仍可能需要重新构建对应包 |

## 相关页面

- [首页总览](/)
- [安装总览与路线选择](/installation/)
- [Docker 安装（Universe）](/installation/docker)
- [Autoware Core 安装](/installation/core)
- [地图、模型与数据准备](/installation/artifacts)
- [开发者附加设置、工具与部署](/installation/settings)
- [核心概念与仓库模型](/architecture/concepts-repos)
- [启动与运行架构](/architecture/launch-runtime)
- 本页：源码安装（Universe）

## 原始文档引用

- <https://docs.autoware.org/main/installation/autoware/source-installation/>
- <https://docs.autoware.org/main/installation/autoware/autoware-index/>
- <https://docs.autoware.org/main/installation/related-tools/>
- <https://docs.autoware.org/main/installation/additional-settings-for-developers/network-configuration/>
- <https://docs.autoware.org/main/installation/additional-settings-for-developers/console-settings/>
- <https://docs.autoware.org/main/tutorials/others/advanced-usage-of-colcon/>
- <https://docs.autoware.org/main/community/support/troubleshooting/>
- <https://github.com/autowarefoundation/autoware/tree/2.0.0/ansible/roles/artifacts>

> 以上链接指向官方文档或官方仓库原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
