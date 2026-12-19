---
title: 指标与参考硬件
description: Autoware 参考设计指标：Meta-info（开放性、车长、软硬件需求、自动化等级、传感器、成熟度、可获得性）与 Tech-info（载重、成本、通信、速度、接管距离、功耗）0–5 分定义；参考硬件分类、代表产品与查阅方式。
---

# 指标与参考硬件

> **一句话定位**：用 Meta-info / Tech-info 两组 0–5 分指标横向比较参考设计与平台，再从 Autoware 社区验证过的参考硬件列表中选传感器、计算单元、线控与车辆平台，并回到原表核对驱动与测试状态。

<div class="page-meta">
  <span>参考设计 · 3 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 说出 Meta-info 与 Tech-info 各自问什么，以及 0–5 分不是“越高越好”的通用排名。
- 查阅官方 metrics 页面核对每个分数的定义，特别是官方尚未定义的档位（如 Payload 2–5、Communication 5）。
- 区分参考硬件列表中的 11 类设备，并知道每类有哪些代表产品与查阅字段。
- 用“ROS 2 驱动、Autoware Tested、接口/性能、许可与维护者”四项核对候选硬件是否适合你的项目。
- 避开把参考硬件当官方背书、忽略版本/传感器配置、把未定义档位当 0 或满分等常见坑。

## 本节精要

- 官方 metrics 页面当前给出 **8 项 Meta-info**（系统/项目层面画像）与 **6 项 Tech-info**（技术/平台能力）的 0–5 分定义。分数是**比较用描述符**，不是质量评分：低分不一定差，高分可能意味着更高成本/功耗/复杂度。
- **Meta-info**：Openness（开放源码比例）、Vehicle length（车长）、Hardware requirements（算力硬件复杂度）、Software requirements（软件栈复杂度）、Automation level（最高 SAE 等级）、Sensors（最小传感器套件）、Maturity of the systems（测试验证成熟度）、Availability（获取难易）。
- **Tech-info**：Payload（设计载重）、Cost（不含基础车辆的预估构建成本）、Communication（通信能力）、Vehicle speed（测试验证过的最高速度）、Distance between disengagements（平均接管间隔里程）、Power consumption（ECU/传感器/执行器预估电功耗）。
- 官方 metrics 页有些档位**留空**（Payload 2–5、Communication 5 未定义）；遇到这些不要在对比表里自行补值。
- **参考硬件列表**由社区贡献：官方说明所有列出的设备都有可用的 ROS 2 驱动，并由一个或多个社区成员在自动驾驶/机器人实际场景测试过；但 **Autoware Foundation 不出售、不开发、不直接提供技术支持**，也不构成产品背书。
- 参考硬件分为：**AD 计算机、3D LiDAR、雷达、相机、热成像相机、IMU/AHRS/GNSS/INS、车辆线控（DBW）、车辆平台、远程驾驶/急停、AD Sensor Kit、完整驱动清单**。每类页面的表通常包含产品/性能/接口、`ROS 2 Driver` 链接、`Autoware Tested (Y/N)`。
- 选型顺序：先由 [R1](/reference-design/) 与 [R2](/reference-design/guidelines) 确定场景/ODD/预算 → 用指标定义明确约束 → 查参考硬件候选与驱动 → 在目标版本（2.0.0 对应 Humble/Jazzy）验证驱动、标定与实车接口。

## 交互速查：指标与参考硬件

先在这里按指标查看 0–5 完整定义，或切换到参考硬件分类看每类代表产品；下面的静态表格保留完整原文定义与更详细的规格摘要，便于检索与核对。

<MetricMatrix />

## 1. 如何正确使用指标

| 原则 | 说明 |
|---|---|
| 0–5 是分级，不是绝对物理量 | 例如 Openness 0=完全专有、5=100% 开源；Vehicle length 0=<1 m、5>9 m；它们描述区间/程度 |
| 方向随指标含义变化 | Openness 高=更开放；Power 高=更耗电；Cost 高=更贵；Automation 高=目标 SAE 等级更高 |
| 不要用一个总分排名 | 平台是否适合取决于 ODD、成本、算力、法规与维护能力；官方图表用于快速画像和发现差异 |
| 官方未定义档位留空 | Payload 2–5、Communication 5 在该页无定义；对比时标“未定义”而不是猜 |
| 指标不等同于需求 | 指标描述“这个设计是什么水平”；你的项目需求要单独写清必须满足的 ODD/安全/性能门槛 |
| 引用时说明来源与版本 | 指标来自官方 metrics 页；平台分数来自各项目图表（可能随更新变化） |

