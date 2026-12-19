<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { withBase } from 'vitepress'
import { publishedRoutes } from '../../data/published'
import {
  categories,
  categoryMap,
  edges,
  pageMap,
  pages,
  type CategoryId,
  type PageEdge,
  type PageNode
} from '../../data/topology'

interface Point {
  x: number
  y: number
}

const WIDTH = 1050
const HEIGHT = 900
const COL_GAP = 136
const PAD_X = WIDTH / 2 - 3 * COL_GAP
const NODE_W = 150
const NODE_H = 58
const MIN_ZOOM = 0.55
const MAX_ZOOM = 2

function buildPositions(): Record<string, Point> {
  const result: Record<string, Point> = {}
  categories.forEach((category, columnIndex) => {
    const list = pages.filter((page) => page.category === category.id)
    const x = PAD_X + columnIndex * COL_GAP
    const top = 158
    const bottom = HEIGHT - 64
    list.forEach((page, rowIndex) => {
      const y =
        list.length === 1
          ? (top + bottom) / 2
          : top + (rowIndex * (bottom - top)) / (list.length - 1)
      result[page.id] = { x, y }
    })
  })
  return result
}

function wrapLabel(label: string): string[] {
  const max = 11
  if (label.length <= max) return [label]
  const breakChars = ['：', '，', '、', '/', ' ', '（']
  let breakAt = -1
  for (let i = 4; i <= max && i < label.length; i++) {
    const ch = label[i - 1]
    if (breakChars.includes(ch)) breakAt = ch === '（' ? i - 1 : i
  }
  if (breakAt > 0) {
    const first = label.slice(0, breakAt)
    const second = label.slice(breakAt)
    return [first, second.length > max + 2 ? `${second.slice(0, max + 1)}…` : second]
  }
  const second = label.slice(max)
  return [label.slice(0, max), second.length > max ? `${second.slice(0, max - 1)}…` : second]
}

const svgEl = ref<SVGSVGElement | null>(null)
const positions = ref<Record<string, Point>>(buildPositions())
const zoom = ref(1)
const pan = reactive({ x: 0, y: 0 })
const query = ref('')
const selectedCategory = ref<CategoryId | 'all'>('all')
const hoverId = ref<string | null>(null)
const viewMode = ref<'graph' | 'list'>('graph')

const categoryMeta = computed(() =>
  categories.map((category, columnIndex) => ({
    ...category,
    x: PAD_X + columnIndex * COL_GAP,
    count: pages.filter((page) => page.category === category.id).length
  }))
)

const labels = computed<Record<string, string[]>>(() =>
  Object.fromEntries(pages.map((page) => [page.id, wrapLabel(page.label)]))
)

function matches(page: PageNode): boolean {
  if (selectedCategory.value !== 'all' && page.category !== selectedCategory.value) return false
  const q = query.value.trim().toLowerCase()
  if (!q) return true
  return `${page.pageId} ${page.label} ${page.en} ${page.summary} ${page.to} ${page.keyPoints.join(' ')}`
    .toLowerCase()
    .includes(q)
}

const filteredPages = computed(() => pages.filter(matches))
const filteredIds = computed(() => new Set(filteredPages.value.map((page) => page.id)))

const listGroups = computed(() =>
  categories
    .filter((category) => selectedCategory.value === 'all' || category.id === selectedCategory.value)
    .map((category) => ({
      ...category,
      items: filteredPages.value.filter((page) => page.category === category.id)
    }))
    .filter((group) => group.items.length > 0)
)

const activeNode = computed<PageNode | null>(() =>
  hoverId.value ? (pageMap[hoverId.value] ?? null) : null
)

const activeNeighbors = computed(() => {
  const pre: PageNode[] = []
  const next: PageNode[] = []
  if (!hoverId.value) return { pre, next }
  for (const edge of edges) {
    if (edge.to === hoverId.value) {
      const page = pageMap[edge.from]
      if (page) pre.push(page)
    }
    if (edge.from === hoverId.value) {
      const page = pageMap[edge.to]
      if (page) next.push(page)
    }
  }
  return { pre, next }
})

