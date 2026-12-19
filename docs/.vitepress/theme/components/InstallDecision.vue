<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'

type GoalId = 'first-run' | 'customize' | 'core-no-gpu' | 'debian-core' | 'community'

interface Goal {
  id: GoalId
  tag: string
  label: string
}

interface RouteGoal {
  id: GoalId
  tag: string
  label: string
  route: string
  badge: string
  color: string
  title: string
  why: string
  command: string
  commandNote: string
  points: string[]
  links: { label: string; to: string }[]
}

const goalTabs: Goal[] = [
  { id: 'first-run', tag: '先跑起来', label: '第一次体验完整栈' },
  { id: 'customize', tag: '改代码', label: '修改或调试 Universe 源码' },
  { id: 'core-no-gpu', tag: '只要 Core', label: '基础能力 / 无 NVIDIA' },
  { id: 'debian-core', tag: '已有 ROS 2', label: '用 apt 集成 Core' },
  { id: 'community', tag: '社区扩展', label: '需要额外社区包' }
]

const routes: RouteGoal[] = [
  {
    id: 'first-run',
    tag: '先跑起来',
    label: '第一次体验完整栈',
    route: 'Docker · Universe',
    badge: '最快跑通',
    color: '#3f2ee3',
    title: '用预构建镜像直接运行完整 Universe',
    why:
      'GHCR 已有多架构 runtime / CUDA / devel 镜像，不用先解决本机 ROS 2、CUDA 与几十个仓库的依赖；想跑规划仿真、感知与 ML 功能，这是阻力最小的路径。',
    command: `git clone https://github.com/autowarefoundation/autoware.git
cd autoware && git checkout 2.0.0
ansible-playbook autoware.dev_env.install_docker --ask-become-pass
docker pull ghcr.io/autowarefoundation/autoware:universe-cuda-jazzy
# 或使用 docker/examples/demos 下的 Compose 示例`,
    commandNote:
      '无 NVIDIA 时给 install_docker 加 --skip-tags nvidia，并改用 universe-jazzy 镜像；固定复现用 ...-2.0.0 标签。',
    points: [
      '需要 GPU 加速：目标检测、红绿灯检测/分类使用 universe-cuda-jazzy（先接受 NVIDIA 许可并满足驱动版本）。',
      '要改代码但不想污染宿主机：Docker 也有 basic Compose 与 devcontainer，不一定直接跳到源码安装。',
      '运行前仍然要按数据准备页获取模型与样例地图。'
    ],
    links: [
      { label: 'Docker 安装（Universe）', to: '/installation/docker' },
      { label: '地图、模型与数据准备', to: '/installation/artifacts' }
    ]
  },
  {
    id: 'customize',
    tag: '改代码',
    label: '修改或调试 Universe 源码',
    route: '源码 · Universe',
    badge: '细粒度控制',
    color: '#0891b2',
    title: '在宿主机上构建可控、可调试的 Universe 工作空间',
    why:
      '需要精确控制编译选项、改源码、加调试符号或自定义依赖时，源码安装给你完整控制权；代价是本机环境依赖更重，官方也明确推荐有经验的用户使用。',
    command: `git clone https://github.com/autowarefoundation/autoware.git
cd autoware && git checkout 2.0.0
ansible-playbook autoware.dev_env.install_dev_env --ask-become-pass
mkdir -p src && vcs import src < repositories/autoware.repos
source /opt/ros/jazzy/setup.bash
rosdep install -y --from-paths src --ignore-src --rosdistro $ROS_DISTRO
colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release`,
    commandNote:
      'Ubuntu 22.04 把 jazzy 换成 humble；无 NVIDIA 加 --skip-tags nvidia；可选 nightly / tools / simulator / extra-packages 按需导入。',
    points: [
      '必须配置网络（DDS 内核缓冲、CycloneDDS、lo 多播）后才能稳定运行。',
      '推荐 ccache 加速二次编译；只构建部分包时用 --packages-up-to。',
      '如果只是想改代码但希望环境干净可复现，可先考虑 Docker devel / devcontainer。'
    ],
    links: [
      { label: '源码安装（Universe）', to: '/installation/source' },
      { label: '开发者附加设置', to: '/installation/settings' }
    ]
  },
  {
    id: 'core-no-gpu',
    tag: '只要 Core',
    label: '基础能力 / 无 NVIDIA',
    route: 'Core · Docker 优先',
    badge: '无 GPU 友好',
    color: '#0d9488',
    title: '只获取 AWF 质量基线的 Core，不装完整 ML 栈',
    why:
      'Core 不依赖 NVIDIA，也没有神经网络目标检测；如果只需要基础自动驾驶能力或无 GPU 环境，Core 更轻、更聚焦。优先 Core Docker 获得一致环境；需要精确 2.0.0 版本或改代码时再选 Core 源码或 Debian。',
    command: `# Core Docker：CPU-only，无需 NVIDIA Container Toolkit
docker pull ghcr.io/autowarefoundation/autoware:core-jazzy
docker run --rm -it --net host ghcr.io/autowarefoundation/autoware:core-jazzy

# 或 Core 源码（只构建 src/core）
ansible-playbook autoware.dev_env.install_dev_env --tags core --ask-become-pass
rosdep install -y --from-paths src/core --ignore-src --rosdistro $ROS_DISTRO
colcon build --symlink-install --base-paths src/core --cmake-args -DCMAKE_BUILD_TYPE=Release`,
    commandNote:
      'Ubuntu 22.04 使用 humble 标签与路径；Core CUDA 镜像在 2.0.0 之后才出现，没有 2.0.0 的 release 标签。',
    points: [
      'Core CUDA 变体存在 core-cuda-* / core-devel-cuda-*，但仅在选择 GPU/构建依赖时才需要，与“无 GPU”目标不同。',
      '需要完整规划仿真、感知模型或红绿灯识别时，应改用 Universe，Core 不提供这些 ML 能力。',
      'Core Debian 最省事，但 build farm 版本可能落后于 release 固定版本。'
    ],
    links: [
      { label: 'Autoware Core 安装', to: '/installation/core' },
      { label: '安装总览与路线选择', to: '/installation/' }
    ]
  },
  {
    id: 'debian-core',
    tag: '已有 ROS 2',
    label: '用 apt 集成 Core',
    route: 'Debian · Core',
    badge: '安装最直接',
    color: '#d97706',
    title: '在已有 ROS 2 环境里用 apt 安装 Core',
    why:
      '你已经配置好 ROS 2 apt 源，只想快速使用 Core 并和 ROS 生态里的其他包配合，Debian 包路径最短；但要接受 ROS build farm 上的版本可能不是某个 Autoware release 固定的精确版本。',
    command: `sudo apt update
sudo apt install ros-jazzy-autoware-core
source /opt/ros/jazzy/setup.bash

# 核对实际安装版本（2.0.0 固定 autoware_core 1.10.0）
apt policy ros-jazzy-autoware-core`,
    commandNote:
      'Ubuntu 22.04（Humble）把包名与 setup 路径中的 jazzy 换成 humble。',
    points: [
      '需要与 Autoware 2.0.0 发布标签固定的 Core 版本完全一致时，改用 Core 源码或 Core Docker。',
      'Debian 路线只覆盖 Core；要 Universe / ML 功能请选其他路线。',
      '如果尚未安装 ROS 2，官方建议按 ROS 2 官方指南先配置 apt 源。'
    ],
    links: [
      { label: 'Autoware Core 安装：Debian 包', to: '/installation/core#_5-core-debian-包安装' },
      { label: '安装总览与路线选择', to: '/installation/' }
    ]
  },
  {
    id: 'community',
    tag: '社区扩展',
    label: '需要额外社区包',
    route: '源码 · Universe + Autoware Index',
    badge: '按需扩展',
    color: '#7c3aed',
    title: '在源码工作空间里叠加 Autoware Index 社区包',
    why:
      'Autoware Index 是社区 ROS 2 包注册表，记录包的位置与对最新 release 的验证状态。默认源码工作空间不包含这些包，需要时挑选并生成 .repos 文件再导入；它不是 Docker 镜像或第三个大版本。',
    command: `pipx install aw-index-cli
cd autoware
aw-index-cli compose --rosdistro jazzy --packages <package_name>
# 也可 --repository / --tags / --reference-design，多个筛选为 AND
vcs import src < repositories/autoware-index.repos
rosdep install -y --from-paths src --ignore-src --rosdistro $ROS_DISTRO
colcon build --packages-up-to <package_name> --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release`,
    commandNote:
      '不想装 CLI 可在 index.autoware.org 用 Repos builder 下载同名文件；生成文件不要手改，2.0.0 时注册表只有 jazzy 发行版。',
    points: [
      '默认源码工作空间与常规源码安装不需要 Index；只在需要社区扩展包时使用。',
      'autoware_livox_tag_filter 在 2.0.0 已从 Universe 移入 Index。',
      '导入仓库可能含未注册包，用 --packages-up-to 限定构建范围；aw-index-cli check 可做验证门禁。'
    ],
    links: [
      { label: 'Autoware Index 使用说明', to: '/installation/settings#autoware-index-社区扩展包' },
      { label: '源码安装（Universe）', to: '/installation/source' }
    ]
  }
]

