<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { withBase } from 'vitepress'

type PlanningMode = 'rule_based' | 'diffusion_planner'
type StageState = 'active' | 'route' | 'pending' | 'output'

interface ModeStage {
  tag: string
  title: string
  package: string
  detail: string
  state: StageState
  status: string
  steps?: string[]
}

interface ModeData {
  label: PlanningMode
  shortLabel: string
  badge: string
  title: string
  summary: string
  badges: string[]
  stages: ModeStage[]
  path: string
}

const sharedSelectorStage: ModeStage = {
  tag: '03 · Selector',
  title: 'autoware_trajectory_selector',
  package: 'Universe 0.53.1 · 2.0.0 启动文件保留占位',
  detail:
    '拼接、校验、排序与适配候选轨迹的包存在于 Universe，但 Autoware 2.0.0 不启动它们。',
  state: 'pending',
  status: '未启动',
  steps: ['Concatenate', 'Safety Gate', 'Ranking', 'Adapt']
}

const modes: Record<PlanningMode, ModeData> = {
  rule_based: {
    label: 'rule_based',
    shortLabel: '规则规划',
    badge: '默认',
    title: 'rule_based · 规则场景规划',
    summary:
      '默认 planning_setting。沿用 Autoware 1.x 的规则规划栈，无额外 GPU 要求；Mission planning 与 planning validator 照常运行。',
    badges: ['默认值', '规则场景规划', '无额外 GPU 要求'],
    stages: [
      {
        tag: '01 · Generator',
        title: '规则场景规划',
        package: 'scenario planning',
        detail:
          '2.0.0 的默认轨迹来源：规则场景规划模块直接生成轨迹，作为规则栈中的一个生成器。',
        state: 'active',
        status: '运行中'
      },
      {
        tag: '02 · 轨迹来源',
        title: '速度平滑后的规则轨迹',
        package: '/planning/scenario_planning/velocity_smoother/trajectory',
        detail:
          'rule_based 路径不经过 CandidateTrajectories 与 Selector，规划校验器直接读取该轨迹话题。',
        state: 'route',
        status: '实际路径'
      },
      sharedSelectorStage,
      {
        tag: '04 · 校验输出',
        title: 'autoware_planning_validator',
        package: '/planning/trajectory',
        detail: '校验后发布最终轨迹给 Control；Mission planning 在 rule_based 下照常运行。',
        state: 'output',
        status: '发布'
      }
    ],
    path:
      'scenario planning → /planning/scenario_planning/velocity_smoother/trajectory → autoware_planning_validator → /planning/trajectory'
  },
  diffusion_planner: {
    label: 'diffusion_planner',
    shortLabel: 'Diffusion Planner',
    badge: '可选 · GPU',
    title: 'diffusion_planner · 学习型规划器',
    summary:
      '需要 NVIDIA GPU 与 TensorRT；Autoware 2.0.0 使用 Diffusion Planner v5.0 模型，首次启动会从 ONNX 构建 TensorRT engine。',
    badges: ['可选', 'NVIDIA GPU + TensorRT', '模型 v5.0'],
    stages: [
      {
        tag: '01 · Generator',
        title: 'Diffusion Planner',
        package: 'autoware_diffusion_planner',
        detail:
          '发布 CandidateTrajectories；每条候选带 generator_id，GeneratorInfo 把 id 映射到生成器名称。',
        state: 'active',
        status: '运行中'
      },
      {
        tag: '02 · Candidate',
        title: 'autoware_trajectory_modifier',
        package: 'CandidateTrajectories → trajectory_modifier',
        detail:
          '对候选应用 modifier 与 optimizer 插件；首条候选发 /planning/trajectory_generator/trajectory，全部处理后的候选发 /planning/generator/candidate_trajectories。',
        state: 'route',
        status: '实际路径'
      },
      sharedSelectorStage,
      {
        tag: '04 · 校验输出',
        title: 'autoware_planning_validator',
        package: '/planning/trajectory',
        detail:
          '读取 /planning/trajectory_generator/trajectory 并发布 /planning/trajectory；Mission planning 仍然运行。',
        state: 'output',
        status: '发布'
      }
    ],
    path:
      'autoware_diffusion_planner → /planning/generator/diffusion_planner/candidate_trajectories → autoware_trajectory_modifier → /planning/trajectory_generator/trajectory → autoware_planning_validator → /planning/trajectory'
  }
}

const modeList: ModeData[] = [modes.rule_based, modes.diffusion_planner]

const props = withDefaults(
  defineProps<{
    initial?: PlanningMode
  }>(),
  { initial: 'rule_based' }
)

const isMode = (value: string): value is PlanningMode =>
  value === 'rule_based' || value === 'diffusion_planner'

