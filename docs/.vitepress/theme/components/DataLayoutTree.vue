<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'

type FocusId = 'overview' | 'models' | 'samples' | 'args'
type NodeKind = 'root' | 'dir' | 'sub' | 'file'

interface TreeNode {
  id: string
  label: string
  path: string
  depth: number
  kind: NodeKind
  icon: string
  groups: FocusId[]
  badges: string[]
  summary: string
  writer: string
  reader: string
  arg: string
  note: string
  links?: { label: string; to: string }[]
}

const focusTabs: { id: FocusId; label: string; hint: string }[] = [
  { id: 'overview', label: '整体布局', hint: '资产型目录与用途' },
  { id: 'models', label: '模型', hint: 'artifacts / ml_models' },
  { id: 'samples', label: '样例与回放', hint: 'demo_artifacts / maps / recordings' },
  { id: 'args', label: '启动参数', hint: 'data_path / map_path' }
]

const focusDefault: Record<FocusId, string> = {
  overview: 'root',
  models: 'ml_models',
  samples: 'maps',
  args: 'ml_models'
}

const nodes: TreeNode[] = [
  {
    id: 'root',
    label: '~/autoware_data/',
    path: '~/autoware_data/',
    depth: 0,
    kind: 'root',
    icon: '◆',
    groups: ['overview', 'models', 'samples', 'args'],
    badges: ['根目录'],
    summary:
      'Autoware 运行资产的根目录：2.0.0 采用资产型布局，模型、地图、录制与场景分开存放；Docker 开发示例与 devcontainer 会挂载它。',
    writer: 'artifacts（写入 ml_models/）、demo_artifacts（写入 maps/ 与 recordings/）或用户手工放置',
    reader: '启动文件通过 map_path 与 data_path 分别指向具体子目录，不会直接读取根目录',
    arg: '容器内挂载点：/home/aw/autoware_data',
    note: '不要把 data_path 指向这里：默认 data_path 只指向 ml_models/。'
  },
  {
    id: 'assets',
    label: 'assets/',
    path: '~/autoware_data/assets/',
    depth: 1,
    kind: 'dir',
    icon: '▸',
    groups: ['overview'],
    badges: ['资产型布局'],
    summary:
      '2.0.0 资产型布局列出的目录之一，用于其他运行资产；当前主要安装与仿真教程不直接依赖它。',
    writer: '按需由用户或后续工具准备',
    reader: '具体消费方由使用该资产的组件决定',
    arg: '无默认启动参数直接指向',
    note: '初学阶段可先忽略；重点是 maps/、ml_models/ 与 recordings/。'
  },
  {
    id: 'maps',
    label: 'maps/',
    path: '~/autoware_data/maps/',
    depth: 1,
    kind: 'dir',
    icon: '▸',
    groups: ['overview', 'samples', 'args'],
    badges: ['demo_artifacts', 'map_path'],
    summary:
      '地图目录：每个子目录是一张完整地图。样例地图由 demo_artifacts 下载解压；自己的地图也放在这里。',
    writer: 'demo_artifacts（样例与 CARLA 地图）或用户自己制作/拷贝的地图',
    reader: 'Map 组件与启动文件通过 map_path 读取具体地图目录（不是 maps/ 本身）',
    arg: 'map_path:=$HOME/autoware_data/maps/<map-name>',
    note: '在 ros2 launch 参数里用 $HOME，不要写 ~；完整地图一般含 lanelet2_map.osm、pointcloud_map.pcd、map_projector_info.yaml。'
  },
  {
    id: 'sample-map-planning',
    label: 'sample-map-planning/',
    path: '~/autoware_data/maps/sample-map-planning/',
    depth: 2,
    kind: 'sub',
    icon: '▸',
    groups: ['samples', 'args'],
    badges: ['demo_artifacts', '规划仿真'],
    summary: '规划仿真（planning_simulator.launch.xml）使用的样例地图；解压后同目录还会保留 sample-map-planning.zip。',
    writer: 'demo_artifacts（来自 autoware-files S3，固定 SHA-256）',
    reader: 'planning_simulator.launch.xml 与 Map 组件',
    arg: 'map_path:=$HOME/autoware_data/maps/sample-map-planning',
    note: '样例地图版权归 TIER IV, Inc.（2020）；不要直接传 .zip 文件。',
    links: [{ label: '数据准备与核验', to: '/installation/artifacts' }]
  },
  {
    id: 'sample-map-rosbag',
    label: 'sample-map-rosbag/',
    path: '~/autoware_data/maps/sample-map-rosbag/',
    depth: 2,
    kind: 'sub',
    icon: '▸',
    groups: ['samples', 'args'],
    badges: ['demo_artifacts', 'Rosbag 回放'],
    summary: 'Rosbag 回放仿真（logging_simulator.launch.xml）使用的样例地图，与 sample-map-planning 配套不同地图内容。',
    writer: 'demo_artifacts（autoware-files S3，固定 SHA-256）',
    reader: 'logging_simulator.launch.xml 与 Map 组件',
    arg: 'map_path:=$HOME/autoware_data/maps/sample-map-rosbag',
    note: '目录内包含 lanelet2_map.osm、pointcloud_map.pcd、map_projector_info.yaml；回放录制在 recordings/bags/sample-rosbag/。'
  },
  {
    id: 'carla-kashiwanoha',
    label: 'carla-kashiwanoha/',
    path: '~/autoware_data/maps/carla-kashiwanoha/',
    depth: 2,
    kind: 'sub',
    icon: '▸',
    groups: ['samples'],
    badges: ['demo_artifacts', 'CARLA'],
    summary:
      'CARLA Docker demo 的完整地图目录：CARLA 没有该区域地图，用 kashiwanoha.xodr 构建世界；Autoware 读取 lanelet2_map.osm 与 map_projector_info.yaml。',
    writer: 'demo_artifacts（Hugging Face 数据集 map-carla-kashiwanoha，tag 0.2.0，排除 *.mp4）',
    reader: 'CARLA 服务用 .xodr 建世界；Autoware 用 .osm 与投影信息',
    arg: '由 CARLA demo 的 Compose 挂载与传入（以示例 README 为准）',
    note: '两个文件描述同一道路、共用 map_projector_info.yaml 中的一个原点。'
  },
  {
    id: 'town10',
    label: 'autoware_maps/Town10HD_Opt/',
    path: '~/autoware_data/maps/autoware_maps/Town10HD_Opt/',
    depth: 2,
    kind: 'sub',
    icon: '▸',
    groups: ['samples'],
    badges: ['demo_artifacts', 'CARLA 0.10'],
    summary:
      '适配 CARLA 0.10 的城镇地图与点云：CARLA 已自带该城镇，Autoware 读取 lanelet2_map.osm、map_projector_info.yaml 与 pointcloud_map.pcd。',
    writer: 'demo_artifacts（Hugging Face 数据集 carla-ue5-maps，固定 commit 682ddd4，约 24 MB）',
    reader: 'Autoware 的 Map / Localization；世界名传给 CARLA 0.10 服务',
    arg: 'map_path 指向该目录；世界名（basename）传给 CARLA',
    note: '点云由 CARLA 0.10 录制，只匹配 0.10 世界；Autoware 2.0.0 的 CARLA demo 仍用 0.9.16 + 自行下载的 Town01，不要把此地图指向 0.9.16。'
  },
  {
    id: 'user-map',
    label: '<your-map>/',
    path: '~/autoware_data/maps/<your-map>/',
    depth: 2,
    kind: 'sub',
    icon: '▸',
    groups: ['samples', 'args'],
    badges: ['用户地图', 'map_path'],
    summary: '你自己制作或获取的地图目录；结构遵循官方地图目录约定，供实车、规划仿真或回放使用。',
    writer: '用户或建图/地图工具',
    reader: 'Map 组件、Localization 等，由 map_path 与地图文件名参数指定',
    arg: 'map_path:=$HOME/autoware_data/maps/<your-map>',
    note: '常见文件：lanelet2_map.osm、pointcloud_map.pcd、map_projector_info.yaml；具体内容见实车集成建图教程。'
  },
  {
    id: 'ml_models',
    label: 'ml_models/',
    path: '~/autoware_data/ml_models/',
    depth: 1,
    kind: 'dir',
    icon: '▸',
    groups: ['overview', 'models', 'args'],
    badges: ['artifacts', 'data_path'],
    summary:
      'AI 模型根目录，也是启动参数 data_path 的默认值。2.0.0 在这里放 17 个顶层模型目录，并把模型按变体放在子目录中。',
    writer: 'artifacts 角色（用 Hugging Face CLI 按固定 tag 下载；也可用 -e data_dir=... 覆盖位置）',
    reader: '感知、红绿灯识别与规划（如 Diffusion Planner）的启动文件从 data_path 读取模型',
    arg: 'data_path 默认 = $(env HOME)/autoware_data/ml_models',
    note: '2.0.0 launch 只读变体布局（如 lidar_centerpoint/tiny/）；完整性依赖 Hugging Face Hub 与传输，不是角色固定校验和。',
    links: [{ label: '模型准备：artifacts', to: '/installation/artifacts' }]
  },
  {
    id: 'diffusion-planner',
    label: 'diffusion_planner/v5.0/',
    path: '~/autoware_data/ml_models/diffusion_planner/v5.0/',
    depth: 2,
    kind: 'sub',
    icon: '▸',
    groups: ['models', 'args'],
    badges: ['artifacts', '规划模型'],
    summary:
      'Diffusion Planner 模型目录。角色会下载多个版本（v3.0、v3.1、v4.0、v5.0），Autoware 2.0.0 使用 v5.0。',
    writer: 'artifacts（Hugging Face AutowareFoundation，固定 tag）',
    reader: 'planning_setting:=diffusion_planner 时的 Diffusion Planner（需要 NVIDIA GPU 与 TensorRT）',
    arg: '随 data_path 读取；规划仿真可加 planning_setting:=diffusion_planner',
    note: '升级 1.9 → 2.0 后要重新执行 artifacts；可用 ls ~/autoware_data/ml_models/diffusion_planner/v5.0 核验。',
    links: [{ label: '架构 2.0：生成器—选择器', to: '/architecture/architecture-v2' }]
  },
  {
    id: 'vad',
    label: 'vad/v0.1/',
    path: '~/autoware_data/ml_models/vad/v0.1/',
    depth: 2,
    kind: 'sub',
    icon: '▸',
    groups: ['models', 'args'],
    badges: ['artifacts', 'VAD 模型'],
    summary: 'tensorrt_vad 使用的 VAD 模型，由 artifacts 角色下载到 v0.1。',
    writer: 'artifacts（Hugging Face AutowareFoundation）',
    reader: 'autoware_tensorrt_vad / CARLA 教程中的 VAD 模型需求',
    arg: '随 data_path 读取',
    note: 'CARLA 教程要求确认该目录存在；tensorrt_vad 是独立组件，不在默认 autoware_launch 中。'
  },
  {
    id: 'centerpoint',
    label: 'lidar_centerpoint/tiny/',
    path: '~/autoware_data/ml_models/lidar_centerpoint/tiny/',
    depth: 2,
    kind: 'sub',
    icon: '▸',
    groups: ['models', 'args'],
    badges: ['artifacts', '变体布局示例'],
    summary:
      '2.0.0 变体目录布局的典型例子：模型不直接放在 lidar_centerpoint/ 下，而是按变体（如 tiny/）分子目录。',
    writer: 'artifacts（Hugging Face 模型仓库，固定 tag）',
    reader: 'LiDAR CenterPoint 检测器启动文件只读新变体布局',
    arg: 'data_path 下的 lidar_centerpoint/<variant>/',
    note: '从 1.9 及更早版本升级时，旧顶层布局不会被 2.0.0 launch 识别，需重新下载或迁移。',
    links: [{ label: '迁移与核验', to: '/installation/artifacts' }]
  },
  {
    id: 'other-models',
    label: '其余 14 个模型目录',
    path: '~/autoware_data/ml_models/<model>/',
    depth: 2,
    kind: 'dir',
    icon: '▸',
    groups: ['models'],
    badges: ['artifacts'],
    summary:
      '2.0.0 的 17 个顶层目录还包括：bevfusion、calibration_status_classifier、camera_streampetr、image_projection_based_fusion、lidar_apollo_instance_segmentation、lidar_frnet、lidar_transfusion、ptv3、simpl_prediction、tensorrt_bevdet、tensorrt_yolox、traffic_light_classifier、traffic_light_fine_detector、yabloc_pose_initializer，以及已单列的 diffusion_planner、vad、lidar_centerpoint。',
    writer: 'artifacts（Hugging Face AutowareFoundation，固定 tag）',
    reader: '对应感知、红绿灯、定位等组件',
    arg: '随 data_path 读取',
    note: '用 ls -C -w 30 查看顶层 17 个目录是否齐全；缺模型会导致相关启动失败。'
  },
  {
    id: 'recordings',
    label: 'recordings/',
    path: '~/autoware_data/recordings/',
    depth: 1,
    kind: 'dir',
    icon: '▸',
    groups: ['overview', 'samples'],
    badges: ['demo_artifacts'],
    summary: '录制数据目录，目前教程使用其中的 bags/ 存样例 rosbag，用于 Rosbag 回放仿真。',
    writer: 'demo_artifacts 或用户自己录制/拷贝的 rosbag',
    reader: 'ros2 bag play 从具体 bag 目录播放',
    arg: '不是 launch 的 map_path / data_path；直接传给 ros2 bag play',
    note: '样例 rosbag 因隐私不含图像数据。'
  },
  {
    id: 'sample-rosbag',
    label: 'bags/sample-rosbag/',
    path: '~/autoware_data/recordings/bags/sample-rosbag/',
    depth: 2,
    kind: 'sub',
    icon: '▸',
    groups: ['samples'],
    badges: ['demo_artifacts', 'Rosbag 回放'],
    summary: 'Rosbag 回放仿真使用的样例传感器录制；同目录旁保留 sample-rosbag.zip。',
    writer: 'demo_artifacts（autoware-files S3，固定 SHA-256）',
    reader: 'ros2 bag play ~/autoware_data/recordings/bags/sample-rosbag/ -r 0.2',
    arg: '配合 logging_simulator.launch.xml 与 sample-map-rosbag 使用',
    note: '样例 rosbag 不含图像数据：不能测试红绿灯识别，目标检测精度也会下降。'
  },
  {
    id: 'scenarios',
    label: 'scenarios/',
    path: '~/autoware_data/scenarios/',
    depth: 1,
    kind: 'dir',
    icon: '▸',
    groups: ['overview', 'samples'],
    badges: ['资产型布局'],
    summary: '2.0.0 资产型布局中的场景数据目录，用于按需存放场景仿真/评测相关素材。',
    writer: '按场景测试需要由用户准备',
    reader: '场景仿真/评测工具按各自配置读取',
    arg: '无统一默认启动参数',
    note: '当前安装与基础规划/Rosbag 教程不依赖此目录；先掌握 maps/、ml_models/ 与 recordings/。'
  }
]

