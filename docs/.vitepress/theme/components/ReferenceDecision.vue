<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'

type Maturity = 'trl7' | 'trl6'
type Environment = 'indoor' | 'mixed' | 'outdoor'
type Location = 'campus' | 'city' | 'highway' | 'offroad'
type VehicleSize = 'large' | 'sedan'
type QuestionId = 'maturity' | 'environment' | 'location' | 'size'

interface Option {
  value: string
  label: string
  desc: string
  tag: string
  color: string
}

interface Question {
  id: QuestionId
  no: number
  title: string
  hint: string
  options: Option[]
}

interface ResultItem {
  name: string
  badge: string
  desc: string
}

interface DecisionResult {
  color: string
  eyebrow: string
  title: string
  summary: string
  items: ResultItem[]
  notes: string[]
  links: { label: string; to: string }[]
}

const maturity = ref<Maturity | null>(null)
const environment = ref<Environment | null>(null)
const location = ref<Location | null>(null)
const size = ref<VehicleSize | null>(null)

const questions: Record<QuestionId, Question> = {
  maturity: {
    id: 'maturity',
    no: 1,
    title: '技术成熟度：系统处于 TRL 7+ 还是 TRL 6 及以下？',
    hint: 'TRL 描述完整部署系统（车 + 传感器 + 软件 + ODD + 测试）的成熟度，不是 Autoware 软件版本。',
    options: [
      {
        value: 'trl7',
        label: 'TRL 7 及以上',
        desc: '已在接近真实运行环境中演示，接近生产部署；直接参考生产平台示例。',
        tag: '接近生产',
        color: '#3f2ee3'
      },
      {
        value: 'trl6',
        label: 'TRL 6 及以下',
        desc: '原型 / 研发阶段，需要从需求和 ODD 开始做架构与选型；从设计指南起步。',
        tag: '研发起步',
        color: '#0891b2'
      }
    ]
  },
  environment: {
    id: 'environment',
    no: 2,
    title: '运行环境：纯室内、室内外混合，还是室外？',
    hint: '室内通常 GPS 拒止，需要 LiDAR SLAM、标记或视觉 SLAM 等定位方案。',
    options: [
      {
        value: 'indoor',
        label: '纯室内',
        desc: '仓库、停车场、室内赛道等；看 LSA 指南，或竞速机器人方向。',
        tag: '无 GNSS',
        color: '#7c3aed'
      },
      {
        value: 'mixed',
        label: '室内外混合',
        desc: '同一平台需在室内外切换；LSA 指南明确支持室内外用例与灵活硬件。',
        tag: 'LSA 覆盖',
        color: '#0891b2'
      },
      {
        value: 'outdoor',
        label: '室外',
        desc: '继续判断位置：封闭园区、城市道路、公路或非铺装。',
        tag: '继续第 3 问',
        color: '#d97706'
      }
    ]
  },
  location: {
    id: 'location',
    no: 3,
    title: '位置：封闭园区、城市道路、公路，还是非铺装？',
    hint: '位置决定 ODD、道路几何、速度与定位方式；城市道路还需要第 4 问确定车辆尺寸。',
    options: [
      {
        value: 'campus',
        label: '室外封闭园区',
        desc: '校园、园区接驳或私有园区低速路线；看 LSA 校园配置或 Delivery vehicle 概念。',
        tag: '低速接驳',
        color: '#0d9488'
      },
      {
        value: 'city',
        label: '城市道路',
        desc: '城市出行/接驳；继续第 4 问：大型城市车辆看 Bus，轿车尺寸看 RoboTaxi。',
        tag: '继续第 4 问',
        color: '#d97706'
      },
      {
        value: 'highway',
        label: '高速公路',
        desc: '私家车/高速出行；看 PoV 指南（Vision Pilot → Vision Drive）。',
        tag: 'PoV',
        color: '#db2777'
      },
      {
        value: 'offroad',
        label: '非铺装 / 越野',
        desc: '无铺装道路、越野或研究方向；看 Off-road 指南（无图 + AI/E2E）。',
        tag: 'Off-road',
        color: '#b45309'
      }
    ]
  },
  size: {
    id: 'size',
    no: 4,
    title: '车辆尺寸：大型城市车辆，还是轿车尺寸？',
    hint: '尺寸影响道路几何可行性、传感器覆盖、制动距离与停靠空间。',
    options: [
      {
        value: 'large',
        label: '大型城市车辆',
        desc: '巴士 / 大型接驳车；看 Bus 类配置（ITRI Bus 与 Bus ODD 示例）。',
        tag: 'Bus',
        color: '#3f2ee3'
      },
      {
        value: 'sedan',
        label: '轿车尺寸',
        desc: 'Robotaxi / 城市按需出行；看 RoboTaxi 示例与 LSA 城市配置。',
        tag: 'RoboTaxi',
        color: '#0891b2'
      }
    ]
  }
}

