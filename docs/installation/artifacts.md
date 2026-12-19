---
title: 地图、模型与数据准备
description: Autoware 2.0.0 运行前的 ~/autoware_data 布局：maps、ml_models、recordings 等目录，artifacts 与 demo_artifacts Ansible 角色、Hugging Face 模型变体布局、核验与无 CUDA 运行要点。
---

# 地图、模型与数据准备

> **一句话定位**：Autoware 很多启动失败不是代码问题，而是数据没到位——先搞清 `~/autoware_data` 的资产布局，再用 `artifacts` 与 `demo_artifacts` 两个 Ansible 角色准备模型、样例地图和 rosbag。

<div class="page-meta">
  <span>安装 · 6 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 画出 `~/autoware_data` 的资产布局，区分 `maps/`、`ml_models/`、`recordings/`、`scenarios/` 与 `assets/`。
- 用 `artifacts` 角色下载 2.0.0 的 Hugging Face 模型，理解变体目录布局（如 `lidar_centerpoint/tiny/`）。
- 用 `demo_artifacts` 角色获取规划仿真地图、Rosbag 回放地图与样例 rosbag，以及 CARLA 相关地图。
- 从旧布局（模型直接放在 `~/autoware_data/`）迁移到 2.0.0 的 `ml_models/` 布局。
- 理解 `data_path` 与 `map_path` 的分工，并用命令核验数据是否齐全。
- 在无 CUDA 环境里通过关闭 GPU 检测器/分类器或使用 CPU 替代方案运行 Autoware。

## 本节精要

