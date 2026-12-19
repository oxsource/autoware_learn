<script setup lang="ts">
import { computed, ref, watch } from 'vue'

type GroupId = 'basic' | 'advanced'
type ScenarioId =
  | 'parking'
  | 'pull-out'
  | 'pull-over'
  | 'lane-change'
  | 'placing-objects'
  | 'avoidance'
  | 'traffic-light'
  | 'crosswalk'

interface Scenario {
  id: ScenarioId
  group: GroupId
  name: string
  en: string
  badge: string
  color: string
  map: string
  module: string
  summary: string
  steps: string[]
  tips: string[]
  command?: string
}

const groups: { id: GroupId; label: string; hint: string }[] = [
  { id: 'basic', label: '基础场景', hint: '泊车 · 靠边 · 变道' },
  { id: 'advanced', label: '进阶场景', hint: '假对象 · 避障 · 红绿灯 · 人行横道' }
]

const scenarios: Scenario[] = [
  {
    id: 'parking',
    group: 'basic',
    name: '泊车',
    en: 'Parking',
    badge: '基础',
    color: '#3f2ee3',
    map: 'sample-map-planning',
    module: 'scenario_selector + freespace_planner（hybrid A*）',
    summary:
      '车辆先沿车道驶入停车场并停下，场景从 LaneDriving 切换到 Parking，再由自由空间规划倒车/前进泊入车位。',
    steps: [
      '用 sample-map-planning 启动 planning simulator',
      '在停车场旁的车道上用 P 设置初始位姿',
      '用 G 在某个停车位内设置目标，并用箭头指定泊入朝向',
      '点击 Auto：车辆沿车道进停车场 → 停下 → 切 Parking → 自由空间泊入',
      '到达后 AutowareStatePanel 的 Routing 变为 Arrived'
    ],
    tips: [
      '样例地图有 1 个停车场、5 个停车位',
      '切换条件：自车在停车场内、目标不在车道上、自动驾驶模式下已停止',
      '路径含倒车段时车辆会停车换挡再倒车',
      'launch_parking_module 在 default_preset 中控制开关（默认启用）'
    ]
  },
  {
    id: 'pull-out',
    group: 'basic',
    name: '靠边驶出',
    en: 'Pull out',
    badge: '基础',
    color: '#0891b2',
    map: 'sample-map-planning',
    module: 'start planner（behavior path planner）',
    summary:
      '自车从路肩起步并汇入车道：起点必须在路肩上并朝车道方向，start planner 才会规划驶出路径。',
    steps: [
      '用 sample-map-planning 启动 planning simulator',
      '按 P 把初始位姿放在路肩上，朝向指向车道方向',
      '按 G 在前方车道上设置目标位姿',
      '点击 Auto：start planner 规划路肩→车道路径并驶向目标'
    ],
    tips: [
      'start planner 只在自车停在路边/路肩时运行',
      '初始位姿放在车道中央不会触发 start planner',
      '样例地图包含 1 条路肩车道'
    ]
  },
  {
    id: 'pull-over',
    group: 'basic',
    name: '靠边停车',
    en: 'Pull over',
    badge: '基础',
    color: '#0d9488',
    map: 'sample-map-planning',
    module: 'goal planner（behavior path planner）',
    summary:
      '自车从车道驶向路肩目标并停下；用 R 键设置可移动粗目标可让车辆自动靠边，用 G 设在车道上则停在车道内。',
    steps: [
      '按 P 把初始位姿放在路肩前的车道上',
      '按 G 把目标设在路肩上（或按 R 设置可移动粗目标）',
      '点击 Auto：接近目标时 goal planner 规划车道→路肩路径并停下'
    ],
    tips: [
      '用 R（2D Rough Goal Pose）可让 Autoware 移动目标，goal planner 更易靠边',
      '用普通 G 把目标设在车道上，车辆会停在车道上的目标点',
      '目标设在路肩时，自车驶到路肩目标处停下'
    ]
  },
  {
    id: 'lane-change',
    group: 'basic',
    name: '变道',
    en: 'Lane change',
    badge: '基础',
    color: '#d97706',
    map: 'nishishinjuku_autoware_map',
    module: '行为路径规划器（沿规划路径执行）',
    summary:
      '使用 Nishishinjuku 地图，在相邻车道分别设置初始位姿与目标位姿，让规划器生成并执行变道路径。',
    steps: [
      '下载并解压 Nishishinjuku 地图到 ~/autoware_data/maps/nishishinjuku_autoware_map',
      '用 Nishishinjuku 地图启动 planning simulator',
      '按 P 在一条车道上设置初始位姿',
      '按 G 在相邻车道上设置目标位姿',
      '点击 Auto，车辆沿规划路径完成变道'
    ],
    tips: [
      '变道使用 Nishishinjuku 地图，不是 sample-map-planning',
      'map_path 必须写 $HOME/autoware_data/maps/nishishinjuku_autoware_map',
      '人行横道场景也使用同一张 Nishishinjuku 地图'
    ],
    command: `mkdir -p ~/autoware_data/maps
wget -P ~/autoware_data/maps/ 'https://github.com/autowarefoundation/AWSIM/releases/download/v1.1.0/nishishinjuku_autoware_map.zip'
unzip -d ~/autoware_data/maps ~/autoware_data/maps/nishishinjuku_autoware_map.zip

source ~/autoware/install/setup.bash
ros2 launch autoware_launch planning_simulator.launch.xml \\
  map_path:=$HOME/autoware_data/maps/nishishinjuku_autoware_map \\
  vehicle_model:=sample_vehicle sensor_model:=sample_sensor_kit`
  },
  {
    id: 'placing-objects',
    group: 'advanced',
    name: '放置假车 / 假人',
    en: 'Placing dummy objects',
    badge: '进阶',
    color: '#7c3aed',
    map: '任意规划仿真地图',
    module: 'RViz Dummy 工具 + Tool Properties',
    summary:
      '在 RViz 中放置假车、假人、公交车并设置速度；开启 Interactive 后可用快捷键添加、删除和拖拽移动对象。',
    steps: [
      '点击工具栏 2D Dummy Car / 2D Dummy Pedestrian（避障还用 2D Dummy Bus）',
      '在地图上点击拖拽设置对象位姿',
      '在 Tool Properties -> 2D Dummy ... 面板设置 velocity',
      '需要交互操作：在 Tool Properties 勾选 Interactive，再点一次该工具',
      '用 Shift+右键添加、Alt+右键删除、按住右键拖拽移动；Delete All Objects 后点空白处清空'
    ],
    tips: [
      '修改 velocity 只影响之后新放置的对象，已有对象速度不变',
      'Interactive 默认关闭，必须先在对应工具中勾选并重新选中工具',
      'Delete All Objects 点击后还要在三维视图空白处点击一次完成',
      '2D Dummy Car 默认速度是 3 m/s；2D Dummy Bus 默认速度为 0'
    ]
  },
  {
    id: 'avoidance',
    group: 'advanced',
    name: '避障',
    en: 'Avoidance',
    badge: '进阶',
    color: '#db2777',
    map: 'sample-map-planning',
    module: 'static obstacle avoidance 模块',
    summary:
      '在车道边放置静止公交车，自车向旁侧偏移绕过障碍后再回到车道中心；只有被判定为静止的障碍才会被自动避让。',
    steps: [
      '用样例地图启动 planning simulator，并在同一车道设置 P/G',
      '点击 2D Dummy Bus，在自车与目标之间、靠近车道边缘处点击拖拽放置',
      '公交车方向与车道一致；保持速度为 0',
      '规划器生成绕行路径；点击 Auto，自车绕过公交车'
    ],
    tips: [
      '公交车要放车道边缘，不要放车道中央或路口',
      '若用 2D Dummy Car，先把默认速度 3 m/s 改为 0',
      '障碍在车道中央会被判为模糊目标，车辆停在后方等待操作者确认',
      '模块只避让静止物体，不避让移动车辆'
    ]
  },
  {
    id: 'traffic-light',
    group: 'advanced',
    name: '红绿灯识别仿真',
    en: 'Traffic light recognition',
    badge: '进阶',
    color: '#d97706',
    map: 'sample-map-planning / nishishinjuku_autoware_map',
    module: 'dummy traffic light publisher + TrafficLightPublishPanel',
    summary:
      '规划仿真不运行真实红绿灯识别，默认把所有灯当绿灯；通过 RViz 面板手动 SET/PUBLISH 信号灯状态来测试规划响应。',
    steps: [
      'Displays > Map > Lanelet2VectorMap > Namespaces 勾选 traffic_light_id，点击 Map 两次重载',
      'Panels -> Add new panel -> tier4_traffic_light_rviz_plugin/TrafficLightPublishPanel',
      '在面板设置 ID 与颜色，点击 SET，再点击 PUBLISH',
      '更新颜色：选新颜色再 SET；移除：点击 RESET',
      '其他模式：dummy_traffic_light_mode = empty（默认）/ standalone / fixed'
    ],
    tips: [
      '默认 empty 模式发布空信号列表，因此所有红绿灯按绿灯处理',
      'standalone 让所有红绿灯循环绿黄红；fixed 用 fixed_color（默认红）固定颜色',
      'dummy publisher 与面板都以 10 Hz 发布到同一 traffic_signals 话题，规划器只取最后一条，可能互相覆盖',
      'dummy publisher 转发 /simulator/input/traffic_signals，但面板不发布到该话题'
    ]
  },
  {
    id: 'crosswalk',
    group: 'advanced',
    name: '人行横道',
    en: 'Crosswalk',
    badge: '进阶',
    color: '#0d9488',
    map: 'nishishinjuku_autoware_map',
    module: 'behavior velocity crosswalk 模块 + 信号灯',
    summary:
      '验证车辆在人行横道有行人或红灯时减速、停车、等待后恢复通行的逻辑；同时评估行人与关联信号灯。',
    steps: [
      '用 Nishishinjuku 地图启动 planning simulator，设置穿过人行横道的 P/G',
      '放置交互式假行人到人行横道区域（不必在路径正中央）',
      '非信号化：按 Auto 后减速停车，等待数秒后继续通过',
      '信号化：绿灯+行人同非信号化；红灯无行人因 traffic_light 停；转绿后正常通过'
    ],
    tips: [
      '推荐交互式假行人，右键拖拽可随时移动；Shift+右键添加、Alt+右键删除',
      '红灯 + 行人时两者共同作用；片刻后可能只显示 traffic_light',
      '移动行人可重新显示两个标记，等待期间又稳定回交通灯原因',
      '人行横道场景使用 Nishishinjuku 地图，与变道共用'
    ]
  }
]

