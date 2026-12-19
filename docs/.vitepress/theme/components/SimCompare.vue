<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'

type SimId = 'digital-twin' | 'planning' | 'rosbag' | 'scenario'
type ComponentId = 'sensing' | 'perception' | 'localization' | 'planning' | 'control'

interface SimInfo {
  id: SimId
  name: string
  en: string
  kicker: string
  badge: string
  color: string
  summary: string
  tests: ComponentId[]
  testNote: string
  simulates: string[]
  prerequisites: string[]
  entry: string
  command?: string
  priority: string
  pages: { label: string; to: string }[]
}

const components: { id: ComponentId; name: string; zh: string }[] = [
  { id: 'sensing', name: 'Sensing', zh: '传感' },
  { id: 'perception', name: 'Perception', zh: '感知' },
  { id: 'localization', name: 'Localization', zh: '定位' },
  { id: 'planning', name: 'Planning', zh: '规划' },
  { id: 'control', name: 'Control', zh: '控制' }
]

const sims: SimInfo[] = [
  {
    id: 'planning',
    name: '规划仿真',
    en: 'Planning simulation',
    kicker: 'Planning & Control',
    badge: '推荐第一站',
    color: '#3f2ee3',
    summary:
      '不用真实传感器或车辆，在 RViz 中直接摆车、设目标、放障碍与红绿灯，验证规划器与控制器行为。',
    tests: ['planning', 'control'],
    testNote: '官方矩阵：只勾选 Planning 与 Control；规划仿真模拟感知/定位/地图的“输出”，不测真实传感器。',
    simulates: [
      '感知输出：假车/假人/公交车（可设简单运动）与红绿灯信号',
      '定位输出：可在地图任意位置设置自车初始位姿',
      '地图输出：验证 Lanelet2 矢量地图的有效性'
    ],
    prerequisites: [
      '样例地图 sample-map-planning（变道/人行横道另需 Nishishinjuku 地图）',
      '~/autoware_data/ml_models 模型与 DDS 网络配置',
      '无需安装 AWSIM/CARLA，也不强制 GPU'
    ],
    entry: 'planning_simulator.launch.xml（RViz 交互）',
    command: `ros2 launch autoware_launch planning_simulator.launch.xml \\
  map_path:=$HOME/autoware_data/maps/sample-map-planning \\
  vehicle_model:=sample_vehicle sensor_model:=sample_sensor_kit`,
    priority: '第一次仿真从这里开始',
    pages: [
      { label: '车道行驶主流程', to: '/simulation/planning/lane-driving' },
      { label: '基础场景', to: '/simulation/planning/basic-scenarios' },
      { label: '进阶场景', to: '/simulation/planning/advanced-scenarios' }
    ]
  },
  {
    id: 'rosbag',
    name: 'Rosbag 回放仿真',
    en: 'Rosbag replay simulation',
    kicker: 'Recorded data',
    badge: '真实日志',
    color: '#0891b2',
    summary:
      '把真实采集的 rosbag 回放给 Autoware，在真实 LiDAR、GNSS/INS 与车辆状态数据上验证定位与感知链路。',
    tests: ['sensing', 'perception', 'localization'],
    testNote: '官方矩阵：样例回放覆盖 Sensing / Perception / Localization；使用自己的完整录制数据可测更多组件。',
    simulates: [
      '回放样例 rosbag 中的左/右/顶 LiDAR 点云、GNSS/INS 与车辆状态',
      '按录制内容回放其他话题（取决于你的 bag）',
      '不是实时交互世界：不能像规划仿真那样临时摆车/加假人'
    ],
    prerequisites: [
      '样例地图 sample-map-rosbag 与 sample-rosbag（demo_artifacts）',
      '~/autoware_data/ml_models 模型（artifacts）',
      '样例 bag 不含图像数据：不能测红绿灯识别，检测精度会下降'
    ],
    entry: 'logging_simulator.launch.xml + ros2 bag play',
    command: `# 终端 A
ros2 launch autoware_launch logging_simulator.launch.xml \\
  map_path:=$HOME/autoware_data/maps/sample-map-rosbag \\
  vehicle_model:=sample_vehicle sensor_model:=sample_sensor_kit

# 终端 B
ros2 bag play ~/autoware_data/recordings/bags/sample-rosbag/ -r 0.2`,
    priority: '有真实录制数据时使用',
    pages: [{ label: 'Rosbag 回放仿真', to: '/simulation/rosbag-replay' }]
  },
  {
    id: 'digital-twin',
    name: '数字孪生仿真',
    en: 'Digital twin simulation',
    kicker: 'End-to-end',
    badge: '全栈闭环',
    color: '#0d9488',
    summary:
      '用 AWSIM、CARLA 等仿真器模拟传感器、车辆动力学与 NPC，让完整 Autoware 栈与虚拟世界闭环运行。',
    tests: ['sensing', 'perception', 'localization', 'planning', 'control'],
    testNote: '官方矩阵：全栈五类组件全部勾选；通过另一种配置也可以只测试特定组件。',
    simulates: [
      '传感器：LiDAR、相机、GNSS/INS 等',
      '车辆动力学与执行响应',
      'NPC（非玩家角色）与其他道路使用者、障碍物'
    ],
    prerequisites: [
      'AWSIM Quick Start Demo 与 Shinjuku 地图（或 CARLA 等其他仿真器）',
      '推荐 NVIDIA GPU；AWSIM 推荐 URP 轻量版',
      '先启动 AWSIM，再启动 Autoware；使用 awsim_sensor_kit'
    ],
    entry: 'e2e_simulator.launch.xml（连接 AWSIM/CARLA 等）',
    command: `# 先启动 AWSIM，再运行：
ros2 launch autoware_launch e2e_simulator.launch.xml \\
  vehicle_model:=sample_vehicle \\
  sensor_model:=awsim_sensor_kit \\
  map_path:=<path-to-Shinjuku-Map>/map`,
    priority: '需要验证传感器+车辆+NPC 全链路时使用',
    pages: [{ label: '数字孪生仿真：AWSIM', to: '/simulation/awsim' }]
  },
  {
    id: 'scenario',
    name: '场景仿真',
    en: 'Scenario simulation',
    kicker: 'Scenarios & evaluation',
    badge: '可重复评测',
    color: '#d97706',
    summary:
      '用 OpenSCENARIO 描述其他道路参与者、红绿灯与成功/失败条件，对 Planning / Control 做标准化、可重复的场景测试与评测。',
    tests: ['planning', 'control'],
    testNote: '官方矩阵：Planning 与 Control；场景仿真把测试条件标准化，并加入场景成功/失败判定。',
    simulates: [
      '按 OpenSCENARIO 模拟其他道路使用者与红绿灯',
      '模拟感知输出（检测框）与定位输出',
      '判定场景成功与失败条件；延伸可用 Driving Log Replayer / evaluator 计算指标'
    ],
    prerequisites: [
      '先跑通规划仿真与 Rosbag 回放',
      'scenario_simulator_v2（2.0.0 固定 22.0.0）需要额外导入与构建',
      'Driving Log Replayer v2 需要源码工作空间；评测感知需 NVIDIA GPU'
    ],
    entry: 'scenario_test_runner / random_test_runner；延伸 driving_log_replayer_v2',
    command: `ros2 launch scenario_test_runner scenario_test_runner.launch.py \\
  architecture_type:=awf/universe/20250130 record:=false \\
  scenario:='$(find-pkg-share scenario_test_runner)/scenario/sample.yaml' \\
  sensor_model:=sample_sensor_kit vehicle_model:=sample_vehicle`,
    priority: '固化为回归测试或指标评测时使用',
    pages: [
      { label: '场景仿真与评测（延伸）', to: '/simulation/scenario-eval' },
      { label: '仿真总览与选型', to: '/simulation/' }
    ]
  }
]

