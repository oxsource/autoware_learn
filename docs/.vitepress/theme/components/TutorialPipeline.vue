<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { withBase } from 'vitepress'

interface PipelineStep {
  id: number
  title: string
  en: string
  tag: string
  color: string
  summary: string
  deliverable: string
  checkpoint: string
  page: { label: string; to: string }
}

const steps: PipelineStep[] = [
  {
    id: 1,
    title: '创建自己的 Autoware 元仓库',
    en: 'Create your Autoware repositories',
    tag: '仓库',
    color: '#3f2ee3',
    summary:
      '准备车载计算平台、线控与 LiDAR；fork autoware 与 autoware_launch，复制车辆/传感器包骨架并加入 autoware.repos。',
    deliverable: '元仓库 fork、YOUR_VEHICLE_launch、YOUR_SENSOR_KIT_launch、更新后的 .repos',
    checkpoint: 'planning simulator 能按 vehicle_model / sensor_model 加载你的描述包并在样例地图上运行。',
    page: { label: 'T2 总体流程与仓库', to: '/tutorials/integration/overview' }
  },
  {
    id: 2,
    title: '创建车辆与传感器模型并标定',
    en: 'Create vehicle and sensor models & calibrate',
    tag: '模型与标定',
    color: '#0891b2',
    summary:
      '填写车辆尺寸与 URDF，整理传感器安装位姿与内参，完成手动初值、地面/LiDAR/相机/IMU 标定并写回描述包。',
    deliverable: 'vehicle_info 参数、URDF/xacro、传感器标定 YAML、相机内参与外参',
    checkpoint: 'RViz 中各传感器坐标系合理，点云/图像对齐，静态场景定位不漂移。',
    page: { label: 'T3 车辆/传感器模型与标定', to: '/tutorials/integration/vehicle-sensor' }
  },
  {
    id: 3,
    title: '创建车辆接口',
    en: 'Create the vehicle interface',
    tag: '线控',
    color: '#d97706',
    summary:
      '实现 vehicle_interface：把控制命令转换为底盘指令并驱动车辆，同时把底盘状态解码为 Autoware 车辆状态话题。',
    deliverable: 'vehicle_interface 包与 launch、类型 A/B 命令映射、状态与安全逻辑',
    checkpoint: '手动发命令能观察转向/加减速/挡位与灯光，闭环状态话题与兼容性测试通过。',
    page: { label: 'T4 车辆接口', to: '/tutorials/integration/vehicle-interface' }
  },
  {
    id: 4,
    title: '创建地图',
    en: 'Create the maps',
    tag: '地图',
    color: '#7c3aed',
    summary:
      '制作点云地图与 Lanelet2 矢量地图，补齐投影文件并统一 MGRS 网格；大图做降采样与分片。',
    deliverable: 'pointcloud_map.pcd、lanelet2_map.osm、map_projector_info.yaml（及 metadata）',
    checkpoint: 'planning simulator 中点云与 lanelet 对齐，路径、停止线与人行横道等行为符合预期。',
    page: { label: 'T5 建图与地图', to: '/tutorials/integration/maps' }
  },
  {
    id: 5,
    title: '启动 Autoware',
    en: 'Launch Autoware',
    tag: '启动',
    color: '#0d9488',
    summary:
      '使用 autoware.launch.xml 按模块启动；有 GNSS 可自动初始化，否则用 P 手动设初始位姿，G 设目标并切 AUTO。',
    deliverable: '各模块正常启动、初始位姿与目标位姿、可切换 AUTO 的运行实例',
    checkpoint: '定位/感知/规划/控制状态正常，车辆沿规划路径行驶，可随时按 STOP 退出。',
    page: { label: 'T6 启动、调参与评测', to: '/tutorials/integration/launch-tuning' }
  },
  {
    id: 6,
    title: '调参与性能评测',
    en: 'Tune parameters and evaluate performance',
    tag: '调参评测',
    color: '#db2777',
    summary:
      '按环境调定位、感知与规划参数；用控制性能分析、PlotJuggler 与实时性能方法定位瓶颈并验证改动。',
    deliverable: '适配车辆/环境的参数集、控制器跟踪指标与实时性能测量记录',
    checkpoint: '改动前后有可复现指标对比，且不牺牲安全边界；参数变更已记录到配置包。',
    page: { label: 'T6 启动、调参与评测', to: '/tutorials/integration/launch-tuning' }
  },
  {
    id: 7,
    title: '在 AWSIM 中集成车辆',
    en: 'Integrate your vehicle in AWSIM',
    tag: '数字孪生',
    color: '#0284c7',
    summary:
      '在 Unity 工程中加入车辆 3D 模型、传感器 URDF 与自定义环境，用 e2e_simulator.launch.xml 接入 Autoware。',
    deliverable: 'AWSIM 车辆与环境场景、可加载的自定义 vehicle/sensor model',
    checkpoint: 'AWSIM 中传感器数据与时钟进入 Autoware，能在仿真中完成自动驾驶闭环。',
    page: { label: 'T6 AWSIM 集成', to: '/tutorials/integration/launch-tuning' }
  },
  {
    id: 8,
    title: '集成额外传感器',
    en: 'Integrate additional sensors',
    tag: '扩展传感器',
    color: '#b45309',
    summary:
      '以相机为例：选择 GMSL2 / USB / GigE 接口，准备 V4L2 设备与驱动，完成标定、时间同步并接入感知管线。',
    deliverable: '相机驱动 launch、去畸变图像与 camera_info、外参标定、感知/融合配置',
    checkpoint: '目标话题稳定发布，图像与 LiDAR 对齐；按需开启相机检测或相机-LiDAR 融合。',
    page: { label: 'T6 额外传感器与 T3 相机', to: '/tutorials/integration/launch-tuning' }
  }
]

