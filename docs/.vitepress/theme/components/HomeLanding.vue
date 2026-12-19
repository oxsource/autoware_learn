<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { categoryMap, edges, pages } from '../../data/topology'
import {
  directionSummaries,
  learningRoutes,
  quickSteps,
  resolvePages
} from '../../data/summary'

const categoryPaths = {
  architecture: '/architecture/',
  installation: '/installation/',
  simulation: '/simulation/',
  tutorials: '/tutorials/',
  'reference-design': '/reference-design/',
  datasets: '/datasets/'
} as const

const publishedRoutes = new Set(['/', '/architecture/', '/architecture/concepts-repos', '/architecture/architecture-v2', '/architecture/components-environment', '/architecture/components-planning', '/architecture/interfaces', '/architecture/launch-runtime', '/installation/', '/installation/docker', '/installation/source', '/installation/core', '/installation/artifacts', '/installation/settings', '/simulation/', '/simulation/planning/lane-driving', '/simulation/planning/basic-scenarios', '/simulation/planning/advanced-scenarios', '/simulation/launch-gui', '/simulation/rosbag-replay', '/simulation/awsim', '/simulation/scenario-eval', '/tutorials/', '/tutorials/integration/overview', '/tutorials/integration/vehicle-sensor', '/tutorials/integration/vehicle-interface', '/tutorials/integration/maps', '/tutorials/integration/launch-tuning', '/tutorials/ml-models', '/tutorials/dev-debug', '/reference-design/', '/reference-design/guidelines', '/reference-design/metrics-hardware'])

const directions = computed(() =>
  directionSummaries.map((direction) => {
    const category = categoryMap[direction.id]
    const to = categoryPaths[direction.id]
    return {
      ...direction,
      color: category.color,
      soft: category.soft,
      to,
      published: publishedRoutes.has(to),
      preview: direction.points.slice(0, 3)
    }
  })
)

const steps = computed(() =>
  quickSteps.map((step) => ({
    ...step,
    links: resolvePages(step.pages).filter((link) => publishedRoutes.has(link.to))
  }))
)

const routes = computed(() =>
  learningRoutes.map((route) => ({
    ...route,
    published: publishedRoutes.has('/knowledge/roadmap'),
    stages: route.stages.map((stage) => ({
      ...stage,
      links: resolvePages(stage.pages)
    }))
  }))
)

const stackLayers = [
  { no: '01', name: '传感', tech: 'LiDAR · Camera · GNSS / INS', color: '#3f2ee3' },
  { no: '02', name: '地图', tech: 'Lanelet2 · PCD · projection', color: '#0284c7' },
  { no: '03', name: '定位', tech: 'GNSS / INS · NDT · EKF', color: '#0891b2' },
  { no: '04', name: '感知', tech: '3D detection · traffic light', color: '#0d9488' },
  { no: '05', name: '规划', tech: 'mission · behavior · motion', color: '#d97706' },
  { no: '06', name: '控制', tech: 'follower · command gate · MRM', color: '#db2777' },
  { no: '07', name: '车辆接口', tech: 'drive-by-wire · vehicle status', color: '#7c3aed' }
]

const facts = [
  { k: '主线版本', v: 'Autoware 2.0.0' },
  { k: '支持平台', v: 'Ubuntu 22.04 + Humble / Ubuntu 24.04 + Jazzy' },
  { k: '仓库模型', v: 'Core ← Universe ← Index' },
  { k: '数据目录', v: '~/autoware_data（maps / ml_models）' },
  { k: '文档基线', v: '2026-12-18 快照（main @ 61389ad）' },
  { k: '站点定位', v: '学习整理站点，非官方文档' }
]
</script>