## 2. Meta-info 指标（8 项）

### 2.1 Openness（开放程度）

系统依赖开源软件与专有软件的比例。

| 分数 | 定义 |
|---:|---|
| 0 | 完全专有软件 |
| 1 | 大部分专有（>80%），少量开源（<20%） |
| 2 | 多数专有（>60%），其余开源（<40%） |
| 3 | 专有少于一半（>40%），多数开源（<60%） |
| 4 | 少量专有（<20%），多数开源（<80%） |
| 5 | 100% 完全开源软件 |

### 2.2 Vehicle length（车辆长度）

车辆整体长度类别。

| 分数 | 定义 |
|---:|---|
| 0 | 短于 1 m |
| 1 | 1–3 m |
| 2 | 3–5 m |
| 3 | 5–7 m |
| 4 | 7–9 m |
| 5 | 长于 9 m |

### 2.3 Hardware requirements（硬件需求）

运行系统所需的算力硬件复杂度。

| 分数 | 定义 |
|---:|---|
| 0 | 仅单核 CPU |
| 1 | 多核 CPU |
| 2 | 多核 CPU + 定制 ECU |
| 3 | 多核 CPU + 单 GPU |
| 4 | 多核 CPU + 多 GPU |
| 5 | 多核 CPU + 多 GPU + 定制（安全）处理器 |

### 2.4 Software requirements（软件需求）

部署与运行系统所需软件栈复杂度。

| 分数 | 定义 |
|---:|---|
| 0 | 嵌入式 OS / 专有 OS |
| 1 | Linux（含 ROS 1、Autoware.ai） |
| 2 | Linux + ROS 2（含 Autoware.auto） |
| 3 | Linux + ROS 2 + Autoware.core/universe |
| 4 | Linux + ROS 2 + Autoware.core/universe + 容器化 |
| 5 | Linux + ROS 2 + Autoware.core/universe + 容器化 + SOAFEE |

### 2.5 Automation level（自动化等级）

系统针对/支持的最高 SAE 自动驾驶等级。

| 分数 | 定义 |
|---:|---|
| 0 | Level 0 |
| 1 | Level 1 |
| 2 | Level 2 |
| 3 | Level 3 |
| 4 | Level 4 |
| 5 | Level 5 |

### 2.6 Sensors（传感器）

所需的最小传感器套件（无序）。

| 分数 | 定义 |
|---:|---|
| 0 | RGB 相机 |
| 1 | RGB 相机 + GNSS |
| 2 | RGB 相机 + GNSS + IMU |
| 3 | RGB 相机 + GNSS + IMU + 2D LiDAR |
| 4 | RGB 相机 + GNSS + IMU + 3D LiDAR |
| 5 | RGB 相机 + GNSS + IMU + 雷达 + 3D LiDAR |

### 2.7 Maturity of the systems（系统成熟度）

完整系统在测试与评测中展示出的成熟度。

| 分数 | 定义 |
|---:|---|
| 0 | 在封闭/预定义区域测试，无其他移动对象 |
| 1 | 由第三方在封闭/预定义区域测试，无其他移动对象 |
| 2 | 在封闭/预定义区域测试，且存在其他移动对象 |
| 3 | 由第三方在封闭/预定义区域测试，且存在其他移动对象 |
| 4 | 在开放区域测试，包含其他车辆 |
| 5 | 由第三方在开放区域测试，包含其他车辆 |

### 2.8 Availability（可获得性）

平台或组件获取的难易程度。

| 分数 | 定义 |
|---:|---|
| 0 | 不可得，仅一套 |
| 1 | 多辆定制车辆 |
| 2 | 现成零件但需自行组装 |
| 3 | 用现成零件改装现有车辆 |
| 4 | 可购买但供应有限 |
| 5 | 可购买但供应有限（官方原文与 4 同文，按原文记录） |

> 注：Availability 的 4 与 5 在官方 metrics 页面目前文字相同；引用时保留原文，不要擅自改写含义。

## 3. Tech-info 指标（6 项）

### 3.1 Payload（设计载重）

平台的设计载重能力。