const props = withDefaults(
  defineProps<{
    initialGoal?: GoalId
  }>(),
  {
    initialGoal: 'first-run'
  }
)

const goalIds = goalTabs.map((goal) => goal.id)
const isGoalId = (value: string): value is GoalId => goalIds.includes(value as GoalId)

const selected = ref<GoalId>(isGoalId(props.initialGoal) ? props.initialGoal : 'first-run')
const active = computed(() => routes.find((item) => item.id === selected.value) ?? routes[0])

const selectGoal = (id: GoalId) => {
  selected.value = id
}

const stepGoal = (offset: number) => {
  const index = goalIds.indexOf(selected.value)
  const next = (index + offset + goalIds.length) % goalIds.length
  selected.value = goalIds[next]
}
</script>

<template>
  <div class="id-wrap" :style="{ '--id-color': active.color }">
    <div class="id-topline">
      <span class="id-kicker">路线选择器</span>
      <span class="id-count">{{ goalIds.indexOf(selected) + 1 }} / {{ goalIds.length }}</span>
    </div>
    <div class="id-goals" role="group" aria-label="按目标选择安装路线">
      <button
        v-for="goal in goalTabs"
        :key="goal.id"
        type="button"
        class="id-goal"
        :class="{ 'is-active': selected === goal.id }"
        :aria-pressed="selected === goal.id"
        @click="selectGoal(goal.id)"
      >
        <span>{{ goal.tag }}</span>
        <strong>{{ goal.label }}</strong>
      </button>
    </div>

    <div class="id-result" aria-live="polite">
      <div class="id-result-head">
        <span class="id-route">{{ active.route }}</span>
        <span class="id-badge">{{ active.badge }}</span>
      </div>
      <h3>{{ active.title }}</h3>
      <p class="id-why">{{ active.why }}</p>

      <div class="id-grid">
        <div class="id-panel">
          <span class="id-panel-label">关键命令</span>
          <pre class="id-command"><code>{{ active.command }}</code></pre>
          <p class="id-note">{{ active.commandNote }}</p>
        </div>
        <div class="id-panel">
          <span class="id-panel-label">适合 / 注意</span>
          <ul class="id-points">
            <li v-for="(point, index) in active.points" :key="index">{{ point }}</li>
          </ul>
        </div>
      </div>

      <div class="id-links">
        <span>继续阅读</span>
        <a v-for="link in active.links" :key="link.to" :href="withBase(link.to)">
          {{ link.label }} →
        </a>
      </div>
    </div>

    <div class="id-foot">
      <button type="button" class="id-arrow" aria-label="上一个目标" @click="stepGoal(-1)">← 上一个</button>
      <span>点击目标卡片可直接切换路线；结论以官方安装文档与你本机硬件为准。</span>
      <button type="button" class="id-arrow" aria-label="下一个目标" @click="stepGoal(1)">下一个 →</button>
    </div>
  </div>
