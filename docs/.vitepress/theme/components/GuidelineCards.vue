<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { withBase } from 'vitepress'

type GroupId = 'guide' | 'example'
type TabId = 'all' | GroupId

interface GuideLink {
  label: string
  to?: string
  url?: string
}

interface GuideItem {
  id: string
  group: GroupId
  name: string
  en: string
  badge: string
  color: string
  stage: string
  environment: string
  localization: string
  summary: string
  tags: string[]
  overview: string
  features: string[]
  hardware: string[]
  cautions: string[]
  links: GuideLink[]
}

const tabs: { id: TabId; label: string; hint: string }[] = [
  { id: 'all', label: '全部', hint: '指南 + 示例平台' },
  { id: 'guide', label: '设计指南', hint: 'PoV · LSA · Off-road · Racing' },
  { id: 'example', label: '示例平台', hint: 'ITRI Bus · AutoSDV · Delivery' }
]

const items: GuideItem[] = [
  {
    id: 'pov',
    group: 'guide',
    name: 'PoV 指南',
    en: 'Privately Owned Vehicles',
    badge: '私家车 / 高速',
    color: '#3f2ee3',
    stage: 'TRL-6 指南',
    environment: '高速公路 / 城市出行，铺装路面、GPS 可用',
    localization: 'RTK GNSS；从单相机 Vision Pilot 扩展到多传感器',
    summary:
      '模块化设计指南：定义传感器、ECU、执行器、软件栈、ODD 与评测测试，分阶段从单相机 L2+/2++ 演进到 L4。',
    tags: ['Vision Pilot', 'Vision Drive', '端到端 ML'],
    overview:
      '面向私家车的 TRL-6 指南，不强制特定车辆底盘。路线从单相机 Vision Pilot（SAE L2+/2++）逐步扩展多传感器配置，最终到 Vision Drive（目标 L4），强调端到端机器学习管线。',
    features: [
      '分阶段路线：单相机起步 → 多传感器 → L4 目标',
      '覆盖传感器、ECU、执行器、软件栈、ODD 与评测测试',
      'Vision Pilot 是 Autoware Index 标记的 Reference Design 之一'
    ],
    hardware: [
      '传感器/执行器/ECU 按指南与目标 ODD 选择，不绑定固定底盘',
      '从单相机方案开始，再逐步加入更多传感器与算力冗余'
    ],
    cautions: [
      'PoV 是设计指南，不代表安装 Autoware 即达到 L2+/L4',
      '自动驾驶等级取决于完整系统、ODD、验证与法规'
    ],
    links: [
      {
        label: 'PoV 指南文档',
        url: 'https://autowarefoundation.github.io/autoware.pov-reference-design-docs/main/'
      },
      { label: 'Vision Pilot 仓库', url: 'https://github.com/autowarefoundation/vision_pilot' }
    ]
  },
  {
    id: 'lsa',
    group: 'guide',
    name: 'LSA 指南',
    en: 'Low Speed Autonomy',
    badge: '室内外低速',
    color: '#0891b2',
    stage: 'TRL-6 指南',
    environment: '室内、室外、混合；停车场机器人、接驳车、小型车',
    localization: '室外 RTK GNSS；Indoor LiDAR SLAM + markers；Compact 相机 SLAM',
    summary:
      '低速自动驾驶设计指南：灵活底盘与硬件配置，覆盖室内外用例、中间件选择、可选工作流与评测测试。',
    tags: ['Campus', 'Indoor', '5 种配置'],
    overview:
      '面向 TRL-6 低速平台的指南，支持室内与室外用例。提供传感器/执行器、ECU、软件栈、中间件与评测方法，并衍生出 Campus、Indoor、High-Performance、Budget、Compact 五种参考配置。',
    features: [
      'Campus：AGX Orin 32/64GB + OS1-64 + 双天线 RTK，ECU <50W',
      'Indoor：AGX Orin + OSDome + LiDAR SLAM + AprilTag/反光板，无 GNSS',
      'High-Performance：x86 + RTX 4090 + OS2 + OSDome，功率 150–450W',
      'Budget / Compact：Orin NX/Nano + OS0-32 / OSDome，成本与尺寸优先'
    ],
    hardware: [
      'Campus：Ouster OS1-64（120 m）、2–4 广角相机、双天线 RTK GNSS',
      'Indoor：Ouster OSDome（45 m/180°）、广角+深度相机、LiDAR SLAM+标记',
      'High-Performance：Ouster OS2（200 m）+ OSDome、6–8 环视相机、多星座 RTK',
      'Budget：Orin NX 16GB、OS0-32 或 OS1-32、单天线 GNSS',
      'Compact：Orin Nano/NX、OSDome、1–2 紧凑相机、相机 SLAM'
    ],
    cautions: [
      '每个配置的 ODD 覆盖不同（如 Budget 约 LSA-CAM-0001–0020），不能互相外推',
      '中间件按需选择：无线 Zenoh、有线低时延 Cyclone DDS、企业集成 RTI Connext'
    ],
    links: [
      {
        label: 'LSA 指南文档',
        url: 'https://autowarefoundation.github.io/LSA-reference-design-docs/main/'
      },
      { label: 'R1 选型决策树', to: '/reference-design/' },
      { label: 'R3 指标与硬件', to: '/reference-design/metrics-hardware' }
    ]
  },
  {
    id: 'offroad',
    group: 'guide',
    name: 'Off-road 指南',
    en: 'Off-Road Autonomy',
    badge: '非铺装 / 越野',
    color: '#d97706',
    stage: 'TRL-6 指南（部分未完）',
    environment: '非铺装 / 越野，GPS 可用',
    localization: '单一 GNSS；无地图、AI 赋能',
    summary:
      '面向非铺装越野车的 TRL-6 指南：使用端到端基础模型、无地图路线，不定义参考底盘。',
    tags: ['无图', 'AI / E2E', '基础模型'],
    overview:
      '使用端到端基础模型（foundation model）的越野/非铺装指南；覆盖 ODD 定义、传感器与执行器、ECU 上的软件部署、评测测试，不规定参考底盘。',
    features: [
      '端到端基础模型 + 无地图路线',
      '覆盖 ODD、传感器/执行器、ECU 软件部署与评测',
      '不定义参考底盘，面向竞速/教育/研究等场景'
    ],
    hardware: [
      '传感器/执行器按 ODD 选型；指南倾向单一 GNSS（环境有 GPS）',
      '算力与 ECU 需支撑端到端基础模型，按指南的部署与评测方法验证'
    ],
    cautions: [
      '官方说明很多章节尚未撰写，属于早期/方向性指南',
      '不要把缺失细节自行当作官方结论或成熟量产方案'
    ],
    links: [
      {
        label: 'Off-road 指南文档',
        url: 'https://autowarefoundation.github.io/autoware.orv-reference-design-docs/main/'
      }
    ]
  },
  {
    id: 'roboracer',
    group: 'guide',
    name: 'RoboRacer',
    en: 'RoboRacer（原 F1TENTH）',
    badge: '1/10 竞速 / 教育',
    color: '#7c3aed',
    stage: 'TRL-6 平台',
    environment: '室内赛道；赛车与教育',
    localization: '不依赖定位（赛道无碰撞与 SLAM 研究）',
    summary:
      '1/10 比例自主竞速车：赛道无碰撞行驶、边跑边建图 SLAM 与完成圈速；适合竞速与教学。',
    tags: ['室内赛道', '1/10', '教育'],
    overview:
      'RoboRacer（曾名 F1TENTH）是 1/10 比例自主竞速车。最简单的用例是在赛道无碰撞行驶；也可开发 SLAM 在行驶中建图并完成短时间圈速。',
    features: [
      '赛道避障与圈速验证',
      '可在行驶中建图（SLAM）并完成闭环',
      '硬件与课程资源开放，适合教学与研究'
    ],
    hardware: [
      '底盘示例：Traxxas Slash 4x4 Premium（或 4x4）；电调 VESC 6 MK III',
      'LiDAR：Hokuyo UTM-30LX 或 Hokuyo 10LX',
      '可选相机：ZED 2 或 Intel RealSense',
      '计算：NVIDIA Jetson Xavier NX + 4 口 USB Hub（TX2 已弃用）'
    ],
    cautions: [
      '官方历史集成基于 Ubuntu 20.04 + ROS 2 Galactic + JetPack 5.1.1 + 旧 Autoware glactic/f1tenth_galactic 分支',
      'ROS 2 Galactic 已于 2022 EOL；RoboRacer 驱动栈现用 Humble，2.0.0 需按 Humble/Jazzy 重新适配'
    ],
    links: [
      { label: 'RoboRacer 官网', url: 'https://roboracer.ai/' },
      {
        label: 'Autoware on RoboRacer',
        url: 'https://f1tenth.readthedocs.io/en/main/autoware/intro.html'
      }
    ]
  },
  {
    id: 'gokart',
    group: 'guide',
    name: 'GoKart',
    en: 'Go-Kart',
    badge: '室外竞速 / 开发',
    color: '#db2777',
    stage: 'TRL-6 平台',
    environment: '室外；竞速与开发',
    localization: 'RTK GNSS',
    summary:
      '室外 1/3 比例自动驾驶开发卡丁车：TopKart 底盘与线控油门/转向/制动，面向教育、竞速与 PoC。',
    tags: ['室外', '线控', 'TopKart'],
    overview:
      '官方 GoKart 文档描述一套带线控的 1/3 比例开发平台。它是硬件/软件选型指南，不是逐步安装教程或 Q&A；主树没有专门分支，按目标直接选用。',
    features: [
      '线控油门、上下转向与制动',
      'x86 + GPU 计算机负责 Autoware，STM32 Nucleo 处理底层控制',
      '支持教育、竞速与 PoC，不覆盖 Open AD Kit/量产'
    ],
    hardware: [
      '底盘：TopKart（BOM 与购买链接见官方文档）',
      'LiDAR：Ouster OS1 或 Velodyne Velarray M1600',
      '相机：OAK-D；GNSS：Septentrio RTK-GNSS；IMU：Adafruit 9-DoF',
      '计算：带 NVIDIA GPU 的 x86 笔记本 + STM32 Nucleo L432KC / F439ZI'
    ],
    cautions: [
      '官方代码分支为 ROS 2 Foxy/Humble pure pursuit；Autoware 2.0.0 支持 Humble/Jazzy，使用旧分支需注意兼容性',
      '线控与代码来自 UPenn Go-Kart 项目，按官方链接核对当前维护状态'
    ],
    links: [
      { label: 'Go-Kart 文档', url: 'https://go-kart-upenn.readthedocs.io/en/latest/' },
      {
        label: 'Autoware GoKart 参考页',
        url: 'https://docs.autoware.org/main/reference-design/get-started/GoKart/'
      }
    ]
  },
  {
    id: 'itri-bus',
    group: 'example',
    name: 'ITRI Bus',
    en: 'ITRI Bus Reference Design',
    badge: '公共道路巴士 · 项目',
    color: '#3f2ee3',
    stage: '原型 / 项目示例',
    environment: '铺装公共道路；Bus ODD 项目',
    localization: 'RTK GNSS（LSA 校园配置同类）；硬件未公开',
    summary:
      '台湾工研院自动驾驶巴士：Bus ODD 项目两车之一，使用 Autoware Universe 架构，2023 完成最终集成并录制公共道路演示。',
    tags: ['Bus ODD', 'Autoware Universe', '硬件未公开'],
    overview:
      'ITRI（工业技术研究院）自动驾驶巴士属于 Autoware Foundation 的 Bus ODD 项目（另一辆为 Leo Drive 校园服务车辆）。项目 2022 选择 Autoware Universe 架构：ITRI 推进台湾公共道路巴士服务演示，Leo Drive 推进大学校园服务。',
    features: [
      '2023 年完成集成测试并录制台湾 Bus ODD 演示视频',
      '用 Lanelet2 场景在 scenario simulator 与 AWSIM 测试 ITRI 场景',
      '目标用例：教育、Bus 场景；自动化等级表勾选 L0–L2'
    ],
    hardware: [
      '官方未公开底盘、传感器、计算平台或软件配置',
      '传感器数据可参考 Leo Drive ISUZU 数据集（Bus-ODD 数据集页）',
      '社区验证硬件可查 R3 参考硬件列表'
    ],
    cautions: [
      '硬件/软件配置未公开，不能照抄 BOM',
      '参考价值在于项目组织、ODD/集成/仿真测试方法'
    ],
    links: [
      {
        label: '官方 ITRI Bus 页面',
        url: 'https://docs.autoware.org/main/reference-design/itri-bus/'
      },
      { label: 'Bus-ODD 数据集', to: '/datasets/catalog' }
    ]
  },
  {
    id: 'autosdv',
    group: 'example',
    name: 'AutoSDV',
    en: 'Autoware Software-Defined Vehicle',
    badge: '1/10 教育研究平台',
    color: '#0891b2',
    stage: '开源平台（v0.1.0 / develop v0.2.0）',
    environment: '室外；教育研究机构',
    localization: '纯视觉（Base）或 NDT（360° LiDAR 配置）',
    summary:
      '台湾大学 NEWSLab 的约 1/10 比例低成本自动驾驶平台，从硬件规格到软件实现完整开放，用于教育与研究。',
    tags: ['NTU NEWSLab', 'Autoware 2025.02', '5G 可选'],
    overview:
      'AutoSDV 提供 Base、360° LiDAR、Solid-State、Connected 等配置；从硬件规格到软件实现面向教育研究机构完整开放。',
    features: [
      'Base：纯视觉、无 LiDAR，续航约 40 分钟',
      '360° LiDAR：Velodyne VLP-32C（100 m），NDT 全自动驾驶',
      'Solid-State：Seyond Robin-W（120°×25°，150 m），定位仍需开发',
      'Connected：Robin-W + 5G（Ataya/MOXA）'
    ],
    hardware: [
      '底盘：Tekno TKR9500（16×11×5 inch）',
      '计算：NVIDIA Jetson AGX Orin 64GB + 1TB NVMe SSD',
      '相机：ZED X Mini 双目；IMU：MPU9250 9 轴',
      '电机：无刷 4274/1500kv'
    ],
    cautions: [
      'v0.1.0 基于 Autoware 2025.02、JetPack 6.0、ROS 2 Humble；不是 Autoware 2.0.0',
      'develop 分支 v0.2.0 使用 Autoware 1.5.0、JetPack 6.2.2+，仍开发中'
    ],
    links: [
      { label: 'AutoSDV GitHub', url: 'https://github.com/NEWSLabNTU/AutoSDV' },
      { label: 'AutoSDV Book', url: 'https://newslabntu.github.io/autosdv-book/' }
    ]
  },
  {
    id: 'delivery',
    group: 'example',
    name: 'Delivery vehicle',
    en: 'Autoware AW1 Concept',
    badge: '概念原型 · 未定型',
    color: '#d97706',
    stage: '概念设计（2024-12）',
    environment: '仅私有园区；货运',
    localization: 'GNSS/IMU（型号未定）',
    summary:
      'Autoware AW1 私有园区自动配送车概念：对称车身、四轮转向/蟹行、可变高度货舱；线控/相机/GNSS-IMU 尚未选定。',
    tags: ['AW1', '私有园区', '四轮转向'],
    overview:
      'Autoware AW1 是 2024 年 12 月的概念设计，不是成品。它定义车辆、电子电气架构与示例传感器，但尚未选定线控方案、相机或 GNSS/IMU 型号。',
    features: [
      '对称车身、四轮转向 + 蟹行（同向转向可斜行并保持朝向）',
      '尺寸 3500×1900×2350–2660 mm、轴距 2800 mm、内部净空 2100 mm',
      '最高 20 km/h、4 轮毂电机各 22 kW、轮端扭矩 840 Nm、载重 1000 kg',
      '96 V / 23 kWh 电池；可变高度 160 mm；自动侧货门、HVAC、快换电池'
    ],
    hardware: [
      '传感器示例：1 LiDAR（Velodyne VLP-16 或 Ouster OS0）、3 相机、1 短距雷达（Continental ARS 系列）、1 GPS/IMU',
      '电子电气：NXP S32G3 网关（如 GOLDBOX 3）、Advantech MIC-733-AO（Jetson AGX Orin）自动驾驶计算、ADLINK SP2-IMX8 信息娱乐屏',
      '控制模块：转向/制动/BMS/DC-DC/OBC/门禁/照明；每轮一个电机控制器'
    ],
    cautions: [
      '概念原型，不是可购买成品；线控/相机/GNSS-IMU 具体型号未选定',
      '时间表为概念估计：首台原型约 8 个月，后续 4 台 4–5 个月、再 5 台 4 个月，可能调整'
    ],
    links: [
      {
        label: '官方 Delivery vehicle 页面',
        url: 'https://docs.autoware.org/main/reference-design/get-started/Delivery/'
      }
    ]
  }
]