<template>
  <div class="landing">
    <section class="hero">
      <div class="hero-glow hero-glow-a" />
      <div class="hero-glow hero-glow-b" />
      <div class="container hero-inner">
        <div class="hero-copy">
          <div class="eyebrow">
            <span class="eyebrow-dot" />
            Autoware 中文学习手册 · 官方文档学习整理
          </div>
          <h1>
            散落的 Autoware 知识点，<br class="hero-break" />
            <span class="grad">整理成一条可学习的地图</span>
          </h1>
          <p class="hero-lead">
            <strong>不取代官方文档</strong>：从学习整理的角度，把 6 个官方方向里的知识点串联起来。
            每页先看<strong>「本节精要」</strong>抓住主线，需要深入时回到文末的<strong>原始文档引用</strong>。
          </p>
          <div class="hero-actions">
            <a class="btn btn-primary" :href="withBase('/architecture/')">
              从架构总览开始
              <span aria-hidden="true">→</span>
            </a>
            <a class="btn btn-ghost" href="#facts">
              关于本站
            </a>
          </div>
          <div class="hero-stats">
            <div class="stat">
              <strong>6</strong>
              <span>大官方方向</span>
            </div>
            <div class="stat">
              <strong>{{ pages.length }}</strong>
              <span>个学习页面</span>
            </div>
            <div class="stat">
              <strong>4</strong>
              <span>条学习路线</span>
            </div>
            <div class="stat">
              <strong>23</strong>
              <span>个交互组件</span>
            </div>
          </div>
        </div>

        <div class="hero-visual" aria-hidden="true">
          <div class="stack-card">
            <div class="stack-card-head">
              <span class="stack-dots"><i /><i /><i /></span>
              <span>Autoware 七栈心智模型</span>
              <span class="stack-tag">2.0.0</span>
            </div>
            <div class="mini-stack">
              <div
                v-for="layer in stackLayers"
                :key="layer.no"
                class="mini-layer"
                :style="{ '--layer-color': layer.color }"
              >
                <span class="mini-index">{{ layer.no }}</span>
                <span class="mini-body">
                  <strong>{{ layer.name }}</strong>
                  <em>{{ layer.tech }}</em>
                </span>
                <span class="mini-bar" />
              </div>
            </div>
            <div class="stack-card-foot">
              <span><i class="dot dot-indigo" /> 七栈组件</span>
              <span><i class="dot dot-cyan" /> Generator–Selector</span>
              <span><i class="dot dot-green" /> 每页附官方引用</span>
            </div>
          </div>
          <div class="float-badge float-badge-a">
            <span class="fb-k">数据目录</span>
            <span class="fb-v">~/autoware_data</span>
          </div>
          <div class="float-badge float-badge-b">
            <span class="fb-k">仓库模型</span>
            <span class="fb-v">Core ← Universe ← Index</span>
          </div>
        </div>
      </div>
    </section>

    <section class="section container">
      <div class="section-head">
        <span class="kicker">六个方向</span>
        <h2>按官方 6 个方向成栏，每个方向先抓一条主线</h2>
        <p>总览 → 细节 → 速查；每个板块首页提供必读顺序、速览表与常见误区。</p>
      </div>
      <div class="module-grid">
        <component
          :is="direction.published ? 'a' : 'div'"
          v-for="(direction, index) in directions"
          :key="direction.id"
          class="module-card"
          :class="{ 'is-pending': !direction.published }"
          :href="direction.published ? withBase(direction.to) : undefined"
          :style="{ '--mod-color': direction.color, '--mod-soft': direction.soft }"
        >
          <div class="module-top">
            <span class="module-no">{{ String(index + 1).padStart(2, '0') }}</span>
            <span class="module-en">{{ direction.en }}</span>
          </div>
          <h3>{{ direction.title }}</h3>
          <p class="module-desc">{{ direction.tagline }}</p>
          <ul class="module-list">
            <li v-for="point in direction.preview" :key="point">{{ point }}</li>
          </ul>
          <span class="module-cta">
            <template v-if="direction.published">
              进入{{ direction.title }} <span aria-hidden="true">→</span>
            </template>
            <template v-else>内容整理中</template>
          </span>
        </component>
      </div>

      <div class="kg-entry">
        <div class="kg-entry-copy">
          <span class="kicker">知识图谱（整理中）</span>
          <h3>把 {{ pages.length }} 个页面连成一张可探索的图</h3>
          <p>
            知识图谱与学习路线将在对应正式页面完成后开放：节点按方向着色、连线表示前置依赖，
            支持筛选、搜索、拖拽、缩放与点击跳转，手机端提供列表视图。
          </p>
          <div class="kg-entry-actions">
            <a class="btn btn-primary" :href="withBase('/architecture/')">
              先看架构总览 <span aria-hidden="true">→</span>
            </a>
            <a
              class="btn btn-ghost"
              href="https://docs.autoware.org/main/"
              target="_blank"
              rel="noopener noreferrer"
            >
              官方文档 ↗
            </a>
          </div>
        </div>
        <div class="kg-entry-stats">
          <div>
            <strong>{{ pages.length }}</strong>
            <span>规划节点</span>
          </div>
          <div>
            <strong>{{ edges.length }}</strong>
            <span>依赖边</span>
          </div>
          <div>
            <strong>7</strong>
            <span>分组</span>
          </div>
          <div>
            <strong>4</strong>
            <span>学习路线</span>
          </div>
        </div>
      </div>
    </section>

    <section class="section section-alt">
      <div class="container">
        <div class="section-head">
          <span class="kicker">架构速览</span>
          <h2>一张图看懂七栈：点击任意一栈查看它产出什么</h2>
          <p>架构 1.0 的七栈是理解安装、仿真、教程与接口的共同底座。</p>
        </div>
        <ArchLayers />
        <div class="section-link">
          <a :href="withBase('/architecture/')">进入架构设计总览 →</a>
        </div>
      </div>
    </section>

    <section class="section container">
      <div class="section-head">
        <span class="kicker">今天就能开始的路径</span>
        <h2>先跑通，再理解，然后选一条深入路线</h2>
        <p>建议顺序：规划仿真 → 场景 → 回放 / AWSIM；每一步都有对应页面与检查点。</p>
      </div>
      <ol class="path">
        <li v-for="step in steps" :key="step.no" class="path-step">
          <div class="path-marker"><span>{{ step.no }}</span></div>
          <div class="path-body">
            <h3>{{ step.title }}</h3>
            <p>{{ step.desc }}</p>
            <div v-if="step.links.length" class="path-links">
              <a v-for="link in step.links" :key="link.to" :href="withBase(link.to)">
                {{ link.label }} →
              </a>
            </div>
            <span v-else class="path-pending">对应页面整理中</span>
          </div>
        </li>
      </ol>
    </section>

    <section class="section section-alt">
      <div class="container">
        <div class="section-head">
          <span class="kicker">六方向精要总结</span>
          <h2>每个方向记 3–4 条，先建立骨架再补细节</h2>
          <p>完整总结与交互图谱见「知识索引」；这里的要点均可在文末官方引用中核对。</p>
        </div>
        <div class="summary-grid">
          <component
            :is="direction.published ? 'a' : 'div'"
            v-for="direction in directions"
            :key="direction.id"
            class="summary-card"
            :class="{ 'is-pending': !direction.published }"
            :href="direction.published ? withBase(direction.to) : undefined"
            :style="{ '--sum-color': direction.color, '--sum-soft': direction.soft }"
          >
            <div class="summary-head">
              <span class="summary-dot" />
              <h3>{{ direction.title }}</h3>
              <span class="summary-en">{{ direction.en }}</span>
            </div>
            <p class="summary-tagline">{{ direction.tagline }}</p>
            <ul>
              <li v-for="point in direction.points" :key="point">{{ point }}</li>
            </ul>
            <span class="summary-cta">
              <template v-if="direction.published">进入{{ direction.title }} →</template>
              <template v-else>内容整理中</template>
            </span>
          </component>
        </div>
        <div class="section-link">
          <a :href="withBase('/architecture/')">查看架构总览与七栈全景 →</a>
        </div>
      </div>
    </section>

    <section class="section container">
      <div class="section-head">
        <span class="kicker">四条学习路线</span>
        <h2>按目标选路线：快速跑通 / 架构理解 / 实车集成 / 数据与模型</h2>
        <p>每条路线都有阶段目标、必读页面与过关检查点，不必从头到尾线性阅读。</p>
      </div>
      <div class="route-grid">
        <component
          :is="route.published ? 'a' : 'div'"
          v-for="(route, index) in routes"
          :key="route.id"
          class="route-card"
          :class="{ 'is-pending': !route.published }"
          :href="route.published ? withBase('/knowledge/roadmap') : undefined"
        >
          <div class="route-top">
            <span class="route-no">{{ String(index + 1).padStart(2, '0') }}</span>
            <span class="route-en">{{ route.en }}</span>
          </div>
          <h3>{{ route.title }}</h3>
          <p class="route-audience">{{ route.audience }}</p>
          <p class="route-desc">{{ route.summary }}</p>
          <ol class="route-stages">
            <li v-for="stage in route.stages" :key="stage.title">{{ stage.title }}</li>
          </ol>
          <span class="route-cta">
            {{ route.published ? '查看完整路线与检查点 →' : '路线页面整理中' }}
          </span>
        </component>
      </div>
    </section>

    <section id="facts" class="section container">
      <div class="fact-panel">
        <div class="fact-copy">
          <span class="kicker">学习整理，不取代官方文档</span>
          <h2>事实与命令以官方原文为准</h2>
          <p>
            本站内容依据 <code>autowarefoundation/autoware-documentation</code> 的
            <code>main</code> 分支（Autoware 2.0.0，2026-12-18 快照）整理；
            中文组织、图示与学习路线为原创整理，每页末尾都保留涉及的
            <strong>原始文档引用链接</strong>，方便核对与继续深入。
          </p>
          <div class="fact-actions">
            <a class="btn btn-primary" :href="withBase('/architecture/')">
              从架构总览开始
            </a>
            <a
              class="btn btn-ghost"
              href="https://docs.autoware.org/main/"
              target="_blank"
              rel="noopener noreferrer"
            >
              查看官方文档 ↗
            </a>
          </div>
        </div>
        <dl class="fact-list">
          <div v-for="fact in facts" :key="fact.k" class="fact-item">
            <dt>{{ fact.k }}</dt>
            <dd>{{ fact.v }}</dd>
          </div>
        </dl>
      </div>
    </section>

    <footer class="landing-foot container">
      <span>Autoware 中文学习手册 · 学习整理站点，非官方文档</span>
      <a href="https://docs.autoware.org/main/" target="_blank" rel="noopener noreferrer">
        Autoware 官方文档 ↗
      </a>
    </footer>
  </div>