| 分数 | 定义 |
|---:|---|
| 0 | < 100 kg |
| 1 | 100–500 kg |
| 2 | 官方页面未定义 |
| 3 | 官方页面未定义 |
| 4 | 官方页面未定义 |
| 5 | 官方页面未定义 |

### 3.2 Cost（预估构建成本）

不含基础车辆的预估构建成本。

| 分数 | 定义 |
|---:|---|
| 0 | < 1K USD |
| 1 | 1K–5K USD |
| 2 | 5K–100K USD |
| 3 | 100K–1M USD |
| 4 | 1M–10M USD |
| 5 | > 10M USD |

### 3.3 Communication（通信能力）

车辆与基础设施通信能力。

| 分数 | 定义 |
|---:|---|
| 0 | CAN |
| 1 | CAN + 车内以太网 |
| 2 | CAN + 车内以太网 + DSRC/C-V2X 接收 |
| 3 | CAN + 车内以太网 + DSRC/C-V2X 接收 + V2I |
| 4 | CAN + 车内以太网 + DSRC/C-V2X 接收 + V2I + V2V |
| 5 | 官方页面未定义（Undefined） |

### 3.4 Vehicle speed（测试验证速度）

测试中验证过的最高车速。

| 分数 | 定义 |
|---:|---|
| 0 | < 5 km/h |
| 1 | 5–30 km/h |
| 2 | 30–60 km/h |
| 3 | 50–100 km/h |
| 4 | 100–300 km/h |
| 5 | > 300 km/h |

> 官方原文中 2 与 3 的速度区间在 50–60 km/h 重叠；这里按原文列出，分档时结合具体上下文说明。

### 3.5 Distance between disengagements（接管间隔里程）

平均每两次人工干预/接管之间行驶的距离。

| 分数 | 定义 |
|---:|---|
| 0 | < 100 m |
| 1 | 100 m–1 km |
| 2 | 1–10 km |
| 3 | 10–100 km |
| 4 | 100–1000 km |
| 5 | > 1000 km |

### 3.6 Power consumption（电功耗）

ECU、传感器与执行器的预估电功耗。

| 分数 | 定义 |
|---:|---|
| 0 | < 100 W |
| 1 | 100–500 W |
| 2 | 500–1000 W |
| 3 | 1000–3000 W |
| 4 | 3000–6000 W |
| 5 | > 6000 W |

## 4. 参考硬件分类与查阅方式

### 4.1 列表怎么读

官方 reference hardware 页面声明：

- 列表中的设备都具有可用 ROS 2 驱动，且被一个或多个社区成员在自动驾驶车辆/机器人场景做过现场测试。
- 不是 Autoware Foundation 销售/开发/直接支持的产品；具体支持仍按社区 support guidelines 提问。
- 每类页面通常会列：**支持型号、关键规格（量程/FOV/分辨率/功耗/接口）、ROS 2 驱动链接、Autoware Tested (Y/N)**。`Y` 表示社区有人在 Autoware 上测试过；不是对所有版本/配置的保证。

选择硬件时至少核对：① 驱动是否有 ROS 2（以及是否支持目标 ROS 发行版）；② 接口/带宽/供电/散热能否装车；③ 量程/FOV/精度/频率是否满足 ODD；④ 标定与时间同步方案；⑤ 供应商可获得性、许可与维护状态。

### 4.2 分类速览与代表产品