- Autoware 2.0.0 的资产型布局在 **`~/autoware_data/`** 下：`assets/`、`maps/`、`ml_models/`、`recordings/`、`scenarios/`。**`data_path` 默认只指向 `~/autoware_data/ml_models`**，不是整个 `~/autoware_data`；地图由 `map_path` 单独指定。
- **`artifacts`** 角色把 AI 模型从 [Hugging Face AutowareFoundation](https://huggingface.co/AutowareFoundation) 下载到 `~/autoware_data/ml_models`；每个模型固定到一个 tag，**2.0.0 模型按变体目录存放**（如 `lidar_centerpoint/tiny/`、`diffusion_planner/v5.0/`、`vad/v0.1/`）。
- **`demo_artifacts`** 角色下载样例地图与 rosbag：`sample-map-planning`、`sample-map-rosbag`、`sample-rosbag`（S3，角色校验 SHA-256），以及 CARLA 用的 `carla-kashiwanoha` 与 `autoware_maps/Town10HD_Opt`（Hugging Face 数据集，固定 revision）。
- 模型下载的完整性依赖 Hugging Face Hub 与传输过程，**不是**角色里固定的校验和；角色任务以执行 playbook 的用户身份下载（不 sudo），仅在修正 root 所有目录或安装 pipx 时才需要提权。
- 无 CUDA 时：安装用 `--skip-tags nvidia`；LiDAR 检测切换为 CPU 的 `clustering`，红绿灯检测关闭高精度检测、分类用 HSV filter；详见「无 CUDA 运行」。

## 1. `~/autoware_data` 布局（交互）

点击目录节点查看用途、写入角色与启动参数；顶部可按关注点高亮模型、样例数据或参数。该组件在 [安装总览](/installation/) 也会复用。

<DataLayoutTree />

### 1.1 启动参数怎么指向它

| 参数 | 默认值 / 典型值 | 指向 | 说明 |
|---|---|---|---|
| `data_path` | `$(env HOME)/autoware_data/ml_models` | `ml_models/` 目录 | 感知、红绿灯识别与规划读取模型的位置；不是整个 `~/autoware_data` |
| `map_path` | `$HOME/autoware_data/maps/<map-name>` | 某个具体地图目录 | Map 组件与启动文件读取地图的位置；不要传入 `ml_models` |
| Docker 挂载 | `~/autoware_data` → `/home/aw/autoware_data` | 整个数据根目录 | basic Compose 与 devcontainer 都这样挂载；容器内启动参数相应写 `/home/aw/autoware_data/...` |

> 在 `ros2 launch` 参数里必须写 `$HOME`，不能写 `~`：launch 不会展开 shell 的波浪号，地图会加载失败。

## 2. 模型准备：`artifacts` 角色

### 2.1 下载命令

在 `autoware` 仓库根目录执行：

```bash
cd ~/autoware
ansible-galaxy collection install -f -r ansible-galaxy-requirements.yaml
ansible-playbook autoware.dev_env.install_dev_env --tags artifacts --ask-become-pass
```

也可以显式指定目标目录（默认就是 `~/autoware_data/ml_models`）：

```bash
ansible-playbook autoware.dev_env.install_dev_env --tags artifacts \
  -e "data_dir=$HOME/autoware_data/ml_models" --ask-become-pass
```

### 2.2 Hugging Face 与版本标签

- 模型托管在 [Hugging Face AutowareFoundation](https://huggingface.co/AutowareFoundation)，每个模型是一个 Hugging Face 仓库，版本是仓库上的 tag。
- 角色使用 Hugging Face CLI（`hf`）按固定 tag 下载模型到 `data_dir`；例如 Diffusion Planner 角色会下载 `v3.0`、`v3.1`、`v4.0`、`v5.0`，而 **Autoware 2.0.0 使用 `v5.0`**。
- **2.0.0 变体布局**：模型按变体分子目录存放，如 `lidar_centerpoint/tiny/`；2.0.0 的 launch 文件**只读新布局**。旧工作空间升级到 2.0.0 后，更新代码并不会自动搬好模型，需要重新执行 `artifacts`（或手工迁移）。

### 2.3 2.0.0 的 17 个模型目录

执行成功后，`~/autoware_data/ml_models` 下应能看到以下顶层目录（官方规划/Rosbag 仿真准备页给出的清单）：

```text
bevfusion
calibration_status_classifier
camera_streampetr
diffusion_planner
image_projection_based_fusion
lidar_apollo_instance_segmentation
lidar_centerpoint
lidar_frnet
lidar_transfusion
ptv3
simpl_prediction
tensorrt_bevdet
tensorrt_yolox
traffic_light_classifier
traffic_light_fine_detector
vad
yabloc_pose_initializer
```

### 2.4 从旧布局迁移

更早版本的角色直接把模型下载到 `~/autoware_data/` 顶层。要匹配新布局，把已有模型目录移动到 `~/autoware_data/ml_models/`（如果你还用过 `~/autoware_map/`，也移到 `~/autoware_data/maps/`）：

```bash
mkdir -p ~/autoware_data/ml_models
shopt -s extglob
mv ~/autoware_data/!(ml_models|maps|recordings|scenarios|assets) ~/autoware_data/ml_models/

# 仅当你曾使用 ~/autoware_map/
[ -d ~/autoware_map ] && mv ~/autoware_map ~/autoware_data/maps
```

重新执行 `artifacts` 角色也是安全的：它会填充新的 `ml_models/`，之后可删除旧的顶层模型目录。

## 3. 样例与演示数据：`demo_artifacts` 角色

### 3.1 下载命令

```bash
cd ~/autoware
ansible-galaxy collection install -f -r ansible-galaxy-requirements.yaml
ansible-playbook autoware.dev_env.install_dev_env --tags demo_artifacts --ask-become-pass
```

默认写到 `~/autoware_data`；要改位置可覆盖 `demo_artifacts__autoware_data_dir`：

```bash
ansible-playbook autoware.dev_env.install_dev_env --tags demo_artifacts \
  -e "demo_artifacts__autoware_data_dir=$HOME/autoware_data" --ask-become-pass
```

### 3.2 会得到什么

| 内容 | 落盘位置 | 用途 / 说明 |
|---|---|---|
| `sample-map-planning` | `~/autoware_data/maps/sample-map-planning/` | 规划仿真（`planning_simulator.launch.xml`）样例地图；同目录保留 `.zip` |
| `sample-map-rosbag` | `~/autoware_data/maps/sample-map-rosbag/` | Rosbag 回放仿真（`logging_simulator.launch.xml`）样例地图；同目录保留 `.zip` |
| `sample-rosbag` | `~/autoware_data/recordings/bags/sample-rosbag/` | Rosbag 回放样例录制；同目录保留 `.zip`；**不含图像数据**，因此不能测试红绿灯识别，目标检测精度也会下降 |
| `carla-kashiwanoha` | `~/autoware_data/maps/carla-kashiwanoha/` | CARLA Docker demo 地图：`kashiwanoha.xodr`（CARLA 建世界）+ `lanelet2_map.osm` + `map_projector_info.yaml`（Autoware）；数据集 `map-carla-kashiwanoha` tag `0.2.0`，排除演示视频 |
| `autoware_maps/Town10HD_Opt` | `~/autoware_data/maps/autoware_maps/Town10HD_Opt/` | 适配 CARLA **0.10** 的城镇地图（`lanelet2_map.osm`、`map_projector_info.yaml`、`pointcloud_map.pcd`）；数据集 `carla-ue5-maps` 固定 commit `682ddd4`，约 24 MB |

几个重要边界：

- `sample-map-planning` / `sample-map-rosbag` / `sample-rosbag` 来自 `autoware-files` S3，角色用固定 SHA-256 校验；样例地图版权归 TIER IV, Inc.（2020）。
- `carla-kashiwanoha` 是完整地图目录；CARLA 本身没有该区域地图，它用 `kashiwanoha.xodr` 构建世界，Autoware 读取 `.osm` 与投影信息。
- `autoware_maps/Town10HD_Opt` 的**点云由 CARLA 0.10 录制**，只匹配 0.10 世界的几何。Autoware 2.0.0 的 CARLA Docker demo 仍固定 **CARLA 0.9.16**，并使用 `Town01`（需自行下载）；**不要把 0.10 地图指向 0.9.16 服务**。0.10 运行时的其他缺口见官方 CARLA 时间线说明。
- 官方规划/Rosbag 仿真页均假设 `~/autoware_data/maps` 与 `~/autoware_data/ml_models` 已准备；缺模型时即使地图正确，Autoware 也可能启动失败。

## 4. 核验数据是否齐全

```bash
# 根目录与各子目录
ls -la ~/autoware_data
ls ~/autoware_data/maps
ls ~/autoware_data/recordings/bags

# 模型顶层目录（应包含上面的 17 个目录）
cd ~/autoware_data/ml_models
ls -C -w 30

# 样例地图的关键文件
ls ~/autoware_data/maps/sample-map-planning
ls ~/autoware_data/maps/sample-map-rosbag
```

确认样例地图目录包含三类文件：

- `lanelet2_map.osm`：矢量地图（车道、交通规则等）
- `pointcloud_map.pcd`：点云地图（定位使用）
- `map_projector_info.yaml`：地图投影信息

再确认模型变体目录存在，例如：

```bash
ls ~/autoware_data/ml_models/lidar_centerpoint
ls ~/autoware_data/ml_models/diffusion_planner/v5.0
ls ~/autoware_data/ml_models/vad/v0.1
```

如果 `ml_models` 不存在或为空，重新执行第 2 节的 `--tags artifacts`；如果地图或 rosbag 缺失，重新执行第 3 节的 `--tags demo_artifacts`。

## 5. 无 CUDA 环境

### 5.1 安装阶段跳过 NVIDIA

```bash
ansible-playbook autoware.dev_env.install_dev_env --skip-tags nvidia --ask-become-pass
```

需要 CUDA 或 TensorRT 的包会在 CMake 构建时检测这些库；找不到时，它们会省略 GPU 代码。

### 5.2 运行时关闭 GPU 检测/分类

Autoware Universe 的 `autoware_launch` 启动文件默认启用 GPU 检测器与分类器；无 CUDA 时需要改默认参数（修改 launch 文件后，如未使用 `--symlink-install`，需要重新构建 `autoware_launch`）：

| 功能 | 修改位置 | 无 CUDA 设置 |
|---|---|---|
| LiDAR 3D 目标检测 | `component_perception.launch.xml` 的 `lidar_detection_model` 默认值 | 改为 `clustering`：只启动基于 `euclidean_cluster` 的规则检测器，在 CPU 上运行；其余 `centerpoint`、`transfusion`、`bevfusion`、`apollo` 等都需要 TensorRT/CUDA |
| 地面分割 / 点云预处理 GPU 选项 | 同一 `component_perception.launch.xml` | 保持 `use_cuda_ground_segmentation`、`use_semantic_segmentation_ptv3`、`cuda_pointcloud_preprocessing` 为默认 `false` |
| 红绿灯高精度检测 | `autoware.launch.xml` 的 `traffic_light_recognition/use_high_accuracy_detection` | 改为 `false`，不启动需要 CUDA 的 YOLOX fine detector / 整图检测器；改用 `autoware_traffic_light_map_based_detector` 从矢量地图计算灯在图像中的位置（`e2e_simulator.launch.xml` 本身已设为 `false`） |
| 红绿灯分类 | `component_traffic_light.launch.xml` 的 `traffic_light_recognition/classification/{car,pedestrian}/classifier_type` | 改为 `0`（HSV filter，CPU）；`1` 为 CNN、`2` 为 LAMP recognizer，都需要 TensorRT/CUDA |

注意 `lidar_detection_model` 的形式是 `model_type/model_name`；顶层 `autoware.launch.xml`、`logging_simulator.launch.xml` 不传递该参数，所以需要修改 `component_perception.launch.xml` 的默认值。`pointpainting` 检测器需要相机输入且只在相机-LiDAR 管线中运行，而 `component_perception.launch.xml` 默认不启动该管线。

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 把 `data_path` 设为整个 `~/autoware_data` | 默认 `data_path` 是 `~/autoware_data/ml_models`；地图由 `map_path` 单独指定 |
| 装了 Autoware 就以为模型与样例地图自动齐全 | 需要分别执行 `artifacts`（模型）与 `demo_artifacts`（样例地图/rosbag）；缺数据会启动失败 |
| 升级到 2.0.0 后沿用旧模型顶层目录 | 2.0.0 只读变体布局（如 `lidar_centerpoint/tiny/`）；重新执行 `artifacts` 或按迁移命令移动旧目录 |
| 以为模型也由角色内置校验和保证完整 | 角色 README 明确：完整性依赖 Hugging Face Hub 与传输，不使用固定校验和；样例地图/rosbag 的 S3 下载才用 SHA-256 |
| 在 `ros2 launch` 参数中写 `~` | launch 不展开 `~`，必须使用 `$HOME` |
| 用 `sample-rosbag` 测试红绿灯识别 | 样例 rosbag 因隐私原因不含图像；红绿灯识别无法测试，目标检测精度也会下降 |
| 把 `autoware_maps/Town10HD_Opt` 用于 2.0.0 的 CARLA 0.9.16 demo | 该地图与点云面向 CARLA 0.10 世界；2.0.0 demo 需自行准备 `Town01`，0.10 地图等待对应运行时支持 |
| 以为 `demo_artifacts` 会把 `Town01` 也下好 | CARLA 0.10 地图会下载，但 2.0.0 CARLA demo 的 `Town01` 仍需自行下载 |
| 无 CUDA 只加 `--skip-tags nvidia`，运行时不改检测器 | 安装跳过 NVIDIA 只让 GPU 包省略 GPU 代码；运行时仍需切到 `clustering`、关闭高精度检测并用 HSV 分类 |
| 以为 `autoware.launch.xml` 会转发 `lidar_detection_model` | 顶层启动文件不传该参数，需直接修改 `component_perception.launch.xml` 的默认值并重新构建/安装 |
| Docker 容器里用宿主路径 `$HOME/autoware_data/...` | 容器内路径是 `/home/aw/autoware_data/...`（basic Compose / devcontainer 的挂载点） |

## 相关页面

- [首页总览](/)
- [安装总览与路线选择](/installation/)
- [Docker 安装（Universe）](/installation/docker)
- [源码安装（Universe）](/installation/source)
- [Autoware Core 安装](/installation/core)
- [开发者附加设置、工具与部署](/installation/settings)
- [启动与运行架构](/architecture/launch-runtime)
- 本页：地图、模型与数据准备

## 原始文档引用

- <https://docs.autoware.org/main/installation/autoware/source-installation/>
- <https://docs.autoware.org/main/installation/autoware/docker-installation/>
- <https://docs.autoware.org/main/simulation/planning-simulation/>
- <https://docs.autoware.org/main/simulation/rosbag-replay-simulation/>
- <https://docs.autoware.org/main/tutorials/others/running-autoware-without-cuda/>
- <https://docs.autoware.org/main/design/autoware-architecture-v2/>
- <https://github.com/autowarefoundation/autoware/tree/2.0.0/ansible/roles/artifacts>
- <https://github.com/autowarefoundation/autoware/tree/2.0.0/ansible/roles/demo_artifacts>
- <https://huggingface.co/AutowareFoundation>

> 以上链接指向官方文档、官方仓库或模型托管页面原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
