<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import { layers, type LayerId } from '../../data/stacks'

const props = withDefaults(
  defineProps<{
    initial?: LayerId
  }>(),
  { initial: 'planning' }
)

const order: LayerId[] = layers.map((layer) => layer.id)
const isLayerId = (id: string): id is LayerId => order.includes(id as LayerId)
const layerMap = Object.fromEntries(layers.map((layer) => [layer.id, layer])) as Record<
  LayerId,
  (typeof layers)[number]
>

const envLayers = layers.filter(
  (layer) => layer.group === 'environment' && layer.id !== 'sensing'
)

const activeId = ref<LayerId>(isLayerId(props.initial) ? props.initial : 'planning')
const active = computed(() => layerMap[activeId.value] ?? layerMap.planning)
const activeNumber = computed(() => String(order.indexOf(activeId.value) + 1).padStart(2, '0'))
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

const onKeydown = (event: KeyboardEvent, id: LayerId) => {
  const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End']
  if (!keys.includes(event.key)) return

  event.preventDefault()
  const index = order.indexOf(id)
  let next = index

  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
    next = (index + 1) % order.length
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
    next = (index - 1 + order.length) % order.length
  } else if (event.key === 'Home') {
    next = 0
  } else if (event.key === 'End') {
    next = order.length - 1
  }

  activeId.value = order[next]
  nextTick(() => {
    const tabs = listRef.value?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
    tabs?.[next]?.focus()
  })
}
</script>