<div class="rd-grid">
  <div class="rd-card" style="--rd-color:#3f2ee3">
    <span class="rd-pill">01 · AD COMPUTERs</span>
    <h4>车载计算平台</h4>
    <p>按算力/功耗/接口分 ARM（Jetson AGX Orin、Orin NX/Nano）与 x86（Xeon/Core + RTX 独显）及工业/宽温机型。</p>
    <ul>
      <li><strong>Advantech</strong>：AFE-R760（Core Ultra 7/5，可选 RTX A2000/A4500/5000Ada，4 路 GMSL2，2×CAN-FD）；AFE-R750-X0A1U（AGX Orin 32/64GB，8×GMSL2，8/12 核 CPU）</li>
      <li><strong>ADLINK</strong>：ADM-AL30（13/12 代 Core i + RTX 4000 SFF Ada，128GB）；AVA-3510（Xeon E-2278GE + 双 MXM RTX 5000）；SOAFEE AVA 开发者平台（Ampere Altra ARM）；RQX-58G/59G（Jetson AGX Xavier/Orin）</li>
      <li><strong>Neousys</strong>：8805-GC（EPYC 7003 + RTX A6000/A4500）、10208-GC（12/13 代 Core + 双 350W RTX）、9160-GC（宽温工业）</li>
      <li><strong>NXP</strong>：BLUEBOX 3.0（16×Cortex-A72 + RTX 8000/A6000；已不再向新项目供货）</li>
      <li><strong>Crystal Rugged / Vecow / MIIVII</strong>：AVC 系列、ECX-3800 PEG / IVX-1000、MIIVII APEX（Thor / AGX Orin / Orin NX/Nano）</li>
    </ul>
  </div>
  <div class="rd-card" style="--rd-color:#0891b2">
    <span class="rd-pill">02 · LIDARs</span>
    <h4>3D LiDAR</h4>
    <p>按机械/半固态/固态、线数、量程、垂直 FOV 与 ROS 2 驱动（多为 Nebula 或厂商驱动）选择。</p>
    <ul>
      <li><strong>Velodyne</strong>：Alpha Prime（245 m）、Ultra Puck（200 m）、Puck（100 m）、Puck Hi-res（100 m）；驱动 Nebula/velodyne_pointcloud/awf_velodyne</li>
      <li><strong>RoboSense</strong>：Bpearl（100 m/360°）、Ruby Plus（250 m）、Helios 32/16（150 m）、M1/E1 新款；Nebula 或 rslidar_sdk</li>
      <li><strong>HESAI</strong>：Pandar 128/64/40P（200 m）、QT128/QT64、AT128（200 m/120°）、XT32/XT16（120 m）、FT120/ET25（部分驱动/测试待补）</li>
      <li><strong>Leishen</strong>：LS C16/C32（150 m）、CH32/CH128、C32W；<strong>Livox</strong>：Horizon（260 m）、Mid-40/70/100/360、Avia（190 m）、HAP/Tele-15</li>
      <li><strong>Ouster</strong>：OSDome（45 m/180°）、OS0（100 m）、OS1（200 m）、OS2（400 m，Autoware Y）</li>
    </ul>
  </div>
  <div class="rd-card" style="--rd-color:#0d9488">
    <span class="rd-pill">03 · RADARs</span>
    <h4>毫米波雷达</h4>
    <p>看测距/测速、方位与俯仰 FOV、多模式（短/中/长距）以及 ROS 2 驱动。</p>
    <ul>
      <li><strong>Smartmicro</strong>：DRVEGRD 152（中/长距，中距 0.33–66 m、长距 0.9–180 m，方位 100°/俯仰 20°）；DRVEGRD 169（超短/短/中/长距四模式）；DRVEGRD 171（短/中/长三模式，最远 240 m）；驱动 smartmicro_ros2_radars</li>
      <li><strong>Aptiv</strong>：MMR（短距 1–40 m、长距 3–160 m，双模式）；ESR 2.5（中距 1–60 m、长距 1–175 m）</li>
      <li><strong>Continental</strong>：ARS404（近 70 m/远 170 m）、ARS408（近 20 m/远 250 m）；ARS408 驱动 tier4/ars408_driver；官方注明原业务转至 AUMOVIO</li>
    </ul>
  </div>
  <div class="rd-card" style="--rd-color:#d97706">
    <span class="rd-pill">04 · CAMERAs &amp; THERMAL</span>
    <h4>相机与热成像相机</h4>
    <p>关注分辨率/帧率、HDR/LFM、接口（GMSL2/USB3/GigE）、加固与同步，以及驱动可用性。</p>
    <ul>
      <li><strong>TIER IV</strong>：C1 2.5MP / C2 5.4MP / C3 8.3MP，30 fps，HDR 120dB，LFM，GMSL2/USB3，IP69K；驱动 ros2_v4l2_camera</li>
      <li><strong>FLIR</strong>：Blackfly S（2.0/5.0MP）、Grasshopper3（2.3/5.0MP）；驱动 flir_camera_driver</li>
      <li><strong>Lucid Vision</strong>：TRITON 054S（5.4MP/22fps）/032S（3.2MP/35.4fps），GigE，IP67</li>
      <li><strong>Allied Vision</strong>：Mako G319（3.2MP/37.6fps，GigE）；<strong>Neousys</strong>：AC-IMX390（2MP/30fps，GMSL2）</li>
      <li><strong>热成像</strong>：FLIR ADK（Teledyne FLIR 汽车开发套件，640×512，30/60 fps，8–14 μm LWIR，75°/50°/32°/24° 镜头）；官方注明 <strong>无已测试 ROS 2 驱动</strong>，Autoware 2.0.0 无专用热成像感知节点，需用 `sensor_msgs/Image` 驱动并自建感知；USB-C 型号已停产，GMSL1/2 需 GMSL 采集卡</li>
    </ul>
  </div>
  <div class="rd-card" style="--rd-color:#7c3aed">
    <span class="rd-pill">05 · IMU, AHRS &amp; GNSS/INS</span>
    <h4>组合导航与惯性测量</h4>
    <p>区分 6 轴 IMU、AHRS 与 GNSS/INS；看 INS/IMU 输出率、横滚/俯仰/航向精度、GNSS 星座/频点与驱动。</p>
    <ul>
      <li><strong>NovAtel</strong>：PwrPak7D-E2、Span CPT7（INS 200 Hz，三轴姿态精度约 0.01–0.07°，L1/L2/L5 555 通道）；novatel_gps_driver</li>
      <li><strong>XSens</strong>：MTi-680G（GNSS/INS，2 kHz，L1/L2 184 通道）、MTi-300 AHRS（无 GNSS）；驱动 xsens_mti_driver</li>
      <li><strong>SBG</strong>：Ellipse-D（GNSS/INS，200 Hz/1 kHz IMU，L1/L2，Autoware Y）、Ellipse-A AHRS；sbg_ros2_driver</li>
      <li><strong>Applanix</strong>：POSLVX、POSLV220（200 Hz，L1/L2/L5 336 通道，Autoware Y）；applanix_driver</li>
      <li><strong>PolyExplore</strong>：POLYNAV 2000P/2000S（100 Hz，L1/L2）；<strong>Fixposition</strong>：Vision-RTK 2（视觉 GNSS/INS，200 Hz，L1/L2）</li>
    </ul>
  </div>
  <div class="rd-card" style="--rd-color:#db2777">
    <span class="rd-pill">06 · DBW / PLATFORM / REMOTE / KIT</span>
    <h4>线控、车辆平台、远程与传感器套件</h4>
    <ul>
      <li><strong>线控（DBW）</strong>：Dataspeed（Lincoln/Ford/Chrysler/Jeep/Polaris 等多车型，12 通道 PDS 12V 15A）；AutonomouStuff PACMod（Polaris GEM/eLXD/Ranger、International ProStar、Lexus RX-450h、Ford Ranger/Transit、Toyota Minivan、Honda CR-V 等，Autoware Y）；Schaeffler-Paravan Space Drive（定制执行器集成，Autoware Y）</li>
      <li><strong>车辆平台</strong>：PIX MOVING（电动线控底盘/平台，集成传感器与 Autoware）；AutonomouStuff AV Solutions（道路车辆、高尔夫球车、卡车，集成传感器并预装 Autoware）</li>
      <li><strong>远程驾驶/急停</strong>：FORT Robotics 安全控制器/急停（900MHz 视距至 2km、2.4GHz 视距至 500m、IP66、内置急停与双摇杆/按键）；Logitech F-710 手柄（2.4GHz 无线 10m，ROS 2 驱动 Y）</li>
      <li><strong>AD Sensor Kit</strong>：LEO Drive Autonomy Essentials（8×Lucid TRI054S、4×Velodyne Puck + 1×Alpha Prime + 1×RoboSense Bpearl、SBG Ellipse-D）；TIER IV ADK（C1/C2 相机、Hesai AT128/XT32 与 Velodyne、ADLINK RQX-58G/AVA-3510）；RoboSense P6（4×车规固态 LiDAR，相机/ECU 选配，ROS 2 支持待确认）</li>
    </ul>
  </div>
