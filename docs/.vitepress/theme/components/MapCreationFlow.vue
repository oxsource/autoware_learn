<script setup lang="ts">
import { computed, ref, watch } from 'vue'

type RouteId = 'self' | 'pro' | 'quick'

interface MapStep {
  title: string
  short?: string
  tag: string
  summary: string
  outputs: string[]
  caution: string
}

interface MapRoute {
  id: RouteId
  name: string
  badge: string
  color: string
  headline: string
  bestFor: string
  avoid: string
  steps: MapStep[]
}

const routes: MapRoute[] = [
  {
    id: 'self',
    name: '自建：SLAM / 点云 + Vector Map Builder',
    badge: '通用推荐',
    color: '#3f2ee3',
    headline: '用已有 LiDAR / IMU / GNSS 数据建点云，再用 Vector Map Builder 画 Lanelet2，统一投影后交付三件套。',
    bestFor: '校园、园区、封闭测试场；已有建图传感器与采集数据，需要掌握完整制作流程。',
    avoid: '只想两天内跑通一条简单直道（改用快速验证）；或需要测绘级大范围城区地图（考虑 MMS / 服务商）。',
    steps: [
      {
        title: '采集与坐标系约定',
        tag: '采集',
        summary:
          '规划覆盖全部运行区域与回环的路线，尽量低速平稳并包含充分回环；同时记录 LiDAR、IMU、GNSS 与必要标定信息。',
        outputs: ['原始 rosbag / 点云数据', '车辆与传感器标定结果', '覆盖运行区域的采集轨迹'],
        caution: 'SLAM 会累积漂移；路线缺少回环、IMU 未标定或 GNSS 遮挡严重都会让点云变形。'
      },
      {
        title: '点云建图（SLAM 或 MMS）',
        short: '点云建图',
        tag: '点云',
        summary:
          '用 lidar_slam_ros2 / LIO-SAM 等导出点云；大范围高精度场景可改用 MMS。先检查回环是否成功、地图是否重影。',
        outputs: ['原始 pointcloud_map.pcd', '选型与实测误差记录'],
        caution: '官方对比只来自单一数据集、未用 IMU、仅位置误差，不能当通用排名；必须用自己的数据测试。'
      },
      {
        title: '点云预处理与分片',
        short: '预处理与分片',
        tag: '预处理',
        summary:
          '去离群点并降采样到约 0.1–0.2 m；PCD 约超过 2 GB 时用 autoware_pointcloud_divider 分片并生成 metadata。',
        outputs: ['pointcloud_map.pcd（或分片目录）', 'pointcloud_map_metadata.yaml'],
        caution: '分片工具会先删除输出目录已有文件；输出目录必须独立，且输入输出用绝对路径。'
      },
      {
        title: '制作 Lanelet2 矢量地图',
        short: '制作矢量地图',
        tag: '矢量',
        summary:
          '推荐 Vector Map Builder（浏览器、需账号，Import PCD → Create Lanelet2Maps → 画 lanelet/连线/限速/regulatory → Export）；单车道可用 bag2lanelet。',
        outputs: ['lanelet2_map.osm', '停止线/人行横道/红绿灯/减速带/检测区域'],
        caution: 'Vector Map Builder 的 MGRS 网格必须与点云、投影文件一致；bag2lanelet 只适合快速生成单车道。'
      },
      {
        title: '统一投影并验证三件套',
        short: '投影与验证',
        tag: '交付',
        summary:
          '需要 MGRS 时转换点云（注意 35 区限定），写 map_projector_info.yaml；用 planning_simulator 检查对齐、路径与场景行为。',
        outputs: ['map_projector_info.yaml', 'map_path 三件套目录', '规划仿真验证记录'],
        caution: '转换器输出 ASCII 且只有 X/Y/Z；非 UTM 35 区/南半球需改源码；未装 EGM2008 geoid 会高程归零。'
      }
    ]
  },
  {
    id: 'pro',
    name: '专业采集：MMS 或地图服务商',
    badge: '高精度 / 大范围',
    color: '#0891b2',
    headline: '把采集与制图交给专业 MMS 或 Autoware 兼容地图服务商，自己负责验收、投影对齐与规划仿真验证。',
    bestFor: '大范围城市/高速、要求测绘级精度、团队没有建图设备与人员。',
    avoid: '小场地、预算有限或希望完全掌控每次地图更新（自建更灵活）；TomTom 交付的是私有格式时需额外评估转换与限制。',
    steps: [
      {
        title: '明确范围、精度与交付格式',
        short: '明确范围与格式',
        tag: '需求',
        summary:
          '定义运行区域、精度/分辨率、更新频率与所需 map_path 文件；要求交付点云、矢量地图与投影信息，且矢量地图与点云同一坐标基准。',
        outputs: ['区域与精度需求', '交付物清单与验收标准'],
        caution: '只写“要高清地图”不够；提前约定投影类型、MGRS 网格、vertical_datum 与字段/元素要求。'
      },
      {
        title: '选择服务商与采集方案',
        short: '选择服务商',
        tag: '选型',
        summary:
          'MAP IV（SLAM，点云 + 矢量）、AISAN（MMS，点云 + 矢量）或 TomTom（MMS，矢量 AutoStream 格式）；确认 ROS 2 与 Lanelet2 兼容性。',
        outputs: ['服务商与方案确定', '采集排期与数据交付方式'],
        caution: 'TomTom 提供的是 AutoStream 而非 Lanelet2；早期 AutoStreamForAutoware 转换器有已知限制，需单独验证。'
      },
      {
        title: '验收点云与矢量成果',
        short: '验收成果',
        tag: '验收',
        summary:
          '检查点云离群点、重影、密度与分辨率；检查 lanelet 拓扑、限速、停止线、人行横道、红绿灯、减速带与检测区域是否完整。',
        outputs: ['验收后的 pointcloud_map.pcd', '验收后的 lanelet2_map.osm'],
        caution: '大图避免单文件直接加载；需要按约 2 GB 阈值评估降采样与分片，并保留 metadata。'
      },
      {
        title: '接收并固定投影信息',
        short: '接收投影信息',
        tag: '投影',
        summary:
          '确认 map_projector_info.yaml 的 projector_type（MGRS / Local / UTM 等）与 Lanelet2、点云一致；不要依赖已弃用的缺失回退。',
        outputs: ['map_projector_info.yaml', '投影与 MGRS 网格核对记录'],
        caution: '投影不一致会让定位与路径整体错位；缺少文件时 loader 的 fallback 已弃用。'
      },
      {
        title: '用规划仿真做最终验收',
        short: '规划仿真验收',
        tag: '验证',
        summary:
          '以 map_path 启动 planning simulator，检查点云与 lanelet 对齐、路径生成、限速与停止行为；再验证分片地图按位置加载。',
        outputs: ['planning simulator 验收记录', '可部署的 map_path 目录'],
        caution: '服务商验收通过不等于 Autoware 可用；必须在本站规划仿真与目标车辆/环境中验证。'
      }
    ]
  },
  {
    id: 'quick',
    name: '快速验证：bag2lanelet + 已有地图',
    badge: '最快跑通',
    color: '#0d9488',
    headline: '用尽量少的步骤得到可跑通的简单车道地图，用于验证描述包、启动流程与基础规划，而不是上线高精地图。',
    bestFor: '第一次集成、单车道直道/简单环线试验、只需要验证车辆与规划闭环。',
    avoid: '多车道、复杂路口、完整 ODD 或长期维护的正式地图（应转自建或专业路线）。',
    steps: [
      {
        title: '准备带自车位姿的 rosbag',
        short: '准备 rosbag',
        tag: '数据',
        summary:
          '在目标简单路线录制包含传感器与自车位姿的 bag；可先复用 Demo 数据或已有小范围点云测试地图。',
        outputs: ['单车道测试 rosbag', '简单场景点云/样例地图'],
        caution: '数据范围与车道结构越简单越容易成功；缺少位姿或范围过大时 bag2lanelet 结果可能不可用。'
      },
      {
        title: '用 autoware_tools 快速生成地图',
        short: '快速生成地图',
        tag: '生成',
        summary:
          '导入 tools.repos 并构建工具包；用 bag2lanelet 从自车位姿快速生成单车道简单 Lanelet2 地图，补齐点云与投影信息。',
        outputs: ['简单 lanelet2_map.osm', '配套 pointcloud_map.pcd', 'map_projector_info.yaml'],
        caution: 'bag2lanelet 只能生成简单单车道；复杂路网请改用 Vector Map Builder 或服务商。'
      },
      {
        title: '按默认三件套命名',
        short: '整理三件套',
        tag: '整理',
        summary:
          '把 lanelet2_map.osm、pointcloud_map.pcd 与 map_projector_info.yaml 放进同一 map_path 目录，先使用默认文件名减少参数变量。',
        outputs: ['最小 map_path 目录'],
        caution: '文件名不是默认值时必须在 launch 中传 lanelet2_map_file / pointcloud_map_file；map_path 是目录而非文件。'
      },
      {
        title: '规划仿真验证并决定是否升级',
        short: '验证并决策',
        tag: '验证',
        summary:
          '用 planning simulator 设置 P / G / Auto，确认路径、停止行为与对齐；若场景变复杂、需多车道或正式运营，切换到自建或专业路线。',
        outputs: ['跑通记录', '后续地图路线决策'],
        caution: '快速验证地图不适合直接作为长期生产地图；升级路线前先冻结所需 ODD 与地图要素清单。'
      }
    ]
  }
]

