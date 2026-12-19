---
title: 参考设计指南与示例平台
description: Autoware 参考设计指南对比：PoV（Vision Pilot → Vision Drive）、LSA 低速自动驾驶、Off-road 无图 AI/E2E、Racing robots（RoboRacer/GoKart），以及 ITRI Bus、AutoSDV、Delivery vehicle 示例平台与 LSA 五种配置。
---

# 参考设计指南与示例平台

> **一句话定位**：先按场景选指南——私家车/高速看 PoV，室内外低速看 LSA，非铺装看 Off-road，竞速/教育看 Racing robots；再看 ITRI Bus、AutoSDV、Delivery vehicle 与 LSA 五种配置如何把指南落到具体硬件和性能目标。

<div class="page-meta">
  <span>参考设计 · 3 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 比较 PoV、LSA、Off-road 与 Racing robots 四类指南的目标场景、成熟度与关键特征。
- 解释 PoV 的 Vision Pilot → Vision Drive 路线，以及 Off-road 的无图/AI 路线意味着什么。
- 描述 RoboRacer 与 GoKart 的定位、典型硬件与软件版本差异（注意旧版 ROS 与 2.0.0 平台的区别）。
- 说出 ITRI Bus、AutoSDV、Delivery vehicle 各自是什么、处于什么阶段、典型传感器/计算与用途。
- 用 LSA 的五种配置（Campus / Indoor / High-Performance / Budget / Compact）理解“同一指南下如何按 ECU、LiDAR、定位与 ODD 取舍”。
- 避开“指南是逐步教程”“所有平台都能直接量产”“旧版竞速软件等于 2.0.0”等误区。

## 本节精要

- 四类主指南：**PoV**（私有车/高速，模块化 TRL-6 指南，从单相机 Vision Pilot L2+/2++ 逐步扩展到多传感器 Vision Drive L4）、**LSA**（室内外低速平台：停车场机器人、接驳车、小型车；灵活底盘/硬件/中间件与评测）、**Off-road**（TRL-6 越野/非铺装，使用端到端基础模型，无参考底盘，很多章节未完成）、**Racing robots**（RoboRacer 室内竞速 + GoKart 室外竞速/开发，TRL-6）。
- 指南共同覆盖：**传感器、ECU、执行器、软件栈、ODD 定义、评测与测试**；它们帮助选型，**不强制特定车架**，也不是按步骤照做的安装教程。
- **PoV** 的路线是分阶段的：单相机 **Vision Pilot**（SAE L2+/2++）→ 多传感器配置 → **Vision Drive**（目标 L4）；强调 End-to-End 机器学习管线。
- **Off-road** 用端到端基础模型、无地图、AI 赋能；官方明确不少章节尚未写完，适合研究/探索而非成熟量产参考。
- **Racing robots**：RoboRacer（曾名 F1TENTH）是 1/10 自主竞速车，可用于赛道避障与“边跑边建图”的 SLAM 开发；GoKart 是室外竞速/开发平台（官方 GoKart 文档称 1/3 比例开发平台，TopKart 底盘，含线控油门/转向/制动）。两者官方历史指南分别基于较旧 ROS 2（Galactic/Foxy）或 ROS 2 Humble；Autoware 2.0.0 支持 Humble/Jazzy，不能把旧指南当作 2.0.0 直接安装步骤。
- **示例平台/概念**：ITRI Bus（台湾工研院 Bus ODD 项目，Autoware Universe 架构，公共道路巴士演示，硬件细节未公开）；AutoSDV（台湾大学 NEWSLab 的 1/10 教育研究平台，多种 LiDAR/5G 配置，基于 Autoware 2025.02）；Delivery vehicle AW1（2024-12 概念，仅私有园区，对称车身 + 四轮转向/蟹行，尚未选定线控/相机/GNSS-IMU 具体型号）。
- **LSA 五种参考配置**：Campus（AGX Orin 32/64GB + Ouster OS1-64 + RTK GNSS）、Indoor（AGX Orin + OSDome + LiDAR SLAM/标记，无 GNSS）、High-Performance（x86 + RTX 4090 + OS2 + OSDome + GNSS/SLAM 融合）、Budget（Orin NX 16GB + OS0-32 + 单 GNSS）、Compact（Orin Nano/NX + OSDome + 相机 SLAM）。