</div>

> 以上规格为官方参考硬件页表格摘要；具体型号支持、可用性与 `Autoware Tested` 标记会更新，请以对应官方子页面为准。完整驱动清单（drivers list）还列出驱动链接、许可证与维护者，适合核对开源许可与社区维护情况。

### 4.3 查阅路径

| 要找什么 | 官方入口 |
|---|---|
| 指标定义原文 | `https://docs.autoware.org/main/reference-design/metrics/` |
| 参考硬件总览与分类 | `https://docs.autoware.org/main/reference-design/reference-hw/` |
| 车载计算平台 | 参考硬件 → AD COMPUTERs（Advantech/ADLINK/NXP/Neousys/Crystal Rugged/Vecow/MIIVII） |
| 传感器 | 参考硬件 → LiDARs / RADARs / CAMERAs / Thermal CAMERAs / IMU, AHRS & GNSS/INS |
| 线控与车辆平台 | 参考硬件 → Vehicle Drive By Wire Suppliers / Vehicle Platform Suppliers |
| 远程与套件 | 参考硬件 → Remote Drive / AD Sensor Kit Suppliers / Full Drivers List |
| 设计与配置示例 | [R2](/reference-design/guidelines) 与 LSA/PoV/Off-road 指南的 Hardware/Software Configuration 章节 |

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 把 0–5 分当质量排名，越高越好 | 分数是描述符；例如成本/功耗高是负担，车长大意味着不同应用场景 |
| 自己给官方未定义档位补值 | Payload 2–5、Communication 5 在官方 metrics 页未定义；对比时标“未定义”并回原页核对 |
| 把参考硬件列表当 Autoware Foundation 官方背书 | 官方明确不出售/不开发/不直接支持这些产品；列表是社区驱动与测试过的设备汇总 |
| 看到 `Autoware Tested: Y` 就以为开箱即用 | Y 只表示有社区测试过；仍需核对 ROS 2 发行版、驱动版本、标定、时间同步与你的车辆集成 |
| 忽略 `ROS 2 Driver` 链接与许可证 | 驱动可用性、维护状态与许可（Apache/BSD/MIT/GPL 等）会影响部署与分发；用完整驱动清单核对 |
| 把老设备/停产型号当可采购方案 | 如 NXP BlueBox 3.0 已不向新项目供货、FLIR ADK USB-C 已停产；需确认供货与替代 |
| 热成像相机可直接用默认 Autoware 感知 | 2.0.0 没有热成像专用感知节点，官方也未列已测试 ROS 2 驱动；需自备 `sensor_msgs/Image` 驱动并自建感知或融合 |
| 拿规格表最大量程当实际有效性能 | 量程/FOV 是标称指标；反射率、天气、安装、遮挡与算法会显著影响有效距离 |
| 只按算力 TOPS 选 ECU | 还要看 GPU 显存/功耗/散热、GMSL/CAN-FD/以太网接口、车规温度振动与驱动支持 |
| 忽略指标时间截面 | 平台分数与硬件清单会随项目更新；引用时注明文档快照/日期并回官方核对 |