const neighborIds = computed(() => {
  const ids = new Set<string>()
  if (!hoverId.value) return ids
  ids.add(hoverId.value)
  for (const edge of edges) {
    if (edge.from === hoverId.value) ids.add(edge.to)
    if (edge.to === hoverId.value) ids.add(edge.from)
  }
  return ids
})

function nodeDimmed(page: PageNode): boolean {
  if (!filteredIds.value.has(page.id)) return true
  if (hoverId.value && !neighborIds.value.has(page.id)) return true
  return false
}

function edgeHighlighted(edge: PageEdge): boolean {
  return Boolean(hoverId.value && (edge.from === hoverId.value || edge.to === hoverId.value))
}

function edgeDimmed(edge: PageEdge): boolean {
  if (!filteredIds.value.has(edge.from) || !filteredIds.value.has(edge.to)) return true
  if (hoverId.value && !edgeHighlighted(edge)) return true
  return false
}

function edgePath(edge: PageEdge): string {
  const from = positions.value[edge.from]
  const to = positions.value[edge.to]
  if (!from || !to) return ''
  if (Math.abs(from.x - to.x) < 1) {
    const side = 14
    return `M ${from.x + side} ${from.y} C ${from.x + 36} ${from.y}, ${to.x + 36} ${to.y}, ${to.x + side} ${to.y}`
  }
  const dx = Math.max(34, Math.abs(to.x - from.x) * 0.45)
  const direction = to.x >= from.x ? 1 : -1
  return `M ${from.x} ${from.y} C ${from.x + dx * direction} ${from.y}, ${to.x - dx * direction} ${to.y}, ${to.x} ${to.y}`
}

function isPublished(page: PageNode): boolean {
  return publishedRoutes.has(page.to)
}

const pendingCount = computed(() => pages.filter((page) => !isPublished(page)).length)

function go(page: PageNode) {
  if (!isPublished(page)) return
  if (typeof window !== 'undefined') {
    window.location.href = withBase(page.to)
  }
}

function setZoom(next: number) {
  const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, next))
  const cx = WIDTH / 2
  const cy = HEIGHT / 2
  const worldX = (cx - pan.x) / zoom.value
  const worldY = (cy - pan.y) / zoom.value
  zoom.value = clamped
  pan.x = cx - worldX * clamped
  pan.y = cy - worldY * clamped
}

function resetView() {
  positions.value = buildPositions()
  zoom.value = 1
  pan.x = 0
  pan.y = 0
}

function setCategory(id: CategoryId | 'all') {
  selectedCategory.value = id
}

interface DragState {
  mode: 'none' | 'pan' | 'node'
  id: string | null
  startClientX: number
  startClientY: number
  lastClientX: number
  lastClientY: number
  startLocalX: number
  startLocalY: number
  nodeStartX: number
  nodeStartY: number
  moved: boolean
}

const drag: DragState = {
  mode: 'none',
  id: null,
  startClientX: 0,
  startClientY: 0,
  lastClientX: 0,
  lastClientY: 0,
  startLocalX: 0,
  startLocalY: 0,
  nodeStartX: 0,
  nodeStartY: 0,
  moved: false
}

function clientToViewBox(clientX: number, clientY: number): Point {
  const rect = svgEl.value?.getBoundingClientRect()
  if (!rect || rect.width === 0 || rect.height === 0) return { x: 0, y: 0 }
  return {
    x: ((clientX - rect.left) / rect.width) * WIDTH,
    y: ((clientY - rect.top) / rect.height) * HEIGHT
  }
}

function clientToWorld(clientX: number, clientY: number): Point {
  const view = clientToViewBox(clientX, clientY)
  return {
    x: (view.x - pan.x) / zoom.value,
    y: (view.y - pan.y) / zoom.value
  }
}

