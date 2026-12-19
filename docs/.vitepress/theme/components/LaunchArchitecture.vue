<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { withBase } from 'vitepress'

type LaunchMode = 'planning_simulator' | 'logging_simulator' | 'e2e_simulator'
type BranchId = 'vehicle' | 'sensor' | 'map' | 'components'

interface ConfigItem {
  id: LaunchMode
  file: string
  name: string
  badge: string
  summary: string
  command: string
}

interface BranchLink {
  label: string
  to: string
}

interface BranchItem {
  id: BranchId
  name: string
  en: string
  badge: string
  arg: string
  color: string
  summary: string
  points: string[]
  links: BranchLink[]
}

const configs: ConfigItem[] = [
  {
    id: 'planning_simulator',
    file: 'planning_simulator.launch.xml',
    name: '规划仿真',
    badge: 'RViz 交互',
    summary:
      '不依赖真实车辆：在 RViz 中设置初始位姿与目标位姿，验证规划、控制与场景；示例地图为 sample-map-planning。',
    command: `ros2 launch autoware_launch planning_simulator.launch.xml \\
  map_path:=$HOME/autoware_data/maps/sample-map-planning \\
  vehicle_model:=sample_vehicle \\
  sensor_model:=sample_sensor_kit`
  },
  {
    id: 'logging_simulator',
    file: 'logging_simulator.launch.xml',
    name: 'Rosbag 回放仿真',
    badge: '真实传感器日志',
    summary:
      '回放录制的传感器 rosbag 与配套地图，在真实数据下验证全栈；示例地图为 sample-map-rosbag。',
    command: `ros2 launch autoware_launch logging_simulator.launch.xml \\
  map_path:=$HOME/autoware_data/maps/sample-map-rosbag \\
  vehicle_model:=sample_vehicle \\
  sensor_model:=sample_sensor_kit`
  },
  {
    id: 'e2e_simulator',
    file: 'e2e_simulator.launch.xml',
    name: '端到端 / 数字孪生仿真',
    badge: 'AWSIM / CARLA',
    summary:
      '连接数字孪生或端到端仿真器（例如 AWSIM、CARLA），使用对应 sensor kit（如 awsim_sensor_kit）并挂载仿真地图。',
    command: `ros2 launch autoware_launch e2e_simulator.launch.xml \\
  vehicle_model:=sample_vehicle \\
  sensor_model:=awsim_sensor_kit \\
  map_path:=<path-to-Shinjuku-Map>/map`
  }
]

const branches: BranchItem[] = [
  {
    id: 'vehicle',
    name: 'Vehicle',
    en: '车辆模型与线控',
    badge: 'vehicle_model',
    arg: 'vehicle_model:=sample_vehicle',
    color: '#db2777',
    summary:
      'autoware.launch.xml 在 launch_vehicle 为 true 时直接包含 tier4_vehicle_launch 的 vehicle.launch.xml，并由 vehicle_model 选择具体车辆 launch 包。',
    points: [
      'vehicle.launch.xml 启动 robot_state_publisher，读取由车辆与传感器描述生成的 URDF，发布车辆和传感器的静态 TF。',
      '当 launch_vehicle_interface=true 时，vehicle.launch.xml 包含 <vehicle_model>_launch/vehicle_interface.launch.xml 以启动线控接口；可用 launch_vehicle_interface:=false 单独关闭。',
      'autoware.launch.xml 还会向 vehicle.launch.xml 传入传感器标定 config 目录与 raw_vehicle_cmd_converter 参数路径；车辆与传感器参数主要在各自的模型/套件包中。'
    ],
    links: [
      { label: '组件栈（下）：规划、控制、车辆接口', to: '/architecture/components-planning' }
    ]
  },
  {
    id: 'sensor',
    name: 'Sensor kit',
    en: '传感器套件',
    badge: 'sensor_model',
    arg: 'sensor_model:=sample_sensor_kit',
    color: '#0891b2',
    summary:
      'component_sensing.launch.xml 在 /sensing 命名空间包含 <sensor_model>_launch/sensing.launch.xml，由套件统一启动驱动与预处理。',
    points: [
      'launch_sensing 控制整个传感组件；launch_sensing_driver 作为 launch_driver 传给套件的 sensing.launch.xml，可关闭驱动（例如仅回放 rosbag 时）。',
      '套件复用共享的 autoware_sensor_driver_launch（Nebula LiDAR 驱动等）与 autoware_sensing_launch（点云预处理/拼接、IMU corrector 等）。',
      '套件还负责提供对应车辆的传感器模型、标定与外参；相机驱动由套件或外部启动，Sensing 组件默认不做相机预处理。'
    ],
    links: [
      { label: '组件栈（上）：传感、地图、定位、感知', to: '/architecture/components-environment' }
    ]
  },
  {
    id: 'map',
    name: 'Map',
    en: '地图文件与 Loader',
    badge: 'map_path',
    arg: 'map_path:=<YOUR-MAP-PATH>',
    color: '#0284c7',
    summary:
      'component_map.launch.xml 从 map_path 与地图文件名参数拼出文件路径，在 /map 命名空间启动地图 loader 节点。',
    points: [
      '默认文件名是 pointcloud_map.pcd 与 lanelet2_map.osm，可用 pointcloud_map_file、lanelet2_map_file 覆盖；也会读取 map_path 下的 metadata 与 map_projector_info.yaml。',
      'startup 开关：use_pointcloud_map、use_lanelet2_map、use_map_tf_generator、use_map_hash_generator、use_map_projection，默认全部为 true。',
      '2.0.0 中地图节点是独立进程（不再是 map_container），分别由 autoware_map_launch 的对应 launch 文件启动。'
    ],
    links: [
      { label: '组件栈（上）：传感、地图、定位、感知', to: '/architecture/components-environment' }
    ]
  },
  {
    id: 'components',
    name: 'Components',
    en: '组件装配与参数',
    badge: 'launch_<component>',
    arg: 'planning_setting · presets · data_path',
    color: '#3f2ee3',
    summary:
      'autoware.launch.xml 用 launch_vehicle、launch_system、launch_map、launch_sensing、launch_localization、launch_perception、launch_planning、launch_control、launch_api 等参数按需装配组件。',
    points: [
      'autoware.launch.xml 本身只启动 RViz 与共享点云容器；各组件通过 launch/components/*.launch.xml 引入，例如 component_map、component_sensing、component_planning、component_control。',
      '常用参数：planning_setting（rule_based / diffusion_planner）、planning_module_preset 与 control_module_preset（默认 default）、lateral_controller_mode（mpc / pure_pursuit）。',
      '参数文件位于 autoware_*_config 包；可通过 *_config_pkg 参数替换参数包。data_path 默认 $(env HOME)/autoware_data/ml_models，供感知、红绿灯与规划读取模型。'
    ],
    links: [
      { label: '架构 2.0：生成器—选择器', to: '/architecture/architecture-v2' },
      { label: '组件栈（下）：规划、控制、车辆接口', to: '/architecture/components-planning' }
    ]
  }
]