</template>

<style scoped>
.landing {
  --landing-max: 1180px;
  padding-bottom: 24px;
  overflow: hidden;
}

.container {
  width: 100%;
  max-width: var(--landing-max);
  margin: 0 auto;
  padding: 0 24px;
}

/* ---------- Hero ---------- */
.hero {
  position: relative;
  padding: 72px 0 64px;
  border-bottom: 1px solid var(--vp-c-divider);
  background:
    linear-gradient(180deg, rgba(63, 46, 227, 0.08), transparent 64%),
    var(--vp-c-bg);
}

:global(.dark) .hero {
  background:
    linear-gradient(180deg, rgba(0, 200, 255, 0.1), transparent 64%),
    var(--vp-c-bg);
}

.hero-glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(86px);
  opacity: 0.42;
  pointer-events: none;
}

.hero-glow-a {
  width: 380px;
  height: 380px;
  top: -130px;
  left: -90px;
  background: rgba(63, 46, 227, 0.32);
}

.hero-glow-b {
  width: 380px;
  height: 380px;
  right: -100px;
  top: 40px;
  background: rgba(0, 200, 255, 0.25);
}

.hero-inner {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
  gap: 48px;
  align-items: center;
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.eyebrow-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--aw-green);
  box-shadow: 0 0 0 4px rgba(0, 230, 120, 0.18);
}