function onSvgPointerDown(event: PointerEvent) {
  if (event.button !== 0 && event.pointerType === 'mouse') return
  drag.mode = 'pan'
  drag.id = null
  drag.lastClientX = event.clientX
  drag.lastClientY = event.clientY
  drag.moved = false
  hoverId.value = null
}

function onNodePointerDown(event: PointerEvent, page: PageNode) {
  if (event.button !== 0 && event.pointerType === 'mouse') return
  event.stopPropagation()
  const world = clientToWorld(event.clientX, event.clientY)
  const start = positions.value[page.id]
  drag.mode = 'node'
  drag.id = page.id
  drag.startClientX = event.clientX
  drag.startClientY = event.clientY
  drag.lastClientX = event.clientX
  drag.lastClientY = event.clientY
  drag.startLocalX = world.x
  drag.startLocalY = world.y
  drag.nodeStartX = start.x
  drag.nodeStartY = start.y
  drag.moved = false
  hoverId.value = page.id
}

function onPointerMove(event: PointerEvent) {
  if (drag.mode === 'none') return
  if (drag.mode === 'pan') {
    const view = clientToViewBox(event.clientX, event.clientY)
    const prev = clientToViewBox(drag.lastClientX, drag.lastClientY)
    pan.x += view.x - prev.x
    pan.y += view.y - prev.y
    drag.lastClientX = event.clientX
    drag.lastClientY = event.clientY
    return
  }
  const dxScreen = event.clientX - drag.startClientX
  const dyScreen = event.clientY - drag.startClientY
  if (Math.hypot(dxScreen, dyScreen) > 4) drag.moved = true
  if (!drag.moved || !drag.id) return
  const world = clientToWorld(event.clientX, event.clientY)
  const nextX = drag.nodeStartX + (world.x - drag.startLocalX)
  const nextY = drag.nodeStartY + (world.y - drag.startLocalY)
  positions.value = {
    ...positions.value,
    [drag.id]: { x: nextX, y: nextY }
  }
}

function onPointerUp() {
  if (drag.mode === 'node' && drag.id && !drag.moved) {
    const page = pageMap[drag.id]
    if (page && isPublished(page)) go(page)
  }
  drag.mode = 'none'
  drag.id = null
  drag.moved = false
}

function onWheel(event: WheelEvent) {
  const factor = event.deltaY < 0 ? 1.1 : 0.9
  setZoom(zoom.value * factor)
}

