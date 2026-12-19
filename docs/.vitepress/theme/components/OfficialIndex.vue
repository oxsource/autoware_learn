<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import {
  officialEntries,
  type OfficialEntry,
  type Priority
} from '../../data/official-index'
import { pageMap } from '../../data/topology'

type DirectionFilter = string

const props = withDefaults(
  defineProps<{
    initialDirection?: DirectionFilter
    initialPriority?: Priority | 'all'
  }>(),
  {
    initialDirection: 'all',
    initialPriority: 'all'
  }
)

const priorities: (Priority | 'all')[] = ['all', '必读', '选读', '查阅']

const directions = computed(() => {
  const seen: string[] = []
  for (const entry of officialEntries) {
    if (!seen.includes(entry.direction)) seen.push(entry.direction)
  }
  return seen
})

const directionCounts = computed(() => {
  const counts: Record<string, number> = { all: officialEntries.length }
  for (const entry of officialEntries) {
    counts[entry.direction] = (counts[entry.direction] ?? 0) + 1
  }
  return counts
})

const priorityCounts = computed(() => {
  const counts: Record<string, number> = { all: officialEntries.length }
  for (const p of ['必读', '选读', '查阅'] as Priority[]) {
    counts[p] = officialEntries.filter((entry) => entry.priority === p).length
  }
  return counts
})

const selectedDirection = ref(
  directions.value.includes(props.initialDirection) || props.initialDirection === 'all'
    ? props.initialDirection
    : 'all'
)
const selectedPriority = ref<Priority | 'all'>(
  priorities.includes(props.initialPriority) ? props.initialPriority : 'all'
)
const query = ref('')

function matches(entry: OfficialEntry): boolean {
  if (selectedDirection.value !== 'all' && entry.direction !== selectedDirection.value) return false
  if (selectedPriority.value !== 'all' && entry.priority !== selectedPriority.value) return false
  const q = query.value.trim().toLowerCase()
  if (!q) return true
  return `${entry.direction} ${entry.section} ${entry.url} ${entry.summary} ${entry.pages.join(' ')}`
    .toLowerCase()
    .includes(q)
}

const filtered = computed(() => officialEntries.filter(matches))

watch(
  () => props.initialDirection,
  (value) => {
    if (value === 'all' || directions.value.includes(value)) selectedDirection.value = value
  }
)

watch(
  () => props.initialPriority,
  (value) => {
    if (priorities.includes(value)) selectedPriority.value = value
  }
)

function pageLink(pageId: string) {
  return pageMap[pageId]
}

function reset() {
  selectedDirection.value = 'all'
  selectedPriority.value = 'all'
  query.value = ''
}
</script>

<template>
  <div class="oi">
    <div class="oi-toolbar">
      <div class="oi-search">
        <span class="oi-search-icon" aria-hidden="true">⌕</span>
        <input
          v-model="query"
          type="search"
          placeholder="搜索主题、官方 URL 或本站页面，例如：Lanelet2、Docker、AWSIM…"
          aria-label="搜索官方文档映射"
        />
      </div>
      <button type="button" class="oi-reset" @click="reset">重置筛选</button>
    </div>

    <div class="oi-filter-row">
      <div class="oi-chips" role="group" aria-label="按官方方向筛选">
        <button
          type="button"
          class="oi-chip"
          :class="{ active: selectedDirection === 'all' }"
          :aria-pressed="selectedDirection === 'all'"
          @click="selectedDirection = 'all'"
        >
          全部 <small>{{ directionCounts.all }}</small>
        </button>
        <button
          v-for="direction in directions"
          :key="direction"
          type="button"
          class="oi-chip"
          :class="{ active: selectedDirection === direction }"
          :aria-pressed="selectedDirection === direction"
          @click="selectedDirection = direction"
        >
          {{ direction }} <small>{{ directionCounts[direction] }}</small>
        </button>
      </div>
      <div class="oi-priorities" role="group" aria-label="按优先级筛选">
        <button
          v-for="priority in priorities"
          :key="priority"
          type="button"
          class="oi-priority"
          :class="[priority === 'all' ? 'all' : `p-${priority}`, { active: selectedPriority === priority }]"
          :aria-pressed="selectedPriority === priority"
          @click="selectedPriority = priority"
        >
          {{ priority === 'all' ? '全部优先级' : priority }}
          <small>{{ priorityCounts[priority] }}</small>
        </button>
      </div>
    </div>

    <p class="oi-count">
      共 <strong>{{ filtered.length }}</strong> / {{ officialEntries.length }} 条官方映射 ·
      优先级：必读（先掌握）/ 选读（按方向深入）/ 查阅（需要时定位原文）
    </p>

    <div v-if="filtered.length === 0" class="oi-empty">
      没有匹配的官方条目，换个方向、优先级或关键词试试。
      <button type="button" @click="reset">重置筛选</button>
    </div>

    <div v-else class="oi-table-wrap">
      <table class="oi-table">
        <thead>
          <tr>
            <th>方向</th>
            <th>官方栏目 / URL</th>
            <th>必掌握要点</th>
            <th>对应本站页面</th>
            <th>优先级</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="entry in filtered" :key="entry.id">
            <td class="oi-direction">{{ entry.direction }}</td>
            <td class="oi-source">
              <strong>{{ entry.section }}</strong>
              <a :href="entry.url" target="_blank" rel="noopener noreferrer">
                {{ entry.url.replace('https://docs.autoware.org/main', 'docs/…/main') }} ↗
              </a>
            </td>
            <td class="oi-summary">{{ entry.summary }}</td>
            <td class="oi-pages">
              <template v-if="entry.pages.length">
                <template v-for="pageId in entry.pages" :key="pageId">
                  <a
                    v-if="pageLink(pageId)"
                    class="oi-page-link"
                    :href="withBase(pageLink(pageId)!.to)"
                  >
                    {{ pageLink(pageId)!.pageId }} {{ pageLink(pageId)!.label }}
                  </a>
                </template>
              </template>
              <span v-else class="oi-none">—（官方规范/社区入口）</span>
            </td>
            <td>
              <span class="oi-badge" :class="`p-${entry.priority}`">{{ entry.priority }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.oi {
  margin: 18px 0 26px;
  padding: 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
}

.oi-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.oi-search {
  position: relative;
  flex: 1 1 280px;
  min-width: 0;
}

.oi-search-icon {
  position: absolute;
  left: 11px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--vp-c-text-3);
  font-size: 15px;
  pointer-events: none;
}