const props = withDefaults(
  defineProps<{
    initialMode?: LaunchMode
    initialBranch?: BranchId
  }>(),
  {
    initialMode: 'planning_simulator',
    initialBranch: 'components'
  }
)

const configIds = configs.map((item) => item.id)
const branchIds = branches.map((item) => item.id)
const isMode = (value: string): value is LaunchMode => configIds.includes(value as LaunchMode)
const isBranch = (value: string): value is BranchId => branchIds.includes(value as BranchId)

const mode = ref<LaunchMode>(isMode(props.initialMode) ? props.initialMode : 'planning_simulator')
const branch = ref<BranchId>(isBranch(props.initialBranch) ? props.initialBranch : 'components')
const modeRef = ref<HTMLElement | null>(null)
const branchRef = ref<HTMLElement | null>(null)

watch(
  () => props.initialMode,
  (value) => {
    if (isMode(value)) mode.value = value
  }
)

watch(
  () => props.initialBranch,
  (value) => {
    if (isBranch(value)) branch.value = value
  }
)

const activeConfig = computed(
  () => configs.find((item) => item.id === mode.value) ?? configs[0]
)
const activeBranch = computed(
  () => branches.find((item) => item.id === branch.value) ?? branches[0]
)

const nextIndex = (event: KeyboardEvent, index: number, length: number): number | null => {
  const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']
  if (!keys.includes(event.key)) return null
  event.preventDefault()
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') return (index + 1) % length
  if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') return (index - 1 + length) % length
  if (event.key === 'Home') return 0
  return length - 1
}

const onModeKeydown = (event: KeyboardEvent, index: number) => {
  const next = nextIndex(event, index, configs.length)
  if (next === null) return
  mode.value = configs[next].id
  nextTick(() => {
    const buttons = modeRef.value?.querySelectorAll<HTMLButtonElement>('button')
    buttons?.[next]?.focus()
  })
}

const onBranchKeydown = (event: KeyboardEvent, index: number) => {
  const next = nextIndex(event, index, branches.length)
  if (next === null) return
  branch.value = branches[next].id
  nextTick(() => {
    const buttons = branchRef.value?.querySelectorAll<HTMLButtonElement>('button')
    buttons?.[next]?.focus()
  })
}
</script>