onMounted(() => {
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('pointerup', onPointerUp)
  window.addEventListener('pointercancel', onPointerUp)
  if (window.innerWidth <= 860) {
    viewMode.value = 'list'
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
  window.removeEventListener('pointercancel', onPointerUp)
})
</script>

<template>
  <div class="kg-wrap">
    <div class="kg-toolbar">
      <div class="kg-search">
        <span class="kg-search-icon" aria-hidden="true">⌕</span>
        <input
          v-model="query"
          type="search"
          placeholder="搜索节点，例如：Lanelet2、Docker、AWSIM、MRM…"
          aria-label="搜索知识图谱节点"
        />
      </div>
      <div class="kg-chips" role="group" aria-label="按方向筛选节点">
        <button
          type="button"
          class="kg-chip"
          :class="{ 'is-on': selectedCategory === 'all' }"
          @click="setCategory('all')"
        >
          全部
        </button>
        <button
          v-for="category in categories"
          :key="category.id"
          type="button"
          class="kg-chip"
          :class="{ 'is-on': selectedCategory === category.id }"
          :style="{ '--cat-color': category.color }"
          @click="setCategory(category.id)"
        >
          <i />{{ category.label }}
        </button>
      </div>
      <div class="kg-view" role="group" aria-label="切换图谱或列表视图">
        <button
          type="button"
          class="kg-view-btn"
          :class="{ 'is-on': viewMode === 'graph' }"
          @click="viewMode = 'graph'"
        >
          图谱视图
        </button>
        <button
          type="button"
          class="kg-view-btn"
          :class="{ 'is-on': viewMode === 'list' }"
          @click="viewMode = 'list'"
        >
          列表视图
        </button>
      </div>
    </div>

    <div class="kg-status">
      <span>
        共 <strong>{{ filteredPages.length }}</strong> / {{ pages.length }} 个节点 ·
        {{ categories.length }} 个方向
      </span>
      <span v-if="viewMode === 'graph'" class="kg-hint">
        拖拽节点或空白平移 · 滚轮或按钮缩放 · 点击跳转
      </span>
      <div v-if="viewMode === 'graph'" class="kg-zoom" role="group" aria-label="图谱缩放控制">
        <button type="button" title="放大" @click="setZoom(zoom + 0.15)">＋</button>
        <button type="button" title="缩小" @click="setZoom(zoom - 0.15)">－</button>
        <button type="button" title="重置视图" @click="resetView">重置</button>
      </div>
    </div>

    <div v-if="viewMode === 'graph'" class="kg-graph">
      <svg
        ref="svgEl"
        class="kg-svg"
        :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Autoware 知识图谱：按方向排列的页面节点与前置依赖"
        @pointerdown="onSvgPointerDown"
        @wheel.prevent="onWheel"
      >
        <g :transform="`translate(${pan.x} ${pan.y}) scale(${zoom})`">
          <g class="kg-headers" aria-hidden="true">
            <g v-for="category in categoryMeta" :key="category.id">
              <circle :cx="category.x - 42" cy="64" r="4.5" :fill="category.color" />
              <text
                :x="category.x"
                y="69"
                text-anchor="middle"
                class="kg-col-label"
                :fill="category.color"
              >
                {{ category.label }}
              </text>
              <text :x="category.x" y="90" text-anchor="middle" class="kg-col-count">
                {{ category.count }} 个节点
              </text>
            </g>
          </g>

          <g class="kg-edges" aria-hidden="true">
            <path
              v-for="edge in edges"
              :key="`${edge.from}->${edge.to}`"
              :d="edgePath(edge)"
              class="kg-edge"
              :class="{
                'is-active': edgeHighlighted(edge),
                'is-dim': edgeDimmed(edge)
              }"
            />
          </g>

          <g class="kg-nodes">
            <g
              v-for="page in pages"
              :key="page.id"
              class="kg-node"
              :class="{
                'is-active': hoverId === page.id,
                'is-dim': nodeDimmed(page),
                'is-pending': !isPublished(page)
              }"
              :transform="`translate(${positions[page.id].x} ${positions[page.id].y})`"
              :style="{
                '--node-color': categoryMap[page.category].color,
                '--node-soft': categoryMap[page.category].soft
              }"
              tabindex="0"
              role="link"
              :aria-label="isPublished(page) ? `${page.pageId} ${page.label}：打开页面` : `${page.pageId} ${page.label}：页面待发布`"
              @pointerdown.stop="onNodePointerDown($event, page)"
              @mouseenter="hoverId = page.id"
              @mouseleave="hoverId = null"
              @focus="hoverId = page.id"
              @blur="hoverId = null"
              @keydown.enter.prevent="isPublished(page) && go(page)"
              @keydown.space.prevent="isPublished(page) && go(page)"
            >
              <rect
                :x="-NODE_W / 2"
                :y="-NODE_H / 2"
                :width="NODE_W"
                :height="NODE_H"
                rx="12"
                class="kg-node-box"
              />
              <text :x="-NODE_W / 2 + 10" :y="-NODE_H / 2 + 15" class="kg-node-id">
                {{ page.pageId }}
              </text>
              <text
                v-if="!isPublished(page)"
                :x="NODE_W / 2 - 8"
                :y="-NODE_H / 2 + 15"
                text-anchor="end"
                class="kg-node-pending"
              >
                待发布
              </text>
              <text text-anchor="middle" class="kg-node-label">
                <tspan
                  v-for="(line, lineIndex) in labels[page.id]"
                  :key="lineIndex"
                  x="0"
                  :y="
                    labels[page.id].length === 1
                      ? 7
                      : lineIndex === 0
                        ? -1
                        : 12
                  "
                >
                  {{ line }}
                </tspan>
              </text>
            </g>
          </g>
        </g>
      </svg>

      <div
        v-if="filteredPages.length === 0"
        class="kg-empty kg-empty-graph"
      >
        没有匹配的节点，换个关键词或方向试试。
      </div>

      <div class="kg-detail" aria-live="polite">
        <template v-if="activeNode">
          <div class="kg-detail-head">
            <span
              class="kg-detail-id"
              :style="{ '--node-color': categoryMap[activeNode.category].color }"
            >
              {{ activeNode.pageId }} · {{ categoryMap[activeNode.category].label }}
            </span>
            <strong>{{ activeNode.label }}</strong>
          </div>
          <p>{{ activeNode.summary }}</p>
          <div
            v-if="activeNeighbors.pre.length || activeNeighbors.next.length"
            class="kg-detail-neighbors"
          >
            <template v-if="activeNeighbors.pre.length">
              <span>前置</span>
              <a
                v-for="page in activeNeighbors.pre"
                :key="`pre-${page.id}`"
                :href="isPublished(page) ? withBase(page.to) : undefined"
              >
                {{ page.pageId }} {{ page.label }}
              </a>
            </template>
            <template v-if="activeNeighbors.next.length">
              <span>后续</span>
              <a
                v-for="page in activeNeighbors.next"
                :key="`next-${page.id}`"
                :href="isPublished(page) ? withBase(page.to) : undefined"
              >
                {{ page.pageId }} {{ page.label }}
              </a>
            </template>
          </div>
          <a v-if="isPublished(activeNode)" :href="withBase(activeNode.to)">打开页面 →</a>
          <span v-else class="kg-detail-pending">该页面将在后续批次发布</span>
        </template>
        <template v-else>
          <p class="kg-detail-hint">
            悬停或聚焦节点查看摘要；节点按方向分列（列内从上到下为页面顺序），连线表示前置依赖。手机端可切换到列表视图浏览。
          </p>
        </template>
      </div>
    </div>

    <div v-else class="kg-list">
      <div v-if="listGroups.length === 0" class="kg-empty">
        没有匹配的节点，换个关键词或方向试试。
      </div>
      <section
        v-for="group in listGroups"
        :key="group.id"
        class="kg-group"
        :style="{ '--cat-color': group.color, '--cat-soft': group.soft }"
      >
        <header class="kg-group-head">
          <span class="kg-dot" />
          <h3>{{ group.label }}</h3>
          <span class="kg-group-en">{{ group.en }}</span>
          <span class="kg-group-count">{{ group.items.length }}</span>
        </header>
        <div class="kg-list-grid">
          <component
            :is="isPublished(page) ? 'a' : 'div'"
            v-for="page in group.items"
            :key="page.id"
            class="kg-card"
            :class="{ 'is-pending': !isPublished(page) }"
            :href="isPublished(page) ? withBase(page.to) : undefined"
          >
            <div class="kg-card-head">
              <span class="kg-card-id">{{ page.pageId }}</span>
              <span class="kg-card-title">{{ page.label }}</span>
              <span class="kg-card-arrow" aria-hidden="true">{{ isPublished(page) ? '→' : '待发布' }}</span>
            </div>
            <p>{{ page.summary }}</p>
          </component>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.kg-wrap {
  margin: 8px 0 24px;
}