</template>

<style scoped>
.id-wrap {
  margin: 18px 0 26px;
  padding: 18px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background:
    linear-gradient(135deg, color-mix(in srgb, var(--id-color) 9%, transparent), transparent 52%),
    var(--vp-c-bg-soft);
}

.id-topline,
.id-result-head,
.id-links,
.id-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

.id-topline {
  justify-content: space-between;
  gap: 8px;
}

.id-kicker {
  color: var(--vp-c-text-3);
  font-size: 10.5px;
  font-weight: 750;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.id-count {
  color: var(--id-color);
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 700;
}

.id-goals {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 8px;
  margin-top: 12px;
}

.id-goal {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
  padding: 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 11px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.18s ease, background 0.18s ease, transform 0.18s ease;
}

.id-goal:hover {
  border-color: color-mix(in srgb, var(--id-color) 50%, var(--vp-c-divider));
  transform: translateY(-1px);
}

.id-goal span {
  color: var(--vp-c-text-3);
  font-size: 9.5px;
  font-weight: 650;
  letter-spacing: 0.04em;
}

.id-goal strong {
  color: var(--vp-c-text-1);
  font-size: 11.5px;
  font-weight: 650;
  line-height: 1.45;
}

.id-goal.is-active {
  border-color: var(--id-color);
  background: color-mix(in srgb, var(--id-color) 12%, var(--vp-c-bg));
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--id-color) 25%, transparent);
}