.hero h1 {
  margin: 20px 0 0;
  font-size: clamp(30px, 4.2vw, 48px);
  line-height: 1.18;
  font-weight: 800;
  letter-spacing: -0.025em;
  color: var(--vp-c-text-1);
}

.grad {
  background: linear-gradient(100deg, #3f2ee3 0%, #2857e8 55%, #00a6d6 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

:global(.dark) .grad {
  background: linear-gradient(100deg, #9a8fff 0%, #5aa2ff 55%, #00c8ff 100%);
  -webkit-background-clip: text;
  background-clip: text;
}

.hero-lead {
  margin: 20px 0 0;
  max-width: 560px;
  font-size: 15.5px;
  line-height: 1.85;
  color: var(--vp-c-text-2);
}

.hero-lead strong {
  color: var(--vp-c-text-1);
  font-weight: 650;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 26px;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 42px;
  padding: 0 18px;
  border-radius: 11px;
  font-size: 13.5px;
  font-weight: 650;
  text-decoration: none;
  transition:
    transform 0.2s,
    box-shadow 0.2s,
    background 0.2s;
}

.btn:hover {
  transform: translateY(-1px);
}

.btn-primary {
  background: var(--vp-c-brand-1);
  color: #fff;
  box-shadow: 0 14px 28px -18px rgba(63, 46, 227, 0.8);
}

.btn-primary:hover {
  background: var(--vp-c-brand-2);
}

.btn-ghost {
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}

.btn-ghost:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.hero-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin-top: 32px;
  max-width: 560px;
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
  min-width: 0;
}

.stat strong {
  font-size: 20px;
  line-height: 1.2;
  font-weight: 800;
  color: var(--vp-c-brand-1);
}

.stat span {
  font-size: 11px;
  color: var(--vp-c-text-3);
  line-height: 1.4;
}

/* hero visual */
.hero-visual {
  position: relative;
  width: 100%;
  max-width: 520px;
  justify-self: end;
}

.stack-card {
  position: relative;
  z-index: 1;
  padding: 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 18px;
  background: var(--vp-c-bg-soft);
  box-shadow: 0 30px 60px -42px rgba(20, 20, 60, 0.4);
}

.stack-card-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  font-size: 11px;
  font-weight: 650;
  color: var(--vp-c-text-2);
}

.stack-dots {
  display: inline-flex;
  gap: 4px;
}

.stack-dots i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--vp-c-divider);
}

