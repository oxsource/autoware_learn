<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { withBase } from 'vitepress'

type LayerId = 'index' | 'universe' | 'core'

interface LayerItem {
  name: string
  meta: string
  note: string
}

interface RepoLayer {
  id: LayerId
  name: string
  en: string
  badge: string
  color: string
  summary: string
  dependency: string
  items: LayerItem[]
  points: string[]
}

const layers: RepoLayer[] = [
  {
    id: 'index',
    name: 'Autoware Index',
    en: 'Community Package Registry',
    badge: '外层 · 社区注册表',
    color: '#00a36c',
    summary:
      '社区 ROS 2 包注册表：记录有哪些包、源码在哪、能否在最新 Autoware 上构建并通过测试。它不是第三个大代码仓库，常规源码安装也不必使用。',
    dependency:
      '可选扩展：Index → aw-index-cli / 网页 Repos builder → autoware-index.repos → vcs import src。',
    items: [
      {
        name: 'index.autoware.org',
        meta: '注册表站点',
        note: '按发行版列出社区包、源码位置与构建/测试验证状态；Autoware 2.0.0 时只有 jazzy 发行版。'
      },
      {
        name: 'aw-index-cli',
        meta: 'CLI',
        note: 'compose 按包/仓库/标签/Reference Design 组合 .repos；check 校验；list 查看登记包与验证状态。'
      },
      {
        name: 'autoware-index.repos',
        meta: '本地生成',
        note: '默认写入 repositories/；用户特定且被 Git 忽略，不要手改或提交，重新 compose 更新。'
      },
      {
        name: 'Vision Pilot',
        meta: 'Reference Design',
        note: '独立仓库维护的 E2E L2 ADAS 系统，不在 autoware.repos 中，通过 Index 登记与引入。'
      }
    ],
    points: [
      '包位于各自独立仓库，不要求把源码并进 Core 或 Universe 主仓',
      '导入的仓库可能包含未登记包；只构建所选内容可用 colcon build --packages-up-to <package>',
      '注册后 CI 针对最新 Autoware 验证：branch ref 每晚重验，tag 与 sha 保持固定'
    ]
  },
  {
    id: 'universe',
    name: 'Autoware Universe',
    en: 'Community & Frontier Packages',
    badge: '中间层 · 社区与前沿',
    color: '#0891b2',
    summary:
      '更广泛的社区包集合：完整栈、前沿算法、学习型组件与实验特性；依赖 Core，是快速原型、实验与社区贡献的沙盒。',
    dependency: '依赖方向：Universe → Core（单向）；Core 永不反向依赖 Universe。',
    items: [
      {
        name: 'autoware_universe',
        meta: '0.53.1',
        note: '完整栈、前沿包与学习型组件；依赖 autoware_core。'
      },
      {
        name: 'autoware_launch',
        meta: '0.53.0',
        note: '启动文件、样例车辆与传感器包，位于 launcher/ 目录。'
      },
      {
        name: 'autoware_diffusion_planner',
        meta: '0.53.1',
        note: '学习型规划器；planning_setting:=diffusion_planner 时运行。'
      },
      {
        name: 'autoware_tensorrt_vad',
        meta: '0.53.1',
        note: '位于 Universe 的 e2e/ 目录；2.0.0 默认启动文件不启动它。'
      }
    ],
    points: [
      '贡献两条路径：直接合入 Universe 仓库，或放在独立仓库并登记到 Autoware Index',
      'AWF 与社区共同维护，通过 CODEOWNERS 让社区参与；各包可有自己的质量与开发实践',
      '2.0.0 中已有备用规则生成器、Diffusion Planner、VAD 等包，但“在仓库中”不等于默认启动'
    ]
  },
  {
    id: 'core',
    name: 'Autoware Core',
    en: 'Quality-Assured Base',
    badge: '内层 · AWF 质量基线',
    color: '#3f2ee3',
    summary:
      '由 Autoware Foundation 维护的质量基线：基础包遵循更严格的测试、覆盖率、静态分析要求，并在每个受支持 ROS 发行版上运行 CI；公开稳定 API 与行为，并按版本发布。',
    dependency:
      '只依赖 Core、经 rosdep 安装的 ROS 包与成熟第三方库；默认 CPU-only，不依赖任何 Universe 包。',
    items: [
      { name: 'autoware_core', meta: '1.10.0', note: '基础感知、定位、规划、控制等核心包。' },
      { name: 'autoware_msgs', meta: '1.13.0', note: '组件间通信的消息定义。' },
      { name: 'autoware_internal_msgs', meta: '1.16.0', note: '组件内部通信的消息定义。' },
      { name: 'autoware_adapi_msgs', meta: '1.9.2', note: 'AD API 的对外消息与服务定义。' },
      { name: 'autoware_utils', meta: '1.11.0', note: '通用数学、几何与系统工具子包。' },
      { name: 'agnocast', meta: '2.4.1', note: '兼容 rclcpp 的零拷贝 IPC 中间件。' },
      {
        name: 'autoware_system_designer',
        meta: 'v0.4.2',
        note: '用 YAML 描述系统节点/模块/连接并生成启动文件与图示。'
      },
      {
        name: 'autoware_simple_planning_simulator',
        meta: '1.1.0',
        note: '规划仿真器、假感知发布器与学习型车辆模型。'
      }
    ],
    points: [
      'Core 入选门槛：只向下依赖、厂商中立接口、默认 CPU-only、宽松许可证、测试与 CI 全绿、有明确维护者',
      '从 Universe 晋升是刻意迁移：清理依赖与标准消息 → 先迁基础层 → 保留包名，而不是复制代码',
      'Autoware 2.0.0 尚无独立 CUDA 层：共享 GPU 基础包仍随 Universe 构建，Core 默认构建保持 CPU-only'
    ]
  }
]