const props = withDefaults(
  defineProps<{
    initialRoute?: RouteId
  }>(),
  {
    initialRoute: 'self'
  }
)

const isRoute = (value: string): value is RouteId => routes.some((route) => route.id === value)
const activeRouteId = ref<RouteId>(isRoute(props.initialRoute) ? props.initialRoute : 'self')
const stepIndex = ref(0)

const activeRoute = computed(
  () => routes.find((route) => route.id === activeRouteId.value) ?? routes[0]
)
const activeStep = computed(
  () => activeRoute.value.steps[stepIndex.value] ?? activeRoute.value.steps[0]
)

watch(
  () => props.initialRoute,
  (value) => {
    if (isRoute(value)) activeRouteId.value = value
  }
)

watch(activeRouteId, () => {
  stepIndex.value = 0
})

const selectRoute = (id: RouteId) => {
  activeRouteId.value = id
}

const selectStep = (index: number) => {
  stepIndex.value = Math.max(0, Math.min(index, activeRoute.value.steps.length - 1))
}

const move = (offset: number) => {
  selectStep(stepIndex.value + offset)
}
</script>

<template>
  <div class="mcf">
    <div class="mcf-head">
      <strong>地图制作流程与路线选择</strong>
      <span>先选路线，再按步骤查看产物与风险；三条路线最终都交付同一套 map_path 三件套</span>
    </div>

    <div class="mcf-tabs" role="group" aria-label="地图制作路线">
      <button
        v-for="route in routes"
        :key="route.id"
        type="button"
        class="mcf-tab"
        :class="{ active: route.id === activeRouteId }"
        :style="{ '--route-color': route.color }"
        :aria-pressed="route.id === activeRouteId"
        @click="selectRoute(route.id)"
      >
        <span class="mcf-tab-badge">{{ route.badge }}</span>
        <span class="mcf-tab-name">{{ route.name }}</span>
      </button>
    </div>

    <div class="mcf-body" :style="{ '--route-color': activeRoute.color }">
      <div class="mcf-intro">
        <p class="mcf-headline">{{ activeRoute.headline }}</p>
        <div class="mcf-fit">
          <p><strong>适合</strong> {{ activeRoute.bestFor }}</p>
          <p><strong>慎选</strong> {{ activeRoute.avoid }}</p>
        </div>
      </div>

      <ol class="mcf-steps" aria-label="制作步骤">
        <li v-for="(step, index) in activeRoute.steps" :key="step.title">
          <button
            type="button"
            class="mcf-step"
            :class="{ active: index === stepIndex }"
            :aria-pressed="index === stepIndex"
            @click="selectStep(index)"
          >
            <span class="mcf-step-no">{{ index + 1 }}</span>
            <span class="mcf-step-text">
              <strong>{{ step.short ?? step.title }}</strong>
              <small>{{ step.tag }}</small>
            </span>
          </button>
        </li>
      </ol>

      <div class="mcf-detail">
        <div class="mcf-detail-top">
          <span class="mcf-step-badge">第 {{ stepIndex + 1 }} / {{ activeRoute.steps.length }} 步 · {{ activeStep.tag }}</span>
          <div class="mcf-nav">
            <button type="button" :disabled="stepIndex <= 0" @click="move(-1)">上一步</button>
            <button type="button" :disabled="stepIndex >= activeRoute.steps.length - 1" @click="move(1)">下一步</button>
          </div>
        </div>
        <h3>{{ activeStep.title }}</h3>
        <p class="mcf-summary">{{ activeStep.summary }}</p>
        <div class="mcf-grid">
          <div>
            <h4>关键产物</h4>
            <ul>
              <li v-for="item in activeStep.outputs" :key="item">{{ item }}</li>
            </ul>
          </div>
          <div class="mcf-caution">
            <h4>注意 / 风险</h4>
            <p>{{ activeStep.caution }}</p>
          </div>
        </div>
      </div>
    </div>

    <div class="mcf-contract" aria-label="统一交付契约">
      <span>统一交付契约</span>
      <code>lanelet2_map.osm</code>
      <code>pointcloud_map.pcd</code>
      <code>map_projector_info.yaml</code>
      <small>分片点云另需 pointcloud_map_metadata.yaml，且投影与 MGRS 网格必须一致</small>
    </div>
  </div>
