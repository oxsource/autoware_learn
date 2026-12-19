<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { withBase } from 'vitepress'

type LayerId =
  | 'sensing'
  | 'map'
  | 'localization'
  | 'perception'
  | 'planning'
  | 'control'
  | 'vehicle'

interface LayerLink {
  label: string
  to: string
}

interface Layer {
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

const layers: Layer[] = [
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

const props = withDefaults(
  defineProps<{
    initial?: LayerId
  }>(),
  { initial: 'planning' }
)

const isLayerId = (id: string): id is LayerId => layers.some((layer) => layer.id === id)

const activeId = ref<LayerId>(isLayerId(props.initial) ? props.initial : 'planning')
const active = computed(() => layers.find((layer) => layer.id === activeId.value) ?? layers[0])
const listRef = ref<HTMLElement | null>(null)

watch(
  () => props.initial,
  (id) => {
    if (isLayerId(id)) activeId.value = id
  }
)

const groupLabels: Record<Layer['group'], string> = {
  environment: '环境理解 · 01–04',
  action: '决策执行 · 05–07'
}

const selectLayer = (id: LayerId) => {
  activeId.value = id
}

const onKeydown = (event: KeyboardEvent, index: number) => {
  const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End']
  if (!keys.includes(event.key)) return

  event.preventDefault()
  let next = index

  if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
    next = (index + 1) % layers.length
  } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
    next = (index - 1 + layers.length) % layers.length
  } else if (event.key === 'Home') {
    next = 0
  } else if (event.key === 'End') {
    next = layers.length - 1
  }

  activeId.value = layers[next].id
  nextTick(() => {
    const buttons = listRef.value?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
    buttons?.[next]?.focus()
  })
}
</script>

<template>
  <div class="al-wrap">
    <div class="al-main">
      <div
        ref="listRef"
        class="al-list"
        role="tablist"
        aria-label="Autoware 架构 1.0 七栈组件"
        aria-orientation="vertical"
      >
        <template v-for="(layer, index) in layers" :key="layer.id">
          <div
            v-if="index === 0 || layers[index - 1].group !== layer.group"
            class="al-group-label"
            role="presentation"
          >
            {{ groupLabels[layer.group] }}
          </div>
          <button
            :id="`al-tab-${layer.id}`"
            type="button"
            class="al-layer"
            :class="{ 'is-active': layer.id === activeId }"
            :style="{ '--layer-color': layer.color }"
            role="tab"
            :aria-selected="layer.id === activeId"
            aria-controls="al-panel"
            :tabindex="layer.id === activeId ? 0 : -1"
            @click="selectLayer(layer.id)"
            @keydown="onKeydown($event, index)"
          >
            <span class="al-index">{{ String(index + 1).padStart(2, '0') }}</span>
            <span class="al-body">
              <span class="al-title">
                {{ layer.name }}
                <span class="al-en">{{ layer.en }}</span>
              </span>
              <span class="al-tech">{{ layer.tech }}</span>
            </span>
            <span class="al-arrow" aria-hidden="true">→</span>
          </button>
        </template>
      </div>
      <p class="al-hint">点击或用方向键切换七栈；详情面板显示默认配置下的输入、输出与职责。</p>
    </div>

    <div
      id="al-panel"
      class="al-detail"
      :style="{ '--layer-color': active.color }"
      role="tabpanel"
      :aria-labelledby="`al-tab-${activeId}`"
      tabindex="0"
    >
      <div class="al-detail-head">
        <span class="al-badge">{{ active.en }}</span>
        <h3>{{ active.name }}</h3>
      </div>
      <p class="al-summary">{{ active.summary }}</p>

      <div class="al-io">
        <div class="al-io-box">
          <span>主要输入</span>
          <p>{{ active.inputs.join(' · ') }}</p>
        </div>
        <div class="al-io-box">
          <span>主要输出</span>
          <p>{{ active.outputs.join(' · ') }}</p>
        </div>
      </div>

      <ul class="al-points">
        <li v-for="point in active.points" :key="point">{{ point }}</li>
      </ul>

      <div class="al-detail-foot">
        <div class="al-tech-box">
          <span>关键组件 / 接口</span>
          <code>{{ active.tech }}</code>
        </div>
        <div class="al-actions">
          <a class="al-link" :href="withBase(active.page)">{{ active.pageLabel }} →</a>
          <a
            v-for="link in active.related ?? []"
            :key="link.to"
            class="al-link al-link--related"
            :href="withBase(link.to)"
          >
            {{ link.label }} →
          </a>
        </div>
      </div>
    </div>

    <div class="al-arch2">
      <div class="al-arch2-head">
        <span class="al-arch2-badge">Architecture 2.0</span>
        <strong>七栈仍是 2.0.0 默认栈，也是 Generator–Selector 框架中的一个生成器</strong>
      </div>
      <div class="al-arch2-flow" aria-hidden="true">
        <span>规则七栈 / Diffusion Planner</span>
        <span class="al-arch2-arrow">→</span>
        <span>CandidateTrajectories</span>
        <span class="al-arch2-arrow">→</span>
        <span class="al-arch2-pending">Selector（2.0.0 未启动）</span>
        <span class="al-arch2-arrow">→</span>
        <span>Trajectory</span>
      </div>
      <p class="al-arch2-note">
        2.0.0 中 <code>planning_setting</code> 只选择一个生成器；<code>autoware_trajectory_modifier</code>
        取第一条候选交给 <code>autoware_planning_validator</code>，启动文件仅为 Selector 保留占位。
        <a :href="withBase('/architecture/architecture-v2')">了解架构 2.0 →</a>
      </p>
    </div>
  </div>
