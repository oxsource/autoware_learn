import { pageMap, type CategoryId } from './topology'

export interface DirectionSummary {
  id: Exclude<CategoryId, 'knowledge'>
  title: string
  en: string
  tagline: string
  points: string[]
  mustRead: string[]
}

export const directionSummaries: DirectionSummary[] = [
  {
    id: 'architecture',
    title: '架构设计',
    en: 'Architecture',
    tagline: '先看全景：Autoware 如何拆分模块、组织仓库与定义接口。',
    points: [
      'microautonomy：用可替换的小组件组合出不同车辆与场景，而不是固定单体',
      '仓库模型：Core 是质量基线，Universe 依赖 Core，Index 是社区扩展注册表',
      '架构 1.0 用七栈描述组件；架构 2.0 引入 Generator–Selector，但 Selector 在 2.0.0 尚未启用',
      '接口分三类：AD API、组件接口、局部接口；通信方式映射到 ROS 2 Service 与 Topic'
    ],
    mustRead: [
      'architecture-overview',
      'concepts-repos',
      'interfaces',
      'architecture-v2'
    ]
  },
  {
    id: 'installation',
    title: '安装',
    en: 'Installation',
    tagline: '先确认平台，再选 Docker、源码或 Core；最后准备数据与模型。',
    points: [
      '支持 Ubuntu 22.04 + ROS 2 Humble 与 Ubuntu 24.04 + ROS 2 Jazzy（amd64/arm64）',
      'Docker 最快跑通完整 Universe；源码适合定制环境；Core 只含质量基线包',
      '数据与模型默认放在 ~/autoware_data，2.0.0 的模型按变体目录组织',
      '网络、DDS/CycloneDDS、Zenoh 与相关工具在开发者设置中按需配置'
    ],
    mustRead: [
      'installation-overview',
      'docker-installation',
      'artifacts',
      'source-installation'
    ]
  },
  {
    id: 'simulation',
    title: '仿真',
    en: 'Simulation',
    tagline: '先跑规划仿真，再按需要进入回放、数字孪生或场景评测。',
    points: [
      '四类仿真：规划仿真、Rosbag 回放、数字孪生、场景仿真/评测',
      '规划仿真主流程：启动 → 初始位姿（P）→ 目标位姿（G）→ 起步（Auto 或服务调用）',
      'Rosbag 回放用 logging_simulator；AWSIM 用 e2e_simulator 与 awsim_sensor_kit',
      '常见坑：$HOME 不能写成 ~；默认限速约 15 km/h；回放注意时间戳与图像数据'
    ],
    mustRead: [
      'simulation-overview',
      'lane-driving',
      'rosbag-replay',
      'awsim'
    ]
  },
  {
    id: 'tutorials',
    title: '教程',
    en: 'Tutorials',
    tagline: '从仿真到实车：按 8 步主线集成，模型训练与调试按需选读。',
    points: [
      '实车集成 8 步：建仓库 → 车辆/传感模型 → 车辆接口 → 建图 → 启动 → 调参评测 → AWSIM → 传感器',
      '车辆/传感模型要完成几何描述与内外参标定，再由 launch 参数挂载',
      'vehicle_interface 负责接收控制命令驱动底盘，并回报车辆状态',
      '建图需同时准备 PCD 点云、Lanelet2 矢量地图与投影信息；训练模型转 ONNX 后部署'
    ],
    mustRead: [
      'tutorials-overview',
      'integration-overview',
      'maps',
      'launch-tuning',
      'ml-models'
    ]
  },
  {
    id: 'reference-design',
    title: '参考设计',
    en: 'Reference Design',
    tagline: '用四问决策树找到适合你的设计指南、示例平台与参考硬件。',
    points: [
      'Reference Design = Deployment Profile + Reference Software Stack',
      '决策树四问：技术成熟度（TRL）→ 环境 → 位置 → 车辆尺寸',
      '指南：PoV、LSA、Off-road、Racing robots（RoboRacer / GoKart）及示例平台',
      'Meta-info / Tech-info 用 0–5 分指标横向比较平台与方案'
    ],
    mustRead: [
      'reference-overview',
      'guidelines',
      'metrics-hardware'
    ]
  },
  {
    id: 'datasets',
    title: '数据集',
    en: 'Datasets',
    tagline: '下载官方合作数据集，回放验证，并在共享前做好匿名化。',
    points: [
      '官方数据集：Istanbul Open Dataset、Bus-ODD（ISUZU）、AutoCore.ai',
      'Istanbul 用 Google Drive；Bus-ODD 用 AWS CLI（约 10.9 GB）；AutoCore.ai 约 553 MB',
      'Bus-ODD 的 Applanix 原始消息需要先构建并 source applanix_msgs',
      '共享数据前可用 autoware_rosbag2_anonymizer 匿名化图像中的隐私目标'
    ],
    mustRead: [
      'datasets-overview',
      'datasets-catalog',
      'anonymization'
    ]
  }
]