const props = withDefaults(
  defineProps<{
    initialStep?: number
    focusSteps?: number[]
  }>(),
  {
    initialStep: 1,
    focusSteps: () => []
  }
)

const clamp = (value: number) => Math.max(1, Math.min(steps.length, Math.round(value || 1)))
const activeId = ref(clamp(props.initialStep))

const active = computed(() => steps.find((step) => step.id === activeId.value) ?? steps[0])
const focusSet = computed(() => new Set(props.focusSteps))

watch(
  () => props.initialStep,
  (value) => {
    activeId.value = clamp(Number(value))
  }
)

const select = (id: number) => {
  activeId.value = id
}

const move = (offset: number) => {
  activeId.value = clamp(activeId.value + offset)
}
</script>

<template>
  <div class="tp">
    <div class="tp-head">
      <div>
        <strong>实车集成 8 步管线</strong>
        <span>点击步骤查看交付物、过关检查点与对应教程页面</span>
      </div>
      <span v-if="focusSet.size" class="tp-focus-hint">描边步骤为本页重点</span>
    </div>

    <div class="tp-track" role="group" aria-label="实车集成八步管线">
      <button
        v-for="step in steps"
        :key="step.id"
        type="button"
        class="tp-node"
        :class="{ active: step.id === activeId, focus: focusSet.has(step.id) }"
        :style="{ '--step-color': step.color }"
        :aria-pressed="step.id === activeId"
        @click="select(step.id)"
      >
        <span class="tp-num">{{ step.id }}</span>
        <span class="tp-label">{{ step.tag }}</span>
      </button>
    </div>

    <div class="tp-panel" :style="{ '--step-color': active.color }">
      <div class="tp-panel-top">
        <span class="tp-badge">第 {{ active.id }} / 8 步 · {{ active.tag }}</span>
        <span v-if="focusSet.has(active.id)" class="tp-focus-badge">本页重点</span>
      </div>
      <h3>{{ active.title }}</h3>
      <p class="tp-en">{{ active.en }}</p>
      <p class="tp-summary">{{ active.summary }}</p>

      <dl class="tp-detail">
        <div>
          <dt>关键交付物</dt>
          <dd>{{ active.deliverable }}</dd>
        </div>
        <div>
          <dt>过关检查点</dt>
          <dd>{{ active.checkpoint }}</dd>
        </div>
      </dl>

      <div class="tp-actions">
        <a class="tp-link" :href="withBase(active.page.to)">
          {{ active.page.label }}
          <span aria-hidden="true">→</span>
        </a>
        <div class="tp-nav">
          <button type="button" :disabled="activeId <= 1" @click="move(-1)">上一步</button>
          <button type="button" :disabled="activeId >= steps.length" @click="move(1)">下一步</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tp {
  margin: 18px 0 26px;
  padding: 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
}