## 1. 主指南对比

<div class="rd-grid">
  <div class="rd-card" style="--rd-color:#3f2ee3">
    <span class="rd-pill">PoV · Privately Owned Vehicles</span>
    <h3>私家车 / 高速公路</h3>
    <p>TRL-6 模块化设计指南，目标是用 Autoware 构建私家车。定义传感器、ECU、执行器与软件栈选择，ODD 定义及评测测试；不强制特定车辆底盘。</p>
    <ul>
      <li>路线：单相机 <strong>Vision Pilot</strong>（SAE L2+/2++）→ 多传感器 → <strong>Vision Drive</strong>（L4）</li>
      <li>关键特征：端到端机器学习管线；高速/铺装路面、GPS 可用、RTK GNSS</li>
      <li>外部文档：<a href="https://autowarefoundation.github.io/autoware.pov-reference-design-docs/main/">PoV Reference Design Docs</a></li>
    </ul>
  </div>
  <div class="rd-card" style="--rd-color:#0891b2">
    <span class="rd-pill">LSA · Low Speed Autonomy</span>
    <h3>室内外低速平台</h3>
    <p>TRL-6 低速自动驾驶设计指南，面向停车场机器人、接驳车、小型车等；同时支持室内与室外用例，底盘与硬件配置灵活。</p>
    <ul>
      <li>覆盖 ECU/传感器/执行器、软件与中间件选择、可选自定义工作流、评测与测试</li>
      <li>定位：室外 Campus 用 RTK GNSS；Indoor 用 LiDAR SLAM + markers；Compact 用相机 SLAM</li>
      <li>外部文档：<a href="https://autowarefoundation.github.io/LSA-reference-design-docs/main/">LSA Reference Design Docs</a></li>
    </ul>
  </div>
  <div class="rd-card" style="--rd-color:#d97706">
    <span class="rd-pill">Off-road Autonomy</span>
    <h3>非铺装 / 越野</h3>
    <p>TRL-6 越野车辆设计指南，使用端到端基础模型；覆盖 ODD 定义、传感器/执行器、ECU 软件部署、评测与测试，不定义参考底盘。</p>
    <ul>
      <li>关键特征：无地图、AI 赋能、单一 GNSS；面向竞速/教育/研究等非铺装场景</li>
      <li>成熟度提醒：官方说明许多章节尚未写完，使用前先核对最新页面</li>
      <li>外部文档：<a href="https://autowarefoundation.github.io/autoware.orv-reference-design-docs/main/">Off-road Reference Design Docs</a></li>
    </ul>
  </div>
  <div class="rd-card" style="--rd-color:#7c3aed">
    <span class="rd-pill">Racing robots</span>
    <h3>RoboRacer 与 GoKart</h3>
    <p>面向竞速与教育的 1/10–1/3 比例小车，TRL-6。RoboRacer 面向室内赛道；GoKart 是室外卡丁车平台，四问树中没有单独分支。</p>
    <ul>
      <li>RoboRacer 场景：赛道无碰撞行驶；研究中可做行驶中建图 SLAM 并跑完整圈</li>
      <li>GoKart：TopKart 底盘、线控油门/转向/制动、Ouster/Velodyne、OAK-D、RTK GNSS、Adafruit IMU</li>
      <li>版本提醒：官方历史集成使用 ROS 2 Galactic/Foxy 与旧 Autoware 分支；2.0.0 主线是 Humble/Jazzy</li>
    </ul>
  </div>
</div>