.kg-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.kg-search {
  position: relative;
  flex: 1 1 240px;
  min-width: 0;
}

.kg-search-icon {
  position: absolute;
  left: 11px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--vp-c-text-3);
  font-size: 15px;
  pointer-events: none;
}

.kg-search input {
  width: 100%;
  height: 38px;
  padding: 0 12px 0 32px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 13px;
  outline: none;
}

.kg-search input:focus {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 3px var(--vp-c-brand-soft);
}

.kg-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.kg-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 32px;
  padding: 0 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 12px;
  cursor: pointer;
  transition:
    border-color 0.2s,
    color 0.2s,
    background 0.2s;
}

.kg-chip i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--cat-color, var(--vp-c-text-3));
}

.kg-chip:hover {
  border-color: var(--cat-color, var(--vp-c-brand-1));
  color: var(--vp-c-text-1);
}

.kg-chip.is-on {
  border-color: var(--cat-color, var(--vp-c-brand-1));
  background: color-mix(in srgb, var(--cat-color, var(--vp-c-brand-1)) 12%, transparent);
  color: var(--vp-c-text-1);
  font-weight: 650;
}

.kg-view {
  display: inline-flex;
  padding: 3px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.kg-view-btn {
  height: 28px;
  padding: 0 10px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 12px;
  cursor: pointer;
}

.kg-view-btn.is-on {
  background: var(--vp-c-brand-1);
  color: #fff;
  font-weight: 650;
}

.kg-status {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 12px;
  margin: 10px 0 8px;
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.kg-status strong {
  color: var(--vp-c-brand-1);
}

.kg-hint {
  color: var(--vp-c-text-3);
}

.kg-graph {
  position: relative;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background:
    radial-gradient(circle at 50% 0%, rgba(63, 46, 227, 0.06), transparent 60%),
    var(--vp-c-bg-soft);
  overflow: hidden;
}

.kg-zoom {
  display: flex;
  gap: 4px;
  padding: 3px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 9px;
  background: var(--vp-c-bg);
}

.kg-zoom button {
  min-width: 30px;
  height: 26px;
  padding: 0 8px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 12px;
  cursor: pointer;
}

.kg-zoom button:hover {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}

.kg-svg {
  display: block;
  width: 100%;
  height: auto;
  touch-action: none;
  user-select: none;
  cursor: grab;
}

.kg-svg:active {
  cursor: grabbing;
}

.kg-col-label {
  font-size: 13px;
  font-weight: 750;
}

.kg-col-count {
  font-size: 10px;
  fill: var(--vp-c-text-3);
}

.kg-edge {
  fill: none;
  stroke: var(--vp-c-divider);
  stroke-width: 1.4;
  opacity: 0.75;
  transition:
    opacity 0.2s,
    stroke 0.2s,
    stroke-width 0.2s;
}

.kg-edge.is-active {
  stroke: var(--vp-c-brand-1);
  stroke-width: 2.2;
  opacity: 1;
}

.kg-edge.is-dim {
  opacity: 0.12;
}

.kg-node {
  cursor: pointer;
  outline: none;
  transition: opacity 0.2s;
}

.kg-node.is-dim {
  opacity: 0.18;
}

.kg-node-box {
  fill: var(--node-soft);
  stroke: var(--node-color);
  stroke-width: 1.2;
  rx: 12;
  transition:
    stroke-width 0.2s,
    filter 0.2s;
}

.kg-node:hover .kg-node-box,
.kg-node.is-active .kg-node-box,
.kg-node:focus-visible .kg-node-box {
  stroke-width: 2.4;
  filter: drop-shadow(0 4px 10px rgba(0, 0, 0, 0.16));
}

.kg-node-id {
  font-family: var(--vp-font-family-mono);
  font-size: 9px;
  font-weight: 700;
  fill: var(--node-color);
}

.kg-node-label {
  font-size: 11.5px;
  font-weight: 650;
  fill: var(--vp-c-text-1);
  pointer-events: none;
}

.kg-detail {
  margin: 0 10px 10px;
  padding: 12px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg);
  min-height: 66px;
}

.kg-detail-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px;
}