</template>

<style scoped>
.al-wrap {
  display: grid;
  grid-template-columns: minmax(0, 1.06fr) minmax(0, 0.94fr);
  gap: 16px;
  margin: 22px 0 26px;
  align-items: start;
}

.al-main {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.al-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.al-group-label {
  margin: 6px 2px 2px;
  color: var(--vp-c-text-3);
  font-family: var(--vp-font-family-mono);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.06em;
}

.al-group-label:first-child {
  margin-top: 0;
}

.al-layer {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-width: 0;
  padding: 9px 12px;
  border: 1px solid var(--vp-c-divider);
  border-left: 3px solid var(--layer-color);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.2s,
    background 0.2s,
    transform 0.2s,
    box-shadow 0.2s;
}

.al-layer:hover {
  border-color: var(--layer-color);
  transform: translateX(2px);
}

.al-layer:focus-visible {
  outline: 2px solid var(--layer-color);
  outline-offset: 2px;
}

.al-layer.is-active {
  border-color: var(--layer-color);
  background: color-mix(in srgb, var(--layer-color) 10%, var(--vp-c-bg));
  box-shadow: 0 12px 26px -22px var(--layer-color);
}

.al-index {
  flex-shrink: 0;
  color: var(--layer-color);
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  font-weight: 700;
}

.al-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.al-title {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px;
  color: var(--vp-c-text-1);
  font-size: 13.5px;
  font-weight: 700;
  line-height: 1.35;
}

.al-en {
  color: var(--vp-c-text-3);
  font-size: 10.5px;
  font-weight: 500;
}

.al-tech {
  overflow: hidden;
  color: var(--vp-c-text-3);
  font-size: 11px;
  line-height: 1.45;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.al-arrow {
  flex-shrink: 0;
  color: var(--vp-c-text-3);
  font-size: 13px;
  transition:
    transform 0.2s,
    color 0.2s;
}

.al-layer:hover .al-arrow,
.al-layer.is-active .al-arrow {
  color: var(--layer-color);
  transform: translateX(2px);
}

.al-hint {
  margin: 0;
  color: var(--vp-c-text-3);
  font-size: 11px;
  line-height: 1.6;
}

.al-detail {
  min-width: 0;
  padding: 20px;
  border: 1px solid var(--vp-c-divider);
  border-top: 3px solid var(--layer-color);
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
  transition: border-color 0.2s;
}

.al-detail:focus-visible {
  outline: 2px solid var(--layer-color);
  outline-offset: 2px;
}

.al-detail-head {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.al-badge {
  display: inline-flex;
  align-self: flex-start;
  align-items: center;
  height: 21px;
  padding: 0 8px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--layer-color) 14%, transparent);
  color: var(--layer-color);
  font-size: 10.5px;
  font-weight: 650;
  letter-spacing: 0.02em;
}

.al-detail h3 {
  margin: 0;
  padding: 0;
  border: 0;
  color: var(--vp-c-text-1);
  font-size: 20px;
  font-weight: 750;
  line-height: 1.3;
}

.al-summary {
  margin: 12px 0 0;
  color: var(--vp-c-text-2);
  font-size: 13.5px;
  line-height: 1.8;
}

.al-io {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-top: 12px;
}

.al-io-box {
  min-width: 0;
  padding: 9px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
}

.al-io-box span {
  display: block;
  color: var(--vp-c-text-3);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.05em;
}

.al-io-box p {
  margin: 5px 0 0;
  color: var(--vp-c-text-2);
  font-size: 11px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.al-points {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
}

.al-points li {
  position: relative;
  padding-left: 16px;
  color: var(--vp-c-text-2);
  font-size: 12.5px;
  line-height: 1.65;
}

.al-points li::before {
  position: absolute;
  top: 0.62em;
  left: 2px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--layer-color);
  content: '';
}

.al-detail-foot {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 14px;
}

.al-tech-box {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
}

.al-tech-box span {
  color: var(--vp-c-text-3);
  font-size: 10px;
  font-weight: 650;
  letter-spacing: 0.06em;
}

.al-tech-box code {
  padding: 0;
  background: transparent;
  color: var(--vp-c-text-1);
  font-size: 11.5px;
  line-height: 1.55;
  overflow-wrap: anywhere;
}

.al-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
  align-items: center;
}