const currentQuestionId = computed<QuestionId | null>(() => {
  if (!maturity.value) return 'maturity'
  if (maturity.value === 'trl7') return null
  if (!environment.value) return 'environment'
  if (environment.value !== 'outdoor') return null
  if (!location.value) return 'location'
  if (location.value === 'city' && !size.value) return 'size'
  return null
})

const currentQuestion = computed<Question | null>(() =>
  currentQuestionId.value ? questions[currentQuestionId.value] : null
)

const steps: { id: QuestionId; no: number; label: string }[] = [
  { id: 'maturity', no: 1, label: '成熟度' },
  { id: 'environment', no: 2, label: '环境' },
  { id: 'location', no: 3, label: '位置' },
  { id: 'size', no: 4, label: '尺寸' }
]

const answered = computed<Record<QuestionId, boolean>>(() => ({
  maturity: Boolean(maturity.value),
  environment: Boolean(environment.value),
  location: Boolean(location.value),
  size: Boolean(size.value)
}))

const trail = computed(() => {
  const bits: string[] = []
  if (maturity.value) bits.push(maturity.value === 'trl7' ? 'TRL 7+' : 'TRL ≤ 6')
  if (environment.value)
    bits.push({ indoor: '纯室内', mixed: '室内外混合', outdoor: '室外' }[environment.value])
  if (location.value)
    bits.push(
      { campus: '封闭园区', city: '城市道路', highway: '公路', offroad: '非铺装/越野' }[
        location.value
      ]
    )
  if (size.value) bits.push(size.value === 'large' ? '大型城市车辆' : '轿车尺寸')
  return bits
})

