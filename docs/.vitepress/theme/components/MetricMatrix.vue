<script setup lang="ts">
import { computed, ref, watch } from 'vue'

type MainTab = 'metrics' | 'hardware'
type MetricGroup = 'meta' | 'tech'

interface Score {
  value: number
  text: string
  undefined?: boolean
}

interface Metric {
  id: string
  group: MetricGroup
  name: string
  en: string
  question: string
  direction: string
  note?: string
  scores: Score[]
}

interface HardwareCategory {
  id: string
  no: string
  name: string
  en: string
  badge: string
  color: string
  summary: string
  products: { name: string; detail: string }[]
  check: string
}

const metrics: Metric[] = [
  {
    id: 'openness',
    group: 'meta',
    name: '开放程度',
    en: 'Openness',
    question: '系统依赖开源软件与专有软件的比例。',
    direction: '越高越开放；5 = 100% 开源，0 = 完全专有。',
    scores: [
      { value: 0, text: '完全专有软件' },
      { value: 1, text: '大部分专有（>80%），少量开源（<20%）' },
      { value: 2, text: '多数专有（>60%），其余开源（<40%）' },
      { value: 3, text: '专有少于一半（>40%），多数开源（<60%）' },
      { value: 4, text: '少量专有（<20%），多数开源（<80%）' },
      { value: 5, text: '100% 完全开源软件' }
    ]
  },
  {
    id: 'vehicle-length',
    group: 'meta',
    name: '车辆长度',
    en: 'Vehicle length',
    question: '车辆整体长度类别。',
    direction: '按车长分档；高档代表更长车辆，不代表更好。',
    scores: [
      { value: 0, text: '短于 1 m' },
      { value: 1, text: '1–3 m' },
      { value: 2, text: '3–5 m' },
      { value: 3, text: '5–7 m' },
      { value: 4, text: '7–9 m' },
      { value: 5, text: '长于 9 m' }
    ]
  },
  {
    id: 'hardware-requirements',
    group: 'meta',
    name: '硬件需求',
    en: 'Hardware requirements',
    question: '运行系统所需的算力硬件复杂度。',
    direction: '越高代表硬件更复杂（多 GPU、定制安全处理器）。',
    scores: [
      { value: 0, text: '仅单核 CPU' },
      { value: 1, text: '多核 CPU' },
      { value: 2, text: '多核 CPU + 定制 ECU' },
      { value: 3, text: '多核 CPU + 单 GPU' },
      { value: 4, text: '多核 CPU + 多 GPU' },
      { value: 5, text: '多核 CPU + 多 GPU + 定制（安全）处理器' }
    ]
  },
  {
    id: 'software-requirements',
    group: 'meta',
    name: '软件需求',
    en: 'Software requirements',
    question: '部署与运行系统所需的软件栈复杂度。',
    direction: '越高代表越完整的现代化软件栈（容器化、SOAFEE）。',
    scores: [
      { value: 0, text: '嵌入式 OS / 专有 OS' },
      { value: 1, text: 'Linux（含 ROS 1、Autoware.ai）' },
      { value: 2, text: 'Linux + ROS 2（含 Autoware.auto）' },
      { value: 3, text: 'Linux + ROS 2 + Autoware.core/universe' },
      { value: 4, text: 'Linux + ROS 2 + Autoware.core/universe + 容器化' },
      { value: 5, text: 'Linux + ROS 2 + Autoware.core/universe + 容器化 + SOAFEE' }
    ]
  },
  {
    id: 'automation-level',
    group: 'meta',
    name: '自动化等级',
    en: 'Automation level',
    question: '系统针对/支持的最高 SAE 自动驾驶等级。',
    direction: '数值直接对应 SAE Level 0–5。',
    scores: [
      { value: 0, text: 'SAE Level 0' },
      { value: 1, text: 'SAE Level 1' },
      { value: 2, text: 'SAE Level 2' },
      { value: 3, text: 'SAE Level 3' },
      { value: 4, text: 'SAE Level 4' },
      { value: 5, text: 'SAE Level 5' }
    ]
  },
  {
    id: 'sensors',
    group: 'meta',
    name: '传感器',
    en: 'Sensors',
    question: '所需的最小传感器套件（无序）。',
    direction: '越高代表最小套件包含更多传感器类型（雷达 + 3D LiDAR）。',
    scores: [
      { value: 0, text: 'RGB 相机' },
      { value: 1, text: 'RGB 相机 + GNSS' },
      { value: 2, text: 'RGB 相机 + GNSS + IMU' },
      { value: 3, text: 'RGB 相机 + GNSS + IMU + 2D LiDAR' },
      { value: 4, text: 'RGB 相机 + GNSS + IMU + 3D LiDAR' },
      { value: 5, text: 'RGB 相机 + GNSS + IMU + 雷达 + 3D LiDAR' }
    ]
  },
  {
    id: 'maturity',
    group: 'meta',
    name: '系统成熟度',
    en: 'Maturity of the systems',
    question: '完整系统在测试与评测中展示出的成熟度。',
    direction: '越高代表越开放的区域、更多移动对象与第三方验证。',
    scores: [
      { value: 0, text: '封闭/预定义区域测试，无其他移动对象' },
      { value: 1, text: '第三方在封闭/预定义区域测试，无其他移动对象' },
      { value: 2, text: '封闭/预定义区域测试，有其他移动对象' },
      { value: 3, text: '第三方在封闭/预定义区域测试，有其他移动对象' },
      { value: 4, text: '开放区域测试，包含其他车辆' },
      { value: 5, text: '第三方在开放区域测试，包含其他车辆' }
    ]
  },
  {
    id: 'availability',
    group: 'meta',
    name: '可获得性',
    en: 'Availability',
    question: '平台或组件获取的难易程度。',
    direction: '越高越容易获取；官方原文 4 与 5 文字相同。',
    note: '官方 metrics 页面目前 Availability 的 4 与 5 文字相同（均为“可购买但供应有限”），引用时保留原文，不要擅自改写含义。',
    scores: [
      { value: 0, text: '不可得，仅一套' },
      { value: 1, text: '多辆定制车辆' },
      { value: 2, text: '现成零件但需自行组装' },
      { value: 3, text: '用现成零件改装现有车辆' },
      { value: 4, text: '可购买但供应有限（官方原文）' },
      { value: 5, text: '可购买但供应有限（官方原文与 4 同文）' }
    ]
  },
  {
    id: 'payload',
    group: 'tech',
    name: '设计载重',
    en: 'Payload',
    question: '平台的设计载重能力。',
    direction: '官方页面仅定义 0–1 档，2–5 留空。',
    note: '官方 metrics 页面未定义 Payload 的 2–5 档；对比时标“未定义”，不要自行补值。',
    scores: [
      { value: 0, text: '低于 100 kg' },
      { value: 1, text: '100–500 kg' },
      { value: 2, text: '官方页面未定义', undefined: true },
      { value: 3, text: '官方页面未定义', undefined: true },
      { value: 4, text: '官方页面未定义', undefined: true },
      { value: 5, text: '官方页面未定义', undefined: true }
    ]
  },
  {
    id: 'cost',
    group: 'tech',
    name: '预估构建成本',
    en: 'Cost',
    question: '不含基础车辆的预估构建成本。',
    direction: '越高越贵；不是性能评分。',
    scores: [
      { value: 0, text: '低于 1K USD' },
      { value: 1, text: '1K–5K USD' },
      { value: 2, text: '5K–100K USD' },
      { value: 3, text: '100K–1M USD' },
      { value: 4, text: '1M–10M USD' },
      { value: 5, text: '高于 10M USD' }
    ]
  },
  {
    id: 'communication',
    group: 'tech',
    name: '通信能力',
    en: 'Communication',
    question: '车辆与基础设施通信能力。',
    direction: '越高代表叠加更多 V2X 能力；5 未定义。',
    note: '官方 metrics 页面将 Communication 的 5 标为 Undefined。',
    scores: [
      { value: 0, text: 'CAN' },
      { value: 1, text: 'CAN + 车内以太网' },
      { value: 2, text: 'CAN + 车内以太网 + DSRC/C-V2X 接收' },
      { value: 3, text: 'CAN + 车内以太网 + DSRC/C-V2X 接收 + V2I' },
      { value: 4, text: 'CAN + 车内以太网 + DSRC/C-V2X 接收 + V2I + V2V' },
      { value: 5, text: '官方页面未定义（Undefined）', undefined: true }
    ]
  },
  {
    id: 'vehicle-speed',
    group: 'tech',
    name: '测试验证速度',
    en: 'Vehicle speed',
    question: '测试中验证过的最高车速。',
    direction: '越高代表验证过更高速度；区间 50–60 km/h 在官方原文中有重叠。',
    note: '官方原文中 2 档（30–60 km/h）与 3 档（50–100 km/h）重叠；此处按原文列出，分档时结合上下文说明。',
    scores: [
      { value: 0, text: '低于 5 km/h' },
      { value: 1, text: '5–30 km/h' },
      { value: 2, text: '30–60 km/h' },
      { value: 3, text: '50–100 km/h' },
      { value: 4, text: '100–300 km/h' },
      { value: 5, text: '高于 300 km/h' }
    ]
  },
  {
    id: 'disengagement-distance',
    group: 'tech',
    name: '接管间隔里程',
    en: 'Distance between disengagements',
    question: '平均每两次人工干预/接管之间行驶的距离。',
    direction: '越高代表人工接管越少（在相同测试条件下）。',
    scores: [
      { value: 0, text: '低于 100 m' },
      { value: 1, text: '100 m–1 km' },
      { value: 2, text: '1–10 km' },
      { value: 3, text: '10–100 km' },
      { value: 4, text: '100–1000 km' },
      { value: 5, text: '高于 1000 km' }
    ]
  },
  {
    id: 'power-consumption',
    group: 'tech',
    name: '电功耗',
    en: 'Power consumption',
    question: 'ECU、传感器与执行器的预估电功耗。',
    direction: '越高越耗电；不是性能评分。',
    scores: [
      { value: 0, text: '低于 100 W' },
      { value: 1, text: '100–500 W' },
      { value: 2, text: '500–1000 W' },
      { value: 3, text: '1000–3000 W' },
      { value: 4, text: '3000–6000 W' },
      { value: 5, text: '高于 6000 W' }
    ]
  }
]