.al-link {
  color: var(--vp-c-brand-1);
  font-size: 12px;
  font-weight: 650;
  text-decoration: none;
}

.al-link:hover {
  text-decoration: underline;
}

.al-link--related {
  color: var(--vp-c-text-2);
}

.al-arch2 {
  grid-column: 1 / -1;
  min-width: 0;
  padding: 14px 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background:
    linear-gradient(120deg, rgba(63, 46, 227, 0.07), transparent 58%),
    var(--vp-c-bg-soft);
}

.al-arch2-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 10px;
}

.al-arch2-badge {
  display: inline-flex;
  align-items: center;
  height: 21px;
  padding: 0 8px;
  border-radius: 999px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-family: var(--vp-font-family-mono);
  font-size: 10px;
  font-weight: 700;
}

.al-arch2-head strong {
  color: var(--vp-c-text-1);
  font-size: 12.5px;
  font-weight: 700;
}

.al-arch2-flow {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  margin-top: 10px;
}

.al-arch2-flow span {
  padding: 4px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 10.5px;
  line-height: 1.45;
}

.al-arch2-flow .al-arch2-arrow {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--vp-c-text-3);
  font-size: 12px;
}

.al-arch2-flow .al-arch2-pending {
  border-style: dashed;
  border-color: var(--vp-c-text-3);
  color: var(--vp-c-text-3);
}

.al-arch2-note {
  margin: 9px 0 0;
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  line-height: 1.65;
}

.al-arch2-note code {
  font-size: 0.92em;
}

.al-arch2-note a {
  color: var(--vp-c-brand-1);
  font-weight: 650;
  text-decoration: none;
}

.al-arch2-note a:hover {
  text-decoration: underline;
}

@media (max-width: 900px) {
  .al-wrap {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .al-detail {
    padding: 15px;
  }

  .al-badge,
  .al-arch2-badge {
    height: 22px;
    padding: 0 8px;
    font-size: 11px;
  }

  .al-detail h3 {
    font-size: 18px;
  }

  .al-summary {
    font-size: 13px;
    line-height: 1.72;
  }

  .al-io {
    grid-template-columns: 1fr;
  }

  .al-io-box p {
    font-size: 11.5px;
  }

  .al-points li {
    font-size: 12px;
  }

  .al-actions {
    flex-direction: column;
    align-items: flex-start;
  }

  .al-link {
    font-size: 12px;
  }

  .al-arch2 {
    padding: 12px;
  }

  .al-arch2-flow {
    gap: 4px;
  }

  .al-arch2-flow span {
    font-size: 10px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .al-layer,
  .al-arrow,
  .al-detail {
    transition: none;
  }
}
</style>
