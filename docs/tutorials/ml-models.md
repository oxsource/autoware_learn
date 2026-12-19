---
title: 模型训练与部署
description: Autoware 2.0.0 机器学习模型训练与部署：mmpretrain 红绿灯分类器、mmdetection3d CenterPoint 3D 检测、YOLOX 红绿灯细检测、示例数据集格式、mmdeploy/ONNX 转换与 ~/autoware_data/ml_models 部署验证。
---

# 模型训练与部署

> **一句话定位**：用 OpenMMLab（mmpretrain / mmdetection3d）与 YOLOX 在自有数据上训练三类 Autoware 感知模型，再转换为 ONNX 并部署到 `~/autoware_data/ml_models`，替换默认感知模型。

<div class="page-meta">
  <span>教程 · 8 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 说出 Autoware 官方训练文档覆盖的三类模型、各自上游训练框架与对应 Autoware 包。
- 找到每个模型的数据集准备、训练与 ONNX 导出说明入口，并知道官方提供了哪些样例数据。
- 区分红绿分类器、3D 检测器与红绿灯细检测器的输入/输出用途，避免选错模型。
- 按 Autoware 2.0.0 的 `~/autoware_data/ml_models` 变体目录布局部署模型，并确认 `data_path` 与 launch 参数。
- 用仿真或实车验证替换后的模型，并避开模型变体放错、ONNX 不兼容、只追训练集精度等常见坑。

## 本节精要

- 官方训练文档对应三类模型：

| 模型 | 训练框架 / 仓库 | Autoware 使用包 | 作用 |
|---|---|---|---|
| 红绿灯分类器（Traffic light classifier） | OpenMMLab **mmpretrain**（EfficientNet-b1 / MobileNet-v2 预训练模型） | `autoware_traffic_light_classifier` | 对检测到的红绿灯图像分类颜色/箭头（车用与行人灯分别训练） |
| 3D 目标检测（CenterPoint） | OpenMMLab **mmdetection3d**（Autoware fork 的 CenterPoint 工程） | `autoware_lidar_centerpoint` | 从 LiDAR 点云检测车辆、行人、骑行者等 3D 目标 |
| 红绿灯细检测（YOLOX） | **YOLOX**（自定义数据训练） | `autoware_traffic_light_fine_detector` | 在相机图像中精确定位红绿灯（高精度检测管线） |

- 模型转换与部署：分类器与 CenterPoint 使用 **mmdeploy** 的转换脚本；YOLOX 按 `autoware_traffic_light_fine_detector` README 导出 ONNX。最终部署到 **`~/autoware_data/ml_models/`**，由 `autoware.launch.xml` 的 `data_path`（默认 `$(env HOME)/autoware_data/ml_models`）读取。
- **2.0.0 是变体目录布局**：模型不是直接堆在 `~/autoware_data/` 顶层，也不是只放一个 `.onnx` 就完事；按模型/变体存放（如 `lidar_centerpoint/tiny/`），具体文件与目录名以对应包 README 和 launch 参数为准，见 [I5 数据准备](/installation/artifacts)。
- 官方示例数据：红绿灯分类样例题含 3 类（绿/黄/红）；CenterPoint 示例为 TIER IV 数据格式、600 帧 LiDAR、5 类（6905 car、3951 pedestrian、75 cyclist、162 bus、326 truck）；YOLOX 示例为 1062 张裁剪红绿灯图像、Pascal VOC 标注（约 3 MB）。
- 训练精度只说明数据集内表现：官方红绿灯分类器在 83,400 张日本信号灯图像上训练（训练 58,600 / 验证 14,800 / 测试 10,000），EfficientNet-b1 输入 128×128 测试 99.76%，MobileNet-v2 输入 224×224 测试 99.81%；行人灯样本 21,199 张（17,860/2,114/1,225），对应 97.89% / 99.10%。换到你的国家、相机、天气与安装角度后必须重新评估。

## 1. 训练与部署总流程

```text
选择任务（分类 / 3D 检测 / 红绿灯细检测）
        │
        ▼
准备并检查数据（类别映射、标注格式、图像尺寸/点云范围）
        │
        ▼
按上游 README 配置环境并训练/微调（mmpretrain / mmdetection3d / YOLOX）
        │
        ▼
按 Autoware 包 README 转换 ONNX（mmdeploy / YOLOX export）
        │
        ▼
部署到 ~/autoware_data/ml_models/<模型>/<变体>/（2.0.0 变体布局）
        │
        ▼
确认 data_path / launch 参数 → 仿真或实车验证（精度、时延、资源占用）
```

