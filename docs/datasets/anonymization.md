---
title: 数据匿名化与共享
description: 使用 autoware_rosbag2_anonymizer 匿名化 ROS 2 bag 图像中的隐私目标：GroundingDINO、OpenCLIP、SAM 2、YOLO 四模型，安装与权重下载，validation.json prompts 与 config 配置，统一模型与 YOLO 两种用法，验证、排障与引用。
---

# 数据匿名化与共享

> **一句话定位**：在把 ROS 2 bag 分享给社区前，用 Autoware 的 `autoware_rosbag2_anonymizer` 模糊图像中的人脸、车牌或其他目标，再按官方流程向 Autoware 文档提交数据；本页覆盖安装、prompts/config、两种用法、验证与排障。

<div class="page-meta">
  <span>数据集 · 3 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 说出 `autoware_rosbag2_anonymizer` 组合的四个模型及各自作用，理解 unified pipeline 与 YOLO-only 流程的差别。
- 安装工具、下载预训练权重，并处理 MCAP 存储依赖与 Python 虚拟环境。
- 在 `validation.json` 中写 prompts / `should_inside`，并按用途选择 `config/` 下的配置文件。
- 使用 Option 1（统一模型直接匿名化）或 Option 2（创建数据集 → 人工补标 → 划分 → 训练 → YOLO 匿名化）。
- 运行 validation 评估结果，处理 CUDA OOM、处理慢、自定义消息类型等常见问题。
- 理解匿名化的边界：只模糊被识别的图像目标，不自动清除所有隐私/元数据/第三方权利风险。

## 本节精要