.oi-search input {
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

.oi-search input:focus {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 3px var(--vp-c-brand-soft);
}

.oi-reset {
  height: 38px;
  padding: 0 11px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 12px;
  cursor: pointer;
}

.oi-reset:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-text-1);
}

.oi-filter-row {
  display: grid;
  gap: 7px;
  margin-top: 10px;
}

.oi-chips,
.oi-priorities {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.oi-chip,
.oi-priority {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 30px;
  padding: 0 9px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  cursor: pointer;
}

.oi-chip small,
.oi-priority small {
  font-size: 10px;
  color: var(--vp-c-text-3);
}

.oi-chip:hover,
.oi-priority:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-text-1);
}

.oi-chip.active {
  border-color: var(--vp-c-brand-1);
  background: color-mix(in srgb, var(--vp-c-brand-1) 11%, transparent);
  color: var(--vp-c-text-1);
  font-weight: 650;
}

.oi-priority.active {
  border-color: var(--vp-c-text-1);
  background: var(--vp-c-text-1);
  color: var(--vp-c-bg);
  font-weight: 650;
}

.oi-priority.active small {
  color: inherit;
  opacity: 0.8;
}

.oi-count {
  margin: 10px 0;
  font-size: 12px;
  line-height: 1.6;
  color: var(--vp-c-text-3);
}

.oi-count strong {
  color: var(--vp-c-brand-1);
}

.oi-empty {
  padding: 18px;
  border: 1px dashed var(--vp-c-divider);
  border-radius: 10px;
  text-align: center;
  color: var(--vp-c-text-3);
  font-size: 13px;
}

.oi-empty button {
  display: inline-block;
  margin-left: 8px;
  padding: 3px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 7px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  cursor: pointer;
}

.oi-table-wrap {
  overflow-x: auto;
  border: 1px solid var(--vp-c-divider);
  border-radius: 11px;
  background: var(--vp-c-bg);
}

.oi-table {
  min-width: 880px;
  width: 100%;
  border-collapse: collapse;
  font-size: 11.5px;
}

.oi-table th,
.oi-table td {
  padding: 8px 9px;
  border-bottom: 1px solid var(--vp-c-divider);
  text-align: left;
  vertical-align: top;
  line-height: 1.6;
}

.oi-table th {
  background: var(--vp-c-bg-soft);
  font-size: 11px;
  font-weight: 650;
  color: var(--vp-c-text-2);
  white-space: nowrap;
}

.oi-table tr:last-child td {
  border-bottom: 0;
}

.oi-direction {
  font-weight: 700;
  color: var(--vp-c-brand-1);
  white-space: nowrap;
}

.oi-source strong {
  display: block;
  margin-bottom: 2px;
  font-size: 11.5px;
  color: var(--vp-c-text-1);
}

.oi-source a {
  font-family: var(--vp-font-family-mono);
  font-size: 10px;
  color: var(--vp-c-text-3);
  text-decoration: none;
  word-break: break-all;
}

.oi-source a:hover {
  color: var(--vp-c-brand-1);
  text-decoration: underline;
}

.oi-summary {
  color: var(--vp-c-text-2);
  min-width: 150px;
}

.oi-pages {
  min-width: 150px;
}

.oi-page-link {
  display: inline-flex;
  margin: 0 4px 4px 0;
  padding: 2px 6px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 10.5px;
  line-height: 1.45;
  text-decoration: none;
}

.oi-page-link:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.oi-none {
  font-size: 11px;
  color: var(--vp-c-text-3);
}

.oi-badge {
  display: inline-flex;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 700;
  white-space: nowrap;
}

.oi-badge.p-必读 {
  background: rgba(220, 38, 38, 0.12);
  color: #dc2626;
}

.oi-badge.p-选读 {
  background: rgba(217, 119, 6, 0.13);
  color: #b45309;
}

.oi-badge.p-查阅 {
  background: rgba(8, 145, 178, 0.13);
  color: #0891b2;
}

.dark .oi-badge.p-必读 {
  color: #f87171;
}

.dark .oi-badge.p-选读 {
  color: #fbbf24;
}

.dark .oi-badge.p-查阅 {
  color: #67e8f9;
}

@media (max-width: 760px) {
  .oi {
    padding: 12px;
  }

  .oi-chip,
  .oi-priority {
    height: 33px;
  }
}
</style>