const hardwareCategories: HardwareCategory[] = [
  {
    id: 'ad-computers',
    no: '01',
    name: '车载计算平台',
    en: 'AD COMPUTERs',
    badge: 'ARM / x86 / 工业级',
    color: '#3f2ee3',
    summary:
      '按算力、功耗、接口与环境分级：Jetson AGX Orin 适合平衡方案，Orin NX/Nano 适合低成本/紧凑，x86 + RTX 独显适合高算力研究。',
    products: [
      { name: 'Advantech AFE-R760', detail: 'Core Ultra 7/5，可选 MXM RTX A2000/A4500/5000Ada；4×GMSL2、2×CAN-FD，Autoware Tested Y' },
      { name: 'Advantech AFE-R750-X0A1U', detail: 'Jetson AGX Orin 32/64GB，8–12 核 ARM，8×GMSL2，可选 Xsens IMU，Y' },
      { name: 'ADLINK ADM-AL30 / AVA-3510', detail: 'Core i + RTX 4000 SFF Ada；Xeon + 双 MXM RTX 5000；均列 Y' },
      { name: 'ADLINK RQX-58G / 59G', detail: 'Jetson AGX Xavier / AGX Orin，GMSL2 相机支持；58G 为 Y，59G 待测' },
      { name: 'Neousys 8805-GC / 10208-GC / 9160-GC', detail: 'EPYC + RTX A6000/A4500；Core + 双 350W RTX；宽温工业机型' },
      { name: 'NXP BLUEBOX 3.0', detail: '16×Cortex-A72 + 双 RTX 8000/A6000，ASIL-D；已不再向新项目供货' },
      { name: 'Crystal Rugged / Vecow / MIIVII', detail: 'AVC 系列、ECX-3800 PEG / IVX-1000、MIIVII APEX（Thor / AGX Orin / NX / Nano）' }
    ],
    check: '除 TOPS 外核对 GPU 显存/功耗/散热、GMSL2/CAN-FD/以太网接口、车规温度振动与 ROS 2 驱动。'
  },
  {
    id: 'lidars',
    no: '02',
    name: '3D LiDAR',
    en: 'LIDARs',
    badge: '机械 / 半固态 / 固态',
    color: '#0891b2',
    summary:
      '按线数、量程、垂直 FOV、回波与 ROS 2 驱动选择；列表同时给 FOV 与社区测试状态，未测试项标 “-”。',
    products: [
      { name: 'Velodyne', detail: 'Alpha Prime 245 m、Ultra Puck 200 m、Puck 100 m、Puck Hi-res 100 m；插件/驱动：Nebula、velodyne_pointcloud、awf_velodyne' },
      { name: 'RoboSense', detail: 'Bpearl 100 m/360°、Ruby Plus 250 m、Helios 32/16 150 m、M1/E1（较新）；Nebula 或 rslidar_sdk' },
      { name: 'HESAI', detail: 'Pandar 128/64/40P 200 m、QT128/QT64、AT128 200 m/120°、XT32/XT16 120 m、FT120/ET25（部分待补驱动/测试）' },
      { name: 'Leishen / Livox', detail: 'LS C16/C32 150 m、CH32/CH128、C32W；Livox Horizon 260 m、Mid-40/70/100/360、Avia 190 m、HAP/Tele-15' },
      { name: 'Ouster', detail: 'OSDome 45 m/180°、OS0 100 m、OS1 200 m、OS2 400 m（Autoware Tested Y）；ros2_ouster_drivers' }
    ],
    check: '标称量程不等于有效距离；结合反射率、天气、安装遮挡、帧率与点云密度验证。'
  },
  {
    id: 'radars',
    no: '03',
    name: '毫米波雷达',
    en: 'RADARs',
    badge: '短 / 中 / 长距',
    color: '#0d9488',
    summary:
      '看测距/测速、方位与俯仰 FOV、多模式覆盖（超短/短/中/长距）以及是否有可用 ROS 2 驱动。',
    products: [
      { name: 'Smartmicro DRVEGRD 152', detail: '中距 0.33–66 m / 长距 0.9–180 m；方位 100°、俯仰 20°；smartmicro_ros2_radars' },
      { name: 'Smartmicro DRVEGRD 169 / 171', detail: '169 超短/短/中/长四模式（最远 130 m）；171 短/中/长三模式（最远 240 m）' },
      { name: 'Aptiv MMR / ESR 2.5', detail: 'MMR 短距 1–40 m / 长距 3–160 m；ESR 2.5 中距 1–60 m / 长距 1–175 m' },
      { name: 'Continental ARS404 / ARS408', detail: 'ARS404 近 70 m / 远 170 m；ARS408 近 20 m / 远 250 m；驱动 tier4/ars408_driver；业务已转 AUMOVIO' }
    ],
    check: '多数雷达项的 Autoware Tested 列为 “-”；需自行确认目标场景的探测精度、安装角度与融合链路。'
  },
  {
    id: 'cameras',
    no: '04',
    name: '相机',
    en: 'CAMERAs',
    badge: 'GMSL2 / USB3 / GigE',
    color: '#d97706',
    summary:
      '关注分辨率/帧率、HDR/LFM、接口带宽、防护/同步与镜头；车规项目通常优先 GMSL2。',
    products: [
      { name: 'TIER IV C1 / C2 / C3', detail: '2.5 / 5.4 / 8.3 MP，30 fps，HDR 120 dB，LFM，GMSL2/USB3，IP69K；ros2_v4l2_camera，Autoware Y' },
      { name: 'FLIR Blackfly S / Grasshopper3', detail: 'Blackfly S 2.0/5.0 MP（22/95 fps）；Grasshopper3 2.3/5.0 MP（26/90 fps）；USB/GigE；flir_camera_driver' },
      { name: 'Lucid Vision TRITON 054S / 032S', detail: '5.4 MP/22 fps、3.2 MP/35.4 fps，GigE，HDR/LFM 选配，IP67，Autoware Y' },
      { name: 'Allied Vision Mako G319', detail: '3.2 MP/37.6 fps，GigE，触发/同步 Y；avt_vimba_camera' },
      { name: 'Neousys AC-IMX390', detail: '2.0 MP/30 fps，GMSL2（需 PCIe-GL26 采集卡），Autoware Y；gscam' }
    ],
    check: '核对驱动对目标 ROS 2 发行版的支持、曝光/触发同步能力，以及是否需要额外采集卡或镜头。'
  },
  {
    id: 'thermal-cameras',
    no: '05',
    name: '热成像相机',
    en: 'Thermal CAMERAs',
    badge: 'LWIR · 无专用感知节点',
    color: '#b45309',
    summary:
      '热成像测量长波红外（LWIR），不依赖可见光，可在夜间检测行人与动物；但 Autoware 2.0.0 没有热成像专用感知节点。',
    products: [
      { name: 'Teledyne FLIR ADK', detail: '640×512，30 或 60 fps，8–14 μm LWIR，FOV 75°/50°/32°/24°；GMSL1/GMSL2/FPD-Link/USB-C' },
      { name: '驱动与集成状态', detail: '官方页面未列已测试的 ROS 2 驱动，Autoware Tested 为 “-”；USB-C 型号已停产，GMSL1/2 需 GMSL 采集卡；厂商推荐 Tura 系列替代' }
    ],
    check: '需自备以 sensor_msgs/Image 发布的 ROS 2 驱动，并自行构建感知/融合节点；不要把普通相机管线当作可直接使用。'
  },
  {
    id: 'gnss-ins',
    no: '06',
    name: 'IMU / AHRS / GNSS-INS',
    en: 'IMU, AHRS & GNSS/INS',
    badge: '姿态 / 组合导航',
    color: '#7c3aed',
    summary:
      '区分 6 轴 IMU、AHRS（无 GNSS）与 GNSS/INS；看 INS/IMU 输出率、横滚/俯仰/航向精度、GNSS 频点/通道数与驱动。',
    products: [
      { name: 'NovAtel PwrPak7D-E2 / Span CPT7', detail: 'INS 200 Hz；姿态精度约 0.01–0.07°；GNSS L1/L2/L5 555 通道；novatel_gps_driver' },
      { name: 'XSens MTi-680G / MTi-300', detail: 'MTi-680G GNSS/INS 2 kHz、L1/L2 184 通道；MTi-300 AHRS 无 GNSS；xsens_mti_driver' },
      { name: 'SBG Ellipse-D / Ellipse-A', detail: 'Ellipse-D GNSS/INS 200 Hz/1 kHz IMU、L1/L2 184 通道、Autoware Y；Ellipse-A AHRS；sbg_ros2_driver' },
      { name: 'Applanix POSLVX / POSLV220', detail: '200 Hz、姿态精度约 0.02–0.09°、L1/L2/L5 336 通道；Autoware Y；applanix_driver' },
      { name: 'PolyExplore POLYNAV 2000P/2000S', detail: '100 Hz，L1/L2 240/40 通道；ROS2_Driver；测试状态 “-”' },
      { name: 'Fixposition Vision-RTK 2', detail: '视觉 GNSS/INS，200 Hz，L1/L2 5 Hz；fixposition_driver；另提供 SDK/工具' }
    ],
    check: '不要混用 6 轴 IMU、AHRS 与 GNSS/INS 的能力；确认输出率、航向来源（双天线/RTK）与时间同步。'
  },
  {
    id: 'dbw',
    no: '07',
    name: '车辆线控',
    en: 'Vehicle Drive By Wire Suppliers',
    badge: 'DBW 控制器',
    color: '#db2777',
    summary:
      '线控方案通常绑定车型/底盘；先确认目标车型是否有对应控制器，再核对 ROS 2 支持、供电与 Autoware 测试状态。',
    products: [
      { name: 'Dataspeed DBW', detail: 'Lincoln MKZ/Nautilus、Ford Fusion/F150/Transit Connect/Ranger、Chrysler Pacifica、Jeep Cherokee、Polaris GEM/RZR、Lincoln Aviator、Jeep Grand Cherokee 等；12 通道 PDS（12V 15A）；ROS 2 支持 Y；Autoware Tested “-”' },
      { name: 'AutonomouStuff PACMod', detail: 'Polaris GEM/eLXD MY2016+/Ranger X900、International ProStar、Lexus RX-450h、Ford Ranger/Transit、Toyota Minivan、Honda CR-V 等；ROS 2 支持 Y、Autoware Y' },
      { name: 'Schaeffler-Paravan Space Drive', detail: '面向定制执行器集成；ROS 2 支持 Y、Autoware Y' }
    ],
    check: '对照 T4 的 Type A/Type B 能力与命令/状态接口，确认是否支持挡位与安全急停，并规划封闭场地验证。'
  },
  {
    id: 'vehicle-platforms',
    no: '08',
    name: '车辆平台',
    en: 'Vehicle Platform Suppliers',
    badge: '底盘 / 整车',
    color: '#3f2ee5',
    summary:
      '提供集成传感器、预装 Autoware 与 ROS 2 支持的电动底盘或整车平台，减少机械/线控集成工作量。',
    products: [
      { name: 'PIX MOVING', detail: '电动线控底盘与平台；集成传感器、可预装 Autoware、ROS 2 支持 Y；Autoware Tested “-”；不同尺寸平台' },
      { name: 'AutonomouStuff AV Solutions', detail: '道路车辆、高尔夫球车与卡车；集成传感器、可预装 Autoware、ROS 2 支持 Y；Autoware Tested “-”' }
    ],
    check: '确认平台交付范围（是否含线控/传感器/标定）、尺寸与载重、售后与备件，并核实当前软件版本兼容性。'
  },
  {
    id: 'remote-drive',
    no: '09',
    name: '远程驾驶与急停',
    en: 'Remote Drive',
    badge: '安全控制器 / 手柄',
    color: '#dc2626',
    summary:
      '安全急停与远程接管硬件；注意远程驾驶与自动驾驶操作模式、MRM 的边界，不能只看遥控距离。',
    products: [
      { name: 'FORT Robotics 安全控制器 / 急停', detail: '900 MHz 无线视距至 2 km；2.4 GHz 至 500 m；IP66；内置急停安全控制；双 2 轴摇杆、双 1 轴指拨、8 按键；ROS 2 支持 “-”，Tested “-”' },
      { name: 'Logitech F-710', detail: '2.4 GHz 无线、10 m 范围；双 2 轴摇杆、18 按键；ROS 2 驱动 Y、Autoware Y；joystick_drivers' }
    ],
    check: '核对频段合规、急停回路是否独立于软件、接管切换流程与故障安全行为，并做失效场景测试。'
  },
  {
    id: 'sensor-kits',
    no: '10',
    name: 'AD Sensor Kit',
    en: 'AD Sensor Kit Suppliers',
    badge: '套件 / 集成方案',
    color: '#0d9488',
    summary:
      '多家供应商提供传感器套件或融合系统，覆盖相机、LiDAR、GNSS/INS 与 ECU；适合快速起步但注意锁定与版本。',
    products: [
      { name: 'LEO Drive Autonomy Essentials Kit', detail: '8×Lucid Vision TRI054S 相机、4×Velodyne Puck + 1×Velodyne Alpha Prime + 1×RoboSense Bpearl、1×SBG Ellipse-D；ROS 2 Y、Autoware Y' },
      { name: 'TIER IV ADK', detail: 'TIER IV C1/C2 相机；Hesai AT128/XT32 与 Velodyne；ADLINK RQX-58G/AVA-3510 ECU；ROS 2 Y、Autoware Y' },
      { name: 'RoboSense P6', detail: '4×车规固态 LiDAR；相机无、ECU 选配、ROS 2 支持 “-”、Autoware Tested “-”' }
    ],
    check: '核对套件是否包含标定/驱动/支架/线束与接口文档，以及关键部件是否可单独替换。'
  },
  {
    id: 'drivers-list',
    no: '11',
    name: '完整驱动清单',
    en: 'Full Drivers List',
    badge: '许可证 / 维护者',
    color: '#64748b',
    summary:
      '汇总前面各类硬件的驱动链接、许可证与维护者，便于核对开源合规与社区维护活跃度。',
    products: [
      { name: 'LiDAR / Radar 驱动', detail: 'Nebula（Apache 2，TIER IV）、velodyne ros2（BSD）、rslidar_sdk（BSD）、Hesai ROS（Apache 2）、Livox（MIT）、Ouster（Apache 2）；smartmicro（Apache 2）、ars408_driver（Apache 2）' },
      { name: 'Camera 驱动', detail: 'flir_camera_driver（Apache 2）、Lucid arena_camera、avt_vimba_camera（Apache 2）、TIER IV HDR（GPL）、gscam（BSD）' },
      { name: 'GNSS 驱动', detail: 'novatel_gps_driver（BSD）、sbg_ros2_driver（MIT）、PolyExplore ROS2_Driver' }
    ],
    check: '核对许可证（GPL/BSD/Apache/MIT 等）与维护者联系方式；驱动链接/许可证/维护者可能随社区更新。'
  }
]

