<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import {
  glossary,
  glossaryGroups,
  type GlossaryGroup,
  type GlossaryTerm
} from '../../data/glossary'

type GroupFilter = GlossaryGroup | 'all'

const props = withDefaults(
  defineProps<{
    initialGroup?: GroupFilter
    initialQuery?: string
  }>(),
  {
    initialGroup: 'all',
    initialQuery: ''
  }
)

const isGroup = (value: string): value is GlossaryGroup =>
  glossaryGroups.includes(value as GlossaryGroup)

const selectedGroup = ref<GroupFilter>(isGroup(props.initialGroup) ? props.initialGroup : 'all')
const query = ref(props.initialQuery)

const groupCounts = computed(() =>
  Object.fromEntries(
    glossaryGroups.map((group) => [
      group,
      glossary.filter((term) => term.group === group).length
    ])
  ) as Record<GlossaryGroup, number>
)

function matches(term: GlossaryTerm): boolean {
  if (selectedGroup.value !== 'all' && term.group !== selectedGroup.value) return false
  const q = query.value.trim().toLowerCase()
  if (!q) return true
  return `${term.en} ${term.zh} ${term.definition} ${term.group}`.toLowerCase().includes(q)
}

const filteredCount = computed(() => glossary.filter(matches).length)

const sections = computed(() =>
  glossaryGroups
    .filter((group) => selectedGroup.value === 'all' || group === selectedGroup.value)
    .map((group) => ({
      group,
      items: glossary.filter((term) => term.group === group && matches(term))
    }))
    .filter((section) => section.items.length > 0)
)

watch(
  () => props.initialGroup,
  (value) => {
    if (value === 'all' || isGroup(value)) selectedGroup.value = value
  }
)

watch(
  () => props.initialQuery,
  (value) => {
    query.value = value
  }
)

function selectGroup(group: GroupFilter) {
  selectedGroup.value = group
}

function reset() {
  selectedGroup.value = 'all'
  query.value = ''
}
</script>

<template>
  <div class="gt">
    <div class="gt-toolbar">
      <div class="gt-search">
        <span class="gt-search-icon" aria-hidden="true">⌕</span>
        <input
          v-model="query"
          type="search"
          placeholder="搜索术语，例如：Lanelet2、NDT、MRM、TRL、ODD、MCAP…"
          aria-label="搜索术语"
        />
        <button v-if="query" type="button" class="gt-clear" aria-label="清空搜索" @click="query = ''">
          ×
        </button>
      </div>
      <button type="button" class="gt-reset" @click="reset">重置筛选</button>
    </div>

    <div class="gt-groups" role="group" aria-label="按主题分组筛选术语">
      <button
        type="button"
        class="gt-chip"
        :class="{ active: selectedGroup === 'all' }"
        :aria-pressed="selectedGroup === 'all'"
        @click="selectGroup('all')"
      >
        全部 <small>{{ glossary.length }}</small>
      </button>
      <button
        v-for="group in glossaryGroups"
        :key="group"
        type="button"
        class="gt-chip"
        :class="{ active: selectedGroup === group }"
        :aria-pressed="selectedGroup === group"
        @click="selectGroup(group)"
      >
        {{ group }} <small>{{ groupCounts[group] }}</small>
      </button>
    </div>

    <p class="gt-count">
      共 <strong>{{ filteredCount }}</strong> / {{ glossary.length }} 条术语 ·
      {{ sections.length }} 个分组
    </p>

    <div v-if="sections.length === 0" class="gt-empty">
      没有匹配的术语，换个关键词或分组试试。
      <button type="button" @click="reset">重置筛选</button>
    </div>

    <section v-for="section in sections" :key="section.group" class="gt-section">
      <header>
        <h3>{{ section.group }}</h3>
        <span>{{ section.items.length }} 条</span>
      </header>
      <div class="gt-grid">
        <article v-for="term in section.items" :key="term.en" class="gt-card">
          <div class="gt-card-head">
            <strong>{{ term.en }}</strong>
            <span>{{ term.zh }}</span>
          </div>
          <p>{{ term.definition }}</p>
          <a v-if="term.to" :href="withBase(term.to)">相关页面 →</a>
        </article>
      </div>
    </section>
  </div>
</template>

<style scoped>
.gt {
  margin: 18px 0 26px;
  padding: 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
}

.gt-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.gt-search {
  position: relative;
  flex: 1 1 280px;
  min-width: 0;
}

.gt-search-icon {
  position: absolute;
  left: 11px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--vp-c-text-3);
  font-size: 15px;
  pointer-events: none;
}

.gt-search input {
  width: 100%;
  height: 38px;
  padding: 0 32px 0 32px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 13px;
  outline: none;
}

.gt-search input:focus {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 3px var(--vp-c-brand-soft);
}

.gt-clear {
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%);
  width: 26px;
  height: 26px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--vp-c-text-3);
  font-size: 17px;
  line-height: 1;
  cursor: pointer;
}

.gt-clear:hover {
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-1);
}

.gt-reset {
  height: 38px;
  padding: 0 11px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 12px;
  cursor: pointer;
}

.gt-reset:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-text-1);
}

.gt-groups {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 10px;
}

.gt-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 31px;
  padding: 0 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  cursor: pointer;
}

.gt-chip small {
  font-size: 10px;
  color: var(--vp-c-text-3);
}

.gt-chip:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-text-1);
}

.gt-chip.active {
  border-color: var(--vp-c-brand-1);
  background: color-mix(in srgb, var(--vp-c-brand-1) 11%, transparent);
  color: var(--vp-c-text-1);
  font-weight: 650;
}

.gt-chip.active small {
  color: var(--vp-c-brand-1);
}

.gt-count {
  margin: 10px 0 0;
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.gt-count strong {
  color: var(--vp-c-brand-1);
}

.gt-empty {
  margin-top: 12px;
  padding: 18px;
  border: 1px dashed var(--vp-c-divider);
  border-radius: 10px;
  text-align: center;
  color: var(--vp-c-text-3);
  font-size: 13px;
}

.gt-empty button {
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

.gt-section {
  margin-top: 14px;
}

.gt-section header {
  display: flex;
  align-items: baseline;
  gap: 7px;
  margin-bottom: 7px;
}

.gt-section h3 {
  margin: 0;
  font-size: 14px;
  font-weight: 750;
  border-top: 0;
  padding-top: 0;
}

.gt-section header span {
  font-size: 11px;
  color: var(--vp-c-text-3);
}

.gt-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px;
}

.gt-card {
  padding: 9px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
}

.gt-card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px;
}

.gt-card-head strong {
  font-size: 12.5px;
  color: var(--vp-c-text-1);
}

.gt-card-head span {
  font-size: 11px;
  color: var(--vp-c-brand-1);
}

.gt-card p {
  margin: 4px 0 0;
  font-size: 12px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.gt-card a {
  display: inline-block;
  margin-top: 5px;
  font-size: 11px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  text-decoration: none;
}

.gt-card a:hover {
  text-decoration: underline;
}

@media (max-width: 760px) {
  .gt {
    padding: 12px;
  }

  .gt-grid {
    grid-template-columns: 1fr;
  }

  .gt-chip {
    height: 33px;
  }
}
</style>