const shortcuts = [
  { key: 'P', action: '2D Pose Estimate：设置初始位姿' },
  { key: 'G', action: '2D Goal Pose：设置目标位姿' },
  { key: 'R', action: '2D Rough Goal Pose：设置可移动粗目标（靠边停车）' },
  { key: 'Shift + 右键', action: '添加交互式假车/假人（需先开启 Interactive）' },
  { key: 'Alt + 右键', action: '删除交互式假车/假人' },
  { key: '右键按住拖拽', action: '移动交互式假车/假人' }
]

const props = withDefaults(
  defineProps<{
    initialGroup?: GroupId
    initialScenario?: ScenarioId
  }>(),
  {
    initialGroup: 'basic',
    initialScenario: undefined
  }
)

const groupIds = groups.map((group) => group.id)
const scenarioIds = scenarios.map((scenario) => scenario.id)
const isGroupId = (value: string): value is GroupId => groupIds.includes(value as GroupId)
const isScenarioId = (value: string): value is ScenarioId =>
  scenarioIds.includes(value as ScenarioId)

const group = ref<GroupId>(isGroupId(props.initialGroup) ? props.initialGroup : 'basic')
const initialValid = props.initialScenario && isScenarioId(props.initialScenario)
const selectedId = ref<ScenarioId>(
  initialValid
    ? (props.initialScenario as ScenarioId)
    : (scenarios.find((scenario) => scenario.group === group.value)?.id ?? 'parking')
)