const props = withDefaults(
  defineProps<{
    initialTab?: MainTab
    initialGroup?: MetricGroup
    initialMetric?: string
    initialCategory?: string
  }>(),
  {
    initialTab: 'metrics',
    initialGroup: 'meta',
    initialMetric: '',
    initialCategory: ''
  }
)

const activeTab = ref<MainTab>(props.initialTab === 'hardware' ? 'hardware' : 'metrics')
const metricGroup = ref<MetricGroup>(props.initialGroup === 'tech' ? 'tech' : 'meta')
const initialMetricItem = metrics.find((metric) => metric.id === props.initialMetric)
if (initialMetricItem) metricGroup.value = initialMetricItem.group
const activeMetricId = ref(initialMetricItem?.id ?? 'openness')
const activeCategoryId = ref(
  hardwareCategories.some((category) => category.id === props.initialCategory)
    ? props.initialCategory
    : hardwareCategories[0].id
)

const visibleMetrics = computed(() =>
  metrics.filter((metric) => metric.group === metricGroup.value)
)
const activeMetric = computed<Metric>(
  () =>
    visibleMetrics.value.find((metric) => metric.id === activeMetricId.value) ??
    visibleMetrics.value[0]
)
const activeCategory = computed<HardwareCategory>(
  () =>
    hardwareCategories.find((category) => category.id === activeCategoryId.value) ??
    hardwareCategories[0]
)