.stack-tag {
  margin-left: auto;
  padding: 2px 7px;
  border-radius: 999px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-family: var(--vp-font-family-mono);
  font-size: 10px;
  font-weight: 700;
}

.mini-stack {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.mini-layer {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 9px;
  border: 1px solid var(--vp-c-divider);
  border-left: 3px solid var(--layer-color);
  border-radius: 9px;
  background: var(--vp-c-bg);
  min-width: 0;
}

.mini-index {
  font-family: var(--vp-font-family-mono);
  font-size: 9.5px;
  font-weight: 700;
  color: var(--layer-color);
  flex-shrink: 0;
}

.mini-body {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
  flex: 1;
}

.mini-body strong {
  font-size: 12px;
  color: var(--vp-c-text-1);
  line-height: 1.3;
}

.mini-body em {
  font-size: 10px;
  font-style: normal;
  color: var(--vp-c-text-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mini-bar {
  width: 34px;
  height: 4px;
  border-radius: 999px;
  background: var(--layer-color);
  opacity: 0.45;
  flex-shrink: 0;
}

.stack-card-foot {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 12px;
  margin-top: 11px;
  font-size: 10px;
  color: var(--vp-c-text-3);
}

.stack-card-foot span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.dot-indigo {
  background: var(--aw-indigo);
}

.dot-cyan {
  background: var(--aw-cyan);
}

.dot-green {
  background: var(--aw-green);
}

.float-badge {
  position: absolute;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 11px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 11px;
  background: var(--vp-c-bg);
  box-shadow: 0 18px 32px -24px rgba(20, 20, 60, 0.45);
  max-width: 180px;
}

.float-badge-a {
  top: -18px;
  right: -8px;
}

.float-badge-b {
  bottom: -42px;
  left: 8px;
}

.fb-k {
  font-size: 9.5px;
  font-weight: 650;
  color: var(--vp-c-text-3);
}

.fb-v {
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  color: var(--vp-c-text-1);
  white-space: nowrap;
}

/* ---------- Sections ---------- */
.section {
  padding-top: 64px;
}

.section-alt {
  margin-top: 64px;
  padding: 56px 0;
  background: var(--vp-c-bg-alt);
}

.section-alt + .section {
  padding-top: 56px;
}

.section-head {
  max-width: 720px;
  margin-bottom: 26px;
}

.kicker {
  display: inline-block;
  font-size: 11px;
  font-weight: 750;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--vp-c-brand-1);
}

.section-head h2 {
  margin: 8px 0 0;
  font-size: clamp(22px, 2.7vw, 31px);
  line-height: 1.3;
  font-weight: 780;
  letter-spacing: -0.015em;
  color: var(--vp-c-text-1);
}

.section-head p {
  margin: 10px 0 0;
  font-size: 14px;
  line-height: 1.75;
  color: var(--vp-c-text-2);
}

.section-link {
  margin-top: 16px;
}

.section-link a {
  font-size: 13px;
  font-weight: 650;
  color: var(--vp-c-brand-1);
  text-decoration: none;
}

.section-link a:hover {
  text-decoration: underline;
}

/* modules */
.module-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.module-card {
  display: flex;
  flex-direction: column;
  padding: 18px;
  border: 1px solid var(--vp-c-divider);
  border-top: 3px solid var(--mod-color);
  border-radius: 15px;
  background: var(--vp-c-bg-soft);
  text-decoration: none;
  transition:
    border-color 0.2s,
    transform 0.2s,
    box-shadow 0.2s;
  min-width: 0;
}

.module-card:hover {
  border-color: var(--mod-color);
  transform: translateY(-2px);
  box-shadow: 0 20px 36px -28px var(--mod-color);
}

.module-card.is-pending,
.summary-card.is-pending,
.route-card.is-pending {
  cursor: default;
}

.module-card.is-pending:hover,
.summary-card.is-pending:hover,
.route-card.is-pending:hover {
  transform: none;
  box-shadow: none;
}

.module-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.module-no {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 700;
  color: var(--mod-color);
}

.module-en {
  font-size: 10.5px;
  font-weight: 600;
  color: var(--vp-c-text-3);
  letter-spacing: 0.02em;
}

.module-card h3 {
  margin: 7px 0 0;
  font-size: 18px;
  font-weight: 760;
  color: var(--vp-c-text-1);
}

.module-desc {
  margin: 7px 0 0;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.module-list {
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}

.module-list li {
  position: relative;
  padding-left: 14px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.module-list li::before {
  content: '';
  position: absolute;
  left: 1px;
  top: 0.62em;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--mod-color);
}

.module-cta {
  margin-top: 14px;
  font-size: 12.5px;
  font-weight: 650;
  color: var(--mod-color);
}

/* knowledge graph entry */
.kg-entry {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr);
  gap: 20px;
  align-items: center;
  margin-top: 14px;
  padding: 20px 22px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background:
    radial-gradient(circle at 100% 0%, rgba(0, 200, 255, 0.14), transparent 55%),
    linear-gradient(120deg, rgba(63, 46, 227, 0.08), transparent 62%),
    var(--vp-c-bg-soft);
  min-width: 0;
}

.kg-entry-copy {
  min-width: 0;
}

.kg-entry-copy h3 {
  margin: 7px 0 0;
  font-size: 20px;
  font-weight: 760;
  color: var(--vp-c-text-1);
}

.kg-entry-copy p {
  margin: 8px 0 0;
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--vp-c-text-2);
}

.kg-entry-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}