watch(
  () => props.initialGroup,
  (value) => {
    if (isGroupId(value)) group.value = value
  }
)

const groupScenarios = computed(() => scenarios.filter((scenario) => scenario.group === group.value))
const active = computed(
  () => scenarios.find((scenario) => scenario.id === selectedId.value) ?? scenarios[0]
)

const selectGroup = (id: GroupId) => {
  group.value = id
  selectedId.value = scenarios.find((scenario) => scenario.group === id)?.id ?? 'parking'
}

const selectScenario = (id: ScenarioId) => {
  selectedId.value = id
}
</script>

<template>
  <div class="sc-wrap" :style="{ '--sc-color': active.color }">
    <div class="sc-head">
      <div>
        <span class="sc-kicker">场景卡片</span>
        <strong>{{ active.name }} · {{ active.en }}</strong>
      </div>
      <span class="sc-count">{{ groupScenarios.findIndex((item) => item.id === selectedId) + 1 }} / {{ groupScenarios.length }}</span>
    </div>

    <div class="sc-tabs" role="group" aria-label="场景分组">
      <button
        v-for="item in groups"
        :key="item.id"
        type="button"
        class="sc-tab"
        :class="{ 'is-active': group === item.id }"
        :aria-pressed="group === item.id"
        @click="selectGroup(item.id)"
      >
        <strong>{{ item.label }}</strong>
        <span>{{ item.hint }}</span>
      </button>
    </div>

    <div class="sc-cards" role="group" aria-label="场景列表">
      <button
        v-for="scenario in groupScenarios"
        :key="scenario.id"
        type="button"
        class="sc-card"
        :class="{ 'is-active': selectedId === scenario.id }"
        :aria-pressed="selectedId === scenario.id"
        @click="selectScenario(scenario.id)"
      >
        <span class="sc-card-badge">{{ scenario.badge }}</span>
        <strong>{{ scenario.name }}</strong>
        <small>{{ scenario.en }}</small>
        <em>{{ scenario.map }}</em>
      </button>
    </div>

    <div class="sc-detail" aria-live="polite">
      <div class="sc-detail-head">
        <span class="sc-badge">{{ active.badge }}</span>
        <h3>{{ active.name }} <small>{{ active.en }}</small></h3>
        <p>{{ active.summary }}</p>
      </div>

      <div class="sc-meta">
        <div>
          <span>地图</span>
          <strong>{{ active.map }}</strong>
        </div>
        <div>
          <span>关键模块</span>
          <strong>{{ active.module }}</strong>
        </div>
      </div>

      <div class="sc-grid">
        <div class="sc-panel">
          <span class="sc-label">操作步骤</span>
          <ol class="sc-steps">
            <li v-for="(step, index) in active.steps" :key="index">{{ step }}</li>
          </ol>
        </div>
        <div class="sc-panel">
          <span class="sc-label">要点与坑</span>
          <ul class="sc-tips">
            <li v-for="(tip, index) in active.tips" :key="index">{{ tip }}</li>
          </ul>
        </div>
      </div>

      <pre v-if="active.command" class="sc-command"><code>{{ active.command }}</code></pre>
    </div>

    <div class="sc-shortcuts">
      <div class="sc-shortcuts-head">
        <span class="sc-label">RViz 通用快捷键与操作</span>
        <small>交互式假对象需先开启 Interactive</small>
      </div>
      <div class="sc-keys">
        <div v-for="item in shortcuts" :key="item.key" class="sc-key-row">
          <kbd>{{ item.key }}</kbd>
          <span>{{ item.action }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sc-wrap {
  margin: 18px 0 26px;
  padding: 18px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background:
    linear-gradient(135deg, color-mix(in srgb, var(--sc-color) 9%, transparent), transparent 55%),
    var(--vp-c-bg-soft);
}

.sc-head,
.sc-shortcuts-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 10px;
}

