export interface ScenarioShortcut {
  keys: string
  action: string
}

export interface ScenarioItem {
  id: string
  kind: 'basic' | 'advanced'
  name: string
  en: string
  page: string
  map: string
  summary: string
  steps: string[]
  tips: string[]
  shortcuts?: ScenarioShortcut[]
}

export const scenarioShortcuts: ScenarioShortcut[] = [
  { keys: 'P', action: '2D Pose Estimate：设置初始位姿' },
  { keys: 'G', action: '2D Goal Pose：设置目标位姿' },
  { keys: 'R', action: '2D Rough Goal Pose：设置可调整目标，便于靠边等行为' },
  { keys: 'Shift + 右键', action: '添加交互式假车/假人' },
  { keys: 'Alt + 右键', action: '删除交互式假车/假人' },
  { keys: '右键按住拖拽', action: '移动交互式假车/假人' }
]

export const scenarios: ScenarioItem[] = [
  {
    id: 'parking',
    kind: 'basic',
    name: '泊车',
    en: 'Parking',
    page: '/simulation/planning/basic-scenarios',
    map: 'sample-map-planning',
    summary: '车辆沿车道驶入停车场，随后从 LaneDriving 切换到 Parking，由自由空间规划完成泊入。',
    steps: [
      '用 sample map 启动 planning_simulator.launch.xml',
      '在停车场旁的车道上设置初始位姿（P 键）',
      '在停车位内设置目标位姿（G 键），用箭头指定泊入朝向',
      '按 Auto 按钮：车辆沿车道进入停车场并停下，场景切换到 Parking 后规划并执行泊入（含倒车换挡）'
    ],
    tips: [
      'Parking 场景默认启用；可通过 planning 配置预设的 launch_parking_module 开关',
      '样例地图中有 1 个停车场、5 个车位；泊车路径可由服务示例中的 autoware_freespace_planner 生成',
      '路径包含倒车段时车辆会先停车换挡再倒车'
    ]
  },
  {
    id: 'pull-over',
    kind: 'basic',
    name: '靠边驶出 / 靠边停车',
    en: 'Pull Out / Pull Over',
    page: '/simulation/planning/basic-scenarios',
    map: 'sample-map-planning',
    summary: '从路肩汇入车道（pull out）或从车道驶向路肩停车（pull over），由 start/goal planner 规划路径。',
    steps: [
      '用 sample map 启动 planning_simulator.launch.xml',
      'Pull out：把初始位姿放在路肩并朝车道方向，目标位姿设在车道前方，按 Auto',
      'Pull over：把初始位姿放在路肩前的车道，目标位姿设在路肩，按 Auto',
      '观察 start planner / goal planner 生成的路径与车辆行为'
    ],
    tips: [
      'start planner 只在车辆停于路肩时运行；初始位姿在车道中央不会触发',
      '用 2D Rough Goal Pose（R 键）可让目标保持可调整，便于 goal planner 完成靠边'
    ]
  },
  {
    id: 'lane-change',
    kind: 'basic',
    name: '变道',
    en: 'Lane Change',
    page: '/simulation/planning/basic-scenarios',
    map: 'nishishinjuku_autoware_map',
    summary: '在相邻车道设置初始与目标位姿，让规划器生成并执行变道路径。',
    steps: [
      '下载并解压 Nishishinjuku 地图到 ~/autoware_data/maps/nishishinjuku_autoware_map',
      '用该地图启动 planning_simulator.launch.xml（sample_vehicle + sample_sensor_kit）',
      '在相邻车道分别设置初始位姿与目标位姿（P / G）',
      '按 Auto，车辆沿规划路径完成变道'
    ],
    tips: [
      '变道场景使用 Nishishinjuku 地图，不是 sample-map-planning',
      '地图下载地址与解压命令见官方 lane-change 页面；后续人行横道场景也使用该地图'
    ]
  },
  {
    id: 'placing-objects',
    kind: 'advanced',
    name: '放置假车 / 假人',
    en: 'Placing Dummy Objects',
    page: '/simulation/planning/advanced-scenarios',
    map: 'sample-map-planning / nishishinjuku_autoware_map',
    summary: '在 RViz 中放置假车、假人或公交车，构造障碍物与交互测试场景。',
    steps: [
      '点击工具栏的 2D Dummy Car 或 2D Dummy Pedestrian',
      '在地图上点击并拖拽设置目标位姿',
      '在 Tool Properties 的 2D Dummy Car/Pedestrian 面板设置速度',
      '需要交互操作时，在 Tool Properties 中勾选 Interactive，再用右键快捷操作'
    ],
    tips: [
      '修改 velocity 只影响之后新放置的对象，已有对象速度不变',
      '点击工具栏 Delete All Objects，再点击三维视图空白处即可清空全部假对象',
      '交互模式默认关闭：在对应 Dummy 工具的 Tool Properties 中勾选 Interactive'
    ],
    shortcuts: scenarioShortcuts
  },
  {
    id: 'avoidance',
    kind: 'advanced',
    name: '避障',
    en: 'Avoidance',
    page: '/simulation/planning/advanced-scenarios',
    map: 'sample-map-planning',
    summary: '在车道边放置静止公交车，车辆向旁侧偏移绕过障碍后再回到车道中心。',
    steps: [
      '用 sample map 启动 planning simulator，并在同一车道设置初始位姿与目标位姿',
      '选择 2D Dummy Bus，在自车与目标之间的路边点击拖拽放置公交车，方向与车道一致',
      '按 Auto，车辆按新路径绕过公交车'
    ],
    tips: [
      '公交车要放在靠近车道边缘、不要放在车道中央或路口，速度保持 0',
      '若用 2D Dummy Car，需先把默认速度 3 m/s 改为 0；避障模块只避让判定为静止的车辆',
      '目标位于车道中央时会被判为模糊目标，车辆会停在后方等待操作者确认'
    ],
  },
  {
    id: 'traffic-light',
    kind: 'advanced',
    name: '红绿灯识别',
    en: 'Traffic Light',
    page: '/simulation/planning/advanced-scenarios',
    map: 'sample-map-planning / nishishinjuku_autoware_map',
    summary: '规划仿真默认不运行红绿灯识别，通过 TrafficLightPublishPanel 手动设置与更新信号灯状态。',
    steps: [
      '在 RViz 的 Map > Lanelet2VectorMap > Namespaces 中勾选 traffic_light_id，并双击 Map 刷新显示',
      '通过 Panels > Add new panel 添加 tier4_traffic_light_rviz_plugin/TrafficLightPublishPanel',
      '在面板设置信号灯 ID 与颜色，点击 SET，再点击 PUBLISH 发布给仿真器',
      '要更新颜色时选择新颜色并再次 SET；要移除设置则点击 RESET'
    ],
    tips: [
      '默认 dummy_traffic_light_mode 为 empty，会发布空信号列表，因此所有红绿灯被当作绿灯',
      'planning simulator 不会运行真实红绿灯识别；该面板发布在 /perception/traffic_light_recognition/traffic_signals',
      '其他模式：standalone 循环绿黄红；fixed 固定为 fixed_color（默认红色）'
    ]
  },
  {
    id: 'crosswalk',
    kind: 'advanced',
    name: '人行横道',
    en: 'Crosswalk',
    page: '/simulation/planning/advanced-scenarios',
    map: 'nishishinjuku_autoware_map',
    summary: '验证车辆在有人行横道行人或红灯时减速停车、等待后恢复通行的行为。',
    steps: [
      '使用 Nishishinjuku 地图启动 planning simulator，并设置穿过人行横道的初始/目标位姿',
      '推荐放置交互式假行人（Interactive Dummy Pedestrian），将其放在人行横道上',
      '按 Auto：无信号灯人行横道有人时会减速停下，等待数秒后继续通行',
      '有信号灯时同时评估信号灯与行人：红灯停下；红灯下有行人会继续停；转绿后通行'
    ],
    tips: [
      '交互式假行人支持右键拖拽移动、Shift+右键添加、Alt+右键删除',
      '人行横道模块同时评估行人/物体与关联信号灯状态；信号灯与行人原因会共同作用于停车',
      '该场景依赖 Nishishinjuku 地图，与变道场景共用同一张图'
    ],
    shortcuts: scenarioShortcuts
  }
]
