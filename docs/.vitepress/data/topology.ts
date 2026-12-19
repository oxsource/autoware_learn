export type CategoryId =
  | 'architecture'
  | 'installation'
  | 'simulation'
  | 'tutorials'
  | 'reference-design'
  | 'datasets'
  | 'knowledge'

export interface Category {
  id: CategoryId
  label: string
  en: string
  color: string
  soft: string
  description: string
}

export const categories: Category[] = [
  {
    id: 'architecture',
    label: '架构设计',
    en: 'Architecture',
    color: '#3f2ee3',
    soft: 'rgba(63, 46, 227, 0.12)',
    description: 'Autoware 如何拆分模块、组织仓库与定义接口：先看清全景。'
  },
  {
    id: 'installation',
    label: '安装',
    en: 'Installation',
    color: '#0284c7',
    soft: 'rgba(2, 132, 199, 0.12)',
    description: 'Docker、源码、Core 三条路线，以及数据与模型的准备。'
  },
  {
    id: 'simulation',
    label: '仿真',
    en: 'Simulation',
    color: '#0d9488',
    soft: 'rgba(13, 148, 136, 0.12)',
    description: '规划仿真、Rosbag 回放、数字孪生与场景评测。'
  },
  {
    id: 'tutorials',
    label: '教程',
    en: 'Tutorials',
    color: '#d97706',
    soft: 'rgba(217, 119, 6, 0.12)',
    description: '从仿真到实车：集成、建图、标定、调参、模型训练与调试。'
  },
  {
    id: 'reference-design',
    label: '参考设计',
    en: 'Reference Design',
    color: '#db2777',
    soft: 'rgba(219, 39, 119, 0.12)',
    description: '按场景选择指南与平台，理解指标与参考硬件。'
  },
  {
    id: 'datasets',
    label: '数据集',
    en: 'Datasets',
    color: '#7c3aed',
    soft: 'rgba(124, 58, 237, 0.12)',
    description: '官方合作数据集的下载、格式、回放与匿名化。'
  },
  {
    id: 'knowledge',
    label: '知识索引',
    en: 'Knowledge',
    color: '#0891b2',
    soft: 'rgba(8, 145, 178, 0.12)',
    description: '知识图谱、学习路线、官方映射、术语与命令速查。'
  }
]

export interface PageNode {
  id: string
  pageId: string
  label: string
  en: string
  category: CategoryId
  summary: string
  to: string
  prereq: string[]
  official: string[]
  keyPoints: string[]
}

const DOCS = 'https://docs.autoware.org/main'

/**
 * 站点全部 41 个页面节点：首页 + 6 个方向 + 知识索引。
 * keyPoints 同时作为占位页与知识图谱的「本节精要」数据源。
 */