.kg-entry-actions .btn {
  min-height: 38px;
  padding: 0 14px;
  font-size: 12.5px;
}

.kg-entry-stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  min-width: 0;
}

.kg-entry-stats > div {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 11px;
  background: var(--vp-c-bg);
  min-width: 0;
}

.kg-entry-stats strong {
  font-size: 19px;
  line-height: 1.2;
  font-weight: 800;
  color: var(--vp-c-brand-1);
}

.kg-entry-stats span {
  font-size: 10.5px;
  color: var(--vp-c-text-3);
}

/* path */
.path {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.path-step {
  display: flex;
  gap: 12px;
  padding: 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background: var(--vp-c-bg-soft);
  min-width: 0;
}

.path-marker {
  flex-shrink: 0;
  width: 30px;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 750;
}

.path-body {
  min-width: 0;
}

.path-body h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 730;
  color: var(--vp-c-text-1);
}

.path-body p {
  margin: 5px 0 0;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.path-links {
  display: flex;
  flex-wrap: wrap;
  gap: 5px 10px;
  margin-top: 9px;
}

.path-links a {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  text-decoration: none;
}

.path-links a:hover {
  text-decoration: underline;
}

.path-pending {
  display: inline-block;
  margin-top: 9px;
  font-size: 11.5px;
  color: var(--vp-c-text-3);
}

/* summaries */
.summary-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.summary-card {
  display: flex;
  flex-direction: column;
  padding: 17px;
  border: 1px solid var(--vp-c-divider);
  border-left: 3px solid var(--sum-color);
  border-radius: 14px;
  background: var(--vp-c-bg);
  text-decoration: none;
  transition:
    border-color 0.2s,
    transform 0.2s;
  min-width: 0;
}

.summary-card:hover {
  border-color: var(--sum-color);
  transform: translateY(-2px);
}

.summary-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
}

.summary-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--sum-color);
}

.summary-head h3 {
  margin: 0;
  font-size: 15.5px;
  font-weight: 760;
  color: var(--vp-c-text-1);
}

.summary-en {
  font-size: 10.5px;
  color: var(--vp-c-text-3);
}

.summary-tagline {
  margin: 7px 0 0;
  font-size: 12px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
  font-weight: 600;
}

.summary-card ul {
  margin: 10px 0 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}