const props = withDefaults(
  defineProps<{
    initialGroup?: TabId
    initialId?: string
  }>(),
  {
    initialGroup: 'all',
    initialId: ''
  }
)

const isTab = (value: string): value is TabId => tabs.some((tab) => tab.id === value)
const isItem = (value: string) => items.some((item) => item.id === value)

const activeTab = ref<TabId>(isTab(props.initialGroup) ? props.initialGroup : 'all')
const initialItem = items.find((item) => item.id === props.initialId)
const activeId = ref(
  initialItem && (activeTab.value === 'all' || initialItem.group === activeTab.value)
    ? initialItem.id
    : ''
)

const visibleItems = computed(() =>
  items.filter((item) => activeTab.value === 'all' || item.group === activeTab.value)
)
const activeItem = computed<GuideItem | null>(() => {
  const found = visibleItems.value.find((item) => item.id === activeId.value)
  return found ?? visibleItems.value[0] ?? null
})

watch(
  [() => props.initialGroup, () => props.initialId],
  ([group, id]) => {
    if (isTab(group)) activeTab.value = group
    if (isItem(id)) activeId.value = id
  }
)

function selectTab(id: TabId) {
  activeTab.value = id
  const current = visibleItems.value.find((item) => item.id === activeId.value)
  if (!current) activeId.value = visibleItems.value[0]?.id ?? ''
}