.sc-head > div {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px;
}

.sc-kicker {
  color: var(--vp-c-text-3);
  font-size: 10.5px;
  font-weight: 750;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.sc-head strong {
  color: var(--vp-c-text-1);
  font-size: 13.5px;
  font-weight: 750;
}

.sc-count {
  color: var(--sc-color);
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 700;
}

.sc-tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-top: 12px;
}

.sc-tab {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: 9px 11px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 11px;
  background: var(--vp-c-bg);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.18s ease, background 0.18s ease;
}

.sc-tab strong {
  color: var(--vp-c-text-1);
  font-size: 12px;
  font-weight: 700;
}

.sc-tab span {
  color: var(--vp-c-text-3);
  font-size: 10px;
}

.sc-tab:hover {
  border-color: color-mix(in srgb, var(--sc-color) 45%, var(--vp-c-divider));
}

.sc-tab.is-active {
  border-color: var(--sc-color);
  background: color-mix(in srgb, var(--sc-color) 12%, var(--vp-c-bg));
}

.sc-tab.is-active span {
  color: var(--sc-color);
  font-weight: 650;
}

.sc-cards {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  margin-top: 10px;
}

.sc-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  min-width: 0;
  padding: 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 11px;
  background: var(--vp-c-bg);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.18s ease, background 0.18s ease;
}

.sc-card-badge {
  display: inline-flex;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-3);
  font-size: 9px;
  font-weight: 650;
}

.sc-card strong {
  color: var(--vp-c-text-1);
  font-size: 11.5px;
  font-weight: 700;
  line-height: 1.4;
}

.sc-card small {
  color: var(--vp-c-text-3);
  font-size: 9.5px;
}