- 工具：[autoware_rosbag2_anonymizer](https://github.com/autowarefoundation/autoware_rosbag2_anonymizer)；输入含图像的 ROS 2 bag，输出模糊后的新 bag。
- 组合四个模型：**GroundingDINO**（开放词表目标检测，按文本 prompt 找人脸/车牌等）、**OpenCLIP**（验证检测结果语义是否匹配）、**SAM 2**（分割目标，支持 mask 或 bbox 模糊）、**YOLO**（`yolo11x_anonymizer.pt`；统一模型中的检测器，或训练自己的 YOLO 后单独使用）。
- prompts 定义在 `validation.json`：每条含 `prompt`（要模糊的目标）与 `should_inside`（目标应位于哪些父对象内）；例如车牌在 `car`/`bus` 内、人脸在 `person`/`human body` 内。
- 配置在 `config/`：`anonymize_with_unified_model.yaml`（Option 1）、`yolo_create_dataset.yaml`、`yolo_train.yaml`、`yolo_anonymize.yaml`（Option 2）与 `validation.yaml`（验证）。**仓库现有文件可能缺 key 或使用旧 key 名，官方要求按页面示例复制所需 key。**
- 回放含 Autoware/第三方自定义消息类型的 bag 时，运行工具前必须 source 对应工作空间（如 Autoware 的 `setup.bash`）。
- 常见环境问题：MCAP 需先 source ROS 2 再安装 `ros-$ROS_DISTRO-rosbag2-storage-mcap`；GPU 显存不足设置 `PYTORCH_CUDA_ALLOC_CONF=expandable_segments:True`；工具对每张图跑多个模型，处理慢是预期，可参考官方耗时/需求分析文档。
- 匿名化后可按官方指引向 `autoware-documentation` 提 issue/PR 分享数据；分享前仍要人工抽检与评估法律/机构合规要求。

## 1. 工具与四个模型

| 模型 | 在流程里的作用 | 备注 |
|---|---|---|
| **GroundingDINO** | 开放词表检测：按 prompt 找到 `license plate`、`human face` 等候选框 | 权重 `groundingdino_swinb_cogcoor.pth` + 配置 `GroundingDINO_SwinB.cfg.py` |
| **OpenCLIP** | 对检测结果做语义验证/过滤，减少误检 | 可设 `openclip.run: False` 关闭；默认 `ViT-B-32` + `laion2b_s34b_b79k` |
| **Segment Anything 2 (SAM 2)** | 把检测框分割成 mask，按 mask 或 bbox 做高斯模糊 | 权重 `sam2.1_hiera_small.pt`；配置 `configs/sam2.1/sam2.1_hiera_s.yaml` |
| **YOLO** | 统一模型：作为检测器之一；或训练自有 YOLO 后用于 YOLO-only 流程 | 预训练权重 `yolo11x_anonymizer.pt` + `yolo_config.yaml`；可换成自训模型 |

> `should_inside` 与 `iou_threshold`（默认 0.9）共同约束“检测到的 prompt 是否位于指定父对象内”：例如只模糊车内/车上的车牌，而不模糊街边广告里的类似文本。

## 2. 安装与模型下载

### 2.1 Clone 仓库

```bash
git clone https://github.com/autowarefoundation/autoware_rosbag2_anonymizer.git
cd autoware_rosbag2_anonymizer
```

### 2.2 下载预训练模型

```bash
wget https://dl.fbaipublicfiles.com/segment_anything_2/092824/sam2.1_hiera_small.pt

wget https://huggingface.co/ShilongLiu/GroundingDINO/resolve/main/GroundingDINO_SwinB.cfg.py
wget https://huggingface.co/ShilongLiu/GroundingDINO/resolve/main/groundingdino_swinb_cogcoor.pth

wget https://github.com/autowarefoundation/autoware_rosbag2_anonymizer/releases/download/v1.0.0/yolo11x_anonymizer.pt
wget https://github.com/autowarefoundation/autoware_rosbag2_anonymizer/releases/download/v1.0.0/yolo_config.yaml
```

把模型/配置放到你配置文件中 `config_path` / `checkpoint_path` / `model` 指向的位置；示例使用相对仓库根目录的 `./GroundingDINO_SwinB.cfg.py`、`./sam2.1_hiera_small.pt` 等路径，运行命令时注意当前目录。

### 2.3 MCAP 依赖（如使用 mcap）

> 警告：先安装 ROS 2 并 source 其 setup（如 `source /opt/ros/jazzy/setup.bash`），下面的命令需要 `$ROS_DISTRO` 变量。

```bash
source /opt/ros/$ROS_DISTRO/setup.bash
sudo apt install ros-$ROS_DISTRO-rosbag2-storage-mcap
```

### 2.4 Python 虚拟环境与安装工具

```bash
python3 -m venv .venv
. .venv/bin/activate

python3 -m pip install pip -U
python3 -m pip install .
```

> 运行含自定义消息（如 Autoware 消息）的 bag 时，要先 source 对应工作空间：
> `source /path/to/your/workspace/install/setup.bash`（例如 Autoware 工作空间）。

## 3. Prompts 与配置文件

### 3.1 `validation.json`：定义要模糊什么

在仓库的 `validation.json` 中配置 `prompts` 数组；每项是含 `prompt` 与 `should_inside` 的字典：`prompt` 是要检测并模糊的目标；`should_inside` 是目标必须位于其中的父对象提示列表，否则不模糊。

```json
{
  "prompts": [
    {
      "prompt": "license plate",
      "should_inside": ["car", "bus", "..."]
    },
    {
      "prompt": "human face",
      "should_inside": ["person", "human body", "..."]
    }
  ]
}
```

按你的场景增删 prompt（例如骑车人、行人、交通标志中的隐私信息）；prompt 语言/粒度会影响 GroundingDINO/OpenCLIP 结果，改完用 validation 或小 bag 抽查。

### 3.2 配置文件总览

官方提醒：仓库内现有 YAML **可能缺少 key 或使用旧 key 名**；请按下面用途与官方页面示例复制所需 key。

| 配置文件 | 用途 | 关键配置项 |
|---|---|---|
| `config/anonymize_with_unified_model.yaml` | Option 1：统一模型匿名化整个输入文件夹的 bag | `rosbag.input_bags_folder`、`output_bags_folder`、`output_save_compressed_image`、`output_storage_id`；GroundingDINO/OpenCLIP/YOLO/SAM 2 模型路径与阈值；`bbox_validation.iou_threshold`；`blur.region/kernel_size/sigma_x`；`debug` |
| `config/yolo_create_dataset.yaml` | Option 2 第 1 步：用统一模型从 bag 创建 YOLO 格式初始数据集 | `rosbag.input_bags_folder`；`dataset.output_dataset_folder`、`output_dataset_subsample_coefficient`（如 25）；GroundingDINO/OpenCLIP/YOLO/bbox_validation/debug |
| `config/yolo_train.yaml` | Option 2 第 4 步：训练 YOLO | `dataset.input_dataset_yaml`（第 3 步划分后生成的 data.yaml）；`yolo.epochs`（如 100）；`yolo.model`（如 `yolo11x.pt`） |
| `config/yolo_anonymize.yaml` | Option 2 第 5 步：用训练好的 YOLO 匿名化 | `rosbag.input_bag_path`、`output_bag_path`、压缩/存储设置；YOLO `model`/`config_path`/`confidence`；SAM 2 配置/权重；`blur`；`debug` |
| `config/validation.yaml` | 验证工具在 YOLO 格式数据集上的精度/召回/mAP | `dataset.input_dataset_yaml`、`max_samples`（-1 为全部）；GroundingDINO/OpenCLIP/YOLO/bbox_validation |

### 3.3 `anonymize_with_unified_model.yaml` 示例（官方 key）

```yaml
rosbag:
  input_bags_folder: "/path/to/input_bag_folder"
  output_bags_folder: "/path/to/output_folder"
  output_save_compressed_image: True
  output_storage_id: "sqlite3"   # 或 "mcap"

grounding_dino:
  config_path: "./GroundingDINO_SwinB.cfg.py"
  checkpoint_path: "./groundingdino_swinb_cogcoor.pth"
  box_threshold: 0.1
  text_threshold: 0.1
  nms_threshold: 0.1

segment_anything_2:
  model_cfg: "configs/sam2.1/sam2.1_hiera_s.yaml"
  checkpoint_path: "./sam2.1_hiera_small.pt"

openclip:
  run: True
  model_name: "ViT-B-32"
  pretrained_model: "laion2b_s34b_b79k"
  score_threshold: 0.7

yolo:
  model: "./yolo11x_anonymizer.pt"
  config_path: "./yolo_config.yaml"
  confidence: 0.15

bbox_validation:
  iou_threshold: 0.9

blur:
  region: "mask"       # 或 "bbox"
  kernel_size: 31
  sigma_x: 19

debug:
  show_on_image: True
  print_on_terminal: True
```

- `blur.region`：`mask` 按 SAM 2 分割 mask 模糊，形状更精确；`bbox` 直接模糊整个检测框，可能覆盖更多背景但更快/更保守。
- `bbox_validation.iou_threshold`：交集/并集超过阈值才认为目标位于 `should_inside` 的父对象内。
- `output_storage_id` 决定输出 bag 存储；若用 `mcap`，先完成第 2.3 节依赖安装。
- `debug` 打开时可看检测结果与终端输出；正式批处理前用小样本检查。

### 3.4 其他配置关键差异

- **`yolo_create_dataset.yaml`**：只有输入 `input_bags_folder`，输出到 `output_dataset_folder`；用 `output_dataset_subsample_coefficient`（如 25）抽帧降低人工标注量；`debug.show_on_image/print_on_terminal` 建议 `False` 批处理；没有 `blur` 段（此步只建数据集）。
- **`yolo_train.yaml`**：输入是第 3 步 `split-dataset` 后的 `data.yaml`；`yolo.model` 选 `yolo11x.pt`/`l`/`m`/`s`/`n` 作为基座，`epochs` 按数据量与资源设置（官方示例 100）。
- **`yolo_anonymize.yaml`**：`rosbag.input_bag_path` 是**单个** bag 文件（`.mcap` 或 sqlite3），输出 `output_bag_path`；包含 SAM 2 与 blur/debug，YOLO 部分用 `path/to/yolo/model` 与 data.yaml；官方说明为了更好效果，可以把自训 YOLO 模型放回 Option 1 统一模型里用。
- **`validation.yaml`**：评测统一模型/YOLO 在 YOLO 格式数据集上的 precision、recall、mAP；`max_samples: -1` 表示用全部样本。

## 4. 两种匿名化用法

### 4.1 Option 1：统一模型直接匿名化

适合没有现成自训 YOLO、想直接处理整个输入文件夹的场景。配置 `config/anonymize_with_unified_model.yaml` 后运行（确保已激活 venv、source ROS 2 与自定义工作空间）：

```bash
python3 main.py config/anonymize_with_unified_model.yaml --anonymize_with_unified_model
```

工具会对 `input_bags_folder` 中每个 bag 的图像做四模型组合检测/验证/分割/模糊，并输出到 `output_bags_folder`。输出为新的 bag 文件，原 bag 不被修改。

### 4.2 Option 2：用自训 YOLO 匿名化

当预训练 YOLO 在你的场景有漏检，或需要更轻量的纯 YOLO 运行流程时使用。

**Step 1：用统一模型创建初始数据集**

配置 `config/yolo_create_dataset.yaml` 后：

```bash
python3 main.py config/yolo_create_dataset.yaml --yolo_create_dataset
```

可提供多个 ROS 2 bag 作为输入；工具生成 YOLO 格式数据集，但可能漏掉一些标签。

**Step 2：人工补齐漏标**

用 [label-studio](https://github.com/HumanSignal/label-studio) 或 [Roboflow](https://roboflow.com/)（免费版可用）等工具补齐漏标；不要跳过人工复核，否则训练会把漏标当背景。

**Step 3：划分训练/验证集**

```bash
autoware-rosbag2-anonymizer-split-dataset /path/to/dataset/folder
```

划分后得到 `data.yaml`，填到后续训练/验证配置中。

**Step 4：训练 YOLO**

配置 `config/yolo_train.yaml` 后：

```bash
python3 main.py config/yolo_train.yaml --yolo_train
```

**Step 5：用训练好的 YOLO 匿名化图像**

配置 `config/yolo_anonymize.yaml` 后：

```bash
python3 main.py config/yolo_anonymize.yaml --yolo_anonymize
```

> 官方建议：为获得更好效果，可以把训练好的 YOLO 模型用于 Option 1 的统一模型（替换 `yolo.model` 并配套 `config_path`），而不是只用 YOLO + SAM 2。

## 5. 验证工具与结果

在 YOLO 格式数据集上验证统一模型的 precision / recall / mAP：

```bash
# 配置 config/validation.yaml 后运行
python3 main.py config/validation.yaml --validation
```

- 验证配置包含数据集 `input_dataset_yaml`、`max_samples` 及 GroundingDINO/OpenCLIP/YOLO/bbox_validation 参数；结果与作者实测指标见工具仓库的 [validation.md](https://github.com/autowarefoundation/autoware_rosbag2_anonymizer/blob/main/docs/validation.md)。
- 注意：工具无法保证 100% 检出所有隐私目标；validation 指标也不能替代对实际输出 bag 的人工抽检，尤其是远距离、遮挡、夜间与高反光车牌。

## 6. 排障

| 问题 | 原因与处理 |
|---|---|
| `torch.OutOfMemoryError: CUDA out of memory` | GPU 显存不足。官方建议设置 `export PYTORCH_CUDA_ALLOC_CONF=expandable_segments:True` 后重试；仍不够则减小 batch/分辨率或换更大显存 GPU；各模型显存需求见仓库 `docs/time_and_requirent_analysis.md` |
| 处理速度很慢 | 每张图会跑 GroundingDINO、OpenCLIP、YOLO 与 SAM 2 多个模型，耗时长属正常；参考官方 time/requirement 分析评估硬件需求；可用小样本先验证配置 |
| 输出在预期位置找不到 / 配置不生效 | 检查 `config/` 文件名与命令一致；官方提醒仓库配置可能缺 key/旧 key 名，按页面示例补齐；确认当前工作目录与相对模型路径 |
| MCAP 读取失败 | 先 `source /opt/ros/$ROS_DISTRO/setup.bash` 再 `sudo apt install ros-$ROS_DISTRO-rosbag2-storage-mcap`；`output_storage_id` 与输入格式要匹配 |
| 自定义消息 bag 无法读取/回放 | 先 source 包含这些消息的工作空间（例如 Autoware `install/setup.bash`）再运行工具 |
| `openclip` 验证误删目标/框选不到 | 调整 `openclip.score_threshold`、GroundingDINO/YOLO 阈值、prompt 与 `should_inside`；用 validation 或手工小样本比较 mask/bbox 两种 blur 方式 |
| 明明 prompt 正确但漏模糊 | 先确认目标是否被 `should_inside`/`iou_threshold` 过滤；再考虑训练自训 YOLO（Option 2）或调整阈值与 prompt |

## 7. 共享匿名化数据与引用

### 7.1 分享前检查

1. 用上面的 validation 或逐帧抽查确认人脸/车牌等目标已模糊，边界框外无残留可识别信息。
2. 检查其他传感器/元数据：匿名化工具处理的是图像目标，**不等同于全面脱敏**；轨迹、时间、地点、音频（如存在）、文件元数据与其他传感器仍可能泄露隐私。
3. 确认你有权共享原始数据，并遵守提供方条款、机构审查与适用法律；不要分享未经授权的第三方数据。
4. 按官方说明，向 [Autoware Documentation 仓库](https://github.com/autowarefoundation/autoware-documentation) 创建 issue 和 pull request 分享匿名化数据。

### 7.2 引用

如果使用该工具/模型，官方页面列出以下引用：

```bibtex
@article{liu2023grounding,
  title={Grounding dino: Marrying dino with grounded pre-training for open-set object detection},
  author={Liu, Shilong and Zeng, Zhaoyang and Ren, Tianhe and Li, Feng and Zhang, Hao and Yang, Jie and Li, Chunyuan and Yang, Jianwei and Su, Hang and Zhu, Jun and others},
  journal={arXiv preprint arXiv:2303.05499},
  year={2023}
}

@article{kirillov2023segany,
  title={Segment Anything},
  author={Kirillov, Alexander and Mintun, Eric and Ravi, Nikhila and Mao, Hanzi and Rolland, Chloe and Gustafson, Laura and Xiao, Tete and Whitehead, Spencer and Berg, Alexander C. and Lo, Wan-Yen and Doll{\'a}r, Piotr and Girshick, Ross},
  journal={arXiv:2304.02643},
  year={2023}
}

@software{ilharco_gabriel_2021_5143773,
  author = {Ilharco, Gabriel and Wortsman, Mitchell and Wightman, Ross and Gordon, Cade and Carlini, Nicholas and Taori, Rohan and Dave, Achal and Shankar, Vaishaal and Namkoong, Hongseok and Miller, Alexander and Hajishirzi, Hannaneh and Farhadi, Ali and Schmidt, Ludwig},
  title = {OpenCLIP},
  month = jul,
  year = 2021,
  note = {If you use this software, please cite it as below.},
  publisher = {Zenodo},
  version = {0.1},
  doi = {10.5281/zenodo.5143773},
  url = {https://doi.org/10.5281/zenodo.5143773}
}
```

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 不 source ROS 2 就安装 mcap/运行工具 | 先 source `/opt/ros/$ROS_DISTRO/setup.bash`；含自定义消息的 bag 还需 source 对应工作空间，如 Autoware workspace |
| 直接相信仓库旧版 config，不补官方示例的 key | 官方明确仓库现有配置可能缺 key 或旧 key 名；按页面示例复制 key，并检查当前工作目录/模型路径 |
| 把 `should_inside` 当可选项随便填 | 它决定目标必须在哪个父对象内才被模糊；填错会导致该模糊的没模糊或把背景文字误模糊 |
| 跳过 Option 2 的人工补标 | 初始数据集有漏标；不补齐就训练会让模型学到错误背景，匿名化效果更差 |
| 只用自训 YOLO + SAM 2 就以为效果最好 | 官方建议把自训 YOLO 放回 Option 1 统一模型以获得更好结果 |
| CUDA OOM 只重试不加环境变量 | 先 `export PYTORCH_CUDA_ALLOC_CONF=expandable_segments:True`；仍不行则降低负载/换卡 |
| 认为匿名化等于完全脱敏 | 只模糊检测到的图像目标；不自动清除轨迹、元数据、第三方数据权利等风险，需人工复核与合规评估 |
| 直接分享别人数据集再分发 | 先核对原始数据条款与授权；本站不镜像数据，也不提供法律意见 |

## 相关页面

- [首页总览](/)
- [D1 数据集总览与使用方式](/datasets/)
- [D2 数据集详解与下载](/datasets/catalog)
- 本页：数据匿名化与共享
- [Rosbag 回放仿真](/simulation/rosbag-replay)
- [T8 开发与调试技巧](/tutorials/dev-debug)
- [安装总览与路线选择](/installation/)

## 原始文档引用

- <https://docs.autoware.org/main/datasets/data-anonymization/>
- <https://docs.autoware.org/main/datasets/>
- <https://github.com/autowarefoundation/autoware_rosbag2_anonymizer>
- <https://github.com/autowarefoundation/autoware_rosbag2_anonymizer/blob/main/docs/validation.md>
- <https://github.com/autowarefoundation/autoware_rosbag2_anonymizer/blob/main/docs/time_and_requirent_analysis.md>
- <https://github.com/autowarefoundation/autoware-documentation>

> 以上链接指向官方文档或官方仓库；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