const props = withDefaults(
  defineProps<{
    initialType?: SimId
  }>(),
  {
    initialType: 'planning'
  }
)

const simIds = sims.map((sim) => sim.id)
const isSimId = (value: string): value is SimId => simIds.includes(value as SimId)

const selectedId = ref<SimId>(isSimId(props.initialType) ? props.initialType : 'planning')
const active = computed(() => sims.find((sim) => sim.id === selectedId.value) ?? sims[0])
const activeTags = (sim: SimInfo) => sim.tests.length

const selectSim = (id: SimId) => {
  selectedId.value = id
}

const stepSim = (offset: number) => {
  const index = simIds.indexOf(selectedId.value)
  selectedId.value = simIds[(index + offset + simIds.length) % simIds.length]
}
</script>

<template>
  <div class="simp-wrap" :style="{ '--simp-color': active.color }">
    <div class="simp-head">
      <div>
        <span class="simp-kicker">仿真类型对比</span>
        <strong>{{ active.name }} · {{ active.en }}</strong>
      </div>
      <span class="simp-badge">{{ active.kicker }} · {{ active.badge }}</span>
    </div>

    <div class="simp-tabs" role="group" aria-label="四类仿真选择">
      <button
        v-for="sim in sims"
        :key="sim.id"
        type="button"
        class="simp-tab"
        :class="{ 'is-active': selectedId === sim.id }"
        :aria-pressed="selectedId === sim.id"
        :style="{ '--tab-color': sim.color }"
        @click="selectSim(sim.id)"
      >
        <strong>{{ sim.name }}</strong>
        <span>{{ sim.badge }}</span>
      </button>
    </div>

    <div class="simp-detail" aria-live="polite">
      <p class="simp-summary">{{ active.summary }}</p>

      <div class="simp-matrix">
        <div class="simp-matrix-head">
          <span>官方测试组件矩阵</span>
          <small>✓ 测什么 · — 不在官方矩阵内</small>
        </div>
        <div class="simp-components">
          <div
            v-for="component in components"
            :key="component.id"
            class="simp-component"
            :class="{ 'is-on': active.tests.includes(component.id) }"
          >
            <span class="simp-check" aria-hidden="true">
              {{ active.tests.includes(component.id) ? '✓' : '—' }}
            </span>
            <strong>{{ component.name }}</strong>
            <small>{{ component.zh }}</small>
          </div>
        </div>
        <p class="simp-test-note">{{ active.testNote }}</p>
        <div class="simp-priority">
          <span>{{ activeTags(active) }} / 5 类组件</span>
          <strong>{{ active.priority }}</strong>
        </div>
      </div>

      <div class="simp-grid">
        <div class="simp-panel">
          <span class="simp-label">模拟 / 回放什么</span>
          <ul>
            <li v-for="(item, index) in active.simulates" :key="index">{{ item }}</li>
          </ul>
        </div>
        <div class="simp-panel">
          <span class="simp-label">前置与注意</span>
          <ul>
            <li v-for="(item, index) in active.prerequisites" :key="index">{{ item }}</li>
          </ul>
        </div>
      </div>

      <div class="simp-entry">
        <span class="simp-label">入口</span>
        <strong>{{ active.entry }}</strong>
        <pre v-if="active.command" class="simp-command"><code>{{ active.command }}</code></pre>
      </div>

      <div class="simp-links">
        <span>查看详细步骤</span>
        <a v-for="page in active.pages" :key="page.to" :href="withBase(page.to)">
          {{ page.label }} →
        </a>
      </div>
    </div>

    <div class="simp-foot">
      <button type="button" class="simp-arrow" @click="stepSim(-1)">← 上一个</button>
      <span>矩阵依据官方 Simulation 总览；按你要验证的组件选仿真。</span>
      <button type="button" class="simp-arrow" @click="stepSim(1)">下一个 →</button>
    </div>
  </div>
