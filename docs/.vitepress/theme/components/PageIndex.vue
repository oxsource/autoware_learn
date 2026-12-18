<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import {
  categories,
  getPrereqs,
  pages,
  type CategoryId,
  type PageNode
} from '../../data/topology'

const query = ref('')
const selected = ref<CategoryId | 'all'>('all')

function matches(page: PageNode): boolean {
  if (selected.value !== 'all' && page.category !== selected.value) return false
  const q = query.value.trim().toLowerCase()
  if (!q) return true
  return `${page.pageId} ${page.label} ${page.en} ${page.summary} ${page.to}`
    .toLowerCase()
    .includes(q)
}

const filtered = computed(() => pages.filter(matches))

const groups = computed(() =>
  categories
    .filter((category) => selected.value === 'all' || category.id === selected.value)
    .map((category) => ({
      ...category,
      items: filtered.value.filter((page) => page.category === category.id)
    }))
    .filter((group) => group.items.length > 0)
)
</script>

<template>
  <div class="pi-wrap">
    <div class="pi-toolbar">
      <div class="pi-search">
        <span class="pi-search-icon" aria-hidden="true">⌕</span>
        <input
          v-model="query"
          type="search"
          placeholder="筛选页面，例如：Docker、建图、Lanelet2、AWSIM…"
          aria-label="按关键词筛选页面"
        />
      </div>
      <div class="pi-chips" role="group" aria-label="按方向筛选页面">
        <button
          type="button"
          class="pi-chip"
          :class="{ 'is-on': selected === 'all' }"
          @click="selected = 'all'"
        >
          全部
        </button>
        <button
          v-for="category in categories"
          :key="category.id"
          type="button"
          class="pi-chip"
          :class="{ 'is-on': selected === category.id }"
          :style="{ '--cat-color': category.color }"
          @click="selected = category.id"
        >
          <i />{{ category.label }}
        </button>
      </div>
    </div>

    <p class="pi-count">
      共 <strong>{{ filtered.length }}</strong> / {{ pages.length }} 个页面。点击卡片进入对应页面。
    </p>

    <div v-if="groups.length === 0" class="pi-empty">
      没有匹配的页面，换个关键词或方向试试。
    </div>

    <section
      v-for="group in groups"
      :key="group.id"
      class="pi-group"
      :style="{ '--cat-color': group.color, '--cat-soft': group.soft }"
    >
      <header class="pi-group-head">
        <div class="pi-group-title">
          <span class="pi-dot" />
          <h3>{{ group.label }}</h3>
          <span class="pi-group-en">{{ group.en }}</span>
          <span class="pi-group-count">{{ group.items.length }}</span>
        </div>
        <p>{{ group.description }}</p>
      </header>

      <div class="pi-list">
        <a
          v-for="page in group.items"
          :key="page.id"
          class="pi-card"
          :href="withBase(page.to)"
        >
          <div class="pi-card-head">
            <span class="pi-card-id">{{ page.pageId }}</span>
            <span class="pi-card-title">{{ page.label }}</span>
            <span class="pi-card-en">{{ page.en }}</span>
            <span class="pi-card-arrow" aria-hidden="true">→</span>
          </div>
          <p class="pi-card-summary">{{ page.summary }}</p>
          <div v-if="getPrereqs(page.id).length" class="pi-card-prereq">
            <span class="pi-prereq-label">前置</span>
            <span
              v-for="prereq in getPrereqs(page.id)"
              :key="prereq.id"
              class="pi-prereq-chip"
            >
              {{ prereq.label }}
            </span>
          </div>
        </a>
      </div>
    </section>
  </div>
</template>

<style scoped>
.pi-wrap {
  margin: 8px 0 24px;
}

.pi-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.pi-search {
  position: relative;
  flex: 1 1 240px;
  min-width: 0;
}

.pi-search-icon {
  position: absolute;
  left: 11px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--vp-c-text-3);
  font-size: 15px;
  pointer-events: none;
}

.pi-search input {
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

.pi-search input:focus {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 3px var(--vp-c-brand-soft);
}

.pi-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.pi-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 32px;
  padding: 0 11px;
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

.pi-chip i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--cat-color, var(--vp-c-text-3));
}

.pi-chip:hover {
  border-color: var(--cat-color, var(--vp-c-brand-1));
  color: var(--vp-c-text-1);
}

.pi-chip.is-on {
  border-color: var(--cat-color, var(--vp-c-brand-1));
  background: color-mix(in srgb, var(--cat-color, var(--vp-c-brand-1)) 12%, transparent);
  color: var(--vp-c-text-1);
  font-weight: 650;
}

.pi-count {
  margin: 12px 0 4px;
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.pi-count strong {
  color: var(--vp-c-brand-1);
}

.pi-empty {
  margin: 18px 0;
  padding: 22px;
  border: 1px dashed var(--vp-c-divider);
  border-radius: 12px;
  text-align: center;
  color: var(--vp-c-text-3);
  font-size: 13px;
}

.pi-group {
  margin-top: 22px;
}

.pi-group-head {
  margin-bottom: 10px;
}

.pi-group-title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
}

.pi-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--cat-color);
}

.pi-group-title h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 750;
  color: var(--vp-c-text-1);
}

.pi-group-en {
  font-size: 11px;
  color: var(--vp-c-text-3);
}

.pi-group-count {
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

.pi-group-head p {
  margin: 5px 0 0;
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.pi-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.pi-card {
  display: block;
  padding: 12px 13px;
  border: 1px solid var(--vp-c-divider);
  border-left: 3px solid var(--cat-color);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
  text-decoration: none;
  transition:
    border-color 0.2s,
    transform 0.2s,
    box-shadow 0.2s;
  min-width: 0;
}

.pi-card:hover {
  border-color: var(--cat-color);
  transform: translateY(-1px);
  box-shadow: 0 12px 24px -20px var(--cat-color);
}

.pi-card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px;
}

.pi-card-id {
  font-family: var(--vp-font-family-mono);
  font-size: 10px;
  font-weight: 700;
  color: var(--cat-color);
}

.pi-card-title {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.pi-card-en {
  font-size: 10.5px;
  color: var(--vp-c-text-3);
}

.pi-card-arrow {
  margin-left: auto;
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.pi-card:hover .pi-card-arrow {
  color: var(--cat-color);
}

.pi-card-summary {
  margin: 6px 0 0;
  font-size: 12px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.pi-card-prereq {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
  margin-top: 8px;
}

.pi-prereq-label {
  font-size: 10px;
  font-weight: 650;
  color: var(--vp-c-text-3);
}

.pi-prereq-chip {
  display: inline-flex;
  align-items: center;
  height: 19px;
  padding: 0 6px;
  border-radius: 5px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
  font-size: 10px;
}

@media (max-width: 720px) {
  .pi-list {
    grid-template-columns: 1fr;
  }

  .pi-chip {
    height: 34px;
  }

  .pi-search input {
    height: 40px;
    font-size: 14px;
  }
}
</style>