</template>

<style scoped>
.mcf {
  margin: 18px 0 26px;
  padding: 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
}

.mcf-head {
  margin-bottom: 12px;
}

.mcf-head strong {
  display: block;
  font-size: 14px;
  color: var(--vp-c-text-1);
}

.mcf-head span {
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.mcf-tabs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.mcf-tab {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 11px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.18s ease,
    background 0.18s ease;
}

.mcf-tab:hover {
  border-color: var(--route-color);
}

.mcf-tab.active {
  border-color: var(--route-color);
  background: color-mix(in srgb, var(--route-color) 11%, var(--vp-c-bg));
  color: var(--vp-c-text-1);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--route-color) 20%, transparent);
}

.mcf-tab-badge {
  align-self: flex-start;
  padding: 2px 7px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--route-color) 15%, transparent);
  color: var(--route-color);
  font-size: 10.5px;
  font-weight: 700;
}

.mcf-tab-name {
  font-size: 12.5px;
  font-weight: 650;
  line-height: 1.45;
}

.mcf-body {
  margin-top: 12px;
  padding: 14px;
  border: 1px solid color-mix(in srgb, var(--route-color) 28%, var(--vp-c-divider));
  border-radius: 12px;
  background: var(--vp-c-bg);
}

.mcf-headline {
  margin: 0 0 8px;
  font-size: 14px;
  line-height: 1.7;
  color: var(--vp-c-text-1);
}