<template>
  <div ref="listRef" class="cf-wrap">
    <div class="cf-map" role="tablist" aria-label="Autoware 七栈数据流">
      <button
        :id="`cf-tab-${layerMap.sensing.id}`"
        :data-layer="layerMap.sensing.id"
        type="button"
        class="cf-node"
        :class="{ 'is-active': activeId === layerMap.sensing.id }"
        :style="{ '--cf-color': layerMap.sensing.color }"
        role="tab"
        :aria-selected="activeId === layerMap.sensing.id"
        aria-controls="cf-panel"
        :tabindex="activeId === layerMap.sensing.id ? 0 : -1"
        @click="selectLayer(layerMap.sensing.id)"
        @keydown="onKeydown($event, layerMap.sensing.id)"
      >
        <span class="cf-node-no">01</span>
        <strong>{{ layerMap.sensing.name }}</strong>
        <span class="cf-node-en">{{ layerMap.sensing.en }}</span>
      </button>

      <div class="cf-arrow" aria-hidden="true">→</div>

      <div class="cf-group" role="presentation">
        <span class="cf-group-label">环境组件 · 并行</span>
        <button
          v-for="layer in envLayers"
          :id="`cf-tab-${layer.id}`"
          :key="layer.id"
          :data-layer="layer.id"
          type="button"
          class="cf-node cf-node--group"
          :class="{ 'is-active': activeId === layer.id }"
          :style="{ '--cf-color': layer.color }"
          role="tab"
          :aria-selected="activeId === layer.id"
          aria-controls="cf-panel"
          :tabindex="activeId === layer.id ? 0 : -1"
          @click="selectLayer(layer.id)"
          @keydown="onKeydown($event, layer.id)"
        >
          <span class="cf-node-no">{{ String(order.indexOf(layer.id) + 1).padStart(2, '0') }}</span>
          <strong>{{ layer.name }}</strong>
          <span class="cf-node-en">{{ layer.en }}</span>
        </button>
      </div>

      <div class="cf-arrow" aria-hidden="true">→</div>

      <button
        :id="`cf-tab-${layerMap.planning.id}`"
        :data-layer="layerMap.planning.id"
        type="button"
        class="cf-node"
        :class="{ 'is-active': activeId === layerMap.planning.id }"
        :style="{ '--cf-color': layerMap.planning.color }"
        role="tab"
        :aria-selected="activeId === layerMap.planning.id"
        aria-controls="cf-panel"
        :tabindex="activeId === layerMap.planning.id ? 0 : -1"
        @click="selectLayer(layerMap.planning.id)"
        @keydown="onKeydown($event, layerMap.planning.id)"
      >
        <span class="cf-node-no">05</span>
        <strong>{{ layerMap.planning.name }}</strong>
        <span class="cf-node-en">{{ layerMap.planning.en }}</span>
      </button>

      <div class="cf-arrow" aria-hidden="true">→</div>

      <button
        :id="`cf-tab-${layerMap.control.id}`"
        :data-layer="layerMap.control.id"
        type="button"
        class="cf-node"
        :class="{ 'is-active': activeId === layerMap.control.id }"
        :style="{ '--cf-color': layerMap.control.color }"
        role="tab"
        :aria-selected="activeId === layerMap.control.id"
        aria-controls="cf-panel"
        :tabindex="activeId === layerMap.control.id ? 0 : -1"
        @click="selectLayer(layerMap.control.id)"
        @keydown="onKeydown($event, layerMap.control.id)"
      >
        <span class="cf-node-no">06</span>
        <strong>{{ layerMap.control.name }}</strong>
        <span class="cf-node-en">{{ layerMap.control.en }}</span>
      </button>

      <div class="cf-arrow" aria-hidden="true">→</div>

      <button
        :id="`cf-tab-${layerMap.vehicle.id}`"
        :data-layer="layerMap.vehicle.id"
        type="button"
        class="cf-node"
        :class="{ 'is-active': activeId === layerMap.vehicle.id }"
        :style="{ '--cf-color': layerMap.vehicle.color }"
        role="tab"
        :aria-selected="activeId === layerMap.vehicle.id"
        aria-controls="cf-panel"
        :tabindex="activeId === layerMap.vehicle.id ? 0 : -1"
        @click="selectLayer(layerMap.vehicle.id)"
        @keydown="onKeydown($event, layerMap.vehicle.id)"
      >
        <span class="cf-node-no">07</span>
        <strong>{{ layerMap.vehicle.name }}</strong>
        <span class="cf-node-en">{{ layerMap.vehicle.en }}</span>
      </button>
    </div>

    <div
      id="cf-panel"
      class="cf-detail"
      :style="{ '--cf-color': active.color }"
      role="tabpanel"
      :aria-labelledby="`cf-tab-${activeId}`"
      tabindex="0"
    >
      <div class="cf-detail-head">
        <span class="cf-step">第 {{ activeNumber }} 栈 · {{ active.en }}</span>
        <h3>{{ active.name }}</h3>
      </div>
      <p class="cf-summary">{{ active.summary }}</p>

      <div class="cf-io">
        <div class="cf-io-box">
          <span>主要输入</span>
          <p>{{ active.inputs.join(' · ') }}</p>
        </div>
        <div class="cf-io-box">
          <span>主要输出</span>
          <p>{{ active.outputs.join(' · ') }}</p>
        </div>
      </div>

      <ul class="cf-points">
        <li v-for="point in active.points" :key="point">{{ point }}</li>
      </ul>

      <div class="cf-actions">
        <a class="cf-link" :href="withBase(active.page)">{{ active.pageLabel }} →</a>
        <a
          v-for="link in active.related ?? []"
          :key="link.to"
          class="cf-link cf-link--related"
          :href="withBase(link.to)"
        >
          {{ link.label }} →
        </a>
      </div>
    </div>

    <p class="cf-hint">
      点击节点或用方向键切换七栈。数据流为默认配置：Sensing 为三个环境组件提供输入；Map、Localization、Perception
      共同服务 Planning；Control 通过 Vehicle Interface 驱动线控底盘并接收状态反馈。
    </p>
  </div>
</template>

<style scoped>
.cf-wrap {
  margin: 18px 0 16px;
}

.cf-map {
  display: grid;
  grid-template-columns:
    minmax(0, 0.86fr) auto minmax(0, 1.08fr) auto minmax(0, 0.86fr) auto
    minmax(0, 0.86fr) auto minmax(0, 0.86fr);
  gap: 6px;
  align-items: stretch;
  padding: 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
}

.cf-node {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  min-width: 0;
  padding: 10px 8px;
  border: 1px solid var(--vp-c-divider);
  border-top: 3px solid var(--cf-color);
  border-radius: 11px;
  background: var(--vp-c-bg);
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.2s,
    background 0.2s,
    transform 0.2s,
    box-shadow 0.2s;
}

