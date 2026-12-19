<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { withBase } from 'vitepress'

type WorkflowMode = 'planning' | 'rosbag'

interface WorkflowStep {
  title: string
  tag: string
  summary: string
  commands?: string
  note?: string
  links?: { label: string; to: string }[]
}

interface Workflow {
  id: WorkflowMode
  name: string
  badge: string
  color: string
  headline: string
  steps: WorkflowStep[]
}

const modes: { id: WorkflowMode; name: string; badge: string }[] = [
  { id: 'planning', name: '规划仿真', badge: 'P → G → Auto' },
  { id: 'rosbag', name: 'Rosbag 回放', badge: 'launch → play → RViz' }
]

const workflows: Record<WorkflowMode, Workflow> = {
  planning: {
    id: 'planning',
    name: '规划仿真四步',
    badge: '4 步',
    color: '#3f2ee3',
    headline: '启动 planning simulator → P 设初始位姿 → G 设目标位姿 → Auto 或服务调用起步。',
    steps: [
      {
        title: '启动 planning simulator',
        tag: '启动',
        summary:
          '确认样例地图、模型与网络就绪后，source 工作空间并启动 planning_simulator.launch.xml；Docker runtime 已自动 source。',
        commands: `source ~/autoware/install/setup.bash
ros2 launch autoware_launch planning_simulator.launch.xml \\
  map_path:=$HOME/autoware_data/maps/sample-map-planning \\
  vehicle_model:=sample_vehicle \\
  sensor_model:=sample_sensor_kit`,
        note:
          'map_path 必须用 $HOME，不能写 ~；启动前确认 sample-map-planning、ml_models 与 DDS 网络配置已就绪。',
        links: [
          { label: '主流程准备与核验', to: '/simulation/planning/lane-driving' },
          { label: '数据准备', to: '/installation/artifacts' }
        ]
      },
      {
        title: '设置初始位姿（P）',
        tag: 'P 键',
        summary:
          '点击工具栏 2D Pose Estimate 或按 P，在地图上按住鼠标左键拖拽拉出箭头，设置自车初始位姿。',
        note:
          '初始位姿方向必须与所在车道一致（看地图箭头）；正确设置后地图上会出现自车图像。',
        links: [{ label: '车道行驶主流程', to: '/simulation/planning/lane-driving' }]
      },
      {
        title: '设置目标位姿（G）',
        tag: 'G 键',
        summary:
          '点击工具栏 2D Goal Pose 或按 G，在地图上点击拖拽设置目标位姿与朝向。',
        note:
          '设置正确后会看到从起点到目标的规划路径；此时不要急着起步，先确认路线方向合理。'
      },
      {
        title: '起步（Auto / 服务调用）',
        tag: '起步',
        summary:
          '在 AutowareStatePanel 点击 Auto；或在另一个终端调用 AD API 服务切换到自动驾驶模式。',
        commands: `# 方式 A：点击 AutowareStatePanel 的 Auto 按钮

# 方式 B：服务调用（新终端先 source）
source ~/autoware/install/setup.bash
ros2 service call /api/operation_mode/change_to_autonomous \\
  autoware_adapi_v1_msgs/srv/ChangeOperationMode {}`,
        note:
          '起步后 Auto 按钮会选中并置灰；默认最高限速 15 km/h，需要更高速度时修改 common.param.yaml 的 max_vel 后重启。',
        links: [{ label: '15 km/h 限速与后续场景', to: '/simulation/planning/lane-driving' }]
      }
    ]
  },
  rosbag: {
    id: 'rosbag',
    name: 'Rosbag 回放四步',
    badge: '4 步',
    color: '#0891b2',
    headline: '准备地图/bag/模型 → 启动 logging simulator → ros2 bag play → RViz 聚焦自车并切换视角。',
    steps: [
      {
        title: '准备样例地图、bag 与模型',
        tag: '准备',
        summary:
          '用 demo_artifacts 下载 sample-map-rosbag 与 sample-rosbag，并确认 ml_models 中有 17 个模型顶层目录。',
        commands: `cd ~/autoware
ansible-playbook autoware.dev_env.install_dev_env --tags demo_artifacts --ask-become-pass
ansible-playbook autoware.dev_env.install_dev_env --tags artifacts --ask-become-pass

# 预期位置：
# ~/autoware_data/maps/sample-map-rosbag/
# ~/autoware_data/recordings/bags/sample-rosbag/`,
        note:
          '样例地图与 rosbag 版权归 TIER IV, Inc.（2020）；样例 bag 因隐私不含图像数据。',
        links: [{ label: '数据准备', to: '/installation/artifacts' }]
      },
      {
        title: '启动 logging simulator',
        tag: '启动',
        summary:
          'source 工作空间并启动 logging_simulator.launch.xml，指定 sample-map-rosbag、sample_vehicle 与 sample_sensor_kit。',
        commands: `source ~/autoware/install/setup.bash
ros2 launch autoware_launch logging_simulator.launch.xml \\
  map_path:=$HOME/autoware_data/maps/sample-map-rosbag \\
  vehicle_model:=sample_vehicle \\
  sensor_model:=sample_sensor_kit`,
        note:
          'map_path 不等于 ~；播放 bag 前终端出现的错误/警告可能是正常的，回放并完成初始化后应消失。'
      },
      {
        title: '播放 rosbag',
        tag: '回放',
        summary:
          '新开终端 source 工作空间，用 ros2 bag play 以 0.2 倍速回放样例 bag（可按机器性能调整 -r）。',
        commands: `source ~/autoware/install/setup.bash
ros2 bag play ~/autoware_data/recordings/bags/sample-rosbag/ -r 0.2`,
        note:
          '因 bag 时间戳与系统时间不一致，终端可能出现时间戳警告，属正常现象；样例无图像，不能测红绿灯识别且检测精度下降。',
        links: [{ label: 'Rosbag 回放仿真', to: '/simulation/rosbag-replay' }]
      },
      {
        title: '在 RViz 聚焦自车并切换视角',
        tag: 'RViz',
        summary:
          '在 Views 面板把 Target Frame 从 viewer 改为 base_link，聚焦自车；把 Type 改为 Third Person Follower 等跟随视角。',
        note:
          '如果视角一直停在 viewer，会找不到自车；回放结束后可停止播放并关闭 launch。',
        links: [{ label: 'Rosbag 回放仿真', to: '/simulation/rosbag-replay' }]
      }
    ]
  }
}

