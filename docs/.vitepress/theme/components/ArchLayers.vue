<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { withBase } from 'vitepress'

import { layers, type Layer, type LayerId } from '../../data/stacks'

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
