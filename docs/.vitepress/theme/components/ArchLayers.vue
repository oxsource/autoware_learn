<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'

interface Layer {
  id: string
  name: string
  en: string
  tech: string
  color: string
  summary: string
  points: string[]
  page: string
}

const layers: Layer[] = [
  {
    id: 'sensing',
    name: '传感',
    en: 'Sensing',
    tech: 'LiDAR · Camera · Radar · GNSS / INS drivers',
    color: '#3f2ee3',
    summary:
      '接收车上各类传感器原始数据并做时间同步、坐标转换与点云预处理，输出下游可消费的标准 ROS 2 消息。',
    points: [
      '输入：LiDAR 点云、相机图像、毫米波雷达、GNSS/INS 等',
      '输出：标准化 PointCloud2、Image、雷达目标与车辆定位原始信息',
      '关注点：驱动、时间同步、TF 静态变换与传感器标定外参'
    ],
    page: '/architecture/components-environment'
  },
  {
    id: 'map',
    name: '地图',
    en: 'Map',
    tech: 'Lanelet2 · PCD · map projection',
    color: '#0284c7',
    summary:
      '加载 Autoware 需要的三类地图数据：Lanelet2 矢量地图、PCD 点云地图与投影信息，供定位、感知与规划使用。',
    points: [
      'Lanelet2：车道、路口、停止线、人行横道、红绿灯与限速等规则',
      'PCD 点云：用于 NDT 等点云定位与感知验证',
      '地图目录与投影信息由 map_path 指定，通常位于 ~/autoware_data/maps'
    ],
    page: '/tutorials/integration/maps'
  },
  {
    id: 'localization',
    name: '定位',
    en: 'Localization',
    tech: 'GNSS / INS · LiDAR matching · EKF · NDT',
    color: '#0891b2',
    summary:
      '融合卫星、惯导、LiDAR 点云匹配与轮速等信息，估计车辆在地图坐标系中的位姿、速度与姿态。',
    points: [
      'GNSS/INS 提供全局位置与航向，可配合 Eagleye 等低成本方案',
      'LiDAR 点云与 PCD 地图匹配（如 NDT）提升局部精度',
      'EKF 等滤波器融合多源结果，输出下游需要的车辆状态'
    ],
    page: '/architecture/components-environment'
  },
  {
    id: 'perception',
    name: '感知',
    en: 'Perception',
    tech: '3D detection · segmentation · traffic light',
    color: '#0d9488',
    summary:
      '从传感器数据中识别车辆、行人、障碍物与红绿灯状态，并把结果转换成规划与控制可以使用的对象列表。',
    points: [
      '目标识别：CenterPoint 等 3D 检测模型与相机检测模型',
      '障碍物分割与占用栅格，用于避障与可行驶区域判断',
      '红绿灯检测/分类与融合；无 GPU 时可切换 CPU 方案'
    ],
    page: '/architecture/components-environment'
  },
  {
    id: 'planning',
    name: '规划',
    en: 'Planning',
    tech: 'mission · behavior · motion · validation',
    color: '#d97706',
    summary:
      '根据路线、地图、感知结果与运行模式，按行为决策 → 运动规划 → 轨迹校验的分层输出安全可行的轨迹与速度。',
    points: [
      'Mission：接收路线/目标并管理任务状态',
      'Behavior：变道、靠边、避障、红绿灯、人行横道等行为决策',
      'Motion + Validation：生成轨迹并校验速度、曲率与安全约束'
    ],
    page: '/architecture/components-planning'
  },
  {
    id: 'control',
    name: '控制',
    en: 'Control',
    tech: 'trajectory follower · shift decider · command gate · MRM',
    color: '#db2777',
    summary:
      '跟踪规划轨迹生成转向、加速与制动指令，并在发出前通过命令门控、运行模式与最小风险机动保证安全。',
    points: [
      '轨迹跟踪：根据车辆运动学模型计算控制量',
      'Vehicle command gate：检查模式、限幅与紧急情况',
      'MRM 与 checkers：异常时执行最小风险机动或安全停车'
    ],
    page: '/architecture/components-planning'
  },
  {
    id: 'vehicle',
    name: '车辆接口',
    en: 'Vehicle Interface',
    tech: 'vehicle_interface · drive-by-wire · vehicle status',
    color: '#7c3aed',
    summary:
      'Autoware 与线控底盘之间的适配层：把控制命令转为底盘指令，并把车辆状态与故障信息回报给系统。',
    points: [
      '接收 vehicle_cmd_gate 的转向、速度、挡位等命令并驱动车辆',
      '向 Autoware 上报车辆状态、控制模式与故障信息',
      '按底盘选择 Ackermann 或差速模型，适配线控协议'
    ],
    page: '/tutorials/integration/vehicle-interface'
  }
]