</template>

<style scoped>
.simp-wrap {
  margin: 18px 0 26px;
  padding: 18px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background:
    linear-gradient(135deg, color-mix(in srgb, var(--simp-color) 9%, transparent), transparent 55%),
    var(--vp-c-bg-soft);
}

.simp-head,
.simp-foot,
.simp-matrix-head,
.simp-priority,
.simp-links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

.simp-head {
  justify-content: space-between;
  gap: 8px;
}

.simp-head > div {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px;
}

.simp-kicker {
  color: var(--vp-c-text-3);
  font-size: 10.5px;
  font-weight: 750;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.simp-head strong {
  color: var(--vp-c-text-1);
  font-size: 13.5px;
  font-weight: 750;
}

.simp-badge {
  color: var(--simp-color);
  font-size: 10.5px;
  font-weight: 700;
}

.simp-tabs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  margin-top: 12px;
}

.simp-tab {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 11px;
  background: var(--vp-c-bg);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.18s ease, background 0.18s ease, transform 0.18s ease;
}

.simp-tab strong {
  color: var(--vp-c-text-1);
  font-size: 12px;
  font-weight: 700;
  line-height: 1.4;
}

.simp-tab span {
  color: var(--vp-c-text-3);
  font-size: 10px;
}

.simp-tab:hover {
  border-color: color-mix(in srgb, var(--tab-color) 50%, var(--vp-c-divider));
  transform: translateY(-1px);
}

.simp-tab.is-active {
  border-color: var(--tab-color);
  background: color-mix(in srgb, var(--tab-color) 11%, var(--vp-c-bg));
}

.simp-tab.is-active span {
  color: var(--tab-color);
  font-weight: 650;
}

.simp-detail {
  margin-top: 12px;
  padding: 15px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 13px;
  background: var(--vp-c-bg);
}

.simp-summary {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 12.5px;
  line-height: 1.7;
}

.simp-matrix {
  margin-top: 12px;
  padding: 11px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 11px;
  background: var(--vp-c-bg-soft);
}