const result = computed<DecisionResult | null>(() => {
  if (currentQuestionId.value || !maturity.value) return null
  const compareLink = { label: 'R3 指标与参考硬件', to: '/reference-design/metrics-hardware' }
  const guidesLink = { label: 'R2 指南与示例平台', to: '/reference-design/guidelines' }

  if (maturity.value === 'trl7') {
    return {
      color: '#3f2ee3',
      eyebrow: 'TRL 7+ · 生产平台示例',
      title: '优先对照已接近生产的平台示例',
      summary:
        '系统已接近生产部署时，先看生产平台的车/环境/定位/关键特征，再按你的 ODD 与预算做差异分析；这些示例不是直接照抄的固定 BOM。',
      items: [
        {
          name: 'KingWayTek Micro LSV',
          badge: '低速 · 混合交通',
          desc: '铺装路面、有 GPS、RTK GNSS；成本与能力均衡，适合混合交通流与低预算项目。'
        },
        {
          name: 'Bus（ITRI Bus / Bus ODD）',
          badge: '固定路线接驳',
          desc: '铺装路面、有 GPS、RTK GNSS；面向固定路线接驳服务，强调乘坐舒适与安全。'
        },
        {
          name: 'RoboTaxi（LeoTaxi）',
          badge: '按需出行',
          desc: '铺装路面、有 GPS、RTK GNSS；面向点到点按需出行服务，强调乘坐舒适与安全。'
        }
      ],
      notes: [
        '生产示例对应特定 ODD、环境与验证条件，仍需按自己的场景重新做 ODD、安全与兼容性验证。',
        '若想继续按部署条件缩小范围，可“重新选择”并从 TRL ≤6 分支查看概念指南。'
      ],
      links: [guidesLink, compareLink]
    }
  }

  if (environment.value === 'indoor') {
    return {
      color: '#7c3aed',
      eyebrow: 'TRL ≤ 6 · 纯室内',
      title: 'LSA（Indoor 配置）或竞速机器人',
      summary:
        '纯室内没有 GNSS，两条路线都常见：低速服务/搬运平台选 LSA；赛道竞速与教学选 RoboRacer 等竞速机器人。',
      items: [
        {
          name: 'LSA · Indoor 配置',
          badge: '低速室内平台',
          desc: 'AGX Orin + Ouster OSDome（180° FOV，45 m）+ LiDAR SLAM 与标记（AprilTag/反光板）；无 GNSS，典型 5–10 km/h。'
        },
        {
          name: 'Racing robots（RoboRacer 等）',
          badge: '竞速 / 教育',
          desc: '1/10 自主竞速车，可用于赛道避障与边跑边建图 SLAM；室内赛道不依赖定位，注意旧版软件集成需重新适配。'
        }
      ],
      notes: [
        '室内定位先确认场景特征与基础设施：结构化环境可用 LiDAR SLAM；特征稀缺时考虑标记或轮速备份。',
        '在 LSA 指南内对比 Indoor 与 Compact（相机 SLAM）等配置后，再按算力/成本做取舍。'
      ],
      links: [guidesLink, compareLink]
    }
  }

  if (environment.value === 'mixed') {
    return {
      color: '#0891b2',
      eyebrow: 'TRL ≤ 6 · 室内外混合',
      title: 'LSA 指南',
      summary:
        'LSA 明确支持室内与室外用例，底盘与硬件配置灵活，提供软件栈、中间件、可选工作流与评测测试指引。',
      items: [
        {
          name: 'LSA · 组合室内外能力',
          badge: '灵活底盘 / 硬件',
          desc: '可按场地组合 LiDAR SLAM/标记、宽视场 OSDome、紧凑 ECU 与相机；先围绕 ODD 与出入口定位切换设计。'
        }
      ],
      notes: [
        '室内外切换时重点验证定位源切换、地图/标记覆盖、光照/地面与速度限制差异。',
        '从 Campus（室外）与 Indoor（室内）配置对比开始，再决定是否用 High-Performance / Budget / Compact。'
      ],
      links: [guidesLink, compareLink]
    }
  }

  if (location.value === 'campus') {
    return {
      color: '#0d9488',
      eyebrow: 'TRL ≤ 6 · 室外封闭园区',
      title: 'LSA 校园配置，或 Delivery vehicle 概念',
      summary:
        '校园/园区接驳优先看 LSA（有成体系配置、评测指引与真实校园案例）；私有园区货运概念可参考 Delivery vehicle（AW1，尚未定型）。',
      items: [
        {
          name: 'LSA · Campus 配置',
          badge: '推荐起点',
          desc: 'AGX Orin 32/64GB + Ouster OS1-64 + 2–4 广角相机 + 双天线 RTK GNSS；目标 LiDAR 10Hz、相机 15Hz、规划 10Hz、控制 50Hz、端到端 <200ms、ECU <50W。'
        },
        {
          name: 'Delivery vehicle（AW1 概念）',
          badge: '概念 / 未定型',
          desc: '仅私有园区货运：对称车身、四轮转向/蟹行、3500×1900×2350–2660 mm、20 km/h、1000 kg；线控/相机/GNSS-IMU 尚未选定。'
        }
      ],
      notes: [
        'LSA Campus 已有 TalTech iseAuto 与 NC A&T Aggie Auto 等校园真实案例，可作为 ODD 与硬件组合参考。',
        '若目标只是小场地快速验证，可先用更低成本配置，再按 ODD 扩展；不要把 AW1 概念当可采购成品。'
      ],
      links: [guidesLink, compareLink]
    }
  }

  if (location.value === 'highway') {
    return {
      color: '#db2777',
      eyebrow: 'TRL ≤ 6 · 公路 / 私家车',
      title: 'PoV（Privately Owned Vehicles）指南',
      summary:
        '面向私家车/高速的 TRL-6 模块化设计指南，采用分阶段路线：Vision Pilot → 多传感器 → Vision Drive，强调端到端 ML 管线。',
      items: [
        {
          name: 'Vision Pilot',
          badge: 'SAE L2+/2++',
          desc: '从单相机出发的私有车方案，先建立可规模化的端到端感知/规划管线，再逐步增加传感器与冗余。'
        },
        {
          name: 'Vision Drive',
          badge: '目标 L4',
          desc: '在多传感器与更高算力/冗余基础上目标 L4，仍按模块化指南做 ODD 定义、硬件选型与评测测试。'
        }
      ],
      notes: [
        'PoV 指南覆盖传感器、ECU、执行器、软件栈、ODD 与测试，不强制特定底盘；自动驾驶等级取决于完整系统与法规验证。',
        'Vision Pilot 是 Autoware Index 标记的 Reference Design 之一，可在 index.autoware.org 查找。'
      ],
      links: [guidesLink, compareLink]
    }
  }

  if (location.value === 'city' && size.value === 'large') {
    return {
      color: '#3f2ee3',
      eyebrow: 'TRL ≤ 6 · 城市大型车辆',
      title: 'Bus 类配置（ITRI Bus / Bus ODD）',
      summary:
        '大型城市车辆优先看 Bus 类参考：ITRI Bus 展示公共道路巴士项目的 ODD/集成/仿真测试组织方式，Bus ODD 项目提供更多公开材料。',
      items: [
        {
          name: 'ITRI Bus',
          badge: '公共道路巴士',
          desc: '台湾工研院自动驾驶巴士，属于 Bus ODD 项目；2022 采用 Autoware Universe，2023 完成最终集成测试并录制台湾公共道路演示；硬件配置未公开。'
        },
        {
          name: '结合 LSA 指南落地',
          badge: '设计输入',
          desc: 'Bus 是 LSA 校园配置的真实落地场景之一；可参考 LSA 的 ODD、传感器与评测方法，再针对大型车转弯/制动/停靠空间适配。'
        }
      ],
      notes: [
        'ITRI 未公开底盘、传感器、计算平台与软件配置，不能照抄硬件；应将其作为项目方法与公开资料入口。',
        '大型车需重点评估道路几何可行性、传感器覆盖、制动距离与乘客舒适性。'
      ],
      links: [guidesLink, compareLink]
    }
  }

  if (location.value === 'city' && size.value === 'sedan') {
    return {
      color: '#0891b2',
      eyebrow: 'TRL ≤ 6 · 城市轿车尺寸',
      title: 'RoboTaxi / 城市按需出行配置',
      summary:
        '轿车尺寸的城市按需出行优先看 RoboTaxi 示例（LeoTaxi 为生产平台参考），并结合 LSA 指南的城市/园区配置与评测方法落地。',
      items: [
        {
          name: 'RoboTaxi（LeoTaxi）',
          badge: '按需出行',
          desc: '铺装路面、有 GPS、RTK GNSS；点到点按需出行服务，关键特征为乘坐舒适与安全。'
        },
        {
          name: 'LSA 指南方法',
          badge: '设计指南',
          desc: '用 LSA 的 ODD、硬件/软件配置与评测方法把 RoboTaxi 目标拆成可验证配置；私有车/高速路线则转看 PoV。'
        }
      ],
      notes: [
        '若车辆为私人拥有、主要跑高速，回到环境/位置重新选择公路分支看 PoV。',
        '概念指南不定义唯一底盘，需按自己的车型、法规与 ODD 验证。'
      ],
      links: [guidesLink, compareLink]
    }
  }

  if (location.value === 'offroad') {
    return {
      color: '#b45309',
      eyebrow: 'TRL ≤ 6 · 非铺装 / 越野',
      title: 'Off-road 指南',
      summary:
        '面向 TRL-6 越野/非铺装车辆的指南，采用端到端基础模型与无地图路线，不定义参考底盘。',
      items: [
        {
          name: 'Off-road Autonomy',
          badge: '无图 · AI/E2E',
          desc: '覆盖 ODD 定义、传感器/执行器、ECU 软件部署与评测测试；倾向单一 GNSS，强调 AI 赋能与无地图运行。'
        }
      ],
      notes: [
        '官方说明该指南很多章节尚未写完；适合作为研究方向与早期设计输入，不要把缺失细节当官方结论。',
        '若项目是竞速/教育，重新选择环境看 Racing robots（RoboRacer / GoKart）。'
      ],
      links: [guidesLink, compareLink]
    }
  }

  return null
})

