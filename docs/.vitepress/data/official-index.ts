export type Priority = '必读' | '选读' | '查阅'

export interface OfficialEntry {
  id: string
  direction: string
  section: string
  url: string
  summary: string
  pages: string[]
  priority: Priority
}

const DOCS = 'https://docs.autoware.org/main'

export const officialEntries: OfficialEntry[] = [
  {
    id: 'home',
    direction: 'Home',
    section: '官方文档首页',
    url: `${DOCS}/`,
    summary: '官方文档总入口、Autoware 2.0 发布说明与全站导航。',
    pages: ['home'],
    priority: '必读'
  },
  {
    id: 'design-index',
    direction: 'Design',
    section: 'Design 总览',
    url: `${DOCS}/design/`,
    summary: 'Autoware 的架构原则、系统能力与设计文档入口。',
    pages: ['architecture-overview'],
    priority: '必读'
  },
  {
    id: 'design-concepts',
    direction: 'Design',
    section: 'Autoware concepts',
    url: `${DOCS}/design/autoware-concepts/`,
    summary: 'microautonomy 与 Core/Universe/Index 仓库模型的核心概念。',
    pages: ['concepts-repos'],
    priority: '必读'
  },
  {
    id: 'design-repos',
    direction: 'Design',
    section: 'Repository structure / repos files',
    url: `${DOCS}/design/repository-structure/`,
    summary: '仓库结构与依赖关系，以及 .repos 文件如何固定版本。',
    pages: ['concepts-repos'],
    priority: '选读'
  },
  {
    id: 'design-architecture-v1',
    direction: 'Design',
    section: 'Autoware Architecture v1',
    url: `${DOCS}/design/autoware-architecture-v1/`,
    summary: '以七栈组件描述 Autoware 1.0 架构与组件间关系。',
    pages: ['architecture-overview'],
    priority: '必读'
  },
  {
    id: 'design-architecture-v2',
    direction: 'Design',
    section: 'Autoware Architecture v2',
    url: `${DOCS}/design/autoware-architecture-v2/`,
    summary: 'Generator–Selector 架构 2.0 的动机、数据流与路线图；2.0.0 中 Selector 尚未启用。',
    pages: ['architecture-v2'],
    priority: '选读'
  },
  {
    id: 'design-interfaces',
    direction: 'Design',
    section: 'Interfaces',
    url: `${DOCS}/design/autoware-architecture-v1/interfaces/`,
    summary: '三类接口、四种通信方式、命名约定与数据结构约束。',
    pages: ['interfaces'],
    priority: '必读'
  },
  {
    id: 'design-components',
    direction: 'Design',
    section: 'Components（Sensing / Map / Localization / Perception / Planning / Control / Vehicle）',
    url: `${DOCS}/design/autoware-architecture-v1/components/sensing/`,
    summary: '各组件职责、输入输出与参考实现。',
    pages: ['components-environment', 'components-planning'],
    priority: '必读'
  },
  {
    id: 'design-node-diagram',
    direction: 'Design',
    section: 'Node diagram',
    url: `${DOCS}/design/autoware-architecture-v1/node-diagram/`,
    summary: '运行时的节点装配与数据流图入口。',
    pages: ['launch-runtime'],
    priority: '查阅'
  },
  {
    id: 'installation-index',
    direction: 'Installation',
    section: 'Installation',
    url: `${DOCS}/installation/`,
    summary: '官方支持平台、硬件要求、安装路线与扩展包入口。',
    pages: ['installation-overview'],
    priority: '必读'
  },
  {
    id: 'installation-docker',
    direction: 'Installation',
    section: 'Docker installation',
    url: `${DOCS}/installation/autoware/docker-installation/`,
    summary: 'Universe Docker 镜像、Ansible 安装、quick start 与 Compose 示例。',
    pages: ['docker-installation'],
    priority: '必读'
  },
  {
    id: 'installation-source',
    direction: 'Installation',
    section: 'Source installation',
    url: `${DOCS}/installation/autoware/source-installation/`,
    summary: 'Universe 源码构建、依赖安装、vcs/rosdep/colcon 与数据下载。',
    pages: ['source-installation', 'artifacts'],
    priority: '选读'
  },
  {
    id: 'installation-core',
    direction: 'Installation',
    section: 'Autoware Core installation',
    url: `${DOCS}/installation/autoware/core-docker-installation/`,
    summary: 'Core 的 Docker、源码与 Debian 安装方式。',
    pages: ['core-installation'],
    priority: '查阅'
  },
  {
    id: 'installation-index-packages',
    direction: 'Installation',
    section: 'Autoware Index',
    url: `${DOCS}/installation/autoware/autoware-index/`,
    summary: '用社区扩展包注册表与 aw-index-cli 获取额外包。',
    pages: ['settings-tools', 'concepts-repos'],
    priority: '查阅'
  },
  {
    id: 'installation-settings-tools',
    direction: 'Installation',
    section: 'Additional settings & Related tools',
    url: `${DOCS}/installation/additional-settings-for-developers/`,
    summary: '网络/DDS/Zenoh、console 设置、autoware_tools、仿真器与标定工具。',
    pages: ['settings-tools'],
    priority: '查阅'
  },
  {
    id: 'simulation-index',
    direction: 'Simulation',
    section: 'Simulation 总览',
    url: `${DOCS}/simulation/`,
    summary: '规划仿真、Rosbag 回放、数字孪生与场景评测入口。',
    pages: ['simulation-overview'],
    priority: '必读'
  },
  {
    id: 'simulation-planning',
    direction: 'Simulation',
    section: 'Planning simulation',
    url: `${DOCS}/simulation/planning-simulation/`,
    summary: '规划仿真主流程、基础/进阶场景与 Launch GUI。',
    pages: ['lane-driving', 'basic-scenarios', 'advanced-scenarios', 'launch-gui'],
    priority: '必读'
  },
  {
    id: 'simulation-rosbag',
    direction: 'Simulation',
    section: 'Rosbag replay simulation',
    url: `${DOCS}/simulation/rosbag-replay-simulation/`,
    summary: '用 logging simulator 与 ros2 bag play 回放真实数据。',
    pages: ['rosbag-replay'],
    priority: '选读'
  },
  {
    id: 'simulation-digital-twin',
    direction: 'Simulation',
    section: 'Digital twin simulation（AWSIM 等）',
    url: `${DOCS}/simulation/digital-twin-simulation/awsim-tutorial/`,
    summary: 'AWSIM 教程、兼容性测试与其他数字孪生仿真器入口。',
    pages: ['awsim'],
    priority: '选读'
  },
  {
    id: 'simulation-scenario',
    direction: 'Simulation',
    section: 'Scenario simulation',
    url: `${DOCS}/simulation/scenario-simulation/scenario-simulator/installation/`,
    summary: 'scenario_simulator_v2 与 driving_log_replayer_v2 的构建与场景测试。',
    pages: ['scenario-eval'],
    priority: '查阅'
  },
  {
    id: 'simulation-evaluation',
    direction: 'Simulation',
    section: 'Evaluation',
    url: `${DOCS}/simulation/evaluation/`,
    summary: '仿真评测方法与评测工具入口。',
    pages: ['scenario-eval'],
    priority: '查阅'
  },
  {
    id: 'tutorials-index',
    direction: 'Tutorials',
    section: 'Tutorials',
    url: `${DOCS}/tutorials/`,
    summary: '教程三部分：实车集成、模型训练、其他开发调试与评测指南。',
    pages: ['tutorials-overview'],
    priority: '必读'
  },
  {
    id: 'tutorials-integration',
    direction: 'Tutorials',
    section: 'Integrating Autoware',
    url: `${DOCS}/tutorials/integrating-autoware/overview/`,
    summary: '实车集成 8 步主线：仓库、模型、接口、地图、启动、调参、AWSIM、传感器。',
    pages: [
      'integration-overview',
      'vehicle-sensor',
      'vehicle-interface',
      'maps',
      'launch-tuning'
    ],
    priority: '必读'
  },
  {
    id: 'tutorials-ml',
    direction: 'Tutorials',
    section: 'Training machine learning models',
    url: `${DOCS}/tutorials/training-machine-learning-models/training-models/`,
    summary: '训练红绿灯分类、CenterPoint 3D 检测、YOLOX 细检测并部署。',
    pages: ['ml-models'],
    priority: '选读'
  },
  {
    id: 'tutorials-others',
    direction: 'Tutorials',
    section: 'Others（开发 / 调试 / 评测）',
    url: `${DOCS}/tutorials/others/debug-autoware/`,
    summary: '自定义消息、colcon 进阶、clang-tidy、调试、无 CUDA、地图分片与评测方法。',
    pages: ['dev-debug'],
    priority: '查阅'
  },
  {
    id: 'reference-design-index',
    direction: 'Reference Design',
    section: 'Reference design',
    url: `${DOCS}/reference-design/`,
    summary: '参考设计定义、指南入口、示例平台与参考硬件。',
    pages: ['reference-overview'],
    priority: '选读'
  },
  {
    id: 'reference-design-decision',
    direction: 'Reference Design',
    section: 'Find your reference design',
    url: `${DOCS}/reference-design/get-started/find-your-reference-design/`,
    summary: '四问决策树、示例生产平台与指南对比；外部指南文档链接也在此汇总。',
    pages: ['reference-overview', 'guidelines'],
    priority: '必读'
  },
  {
    id: 'reference-design-metrics',
    direction: 'Reference Design',
    section: 'Metrics for meta-info and tech-info charts',
    url: `${DOCS}/reference-design/metrics/`,
    summary: 'Meta-info / Tech-info 的 0–5 分指标定义。',
    pages: ['metrics-hardware'],
    priority: '查阅'
  },
  {
    id: 'reference-design-hardware',
    direction: 'Reference Design',
    section: 'Reference hardware',
    url: `${DOCS}/reference-design/reference-hw/`,
    summary: '传感器、LiDAR、雷达、相机、GNSS/IMU、计算单元、线控与车辆平台列表。',
    pages: ['metrics-hardware'],
    priority: '查阅'
  },
  {
    id: 'datasets-index',
    direction: 'Datasets',
    section: 'Datasets',
    url: `${DOCS}/datasets/`,
    summary: 'Istanbul、Bus-ODD、AutoCore.ai 的传感器、topic、下载与回放说明。',
    pages: ['datasets-overview', 'datasets-catalog'],
    priority: '必读'
  },
  {
    id: 'datasets-anonymization',
    direction: 'Datasets',
    section: 'Rosbag2 anonymizer',
    url: `${DOCS}/datasets/data-anonymization/`,
    summary: 'autoware_rosbag2_anonymizer 的安装、配置、两种用法与验证。',
    pages: ['anonymization'],
    priority: '选读'
  },
  {
    id: 'contributing',
    direction: 'Contributing',
    section: 'Contributing',
    url: `${DOCS}/contributing/`,
    summary: '参与 Autoware 贡献的编码、测试、文档、讨论与许可规范。',
    pages: [],
    priority: '查阅'
  },
  {
    id: 'community',
    direction: 'Community',
    section: 'Community & Support',
    url: `${DOCS}/community/support/`,
    summary: '社区支持渠道、文档指南与社区活动入口。',
    pages: [],
    priority: '查阅'
  }
]