.simp-matrix-head {
  justify-content: space-between;
  gap: 4px 10px;
}

.simp-matrix-head span {
  color: var(--vp-c-text-1);
  font-size: 11px;
  font-weight: 750;
}

.simp-matrix-head small {
  color: var(--vp-c-text-3);
  font-size: 9.5px;
}

.simp-components {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 6px;
  margin-top: 9px;
}

.simp-component {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1px;
  min-width: 0;
  padding: 7px 4px;
  border: 1px dashed var(--vp-c-divider);
  border-radius: 9px;
  background: var(--vp-c-bg);
  text-align: center;
  opacity: 0.52;
}

.simp-component.is-on {
  border-style: solid;
  border-color: color-mix(in srgb, var(--simp-color) 52%, var(--vp-c-divider));
  background: color-mix(in srgb, var(--simp-color) 10%, var(--vp-c-bg));
  opacity: 1;
}

.simp-check {
  color: var(--vp-c-text-3);
  font-size: 11px;
  font-weight: 800;
  line-height: 1.2;
}

.simp-component.is-on .simp-check {
  color: var(--simp-color);
}

.simp-component strong {
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 10px;
  font-weight: 700;
}

.simp-component small {
  color: var(--vp-c-text-3);
  font-size: 9px;
}

.simp-test-note {
  margin: 8px 0 0;
  color: var(--vp-c-text-2);
  font-size: 10.5px;
  line-height: 1.6;
}

.simp-priority {
  justify-content: space-between;
  gap: 4px 10px;
  margin-top: 7px;
  padding-top: 7px;
  border-top: 1px dashed var(--vp-c-divider);
  font-size: 10.5px;
}

.simp-priority span {
  color: var(--vp-c-text-3);
  font-family: var(--vp-font-family-mono);
}

.simp-priority strong {
  color: var(--simp-color);
  font-weight: 700;
}

.simp-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 11px;
}

.simp-panel {
  min-width: 0;
  padding: 11px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.simp-label {
  display: block;
  color: var(--vp-c-text-3);
  font-size: 9.5px;
  font-weight: 750;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.simp-panel ul {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin: 7px 0 0;
  padding: 0;
  list-style: none;
}

.simp-panel li {
  position: relative;
  padding-left: 13px;
  color: var(--vp-c-text-2);
  font-size: 11px;
  line-height: 1.6;
}

.simp-panel li::before {
  position: absolute;
  top: 0.65em;
  left: 1px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--simp-color);
  content: '';
}

.simp-entry {
  margin-top: 11px;
  padding: 11px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.simp-entry > strong {
  display: block;
  margin-top: 3px;
  color: var(--vp-c-text-1);
  font-size: 11.5px;
  font-weight: 700;
}

.simp-command {
  max-width: 100%;
  margin: 8px 0 0;
  padding: 9px;
  overflow-x: auto;
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 10px;
  line-height: 1.65;
  -webkit-overflow-scrolling: touch;
}

.simp-command code {
  padding: 0;
  background: transparent;
  font-size: inherit;
  white-space: pre;
}

.simp-links {
  gap: 6px 14px;
  margin-top: 10px;
  font-size: 11.5px;
}

.simp-links span {
  color: var(--vp-c-text-3);
  font-weight: 650;
}

.simp-links a {
  color: var(--vp-c-brand-1);
  font-weight: 650;
  text-decoration: none;
}

.simp-links a:hover {
  text-decoration: underline;
}

.simp-foot {
  justify-content: space-between;
  gap: 8px;
  margin-top: 11px;
  color: var(--vp-c-text-3);
  font-size: 10.5px;
  line-height: 1.55;
}

.simp-foot > span {
  flex: 1 1 240px;
  text-align: center;
}

.simp-arrow {
  padding: 5px 9px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 10.5px;
  font-weight: 650;
  cursor: pointer;
}

.simp-arrow:hover {
  border-color: var(--simp-color);
  color: var(--simp-color);
}

@media (max-width: 860px) {
  .simp-tabs {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .simp-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .simp-wrap {
    padding: 12px;
    border-radius: 13px;
  }

  .simp-detail {
    padding: 12px;
  }

  .simp-components {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .simp-component {
    flex-direction: row;
    justify-content: center;
    gap: 5px;
    padding: 6px 4px;
  }

  .simp-component small {
    display: none;
  }

  .simp-foot > span {
    order: 3;
    flex-basis: 100%;
    text-align: left;
  }
}

@media (prefers-reduced-motion: reduce) {
  .simp-tab {
    transition: none;
  }
}
</style>
