export type GlossaryGroup =
  | 'ROS 2 基础'
  | '架构与仓库'
  | '组件与算法'
  | '安装与工具'
  | '仿真'
  | '实车集成'
  | '数据与模型'
  | '参考设计与指标'

export const glossaryGroups: GlossaryGroup[] = [
  'ROS 2 基础',
  '架构与仓库',
  '组件与算法',
  '安装与工具',
  '仿真',
  '实车集成',
  '数据与模型',
  '参考设计与指标'
]

export interface GlossaryTerm {
  en: string
  zh: string
  definition: string
  group: GlossaryGroup
  to?: string
}

export const glossary: GlossaryTerm[] = [
  // ---------- ROS 2 基础 ----------
  {
    en: 'ROS 2',
    zh: '机器人操作系统 2',
    group: 'ROS 2 基础',
    definition: 'Autoware 所依赖的机器人中间件与工具生态，提供话题、服务、动作、参数、launch 与构建体系。'
  },
  {
    en: 'ROS 2 Humble',
    zh: 'Humble Hawksbill',
    group: 'ROS 2 基础',
    definition: 'Ubuntu 22.04 对应的 ROS 2 LTS 发行版，是 Autoware 2.0.0 官方支持的平台之一。',
    to: '/installation/'
  },
  {
    en: 'ROS 2 Jazzy',
    zh: 'Jazzy Jalisco',
    group: 'ROS 2 基础',
    definition: 'Ubuntu 24.04 对应的 ROS 2 LTS 发行版，Autoware 2.0.0 同时支持 Humble 与 Jazzy。',
    to: '/installation/'
  },
  {
    en: 'DDS',
    zh: '数据分发服务',
    group: 'ROS 2 基础',
    definition: '提供分布式发现、发布/订阅与 QoS 的中间件标准，ROS 2 通过 RMW 使用它。',
    to: '/architecture/interfaces'
  },
  {
    en: 'RMW',
    zh: 'ROS 中间件抽象接口',
    group: 'ROS 2 基础',
    definition: '隔离 ROS 上层与具体 DDS 实现的接口层，可用 RMW_IMPLEMENTATION 选择实现。'
  },
  {
    en: 'CycloneDDS',
    zh: 'Cyclone DDS',
    group: 'ROS 2 基础',
    definition: '一种常用的 DDS 实现，Autoware 文档提供对应的网络与多播配置。',
    to: '/installation/settings'
  },
  {
    en: 'Zenoh',
    zh: 'Zenoh 中间件',
    group: 'ROS 2 基础',
    definition: 'Autoware 支持的可选通信中间件，配置方法见开发者网络设置与 Zenoh 设置。',
    to: '/installation/settings'
  },
  {
    en: 'QoS',
    zh: '服务质量',
    group: 'ROS 2 基础',
    definition: '一组通信策略（可靠性、持久性等）的组合；收发双方必须兼容才能通信。'
  },
  {
    en: 'Topic',
    zh: '话题',
    group: 'ROS 2 基础',
    definition: '发布/订阅式的单向数据流；Autoware 的流式数据与通知类接口多基于 Topic。',
    to: '/architecture/interfaces'
  },
  {
    en: 'Service',
    zh: '服务',
    group: 'ROS 2 基础',
    definition: '请求-响应式通信，对应 Autoware 接口设计中的 Function Call。',
    to: '/architecture/interfaces'
  },
  {
    en: 'Action',
    zh: '动作',
    group: 'ROS 2 基础',
    definition: '带目标、反馈和结果的长耗时远程调用，可用于需要过程反馈的任务。'
  },
  {
    en: 'Parameter',
    zh: '参数',
    group: 'ROS 2 基础',
    definition: '绑定到节点的运行时配置项；Autoware 的 launch 与各模块调参大量使用参数。'
  },
  {
    en: 'Launch file',
    zh: '启动文件',
    group: 'ROS 2 基础',
    definition: '描述要启动的节点、参数、命名空间与重映射的配置；Autoware 以 launch.xml 组织系统。',
    to: '/architecture/launch-runtime'
  },
  {
    en: 'rosbag2',
    zh: 'ROS 2 录包/回放',
    group: 'ROS 2 基础',
    definition: '记录与回放 ROS 2 话题数据的工具与格式，数据集与 Rosbag 回放仿真都依赖它。',
    to: '/simulation/rosbag-replay'
  },
  {
    en: 'MCAP',
    zh: 'MCAP 录包格式',
    group: 'ROS 2 基础',
    definition: 'rosbag2 支持的一种存储格式；匿名化工具可通过安装 rosbag2 storage mcap 处理 MCAP。',
    to: '/datasets/anonymization'
  },
  {
    en: 'ROS_DOMAIN_ID',
    zh: 'ROS 域 ID',
    group: 'ROS 2 基础',
    definition: '用于隔离 DDS 通信域的整数标识，同一域内的节点才能互相发现。'
  },
  {
    en: 'tf2',
    zh: '坐标变换库',
    group: 'ROS 2 基础',
    definition: '管理坐标系与时间戳变换的 ROS 2 库；Autoware 的传感器标定与定位依赖它。'
  },
  {
    en: 'RViz',
    zh: 'ROS 可视化工具',
    group: 'ROS 2 基础',
    definition: '三维可视化工具，用于显示地图、点云、感知结果、规划轨迹并设置初始/目标位姿。',
    to: '/simulation/planning/lane-driving'
  },
  {
    en: 'rqt',
    zh: 'ROS Qt 工具箱',
    group: 'ROS 2 基础',
    definition: '以插件方式查看话题、节点、参数、日志与 TF 等运行状态的图形工具。',
    to: '/tutorials/dev-debug'
  },
  {
    en: 'colcon',
    zh: 'colcon 多包构建工具',
    group: 'ROS 2 基础',
    definition: '按依赖顺序构建多个 ROS 2 包的元构建工具，Autoware 源码安装与自定义开发都使用它。',
    to: '/installation/source'
  },
  {
    en: 'rosdep',
    zh: '依赖安装工具',
    group: 'ROS 2 基础',
    definition: '根据 package.xml 中的依赖声明安装系统依赖的工具。',
    to: '/installation/source'
  },
  {
    en: 'vcstool',
    zh: 'vcs 多仓库管理工具',
    group: 'ROS 2 基础',
    definition: '按 .repos 文件批量拉取与更新多个 Git 仓库的工具（vcs import / vcs pull）。',
    to: '/installation/source'
  },
  {
    en: 'ament_cmake',
    zh: 'ament CMake 构建体系',
    group: 'ROS 2 基础',
    definition: 'ROS 2 的 CMake 扩展与包约定，用于构建、测试和安装 C++ 包。'
  },
  {
    en: 'package.xml',
    zh: 'ROS 包清单',
    group: 'ROS 2 基础',
    definition: '声明包名、版本、依赖与构建类型的 XML 文件，由 rosdep 与 colcon 读取。'
  },

  // ---------- 架构与仓库 ----------
  {
    en: 'Autoware',
    zh: 'Autoware 自动驾驶软件栈',
    group: '架构与仓库',
    definition: '开源自动驾驶软件平台，以 microautonomy 理念由大量可替换组件组成，使用 ROS 2 通信。',
    to: '/architecture/'
  },
  {
    en: 'microautonomy',
    zh: '微自治架构',
    group: '架构与仓库',
    definition: '把自动驾驶拆成许多有清晰输入输出的可替换小能力，再按车型/用例组合。',
    to: '/architecture/concepts-repos'
  },
  {
    en: 'Autoware Core',
    zh: 'Autoware Core 质量基线',
    group: '架构与仓库',
    definition: '由 Autoware Foundation 维护、测试与版本发布要求更严格的基础包集合。',
    to: '/installation/core'
  },
  {
    en: 'Autoware Universe',
    zh: 'Autoware 社区扩展集合',
    group: '架构与仓库',
    definition: '包含完整 Autoware 栈与第三方包的社区扩展集合；依赖 Core，Core 不反向依赖 Universe。',
    to: '/installation/docker'
  },
  {
    en: 'Autoware Index',
    zh: 'Autoware 社区扩展包注册表',
    group: '架构与仓库',
    definition: '登记社区 ROS 2 包与参考设计的索引，可用 aw-index-cli 生成 .repos 引入源码工作空间。',
    to: '/installation/settings'
  },
  {
    en: 'autoware_launch',
    zh: 'Autoware 启动配置仓库',
    group: '架构与仓库',
    definition: '提供 planning_simulator / logging_simulator / e2e_simulator 等启动配置及样例车辆与传感包。',
    to: '/architecture/launch-runtime'
  },
  {
    en: 'autoware_data',
    zh: 'Autoware 数据目录',
    group: '架构与仓库',
    definition: '默认的数据与模型根目录 ~/autoware_data，包含 maps、ml_models 等子目录。',
    to: '/installation/artifacts'
  },
  {
    en: 'Generator',
    zh: '轨迹生成器',
    group: '架构与仓库',
    definition: '架构 2.0 中生成候选轨迹的模块；2.0.0 通过 planning_setting 选择单一生成器。',
    to: '/architecture/architecture-v2'
  },
  {
    en: 'Selector',
    zh: '轨迹选择器',
    group: '架构与仓库',
    definition: '架构 2.0 中评估候选轨迹并挑选的模块；在 Autoware 2.0.0 中尚未运行。',
    to: '/architecture/architecture-v2'
  },
  {
    en: 'Architecture 1.0',
    zh: 'Autoware 架构 1.0',
    group: '架构与仓库',
    definition: '以 Sensing、Map、Localization、Perception、Planning、Control、Vehicle 等组件栈描述的架构。',
    to: '/architecture/'
  },
  {
    en: 'Architecture 2.0',
    zh: 'Autoware 架构 2.0',
    group: '架构与仓库',
    definition: '引入 Generator–Selector 与 AI/E2E 组件的下一代架构方向，2026 年仍在演进。',
    to: '/architecture/architecture-v2'
  },
  {
    en: 'AD API',
    zh: '自动驾驶外部应用接口',
    group: '架构与仓库',
    definition: 'Autoware 对外部应用（FMS、HMI 等）提供的稳定接口，路径通常以 /api 开头。',
    to: '/architecture/interfaces'
  },
  {
    en: 'Component interface',
    zh: '组件接口',
    group: '架构与仓库',
    definition: 'Autoware 内部组件之间通信的接口规范，例如 /planning/route、/control/command/control_cmd。',
    to: '/architecture/interfaces'
  },
  {
    en: 'Function Call',
    zh: '函数调用通信方式',
    group: '架构与仓库',
    definition: '需要立即得到结果的请求-响应通信，ROS 实现为 Service，可选 HTTP。',
    to: '/architecture/interfaces'
  },
  {
    en: 'Notification',
    zh: '通知通信方式',
    group: '架构与仓库',
    definition: '事件变化通知，ROS 实现为 reliable + transient_local 的 Topic，可选 MQTT 保留消息。',
    to: '/architecture/interfaces'
  },
  {
    en: 'Reliable Stream',
    zh: '可靠流通信方式',
    group: '架构与仓库',
    definition: '期望数据不丢失的连续数据流，ROS 实现为 reliable + volatile 的 Topic。',
    to: '/architecture/interfaces'
  },
  {
    en: 'Realtime Stream',
    zh: '实时流通信方式',
    group: '架构与仓库',
    definition: '优先低延迟与最新数据的流，ROS 实现为 best_effort + volatile 的 Topic。',
    to: '/architecture/interfaces'
  },
  {
    en: 'Lanelet2',
    zh: 'Lanelet2 高精矢量地图格式',
    group: '架构与仓库',
    definition: 'Autoware 使用的矢量地图格式，以 lanelet、regulatory element 等元素描述道路与规则。',
    to: '/tutorials/integration/maps'
  },
  {
    en: 'PCD',
    zh: '点云数据文件格式',
    group: '架构与仓库',
    definition: '常用于保存点云地图的文件格式（.pcd），由 SLAM 或点云处理工具生成。',
    to: '/tutorials/integration/maps'
  },
  {
    en: 'PointCloud2',
    zh: 'ROS 点云消息类型',
    group: '架构与仓库',
    definition: 'sensor_msgs/msg/PointCloud2，ROS 2 中传递三维点云的标准消息类型。'
  },

  // ---------- 组件与算法 ----------
  {
    en: 'Sensing',
    zh: '传感组件',
    group: '组件与算法',
    definition: '接收 LiDAR、相机、雷达、GNSS/INS 等传感器原始数据并输出标准化消息。',
    to: '/architecture/components-environment'
  },
  {
    en: 'Map',
    zh: '地图组件',
    group: '组件与算法',
    definition: '加载 Lanelet2 矢量地图、PCD 点云与投影信息，为定位与规划提供地图数据。',
    to: '/architecture/components-environment'
  },
  {
    en: 'Localization',
    zh: '定位组件',
    group: '组件与算法',
    definition: '融合 GNSS/INS、LiDAR/相机匹配等估计车辆位姿与速度。',
    to: '/architecture/components-environment'
  },
  {
    en: 'Perception',
    zh: '感知组件',
    group: '组件与算法',
    definition: '处理传感器数据，输出目标识别、障碍物分割与红绿灯状态等结果。',
    to: '/architecture/components-environment'
  },
  {
    en: 'Planning',
    zh: '规划组件',
    group: '组件与算法',
    definition: '分为 mission / behavior / motion / validation 等层次，输出行驶轨迹与速度。',
    to: '/architecture/components-planning'
  },
  {
    en: 'Control',
    zh: '控制组件',
    group: '组件与算法',
    definition: '跟踪规划轨迹并生成车辆控制命令，包含轨迹跟踪、挡位决策与命令门控等。',
    to: '/architecture/components-planning'
  },
  {
    en: 'Vehicle Interface',
    zh: '车辆接口',
    group: '组件与算法',
    definition: '连接 Autoware 与线控底盘的组件/包：接收控制命令驱动车辆并回报车辆状态。',
    to: '/tutorials/integration/vehicle-interface'
  },
  {
    en: 'Vehicle Command Gate',
    zh: '车辆命令门控',
    group: '组件与算法',
    definition: '控制组件中的安全门控模块，在控制命令发往车辆前进行限幅与模式检查。',
    to: '/architecture/components-planning'
  },
  {
    en: 'MRM',
    zh: '最小风险机动',
    group: '组件与算法',
    definition: 'Minimal Risk Maneuver：系统失效或超出 ODD 时执行的安全停车/减速等动作。',
    to: '/architecture/components-planning'
  },
  {
    en: 'Operation Mode',
    zh: '运行模式',
    group: '组件与算法',
    definition: '车辆运行状态（如自动驾驶/手动/停止），通过 AD API 切换与查询。',
    to: '/architecture/components-planning'
  },
  {
    en: 'Behavior Planner',
    zh: '行为规划器',
    group: '组件与算法',
    definition: '规划层中负责车道保持、变道、靠边、避障等行为决策的部分。',
    to: '/architecture/components-planning'
  },
  {
    en: 'Motion Planner',
    zh: '运动规划器',
    group: '组件与算法',
    definition: '根据行为目标生成可行轨迹与速度曲线，供控制组件跟踪。',
    to: '/architecture/components-planning'
  },
  {
    en: 'EKF',
    zh: '扩展卡尔曼滤波',
    group: '组件与算法',
    definition: '用于融合多传感器定位结果的非线性状态估计算法。',
    to: '/architecture/components-environment'
  },
  {
    en: 'NDT',
    zh: '正态分布变换配准',
    group: '组件与算法',
    definition: '常见的 LiDAR 点云配准与定位算法，用于将当前点云与地图匹配。',
    to: '/architecture/components-environment'
  },
  {
    en: 'Diffusion Planner',
    zh: '扩散模型规划器',
    group: '组件与算法',
    definition: '架构 2.0 中基于扩散模型的轨迹生成器，可通过 planning_setting 选择。',
    to: '/architecture/architecture-v2'
  },
  {
    en: 'tensorrt_vad',
    zh: 'TensorRT VAD 模型',
    group: '组件与算法',
    definition: 'Autoware 中基于 TensorRT 的视觉端到端/VAD 相关模型组件，属于 AI 感知与规划方向。',
    to: '/architecture/architecture-v2'
  },
  {
    en: 'Vision Pilot',
    zh: '视觉主导的参考设计',
    group: '组件与算法',
    definition: 'PoV 参考设计路线中的单相机到多传感器方案，面向 L2+/2++，逐步走向 Vision Drive L4。',
    to: '/reference-design/guidelines'
  },
  {
    en: 'CenterPoint',
    zh: 'CenterPoint 3D 目标检测',
    group: '组件与算法',
    definition: '基于点云的 3D 目标检测模型，Autoware 教程提供使用自有数据训练的流程。',
    to: '/tutorials/ml-models'
  },
  {
    en: 'YOLOX',
    zh: 'YOLOX 目标检测模型',
    group: '组件与算法',
    definition: 'Anchor-free 目标检测模型，Autoware 用于红绿灯细检测训练与部署。',
    to: '/tutorials/ml-models'
  },

  // ---------- 安装与工具 ----------
  {
    en: 'Ansible',
    zh: 'Ansible 自动化配置工具',
    group: '安装与工具',
    definition: 'Autoware 安装脚本用它自动安装依赖、配置环境与下载数据（按 tags 选择任务）。',
    to: '/installation/docker'
  },
  {
    en: 'GHCR',
    zh: 'GitHub Container Registry',
    group: '安装与工具',
    definition: 'Autoware 发布预构建容器镜像的仓库，镜像 tag 含发行版与版本号。',
    to: '/installation/docker'
  },
  {
    en: 'Docker Compose',
    zh: 'Docker 编排工具',
    group: '安装与工具',
    definition: '用 YAML 定义多容器服务，Autoware 提供 demo、devel、basic 等 Compose 示例。',
    to: '/installation/docker'
  },
  {
    en: 'NVIDIA Container Toolkit',
    zh: 'NVIDIA 容器工具集',
    group: '安装与工具',
    definition: '让容器访问宿主 NVIDIA GPU 的运行时支持，是 GPU 版 Autoware Docker 的前置。',
    to: '/installation/docker'
  },
  {
    en: 'CUDA',
    zh: 'NVIDIA GPU 计算平台',
    group: '安装与工具',
    definition: 'NVIDIA GPU 并行计算接口；无 CUDA 时可使用 CPU 版本的检测器与红绿灯识别。',
    to: '/tutorials/dev-debug'
  },
  {
    en: 'TensorRT',
    zh: 'NVIDIA 推理优化库',
    group: '安装与工具',
    definition: '用于加速神经网络推理的 NVIDIA 库，Autoware 的 TensorRT 模型依赖它。',
    to: '/installation/artifacts'
  },
  {
    en: 'Open AD Kit',
    zh: '开放自动驾驶工具包',
    group: '安装与工具',
    definition: '面向自动驾驶的容器化部署与集成参考（SOAFEE Blueprint），Autoware 文档给出入口。',
    to: '/installation/settings'
  },
  {
    en: 'autoware_tools',
    zh: 'Autoware 辅助工具集',
    group: '安装与工具',
    definition: '不参与运行时但用于基准测试、调试、调参、标定与地图工作的工具仓库。',
    to: '/installation/settings'
  },
  {
    en: 'Launch GUI',
    zh: 'Autoware Launch 图形界面',
    group: '安装与工具',
    definition: '用于启动与监控 Autoware 仿真、切换 Profile 与调整参数的图形工具。',
    to: '/simulation/launch-gui'
  },
  {
    en: 'Colcon Dashboard',
    zh: 'Colcon 构建仪表盘',
    group: '安装与工具',
    definition: '查看 colcon 构建过程与结果的可视化工具，减少多包构建排障成本。',
    to: '/installation/settings'
  },
  {
    en: 'ccache',
    zh: 'C/C++ 编译缓存',
    group: '安装与工具',
    definition: '缓存编译中间产物以加速重复构建，Autoware 源码构建与 colcon 进阶中常用。',
    to: '/installation/source'
  },
  {
    en: 'clang-tidy',
    zh: 'C++ 静态检查工具',
    group: '安装与工具',
    definition: '分析 C++ 代码并修复常见问题的静态检查器，可接入 ROS 2 包。',
    to: '/tutorials/dev-debug'
  },
  {
    en: 'gdb',
    zh: 'GNU 调试器',
    group: '安装与工具',
    definition: 'C/C++ 进程调试工具，可用于跟踪 Autoware 节点崩溃或异常。',
    to: '/tutorials/dev-debug'
  },
  {
    en: 'ros2doctor',
    zh: 'ROS 2 自检工具',
    group: '安装与工具',
    definition: '检查 ROS 2 环境、网络与配置问题的命令行诊断工具。',
    to: '/tutorials/dev-debug'
  },
  {
    en: 'ros2_graph',
    zh: 'ROS 2 计算图可视化',
    group: '安装与工具',
    definition: '生成 ROS 2 节点与话题连接图的工具，用于检查系统启动与话题连接。',
    to: '/tutorials/dev-debug'
  },
  {
    en: 'Hugging Face',
    zh: '模型托管平台',
    group: '安装与工具',
    definition: 'Autoware 2.0.0 下载 AI 模型的位置，模型按变体目录组织。',
    to: '/installation/artifacts'
  },
  {
    en: 'ONNX',
    zh: '开放神经网络交换格式',
    group: '安装与工具',
    definition: '跨框架的模型表示格式；Autoware 教程将训练好的模型转为 ONNX 后部署。',
    to: '/tutorials/ml-models'
  },

  // ---------- 仿真 ----------
  {
    en: 'Planning simulator',
    zh: '规划仿真器',
    group: '仿真',
    definition: '用 planning_simulator.launch.xml 启动，在简化车辆与传感模型下验证规划与控制逻辑。',
    to: '/simulation/planning/lane-driving'
  },
  {
    en: 'Logging simulator',
    zh: '回放仿真器',
    group: '仿真',
    definition: '用 logging_simulator.launch.xml 启动，配合 ros2 bag play 回放真实采集数据。',
    to: '/simulation/rosbag-replay'
  },
  {
    en: 'E2E simulator',
    zh: '端到端仿真器',
    group: '仿真',
    definition: '用 e2e_simulator.launch.xml 启动，配合 AWSIM 等数字孪生仿真器进行端到端测试。',
    to: '/simulation/awsim'
  },
  {
    en: 'AWSIM',
    zh: '数字孪生自动驾驶仿真器',
    group: '仿真',
    definition: 'Autoware 常用的数字孪生仿真器，可用 Shinjuku-Map 与 awsim_sensor_kit 进行 E2E 仿真。',
    to: '/simulation/awsim'
  },
  {
    en: 'CARLA',
    zh: 'CARLA 开源自动驾驶仿真器',
    group: '仿真',
    definition: '开源自动驾驶仿真器，Autoware 通过 autoware_carla_interface 连接；兼容性见官方时间线文档。'
  },
  {
    en: 'scenario_simulator_v2',
    zh: '场景仿真器 v2',
    group: '仿真',
    definition: '运行标准化场景测试与随机测试的仿真器；Autoware 2.0.0 对应 22.0.0 版本。',
    to: '/simulation/scenario-eval'
  },
  {
    en: 'driving_log_replayer_v2',
    zh: '行驶日志回放评测器',
    group: '仿真',
    definition: '回放行驶日志并按场景评测 Autoware 行为的工具。',
    to: '/simulation/scenario-eval'
  },
  {
    en: 'ODD',
    zh: '运行设计域',
    group: '仿真',
    definition: 'Operational Design Domain：自动驾驶系统设计适用的道路、环境、速度与条件范围。',
    to: '/reference-design/guidelines'
  },
  {
    en: 'Autoware Evaluator',
    zh: 'Autoware 评测工具',
    group: '仿真',
    definition: '用于查看场景评测结果的工具，官方教程的评测研究页面有相关说明。',
    to: '/simulation/scenario-eval'
  },

  // ---------- 实车集成 ----------
  {
    en: 'Drive-by-wire',
    zh: '线控底盘',
    group: '实车集成',
    definition: '通过电子信号控制转向、油门、制动与挡位的底盘接口，是实车集成的前置硬件。',
    to: '/tutorials/integration/overview'
  },
  {
    en: 'Ackermann',
    zh: '阿克曼转向模型',
    group: '实车集成',
    definition: '车辆前后轮转向几何模型，Autoware 教程提供 Ackermann 底盘车辆接口实现指南。',
    to: '/tutorials/integration/vehicle-interface'
  },
  {
    en: 'Differential drive',
    zh: '差速驱动',
    group: '实车集成',
    definition: '左右轮速度差实现转向的驱动形式，教程给出差速车型的车辆接口定制方法。',
    to: '/tutorials/integration/vehicle-interface'
  },
  {
    en: 'LiDAR',
    zh: '激光雷达',
    group: '实车集成',
    definition: '通过激光测距获取三维点云的传感器，是 Autoware 定位、建图与感知的关键输入。',
    to: '/tutorials/integration/vehicle-sensor'
  },
  {
    en: 'GNSS',
    zh: '全球导航卫星系统',
    group: '实车集成',
    definition: '提供全局位置与时间信息（如 GPS），常与 IMU/INS 组合进行定位。',
    to: '/tutorials/integration/vehicle-sensor'
  },
  {
    en: 'IMU',
    zh: '惯性测量单元',
    group: '实车集成',
    definition: '测量加速度与角速度的传感器，可与 GNSS 融合提供高频位姿变化。',
    to: '/tutorials/integration/vehicle-sensor'
  },
  {
    en: 'INS',
    zh: '惯性导航系统',
    group: '实车集成',
    definition: '组合 IMU 与 GNSS 等提供位置、姿态与速度的导航系统（如 Applanix）。',
    to: '/tutorials/integration/vehicle-sensor'
  },
  {
    en: 'Eagleye',
    zh: 'Eagleye 定位组件',
    group: '实车集成',
    definition: 'Autoware 使用的低成本 GNSS/IMU 定位方法，教程提供 launch 集成入口。',
    to: '/tutorials/integration/launch-tuning'
  },
  {
    en: 'Extrinsic parameters',
    zh: '外参',
    group: '实车集成',
    definition: '描述传感器相对于车辆或其他坐标系的安装位置与朝向，需要标定后写入模型。',
    to: '/tutorials/integration/vehicle-sensor'
  },
  {
    en: 'Intrinsic parameters',
    zh: '内参',
    group: '实车集成',
    definition: '相机内部焦距、主点与畸变等参数，通过相机内参标定获得。',
    to: '/tutorials/integration/vehicle-sensor'
  },
  {
    en: 'URDF',
    zh: '统一机器人描述格式',
    group: '实车集成',
    definition: '描述车辆与传感器的连杆、关节与几何关系的格式，用于描述模型与 TF。',
    to: '/tutorials/integration/vehicle-sensor'
  },
  {
    en: 'SLAM',
    zh: '同步定位与建图',
    group: '实车集成',
    definition: '边移动边构建环境地图并估计自身位置的算法族，常用于制作点云地图。',
    to: '/tutorials/integration/maps'
  },
  {
    en: 'FAST-LIO',
    zh: 'FAST-LIO 激光 SLAM',
    group: '实车集成',
    definition: '基于 LiDAR/IMU 融合的 SLAM 方案之一，Autoware 建图文档对其进行比较与说明。',
    to: '/tutorials/integration/maps'
  },
  {
    en: 'LIO-SAM',
    zh: 'LIO-SAM 激光惯性 SLAM',
    group: '实车集成',
    definition: 'LiDAR-Inertial odometry/SLAM 方案之一，官方建图文档给出适用场景对比。',
    to: '/tutorials/integration/maps'
  },
  {
    en: 'UTM',
    zh: '通用横轴墨卡托投影',
    group: '实车集成',
    definition: '将经纬度投影到平面坐标的坐标系，建图后常需从 UTM 转换到 MGRS。',
    to: '/tutorials/integration/maps'
  },
  {
    en: 'MGRS',
    zh: '军用格网参考系统',
    group: '实车集成',
    definition: '基于 UTM 的格网坐标表示，Autoware 地图流程包含 UTM→MGRS 转换步骤。',
    to: '/tutorials/integration/maps'
  },
  {
    en: 'Vector Map Builder',
    zh: '矢量地图制作工具',
    group: '实车集成',
    definition: '制作 Lanelet2 矢量地图（.osm）的工具，例如 TIER IV 的 Vector Map Builder。',
    to: '/tutorials/integration/maps'
  },

  // ---------- 数据与模型 ----------
  {
    en: 'Istanbul Open Dataset',
    zh: '伊斯坦布尔开放数据集',
    group: '数据与模型',
    definition: 'Leo Drive 采集的开放数据集：Applanix POS LVX + Hesai Pandar XT32，含点云地图与 ROS 2 bag。',
    to: '/datasets/catalog'
  },
  {
    en: 'Bus-ODD',
    zh: '公交 ODD 数据集',
    group: '数据与模型',
    definition: 'ISUZU 巴士数据集：VLP16、2×VLP32C、Applanix POS LV 120、3 个相机与车辆状态，约 10.9 GB。',
    to: '/datasets/catalog'
  },
  {
    en: 'AutoCore.ai dataset',
    zh: 'AutoCore.ai 数据集',
    group: '数据与模型',
    definition: 'Ouster OS1-64 LiDAR 的 ROS 2 bag 与 PCAP 数据，约 553 MB。',
    to: '/datasets/catalog'
  },
  {
    en: 'applanix_msgs',
    zh: 'Applanix 消息包',
    group: '数据与模型',
    definition: '回放 Bus-ODD 中 Applanix 原始消息前需要构建并 source 的消息包。',
    to: '/datasets/catalog'
  },
  {
    en: 'AWS CLI',
    zh: 'AWS 命令行工具',
    group: '数据与模型',
    definition: '用于从 S3 下载 Bus-ODD 数据（aws s3 sync / ls，--no-sign-request）。',
    to: '/datasets/catalog'
  },
  {
    en: 'PCAP',
    zh: '数据包捕获文件',
    group: '数据与模型',
    definition: '网络/传感器原始数据包记录格式，Istanbul 点云原始数据与 AutoCore.ai 数据包含 PCAP。',
    to: '/datasets/catalog'
  },
  {
    en: 'autoware_rosbag2_anonymizer',
    zh: 'ROS 2 bag 匿名化工具',
    group: '数据与模型',
    definition: '对 bag 图像中的目标进行模糊以保护隐私，再安全共享数据的工具。',
    to: '/datasets/anonymization'
  },
  {
    en: 'GroundingDINO',
    zh: '开放词表目标检测模型',
    group: '数据与模型',
    definition: '通过文本提示检测图像目标的模型，是匿名化工具组合模型的一部分。',
    to: '/datasets/anonymization'
  },
  {
    en: 'OpenCLIP',
    zh: '开放视觉语言模型',
    group: '数据与模型',
    definition: '用于验证检测结果与文本提示匹配程度的模型，在匿名化流程中过滤误检。',
    to: '/datasets/anonymization'
  },
  {
    en: 'SAM 2',
    zh: 'Segment Anything 2',
    group: '数据与模型',
    definition: '分割一切模型第 2 代，用于在匿名化时生成目标掩码以精确模糊。',
    to: '/datasets/anonymization'
  },
  {
    en: 'YOLO',
    zh: 'YOLO 目标检测系列',
    group: '数据与模型',
    definition: '单阶段实时目标检测模型家族；匿名化工具使用 YOLO11x 模型辅助检测。',
    to: '/datasets/anonymization'
  },
  {
    en: 'Traffic light classifier',
    zh: '红绿灯分类器',
    group: '数据与模型',
    definition: '判断红绿灯颜色的神经网络模型，教程提供自有数据训练与 ONNX 部署流程。',
    to: '/tutorials/ml-models'
  },

  // ---------- 参考设计与指标 ----------
  {
    en: 'Reference Design',
    zh: '参考设计',
    group: '参考设计与指标',
    definition: 'Deployment Profile（车辆/环境/用例）+ Reference Software Stack（模块/模型/参数）的组合。',
    to: '/reference-design/'
  },
  {
    en: 'Deployment Profile',
    zh: '部署配置画像',
    group: '参考设计与指标',
    definition: '描述参考设计的车辆、运行环境与用例场景。',
    to: '/reference-design/'
  },
  {
    en: 'Reference Software Stack',
    zh: '参考软件栈',
    group: '参考设计与指标',
    definition: '列出参考设计使用的模块、模型版本与参数配置。',
    to: '/reference-design/'
  },
  {
    en: 'TRL',
    zh: '技术就绪度等级',
    group: '参考设计与指标',
    definition: 'Technology Readiness Level；文档用 TRL 6（指南）与 TRL 7+（接近生产）区分配置。',
    to: '/reference-design/'
  },
  {
    en: 'Meta-info',
    zh: '元信息指标',
    group: '参考设计与指标',
    definition: '描述平台开放度、车辆尺寸、软硬件要求、自动化等级、传感器、成熟度与可得性的 0–5 分指标。',
    to: '/reference-design/metrics-hardware'
  },
  {
    en: 'Tech-info',
    zh: '技术信息指标',
    group: '参考设计与指标',
    definition: '描述载荷、成本、通信、速度、接管距离、功耗等的 0–5 分指标。',
    to: '/reference-design/metrics-hardware'
  },
  {
    en: 'PoV',
    zh: '私家车参考设计指南',
    group: '参考设计与指标',
    definition: 'Privately Owned Vehicles 指南：面向高速场景，从 Vision Pilot L2+/2++ 走向 Vision Drive L4。',
    to: '/reference-design/guidelines'
  },
  {
    en: 'LSA',
    zh: '低速自治参考设计指南',
    group: '参考设计与指标',
    definition: 'Low Speed Autonomy 指南：面向园区/低速室内外场景，提供灵活底盘与硬件配置建议。',
    to: '/reference-design/guidelines'
  },
  {
    en: 'Off-road',
    zh: '非道路参考设计指南',
    group: '参考设计与指标',
    definition: '面向非道路车辆的指南，采用端到端基础模型、无图与 AI 使能。',
    to: '/reference-design/guidelines'
  },
  {
    en: 'RoboRacer',
    zh: 'RoboRacer 赛车参考设计',
    group: '参考设计与指标',
    definition: '面向室内赛道竞速与教育的 TRL-6 参考设计指南。',
    to: '/reference-design/guidelines'
  },
  {
    en: 'GoKart',
    zh: 'GoKart 卡丁车参考设计',
    group: '参考设计与指标',
    definition: '面向室外赛道竞速与开发的参考设计指南。',
    to: '/reference-design/guidelines'
  },
  {
    en: 'ITRI Bus',
    zh: 'ITRI 公交示例平台',
    group: '参考设计与指标',
    definition: '来自 Bus ODD 项目的公共道路公交示例平台。',
    to: '/reference-design/guidelines'
  },
  {
    en: 'AutoSDV',
    zh: 'AutoSDV 教育平台',
    group: '参考设计与指标',
    definition: '面向教育与研究的低成本 1/10 比例自动驾驶平台示例。',
    to: '/reference-design/guidelines'
  },
  {
    en: 'Delivery vehicle',
    zh: '配送车概念参考设计',
    group: '参考设计与指标',
    definition: '面向私人园区的配送车概念，采用对称车身与蟹行转向。',
    to: '/reference-design/guidelines'
  },
  {
    en: 'E2E',
    zh: '端到端自动驾驶',
    group: '参考设计与指标',
    definition: 'End-to-End：用统一模型从传感器输入直接学习规划/控制，如 Off-road 指南与 AI 规划方向。',
    to: '/architecture/architecture-v2'
  }
]