const props = withDefaults(
  defineProps<{
    initialFocus?: FocusId
    initialSelected?: string
  }>(),
  {
    initialFocus: 'overview',
    initialSelected: ''
  }
)

const focusIds = focusTabs.map((tab) => tab.id)
const nodeIds = nodes.map((node) => node.id)
const isFocusId = (value: string): value is FocusId => focusIds.includes(value as FocusId)

const focus = ref<FocusId>(isFocusId(props.initialFocus) ? props.initialFocus : 'overview')
const selectedId = ref<string>(
  nodeIds.includes(props.initialSelected)
    ? props.initialSelected
    : focusDefault[focus.value]
)

const activeNode = computed(
  () => nodes.find((node) => node.id === selectedId.value) ?? nodes[0]
)
const visibleNodes = computed(() => nodes)

const isDim = (node: TreeNode) =>
  focus.value !== 'overview' && !node.groups.includes(focus.value)

const selectFocus = (id: FocusId) => {
  focus.value = id
  selectedId.value = focusDefault[id]
}

const selectNode = (id: string) => {
  selectedId.value = id
}
</script>

<template>
  <div class="dl-wrap" :style="{ '--dl-color': '#0891b2' }">
    <div class="dl-top">
      <div>
        <span class="dl-kicker">目录树</span>
        <strong>{{ activeNode.path }}</strong>
      </div>
      <div class="dl-focus" role="group" aria-label="目录关注点">
        <button
          v-for="tab in focusTabs"
          :key="tab.id"
          type="button"
          class="dl-focus-btn"
          :class="{ 'is-active': focus === tab.id }"
          :aria-pressed="focus === tab.id"
          @click="selectFocus(tab.id)"
        >
          <strong>{{ tab.label }}</strong>
          <span>{{ tab.hint }}</span>
        </button>
      </div>
    </div>

    <div class="dl-grid">
      <div class="dl-tree" role="list" aria-label="~/autoware_data 目录结构">
        <button
          v-for="node in visibleNodes"
          :key="node.id"
          type="button"
          role="listitem"
          class="dl-node"
          :class="[
            `is-${node.kind}`,
            { 'is-active': selectedId === node.id, 'is-dim': isDim(node) }
          ]"
          :style="{ '--dl-depth': node.depth }"
          :aria-current="selectedId === node.id ? 'true' : undefined"
          @click="selectNode(node.id)"
        >
          <span class="dl-icon" aria-hidden="true">{{ node.icon }}</span>
          <span class="dl-label">{{ node.label }}</span>
          <span v-if="node.badges.length" class="dl-badges">
            <span v-for="badge in node.badges.slice(0, 2)" :key="badge">{{ badge }}</span>
          </span>
        </button>
      </div>

      <div class="dl-detail" aria-live="polite">
        <span class="dl-detail-tag">节点说明</span>
        <h3>{{ activeNode.label }}</h3>
        <code class="dl-path">{{ activeNode.path }}</code>
        <p class="dl-summary">{{ activeNode.summary }}</p>

        <dl class="dl-meta">
          <div>
            <dt>谁写入 / 下载</dt>
            <dd>{{ activeNode.writer }}</dd>
          </div>
          <div>
            <dt>谁读取</dt>
            <dd>{{ activeNode.reader }}</dd>
          </div>
          <div>
            <dt>启动参数 / 挂载</dt>
            <dd>{{ activeNode.arg }}</dd>
          </div>
        </dl>

        <p class="dl-note">
          <strong>注意</strong>{{ activeNode.note }}
        </p>

        <div v-if="activeNode.links?.length" class="dl-links">
          <a v-for="link in activeNode.links" :key="link.to" :href="withBase(link.to)">
            {{ link.label }} →
          </a>
        </div>
      </div>
    </div>

    <p class="dl-hint">
      点击任意目录查看说明；切换顶部关注点会高亮相关目录并自动选中代表性节点。数据由 artifacts / demo_artifacts 角色或用户自己准备。
    </p>
  </div>