<template>
  <div class="la-wrap">
    <div class="la-config">
      <div class="la-section-label">autoware_launch · 三种启动配置</div>
      <div
        ref="modeRef"
        class="la-mode-switch"
        role="group"
        aria-label="选择 Autoware 启动配置"
      >
        <button
          v-for="(item, index) in configs"
          :key="item.id"
          type="button"
          class="la-mode-btn"
          :class="{ 'is-active': mode === item.id }"
          :aria-pressed="mode === item.id"
          @click="mode = item.id"
          @keydown="onModeKeydown($event, index)"
        >
          <span class="la-mode-badge">{{ item.badge }}</span>
          <strong>{{ item.name }}</strong>
          <code>{{ item.file }}</code>
        </button>
      </div>

      <div class="la-config-info" aria-live="polite">
        <p>{{ activeConfig.summary }}</p>
        <pre class="la-command"><code>{{ activeConfig.command }}</code></pre>
      </div>
    </div>

    <div class="la-tree">
      <div class="la-entry">
        <span class="la-node-tag">启动配置</span>
        <strong>{{ activeConfig.file }}</strong>
        <small>{{ activeConfig.name }}</small>
      </div>
      <div class="la-arrow" aria-hidden="true">↓</div>
      <div class="la-top">
        <div class="la-top-head">
          <span class="la-node-tag">顶层 launch</span>
          <strong>autoware.launch.xml</strong>
        </div>
        <small>开关组件 · 分发参数 · 只直接启动 RViz 与共享点云容器</small>
        <div class="la-param-chips">
          <code>vehicle_model</code>
          <code>sensor_model</code>
          <code>map_path</code>
          <code>data_path</code>
          <code>planning_setting</code>
        </div>
      </div>
      <div class="la-arrow" aria-hidden="true">↓</div>
      <div class="la-branch-label">装配分支 · 点击切换</div>
      <div
        ref="branchRef"
        class="la-branches"
        role="group"
        aria-label="选择 Autoware 启动装配分支"
      >
        <button
          v-for="(item, index) in branches"
          :key="item.id"
          type="button"
          class="la-branch-btn"
          :class="{ 'is-active': branch === item.id }"
          :style="{ '--la-color': item.color }"
          :aria-pressed="branch === item.id"
          @click="branch = item.id"
          @keydown="onBranchKeydown($event, index)"
        >
          <span class="la-branch-name">{{ item.name }}</span>
          <span class="la-branch-en">{{ item.en }}</span>
          <code>{{ item.arg }}</code>
        </button>
      </div>
    </div>

    <div
      class="la-detail"
      :style="{ '--la-color': activeBranch.color }"
      aria-live="polite"
    >
      <div class="la-detail-head">
        <div>
          <span class="la-detail-badge">{{ activeBranch.badge }}</span>
          <h3>{{ activeBranch.name }} · {{ activeBranch.en }}</h3>
        </div>
        <code>{{ activeBranch.arg }}</code>
      </div>
      <p class="la-summary">{{ activeBranch.summary }}</p>
      <ul class="la-points">
        <li v-for="point in activeBranch.points" :key="point">{{ point }}</li>
      </ul>
      <div class="la-actions">
        <a
          v-for="link in activeBranch.links"
          :key="link.to"
          :href="withBase(link.to)"
        >
          {{ link.label }} →
        </a>
      </div>
    </div>

    <p class="la-hint">
      装配关系速记：启动配置 → autoware.launch.xml → 按 vehicle_model / sensor_model / map_path 与各组件开关装配；
      完整节点图可在运行时用 rqt_graph 查看，或用 Autoware System Designer 生成。
    </p>
  </div>
</template>

<style scoped>
.la-wrap {
  margin: 18px 0 16px;
}

.la-config {
  padding: 14px 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 15px;
  background: var(--vp-c-bg-soft);
}