.tp-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}

.tp-head strong {
  display: block;
  font-size: 14px;
  color: var(--vp-c-text-1);
}

.tp-head span {
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.tp-focus-hint {
  padding: 3px 8px;
  border: 1px dashed var(--vp-c-brand-1);
  border-radius: 999px;
}

.tp-track {
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  gap: 8px;
}

.tp-node {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  min-width: 0;
  padding: 9px 4px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 11px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition:
    border-color 0.18s ease,
    transform 0.18s ease,
    background 0.18s ease;
}

.tp-node:hover {
  border-color: var(--step-color);
  transform: translateY(-1px);
}

.tp-node.active {
  border-color: var(--step-color);
  background: color-mix(in srgb, var(--step-color) 12%, var(--vp-c-bg));
  color: var(--vp-c-text-1);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--step-color) 24%, transparent);
}

.tp-node.focus:not(.active) {
  border-style: dashed;
  border-color: var(--step-color);
}

.tp-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 999px;
  background: var(--step-color);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
}

.tp-label {
  display: -webkit-box;
  max-width: 100%;
  overflow: hidden;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  white-space: normal;
  text-align: center;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.25;
}

.tp-panel {
  margin-top: 12px;
  padding: 15px;
  border: 1px solid color-mix(in srgb, var(--step-color) 32%, var(--vp-c-divider));
  border-left: 4px solid var(--step-color);
  border-radius: 12px;
  background: var(--vp-c-bg);
}

.tp-panel-top {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.tp-badge,
.tp-focus-badge {
  display: inline-flex;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
}

.tp-badge {
  background: color-mix(in srgb, var(--step-color) 14%, var(--vp-c-bg-soft));
  color: var(--step-color);
}

.tp-focus-badge {
  border: 1px dashed var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.tp-panel h3 {
  margin: 10px 0 2px;
  font-size: 18px;
  line-height: 1.35;
}

.tp-en {
  margin: 0 0 8px;
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.tp-summary {
  margin: 0 0 12px;
  font-size: 13.5px;
  line-height: 1.75;
}

.tp-detail {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin: 0 0 14px;
}

.tp-detail > div {
  padding: 10px 11px;
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.tp-detail dt {
  margin-bottom: 4px;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--step-color);
}

.tp-detail dd {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.tp-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.tp-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 12px;
  border-radius: 9px;
  background: var(--step-color);
  color: #fff;
  font-size: 13px;
  font-weight: 650;
  text-decoration: none;
}

.tp-link:hover {
  opacity: 0.9;
}

.tp-nav {
  display: flex;
  gap: 6px;
}

.tp-nav button {
  padding: 6px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 12px;
  cursor: pointer;
}

.tp-nav button:hover:not(:disabled) {
  border-color: var(--step-color);
  color: var(--vp-c-text-1);
}

.tp-nav button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

@media (max-width: 760px) {
  .tp {
    padding: 12px;
  }

  .tp-track {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .tp-detail {
    grid-template-columns: 1fr;
  }

  .tp-label {
    font-size: 11px;
  }
}
</style>