> 官方训练文档只给入口与样例数据说明，**训练命令、环境版本和导出参数以对应包 README 为准**。不要在 Autoware 主工作空间里随意混装训练依赖；建议用独立 Python/GPU 环境训练，只把导出的 ONNX/配置部署回车辆或仿真机。

## 2. 红绿灯分类器

### 2.1 官方数据与基线

- 上游：`open-mmlab/mmpretrain`；Autoware 提供基于 EfficientNet-b1 与 MobileNet-v2 的预训练模型。
- 官方车用灯训练规模：83,400 张日本信号灯图像（58,600 / 14,800 / 10,000），测试精度：
  - EfficientNet-b1，输入 128×128：99.76%；
  - MobileNet-v2，输入 224×224：99.81%。
- 行人灯单独训练：21,199 张（17,860 / 2,114 / 1,225），测试精度 EfficientNet-b1 97.89%、MobileNet-v2 99.10%。
- 训练说明与样例数据：`autoware_universe/perception/autoware_traffic_light_classifier/README.md`；样例含绿、黄、红三类。

### 2.2 你要准备什么

| 项目 | 要求 / 检查 |
|---|---|
| 图像裁剪 | 分类器输入是红绿灯区域裁剪图，不是整幅街景图；数据要与线上检测器裁出的 ROI 风格一致 |
| 类别定义 | 车用灯与行人灯分别训练/配置；颜色、箭头等类别必须与 Autoware 节点期望及地图/信号灯状态映射一致 |
| 训练/验证/测试划分 | 按路口/日期/天气分组划分，避免同一灯连续帧同时进训练和测试造成虚高 |
| 分辨率与预处理 | 与所选 backbone 的输入尺寸一致（如 128 或 224）；不能直接套用官方 128/224 数字到任意模型而不确认 README |
| 长尾与域差异 | 逆光、夜间、雨雾、遮挡、不同国家灯型/安装角度纳入验证集 |

### 2.3 训练与导出

1. 按 `autoware_traffic_light_classifier` README 与 mmpretrain 文档准备数据与环境。
2. 用 mmpretrain 训练/微调模型并在独立测试集评估混淆矩阵（尤其黄灯与红灯/绿灯的混淆）。
3. 用 **mmdeploy** 按 README 转为 ONNX；确认输入尺寸、归一化与输出类别顺序一致。
4. 将模型及配置放入 `~/autoware_data/ml_models/traffic_light_classifier/` 下对应变体目录（2.0.0 按变体组织；不要只放到旧版 `~/autoware_data/` 顶层）。
5. 启动后确认实际加载的是你的模型（可临时把旧模型移走观察是否加载失败，或按包 README 的日志/参数确认），并检查车用/行人分类器在 `component_traffic_light.launch.xml` 中选择的类型与模型一致。

> 红绿灯分类器依赖检测器先给出 ROI；若只替换分类器，先确保检测器仍在工作。无 CUDA 环境可改用 HSV 分类（`classifier_type=0`）验证链路，再评估是否需要 CNN。

## 3. CenterPoint 3D 目标检测

### 3.1 官方数据与基线

- 上游：`open-mmlab/mmdetection3d`；Autoware 提供 fork **`autowarefoundation/mmdetection3d`**，其中包含 `projects/AutowareCenterPoint/` 工程与 README。
- 训练与部署说明：`autoware_lidar_centerpoint` 包 README（含训练步骤与 ONNX 转换）。
- 官方示例数据：TIER IV 数据集格式，**600 帧** LiDAR、5 类标注：car 6,905、pedestrian 3,951、cyclist 75、bus 162、truck 326。
- 注意类别不均衡（骑行者和卡车样本远少于 car）：只在训练集整体准确率上比较会掩盖少类性能问题。

### 3.2 数据格式与工程要点

| 项目 | 要求 / 检查 |
|---|---|
| 数据格式 | TIER IV 风格数据集（标注、点云、标定/元信息按 fork README 组织）；不要直接把 VOC/KITTI 目录塞进去 |
| 类别映射 | 数据集类别顺序与模型配置、ONNX 输出顺序、`autoware_lidar_centerpoint` 的类别映射一致；否则会把车识别成人或直接丢类 |
| 点云范围与体素 | 训练时的点云裁剪、体素大小、体素化参数必须与部署配置匹配；改配置后应重训或至少重新验证 |
| 传感器特性 | 不同 LiDAR 线数、安装高度、范围、稀疏度会改变点云分布；换传感器要收集新数据评估 |
| 位置/朝向标注 | 3D 框中心、尺寸、航向角定义要与 Autoware 约定一致；检查数据增强是否破坏几何一致性 |