</template>

<style scoped>
.dl-wrap {
  margin: 18px 0 26px;
  padding: 18px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background:
    linear-gradient(135deg, color-mix(in srgb, var(--dl-color) 9%, transparent), transparent 55%),
    var(--vp-c-bg-soft);
}

.dl-top {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.dl-top > div:first-child {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px 10px;
}

.dl-kicker {
  color: var(--vp-c-text-3);
  font-size: 10.5px;
  font-weight: 750;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.dl-top strong {
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  font-weight: 650;
  overflow-wrap: anywhere;
}

.dl-focus {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.dl-focus-btn {
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding: 7px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.18s ease, background 0.18s ease;
}

.dl-focus-btn strong {
  color: var(--vp-c-text-1);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 700;
}

.dl-focus-btn span {
  color: var(--vp-c-text-3);
  font-size: 9.5px;
}

.dl-focus-btn:hover {
  border-color: color-mix(in srgb, var(--dl-color) 45%, var(--vp-c-divider));
}

.dl-focus-btn.is-active {
  border-color: var(--dl-color);
  background: color-mix(in srgb, var(--dl-color) 12%, var(--vp-c-bg));
}

.dl-focus-btn.is-active strong {
  color: var(--dl-color);
}

.dl-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.02fr) minmax(0, 0.98fr);
  gap: 12px;
  margin-top: 13px;
  align-items: start;
}

.dl-tree {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
  padding: 9px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 13px;
  background: var(--vp-c-bg);
}

.dl-node {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  min-width: 0;
  padding: 6px 7px 6px calc(7px + var(--dl-depth) * 14px);
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--vp-c-text-2);
  text-align: left;
  cursor: pointer;
  transition: background 0.16s ease, opacity 0.16s ease, border-color 0.16s ease;
}