function selectItem(id: string) {
  activeId.value = id
}
</script>

<template>
  <div class="gc">
    <div class="gc-head">
      <div>
        <strong>设计指南与示例平台对比卡片</strong>
        <span>切换分类，点击卡片查看适用环境、关键特征、代表硬件与注意事项</span>
      </div>
    </div>

    <div class="gc-tabs" role="group" aria-label="筛选指南或示例平台">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        class="gc-tab"
        :class="{ active: activeTab === tab.id }"
        :aria-pressed="activeTab === tab.id"
        @click="selectTab(tab.id)"
      >
        <strong>{{ tab.label }}</strong>
        <small>{{ tab.hint }}</small>
      </button>
    </div>

    <div class="gc-grid">
      <button
        v-for="item in visibleItems"
        :key="item.id"
        type="button"
        class="gc-card"
        :class="{ active: activeItem?.id === item.id }"
        :style="{ '--item-color': item.color }"
        :aria-pressed="activeItem?.id === item.id"
        @click="selectItem(item.id)"
      >
        <div class="gc-card-top">
          <span class="gc-card-badge">{{ item.badge }}</span>
          <span class="gc-card-group">{{ item.group === 'guide' ? '指南' : '示例平台' }}</span>
        </div>
        <strong>{{ item.name }}</strong>
        <small>{{ item.en }}</small>
        <p>{{ item.summary }}</p>
        <div class="gc-tags">
          <span v-for="tag in item.tags" :key="tag">{{ tag }}</span>
        </div>
      </button>
    </div>

    <div v-if="activeItem" class="gc-detail" :style="{ '--item-color': activeItem.color }">
      <div class="gc-detail-head">
        <div>
          <span class="gc-detail-badge">{{ activeItem.badge }} · {{ activeItem.stage }}</span>
          <h3>{{ activeItem.name }} <small>{{ activeItem.en }}</small></h3>
        </div>
        <div class="gc-facts">
          <span><b>环境</b>{{ activeItem.environment }}</span>
          <span><b>定位</b>{{ activeItem.localization }}</span>
        </div>
      </div>
      <p class="gc-overview">{{ activeItem.overview }}</p>
      <div class="gc-detail-grid">
        <div>
          <h4>关键特征</h4>
          <ul>
            <li v-for="feature in activeItem.features" :key="feature">{{ feature }}</li>
          </ul>
        </div>
        <div>
          <h4>典型硬件 / 配置</h4>
          <ul>
            <li v-for="hardware in activeItem.hardware" :key="hardware">{{ hardware }}</li>
          </ul>
        </div>
        <div class="gc-caution">
          <h4>注意 / 边界</h4>
          <ul>
            <li v-for="caution in activeItem.cautions" :key="caution">{{ caution }}</li>
          </ul>
        </div>
      </div>
      <div class="gc-links">
        <template v-for="link in activeItem.links" :key="link.label">
          <a v-if="link.to" :href="withBase(link.to)">{{ link.label }} →</a>
          <a v-else :href="link.url" target="_blank" rel="noopener noreferrer">
            {{ link.label }} ↗
          </a>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.gc {
  margin: 18px 0 26px;
  padding: 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
}