export interface RouteStage {
  title: string
  goal: string
  pages: string[]
  checkpoint: string
}

export interface LearningRoute {
  id: string
  title: string
  en: string
  audience: string
  summary: string
  stages: RouteStage[]
}

export const learningRoutes: LearningRoute[] = [
  {
    id: 'quick-start',
    title: '快速跑通',
    en: 'Quick Start',
    audience: '第一次上手 Autoware，希望先看到车跑起来',
    summary: '用最短路径完成安装、规划仿真、场景操作、Rosbag 回放与 AWSIM 体验。',
    stages: [
      {
        title: '安装并启动规划仿真',
        goal: '用 Docker 准备环境与 ~/autoware_data，跑起 planning simulator。',
        pages: ['docker-installation', 'artifacts', 'lane-driving'],
        checkpoint: '能设置初始位姿与目标位姿并让车辆起步，理解 $HOME 与 ~ 的区别。'
      },
      {
        title: '体验基础与进阶场景',
        goal: '在规划仿真中操作泊车、变道、假车/假人与红绿灯等场景。',
        pages: ['basic-scenarios', 'advanced-scenarios'],
        checkpoint: '能独立完成泊车与变道，并放置障碍物验证避障。'
      },
      {
        title: '真实数据与端到端',
        goal: '用 Rosbag 回放真实数据，再用 AWSIM 跑端到端仿真。',
        pages: ['rosbag-replay', 'awsim'],
        checkpoint: '能启动 logging simulator 回放 bag，并按顺序启动 AWSIM 与 e2e_simulator。'
      }
    ]
  },
  {
    id: 'architecture',
    title: '架构理解',
    en: 'Architecture Deep Dive',
    audience: '想读懂 Autoware 的设计逻辑，便于二次开发或技术选型',
    summary: '从仓库模型到架构 2.0、组件栈、接口与 launch 装配，建立完整心智模型。',
    stages: [
      {
        title: '全景与仓库模型',
        goal: '理解 microautonomy 与 Core/Universe/Index 的依赖关系。',
        pages: ['architecture-overview', 'concepts-repos'],
        checkpoint: '能画出 Core/Universe/Index 的嵌套与依赖方向，并说出七栈名称。'
      },
      {
        title: '架构 2.0 与组件栈',
        goal: '分清 1.0 七栈与 2.0 Generator–Selector 的现状，理解上下半栈输入输出。',
        pages: ['architecture-v2', 'components-environment', 'components-planning'],
        checkpoint: '能解释 Selector 在 2.0.0 的状态，并串起感知 → 规划 → 控制 → 车辆接口链路。'
      },
      {
        title: '接口与运行装配',
        goal: '掌握三类接口、四种通信方式，以及 launch 的装配参数。',
        pages: ['interfaces', 'launch-runtime'],
        checkpoint: '能说出三类接口与四种通信方式，并解释 vehicle_model / sensor_model / map_path 的作用。'
      }
    ]
  },
  {
    id: 'vehicle-integration',
    title: '实车集成',
    en: 'Vehicle Integration',
    audience: '要把 Autoware 部署到真实车辆或硬件平台的工程师',
    summary: '沿官方 8 步集成主线，覆盖仓库、车辆/传感模型、线控接口、建图、启动调参与评测。',
    stages: [
      {
        title: '建仓库与准备模型',
        goal: '创建自己的 Autoware 元仓库，适配 vehicle 与 sensor kit 描述包。',
        pages: ['tutorials-overview', 'integration-overview', 'vehicle-sensor'],
        checkpoint: '能用 planning simulator 加载自己的车辆与传感包，并完成传感器标定。'
      },
      {
        title: '车辆接口与地图',
        goal: '实现 vehicle_interface，准备点云地图、Lanelet2 矢量地图与投影信息。',
        pages: ['vehicle-interface', 'maps'],
        checkpoint: '线控接口能收发控制与状态；地图可被 Autoware 正常加载与定位。'
      },
      {
        title: '启动、调参与评测',
        goal: '按模块启动，定位并调整参数，完成控制器与实时性能评测。',
        pages: ['launch-tuning', 'awsim'],
        checkpoint: '能分模块定位问题，并在 AWSIM 中完成车辆集成验证。'
      },
      {
        title: '参考设计选型',
        goal: '用架构与参考设计指南判断适合自己平台的软硬件组合。',
        pages: ['reference-overview', 'guidelines', 'metrics-hardware'],
        checkpoint: '能按四问决策树说出适配的指南，并用 0–5 指标比较候选平台。'
      }
    ]
  },
  {
    id: 'data-models',
    title: '数据与模型',
    en: 'Data & Models',
    audience: '做数据闭环、模型训练、匿名化共享与评测的算法/数据工程师',
    summary: '从官方数据集下载与回放，到匿名化、模型训练部署与场景评测。',
    stages: [
      {
        title: '数据获取与回放',
        goal: '下载 Istanbul、Bus-ODD 或 AutoCore.ai 数据并在 Autoware 中回放。',
        pages: ['datasets-overview', 'datasets-catalog', 'rosbag-replay'],
        checkpoint: '能按数据集文档下载、处理依赖（如 applanix_msgs）并完成回放。'
      },
      {
        title: '匿名化与共享',
        goal: '用 autoware_rosbag2_anonymizer 模糊隐私目标后再共享 bag。',
        pages: ['anonymization'],
        checkpoint: '能配置 validation.json prompts 并跑通 unified model 或 YOLO 流程。'
      },
      {
        title: '模型训练与部署',
        goal: '训练红绿灯分类、CenterPoint 3D 或 YOLOX 检测模型并转 ONNX 部署。',
        pages: ['ml-models', 'artifacts'],
        checkpoint: '能把 ONNX 模型放到 ~/autoware_data/ml_models 的正确变体目录并验证加载。'
      },
      {
        title: '评测与调试',
        goal: '用场景评测与调试工具验证效果并定位问题。',
        pages: ['scenario-eval', 'dev-debug'],
        checkpoint: '能选择合适评测工具，并使用日志、RViz、rqt、ros2doctor 等排查问题。'
      }
    ]
  }
]