| 指南 | 目标用户 / 场景 | 成熟度定位 | 定位/地图倾向 | 主要产出 |
|---|---|---|---|---|
| **PoV** | 私家车、高速/城市出行，希望分阶段上量 | TRL-6 指南 | RTK GNSS；从单相机扩展到多传感器；端到端 ML | 选型框架、ODD、评测测试与路线图 |
| **LSA** | 停车场机器人、园区接驳、小型低速车 | TRL-6 指南 | 室外 RTK GNSS / 室内 LiDAR SLAM + markers / 小尺寸相机 SLAM | 室内外硬件与软件配置、评测、可选定制流程 |
| **Off-road** | 非铺装、竞速/教育/研究 | TRL-6 指南（部分未完） | 无地图、单 GNSS、端到端基础模型 | ODD、传感器/执行器、ECU 部署与评测方向 |
| **Racing robots** | 赛道竞速、教育、SLAM/控制研究 | TRL-6 平台 | 室内 RoboRacer 不依赖定位；室外 GoKart 用 RTK GNSS | 小车平台选型、硬件清单、开发工作流 |

### 1.1 怎么选：场景 → 指南

| 你的场景 | 先看 | 原因 |
|---|---|---|
| 私家车、希望从 L2++ 逐步演进到 L4 | PoV | 唯一明确给出 Vision Pilot → Vision Drive 渐进路线的指南 |
| 校园/园区接驳、停车场/室内外低速小车 | LSA | 覆盖室内外、多种 ECU/传感器取舍与校园真实案例 |
| 非铺装、无图、端到端研究 | Off-road | 以基础模型/无地图为核心，但注意文档仍在完善 |
| 赛道竞速、控制/SLAM 教学 | RoboRacer 或 GoKart | 比例车成本低、迭代快；按室内/室外与比例选择 |
| 固定路线接驳车/巴士 | Bus ODD（ITRI Bus 示例）+ LSA | Bus 示例来自 LSA 校园配置；ITRI 展示了公共道路巴士项目 |
| 私有园区货运 | Delivery vehicle 概念 + LSA | AW1 是概念设计，能提供需求与电子电气架构参考，但未量产定型 |

## 2. PoV 指南：从 Vision Pilot 到 Vision Drive