function selectMaturity(value: string) {
  maturity.value = value as Maturity
  environment.value = null
  location.value = null
  size.value = null
}

function selectEnvironment(value: string) {
  environment.value = value as Environment
  location.value = null
  size.value = null
}

function selectLocation(value: string) {
  location.value = value as Location
  size.value = null
}

function selectSize(value: string) {
  size.value = value as VehicleSize
}

function select(value: string) {
  switch (currentQuestionId.value) {
    case 'maturity':
      selectMaturity(value)
      break
    case 'environment':
      selectEnvironment(value)
      break
    case 'location':
      selectLocation(value)
      break
    case 'size':
      selectSize(value)
      break
  }
}

function back() {
  if (size.value) size.value = null
  else if (location.value) location.value = null
  else if (environment.value) environment.value = null
  else maturity.value = null
}

function reset() {
  maturity.value = null
  environment.value = null
  location.value = null
  size.value = null
}
</script>

<template>
  <div class="rdc">
    <div class="rdc-head">
      <div>
        <strong>四问决策树：找到你的参考设计起点</strong>
        <span>按成熟度 → 环境 → 位置 → 尺寸逐步选择；最多 4 问，结果指向生产示例或设计指南</span>
      </div>
      <button v-if="maturity" type="button" class="rdc-reset" @click="reset">重新选择</button>
    </div>

    <div class="rdc-steps" aria-label="决策进度">
      <div
        v-for="step in steps"
        :key="step.id"
        class="rdc-step"
        :class="{
          done: answered[step.id],
          current: currentQuestionId === step.id,
          skipped: maturity === 'trl7' && step.id !== 'maturity'
        }"
      >
        <span class="rdc-step-no">{{ step.no }}</span>
        <span>{{ step.label }}</span>
      </div>
    </div>

    <div v-if="trail.length" class="rdc-trail">
      <span v-for="(item, index) in trail" :key="index">{{ item }}</span>
    </div>

    <div v-if="currentQuestion" class="rdc-question">
      <div class="rdc-q-head">
        <span class="rdc-q-no">第 {{ currentQuestion.no }} 问</span>
        <h3>{{ currentQuestion.title }}</h3>
        <p>{{ currentQuestion.hint }}</p>
      </div>
      <div class="rdc-options">
        <button
          v-for="option in currentQuestion.options"
          :key="option.value"
          type="button"
          class="rdc-option"
          :style="{ '--opt-color': option.color }"
          @click="select(option.value)"
        >
          <span class="rdc-option-tag">{{ option.tag }}</span>
          <strong>{{ option.label }}</strong>
          <span class="rdc-option-desc">{{ option.desc }}</span>
        </button>
      </div>
    </div>

    <div v-else-if="result" class="rdc-result" :style="{ '--opt-color': result.color }">
      <div class="rdc-result-head">
        <div>
          <span class="rdc-eyebrow">{{ result.eyebrow }}</span>
          <h3>{{ result.title }}</h3>
        </div>
        <button type="button" class="rdc-back" @click="back">上一步</button>
      </div>
      <p class="rdc-result-summary">{{ result.summary }}</p>
      <div class="rdc-result-grid">
        <div v-for="item in result.items" :key="item.name" class="rdc-result-card">
          <span class="rdc-result-badge">{{ item.badge }}</span>
          <strong>{{ item.name }}</strong>
          <p>{{ item.desc }}</p>
        </div>
      </div>
      <ul class="rdc-notes">
        <li v-for="note in result.notes" :key="note">{{ note }}</li>
      </ul>
      <div class="rdc-links">
        <a v-for="link in result.links" :key="link.to" :href="withBase(link.to)">
          {{ link.label }} →
        </a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.rdc {
  margin: 18px 0 26px;
  padding: 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
}