const props = withDefaults(
  defineProps<{
    initialMode?: WorkflowMode
  }>(),
  {
    initialMode: 'planning'
  }
)

const modeIds = modes.map((mode) => mode.id)
const isMode = (value: string): value is WorkflowMode => modeIds.includes(value as WorkflowMode)

const mode = ref<WorkflowMode>(isMode(props.initialMode) ? props.initialMode : 'planning')
const stepIndex = ref(0)
const copied = ref(false)

const activeWorkflow = computed(() => workflows[mode.value])
const activeStep = computed(
  () => activeWorkflow.value.steps[stepIndex.value] ?? activeWorkflow.value.steps[0]
)
const stepCount = computed(() => activeWorkflow.value.steps.length)

watch(
  () => props.initialMode,
  (value) => {
    if (isMode(value)) mode.value = value
  }
)

watch(mode, () => {
  stepIndex.value = 0
  copied.value = false
})

const selectMode = (id: WorkflowMode) => {
  mode.value = id
}

const selectStep = (index: number) => {
  stepIndex.value = Math.max(0, Math.min(index, stepCount.value - 1))
  copied.value = false
}

const stepBy = (offset: number) => {
  selectStep(stepIndex.value + offset)
}

const copyCommands = async () => {
  const text = activeStep.value.commands
  if (!text) return
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
    } else {
      const area = document.createElement('textarea')
      area.value = text
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      document.body.removeChild(area)
    }
    copied.value = true
    window.setTimeout(() => {
      copied.value = false
    }, 1600)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <div class="sw-wrap" :style="{ '--sw-color': activeWorkflow.color }">
    <div class="sw-head">
      <div>
        <span class="sw-kicker">分步流程</span>
        <strong>{{ activeWorkflow.name }}</strong>
      </div>
      <span class="sw-badge">{{ activeWorkflow.badge }} · 点击步骤切换</span>
    </div>

    <div class="sw-tabs" role="group" aria-label="仿真流程类型">
      <button
        v-for="item in modes"
        :key="item.id"
        type="button"
        class="sw-tab"
        :class="{ 'is-active': mode === item.id }"
        :aria-pressed="mode === item.id"
        @click="selectMode(item.id)"
      >
        <strong>{{ item.name }}</strong>
        <span>{{ item.badge }}</span>
      </button>
    </div>

    <p class="sw-headline">{{ activeWorkflow.headline }}</p>

    <div class="sw-steps" role="group" aria-label="流程步骤">
      <button
        v-for="(step, index) in activeWorkflow.steps"
        :key="`${activeWorkflow.id}-${index}`"
        type="button"
        class="sw-step"
        :class="{ 'is-active': stepIndex === index, 'is-done': index < stepIndex }"
        :aria-pressed="stepIndex === index"
        @click="selectStep(index)"
      >
        <span class="sw-step-no">{{ index + 1 }}</span>
        <span class="sw-step-title">{{ step.title }}</span>
      </button>
    </div>

    <div class="sw-detail" aria-live="polite">
      <span class="sw-step-tag">步骤 {{ stepIndex + 1 }} / {{ stepCount }} · {{ activeStep.tag }}</span>
      <h3>{{ activeStep.title }}</h3>
      <p class="sw-summary">{{ activeStep.summary }}</p>

      <div v-if="activeStep.commands" class="sw-code-box">
        <div class="sw-code-bar">
          <span>命令</span>
          <button type="button" class="sw-copy" :class="{ 'is-copied': copied }" @click="copyCommands">
            {{ copied ? '已复制' : '复制命令' }}
          </button>
        </div>
        <pre class="sw-pre"><code>{{ activeStep.commands }}</code></pre>
      </div>

      <p v-if="activeStep.note" class="sw-note">
        <strong>注意</strong>{{ activeStep.note }}
      </p>

      <div v-if="activeStep.links?.length" class="sw-links">
        <a v-for="link in activeStep.links" :key="link.to" :href="withBase(link.to)">
          {{ link.label }} →
        </a>
      </div>
    </div>

    <div class="sw-nav">
      <button type="button" class="sw-nav-btn" :disabled="stepIndex === 0" @click="stepBy(-1)">
        ← 上一步
      </button>
      <span class="sw-progress">{{ stepIndex + 1 }} / {{ stepCount }}</span>
      <button
        type="button"
        class="sw-nav-btn"
        :disabled="stepIndex >= stepCount - 1"
        @click="stepBy(1)"
      >
        下一步 →
      </button>
    </div>
  </div>