.gc-head {
  margin-bottom: 10px;
}

.gc-head strong {
  display: block;
  font-size: 14px;
  color: var(--vp-c-text-1);
}

.gc-head span {
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.gc-tabs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 7px;
  margin-bottom: 10px;
}

.gc-tab {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  text-align: left;
  cursor: pointer;
}

.gc-tab strong {
  font-size: 12.5px;
}

.gc-tab small {
  font-size: 10.5px;
  color: var(--vp-c-text-3);
}

.gc-tab.active {
  border-color: var(--vp-c-brand-1);
  background: color-mix(in srgb, var(--vp-c-brand-1) 9%, var(--vp-c-bg));
  color: var(--vp-c-text-1);
}

.gc-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.gc-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
  min-width: 0;
  padding: 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 11px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.18s ease,
    transform 0.18s ease;
}

.gc-card:hover {
  border-color: var(--item-color);
  transform: translateY(-1px);
}

.gc-card.active {
  border-color: var(--item-color);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--item-color) 22%, transparent);
  background: color-mix(in srgb, var(--item-color) 7%, var(--vp-c-bg));
}

.gc-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  width: 100%;
  margin-bottom: 2px;
}

.gc-card-badge {
  padding: 1px 6px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--item-color) 14%, transparent);
  color: var(--item-color);
  font-size: 10px;
  font-weight: 650;
  line-height: 1.5;
}