### 3.3 训练与导出

1. 按 `autowarefoundation/mmdetection3d` 的 `AutowareCenterPoint` README 配置环境，准备并按示例格式整理 TIER IV 数据集。
2. 用 mmdetection3d 训练/微调 CenterPoint，保留验证集按类别（尤其 cyclist/bus/truck）评估。
3. 按 `autoware_lidar_centerpoint` README 的 mmdeploy/ONNX 步骤导出；确认输入点云特征、输出框解码与 NMS 参数兼容节点实现。
4. 部署到 `~/autoware_data/ml_models/lidar_centerpoint/<variant>/`，并让 `component_perception.launch.xml` 的 `lidar_detection_model` 选择对应模型/变体、`data_path` 指向 `ml_models`。
5. 在 Rosbag 回放或实车上检查 3D 框：远距离小目标、骑行者召回、漏检/误检、推理耗时与 GPU/CPU 占用；对比旧模型用同一段数据。

> 如果你的目标只是尽快验证全栈或无 GPU，使用 `lidar_detection_model:=clustering`（规则聚类、CPU）而不必先训练 CenterPoint；恢复 ML 检测时再切回对应模型。

## 4. YOLOX 红绿灯细检测器

### 4.1 官方数据与用途

- 用途：`autoware_traffic_light_fine_detector` 在高精度红绿灯检测管线中对相机图像做 YOLOX 检测，找出红绿灯小目标；默认 `use_high_accuracy_detection=true`。
- 训练入口：官方 YOLOX 的自定义数据集训练文档（VOC 或 COCO 数据准备）与 `autoware_traffic_light_fine_detector/README.md` 的 Autoware 要求/ONNX 导出说明。
- 官方样例：**1,062 张裁剪红绿灯图像**，Pascal VOC 标注，约 3 MB：

```bash
mkdir -p ~/Downloads/autoware_tl_sample && cd ~/Downloads/autoware_tl_sample
wget https://autoware-files.s3.us-west-2.amazonaws.com/dataset/traffic_light_detection_sample_dataset.tar.gz
tar -xzf traffic_light_detection_sample_dataset.tar.gz
ls
```

### 4.2 训练、导出与部署

1. 按官方 YOLOX `train_custom_data.md` 准备环境与数据；样例为 VOC 格式时按文档转换为训练所需格式/配置。
2. 在自有数据上训练或微调；评估 mAP 以外还要看小目标召回、夜间/逆光与推理延迟。
3. 按 `autoware_traffic_light_fine_detector` README 导出 ONNX（输入尺寸、预处理、置信度阈值、输出解码需与节点匹配）。
4. 部署到 `~/autoware_data/ml_models/traffic_light_fine_detector/` 下对应变体目录；确认 `component_traffic_light.launch.xml` 使用 `fine_detection` 管线且 `use_high_accuracy_detection=true`。
5. 若在另一台机器跑 2D 检测（例如相机-LiDAR 融合的 YOLOX 节点），模型需放到那台机器的 `$HOME/autoware_data/ml_models/tensorrt_yolox/`（官方相机融合说明）；不要和红绿灯细检测模型目录混用。

## 5. 部署到 `~/autoware_data/ml_models`

### 5.1 先看当前布局

```bash
cd ~/autoware_data/ml_models && ls -C -w 30
ls ~/autoware_data/ml_models/lidar_centerpoint
ls ~/autoware_data/ml_models/traffic_light_classifier
ls ~/autoware_data/ml_models/traffic_light_fine_detector
```

2.0.0 的 `ml_models` 下应有按模型与变体组织的目录（例如 `lidar_centerpoint/tiny/`、`tensorrt_yolox/`、`traffic_light_classifier`、`traffic_light_fine_detector` 等顶层目录，完整清单见 [I5](/installation/artifacts)）。

### 5.2 替换模型的安全做法

```bash
# 1) 备份原模型（保留可回滚路径）
cp -a ~/autoware_data/ml_models ~/autoware_data/ml_models.backup.$(date +%Y%m%d-%H%M)

# 2) 按包 README 的目录/文件名放入你的新模型（目标目录名以实际变体为准）
#    例：将导出的文件放入 ~/autoware_data/ml_models/<model>/<variant>/

# 3) 确认 data_path 指向 ml_models，并检查相关 launch 参数
echo "$HOME/autoware_data/ml_models"
```