.mcf-fit {
  display: grid;
  gap: 4px;
  padding: 9px 11px;
  border-radius: 9px;
  background: var(--vp-c-bg-soft);
}

.mcf-fit p {
  margin: 0;
  font-size: 12px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.mcf-fit strong {
  margin-right: 6px;
  color: var(--route-color);
}

.mcf-steps {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 6px;
  padding: 0;
  margin: 12px 0;
  list-style: none;
}

.mcf-step {
  display: flex;
  align-items: center;
  gap: 7px;
  width: 100%;
  min-height: 48px;
  padding: 7px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 9px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  text-align: left;
  cursor: pointer;
}

.mcf-step:hover {
  border-color: var(--route-color);
}

.mcf-step.active {
  border-color: var(--route-color);
  background: color-mix(in srgb, var(--route-color) 10%, var(--vp-c-bg));
  color: var(--vp-c-text-1);
}

.mcf-step-no {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 999px;
  background: var(--route-color);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
}

.mcf-step-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.mcf-step-text strong {
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  font-size: 11.5px;
  line-height: 1.35;
}

.mcf-step-text small {
  margin-top: 2px;
  font-size: 10px;
  color: var(--vp-c-text-3);
}

.mcf-detail {
  padding: 12px;
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.mcf-detail-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.mcf-step-badge {
  padding: 2px 8px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--route-color) 14%, transparent);
  color: var(--route-color);
  font-size: 11px;
  font-weight: 650;
}

.mcf-nav {
  display: flex;
  gap: 6px;
}

.mcf-nav button {
  padding: 5px 9px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  cursor: pointer;
}

.mcf-nav button:hover:not(:disabled) {
  border-color: var(--route-color);
  color: var(--vp-c-text-1);
}

.mcf-nav button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.mcf-detail h3 {
  margin: 10px 0 6px;
  font-size: 17px;
  line-height: 1.4;
}

.mcf-summary {
  margin: 0 0 10px;
  font-size: 13.5px;
  line-height: 1.75;
}

.mcf-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
  gap: 10px;
}

.mcf-grid > div {
  padding: 9px 11px;
  border-radius: 9px;
  background: var(--vp-c-bg);
}

.mcf-grid h4 {
  margin: 0 0 4px;
  font-size: 11.5px;
  color: var(--route-color);
}

.mcf-grid ul {
  margin: 0;
  padding-left: 17px;
}

.mcf-grid li,
.mcf-grid p {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.mcf-caution h4 {
  color: #b45309;
}

.dark .mcf-caution h4 {
  color: #fbbf24;
}

.mcf-contract {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  margin-top: 12px;
  padding: 9px 11px;
  border: 1px dashed var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  font-size: 11.5px;
}

.mcf-contract > span {
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.mcf-contract code {
  padding: 2px 6px;
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  font-size: 11px;
}

.mcf-contract small {
  flex-basis: 100%;
  color: var(--vp-c-text-3);
  font-size: 11px;
  line-height: 1.55;
}

@media (max-width: 760px) {
  .mcf {
    padding: 12px;
  }

  .mcf-tabs {
    grid-template-columns: 1fr;
  }

  .mcf-steps {
    grid-template-columns: 1fr;
  }

  .mcf-grid {
    grid-template-columns: 1fr;
  }

  .mcf-step {
    min-height: 42px;
  }

  .mcf-step-text strong {
    -webkit-line-clamp: 1;
  }
}
</style>