.la-section-label {
  color: var(--vp-c-text-3);
  font-family: var(--vp-font-family-mono);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.la-mode-switch {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-top: 9px;
}

.la-mode-btn {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: 9px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 11px;
  background: var(--vp-c-bg);
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.2s,
    background 0.2s,
    box-shadow 0.2s;
}

.la-mode-btn:hover {
  border-color: var(--vp-c-brand-1);
}

.la-mode-btn:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.la-mode-btn.is-active {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  box-shadow: 0 10px 22px -20px var(--vp-c-brand-1);
}

.la-mode-badge {
  color: var(--vp-c-text-3);
  font-size: 9.5px;
  line-height: 1.4;
}

.la-mode-btn.is-active .la-mode-badge {
  color: var(--vp-c-brand-1);
  font-weight: 650;
}

.la-mode-btn strong {
  color: var(--vp-c-text-1);
  font-size: 12px;
  font-weight: 750;
  line-height: 1.4;
}

.la-mode-btn code {
  padding: 0;
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 9.5px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.la-config-info {
  margin-top: 11px;
}

.la-config-info p {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 12px;
  line-height: 1.65;
}

.la-command {
  margin: 9px 0 0;
  padding: 10px 12px;
  overflow-x: auto;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  line-height: 1.55;
  white-space: pre-wrap;
  word-break: break-word;
}

.la-tree {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 6px;
  margin-top: 11px;
  padding: 14px 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 15px;
  background:
    linear-gradient(180deg, rgba(8, 145, 178, 0.05), transparent 60%),
    var(--vp-c-bg);
}

.la-entry,
.la-top {
  min-width: 0;
  padding: 10px 12px;
  border: 1px solid var(--vp-c-divider);
  border-left: 4px solid var(--vp-c-brand-1);
  border-radius: 11px;
  background: var(--vp-c-bg-soft);
}

.la-entry {
  display: flex;
  flex-direction: column;
  gap: 2px;
  align-self: center;
  width: min(100%, 420px);
  border-left-color: #0d9488;
  text-align: center;
}

.la-node-tag {
  color: var(--vp-c-text-3);
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.la-entry strong,
.la-top strong {
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  font-weight: 700;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.la-entry small,
.la-top small {
  color: var(--vp-c-text-3);
  font-size: 10.5px;
  line-height: 1.5;
}

.la-arrow {
  color: var(--vp-c-text-3);
  font-size: 17px;
  font-weight: 700;
  line-height: 1.2;
  text-align: center;
}

.la-top {
  border-left-color: #3f2ee3;
}

.la-top-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 3px 8px;
}

.la-param-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 8px;
}

.la-param-chips code {
  padding: 2px 6px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 9.5px;
  line-height: 1.4;
}

.la-branch-label {
  color: var(--vp-c-text-3);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-align: center;
}

.la-branches {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 7px;
}

.la-branch-btn {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: 9px 10px;
  border: 1px solid var(--vp-c-divider);
  border-top: 3px solid var(--la-color);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.2s,
    background 0.2s,
    box-shadow 0.2s;
}

.la-branch-btn:hover {
  border-color: var(--la-color);
}

.la-branch-btn:focus-visible {
  outline: 2px solid var(--la-color);
  outline-offset: 2px;
}

.la-branch-btn.is-active {
  border-color: var(--la-color);
  background: color-mix(in srgb, var(--la-color) 10%, var(--vp-c-bg));
  box-shadow: 0 10px 22px -20px var(--la-color);
}

.la-branch-name {
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  font-weight: 750;
  line-height: 1.4;
}

.la-branch-en {
  color: var(--vp-c-text-2);
  font-size: 10px;
  line-height: 1.45;
}

.la-branch-btn code {
  margin-top: 3px;
  padding: 0;
  background: transparent;
  color: var(--vp-c-text-3);
  font-size: 9px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.la-detail {
  margin-top: 11px;
  padding: 15px 16px;
  border: 1px solid var(--vp-c-divider);
  border-top: 3px solid var(--la-color);
  border-radius: 14px;
  background: var(--vp-c-bg-soft);
}

.la-detail-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 5px 12px;
}

.la-detail-badge {
  display: inline-flex;
  align-items: center;
  height: 21px;
  padding: 0 8px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--la-color) 14%, transparent);
  color: var(--la-color);
  font-family: var(--vp-font-family-mono);
  font-size: 10px;
  font-weight: 700;
}

.la-detail h3 {
  margin: 4px 0 0;
  padding: 0;
  border: 0;
  color: var(--vp-c-text-1);
  font-size: 17px;
  font-weight: 750;
  line-height: 1.35;
}

.la-detail-head > code {
  padding: 0;
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 10.5px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.la-summary {
  margin: 10px 0 0;
  color: var(--vp-c-text-2);
  font-size: 12.5px;
  line-height: 1.7;
}

.la-points {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 10px 0 0;
  padding: 0;
  list-style: none;
}

.la-points li {
  position: relative;
  padding-left: 15px;
  color: var(--vp-c-text-2);
  font-size: 12px;
  line-height: 1.65;
}

.la-points li::before {
  position: absolute;
  top: 0.64em;
  left: 2px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--la-color);
  content: '';
}

.la-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
  margin-top: 11px;
}

.la-actions a {
  color: var(--vp-c-brand-1);
  font-size: 12px;
  font-weight: 650;
  text-decoration: none;
}

.la-actions a:hover {
  text-decoration: underline;
}

.la-hint {
  margin: 9px 0 0;
  color: var(--vp-c-text-3);
  font-size: 11px;
  line-height: 1.6;
}

@media (max-width: 760px) {
  .la-mode-switch {
    grid-template-columns: 1fr;
  }

  .la-branches {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .la-config,
  .la-tree,
  .la-detail {
    padding: 12px;
  }
}

@media (max-width: 420px) {
  .la-branches {
    grid-template-columns: 1fr;
  }

  .la-detail h3 {
    font-size: 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .la-mode-btn,
  .la-branch-btn {
    transition: none;
  }
}
</style>