.dl-node:hover {
  background: var(--vp-c-bg-soft);
}

.dl-node.is-dim {
  opacity: 0.38;
}

.dl-node.is-dim:hover,
.dl-node.is-active {
  opacity: 1;
}

.dl-node.is-active {
  border-color: color-mix(in srgb, var(--dl-color) 55%, var(--vp-c-divider));
  background: color-mix(in srgb, var(--dl-color) 11%, var(--vp-c-bg));
}

.dl-node.is-root {
  background: color-mix(in srgb, var(--dl-color) 7%, transparent);
}

.dl-icon {
  flex: 0 0 auto;
  color: var(--dl-color);
  font-size: 11px;
  line-height: 1;
}

.dl-label {
  flex: 1 1 auto;
  min-width: 0;
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  font-weight: 600;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.dl-node.is-dir .dl-label,
.dl-node.is-root .dl-label {
  font-weight: 750;
}

.dl-badges {
  display: flex;
  flex: 0 0 auto;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 3px;
  max-width: 46%;
}

.dl-badges span {
  padding: 1px 5px;
  border-radius: 999px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-3);
  font-size: 8.5px;
  font-weight: 600;
  line-height: 1.5;
  white-space: nowrap;
}

.dl-node.is-active .dl-badges span {
  background: color-mix(in srgb, var(--dl-color) 13%, transparent);
  color: var(--dl-color);
}