.id-goal.is-active span {
  color: var(--id-color);
}

.id-result {
  margin-top: 14px;
  padding: 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background: var(--vp-c-bg);
}

.id-result-head {
  gap: 8px;
}

.id-route {
  display: inline-flex;
  align-items: center;
  min-height: 24px;
  padding: 2px 9px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--id-color) 14%, transparent);
  color: var(--id-color);
  font-size: 11px;
  font-weight: 750;
}

.id-badge {
  display: inline-flex;
  align-items: center;
  min-height: 22px;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
  font-size: 10.5px;
  font-weight: 600;
}

.id-result h3 {
  margin: 9px 0 0;
  color: var(--vp-c-text-1);
  font-size: 17px;
  font-weight: 750;
  line-height: 1.4;
}

.id-why {
  margin: 7px 0 0;
  color: var(--vp-c-text-2);
  font-size: 12.5px;
  line-height: 1.72;
}

.id-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  gap: 12px;
  margin-top: 13px;
}

.id-panel {
  min-width: 0;
  padding: 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 11px;
  background: var(--vp-c-bg-soft);
}

.id-panel-label {
  display: block;
  color: var(--vp-c-text-3);
  font-size: 10px;
  font-weight: 750;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.id-command {
  max-width: 100%;
  margin: 7px 0 0;
  padding: 10px;
  overflow-x: auto;
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  line-height: 1.65;
  -webkit-overflow-scrolling: touch;
}

.id-command code {
  padding: 0;
  background: transparent;
  font-size: inherit;
  white-space: pre;
}

.id-note {
  margin: 8px 0 0;
  color: var(--vp-c-text-3);
  font-size: 10.5px;
  line-height: 1.6;
}

.id-points {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 8px 0 0;
  padding: 0;
  list-style: none;
}

.id-points li {
  position: relative;
  padding-left: 13px;
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  line-height: 1.62;
}

.id-points li::before {
  position: absolute;
  top: 0.65em;
  left: 1px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--id-color);
  content: '';
}

.id-links {
  gap: 6px 14px;
  margin-top: 12px;
  font-size: 11.5px;
}

.id-links span {
  color: var(--vp-c-text-3);
  font-weight: 650;
}

.id-links a {
  color: var(--vp-c-brand-1);
  font-weight: 650;
  text-decoration: none;
}

.id-links a:hover {
  text-decoration: underline;
}

.id-foot {
  justify-content: space-between;
  gap: 8px;
  margin-top: 11px;
  color: var(--vp-c-text-3);
  font-size: 10.5px;
  line-height: 1.55;
}

.id-foot > span {
  flex: 1 1 220px;
  text-align: center;
}

.id-arrow {
  padding: 5px 9px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 10.5px;
  font-weight: 650;
  cursor: pointer;
}

.id-arrow:hover {
  border-color: var(--id-color);
  color: var(--id-color);
}

@media (max-width: 900px) {
  .id-goals {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .id-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .id-wrap {
    padding: 12px;
    border-radius: 13px;
  }

  .id-goals {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .id-result {
    padding: 12px;
  }

  .id-result h3 {
    font-size: 15.5px;
  }

  .id-foot {
    align-items: stretch;
  }

  .id-foot > span {
    order: 3;
    flex-basis: 100%;
    text-align: left;
  }
}

@media (prefers-reduced-motion: reduce) {
  .id-goal {
    transition: none;
  }
}
</style>