const props = withDefaults(
  defineProps<{
    initial?: LayerId
  }>(),
  { initial: 'universe' }
)

const isLayerId = (id: string): id is LayerId => layers.some((layer) => layer.id === id)

const activeId = ref<LayerId>(isLayerId(props.initial) ? props.initial : 'universe')
const active = computed(() => layers.find((layer) => layer.id === activeId.value) ?? layers[1])
const listRef = ref<HTMLElement | null>(null)

watch(
  () => props.initial,
  (id) => {
    if (isLayerId(id)) activeId.value = id
  }
)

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
    const tabs = listRef.value?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
    tabs?.[next]?.focus()
  })
}
</script>

<template>
  <div class="rl-wrap">
    <div class="rl-explorer">
      <div class="rl-left">
        <div
          ref="listRef"
          class="rl-layers"
          role="tablist"
          aria-label="Autoware 仓库分层"
          aria-orientation="vertical"
        >
          <button
            v-for="(layer, index) in layers"
            :id="`rl-tab-${layer.id}`"
            :key="layer.id"
            type="button"
            class="rl-tab"
            :class="[`rl-tab--${layer.id}`, { 'is-active': layer.id === activeId }]"
            :style="{ '--rl-color': layer.color }"
            role="tab"
            :aria-selected="layer.id === activeId"
            aria-controls="rl-panel"
            :tabindex="layer.id === activeId ? 0 : -1"
            @click="selectLayer(layer.id)"
            @keydown="onKeydown($event, index)"
          >
            <span class="rl-tab-index">{{ String(index + 1).padStart(2, '0') }}</span>
            <span class="rl-tab-body">
              <span class="rl-tab-title">{{ layer.name }}</span>
              <span class="rl-tab-badge">{{ layer.badge }}</span>
            </span>
            <span class="rl-tab-arrow" aria-hidden="true">→</span>
          </button>
        </div>
        <p class="rl-hint">点击或用方向键切换三层；嵌套顺序为 Index 包围 Universe，Universe 包围 Core。</p>
      </div>

      <div
        id="rl-panel"
        class="rl-detail"
        :style="{ '--rl-color': active.color }"
        role="tabpanel"
        :aria-labelledby="`rl-tab-${activeId}`"
        tabindex="0"
      >
        <div class="rl-detail-head">
          <span class="rl-badge">{{ active.badge }}</span>
          <h3>{{ active.name }}</h3>
        </div>
        <p class="rl-summary">{{ active.summary }}</p>
        <p class="rl-dependency"><strong>依赖 / 使用</strong>：{{ active.dependency }}</p>

        <ul class="rl-items">
          <li v-for="item in active.items" :key="item.name">
            <div class="rl-item-head">
              <code>{{ item.name }}</code>
              <span>{{ item.meta }}</span>
            </div>
            <p>{{ item.note }}</p>
          </li>
        </ul>

        <ul class="rl-points">
          <li v-for="point in active.points" :key="point">{{ point }}</li>
        </ul>

        <div class="rl-actions">
          <a :href="withBase('/architecture/concepts-repos')">核心概念与仓库模型 →</a>
          <a :href="withBase('/architecture/architecture-v2')">架构 2.0：生成器—选择器 →</a>
        </div>
      </div>
    </div>

    <div class="rl-flow">
      <div class="rl-flow-head">
        <span>Autoware 2.0.0</span>
        <strong>元仓库固定子仓库版本，通过 .repos 装配工作空间</strong>
      </div>
      <div class="rl-flow-body">
        <div class="rl-flow-node rl-flow-node--meta">
          <span>元仓库</span>
          <strong>autoware @ 2.0.0</strong>
          <code>repositories/*.repos</code>
        </div>
        <div class="rl-flow-arrow" aria-hidden="true">
          <span>→</span>
          <small>vcs import</small>
        </div>
        <div class="rl-flow-repos">
          <div class="rl-flow-node rl-flow-node--core">
            <span>Core</span>
            <strong>autoware_core</strong>
            <code>1.10.0</code>
          </div>
          <div class="rl-flow-node rl-flow-node--universe">
            <span>Universe · 依赖 Core</span>
            <strong>autoware_universe</strong>
            <code>0.53.1</code>
          </div>
          <div class="rl-flow-node rl-flow-node--launch">
            <span>Launcher</span>
            <strong>autoware_launch</strong>
            <code>0.53.0</code>
          </div>
        </div>
      </div>
      <div class="rl-flow-notes">
        <span><strong>依赖方向</strong>：autoware_universe → autoware_core（单向）</span>
        <span><code>tools.repos</code> → autoware_tools</span>
        <span><code>simulator.repos</code> → scenario_simulator_v2</span>
        <span><code>autoware-index.repos</code> ← Index / aw-index-cli（本地生成）</span>
      </div>
      <p class="rl-flow-foot">
        Core 永不反向依赖 Universe；常规源码安装不需要 Index；2.0.0 尚无独立 CUDA 层，共享 GPU 基础包随 Universe 构建。
      </p>
    </div>
  </div>
</template>

<style scoped>
.rl-wrap {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin: 18px 0 16px;
}

.rl-explorer {
  display: grid;
  grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
  gap: 16px;
  align-items: start;
}

.rl-left {
  min-width: 0;
}

.rl-layers {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.rl-tab {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-width: 0;
  padding: 11px 12px;
  border: 1px solid var(--vp-c-divider);
  border-left: 4px solid var(--rl-color);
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

.rl-tab--universe {
  margin-left: 16px;
  width: calc(100% - 16px);
}

.rl-tab--core {
  margin-left: 32px;
  width: calc(100% - 32px);
}

.rl-tab:hover {
  border-color: var(--rl-color);
  transform: translateX(2px);
}

.rl-tab:focus-visible {
  outline: 2px solid var(--rl-color);
  outline-offset: 2px;
}

.rl-tab.is-active {
  border-color: var(--rl-color);
  background: color-mix(in srgb, var(--rl-color) 10%, var(--vp-c-bg));
  box-shadow: 0 12px 26px -22px var(--rl-color);
}

.rl-tab-index {
  flex-shrink: 0;
  color: var(--rl-color);
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  font-weight: 700;
}

.rl-tab-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.rl-tab-title {
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  font-weight: 700;
  line-height: 1.4;
}

.rl-tab-badge {
  color: var(--vp-c-text-3);
  font-size: 11px;
  line-height: 1.45;
}

.rl-tab-arrow {
  flex-shrink: 0;
  color: var(--vp-c-text-3);
  font-size: 13px;
  transition:
    transform 0.2s,
    color 0.2s;
}

.rl-tab:hover .rl-tab-arrow,
.rl-tab.is-active .rl-tab-arrow {
  color: var(--rl-color);
  transform: translateX(2px);
}

.rl-hint {
  margin: 9px 0 0;
  color: var(--vp-c-text-3);
  font-size: 11px;
  line-height: 1.6;
}

.rl-detail {
  min-width: 0;
  padding: 18px;
  border: 1px solid var(--vp-c-divider);
  border-top: 3px solid var(--rl-color);
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
}

.rl-detail:focus-visible {
  outline: 2px solid var(--rl-color);
  outline-offset: 2px;
}

.rl-detail-head {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.rl-badge {
  display: inline-flex;
  align-self: flex-start;
  align-items: center;
  height: 21px;
  padding: 0 8px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--rl-color) 14%, transparent);
  color: var(--rl-color);
  font-size: 10.5px;
  font-weight: 650;
}

.rl-detail h3 {
  margin: 0;
  padding: 0;
  border: 0;
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 17px;
  font-weight: 750;
  line-height: 1.35;
}

.rl-summary {
  margin: 10px 0 0;
  color: var(--vp-c-text-2);
  font-size: 13px;
  line-height: 1.75;
}

.rl-dependency {
  margin: 10px 0 0;
  padding: 9px 11px;
  border: 1px dashed color-mix(in srgb, var(--rl-color) 55%, var(--vp-c-divider));
  border-radius: 10px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  line-height: 1.65;
}

.rl-dependency strong {
  color: var(--rl-color);
}

.rl-items {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
}

.rl-items li {
  min-width: 0;
  padding: 8px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 9px;
  background: var(--vp-c-bg);
}

.rl-item-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px 10px;
}

.rl-item-head code {
  padding: 0;
  background: transparent;
  color: var(--vp-c-text-1);
  font-size: 11.5px;
  font-weight: 650;
  overflow-wrap: anywhere;
}

.rl-item-head span {
  flex-shrink: 0;
  padding: 2px 6px;
  border-radius: 999px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
  font-size: 9.5px;
  font-weight: 650;
}

.rl-items li p {
  margin: 4px 0 0;
  color: var(--vp-c-text-3);
  font-size: 11px;
  line-height: 1.55;
}

.rl-points {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin: 11px 0 0;
  padding: 0;
  list-style: none;
}

.rl-points li {
  position: relative;
  padding-left: 14px;
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  line-height: 1.62;
}

.rl-points li::before {
  position: absolute;
  top: 0.64em;
  left: 2px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--rl-color);
  content: '';
}

.rl-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
  margin-top: 12px;
}

.rl-actions a {
  color: var(--vp-c-brand-1);
  font-size: 12px;
  font-weight: 650;
  text-decoration: none;
}

.rl-actions a:hover {
  text-decoration: underline;
}

.rl-flow {
  min-width: 0;
  padding: 14px 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background:
    linear-gradient(120deg, rgba(63, 46, 227, 0.06), transparent 58%),
    var(--vp-c-bg-soft);
}

.rl-flow-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px 10px;
}

.rl-flow-head span {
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

.rl-flow-head strong {
  color: var(--vp-c-text-1);
  font-size: 12.5px;
  font-weight: 700;
}

.rl-flow-body {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 11px;
}

.rl-flow-node {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: 9px 11px;
  border: 1px solid var(--vp-c-divider);
  border-left: 3px solid var(--vp-c-brand-1);
  border-radius: 10px;
  background: var(--vp-c-bg);
}

.rl-flow-node span {
  color: var(--vp-c-text-3);
  font-size: 10px;
  font-weight: 650;
}

.rl-flow-node strong {
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  line-height: 1.4;
}

.rl-flow-node code {
  padding: 0;
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 10.5px;
  line-height: 1.4;
}

.rl-flow-node--meta {
  flex: 1 1 170px;
}

.rl-flow-node--core {
  border-left-color: #3f2ee3;
}

.rl-flow-node--universe {
  border-left-color: #0891b2;
}

.rl-flow-node--launch {
  border-left-color: #d97706;
}

.rl-flow-arrow {
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  align-items: center;
  color: var(--vp-c-text-3);
  line-height: 1.3;
}

.rl-flow-arrow span {
  font-size: 17px;
  font-weight: 700;
}

.rl-flow-arrow small {
  font-size: 9.5px;
  white-space: nowrap;
}

.rl-flow-repos {
  display: grid;
  flex: 1.4 1 360px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  min-width: 0;
}

.rl-flow-notes {
  display: flex;
  flex-wrap: wrap;
  gap: 5px 7px;
  margin-top: 10px;
}

.rl-flow-notes span {
  padding: 4px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 10.5px;
  line-height: 1.45;
}

.rl-flow-notes code {
  font-size: 0.92em;
}

.rl-flow-foot {
  margin: 9px 0 0;
  color: var(--vp-c-text-3);
  font-size: 11px;
  line-height: 1.6;
}

@media (max-width: 900px) {
  .rl-explorer {
    grid-template-columns: 1fr;
  }

  .rl-flow-body {
    flex-direction: column;
    align-items: stretch;
  }

  .rl-flow-arrow {
    flex-direction: row;
    justify-content: center;
    gap: 6px;
  }

  .rl-flow-arrow span {
    transform: rotate(90deg);
  }

  .rl-flow-node--meta {
    flex-basis: auto;
  }

  .rl-flow-repos {
    grid-template-columns: 1fr;
    flex-basis: auto;
  }
}

@media (max-width: 560px) {
  .rl-tab {
    padding: 10px;
  }

  .rl-tab--universe {
    margin-left: 10px;
    width: calc(100% - 10px);
  }

  .rl-tab--core {
    margin-left: 20px;
    width: calc(100% - 20px);
  }

  .rl-detail {
    padding: 15px;
  }

  .rl-detail h3 {
    font-size: 15.5px;
  }

  .rl-summary {
    font-size: 12.5px;
  }

  .rl-flow {
    padding: 12px;
  }

  .rl-flow-head strong {
    font-size: 12px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .rl-tab,
  .rl-tab-arrow {
    transition: none;
  }
}
</style>