- **Vision Pilot**：从单相机出发的私有车方案，目标 SAE **L2+/2++**，适合先建立可规模化的端到端感知/规划管线，再逐步增加传感器与冗余。
- **Vision Drive**：在多传感器（相机、LiDAR、雷达等）与更多算力/冗余基础上目标 **L4**；仍沿用模块化指南框架（传感器/ECU/执行器/软件栈/ODD/评测）。
- 指南还提供 ODD 定义、评测与测试指引；具体传感器与 ECU 选择需结合你的车辆、法规与预算，不能直接照搬某一台样车。
- 官方把 [Vision Pilot](https://github.com/autowarefoundation/vision_pilot) 列为 Autoware Index 标记的 Reference Design 之一；想复现可从该仓库与 PoV 文档入口开始。

> 注意：PoV 是 TRL-6 **设计指南**，不是“装完 Autoware 就达到 L2+/L4”的声明；自动驾驶等级取决于完整系统、ODD、验证与法规。

## 3. Off-road 指南与 Racing robots

### 3.1 Off-road

- 面向 TRL-6 非铺装/越野车辆；采用**端到端基础模型**（foundation model）与无地图路线，车辆通常配单一 GNSS（有 GPS 环境）。
- 指南包含 ODD 定义、传感器与执行器、ECU 上软件部署、评测与测试；**不规定参考底盘**。
- 目前很多章节尚未撰写；可用作研究方向与早期设计输入，但不要把缺失细节自行当成官方结论。

### 3.2 RoboRacer（原 F1TENTH）

- 定位：1/10 比例自主竞速车，用于竞速与教育；最简单的用例是在赛道无碰撞行驶，也可开发 SLAM 在行驶中建图并完成圈速。
- 硬件（官方页面示例）：Traxxas Slash 4x4 Premium 或 4x4 底盘、VESC 6 MK III 电调；LiDAR 选 Hokuyo UTM-30LX 或 Hokuyo 10LX；可选相机 ZED 2 或 Intel RealSense；计算用 NVIDIA Jetson Xavier NX（旧 TX2 已弃用），配 USB Hub。
- 历史软件集成：Ubuntu 20.04 + ROS 2 Galactic + JetPack 5.1.1 + Autoware `galactic` 分支 / `f1tenth_galactic` Universe 分支 + SLAM Toolbox；仿真器 `f1tenth_gym`。官方注明该集成老于 Autoware 2.0.0，ROS 2 Galactic 已于 2022 EOL；**RoboRacer 驱动栈现在使用 ROS 2 Humble**，搭建 2.0.0 平台需按 Humble/Jazzy 重新适配。
- 参考资源：RoboRacer 官网、Build Documentation、Course Kit、Autoware Installation on RoboRacer。

### 3.3 GoKart

- 定位：室外 1/3 比例自动驾驶开发平台，面向教育、竞速、PoC；官方明确不是 Q&A 或逐步教程，而是硬件/软件选型指南。
- 底盘：TopKart（BOM 与购买链接见官方文档）；线控包含油门线控、上下转向线控、制动线控；主控放后架。
- 传感器：LiDAR 可选 Ouster OS1 或 Velodyne Velarray M1600；相机 **OAK-D**；GNSS 为 **Septentrio RTK-GNSS**；IMU 为 **Adafruit 9-DoF**。
- 计算：带 NVIDIA GPU 的 x86 笔记本 + STM32 Nucleo 微控制器（Nucleo L432KC、Nucleo F439ZI）；传感器/微控制器通过以太网、USB、USB-TTL 连接计算机。
- 官方 Code：ROS 2 Foxy/Humble 的 pure pursuit 分支与 STM32 控制代码；2.0.0 支持 Humble/Jazzy，使用旧分支时注意 ROS 版本兼容。

## 4. 示例平台：ITRI Bus、AutoSDV、Delivery vehicle

<div class="rd-grid three">
  <div class="rd-example" style="--rd-color:#3f2ee3">
    <span class="rd-pill">公共道路巴士 · 原型/项目</span>
    <h3>ITRI Bus</h3>
    <p>台湾工业技术研究院（ITRI）的自动驾驶巴士，属于 Autoware Foundation 的 Bus ODD 项目两个车辆之一（另一个是 Leo Drive 校园服务车辆）。2022 年选择 Autoware Universe 架构。</p>
    <ul>
      <li>用途：教育、Bus 场景；自动化等级表勾选 L0–L2</li>
      <li>进展：2022 架构实现；2023 完成最终集成测试并录制台湾公共道路 Bus ODD 演示视频；用 Lanelet2 场景在场景仿真器与 AWSIM 测试</li>
      <li>硬件保密：未公开底盘、传感器、计算平台或软件配置；传感器数据可参考 Leo Drive ISUZU 数据集</li>
      <li>参考价值：了解公共道路巴士项目如何组织 ODD/集成/仿真测试，而非照抄硬件</li>
    </ul>
  </div>
  <div class="rd-example" style="--rd-color:#0891b2">
    <span class="rd-pill">1/10 教育研究平台</span>
    <h3>AutoSDV</h3>
    <p>台湾大学 NEWSLab 的 Autoware Software-Defined Vehicle 项目：约 1/10 比例、面向教育研究机构的低成本自动驾驶平台，从硬件规格到软件实现完整开放。</p>
    <ul>
      <li>平台配置：Base（纯视觉）、360° LiDAR（Velodyne VLP-32C，100 m）、Solid-State（Seyond Robin-W，120°×25°/150 m）、Connected（加 5G）</li>
      <li>核心硬件：Tekno TKR9500 底盘、Jetson AGX Orin 64GB、1TB NVMe、ZED X Mini 双目相机、MPU9250 9 轴 IMU、无刷电机 4274/1500kv；续航约 40 分钟</li>
      <li>软件：Autoware 2025.02（AutoSDV v0.1.0）、JetPack 6.0、ROS 2 Humble；develop 分支 v0.2.0 用 Autoware 1.5.0 与 JetPack 6.2.2+</li>
      <li>注意：不是 Autoware 2.0.0 版本；参考其硬件集成与教学资源，不要直接套用旧版本</li>
    </ul>
  </div>
  <div class="rd-example" style="--rd-color:#d97706">
    <span class="rd-pill">概念原型 · 尚未定型</span>
    <h3>Delivery vehicle（AW1）</h3>
    <p>Autoware AW1 是 2024-12 的私有园区自动配送车概念，不是成品；定义了车辆、电子电气与示例传感器，但尚未选定线控、相机、GNSS/IMU 具体方案。</p>
    <ul>
      <li>车辆：尺寸 3500×1900×2350–2660 mm、轴距 2800 mm；对称车身、四轮转向 + 蟹行、可变高度、自动侧货门、HVAC、快换电池</li>
      <li>性能：最高 20 km/h、4 个轮毂电机各 22 kW、轮端扭矩 840 Nm、载重 1000 kg、96 V / 23 kWh 电池</li>
      <li>传感器示例：1 LiDAR（VLP-16 或 Ouster OS0）、3 相机、1 短距雷达、1 GPS/IMU；5G/BLE/Wi-Fi、外部屏、AVAS</li>
      <li>电子电气：NXP S32G3 网关（如 GOLDBOX 3）、Advantech MIC-733-AO（Jetson AGX Orin）自动驾驶计算、ADLINK SP2-IMX8 信息娱乐屏、每轮电机控制器与转向/制动/BMS 等控制模块</li>
      <li>进度：概念计划 8 个月首台原型，后续 4–5 个月 4 台预量产、再 4 个月 5 台；时间表可能随细节调整</li>
    </ul>
  </div>
</div>

## 5. LSA 五种参考配置

官方 LSA 指南按 ECU、主 LiDAR、相机、GNSS、定位与性能目标给出五种配置；ODD 场景 ID（如 `LSA-CAM-0001`）来自 LSA 室外 ODD 定义，具体覆盖以 LSA 指南为准。

| 配置 | 适用环境 | ECU | 主 LiDAR | 相机 / GNSS | 定位 | 性能/限制要点 |
|---|---|---|---|---|---|---|
| **Campus** | 室外铺装、有行人互动 | AGX Orin 32/64GB（最高 275 TOPS、15–60 W） | Ouster OS1-64（120 m，64 线） | 2–4 广角相机；双天线 RTK GNSS + IMU | RTK GNSS | 目标：LiDAR 检测 10 Hz、相机 15 Hz、规划 10 Hz、控制 50 Hz、端到端 <200 ms、ECU <50 W；ODD 约 `LSA-CAM-0001`–`0040`（正常行驶到路口） |
| **Indoor** | 仓库/GPS 拒止的室内结构化环境 | AGX Orin | Ouster OSDome（180° FOV，45 m） | 广角 + 深度相机；无 GNSS | LiDAR SLAM + 标记（AprilTag/反光板） | 无 GNSS 依赖、宽视场适合窄通道；低速通常 5–10 km/h |
| **High-Performance** | 研究/复杂场景 | x86 Xeon/Core + RTX 4090（24GB VRAM） | Ouster OS2（200 m）+ OSDome | 6–8 环视相机；多星座 RTK | GNSS + LiDAR SLAM 融合 | 最大能力；成本、功耗 150–450 W、复杂度更高；覆盖 `LSA-CAM-0001`–`0082` |
| **Budget** | 简单固定路线、低交通量 | Jetson Orin NX 16GB | Ouster OS0-32 或 OS1-32（35–90 m，32 线） | 1–2 相机；单天线 GNSS | RTK GNSS | 降低算力/覆盖/航向精度；ODD 约 `LSA-CAM-0001`–`0020`（基础场景） |
| **Compact** | 小型车、空间重量受限；人行道配送/小型室内 AGV | Orin Nano 或 Orin NX（7–25 W） | Ouster OSDome（20 m，180°，128 线） | 1–2 紧凑相机；集成载板 | 相机 SLAM | 无外部基础设施；最小尺寸/功耗 |

### 5.1 LSA 组件选择速查

| 维度 | 选择依据 | 官方示例 |
|---|---|---|
| ECU | 成本/性能均衡 → AGX Orin 32GB；最低成本 → Orin NX 16GB；最大算力 → x86 + RTX 4090；最小尺寸功耗 → Orin Nano；工业环境 → Neousys 9160-GC；宽温 → Crystal Rugged AVC 系列 | 详见 LSA 指南 ARM/x86 ECU 章节 |
| LiDAR | 室外校园 → OS1-64（90 m/64 线）；远距室外 → OS2-128（200 m/128 线）；室内 → OSDome（20 m/128 线/180°）；预算 → OS0-32（35 m/32 线）；小车 → OSDome | 按应用范围/线数/FOV 选择 |
| 定位 | 开阔天空 → RTK GNSS（备份 NDT）；城市峡谷 → GNSS + LiDAR SLAM（备份视觉里程计）；结构化室内 → LiDAR SLAM（备份 AprilTag）；无特征室内 → 标记（备份轮速里程计） | 环境决定主方法与备份 |
| 中间件 | 无线 → Zenoh；有线最低时延 → Cyclone DDS；企业集成 → RTI Connext | LSA 中间件配置章节 |

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 把指南当逐步安装教程 | 指南主要做选型、ODD、评测与测试框架；安装跟着[安装](/installation/)与[教程](/tutorials/)走 |
| 以为 PoV 就是“单相机到 L4 一步到位” | 路线是 Vision Pilot（L2+/2++）→ 多传感器 → Vision Drive（L4），分阶段验证 |
| 把 Off-road 当成熟可量产方案 | 官方明确许多章节未完成，端到端基础模型/无图路线仍需大量验证 |
| 直接照抄 RoboRacer 旧集成到 Autoware 2.0.0 | 旧指南基于 ROS 2 Galactic/Foxy 与旧 Autoware 分支；2.0.0 是 Humble/Jazzy，必须重新适配驱动与包版本 |
| 把 GoKart 当成和 RoboRacer 一样的 1/10 室内车 | GoKart 是室外平台（官方文档称 1/3 比例，TopKart 底盘）；RoboRacer 是 1/10 室内竞速车 |
| 认为 ITRI Bus 硬件配置公开可照抄 | 官方明确 ITRI 未公开底盘/传感器/计算/软件配置；只能参考项目组织与公开资料 |
| 把 AutoSDV 当 Autoware 2.0.0 平台 | AutoSDV 基于 Autoware 2025.02（以及 develop 的 1.5.0），版本与 2.0.0 不同，硬件/软件仅作教育研究参考 |
| 把 Delivery vehicle 概念当可购买成品 | AW1 是 2024-12 概念原型，线控/相机/GNSS-IMU 具体方案尚未选定，时间表也可能变化 |
| 不看 ODD 直接照搬 LSA 某个配置 | 每个配置有对应 ODD 场景范围与功率/算力限制；换环境或传感器需重新验证并调整 |
| 以为各配置都同样安全 | High-Performance 覆盖更复杂场景但功耗/成本/复杂度高；Budget/Compact 的 ODD 更窄，不能直接外推 |

## 相关页面

- [首页总览](/)
- [教程总览与阅读地图](/tutorials/)
- [参考设计总览与选型](/reference-design/)
- 本页：参考设计指南与示例平台
- [R3 指标与参考硬件](/reference-design/metrics-hardware)
- [安装总览与路线选择](/installation/)
- [实车集成：总体流程与仓库](/tutorials/integration/overview)
- [模型训练与部署](/tutorials/ml-models)
- [架构总览](/architecture/)

## 原始文档引用

- <https://docs.autoware.org/main/reference-design/>
- <https://docs.autoware.org/main/reference-design/get-started/find-your-reference-design/>
- <https://docs.autoware.org/main/reference-design/get-started/build-examples/>
- <https://docs.autoware.org/main/reference-design/itri-bus/>
- <https://docs.autoware.org/main/reference-design/get-started/AutoSDV/>
- <https://docs.autoware.org/main/reference-design/get-started/Delivery/>
- <https://docs.autoware.org/main/reference-design/get-started/GoKart/>
- <https://docs.autoware.org/main/reference-design/get-started/RoboRacer/>
- <https://autowarefoundation.github.io/autoware.pov-reference-design-docs/main/>
- <https://autowarefoundation.github.io/LSA-reference-design-docs/main/>
- <https://autowarefoundation.github.io/autoware.orv-reference-design-docs/main/>

> 以上链接指向官方文档或独立参考设计指南；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