export interface QuickStep {
  no: string
  title: string
  desc: string
  pages: string[]
}

export const quickSteps: QuickStep[] = [
  {
    no: '01',
    title: '先跑通规划仿真',
    desc: '用 Docker 准备环境与样例数据，启动 planning simulator 看到车动起来。',
    pages: ['installation-overview', 'docker-installation', 'artifacts', 'lane-driving']
  },
  {
    no: '02',
    title: '再理解七栈与接口',
    desc: '知道感知、定位、规划、控制如何串起来，以及三类接口四种通信方式。',
    pages: ['architecture-overview', 'interfaces']
  },
  {
    no: '03',
    title: '接着玩场景与回放',
    desc: '在规划仿真里练泊车/变道/避障，再用 Rosbag 回放与 AWSIM 看端到端。',
    pages: ['basic-scenarios', 'advanced-scenarios', 'rosbag-replay', 'awsim']
  },
  {
    no: '04',
    title: '选一条深入路线',
    desc: '按目标进入架构理解、实车集成或数据与模型路线，用速查卡随时回查命令。',
    pages: ['roadmap', 'cheatsheet']
  }
]

export function resolvePages(ids: string[]) {
  return ids
    .map((id) => pageMap[id])
    .filter(Boolean)
    .map((page) => ({ label: page.label, to: page.to, id: page.id }))
}