</template>

<style scoped>
.sw-wrap {
  margin: 18px 0 26px;
  padding: 18px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background:
    linear-gradient(140deg, color-mix(in srgb, var(--sw-color) 9%, transparent), transparent 55%),
    var(--vp-c-bg-soft);
}

.sw-head,
.sw-nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.sw-head > div {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px;
}

.sw-kicker {
  color: var(--vp-c-text-3);
  font-size: 10.5px;
  font-weight: 750;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.sw-head strong {
  color: var(--vp-c-text-1);
  font-size: 13.5px;
  font-weight: 750;
}

.sw-badge {
  color: var(--vp-c-text-3);
  font-size: 10.5px;
}

.sw-tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-top: 12px;
}

.sw-tab {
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

.sw-tab strong {
  color: var(--vp-c-text-1);
  font-size: 12px;
  font-weight: 700;
}

.sw-tab span {
  color: var(--vp-c-text-3);
  font-size: 10px;
}

.sw-tab:hover {
  border-color: color-mix(in srgb, var(--sw-color) 45%, var(--vp-c-divider));
}

.sw-tab.is-active {
  border-color: var(--sw-color);
  background: color-mix(in srgb, var(--sw-color) 12%, var(--vp-c-bg));
}

.sw-tab.is-active span {
  color: var(--sw-color);
  font-weight: 650;
}

.sw-headline {
  margin: 10px 0 0;
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  line-height: 1.65;
}

.sw-steps {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 7px;
  margin-top: 10px;
}

.sw-step {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  min-width: 0;
  padding: 8px 9px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.18s ease, background 0.18s ease;
}

.sw-step-no {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 19px;
  height: 19px;
  border-radius: 50%;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
  font-size: 10px;
  font-weight: 700;
}

.sw-step-title {
  font-size: 10.5px;
  font-weight: 600;
  line-height: 1.45;
}

.sw-step:hover {
  border-color: color-mix(in srgb, var(--sw-color) 45%, var(--vp-c-divider));
}

.sw-step.is-done .sw-step-no {
  background: color-mix(in srgb, var(--sw-color) 18%, transparent);
  color: var(--sw-color);
}

.sw-step.is-active {
  border-color: var(--sw-color);
  background: color-mix(in srgb, var(--sw-color) 10%, var(--vp-c-bg));
}

.sw-step.is-active .sw-step-no {
  background: var(--sw-color);
  color: #fff;
}

.sw-step.is-active .sw-step-title {
  color: var(--vp-c-text-1);
}

.sw-detail {
  margin-top: 12px;
  padding: 15px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 13px;
  background: var(--vp-c-bg);
}

.sw-step-tag {
  color: var(--sw-color);
  font-size: 10.5px;
  font-weight: 750;
  letter-spacing: 0.03em;
}

.sw-detail h3 {
  margin: 5px 0 0;
  color: var(--vp-c-text-1);
  font-size: 16px;
  font-weight: 750;
  line-height: 1.4;
}

.sw-summary {
  margin: 6px 0 0;
  color: var(--vp-c-text-2);
  font-size: 12.5px;
  line-height: 1.7;
}

.sw-code-box {
  margin-top: 11px;
  overflow: hidden;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.sw-code-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 9px 5px 11px;
  border-bottom: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-3);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.sw-copy {
  padding: 3px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 10px;
  font-weight: 650;
  letter-spacing: 0;
  text-transform: none;
  cursor: pointer;
}

.sw-copy.is-copied {
  border-color: #10b981;
  color: #059669;
}

.sw-pre {
  max-width: 100%;
  margin: 0;
  padding: 11px;
  overflow-x: auto;
  background: transparent;
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  line-height: 1.7;
  -webkit-overflow-scrolling: touch;
}

.sw-pre code {
  padding: 0;
  background: transparent;
  font-size: inherit;
  white-space: pre;
}

.sw-note {
  margin: 10px 0 0;
  padding: 9px 11px;
  border-left: 3px solid color-mix(in srgb, var(--sw-color) 65%, transparent);
  border-radius: 0 8px 8px 0;
  background: color-mix(in srgb, var(--sw-color) 6%, transparent);
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  line-height: 1.65;
}

.sw-note strong {
  margin-right: 6px;
  color: var(--sw-color);
  font-weight: 750;
}

.sw-links {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
  margin-top: 10px;
}

.sw-links a {
  color: var(--vp-c-brand-1);
  font-size: 11.5px;
  font-weight: 650;
  text-decoration: none;
}

.sw-links a:hover {
  text-decoration: underline;
}

.sw-nav {
  margin-top: 11px;
}

.sw-nav-btn {
  padding: 6px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 9px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  font-weight: 650;
  cursor: pointer;
}

.sw-nav-btn:hover:not(:disabled) {
  border-color: var(--sw-color);
  color: var(--sw-color);
}

.sw-nav-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.sw-progress {
  color: var(--vp-c-text-3);
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 650;
}

@media (max-width: 760px) {
  .sw-steps {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .sw-wrap {
    padding: 12px;
    border-radius: 13px;
  }

  .sw-steps {
    grid-template-columns: 1fr;
  }

  .sw-detail {
    padding: 12px;
  }

  .sw-detail h3 {
    font-size: 15px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sw-tab,
  .sw-step {
    transition: none;
  }
}
</style>