## 相关页面

- [首页总览](/)
- [参考设计总览与选型](/reference-design/)
- [参考设计指南与示例平台](/reference-design/guidelines)
- 本页：指标与参考硬件
- [安装总览与路线选择](/installation/)
- [地图、模型与数据准备](/installation/artifacts)
- [实车集成：车辆接口](/tutorials/integration/vehicle-interface)
- [无 CUDA 环境](/installation/artifacts#_5-无-cuda-环境)
- [架构总览](/architecture/)

## 原始文档引用

- <https://docs.autoware.org/main/reference-design/metrics/>
- <https://docs.autoware.org/main/reference-design/reference-hw/>
- <https://docs.autoware.org/main/reference-design/reference-hw/ad-computers/>
- <https://docs.autoware.org/main/reference-design/reference-hw/lidars/>
- <https://docs.autoware.org/main/reference-design/reference-hw/radars/>
- <https://docs.autoware.org/main/reference-design/reference-hw/cameras/>
- <https://docs.autoware.org/main/reference-design/reference-hw/thermal_cameras/>
- <https://docs.autoware.org/main/reference-design/reference-hw/imu_ahrs_gnss_ins/>
- <https://docs.autoware.org/main/reference-design/reference-hw/vehicle_drive_by_wire_suppliers/>
- <https://docs.autoware.org/main/reference-design/reference-hw/vehicle_platform_suppliers/>
- <https://docs.autoware.org/main/reference-design/reference-hw/remote_drive/>
- <https://docs.autoware.org/main/reference-design/reference-hw/ad_sensor_kit_suppliers/>
- <https://docs.autoware.org/main/reference-design/reference-hw/full_drivers_list/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
