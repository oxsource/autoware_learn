---
title: 术语速查表
description: Autoware / ROS 2 中英术语速查表：133 条术语分 8 组（ROS 2 基础、架构与仓库、组件与算法、安装与工具、仿真、实车集成、数据与模型、参考设计与指标），支持关键词搜索、分组筛选与相关页面跳转。
---

# 术语速查表

> **一句话定位**：读 Autoware 文档时遇到缩写、组件名或参考设计术语，先在这里按主题或关键词查中文解释，并跳到相关页面看上下文；它是学习词典，不是官方规范定义。

<div class="page-meta">
  <span>知识索引 · 5 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 用中文名、英文名或解释里的关键词搜索术语，并用 8 个主题分组缩小范围。
- 分清容易混淆的概念：Core/Universe/Index、Generator/Selector、AD API/组件接口/局部接口、NDT/EKF、MRM/AEB、ODD/TRL、PoV/LSA、rosbag/MCAP 等。
- 从术语卡片跳转到相关页面，结合“本节精要”与官方引用看完整上下文。
- 知道术语解释的边界：学习整理可能与官方定义/标准表述有差异，规范定义以官方文档与标准为准。

## 本节精要

- 术语表当前收录 **133 条**术语，分 **8 组**：
  - **ROS 2 基础**（24 条）：ROS 2、Humble/Jazzy、DDS、RMW、QoS、Topic/Service/Action、launch、rosbag2、MCAP、tf2、RViz、colcon、rosdep、vcstool 等。
  - **架构与仓库**（20 条）：Core/Universe/Index、microautonomy、Generator/Selector、AD API、组件接口、局部接口、`.repos`、Autoware Index、元仓库等。
  - **组件与算法**（19 条）：Sensing、Map、Localization、Perception、Planning、Control、Vehicle Interface、Lanelet2、PCD、NDT、EKF、MRM、AEB 等。
  - **安装与工具**（17 条）：Docker、Ansible、artifacts、demo_artifacts、ccache、Autoware Tools、Launch GUI、CUDA/TensorRT 等。
  - **仿真**（9 条）：planning simulator、logging simulator、e2e simulator、AWSIM、Rosbag replay、Scenario Simulator、Driving Log Replayer、Initial/Goal pose 等。
  - **实车集成**（17 条）：vehicle_info、sensor kit、individual_params、标定、Ackermann、差速、Type A/B、raw_vehicle_cmd_converter 等。
  - **数据与模型**（12 条）：ONNX、CenterPoint、YOLOX、mmdeploy、mmpretrain、mmdetection3d、匿名化、prompt 等。
  - **参考设计与指标**（15 条）：Reference Design、Deployment Profile、TRL、ODD、PoV、LSA、Off-road、RoboRacer、GoKart、ITRI Bus、AutoSDV、E2E 等。
- 交互：**搜索**同时匹配英文术语、中文名与解释；**分组 chip** 切换主题；**重置筛选**清空条件；带“相关页面”的卡片可直接跳到已发布页面。
- 推荐用法：读页面遇到术语先查词条确认含义 → 点“相关页面”看上下文与命令 → 需要权威定义/版本变化时回官方引用核对。

## 1. 术语表

<GlossaryTable />

### 1.1 搜索与筛选技巧

| 场景 | 建议 |
|---|---|
| 只知道英文缩写 | 直接输入英文（如 `NDT`、`MRM`、`ODD`、`MCAP`）；搜索不区分大小写 |
| 只知道中文说法 | 输入中文关键词（如 `标定`、`线控`、`地图分片`、`端到端`） |
| 想成组复习 | 点上方分组 chip，如“实车集成”或“参考设计与指标”，只看该主题 |
| 想找相关页面入口 | 优先看带“相关页面 →”的卡片；没有链接的术语通常是通用概念或社区/流程词 |
| 搜不到 | 尝试更短的关键词（如只搜 `Lane`），或用 [K1 知识图谱](/knowledge/) 搜页面摘要、用 [K3 官方索引](/knowledge/official-index) 找官方栏目 |

### 1.2 易混术语速记

| 术语对 | 一句话区分 |
|---|---|
| **Core vs Universe vs Index** | Core 是 AWF 质量基线；Universe 依赖 Core 提供更广功能；Index 是社区扩展包注册表 |
| **Generator vs Selector** | Generator 生成候选轨迹（2.0.0 通过 `planning_setting` 选一个）；Selector 负责评估挑选，**2.0.0 尚未启用** |
| **AD API vs 组件接口 vs 局部接口** | AD API 面向外部应用/操作员；组件接口用于模块间；局部接口限于组件内部节点 |
| **NDT vs EKF** | NDT Scan Matcher 做点云配准得位姿；EKF Localizer 融合位姿/里程计/IMU 等估计状态 |
| **MRM vs AEB** | MRM 是失效后最小风险机动策略框架；AEB 是自动紧急制动功能，属于具体安全行为之一 |
| **PoV vs LSA vs Off-road** | PoV 面向私家车/高速；LSA 面向室内外低速平台；Off-road 面向非铺装越野（无图 + AI/E2E） |
| **ODD vs TRL** | ODD 描述系统设计运行条件；TRL 描述系统技术成熟度等级 |
| **rosbag2 vs MCAP** | rosbag2 是 ROS 2 录包/回放工具与格式体系；MCAP 是其中一种存储格式（另有 sqlite3） |
| **planning vs logging vs e2e simulator** | 规划仿真用简单规划模拟器；logging simulator 回放真实 bag；e2e simulator 接数字孪生（如 AWSIM） |
| **individual_params vs sensor description** | 2.0.0 不再使用 `individual_params` 包，标定文件放 `<sensor_model>_description/config/` |

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 把术语表解释当官方规范定义 | 本站是学习整理，解释只能帮助理解；正式接口/消息/标准定义以官方文档与标准为准 |
| 把相似缩写当成同一回事 | 如 NDT 与 EKF、MRM 与 AEB、Core 与 Universe；先看“易混速记”与相关页面 |
| 认为术语数量固定不变 | 术语表会随新页面与反馈补充；卡片顶部与分组计数是当前数量 |
| 读到一个术语就死记定义 | 点“相关页面”看它在数据流/命令中的使用，理解比背定义更可靠 |
| 搜不到就以为本站没有相关内容 | 试试更短关键词、切换分组，或从 K1 图谱/K3 官方索引定位 |
| 把带链接术语当“必须先读的页面” | 链接只是扩展阅读入口；先理解当前页面上下文即可 |

## 相关页面

- [首页总览](/)
- [K1 知识图谱与六方向精要](/knowledge/)
- [K2 学习路线](/knowledge/roadmap)
- [K3 官方文档全景索引](/knowledge/official-index)
- 本页：术语速查表
- [K5 命令与场景速查卡](/knowledge/cheatsheet)
- [架构总览](/architecture/)
- [仿真总览与选型](/simulation/)
- [教程总览与阅读地图](/tutorials/)
- [参考设计总览与选型](/reference-design/)
- [数据集总览与使用方式](/datasets/)

## 原始文档引用

- <https://docs.autoware.org/main/>
- <https://docs.autoware.org/main/design/autoware-concepts/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/>
- <https://docs.autoware.org/main/reference-design/>
- <https://docs.autoware.org/main/simulation/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