.dl-detail {
  position: sticky;
  top: 78px;
  min-width: 0;
  padding: 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 13px;
  background: var(--vp-c-bg);
}

.dl-detail-tag {
  color: var(--dl-color);
  font-size: 10px;
  font-weight: 750;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.dl-detail h3 {
  margin: 5px 0 0;
  color: var(--vp-c-text-1);
  font-size: 16px;
  font-weight: 750;
  line-height: 1.4;
}

.dl-path {
  display: block;
  margin-top: 5px;
  padding: 5px 7px;
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 10px;
  overflow-wrap: anywhere;
}

.dl-summary {
  margin: 8px 0 0;
  color: var(--vp-c-text-2);
  font-size: 12px;
  line-height: 1.68;
}

.dl-meta {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin: 10px 0 0;
}

.dl-meta > div {
  padding-top: 7px;
  border-top: 1px dashed var(--vp-c-divider);
}

.dl-meta dt {
  color: var(--vp-c-text-3);
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.dl-meta dd {
  margin: 2px 0 0;
  color: var(--vp-c-text-2);
  font-size: 11px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.dl-note {
  margin: 10px 0 0;
  padding: 8px 10px;
  border-left: 3px solid color-mix(in srgb, var(--dl-color) 65%, transparent);
  border-radius: 0 8px 8px 0;
  background: color-mix(in srgb, var(--dl-color) 6%, transparent);
  color: var(--vp-c-text-2);
  font-size: 11px;
  line-height: 1.62;
}

.dl-note strong {
  margin-right: 5px;
  color: var(--dl-color);
  font-weight: 750;
}

.dl-links {
  display: flex;
  flex-wrap: wrap;
  gap: 5px 12px;
  margin-top: 9px;
}

.dl-links a {
  color: var(--vp-c-brand-1);
  font-size: 11px;
  font-weight: 650;
  text-decoration: none;
}

.dl-links a:hover {
  text-decoration: underline;
}

.dl-hint {
  margin: 10px 0 0;
  color: var(--vp-c-text-3);
  font-size: 10.5px;
  line-height: 1.6;
}

@media (max-width: 860px) {
  .dl-grid {
    grid-template-columns: 1fr;
  }

  .dl-detail {
    position: static;
  }
}

@media (max-width: 560px) {
  .dl-wrap {
    padding: 12px;
    border-radius: 13px;
  }

  .dl-focus-btn {
    flex: 1 1 calc(50% - 7px);
  }

  .dl-badges {
    display: none;
  }

  .dl-node {
    padding-top: 7px;
    padding-bottom: 7px;
  }

  .dl-detail {
    padding: 12px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .dl-focus-btn,
  .dl-node {
    transition: none;
  }
}
</style>