.gc-card-group {
  font-size: 10px;
  color: var(--vp-c-text-3);
  white-space: nowrap;
}

.gc-card > strong {
  font-size: 13px;
  line-height: 1.35;
}

.gc-card > small {
  font-size: 10.5px;
  color: var(--vp-c-text-3);
}

.gc-card > p {
  margin: 4px 0 5px;
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.gc-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: auto;
}

.gc-tags span {
  padding: 1px 5px;
  border-radius: 5px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-3);
  font-size: 10px;
}

.gc-detail {
  margin-top: 12px;
  padding: 14px;
  border: 1px solid color-mix(in srgb, var(--item-color) 30%, var(--vp-c-divider));
  border-left: 4px solid var(--item-color);
  border-radius: 12px;
  background: var(--vp-c-bg);
}

.gc-detail-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.gc-detail-badge {
  display: inline-flex;
  padding: 2px 8px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--item-color) 13%, transparent);
  color: var(--item-color);
  font-size: 11px;
  font-weight: 650;
}

.gc-detail h3 {
  margin: 6px 0 0;
  font-size: 18px;
  line-height: 1.4;
}

.gc-detail h3 small {
  font-size: 12px;
  font-weight: 500;
  color: var(--vp-c-text-3);
}

.gc-facts {
  display: grid;
  gap: 4px;
  max-width: 46%;
  font-size: 11.5px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}