export const pages: PageNode[] = [
  {
    id: 'home',
    pageId: 'H1',
    label: '首页总览',
    en: 'Home',
    category: 'knowledge',
    summary: '六个方向与知识索引的总入口：先定位，再选路线，最后进入页面。',
    to: '/',
    prereq: [],
    official: [`${DOCS}/`],
    keyPoints: [
      '6 个方向：架构设计、安装、仿真、教程、参考设计、数据集',
      '4 条学习路线：快速跑通、架构理解、实车集成、数据与模型',
      '每页顶部有「本节精要」，文末保留官方原文引用',
      '本站是学习整理站点，不取代官方文档，以官方原文为准'
    ]
  },

  // ---------- 一、架构设计（7） ----------
  {
    id: 'architecture-overview',
    pageId: 'A1',
    label: '架构总览',
    en: 'Architecture Overview',
    category: 'architecture',
    summary: 'Autoware 2.0.0 的分层全景：microautonomy、Core/Universe/Index 仓库模型、七栈与规划生成器/选择器。',
    to: '/architecture/',
    prereq: ['home'],
    official: [
      `${DOCS}/design/`,
      `${DOCS}/design/autoware-concepts/`,
      `${DOCS}/design/autoware-system-capabilities/`,
      `${DOCS}/design/autoware-architecture-v1/`,
      `${DOCS}/design/autoware-architecture-v2/`,
      `${DOCS}/design/repository-structure/`
    ],
    keyPoints: [
      'Autoware 以 microautonomy 为理念：按需组合组件，而非固定单体',
      '仓库分层：Core（质量基线）← Universe（社区扩展）← Index（扩展注册表）',
      '架构 1.0 以七栈描述组件；架构 2.0 引入 Generator–Selector，Selector 在 2.0.0 尚未启用',
      '后续架构、安装、仿真与教程页面都建立在本页的全景之上'
    ]
  },
  {
    id: 'concepts-repos',
    pageId: 'A2',
    label: '核心概念与仓库模型',
    en: 'Concepts & Repositories',
    category: 'architecture',
    summary: '理解仓库模型与依赖方向，以及 .repos 文件如何把多个仓库固定到同一版本。',
    to: '/architecture/concepts-repos',
    prereq: ['architecture-overview'],
    official: [
      `${DOCS}/design/autoware-concepts/`,
      `${DOCS}/design/repository-structure/`,
      `${DOCS}/design/repos-files/`,
      `${DOCS}/design/versioning-and-release/`
    ],
    keyPoints: [
      'Core 由 AWF 维护；Universe 依赖 Core，Core 不反向依赖 Universe',
      'Autoware Index 是社区扩展包注册表，可用 aw-index-cli 生成 .repos',
      '关键仓库：autoware_core、autoware_universe、autoware_launch、autoware_adapi_msgs；外层 autoware 元仓库聚合引用',
      '版本由 .repos + Git tag 固定：Autoware 2.0.0 对应 Core 1.10.0、Universe 0.53.1'
    ]
  },
  {
    id: 'architecture-v2',
    pageId: 'A3',
    label: '架构 2.0：生成器—选择器',
    en: 'Architecture 2.0: Generator–Selector',
    category: 'architecture',
    summary: '从固定管线走向「生成器产生候选轨迹、选择器评估挑选」的架构 2.0 数据流。',
    to: '/architecture/architecture-v2',
    prereq: ['architecture-overview', 'concepts-repos'],
    official: [
      `${DOCS}/design/autoware-architecture-v2/`,
      `${DOCS}/design/`
    ],
    keyPoints: [
      '固定管线通过 planning_setting 选择单一生成器，例如 rule_based 或 diffusion_planner',
      'Generator 输出候选轨迹，Selector 负责评估挑选，但 Autoware 2.0.0 的 Selector 尚未运行',
      '2.0.0 集成 Diffusion Planner、tensorrt_vad / Vision Pilot 等 AI 模型与组件',
      '学习时先分清“已启用”与“路线图规划”，避免把 2.0 规划能力误当成现状'
    ]
  },
  {
    id: 'components-environment',
    pageId: 'A4',
    label: '组件栈（上）：传感、地图、定位、感知',
    en: 'Components: Environment',
    category: 'architecture',
    summary: '传感、地图、定位与感知四个前端组件的输入、输出和关键数据。',
    to: '/architecture/components-environment',
    prereq: ['architecture-overview'],
    official: [
      `${DOCS}/design/autoware-architecture-v1/components/sensing/`,
      `${DOCS}/design/autoware-architecture-v1/components/map/`,
      `${DOCS}/design/autoware-architecture-v1/components/localization/`,
      `${DOCS}/design/autoware-architecture-v1/components/perception/`
    ],
    keyPoints: [
      'Sensing 接收 LiDAR、相机、雷达与 GNSS/INS 等原始数据并输出标准化消息',
      'Map 加载 Lanelet2 矢量地图、PCD 点云与投影信息，供定位与规划使用',
      'Localization 组合 GNSS/INS、LiDAR/相机匹配与 EKF 输出车辆位姿与 twist',
      'Perception 输出目标识别、障碍物分割与红绿灯状态等供规划使用'
    ]
  },
  {
    id: 'components-planning',
    pageId: 'A5',
    label: '组件栈（下）：规划、控制、车辆接口',
    en: 'Components: Planning & Control',
    category: 'architecture',
    summary: '规划、控制与车辆接口如何把目标轨迹变成可执行的控制指令。',
    to: '/architecture/components-planning',
    prereq: ['architecture-overview', 'components-environment'],
    official: [
      `${DOCS}/design/autoware-architecture-v1/components/planning/`,
      `${DOCS}/design/autoware-architecture-v1/components/control/`,
      `${DOCS}/design/autoware-architecture-v1/components/vehicle/`
    ],
    keyPoints: [
      'Planning 分为 mission / behavior / motion / validation 四层，输出轨迹与速度',
      'Control 通过 trajectory follower、shift decider、vehicle command gate 等生成控制指令',
      'Operation mode、MRM 与 checkers 负责故障安全与运行模式切换',
      'Vehicle interface 把控制指令转成线控信号，并回传车辆状态'
    ]
  },
  {
    id: 'interfaces',
    pageId: 'A6',
    label: '接口设计',
    en: 'Interface Design',
    category: 'architecture',
    summary: '三类接口划分边界，四种通信方式落到 ROS 2 的 Service 与 Topic。',
    to: '/architecture/interfaces',
    prereq: ['architecture-overview', 'concepts-repos'],
    official: [
      `${DOCS}/design/autoware-architecture-v1/interfaces/`,
      `${DOCS}/design/autoware-architecture-v1/interfaces/components/`
    ],
    keyPoints: [
      '三类接口：AD API（应用 ↔ Autoware）、组件接口（组件之间）、局部接口（组件内部）',
      '四种通信方式：Function Call（Service）、Notification（reliable + transient_local Topic）、Reliable Stream、Realtime Stream',
      '命名约定：组件接口采用 `/<component>/<interface>`；AD API 采用 `/api/...`（规范建议 `/<component>/api/...`）',
      '功能调用使用统一 ResponseStatus；数据结构约定避免跨接口共享内部类型'
    ]
  },
  {
    id: 'launch-runtime',
    pageId: 'A7',
    label: '启动与运行架构',
    en: 'Launch & Runtime',
    category: 'architecture',
    summary: 'autoware_launch 如何按启动配置、车辆/传感器模型与地图装配出运行系统。',
    to: '/architecture/launch-runtime',
    prereq: ['architecture-overview', 'interfaces'],
    official: [
      `${DOCS}/design/autoware-architecture-v1/node-diagram/`,
      `${DOCS}/tutorials/integrating-autoware/launch-autoware/`
    ],
    keyPoints: [
      'autoware_launch 提供 planning_simulator、logging_simulator、e2e_simulator 三类启动配置',
      '通过 vehicle_model、sensor_model、map_path 等参数装配对应车辆、传感器与地图包',
      '数据目录示例：~/autoware_data/maps/sample-map-planning；模型与其余数据位于 ~/autoware_data',
      '节点图可用 ros2_graph / rqt 查看；启动前务必 source 对应工作空间'
    ]
  },

  // ---------- 二、安装（6） ----------
  {
    id: 'installation-overview',
    pageId: 'I1',
    label: '安装总览与路线选择',
    en: 'Installation Overview',
    category: 'installation',
    summary: '先确认平台与硬件，再在 Universe/Core、Docker/源码/Debian 之间做选择。',
    to: '/installation/',
    prereq: ['home'],
    official: [`${DOCS}/installation/`],
    keyPoints: [
      '官方支持 Ubuntu 22.04 + ROS 2 Humble 与 Ubuntu 24.04 + ROS 2 Jazzy（amd64 / arm64）',
      '推荐最低 8 核 CPU、16 GB RAM；GPU 可选，但神经网络感知与红绿灯功能需要 NVIDIA GPU',
      'Autoware Universe 包含全栈与第三方包；Core 只含基础包且无 NVIDIA 依赖',
      '安装路线：Docker（快速开始）、源码（需要定制环境）、Debian 包（Core）'
    ]
  },
  {
    id: 'docker-installation',
    pageId: 'I2',
    label: 'Docker 安装（Universe）',
    en: 'Docker Installation',
    category: 'installation',
    summary: '用 GHCR 预构建镜像最快跑起完整 Autoware Universe，并保留开发与部署扩展。',
    to: '/installation/docker',
    prereq: ['installation-overview'],
    official: [`${DOCS}/installation/autoware/docker-installation/`],
    keyPoints: [
      'GHCR 镜像 tag 带发行版与版本，例如 ghcr.io/autowarefoundation/autoware:universe-jazzy-2.0.0',
      '前置：Docker、NVIDIA Container Toolkit 与驱动；clone autoware 仓库并 checkout tag 2.0.0',
      '通过 Ansible role 安装运行依赖；runtime quick start 可运行样例 demo',
      '提供 devel / basic / demo Compose、devcontainer 与 buildx bake 等不同用法'
    ]
  },
  {
    id: 'source-installation',
    pageId: 'I3',
    label: '源码安装（Universe）',
    en: 'Source Installation',
    category: 'installation',
    summary: '需要细粒度控制环境或定制代码时，用 vcs + rosdep + colcon 从源码构建。',
    to: '/installation/source',
    prereq: ['installation-overview'],
    official: [`${DOCS}/installation/autoware/source-installation/`],
    keyPoints: [
      '前置：Ubuntu、ROS 2（Humble 或 Jazzy）与开发依赖；clone 后 checkout 2.0.0',
      '核心步骤：vcs import repositories/autoware.repos → rosdep install → colcon build',
      'install_dev_env 脚本可安装开发环境（可选择包含或跳过 NVIDIA 支持）',
      '构建前 source ROS 与工作空间；ccache 可加速；网络与 console 设置见后续页面'
    ]
  },
  {
    id: 'core-installation',
    pageId: 'I4',
    label: 'Autoware Core 安装',
    en: 'Autoware Core Installation',
    category: 'installation',
    summary: '只安装质量基线包集合：Core 的 Docker、源码与 Debian 三种获取方式。',
    to: '/installation/core',
    prereq: ['installation-overview'],
    official: [
      `${DOCS}/installation/autoware/core-docker-installation/`,
      `${DOCS}/installation/autoware/core-source-installation/`,
      `${DOCS}/installation/autoware/core-debian-installation/`
    ],
    keyPoints: [
      'Core 是 AWF 维护的质量基线包集合，适合不需要 ML 感知的部署',
      '安装路线：Core Docker、Core 源码、Core Debian 包（ros-jazzy-autoware-core）',
      'Debian 包版本可能落后于 release pin 的版本；精确版本请用源码或 Docker',
      '依赖方向：Core 不依赖 Universe；Universe 依赖 Core'
    ]
  },
  {
    id: 'artifacts',
    pageId: 'I5',
    label: '地图、模型与数据准备',
    en: 'Maps, Models & Artifacts',
    category: 'installation',
    summary: 'Autoware 运行前需要的 ~/autoware_data 布局、artifacts 下载方式与模型变体。',
    to: '/installation/artifacts',
    prereq: ['installation-overview'],
    official: [
      `${DOCS}/installation/autoware/source-installation/`,
      `${DOCS}/installation/autoware/docker-installation/`
    ],
    keyPoints: [
      '数据默认放在 ~/autoware_data：maps、ml_models 等子目录',
      '可用 Ansible tags artifacts 或 demo_artifacts 下载样例地图、rosbag 与模型',
      '2.0.0 的模型使用 Hugging Face 的变体目录结构（例如 lidar_centerpoint/tiny/）',
      '无 CUDA 环境可使用 CPU 检测器/红绿灯识别；详见「无 CUDA 运行」指南'
    ]
  },
  {
    id: 'settings-tools',
    pageId: 'I6',
    label: '开发者设置、工具与部署',
    en: 'Developer Settings & Tools',
    category: 'installation',
    summary: '网络/DDS/Zenoh 配置、console、相关工具与 Open AD Kit 部署入口。',
    to: '/installation/settings',
    prereq: ['installation-overview'],
    official: [
      `${DOCS}/installation/additional-settings-for-developers/`,
      `${DOCS}/installation/additional-settings-for-developers/network-configuration/`,
      `${DOCS}/installation/related-tools/`,
      `${DOCS}/installation/autoware/autoware-index/`
    ],
    keyPoints: [
      '网络配置覆盖 CycloneDDS、DDS 设置、lo 多播、Zenoh 与多机通信',
      'console 设置影响 ROS 2 日志输出显示',
      '相关工具：autoware_tools、仿真器（如 scenario_simulator_v2）、标定工具、Colcon Dashboard',
      'Open AD Kit 是容器化部署与集成参考；Autoware Index 用于引入社区扩展包'
    ]
  },

  // ---------- 三、仿真（8） ----------
  {
    id: 'simulation-overview',
    pageId: 'S1',
    label: '仿真总览与选型',
    en: 'Simulation Overview',
    category: 'simulation',
    summary: '先分清四类仿真各自验证什么，再选择规划仿真、回放、数字孪生或场景评测。',
    to: '/simulation/',
    prereq: ['installation-overview', 'artifacts'],
    official: [
      `${DOCS}/simulation/`,
      `${DOCS}/simulation/planning-simulation/`
    ],
    keyPoints: [
      '四类仿真：规划仿真（planning simulator）、Rosbag 回放、数字孪生（AWSIM 等）、场景仿真/评测',
      '规划仿真验证规划控制逻辑；数字孪生验证端到端传感器；Rosbag 回放复现真实数据；场景仿真用于标准化评测',
      '三类常用 launch：planning_simulator.launch.xml、logging_simulator.launch.xml、e2e_simulator.launch.xml',
      '按目标选择：先跑规划仿真，再按需进入回放、场景评测或数字孪生'
    ]
  },
  {
    id: 'lane-driving',
    pageId: 'S2',
    label: '规划仿真：车道行驶主流程',
    en: 'Planning Simulation: Lane Driving',
    category: 'simulation',
    summary: '从启动 planning simulator 到设置初始/目标位姿并起步的四步主流程。',
    to: '/simulation/planning/lane-driving',
    prereq: ['simulation-overview', 'artifacts'],
    official: [`${DOCS}/simulation/planning-simulation/lane-driving/`],
    keyPoints: [
      '启动前 source ~/autoware/install/setup.bash；地图路径使用 $HOME 而不是 ~',
      '启动 planning_simulator.launch.xml，搭配 sample_vehicle、sample_sensor_kit 与 sample-map-planning',
      '四步：启动 → P 键设初始位姿 → G 键设目标位姿 → Auto 按钮或 /api/operation_mode/change_to_autonomous 服务起步',
      '默认场景最高速度约 15 km/h；需要更高速度时按调参说明修改规划参数'
    ]
  },
  {
    id: 'basic-scenarios',
    pageId: 'S3',
    label: '规划仿真：基础场景',
    en: 'Planning Simulation: Basic Scenarios',
    category: 'simulation',
    summary: '在车道行驶主流程之上，通过不同初始/目标位姿体验泊车、靠边与变道。',
    to: '/simulation/planning/basic-scenarios',
    prereq: ['lane-driving'],
    official: [
      `${DOCS}/simulation/planning-simulation/parking/`,
      `${DOCS}/simulation/planning-simulation/pull-over-out/`,
      `${DOCS}/simulation/planning-simulation/lane-change/`
    ],
    keyPoints: [
      '泊车：在停车场设置目标位姿，LaneDriving 进入停车场后切换到 Parking，自由空间规划倒车入库',
      '靠边驶出 / 靠边停车：由 start planner / goal planner 规划从路肩汇入或驶向路肩的路径',
      '变道：使用 Nishishinjuku 地图，在相邻车道设置初始位姿与目标位姿后按 Auto 触发 lane change',
      '各场景共用 planning simulator 启动流程；泊车、靠边用 sample map，变道与后续人行横道需 Nishishinjuku 地图'
    ]
  },
  {
    id: 'advanced-scenarios',
    pageId: 'S4',
    label: '规划仿真：进阶场景',
    en: 'Planning Simulation: Advanced Scenarios',
    category: 'simulation',
    summary: '放置假车/假人、避障、红绿灯与人行横道等交互式验证场景。',
    to: '/simulation/planning/advanced-scenarios',
    prereq: ['lane-driving'],
    official: [
      `${DOCS}/simulation/planning-simulation/placing-objects/`,
      `${DOCS}/simulation/planning-simulation/avoidance/`,
      `${DOCS}/simulation/planning-simulation/traffic-light/`,
      `${DOCS}/simulation/planning-simulation/crosswalk/`
    ],
    keyPoints: [
      'Interactive 模式下可放置假车/假人；速度参数只影响新放置的对象',
      '支持 Delete All 清除对象，并可用快捷键操作；避障由规划器根据障碍物绕行',
      '红绿灯场景可设置、更新与重置信号灯状态',
      '人行横道场景用于验证减速、停车与通行逻辑'
    ]
  },
  {
    id: 'launch-gui',
    pageId: 'S5',
    label: 'CLI 与 Autoware Launch GUI',
    en: 'CLI & Launch GUI',
    category: 'simulation',
    summary: '用命令行或 Launch GUI 管理三类启动配置、Profile 与常用参数。',
    to: '/simulation/launch-gui',
    prereq: ['simulation-overview'],
    official: [`${DOCS}/simulation/planning-simulation/using-launch-gui/`],
    keyPoints: [
      '分清 planning_simulator、logging_simulator、e2e_simulator 三种 launch 配置的用途',
      'Autoware Launch GUI 可启动车道行驶/logging 仿真并监控运行状态',
      '通过 Profile 切换参数配置；常见参数 map_path、vehicle_model、sensor_model 需与场景一致',
      '修改参数后重启对应 launch，并用 RViz 与 AutowareStatePanel 验证'
    ]
  },
  {
    id: 'rosbag-replay',
    pageId: 'S6',
    label: 'Rosbag 回放仿真',
    en: 'Rosbag Replay Simulation',
    category: 'simulation',
    summary: '用真实采集的 rosbag 驱动 Autoware：准备地图与 bag，启动 logging simulator 并回放。',
    to: '/simulation/rosbag-replay',
    prereq: ['simulation-overview', 'artifacts'],
    official: [`${DOCS}/simulation/rosbag-replay-simulation/`],
    keyPoints: [
      '准备与 bag 匹配的样例地图，并确认 bag 内容与时间戳',
      '启动 logging_simulator.launch.xml，再用 `ros2 bag play <bag> -r 0.2` 回放（速率可调）',
      '在 RViz 的 Views 面板把 Target Frame 从 viewer 改为 base_link 以聚焦自车，并可切换 Third Person Follower 视角',
      '注意样例 bag 不含图像数据，红绿灯识别无法测试且检测精度会下降；出现时间戳警告属正常现象'
    ]
  },
  {
    id: 'awsim',
    pageId: 'S7',
    label: '数字孪生仿真：AWSIM',
    en: 'Digital Twin: AWSIM',
    category: 'simulation',
    summary: '用 AWSIM 在虚拟城市中跑端到端仿真：先启动 AWSIM，再启动 e2e_simulator。',
    to: '/simulation/awsim',
    prereq: ['simulation-overview', 'installation-overview'],
    official: [
      `${DOCS}/simulation/digital-twin-simulation/awsim-tutorial/`,
      `${DOCS}/simulation/digital-twin-simulation/compatibility-test/`
    ],
    keyPoints: [
      'AWSIM 是数字孪生仿真器，常与 Shinjuku-Map 搭配验证端到端 E2E 仿真',
      '推荐按文档使用 Quick Start Demo 或 URP 轻量版',
      '启动顺序：先启动 AWSIM，再运行 e2e_simulator.launch.xml，sensor_model 使用 awsim_sensor_kit',
      'Docker Compose 可简化启动；其他仿真器见兼容性测试入口'
    ]
  },
  {
    id: 'scenario-eval',
    pageId: 'S8',
    label: '场景仿真与评测（延伸）',
    en: 'Scenario Simulation & Evaluation',
    category: 'simulation',
    summary: '用 scenario_simulator_v2 与 driving_log_replayer_v2 做可重复的场景测试与评测。',
    to: '/simulation/scenario-eval',
    prereq: ['simulation-overview', 'lane-driving'],
    official: [
      `${DOCS}/simulation/scenario-simulation/scenario-simulator/installation/`,
      `${DOCS}/simulation/scenario-simulation/scenario-simulator/scenario-test-simulation/`,
      `${DOCS}/simulation/scenario-simulation/driving-log-replayer/`,
      `${DOCS}/simulation/evaluation/`
    ],
    keyPoints: [
      'scenario_simulator_v2 用于场景测试与 random test；Autoware 2.0.0 对应工具版本为 22.0.0',
      'driving_log_replayer_v2 用于回放行驶日志并评测，依赖条件需按文档准备',
      'Evaluation 页面汇总定位/场景等评测方法与工具入口',
      '场景仿真属于延伸评测能力：先把规划仿真与 Rosbag 回放跑通再进入'
    ]
  },

  // ---------- 四、教程（8） ----------
  {
    id: 'tutorials-overview',
    pageId: 'T1',
    label: '教程总览与阅读地图',
    en: 'Tutorials Overview',
    category: 'tutorials',
    summary: '教程三部分与实车集成 8 步全流程：知道先看哪篇、按什么顺序看。',
    to: '/tutorials/',
    prereq: ['simulation-overview'],
    official: [
      `${DOCS}/tutorials/`,
      `${DOCS}/tutorials/integrating-autoware/overview/`
    ],
    keyPoints: [
      '教程三部分：Integrating Autoware（实车集成 8 步）、Training ML models（模型训练与部署）、Others（开发/调试/评测）',
      '前置假设：已安装 Autoware 并跑过仿真；否则先回到安装与仿真页面',
      '实车集成主线：建仓库 → 车辆/传感器模型 → 车辆接口 → 建图 → 启动 → 调参评测 → AWSIM → 传感器',
      '按目标选读：实车集成按 8 步顺序；模型训练与开发调试可独立选读'
    ]
  },
  {
    id: 'integration-overview',
    pageId: 'T2',
    label: '实车集成：总体流程与仓库',
    en: 'Integration: Overview & Repositories',
    category: 'tutorials',
    summary: '实车集成第 1 步：准备硬件、创建 Autoware 元仓库并适配自己的车辆/传感器 launch。',
    to: '/tutorials/integration/overview',
    prereq: ['tutorials-overview'],
    official: [
      `${DOCS}/tutorials/integrating-autoware/overview/`,
      `${DOCS}/tutorials/integrating-autoware/creating-your-autoware-repositories/creating-autoware-repositories/`
    ],
    keyPoints: [
      '前置硬件：满足安装要求的车载计算机 + 线控接口 + LiDAR（IMU、相机、GNSS 可选）',
      '创建自己的 Autoware 元仓库，并准备 YOUR_VEHICLE_launch / YOUR_SENSOR_KIT_launch 等描述包',
      'Autoware 2.0.0 中 sample vehicle/sensor kit 位于 autoware_launch 仓库；复制示例后适配你的 fork',
      '更新 repositories/autoware.repos 指向你的 fork，并先验证 planning simulator 能加载你的车辆与传感包'
    ]
  },
  {
    id: 'vehicle-sensor',
    pageId: 'T3',
    label: '实车集成：车辆/传感器模型与标定',
    en: 'Integration: Vehicle & Sensor Models',
    category: 'tutorials',
    summary: '描述车辆几何与传感器安装位置，并完成内参、外参与多传感器标定。',
    to: '/tutorials/integration/vehicle-sensor',
    prereq: ['integration-overview'],
    official: [
      `${DOCS}/tutorials/integrating-autoware/creating-vehicle-and-sensor-model/`,
      `${DOCS}/tutorials/integrating-autoware/creating-vehicle-and-sensor-model/calibrating-sensors/`,
      `${DOCS}/tutorials/integrating-autoware/creating-vehicle-and-sensor-model/creating-individual-params/`
    ],
    keyPoints: [
      '车辆模型描述尺寸与运动学参数（如轴距、轮距、车辆轮廓），用于控制与规划适配',
      '传感器模型包含 URDF 与内参/外参；extrinsic 需要提前标定',
      '标定类型：相机内参、外参、LiDAR-Camera、LiDAR-IMU、LiDAR-LiDAR、地面 LiDAR 标定',
      '把标定结果写入 individual params 与 sensor description 后再启动验证'
    ]
  },
  {
    id: 'vehicle-interface',
    pageId: 'T4',
    label: '实车集成：车辆接口',
    en: 'Integration: Vehicle Interface',
    category: 'tutorials',
    summary: '实现 vehicle_interface 包：把控制指令发给线控底盘，并把车辆状态回报给 Autoware。',
    to: '/tutorials/integration/vehicle-interface',
    prereq: ['integration-overview'],
    official: [
      `${DOCS}/tutorials/integrating-autoware/creating-vehicle-interface-package/vehicle-interface/`,
      `${DOCS}/tutorials/integrating-autoware/creating-vehicle-interface-package/creating-vehicle-interface/`,
      `${DOCS}/tutorials/integrating-autoware/creating-vehicle-interface-package/ackermann-kinematic-model/`,
      `${DOCS}/tutorials/integrating-autoware/creating-vehicle-interface-package/customizing-for-differential-drive-model/`
    ],
    keyPoints: [
      'vehicle_interface 包两个职责：接收 vehicle_cmd_gate 命令驱动车辆；向 Autoware 上报车辆状态',
      '先遵循车辆接口设计规范，再按底盘类型选择 Ackermann 或差速运动学模型',
      'Ackermann 示例可参考官方 sample；差速车型参考 differential drive 定制指南',
      '完成线控对接后，在仿真与实车验证控制模式切换和状态反馈'
    ]
  },
  {
    id: 'maps',
    pageId: 'T5',
    label: '实车集成：建图与地图',
    en: 'Integration: Maps',
    category: 'tutorials',
    summary: '准备点云地图、Lanelet2 矢量地图与投影信息：制作流程、工具与 SLAM 方案选择。',
    to: '/tutorials/integration/maps',
    prereq: ['integration-overview'],
    official: [
      `${DOCS}/tutorials/integrating-autoware/creating-maps/`,
      `${DOCS}/tutorials/integrating-autoware/creating-maps/creating-vector-map/`,
      `${DOCS}/tutorials/integrating-autoware/creating-maps/open-source-slam/slam-comparison/`,
      `${DOCS}/tutorials/integrating-autoware/creating-maps/converting-utm-to-mgrs-map/`,
      `${DOCS}/tutorials/integrating-autoware/creating-maps/pointcloud-map-pre-processing/`
    ],
    keyPoints: [
      'Autoware 需要点云地图（PCD）、矢量地图（Lanelet2 .osm）与投影信息',
      '点云地图可用 SLAM 工具制作；矢量地图可用 Vector Map Builder 或 Lanelet2 工具编辑',
      'Lanelet2 元素含 lane、lanelet、regulatory element，以及停止线、人行横道、红绿灯、检测区域、减速带等',
      'SLAM 方案按场景比较（如 FAST-LIO、LIO-SAM、SC 系列）；UTM→MGRS 转换与点云预处理是常见步骤'
    ]
  },
  {
    id: 'launch-tuning',
    pageId: 'T6',
    label: '实车集成：启动、调参与评测',
    en: 'Integration: Launch, Tune & Evaluate',
    category: 'tutorials',
    summary: '按模块启动 Autoware，定位瓶颈并调参，最后用指标评测控制与实时性能。',
    to: '/tutorials/integration/launch-tuning',
    prereq: ['vehicle-sensor', 'vehicle-interface', 'maps'],
    official: [
      `${DOCS}/tutorials/integrating-autoware/launch-autoware/`,
      `${DOCS}/tutorials/integrating-autoware/tuning-parameters-and-performance/tuning-parameters/`,
      `${DOCS}/tutorials/integrating-autoware/tuning-parameters-and-performance/evaluation/evaluating-controller-performance/`,
      `${DOCS}/tutorials/integrating-autoware/tuning-parameters-and-performance/evaluation/evaluating-real-time-performance/`,
      `${DOCS}/tutorials/others/reducing-start-delays/`
    ],
    keyPoints: [
      'launch-autoware 按模块组织：sensing / map / localization / perception / planning / control / vehicle / system',
      '启动后分模块验证：地图加载 → 定位 → 感知 → 规划 → 控制 → 车辆接口',
      '调参重点：定位、感知、规划；性能评测关注控制器性能与实时性/时延',
      '减少启动延迟需检查启动顺序与等待项；后续还要接入 AWSIM 与相机等传感器'
    ]
  },
  {
    id: 'ml-models',
    pageId: 'T7',
    label: '模型训练与部署',
    en: 'Model Training & Deployment',
    category: 'tutorials',
    summary: '训练红绿灯分类、CenterPoint 3D 检测与 YOLOX 细检测模型，并转 ONNX 部署。',
    to: '/tutorials/ml-models',
    prereq: ['tutorials-overview', 'artifacts'],
    official: [
      `${DOCS}/tutorials/training-machine-learning-models/training-models/`,
      `${DOCS}/installation/autoware/source-installation/`
    ],
    keyPoints: [
      '支持训练红绿灯分类器、CenterPoint 3D 检测器、YOLOX 红绿灯细检测',
      '按文档准备自有数据与对应格式（如分类/VOC 示例、YOLOX 数据流程）',
      '训练后转换为 ONNX，并部署到 ~/autoware_data/ml_models 的对应变体目录',
      '部署后确认 launch 参数与 2.0.0 的 Hugging Face 目录布局一致'
    ]
  },
  {
    id: 'dev-debug',
    pageId: 'T8',
    label: '开发与调试技巧',
    en: 'Development & Debugging',
    category: 'tutorials',
    summary: '开发、调试与评测常用技巧：自定义消息、colcon/ccache、调试工具、无 CUDA 运行等。',
    to: '/tutorials/dev-debug',
    prereq: ['tutorials-overview'],
    official: [
      `${DOCS}/tutorials/others/debug-autoware/`,
      `${DOCS}/tutorials/others/advanced-usage-of-colcon/`,
      `${DOCS}/tutorials/others/running-autoware-without-cuda/`,
      `${DOCS}/tutorials/others/using-divided-map/`,
      `${DOCS}/tutorials/others/applying-clang-tidy-to-ros-packages/`
    ],
    keyPoints: [
      '开发：添加自定义 ROS 消息、colcon 进阶与 ccache、clang-tidy、固定依赖版本、组件依赖分析',
      '调试：日志、ros2 CLI、RViz、rqt、ros2_graph、ros2doctor、gdb',
      '无 CUDA 环境可选 CPU 检测器/红绿灯识别；点云地图可切片后按需加载',
      '评测与研究：新节点评测流程、时间性能指标定义、场景评测、车道线检测方法比较'
    ]
  },

  // ---------- 五、参考设计（3） ----------
  {
    id: 'reference-overview',
    pageId: 'R1',
    label: '参考设计总览与选型',
    en: 'Reference Design Overview',
    category: 'reference-design',
    summary: 'Reference Design 的定义、Autoware Index 标记与四问决策树。',
    to: '/reference-design/',
    prereq: ['architecture-overview', 'tutorials-overview'],
    official: [
      `${DOCS}/reference-design/`,
      `${DOCS}/reference-design/get-started/find-your-reference-design/`
    ],
    keyPoints: [
      'Reference Design = Deployment Profile（车辆/环境/用例）+ Reference Software Stack（模块/模型/参数）',
      'Autoware Index 标记 Reference Design 条目；可在 index.autoware.org 查找',
      '决策树四问：技术成熟度（TRL）→ 环境 → 位置 → 车辆尺寸',
      'TRL 7+ 参考生产平台示例；TRL 6 及以下从设计指南开始'
    ]
  },
  {
    id: 'guidelines',
    pageId: 'R2',
    label: '参考设计指南与示例平台',
    en: 'Guidelines & Example Platforms',
    category: 'reference-design',
    summary: '按场景比较 PoV、LSA、Off-road、赛车指南与 ITRI Bus、AutoSDV、Delivery vehicle 等示例。',
    to: '/reference-design/guidelines',
    prereq: ['reference-overview'],
    official: [
      `${DOCS}/reference-design/`,
      `${DOCS}/reference-design/get-started/find-your-reference-design/`,
      `${DOCS}/reference-design/get-started/build-examples/`
    ],
    keyPoints: [
      '主要指南：PoV（高速私家车，Vision Pilot L2+/2++ → Vision Drive L4）、LSA（室内外低速）、Off-road（无图、AI/E2E）、Racing robots（RoboRacer、GoKart）',
      '示例平台/概念：ITRI Bus、AutoSDV、Delivery vehicle',
      '指南覆盖传感器、ECU、执行器、ODD、软件栈与评测，但不强制特定底盘',
      '先按决策树选指南，再读适用场景/环境/定位/关键特征对比；外部指南文档在页内给出外链'
    ]
  },
  {
    id: 'metrics-hardware',
    pageId: 'R3',
    label: '指标与参考硬件',
    en: 'Metrics & Reference Hardware',
    category: 'reference-design',
    summary: 'Meta-info / Tech-info 0–5 分指标与参考硬件分类，用于横向比较平台。',
    to: '/reference-design/metrics-hardware',
    prereq: ['reference-overview'],
    official: [
      `${DOCS}/reference-design/metrics/`,
      `${DOCS}/reference-design/reference-hw/`
    ],
    keyPoints: [
      'Meta-info 指标：openness、vehicle length、hardware/software requirements、automation level、sensors、maturity、availability 等',
      'Tech-info 指标：payload、cost、communication、speed、disengagement distance、power consumption 等',
      '指标采用 0–5 分级，用于横向比较平台与参考设计',
      '参考硬件分类：传感器、LiDAR、雷达、相机、GNSS/IMU、计算单元、线控、远程驾驶、车辆平台'
    ]
  },

  // ---------- 六、数据集（3） ----------
  {
    id: 'datasets-overview',
    pageId: 'D1',
    label: '数据集总览与使用方式',
    en: 'Datasets Overview',
    category: 'datasets',
    summary: '官方合作数据集一览、格式与下载方式，以及如何在 Autoware 中回放。',
    to: '/datasets/',
    prereq: ['installation-overview', 'rosbag-replay'],
    official: [
      `${DOCS}/datasets/`,
      `${DOCS}/datasets/data-anonymization/`
    ],
    keyPoints: [
      '官方合作数据集：Istanbul Open Dataset、Bus-ODD（ISUZU）、AutoCore.ai',
      '格式：ROS 2 bag、PCD 点云、PCAP、传感器原始数据与 topic 记录',
      '下载方式：Istanbul 使用 Google Drive；Bus-ODD 使用 AWS CLI；AutoCore.ai 直接下载 S3 zip',
      '下载后可在 Autoware 中回放；共享前可用匿名化工具处理隐私信息'
    ]
  },
  {
    id: 'datasets-catalog',
    pageId: 'D2',
    label: '数据集详解与下载',
    en: 'Datasets Catalog & Download',
    category: 'datasets',
    summary: 'Istanbul、Bus-ODD、AutoCore.ai 的传感器配置、topic、依赖与下载命令。',
    to: '/datasets/catalog',
    prereq: ['datasets-overview'],
    official: [`${DOCS}/datasets/`],
    keyPoints: [
      'Istanbul：Applanix POS LVX GNSS/INS + Hesai Pandar XT32；提供点云地图与 ROS 2 bag，以及 topic 列表和定位评测报告',
      'Bus-ODD：VLP16、2×VLP32C、Applanix POS LV 120、3×Lucid Vision Triton 5.4MP；回放原始 Applanix 消息前需构建 applanix_msgs',
      'Bus-ODD 整包约 10.9 GB；可用 aws s3 sync / ls 下载整包或单个 bag',
      'AutoCore.ai：Ouster OS1-64 的 ROS 2 bag + pcap，约 553 MB'
    ]
  },
  {
    id: 'anonymization',
    pageId: 'D3',
    label: '数据匿名化与共享',
    en: 'Data Anonymization',
    category: 'datasets',
    summary: '用 autoware_rosbag2_anonymizer 模糊图像中的隐私目标，再安全共享 bag。',
    to: '/datasets/anonymization',
    prereq: ['datasets-overview'],
    official: [`${DOCS}/datasets/data-anonymization/`],
    keyPoints: [
      'autoware_rosbag2_anonymizer 组合 GroundingDINO、OpenCLIP、SAM 2、YOLO 四个模型对图像目标模糊',
      '安装：clone 仓库、下载预训练权重、创建 venv 并 pip install；如用 mcap 先安装 rosbag2 storage mcap',
      '在 validation.json 配置 prompts，在 config/ 选择 unified model 或 YOLO 流程',
      '两种用法：统一模型直接匿名化；或先创建 YOLO 数据集/训练/验证，再做匿名化'
    ]
  },

  // ---------- 七、知识索引（5） ----------
  {
    id: 'knowledge-graph',
    pageId: 'K1',
    label: '知识图谱与六方向精要',
    en: 'Knowledge Graph & Summaries',
    category: 'knowledge',
    summary: '把全部页面节点连成可筛选、可搜索、可拖拽的交互知识图谱，并给出六方向精要总结。',
    to: '/knowledge/',
    prereq: ['home'],
    official: [`${DOCS}/`],
    keyPoints: [
      '覆盖 6 个方向与知识索引全部页面；节点按方向着色并带前置依赖边',
      '支持方向筛选、搜索高亮、拖拽、缩放、重置与点击跳转；手机端提供列表视图',
      '图谱下方按六方向汇总核心要点与必读页面',
      '图谱只表达学习关系；具体事实以各页的官方引用为准'
    ]
  },
  {
    id: 'roadmap',
    pageId: 'K2',
    label: '学习路线',
    en: 'Learning Roadmap',
    category: 'knowledge',
    summary: '4 条按目标划分的学习路线：每条含阶段目标、必读页面与过关检查点。',
    to: '/knowledge/roadmap',
    prereq: ['knowledge-graph'],
    official: [`${DOCS}/`],
    keyPoints: [
      '4 条路线：快速跑通、架构理解、实车集成、数据与模型',
      '每条路线包含阶段目标、必读页面与过关检查点',
      '按目标选一条路线走完，不必从第一页线性读到最后',
      '路线中的页面都可回到文末官方原文深入核对'
    ]
  },
  {
    id: 'official-index',
    pageId: 'K3',
    label: '官方文档全景索引',
    en: 'Official Documentation Index',
    category: 'knowledge',
    summary: '官方 6 个方向与 Home / Contributing / Community 到本站页面的映射表。',
    to: '/knowledge/official-index',
    prereq: ['knowledge-graph'],
    official: [`${DOCS}/`],
    keyPoints: [
      '把官方 6 个方向以及 Home / Contributing / Community 映射到本站页面',
      '每条标注官方 URL、必掌握要点与优先级（必读/选读/查阅）',
      '适合查漏补缺，或判断某个主题在官方文档中的原文位置',
      '遇到与官方不一致时，以官方链接原文为准'
    ]
  },
  {
    id: 'glossary',
    pageId: 'K4',
    label: '术语速查表',
    en: 'Glossary',
    category: 'knowledge',
    summary: '80+ Autoware / ROS 2 中英术语，按主题分组并支持搜索与跳转。',
    to: '/knowledge/glossary',
    prereq: ['home'],
    official: [`${DOCS}/`],
    keyPoints: [
      '80+ Autoware / ROS 2 中英术语，按主题分组',
      '覆盖 Core/Universe/Index、microautonomy、Generator/Selector、AD API、Lanelet2、PCD、EKF、NDT、MRM、TRL、ODD、PoV/LSA、E2E、rosbag、MCAP、AWSIM 等',
      '支持关键词搜索、分组筛选，并可跳转到相关页面',
      '术语解释为学习整理；规范定义以官方文档与标准为准'
    ]
  },
  {
    id: 'cheatsheet',
    pageId: 'K5',
    label: '命令与场景速查卡',
    en: 'Commands & Scenarios Cheatsheet',
    category: 'knowledge',
    summary: '把安装、仿真、教程、数据集与排障中的高频命令集中成可复制速查卡。',
    to: '/knowledge/cheatsheet',
    prereq: ['installation-overview', 'tutorials-overview'],
    official: [`${DOCS}/`],
    keyPoints: [
      '按方向分组的可复制命令与要点：安装、仿真、教程、数据集、验收与排障',
      '涵盖 vcs/rosdep/colcon、三类 launch、ros2 bag play、S3/Drive 下载、匿名化等高频操作',
      '命令注明执行目录与 source 前提；保留官方原始写法',
      '命令参数以官方文档与对应页面引用为准'
    ]
  }
]

export type PageId = (typeof pages)[number]['id']

export const pageMap: Record<string, PageNode> = Object.fromEntries(
  pages.map((page) => [page.id, page])
)

export const categoryMap: Record<CategoryId, Category> = Object.fromEntries(
  categories.map((category) => [category.id, category])
) as Record<CategoryId, Category>

export interface PageEdge {
  from: string
  to: string
}

export const edges: PageEdge[] = pages.flatMap((page) =>
  page.prereq.map((from) => ({ from, to: page.id }))
)

export function getPrereqs(id: string): PageNode[] {
  return (pageMap[id]?.prereq ?? [])
    .map((prereqId) => pageMap[prereqId])
    .filter((page): page is PageNode => Boolean(page))
}

export function getDependents(id: string): PageNode[] {
  return pages.filter((page) => page.prereq.includes(id))
}