.cf-node:hover {
  border-color: var(--cf-color);
  transform: translateY(-1px);
}

.cf-node:focus-visible {
  outline: 2px solid var(--cf-color);
  outline-offset: 2px;
}

.cf-node.is-active {
  border-color: var(--cf-color);
  background: color-mix(in srgb, var(--cf-color) 10%, var(--vp-c-bg));
  box-shadow: 0 12px 24px -22px var(--cf-color);
}

.cf-node-no {
  color: var(--cf-color);
  font-family: var(--vp-font-family-mono);
  font-size: 9.5px;
  font-weight: 700;
  line-height: 1.3;
}

.cf-node strong {
  color: var(--vp-c-text-1);
  font-size: 12px;
  font-weight: 750;
  line-height: 1.35;
}

.cf-node-en {
  color: var(--vp-c-text-3);
  font-size: 9px;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.cf-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.cf-group-label {
  color: var(--vp-c-text-3);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.04em;
  line-height: 1.4;
  text-align: center;
}

.cf-node--group {
  flex: 1;
  padding: 7px 8px;
}

.cf-node--group strong {
  font-size: 11.5px;
}

.cf-node--group .cf-node-en {
  font-size: 8.5px;
}

.cf-arrow {
  align-self: center;
  color: var(--vp-c-text-3);
  font-size: 15px;
  font-weight: 700;
  text-align: center;
}

.cf-detail {
  margin-top: 10px;
  padding: 17px;
  border: 1px solid var(--vp-c-divider);
  border-top: 3px solid var(--cf-color);
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
}

.cf-detail:focus-visible {
  outline: 2px solid var(--cf-color);
  outline-offset: 2px;
}

.cf-detail-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px 12px;
}

.cf-step {
  color: var(--cf-color);
  font-family: var(--vp-font-family-mono);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.03em;
}

.cf-detail h3 {
  margin: 0;
  padding: 0;
  border: 0;
  color: var(--vp-c-text-1);
  font-size: 19px;
  font-weight: 750;
  line-height: 1.3;
}

.cf-summary {
  margin: 10px 0 0;
  color: var(--vp-c-text-2);
  font-size: 13px;
  line-height: 1.75;
}

.cf-io {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-top: 11px;
}

.cf-io-box {
  min-width: 0;
  padding: 9px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
}

.cf-io-box span {
  display: block;
  color: var(--vp-c-text-3);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.05em;
}

.cf-io-box p {
  margin: 5px 0 0;
  color: var(--vp-c-text-2);
  font-size: 11px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.cf-points {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin: 11px 0 0;
  padding: 0;
  list-style: none;
}

.cf-points li {
  position: relative;
  padding-left: 14px;
  color: var(--vp-c-text-2);
  font-size: 12px;
  line-height: 1.62;
}

.cf-points li::before {
  position: absolute;
  top: 0.64em;
  left: 2px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--cf-color);
  content: '';
}

.cf-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
  margin-top: 11px;
}

.cf-link {
  color: var(--vp-c-brand-1);
  font-size: 12px;
  font-weight: 650;
  text-decoration: none;
}

.cf-link:hover {
  text-decoration: underline;
}

.cf-link--related {
  color: var(--vp-c-text-2);
}

.cf-hint {
  margin: 9px 2px 0;
  color: var(--vp-c-text-3);
  font-size: 11px;
  line-height: 1.6;
}

@media (max-width: 900px) {
  .cf-map {
    grid-template-columns: 1fr;
    padding: 12px;
  }

  .cf-node {
    padding: 9px 11px;
  }

  .cf-node--group {
    padding: 8px 11px;
  }

  .cf-arrow {
    line-height: 1;
    transform: rotate(90deg);
  }

  .cf-group-label {
    text-align: left;
  }
}

@media (max-width: 560px) {
  .cf-detail {
    padding: 14px;
  }

  .cf-detail h3 {
    font-size: 17px;
  }

  .cf-io {
    grid-template-columns: 1fr;
  }

  .cf-summary {
    font-size: 12.5px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cf-node {
    transition: none;
  }
}
</style>