.summary-card li {
  position: relative;
  padding-left: 14px;
  font-size: 12px;
  line-height: 1.62;
  color: var(--vp-c-text-2);
}

.summary-card li::before {
  content: '';
  position: absolute;
  left: 1px;
  top: 0.64em;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--sum-color);
}

.summary-cta {
  margin-top: 14px;
  font-size: 12px;
  font-weight: 650;
  color: var(--sum-color);
}

/* routes */
.route-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.route-card {
  display: flex;
  flex-direction: column;
  padding: 18px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 15px;
  background: var(--vp-c-bg-soft);
  text-decoration: none;
  transition:
    border-color 0.2s,
    transform 0.2s,
    box-shadow 0.2s;
  min-width: 0;
}

.route-card:hover {
  border-color: var(--vp-c-brand-1);
  transform: translateY(-2px);
  box-shadow: 0 20px 36px -28px var(--vp-c-brand-1);
}

.route-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.route-no {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 700;
  color: var(--vp-c-brand-1);
}

.route-en {
  font-size: 10.5px;
  color: var(--vp-c-text-3);
}

.route-card h3 {
  margin: 6px 0 0;
  font-size: 18px;
  font-weight: 760;
  color: var(--vp-c-text-1);
}

.route-audience {
  margin: 5px 0 0;
  font-size: 11.5px;
  color: var(--vp-c-text-3);
}

.route-desc {
  margin: 8px 0 0;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.route-stages {
  margin: 11px 0 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.route-stages li {
  font-size: 12px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}

.route-cta {
  margin-top: 13px;
  font-size: 12px;
  font-weight: 650;
  color: var(--vp-c-brand-1);
}

/* facts */
.fact-panel {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  gap: 24px;
  padding: 26px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 18px;
  background: var(--vp-c-bg-soft);
}

.fact-copy h2 {
  margin: 8px 0 0;
  font-size: 22px;
  font-weight: 770;
  color: var(--vp-c-text-1);
}

.fact-copy p {
  margin: 10px 0 0;
  font-size: 13px;
  line-height: 1.78;
  color: var(--vp-c-text-2);
}

.fact-copy code {
  font-size: 12px;
  word-break: break-word;
}

.fact-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  margin-top: 18px;
}

.fact-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 9px;
  margin: 0;
}

.fact-item {
  padding: 10px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 11px;
  background: var(--vp-c-bg);
  min-width: 0;
}

.fact-item dt {
  font-size: 10px;
  font-weight: 650;
  letter-spacing: 0.04em;
  color: var(--vp-c-text-3);
}

.fact-item dd {
  margin: 4px 0 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--vp-c-text-1);
  word-break: break-word;
}

.landing-foot {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px 16px;
  padding-top: 22px;
  font-size: 11.5px;
  color: var(--vp-c-text-3);
}

.landing-foot a {
  color: var(--vp-c-brand-1);
  text-decoration: none;
  font-weight: 600;
}

.landing-foot a:hover {
  text-decoration: underline;
}

/* ---------- Responsive ---------- */
@media (max-width: 1024px) {
  .hero-inner {
    grid-template-columns: 1fr;
    gap: 36px;
  }

  .hero-visual {
    justify-self: start;
    max-width: 560px;
  }

  .module-grid,
  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .kg-entry {
    grid-template-columns: 1fr;
  }

  .fact-panel {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .hero {
    padding: 48px 0 44px;
  }

  .container {
    padding: 0 16px;
  }

  .kg-entry {
    grid-template-columns: 1fr;
    padding: 18px;
  }

  .kg-entry-actions .btn {
    flex: 1 1 100%;
  }

  .section {
    padding-top: 48px;
  }

  .section-alt {
    margin-top: 48px;
    padding: 44px 0;
  }

  .hero-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .module-grid,
  .summary-grid,
  .route-grid,
  .path {
    grid-template-columns: 1fr;
  }

  .float-badge {
    display: none;
  }

  .fact-panel {
    padding: 18px;
  }

  .fact-list {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 420px) {
  .hero h1 {
    font-size: 28px;
  }

  .hero-break {
    display: none;
  }

  .btn {
    width: 100%;
  }

  .hero-actions {
    flex-direction: column;
  }
}

@media (prefers-reduced-motion: reduce) {
  .btn,
  .module-card,
  .summary-card,
  .route-card {
    transition: none;
  }
}
</style>