const activeId = ref('planning')
const active = computed(() => layers.find((layer) => layer.id === activeId.value) ?? layers[0])
const architecture2Note = '架构 2.0：Generator 生成候选轨迹，Selector 评估挑选（Autoware 2.0.0 中 Selector 尚未启用）'
</script>

<template>
  <div class="al-wrap">
    <div class="al-main">
      <div class="al-list" role="tablist" aria-label="Autoware 七栈组件">
        <button
          v-for="(layer, index) in layers"
          :key="layer.id"
          type="button"
          class="al-layer"
          :class="{ 'is-active': layer.id === activeId }"
          :style="{ '--layer-color': layer.color }"
          role="tab"
          :aria-selected="layer.id === activeId"
          @click="activeId = layer.id"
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
      </div>
      <p class="al-note">
        <span class="al-note-dot" aria-hidden="true" />
        {{ architecture2Note }}
      </p>
    </div>

    <div class="al-detail" :style="{ '--layer-color': active.color }" aria-live="polite">
      <div class="al-detail-head">
        <span class="al-badge">{{ active.en }}</span>
        <h3>{{ active.name }}</h3>
      </div>
      <p class="al-summary">{{ active.summary }}</p>
      <ul class="al-points">
        <li v-for="point in active.points" :key="point">{{ point }}</li>
      </ul>
      <div class="al-detail-foot">
        <div class="al-tech-box">
          <span>关键接口 / 组件</span>
          <code>{{ active.tech }}</code>
        </div>
        <a class="al-link" :href="withBase('/architecture/')">继续阅读架构页 →</a>
      </div>
      <p class="al-hint">点击左侧任一栈查看职责与产出；完整说明见「架构设计」与「教程」对应页面。</p>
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
  gap: 7px;
}

.al-layer {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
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

.al-layer.is-active {
  border-color: var(--layer-color);
  background: color-mix(in srgb, var(--layer-color) 10%, var(--vp-c-bg));
  box-shadow: 0 12px 26px -22px var(--layer-color);
}

.al-index {
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  font-weight: 700;
  color: var(--layer-color);
  flex-shrink: 0;
}

.al-body {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1;
}

.al-title {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--vp-c-text-1);
  line-height: 1.35;
}

.al-en {
  font-size: 10.5px;
  font-weight: 500;
  color: var(--vp-c-text-3);
}

.al-tech {
  font-size: 11px;
  color: var(--vp-c-text-3);
  line-height: 1.45;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.al-arrow {
  color: var(--vp-c-text-3);
  font-size: 13px;
  flex-shrink: 0;
  transition:
    transform 0.2s,
    color 0.2s;
}

.al-layer:hover .al-arrow,
.al-layer.is-active .al-arrow {
  color: var(--layer-color);
  transform: translateX(2px);
}

.al-note {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  margin: 0;
  padding: 9px 12px;
  border: 1px dashed var(--vp-c-divider);
  border-radius: 10px;
  font-size: 11.5px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-soft);
}

.al-note-dot {
  flex-shrink: 0;
  width: 7px;
  height: 7px;
  margin-top: 0.45em;
  border-radius: 50%;
  background: var(--aw-cyan);
}

.al-detail {
  padding: 20px;
  border: 1px solid var(--vp-c-divider);
  border-top: 3px solid var(--layer-color);
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
  transition: border-color 0.2s;
  min-width: 0;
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
  font-size: 20px;
  line-height: 1.3;
  font-weight: 750;
  color: var(--vp-c-text-1);
}

.al-summary {
  margin: 12px 0 0;
  font-size: 13.5px;
  line-height: 1.8;
  color: var(--vp-c-text-2);
}

.al-points {
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.al-points li {
  position: relative;
  padding-left: 16px;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.al-points li::before {
  content: '';
  position: absolute;
  left: 2px;
  top: 0.62em;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--layer-color);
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
  border-radius: 10px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
}

.al-tech-box span {
  font-size: 10px;
  font-weight: 650;
  letter-spacing: 0.06em;
  color: var(--vp-c-text-3);
}

.al-tech-box code {
  padding: 0;
  background: transparent;
  font-size: 11.5px;
  line-height: 1.55;
  color: var(--vp-c-text-1);
  word-break: break-word;
}

.al-link {
  align-self: flex-start;
  font-size: 12px;
  font-weight: 650;
  color: var(--vp-c-brand-1);
  text-decoration: none;
}

.al-link:hover {
  text-decoration: underline;
}

.al-hint {
  margin: 12px 0 0;
  font-size: 11px;
  color: var(--vp-c-text-3);
}

@media (max-width: 900px) {
  .al-wrap {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .al-detail {
    padding: 16px;
  }
}
</style>