watch(metricGroup, () => {
  if (activeMetric.value.group !== metricGroup.value) {
    activeMetricId.value = visibleMetrics.value[0].id
  }
})

watch(
  () => props.initialTab,
  (value) => {
    if (value === 'metrics' || value === 'hardware') activeTab.value = value
  }
)

function selectTab(id: MainTab) {
  activeTab.value = id
}

function selectGroup(id: MetricGroup) {
  metricGroup.value = id
  activeMetricId.value = metrics.find((metric) => metric.group === id)?.id ?? 'openness'
}

function selectMetric(id: string) {
  activeMetricId.value = id
}

function selectCategory(id: string) {
  activeCategoryId.value = id
}
</script>

<template>
  <div class="mm">
    <div class="mm-head">
      <div>
        <strong>指标定义与参考硬件分类</strong>
        <span>指标是 0–5 分描述符而非质量排名；参考硬件为社区驱动与测试过的设备汇总</span>
      </div>
    </div>

    <div class="mm-tabs" role="group" aria-label="切换指标定义或参考硬件">
      <button
        type="button"
        class="mm-tab"
        :class="{ active: activeTab === 'metrics' }"
        :aria-pressed="activeTab === 'metrics'"
        @click="selectTab('metrics')"
      >
        指标定义 <small>Meta 8 · Tech 6</small>
      </button>
      <button
        type="button"
        class="mm-tab"
        :class="{ active: activeTab === 'hardware' }"
        :aria-pressed="activeTab === 'hardware'"
        @click="selectTab('hardware')"
      >
        参考硬件 <small>11 类设备</small>
      </button>
    </div>

    <div v-if="activeTab === 'metrics'" class="mm-panel">
      <div class="mm-subtabs" role="group" aria-label="切换 Meta-info 或 Tech-info">
        <button
          type="button"
          class="mm-subtab"
          :class="{ active: metricGroup === 'meta' }"
          :aria-pressed="metricGroup === 'meta'"
          @click="selectGroup('meta')"
        >
          Meta-info · 系统画像
        </button>
        <button
          type="button"
          class="mm-subtab"
          :class="{ active: metricGroup === 'tech' }"
          :aria-pressed="metricGroup === 'tech'"
          @click="selectGroup('tech')"
        >
          Tech-info · 技术能力
        </button>
      </div>

      <div class="mm-pills" role="group" aria-label="选择指标">
        <button
          v-for="metric in visibleMetrics"
          :key="metric.id"
          type="button"
          class="mm-pill"
          :class="{ active: activeMetric.id === metric.id }"
          :aria-pressed="activeMetric.id === metric.id"
          @click="selectMetric(metric.id)"
        >
          {{ metric.name }}
        </button>
      </div>

      <div class="mm-detail">
        <div class="mm-detail-head">
          <div>
            <span class="mm-en">{{ activeMetric.en }} · {{ activeMetric.group === 'meta' ? 'Meta-info' : 'Tech-info' }}</span>
            <h3>{{ activeMetric.name }}</h3>
            <p>{{ activeMetric.question }}</p>
          </div>
          <span class="mm-direction">{{ activeMetric.direction }}</span>
        </div>
        <div class="mm-scores">
          <div
            v-for="score in activeMetric.scores"
            :key="score.value"
            class="mm-score"
            :class="{ undefined: score.undefined }"
          >
            <span class="mm-score-no">{{ score.value }}</span>
            <p>{{ score.text }}</p>
          </div>
        </div>
        <p v-if="activeMetric.note" class="mm-note">{{ activeMetric.note }}</p>
      </div>
    </div>

    <div v-else class="mm-panel">
      <div class="mm-hardware-grid" role="group" aria-label="选择参考硬件类别">
        <button
          v-for="category in hardwareCategories"
          :key="category.id"
          type="button"
          class="mm-hardware-btn"
          :class="{ active: activeCategory.id === category.id }"
          :style="{ '--cat-color': category.color }"
          :aria-pressed="activeCategory.id === category.id"
          @click="selectCategory(category.id)"
        >
          <span class="mm-hardware-no">{{ category.no }}</span>
          <span class="mm-hardware-name">{{ category.name }}</span>
          <small>{{ category.en }}</small>
        </button>
      </div>

      <div class="mm-detail mm-hw-detail" :style="{ '--cat-color': activeCategory.color }">
        <div class="mm-detail-head">
          <div>
            <span class="mm-en">{{ activeCategory.en }}</span>
            <h3>{{ activeCategory.name }}</h3>
            <p>{{ activeCategory.summary }}</p>
          </div>
          <span class="mm-direction">{{ activeCategory.badge }}</span>
        </div>
        <div class="mm-products">
          <div v-for="product in activeCategory.products" :key="product.name" class="mm-product">
            <strong>{{ product.name }}</strong>
            <p>{{ product.detail }}</p>
          </div>
        </div>
        <p class="mm-check"><b>选型核对</b> {{ activeCategory.check }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mm {
  margin: 18px 0 26px;
  padding: 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
}

.mm-head {
  margin-bottom: 10px;
}

.mm-head strong {
  display: block;
  font-size: 14px;
  color: var(--vp-c-text-1);
}

.mm-head span {
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.mm-tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-bottom: 10px;
}

.mm-tab {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 6px;
  padding: 9px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 13px;
  font-weight: 650;
  cursor: pointer;
}

.mm-tab small {
  font-size: 10.5px;
  font-weight: 500;
  color: var(--vp-c-text-3);
}

.mm-tab.active {
  border-color: var(--vp-c-brand-1);
  background: color-mix(in srgb, var(--vp-c-brand-1) 9%, var(--vp-c-bg));
  color: var(--vp-c-text-1);
}

.mm-panel {
  padding: 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg);
}