- `autoware.launch.xml` 的 `data_path` 默认 `$(env HOME)/autoware_data/ml_models`；不要把地图 `map_path` 指到 `ml_models`，也不要把旧版顶层目录当成 2.0.0 布局。
- 升级/重装 `artifacts` 会重新填充 `ml_models`，可能覆盖或并存你的模型；自训模型要单独备份并在部署脚本中恢复，或按 README 使用独立目录/名称通过参数指定。
- 多模型共存时用变体/模型名选择，不要用删除所有旧模型的方式强行切换；保留 baseline 以便同场对比。

### 5.3 验证清单

| 检查项 | 方法 |
|---|---|
| 目录布局 | `~/autoware_data/ml_models` 下对应模型/变体文件齐全，无文件放在旧顶层路径 |
| 启动加载 | 启动相关 launch 无 “找不到模型/ONNX” 错误；确认加载路径日志指向新文件 |
| ONNX 兼容 | 导出尺寸/opset/输入输出与节点配置一致；TensorRT 转换日志无 unsupported op |
| 任务链路 | 分类器依赖检测 ROI；细检测依赖相机图与 `use_high_accuracy_detection=true`；CenterPoint 依赖点云预处理与正确类别映射 |
| 精度对比 | 同一段未参与训练的 rosbag/实车数据比较 mAP/召回/混淆矩阵，分场景（白天/夜间/逆光/距离） |
| 性能 | 端到端延迟、FPS/Hz、GPU 显存/温度与 CPU 占用；是否拖慢规划/控制时延 |
| 回滚 | 恢复备份后能正常启动；保留本次模型版本与数据/配置记录 |

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 把 ONNX 直接放 `~/autoware_data/` 顶层 | 2.0.0 的 `ml_models` 按模型/变体组织，`data_path` 默认是 `~/autoware_data/ml_models`，只读新布局 |
| 把分类器训练图直接用整幅街景 | 分类器吃红绿灯 ROI；整幅图应交给细检测/整图检测器，二者不要互相替代 |
| 用自己的数据训练却不改类别映射 | 类别顺序/预定义必须与包 README、ONNX 输出和节点后处理一致，否则类别整体错位 |
| 只追求训练集/测试集高准确率 | 官方高准确率来自特定数据；换国家灯型、相机、曝光、天气后必须用自己的独立数据评估 |
| 把 CenterPoint 的 VOC/YOLOX 数据流程混用 | CenterPoint 用 TIER IV 风格 3D 标注与 mmdetection3d；YOLOX 用 VOC/COCO 2D 标注 |
| 训练时改了点云范围/体素却不改部署配置 | 训练预处理与节点推理配置不匹配会严重掉点；改关键预处理需重训或重新验证 |
| 无 CUDA 也要跑默认高精度管线 | 默认 CNN/细检测依赖 TensorRT/CUDA；无 GPU 用 `clustering`、HSV 或关闭高精度检测，详见 [T8](/tutorials/dev-debug) |
| 以为 `artifacts` 重装不会动自训模型 | 重装会重新填充默认模型；自训模型需独立备份/目录并在部署时核对 |
| 不保留备份就开始替换 | 先备份 `ml_models`，保留 baseline 与回滚路径，再逐个模型替换验证 |

## 相关页面

- [教程总览与阅读地图](/tutorials/)
- [T6 实车集成：启动、调参与评测](/tutorials/integration/launch-tuning)
- [T8 开发与调试技巧](/tutorials/dev-debug)
- [T3 车辆/传感器模型与标定](/tutorials/integration/vehicle-sensor)
- [地图、模型与数据准备](/installation/artifacts)
- [规划仿真：车道行驶主流程](/simulation/planning/lane-driving)
- [Rosbag 回放仿真](/simulation/rosbag-replay)
- [启动与运行架构](/architecture/launch-runtime)

## 原始文档引用

- <https://docs.autoware.org/main/tutorials/training-machine-learning-models/training-models/>
- <https://github.com/autowarefoundation/autoware_universe/blob/main/perception/autoware_traffic_light_classifier/README.md>
- <https://github.com/autowarefoundation/mmdetection3d/blob/main/projects/AutowareCenterPoint/README.md>
- <https://autowarefoundation.github.io/autoware_universe/main/perception/autoware_lidar_centerpoint/>
- <https://github.com/autowarefoundation/autoware_universe/tree/main/perception/autoware_traffic_light_fine_detector/README.md>
- <https://github.com/Megvii-BaseDetection/YOLOX/blob/main/docs/train_custom_data.md>
- <https://autoware-files.s3.us-west-2.amazonaws.com/dataset/traffic_light_detection_sample_dataset.tar.gz>
- <https://docs.autoware.org/main/installation/autoware/source-installation/>

> 以上链接指向官方文档、官方仓库或样例数据；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档与包 README 为准。