.rdc-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}

.rdc-head strong {
  display: block;
  font-size: 14px;
  color: var(--vp-c-text-1);
}

.rdc-head span {
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.rdc-reset {
  padding: 5px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 12px;
  cursor: pointer;
}

.rdc-reset:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-text-1);
}

.rdc-steps {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
  margin-bottom: 10px;
}

.rdc-step {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 9px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-3);
  font-size: 11.5px;
  font-weight: 600;
}

.rdc-step-no {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 999px;
  background: var(--vp-c-default-soft);
  font-size: 10.5px;
}

.rdc-step.current {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-text-1);
  box-shadow: 0 0 0 2px var(--vp-c-brand-soft);
}

.rdc-step.current .rdc-step-no {
  background: var(--vp-c-brand-1);
  color: #fff;
}

.rdc-step.done {
  color: var(--vp-c-text-2);
}

.rdc-step.done .rdc-step-no {
  background: #0d9488;
  color: #fff;
}

.rdc-step.skipped {
  opacity: 0.45;
}

.rdc-trail {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 10px;
}

.rdc-trail span {
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-2);
  font-size: 11px;
}

.rdc-question,
.rdc-result {
  padding: 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg);
}

.rdc-q-head h3 {
  margin: 6px 0 4px;
  font-size: 17px;
  line-height: 1.4;
}