.mm-subtabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 9px;
}

.mm-subtab {
  padding: 5px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 12px;
  cursor: pointer;
}

.mm-subtab.active {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-1);
  color: #fff;
  font-weight: 650;
}

.mm-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-bottom: 10px;
}

.mm-pill {
  padding: 4px 9px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  cursor: pointer;
}

.mm-pill:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-text-1);
}

.mm-pill.active {
  border-color: var(--vp-c-brand-1);
  background: color-mix(in srgb, var(--vp-c-brand-1) 13%, transparent);
  color: var(--vp-c-text-1);
  font-weight: 650;
}

.mm-detail {
  padding: 12px;
  border: 1px solid color-mix(in srgb, var(--vp-c-brand-1) 24%, var(--vp-c-divider));
  border-left: 4px solid var(--vp-c-brand-1);
  border-radius: 11px;
  background: var(--vp-c-bg-soft);
}

.mm-detail-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}

.mm-en {
  font-size: 11px;
  font-weight: 650;
  color: var(--vp-c-brand-1);
}

.mm-detail h3 {
  margin: 4px 0 3px;
  font-size: 18px;
  line-height: 1.35;
}

.mm-detail-head p {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.mm-direction {
  max-width: 30%;
  padding: 5px 8px;
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 11px;
  line-height: 1.5;
}

.mm-scores {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 6px;
}

.mm-score {
  min-width: 0;
  padding: 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 9px;
  background: var(--vp-c-bg);
}

.mm-score-no {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  margin-bottom: 4px;
  border-radius: 999px;
  background: var(--vp-c-brand-1);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
}

.mm-score p {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}

.mm-score.undefined {
  border-style: dashed;
  opacity: 0.72;
}

.mm-score.undefined .mm-score-no {
  background: var(--vp-c-text-3);
}

.mm-note {
  margin: 9px 0 0;
  padding: 7px 9px;
  border-radius: 8px;
  background: color-mix(in srgb, #d97706 9%, var(--vp-c-bg));
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  line-height: 1.65;
}

.mm-hardware-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
  margin-bottom: 10px;
}

.mm-hardware-btn {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  min-width: 0;
  padding: 7px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 9px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  text-align: left;
  cursor: pointer;
}

.mm-hardware-btn:hover {
  border-color: var(--cat-color);
}

.mm-hardware-btn.active {
  border-color: var(--cat-color);
  background: color-mix(in srgb, var(--cat-color) 10%, var(--vp-c-bg));
  color: var(--vp-c-text-1);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--cat-color) 20%, transparent);
}