.gc-facts b {
  margin-right: 6px;
  color: var(--item-color);
}

.gc-overview {
  margin: 8px 0 11px;
  font-size: 13px;
  line-height: 1.75;
}

.gc-detail-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.gc-detail-grid > div {
  padding: 9px 10px;
  border-radius: 9px;
  background: var(--vp-c-bg-soft);
}

.gc-detail-grid h4 {
  margin: 0 0 4px;
  font-size: 11.5px;
  color: var(--item-color);
}

.gc-detail-grid ul {
  margin: 0;
  padding-left: 16px;
}

.gc-detail-grid li {
  margin: 3px 0;
  font-size: 12px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.gc-detail-grid .gc-caution h4 {
  color: #b45309;
}

.dark .gc-detail-grid .gc-caution h4 {
  color: #fbbf24;
}

.gc-links {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 10px;
}

.gc-links a {
  display: inline-flex;
  padding: 5px 9px;
  border-radius: 8px;
  background: var(--item-color);
  color: #fff;
  font-size: 11.5px;
  font-weight: 650;
  text-decoration: none;
}

.gc-links a:hover {
  opacity: 0.9;
}

@media (max-width: 960px) {
  .gc-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 760px) {
  .gc {
    padding: 12px;
  }

  .gc-tabs {
    grid-template-columns: 1fr;
  }

  .gc-grid {
    grid-template-columns: 1fr;
  }

  .gc-facts {
    max-width: 100%;
  }

  .gc-detail-grid {
    grid-template-columns: 1fr;
  }
}
</style>