.rdc-q-head p {
  margin: 0 0 10px;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.rdc-q-no,
.rdc-eyebrow {
  display: inline-flex;
  padding: 2px 8px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--opt-color, #3f2ee3) 14%, transparent);
  color: var(--opt-color, #3f2ee3);
  font-size: 11px;
  font-weight: 650;
}

.rdc-options {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 8px;
}

.rdc-option {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: 11px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.18s ease,
    transform 0.18s ease;
}

.rdc-option:hover {
  border-color: var(--opt-color);
  transform: translateY(-1px);
}

.rdc-option-tag {
  font-size: 10.5px;
  font-weight: 700;
  color: var(--opt-color);
}

.rdc-option strong {
  font-size: 13.5px;
}

.rdc-option-desc {
  font-size: 12px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.rdc-result {
  border-color: color-mix(in srgb, var(--opt-color) 32%, var(--vp-c-divider));
  border-left: 4px solid var(--opt-color);
}

.rdc-result-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.rdc-result-head h3 {
  margin: 6px 0 0;
  font-size: 18px;
  line-height: 1.4;
}

.rdc-back {
  padding: 5px 9px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 12px;
  cursor: pointer;
}

.rdc-result-summary {
  margin: 8px 0 12px;
  font-size: 13px;
  line-height: 1.75;
}

.rdc-result-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 8px;
}

.rdc-result-card {
  padding: 10px 11px;
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.rdc-result-badge {
  display: inline-flex;
  margin-bottom: 4px;
  padding: 1px 7px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--opt-color) 13%, transparent);
  color: var(--opt-color);
  font-size: 10.5px;
  font-weight: 650;
}

.rdc-result-card strong {
  display: block;
  font-size: 13px;
  margin-bottom: 3px;
}

.rdc-result-card p {
  margin: 0;
  font-size: 12px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.rdc-notes {
  margin: 11px 0 10px;
  padding-left: 18px;
}

.rdc-notes li {
  margin: 3px 0;
  font-size: 12px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.rdc-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.rdc-links a {
  display: inline-flex;
  padding: 5px 10px;
  border-radius: 8px;
  background: var(--opt-color);
  color: #fff;
  font-size: 12px;
  font-weight: 650;
  text-decoration: none;
}

@media (max-width: 760px) {
  .rdc {
    padding: 12px;
  }

  .rdc-steps {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .rdc-options {
    grid-template-columns: 1fr;
  }
}
</style>
