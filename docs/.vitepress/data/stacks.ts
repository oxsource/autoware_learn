export type LayerId =
  | 'sensing'
  | 'map'
  | 'localization'
  | 'perception'
  | 'planning'
  | 'control'
  | 'vehicle'

export interface LayerLink {
  label: string
  to: string
}

export interface Layer {
  id: LayerId
  name: string
  en: string
  tech: string
  color: string
  group: 'environment' | 'action'
  summary: string
  inputs: string[]
  outputs: string[]
  points: string[]
  page: string
  pageLabel: string
  related?: LayerLink[]
}

export const layers: Layer[] = [
  {
    id: 'sensing',
    name: '传感',
    en: 'Sensing',
    tech: 'LiDAR · Camera · Radar · GNSS / INS · IMU',
    color: '#3f2ee3',
    group: 'environment',
    summary:
      '把不同厂商的传感器数据统一成标准 ROS 2 话题，并完成时间同步、运动畸变校正、去噪与多 LiDAR 拼接等基础预处理。',
    inputs: ['LiDAR 点云', '相机图像', '毫米波雷达', 'GNSS / INS', 'IMU', '车辆速度'],
    outputs: [
      '/sensing/lidar/concatenated/pointcloud',
      '/sensing/imu/imu_data',
      '/sensing/gnss/pose_with_covariance',
      '/sensing/vehicle_velocity_converter/twist_with_covariance'
    ],
    points: [
      'Sensing 负责数据格式抽象与基础预处理；相机驱动直接发布图像，Sensing 默认没有相机预处理节点',
      '点云链：裁剪自车与后视镜 → 运动畸变校正 → ring outlier 去噪 → 多 LiDAR 按时间戳拼接',
      '2.0.0 限制：默认传感器套件不含雷达，也没有超声波处理；雷达目标由传感器套件统一合并到 /sensing/radar/detected_objects'
    ],
    page: '/architecture/components-environment',
    pageLabel: '组件栈（上）：传感、地图、定位、感知'
  },
  {
    id: 'map',
    name: '地图',
    en: 'Map',
    tech: 'Lanelet2 · PCD · map_projector_info.yaml',
    color: '#0284c7',
    group: 'environment',
    summary:
      '只读地图文件并向全栈发布矢量地图、点云地图与投影信息，是路线、红绿灯、行为预测与 LiDAR 定位的共同基础。',
    inputs: [
      'map_path/lanelet2_map.osm',
      'pointcloud_map.pcd',
      'map_projector_info.yaml',
      '地图元数据 YAML'
    ],
    outputs: [
      '/map/vector_map',
      '/map/pointcloud_map',
      '/map/map_projector_info',
      '分块地图服务'
    ],
    points: [
      '矢量地图（Lanelet2）是路线、红绿灯识别与轨迹预测所需；点云地图（PCD）用于 LiDAR 定位与部分感知，可按定位方案省略',
      'map_path 包含 lanelet2_map.osm、pointcloud_map.pcd、metadata 与 map_projector_info.yaml',
      'Local 投影没有大地参考，GNSS 定位与 AD API 的经纬度位置都不可用'
    ],
    page: '/architecture/components-environment',
    pageLabel: '组件栈（上）：传感、地图、定位、感知'
  },
  {
    id: 'localization',
    name: '定位',
    en: 'Localization',
    tech: 'NDT · EKF · gyro odometer · twist2accel',
    color: '#0891b2',
    group: 'environment',
    summary:
      '融合 GNSS/INS、LiDAR 点云匹配、IMU 与轮速等定位来源，输出 map 坐标系下的位姿、速度与加速度。',
    inputs: [
      'LiDAR 拼接点云',
      'GNSS 位姿',
      'IMU 数据',
      '车辆速度 twist',
      '分块点云地图服务'
    ],
    outputs: [
      '/localization/kinematic_state',
      '/localization/acceleration',
      'tf map → base_link',
      '/localization/initialization_state'
    ],
    points: [
      '默认 pose_source=ndt、twist_source=gyro_odom；EKF + stop filter + twist2accel 完成融合与加速度计算',
      'pose_source 可选 ndt、yabloc、eagleye、artag、lidar-marker；多选时由位姿估计器仲裁器选择',
      '初始化状态包括 UNINITIALIZED / INITIALIZING / INITIALIZED；EKF 默认 50 Hz 发布位姿与 tf'
    ],
    page: '/architecture/components-environment',
    pageLabel: '组件栈（上）：传感、地图、定位、感知'
  },
  {
    id: 'perception',
    name: '感知',
    en: 'Perception',
    tech: 'CenterPoint · tracker · occupancy grid · traffic light',
    color: '#0d9488',
    group: 'environment',
    summary:
      '识别动态目标、障碍物、盲区与红绿灯，把语义、占用概率与预测轨迹交给 Planning。',
    inputs: [
      '拼接点云 / 相机图像 / 雷达目标',
      '矢量地图 / 点云地图',
      '自车位姿与速度',
      '路线 / 外部 V2X 信号'
    ],
    outputs: [
      '/perception/object_recognition/objects',
      '/perception/obstacle_segmentation/pointcloud',
      '/perception/occupancy_grid_map/map',
      '/perception/traffic_light_recognition/traffic_signals'
    ],
    points: [
      '四类输出：PredictedObjects（目标与预测）、障碍物点云、占用栅格（盲区）、红绿灯状态',
      '参考流程：Detector → Multi-object tracker（最多 12 通道）→ Map-based prediction；另有 TrackedObjects 供 Diffusion Planner 使用',
      '红绿灯识别：地图 ROI → fine detector → 分类器 → LiDAR 遮挡预测 → 多相机融合 → V2X 仲裁'
    ],
    page: '/architecture/components-environment',
    pageLabel: '组件栈（上）：传感、地图、定位、感知'
  },
  {
    id: 'planning',
    name: '规划',
    en: 'Planning',
    tech: 'mission · behavior · motion · planning validator',
    color: '#d97706',
    group: 'action',
    summary:
      '根据路线、地图、感知与定位结果生成安全轨迹：Mission 算路线，Behavior 与 Motion 算路径和速度，Validation 独立校验。',
    inputs: [
      '/map/vector_map',
      '目标 / 障碍物 / 占用栅格 / 红绿灯',
      '/localization/kinematic_state',
      '路线 / 限速 / 运行模式 / HMI 请求'
    ],
    outputs: [
      '/planning/trajectory',
      '/planning/turn_indicators_cmd',
      '/planning/hazard_lights_cmd',
      '/planning/planning_factors/*'
    ],
    points: [
      'planning_setting:=rule_based（默认）走规则场景规划；diffusion_planner 用学习型规划器，Mission 与规划校验器仍运行',
      'planning_module_preset 默认 default；行为/速度模块按 ODD 通过 launch_* 参数开关',
      '当前实现使用 scenario_selector 切换场景；车道跟随由 behavior_path_planner 沿 Lanelet 中心线生成'
    ],
    page: '/architecture/components-planning',
    pageLabel: '组件栈（下）：规划、控制、车辆接口',
    related: [
      { label: '架构 2.0：生成器—选择器', to: '/architecture/architecture-v2' }
    ]
  },
  {
    id: 'control',
    name: '控制',
    en: 'Control',
    tech: 'MPC / PID · shift decider · vehicle command gate',
    color: '#db2777',
    group: 'action',
    summary:
      '跟踪规划轨迹生成通用控制命令，并通过档位决策与车辆命令门在轨迹跟随器、外部操作员与 MRM 之间选择最终输出。',
    inputs: [
      '/planning/trajectory',
      '转向灯 / 危险灯命令',
      '自车位姿与速度',
      '车辆状态（转向、档位、控制模式）',
      '运行模式切换请求'
    ],
    outputs: [
      '/control/command/control_cmd',
      '/control/command/gear_cmd',
      '/control/command/turn_indicators_cmd',
      '/control/command/hazard_lights_cmd',
      '/control/control_mode_request'
    ],
    points: [
      '轨迹跟随器：横向 MPC（默认）或 pure_pursuit，纵向 PID（默认）',
      'Control 命令是通用量：横向目标转向角/角速度，纵向 velocity/acceleration/jerk；不含踏板或制动压力',
      '命令门限制异常值；Operation mode 切换由 transition manager 检查；MRM、AEB 与 checkers 负责异常安全'
    ],
    page: '/architecture/components-planning',
    pageLabel: '组件栈（下）：规划、控制、车辆接口'
  },
  {
    id: 'vehicle',
    name: '车辆接口',
    en: 'Vehicle Interface',
    tech: 'raw_vehicle_cmd_converter · drive-by-wire · vehicle status',
    color: '#7c3aed',
    group: 'action',
    summary:
      'Autoware 与线控底盘之间的双向适配：通用控制量经适配转为底盘指令，车辆状态再转成标准消息反馈给系统。',
    inputs: [
      '/control/command/control_cmd',
      'gear / turn_indicators / hazard_lights 命令',
      '/control/control_mode_request',
      '可选 actuation_cmd / 车门命令'
    ],
    outputs: [
      '/vehicle/status/velocity_status',
      '/vehicle/status/steering_status',
      '/vehicle/status/gear_status',
      '/vehicle/status/control_mode',
      '可选 actuation_status / 车门状态'
    ],
    points: [
      'Type 1 车辆直接接受速度/加速度/转角/角速度子集；Type 2 需要 autoware_raw_vehicle_cmd_converter 把目标加速度与转角变为踏板/转向量',
      '速度状态经 Sensing 的 vehicle_velocity_converter 转成 twist 供 Localization 使用；控制模式报告自动驾驶或手动状态',
      '设计频率：状态约 10 Hz、控制命令约 33 Hz（实际取决于车辆接口）；制动/转向依赖车辆 ABS/ESC 等能力'
    ],
    page: '/architecture/components-planning',
    pageLabel: '组件栈（下）：规划、控制、车辆接口'
  }
]