const mode = ref<PlanningMode>(isMode(props.initial) ? props.initial : 'rule_based')
const current = computed(() => modes[mode.value])
const switchRef = ref<HTMLElement | null>(null)

watch(
  () => props.initial,
  (value) => {
    if (isMode(value)) mode.value = value
  }
)

const selectMode = (value: PlanningMode) => {
  mode.value = value
}

const onKeydown = (event: KeyboardEvent, index: number) => {
  const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']
  if (!keys.includes(event.key)) return

  event.preventDefault()
  let next = index

  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
    next = (index + 1) % modeList.length
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
    next = (index - 1 + modeList.length) % modeList.length
  } else if (event.key === 'Home') {
    next = 0
  } else if (event.key === 'End') {
    next = modeList.length - 1
  }

  mode.value = modeList[next].label
  nextTick(() => {
    const buttons = switchRef.value?.querySelectorAll<HTMLButtonElement>('button')
    buttons?.[next]?.focus()
  })
}
</script>

<template>
  <div class="gsel-wrap">
    <div class="gsel-head">
      <div class="gsel-head-copy">
        <span class="gsel-kicker">planning_setting</span>
        <strong>{{ current.title }}</strong>
        <p>{{ current.summary }}</p>
      </div>
      <div
        ref="switchRef"
        class="gsel-switch"
        role="group"
        aria-label="选择 planning_setting"
      >
        <button
          v-for="(item, index) in modeList"
          :key="item.label"
          type="button"
          class="gsel-switch-btn"
          :class="[`gsel-switch-btn--${item.label}`, { 'is-active': mode === item.label }]"
          :aria-pressed="mode === item.label"
          @click="selectMode(item.label)"
          @keydown="onKeydown($event, index)"
        >
          <code>{{ item.label }}</code>
          <span>{{ item.badge }}</span>
        </button>
      </div>
    </div>

    <div class="gsel-badges" aria-label="当前模式要点">
      <span v-for="badge in current.badges" :key="badge">{{ badge }}</span>
    </div>

    <div class="gsel-pipeline" role="group" :aria-label="`${current.label} 的轨迹来源与校验流程`">
      <template v-for="(stage, index) in current.stages" :key="stage.tag">
        <div class="gsel-stage" :class="[`is-${stage.state}`, `gsel-stage--${index + 1}`]">
          <div class="gsel-stage-top">
            <span class="gsel-stage-tag">{{ stage.tag }}</span>
            <span class="gsel-status" :class="`is-${stage.state}`">{{ stage.status }}</span>
          </div>
          <strong>{{ stage.title }}</strong>
          <code>{{ stage.package }}</code>
          <p>{{ stage.detail }}</p>
          <div v-if="stage.steps" class="gsel-steps" aria-label="Selector 设计流程">
            <span v-for="step in stage.steps" :key="step">{{ step }}</span>
          </div>
        </div>
        <div
          v-if="index < current.stages.length - 1"
          class="gsel-arrow"
          aria-hidden="true"
        >
          →
        </div>
      </template>
    </div>

    <div class="gsel-path">
      <span>2.0.0 实际路径</span>
      <p>{{ current.path }}</p>
    </div>

    <div class="gsel-foot">
      <p>
        <strong>设计目标</strong>：Selector 负责拼接候选、安全门、排序与适配；但 2.0.0 中
        <code>autoware_trajectory_modifier</code> 只把第一条候选交给
        <code>autoware_planning_validator</code>，Selector 不会自动择优。
      </p>
      <div class="gsel-links">
        <a :href="withBase('/architecture/architecture-v2')">架构 2.0：生成器—选择器 →</a>
        <a :href="withBase('/architecture/components-planning')">组件栈（下）：规划、控制、车辆接口 →</a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.gsel-wrap {
  margin: 18px 0 16px;
  padding: 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
}

.gsel-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.gsel-head-copy {
  flex: 1 1 300px;
  min-width: 0;
}

.gsel-kicker {
  display: inline-block;
  color: var(--vp-c-text-3);
  font-family: var(--vp-font-family-mono);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.05em;
}

.gsel-head-copy strong {
  display: block;
  margin-top: 3px;
  color: var(--vp-c-text-1);
  font-size: 15px;
  font-weight: 750;
  line-height: 1.4;
}

.gsel-head-copy p {
  margin: 6px 0 0;
  color: var(--vp-c-text-2);
  font-size: 12px;
  line-height: 1.65;
}

.gsel-switch {
  display: flex;
  flex: 0 0 auto;
  flex-wrap: wrap;
  gap: 6px;
}

.gsel-switch-btn {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 124px;
  padding: 7px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.2s,
    background 0.2s,
    box-shadow 0.2s;
}

.gsel-switch-btn:hover {
  border-color: var(--vp-c-brand-1);
}