.kg-detail-id {
  font-size: 10.5px;
  font-weight: 700;
  color: var(--node-color, var(--vp-c-brand-1));
}

.kg-detail-head strong {
  font-size: 14px;
  color: var(--vp-c-text-1);
}

.kg-detail p {
  margin: 5px 0 6px;
  font-size: 12px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.kg-detail a {
  font-size: 12px;
  font-weight: 650;
  color: var(--vp-c-brand-1);
  text-decoration: none;
}

.kg-detail a:hover {
  text-decoration: underline;
}

.kg-detail-hint {
  margin: 0 !important;
  color: var(--vp-c-text-3) !important;
}

.kg-list-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.kg-group {
  margin-top: 14px;
}

.kg-group-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  margin-bottom: 8px;
}

.kg-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--cat-color);
}

.kg-group-head h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 750;
  color: var(--vp-c-text-1);
}

.kg-group-en {
  font-size: 11px;
  color: var(--vp-c-text-3);
}

.kg-group-count {
  display: inline-flex;
  align-items: center;
  height: 19px;
  padding: 0 7px;
  border-radius: 999px;
  background: var(--cat-soft);
  color: var(--cat-color);
  font-size: 10.5px;
  font-weight: 700;
}

.kg-card {
  display: block;
  padding: 11px 12px;
  border: 1px solid var(--vp-c-divider);
  border-left: 3px solid var(--cat-color);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
  text-decoration: none;
  transition:
    border-color 0.2s,
    transform 0.2s;
  min-width: 0;
}