.sc-card em {
  margin-top: 3px;
  color: var(--sc-color);
  font-family: var(--vp-font-family-mono);
  font-size: 8.5px;
  font-style: normal;
  overflow-wrap: anywhere;
}

.sc-card:hover {
  border-color: color-mix(in srgb, var(--sc-color) 45%, var(--vp-c-divider));
}

.sc-card.is-active {
  border-color: var(--sc-color);
  background: color-mix(in srgb, var(--sc-color) 10%, var(--vp-c-bg));
}

.sc-card.is-active .sc-card-badge {
  background: color-mix(in srgb, var(--sc-color) 15%, transparent);
  color: var(--sc-color);
}

.sc-detail {
  margin-top: 11px;
  padding: 15px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 13px;
  background: var(--vp-c-bg);
}

.sc-detail-head .sc-badge {
  display: inline-flex;
  padding: 1px 7px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--sc-color) 14%, transparent);
  color: var(--sc-color);
  font-size: 9.5px;
  font-weight: 750;
}

.sc-detail h3 {
  margin: 5px 0 0;
  color: var(--vp-c-text-1);
  font-size: 16px;
  font-weight: 750;
  line-height: 1.4;
}

.sc-detail h3 small {
  color: var(--vp-c-text-3);
  font-size: 11px;
  font-weight: 500;
}

.sc-detail-head p {
  margin: 6px 0 0;
  color: var(--vp-c-text-2);
  font-size: 12px;
  line-height: 1.68;
}

.sc-meta {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-top: 10px;
}

.sc-meta > div {
  min-width: 0;
  padding: 8px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 9px;
  background: var(--vp-c-bg-soft);
}

.sc-meta span {
  display: block;
  color: var(--vp-c-text-3);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.sc-meta strong {
  display: block;
  margin-top: 2px;
  color: var(--vp-c-text-1);
  font-size: 10.5px;
  font-weight: 650;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.sc-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
  gap: 10px;
  margin-top: 10px;
}

.sc-panel {
  min-width: 0;
  padding: 11px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.sc-label {
  display: block;
  color: var(--vp-c-text-3);
  font-size: 9.5px;
  font-weight: 750;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.sc-steps,
.sc-tips {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin: 7px 0 0;
  padding: 0;
  color: var(--vp-c-text-2);
  font-size: 11px;
  line-height: 1.6;
}

.sc-steps {
  padding-left: 16px;
}

.sc-tips {
  padding-left: 0;
  list-style: none;
}

.sc-tips li {
  position: relative;
  padding-left: 13px;
}

.sc-tips li::before {
  position: absolute;
  top: 0.65em;
  left: 1px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--sc-color);
  content: '';
}

.sc-command {
  max-width: 100%;
  margin: 10px 0 0;
  padding: 10px;
  overflow-x: auto;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 10px;
  line-height: 1.65;
  -webkit-overflow-scrolling: touch;
}

.sc-command code {
  padding: 0;
  background: transparent;
  font-size: inherit;
  white-space: pre;
}

.sc-shortcuts {
  margin-top: 11px;
  padding: 11px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 11px;
  background: var(--vp-c-bg);
}

.sc-shortcuts-head small {
  color: var(--vp-c-text-3);
  font-size: 9.5px;
}

.sc-keys {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px 10px;
  margin-top: 8px;
}

.sc-key-row {
  display: flex;
  align-items: baseline;
  gap: 7px;
  min-width: 0;
  color: var(--vp-c-text-2);
  font-size: 10.5px;
  line-height: 1.55;
}

.sc-key-row kbd {
  flex: 0 0 auto;
  padding: 2px 6px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 5px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 9.5px;
  font-weight: 650;
  white-space: nowrap;
}

@media (max-width: 900px) {
  .sc-cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .sc-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .sc-wrap {
    padding: 12px;
    border-radius: 13px;
  }

  .sc-detail {
    padding: 12px;
  }

  .sc-detail h3 {
    font-size: 15px;
  }

  .sc-meta,
  .sc-keys {
    grid-template-columns: 1fr;
  }

  .sc-cards {
    grid-template-columns: 1fr;
  }

  .sc-card {
    display: grid;
    grid-template-columns: auto 1fr;
    align-items: baseline;
    gap: 2px 7px;
  }

  .sc-card em {
    grid-column: 1 / -1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sc-tab,
  .sc-card {
    transition: none;
  }
}
</style>