.gsel-switch-btn:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.gsel-switch-btn.is-active {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  box-shadow: 0 10px 22px -20px var(--vp-c-brand-1);
}

.gsel-switch-btn--diffusion_planner.is-active {
  border-color: #0891b2;
  background: rgba(8, 145, 178, 0.12);
  box-shadow: 0 10px 22px -20px #0891b2;
}

.gsel-switch-btn code {
  padding: 0;
  background: transparent;
  color: var(--vp-c-text-1);
  font-size: 11px;
  font-weight: 700;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.gsel-switch-btn span {
  color: var(--vp-c-text-3);
  font-size: 10px;
  line-height: 1.4;
}

.gsel-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 10px;
}

.gsel-badges span {
  padding: 3px 8px;
  border-radius: 999px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
  font-size: 10.5px;
  font-weight: 600;
  line-height: 1.4;
}

.gsel-pipeline {
  display: grid;
  grid-template-columns: minmax(0, 0.95fr) auto minmax(0, 1fr) auto minmax(0, 0.95fr) auto minmax(0, 0.95fr);
  gap: 7px;
  align-items: stretch;
  margin-top: 12px;
}

.gsel-stage {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  padding: 11px;
  border: 1px solid var(--vp-c-divider);
  border-top: 3px solid var(--vp-c-brand-1);
  border-radius: 12px;
  background: var(--vp-c-bg);
}

.gsel-stage.is-route {
  border-top-color: #0891b2;
}

.gsel-stage.is-output {
  border-top-color: #00a36c;
}

.gsel-stage.is-pending {
  border-style: dashed;
  border-top-style: dashed;
  border-top-color: var(--vp-c-text-3);
  background: transparent;
}

.gsel-stage-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 4px 6px;
}

.gsel-stage-tag {
  color: var(--vp-c-text-3);
  font-family: var(--vp-font-family-mono);
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.gsel-status {
  padding: 2px 6px;
  border-radius: 999px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-size: 9.5px;
  font-weight: 650;
  line-height: 1.4;
  white-space: nowrap;
}

.gsel-status.is-route {
  background: rgba(8, 145, 178, 0.14);
  color: #0891b2;
}

.gsel-status.is-output {
  background: rgba(0, 163, 108, 0.14);
  color: #00a36c;
}

.gsel-status.is-pending {
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-3);
}

.gsel-stage strong {
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  font-weight: 700;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.gsel-stage code {
  padding: 0;
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 10px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.gsel-stage p {
  margin: 0;
  color: var(--vp-c-text-3);
  font-size: 10.5px;
  line-height: 1.55;
}

.gsel-steps {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 2px;
}

.gsel-steps span {
  padding: 2px 6px;
  border: 1px dashed var(--vp-c-divider);
  border-radius: 999px;
  color: var(--vp-c-text-3);
  font-size: 9px;
  line-height: 1.4;
}

.gsel-arrow {
  align-self: center;
  color: var(--vp-c-text-3);
  font-size: 15px;
  font-weight: 700;
  text-align: center;
}

.gsel-path {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 10px;
  margin-top: 11px;
  padding: 9px 11px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
}

.gsel-path span {
  flex-shrink: 0;
  color: var(--vp-c-text-3);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.03em;
}

.gsel-path p {
  margin: 0;
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  line-height: 1.55;
  overflow-wrap: anywhere;
}

.gsel-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px 14px;
  margin-top: 11px;
}

.gsel-foot p {
  flex: 1 1 420px;
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 11px;
  line-height: 1.65;
}

.gsel-foot code {
  font-size: 0.92em;
}

.gsel-links {
  display: flex;
  flex-wrap: wrap;
  gap: 5px 12px;
}

.gsel-links a {
  color: var(--vp-c-brand-1);
  font-size: 11.5px;
  font-weight: 650;
  line-height: 1.6;
  text-decoration: none;
}

.gsel-links a:hover {
  text-decoration: underline;
}

@media (max-width: 980px) {
  .gsel-pipeline {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .gsel-arrow {
    display: none;
  }
}

@media (max-width: 720px) {
  .gsel-wrap {
    padding: 12px;
  }

  .gsel-switch {
    width: 100%;
  }

  .gsel-switch-btn {
    flex: 1 1 130px;
    min-width: 0;
  }

  .gsel-pipeline {
    grid-template-columns: 1fr;
  }

  .gsel-arrow {
    display: block;
    line-height: 1;
    transform: rotate(90deg);
  }

  .gsel-stage p {
    font-size: 11px;
  }

  .gsel-foot p {
    flex-basis: auto;
  }
}

@media (max-width: 560px) {
  .gsel-switch {
    flex-direction: column;
  }

  .gsel-switch-btn {
    flex: 1 1 auto;
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .gsel-switch-btn {
    transition: none;
  }
}
</style>