.mm-hardware-no {
  font-size: 10px;
  font-weight: 700;
  color: var(--cat-color);
}

.mm-hardware-name {
  font-size: 12px;
  font-weight: 650;
  line-height: 1.35;
}

.mm-hardware-btn small {
  font-size: 10px;
  color: var(--vp-c-text-3);
  line-height: 1.3;
}

.mm-hw-detail {
  border-color: color-mix(in srgb, var(--cat-color) 28%, var(--vp-c-divider));
  border-left-color: var(--cat-color);
}

.mm-hw-detail .mm-en {
  color: var(--cat-color);
}

.mm-hw-detail .mm-direction {
  background: color-mix(in srgb, var(--cat-color) 11%, var(--vp-c-bg));
}

.mm-products {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px;
}

.mm-product {
  padding: 9px 10px;
  border-radius: 9px;
  background: var(--vp-c-bg);
}

.mm-product strong {
  display: block;
  margin-bottom: 3px;
  font-size: 12.5px;
  color: var(--vp-c-text-1);
}

.mm-product p {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.mm-check {
  margin: 9px 0 0;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  line-height: 1.65;
}

.mm-check b {
  margin-right: 6px;
  color: var(--cat-color);
}

@media (max-width: 860px) {
  .mm-scores {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .mm-hardware-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 760px) {
  .mm {
    padding: 12px;
  }

  .mm-direction {
    max-width: 100%;
  }

  .mm-scores {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .mm-products {
    grid-template-columns: 1fr;
  }
}
</style>