.kg-card:hover {
  border-color: var(--cat-color);
  transform: translateY(-1px);
}

.kg-card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px;
}

.kg-card-id {
  font-family: var(--vp-font-family-mono);
  font-size: 10px;
  font-weight: 700;
  color: var(--cat-color);
}

.kg-card-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.kg-card-arrow {
  margin-left: auto;
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.kg-card p {
  margin: 6px 0 0;
  font-size: 12px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.kg-empty {
  padding: 22px;
  border: 1px dashed var(--vp-c-divider);
  border-radius: 12px;
  text-align: center;
  color: var(--vp-c-text-3);
  font-size: 13px;
}

@media (max-width: 860px) {
  .kg-list-grid {
    grid-template-columns: 1fr;
  }

  .kg-view {
    width: 100%;
  }

  .kg-view-btn {
    flex: 1;
    height: 32px;
  }

  .kg-chip {
    height: 34px;
  }

  .kg-search input {
    height: 40px;
    font-size: 14px;
  }
}

@media (max-width: 560px) {
  .kg-zoom button {
    min-width: 34px;
    height: 32px;
  }

  .kg-status {
    justify-content: flex-start;
  }
}
</style>

<style scoped>
.kg-node.is-pending {
  cursor: default;
  opacity: 0.72;
}

.kg-node.is-pending .kg-node-box {
  stroke-dasharray: 5 4;
}

.kg-node-pending {
  fill: var(--vp-c-text-3);
  font-size: 9px;
  font-weight: 600;
}

.kg-detail-pending {
  display: inline-flex;
  padding: 4px 9px;
  border: 1px dashed var(--vp-c-divider);
  border-radius: 999px;
  color: var(--vp-c-text-3);
  font-size: 12px;
}

.kg-card.is-pending {
  cursor: default;
  opacity: 0.72;
}

.kg-card.is-pending:hover {
  transform: none;
  border-color: var(--vp-c-divider);
}

.kg-detail-neighbors {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 6px;
  margin: 4px 0 7px;
  font-size: 11px;
}

.kg-detail-neighbors > span {
  font-weight: 700;
  color: var(--vp-c-text-3);
}

.kg-detail-neighbors a {
  display: inline-flex;
  padding: 2px 6px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 10.5px;
  font-weight: 500;
}

.kg-detail-neighbors a:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  text-decoration: none;
}

.kg-empty-graph {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  z-index: 2;
  padding: 12px 16px;
  border: 1px dashed var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
}
</style>
