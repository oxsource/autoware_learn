<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { withBase } from 'vitepress'

type FlowId = 'docker' | 'source' | 'core'
type CoreRoute = 'docker' | 'source' | 'debian'

interface FlowLink {
  label: string
  to: string
}

interface FlowStep {
  title: string
  tag: string
  summary: string
  commands?: string
  note?: string
  links?: FlowLink[]
}

interface Flow {
  id: string
  name: string
  badge: string
  color: string
  headline: string
  steps: FlowStep[]
}

const tabs: { id: FlowId; name: string; badge: string }[] = [
  { id: 'docker', name: 'Docker Universe', badge: '最快跑通' },
  { id: 'source', name: '源码 Universe', badge: '细粒度控制' },
  { id: 'core', name: 'Core', badge: '基础质量基线' }
]

const coreRoutes: { id: CoreRoute; name: string; badge: string }[] = [
  { id: 'docker', name: 'Core Docker', badge: '预构建镜像' },
  { id: 'source', name: 'Core 源码', badge: '只构建 src/core' },
  { id: 'debian', name: 'Core Debian', badge: 'apt 安装' }
]

const dockerFlow: Flow = {
  id: 'docker',
  name: 'Docker 安装（Universe）',
  badge: '6 步',
  color: '#3f2ee3',
  headline: '宿主机准备 → 拉取镜像 → 准备数据 → 运行或开发；适合第一次跑通完整栈。',
  steps: [
    {
      title: '准备仓库与宿主机 Docker 环境',
      tag: '宿主机',
      summary:
        '克隆 autoware 仓库并固定 2.0.0，再用 Ansible install_docker 安装 Docker 与 NVIDIA 相关依赖；无 GPU 时跳过 nvidia。',
      commands: `git clone https://github.com/autowarefoundation/autoware.git
cd autoware
git checkout 2.0.0
bash ansible/scripts/install-ansible.sh
source ~/.bashrc
ansible-galaxy collection install -f -r ansible-galaxy-requirements.yaml
ansible-playbook autoware.dev_env.install_docker --ask-become-pass
# 无 NVIDIA：--skip-tags nvidia`,
      note:
        'Ubuntu 22.04 对应 ROS 2 Humble；CUDA 镜像需要满足驱动版本要求（Jazzy CUDA 13.0 → 580+，Humble CUDA 12.8 → 570+）。',
      links: [{ label: 'Docker 安装：前置与 Ansible', to: '/installation/docker' }]
    },
    {
      title: '选择并拉取镜像',
      tag: '镜像',
      summary:
        'GPU 用户选 universe-cuda-jazzy，无 GPU 选 universe-jazzy；需要固定发布复现时加版本后缀 2.0.0。',
      commands: `# 推荐：带 CUDA / cuDNN / TensorRT 的完整运行时
docker pull ghcr.io/autowarefoundation/autoware:universe-cuda-jazzy

# 无 GPU 运行时
docker pull ghcr.io/autowarefoundation/autoware:universe-jazzy

# 固定到 2.0.0 发布版本（示例）
docker pull ghcr.io/autowarefoundation/autoware:universe-jazzy-2.0.0`,
      note:
        '拉取 CUDA 镜像即视为接受 NVIDIA Deep Learning Container License；Ubuntu 22.04 把 tag 中的 jazzy 换成 humble。无后缀标签跟踪最新构建。'
    },
    {
      title: '下载模型与样例数据',
      tag: '数据',
      summary:
        '模型与样例地图/rosbag 默认不随工作空间自动齐全；在宿主机执行 artifacts 与 demo_artifacts 两个 Ansible tag。',
      commands: `cd ~/autoware
ansible-playbook autoware.dev_env.install_dev_env --tags artifacts --ask-become-pass
ansible-playbook autoware.dev_env.install_dev_env --tags demo_artifacts --ask-become-pass`,
      note:
        '模型下载到 ~/autoware_data/ml_models，样例地图与 rosbag 下载到 maps/ 与 recordings/bags/；basic Compose 与 devcontainer 会把 ~/autoware_data 挂载到容器内。',
      links: [{ label: '地图、模型与数据准备', to: '/installation/artifacts' }]
    },
    {
      title: '启动 runtime 或预配置 Demo',
      tag: '运行',
      summary:
        'runtime 镜像启动后自动 source ROS 2 与 /opt/autoware/setup.bash，可直接 ros2 launch；也可用 docker/examples/demos 下的 Compose 示例。',
      commands: `# 规范 docker run（地图/模型卷、X11、GPU 等）见：
# docker/README.md -> Usage

# 预配置示例（以 planning-simulator 为例，先读该目录 README）
cd docker/examples/demos/planning-simulator
# awsim / scenario-simulator / carla 同理`,
      note:
        'planning-simulator 支持软件渲染、DRI 与 NVIDIA 三种 Compose；awsim 与 carla 示例需要 NVIDIA GPU + NVIDIA Container Toolkit。'
    },
    {
      title: '进入开发环境（Basic Compose / devcontainer）',
      tag: '开发',
      summary:
        '使用 docker/examples/basic 的 dev Compose 或 VS Code devcontainer 在容器内开发；挂载源码与 ~/autoware_data。',
      commands: `xhost +local:docker
HOST_UID=$(id -u) HOST_GID=$(id -g) \\
  docker compose -f docker/examples/basic/dev-nvidia.compose.yaml run --rm autoware

# 或用 devcontainer CLI（VS Code 里选择配置亦可）
devcontainer up --workspace-folder . \\
  --config .devcontainer/universe-devel-cuda/devcontainer.json
devcontainer exec --workspace-folder . \\
  --config .devcontainer/universe-devel-cuda/devcontainer.json bash`,
      note:
        'NVIDIA 专有驱动用 dev-nvidia；Nouveau/Intel/AMD 用 dev-dri；无 GPU/无头用 dev-cpu。NVIDIA 专有驱动误用 dev-dri 可能静默软件渲染，用 glxinfo -B 验证。'
    },
    {
      title: '在容器内构建与更新工作空间',
      tag: '构建',
      summary:
        '进入开发容器后导入源码、更新 rosdep 依赖并用 colcon 构建；更新依赖与升级版本时也要重复依赖步骤。',
      commands: `mkdir -p src
vcs import src < repositories/autoware.repos
sudo apt update && sudo apt upgrade
rosdep update
rosdep install -y --from-paths src --ignore-src --rosdistro $ROS_DISTRO
colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release`,
      note:
        '升级 1.9.0 → 2.0.0 需在宿主机重新执行 --tags artifacts（模型变体布局）；autoware_livox_tag_filter 已移到 Autoware Index。',
      links: [{ label: 'Docker 安装：更新与 buildx bake', to: '/installation/docker' }]
    }
  ]
}

const sourceFlow: Flow = {
  id: 'source',
  name: '源码安装（Universe）',
  badge: '6 步',
  color: '#0891b2',
  headline: 'Ansible 装依赖 → vcs 导入 → rosdep → colcon 构建；适合需要源码控制与调试的用户。',
  steps: [
    {
      title: '确认前置并克隆仓库',
      tag: '前置',
      summary:
        'Ubuntu 22.04 + Humble 或 Ubuntu 24.04 + Jazzy；克隆 autoware 并切换到稳定发布标签 2.0.0。',
      commands: `git clone https://github.com/autowarefoundation/autoware.git
cd autoware
git checkout 2.0.0`,
      note:
        '默认 main 是最新开发分支，不保证稳定；直接构建 2.0.0 时请显式 checkout 标签。',
      links: [{ label: '源码安装：前置与版本矩阵', to: '/installation/source' }]
    },
    {
      title: '用 install_dev_env 安装开发环境',
      tag: '环境',
      summary:
        'Ansible playbook 自动按 Ubuntu 版本安装 ROS 2、构建/开发工具、CUDA/TensorRT 等；无 GPU 跳过 nvidia。',
      commands: `bash ansible/scripts/install-ansible.sh
source ~/.bashrc
ansible-galaxy collection install -f -r ansible-galaxy-requirements.yaml
ansible-playbook autoware.dev_env.install_dev_env --ask-become-pass
# 无 NVIDIA GPU：
# ansible-playbook autoware.dev_env.install_dev_env --skip-tags nvidia --ask-become-pass`,
      note:
        'Ubuntu 22.04：Humble / CUDA 12.8 / TensorRT 10.8（amd64）或 10.3（arm64）；Ubuntu 24.04：Jazzy / CUDA 13.0 / TensorRT 10.13。其他 Ubuntu 版本会被停止。'
    },
    {
      title: '导入默认与可选源码仓库',
      tag: 'vcs',
      summary:
        '创建 src 并导入 autoware.repos；nightly、extra-packages、tools、simulator、Index 都按需追加。',
      commands: `mkdir -p src
vcs import src < repositories/autoware.repos

# 可选：nightly（不稳定）
vcs import src < repositories/autoware-nightly.repos
# 可选：特定硬件驱动（依赖可能需手动安装）
vcs import src < repositories/extra-packages.repos
# 可选：工具 / 场景仿真
vcs import src < repositories/tools.repos
vcs import src < repositories/simulator.repos`,
      note:
        'autoware-index.repos 需要用 aw-index-cli compose 或 index.autoware.org 的 Repos builder 生成后再导入，不要手改。'
    },
    {
      title: '安装依赖的 ROS 包',
      tag: 'rosdep',
      summary:
        'source ROS 2 环境，升级已有 ROS 包、更新 rosdep 索引并安装工作空间依赖；Ubuntu 22.04 把 jazzy 换成 humble。',
      commands: `source /opt/ros/jazzy/setup.bash
sudo apt update && sudo apt upgrade
rosdep update
rosdep install -y --from-paths src --ignore-src --rosdistro $ROS_DISTRO`,
      note:
        '必须在已 source 的 ROS 2 环境中执行，$ROS_DISTRO 才会解析为 jazzy 或 humble。'
    },
    {
      title: '配置 ccache 并构建工作空间',
      tag: 'colcon',
      summary:
        '强烈推荐 ccache 加速二次编译；在根目录以 Release 与 --symlink-install 构建。',
      commands: `sudo apt update && sudo apt install ccache
mkdir -p ~/.cache/ccache && touch ~/.cache/ccache/ccache.conf
echo "max_size = 60G" >> ~/.cache/ccache/ccache.conf
# 把以下三行加入 ~/.bashrc 并 source：
# export CC="/usr/lib/ccache/gcc"
# export CXX="/usr/lib/ccache/g++"
# export CCACHE_DIR="$HOME/.cache/ccache/"

colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release`,
      note:
        '始终在工作空间根目录运行 colcon build；默认/Debug 构建整个栈会很慢。可加 --packages-up-to 只构建相关包。'
    },
    {
      title: '运行前完成网络设置并验证',
      tag: '验证',
      summary:
        '源码安装必须先配置内核缓冲、CycloneDDS 与 lo 多播，再 source 工作空间运行规划仿真。',
      commands: `# 先按“网络配置”完成 DDS 内核参数、lo 多播与 ~/cyclonedds.xml
source ~/autoware/install/setup.bash
ros2 launch autoware_launch planning_simulator.launch.xml \\
  map_path:=$HOME/autoware_data/maps/sample-map-planning \\
  vehicle_model:=sample_vehicle sensor_model:=sample_sensor_kit`,
      note:
        '地图路径必须用 $HOME，不能用 ~；同时确认 artifacts 与 demo_artifacts 的数据已下载。',
      links: [
        { label: '网络配置', to: '/installation/settings#network-configuration' },
        { label: '数据准备', to: '/installation/artifacts' }
      ]
    }
  ]
}

const coreFlows: Record<CoreRoute, Flow> = {
  docker: {
    id: 'core-docker',
    name: 'Core Docker',
    badge: '4 步',
    color: '#0d9488',
    headline: '拉取 core-* 镜像并运行；CPU-only 镜像不需要 NVIDIA Container Toolkit。',
    steps: [
      {
        title: '选择 Core 镜像变体',
        tag: '镜像',
        summary:
          'runtime 只含编译好的 Core 包与运行时依赖；devel 额外包含构建依赖与 /opt/autoware 下的 Core 包；CUDA 变体带 CUDA/TensorRT 与 Core CUDA 层。',
        commands: `# CPU-only runtime
docker pull ghcr.io/autowarefoundation/autoware:core-jazzy
# CPU-only develop
docker pull ghcr.io/autowarefoundation/autoware:core-devel-jazzy
# CUDA runtime / develop（需 NVIDIA Container Toolkit）
docker pull ghcr.io/autowarefoundation/autoware:core-cuda-jazzy
docker pull ghcr.io/autowarefoundation/autoware:core-devel-cuda-jazzy`,
        note:
          'Ubuntu 22.04 把 jazzy 换成 humble；Core CUDA 镜像在 2.0.0 之后才出现，没有 2.0.0 或更早的 release 标签。'
      },
      {
        title: '启动容器',
        tag: '运行',
        summary:
          'CPU 镜像无需 NVIDIA 工具包；CUDA 镜像加 --gpus all；--net host 让容器共享宿主机网络。',
        commands: `docker run --rm -it --net host \\
  ghcr.io/autowarefoundation/autoware:core-jazzy

# Core CUDA 镜像：
docker run --rm -it --net host --gpus all \\
  ghcr.io/autowarefoundation/autoware:core-cuda-jazzy`,
        note:
          'entrypoint 会尝试启用 lo 多播和应用 DDS 内核设置；不带 --privileged 时可能打印 [entrypoint] WARN，此时在宿主机应用网络配置即可。',
        links: [{ label: '网络配置', to: '/installation/settings#network-configuration' }]
      },
      {
        title: '按镜像类型 source 环境',
        tag: '环境',
        summary:
          'runtime 镜像的 entrypoint 自动 source ROS 2 与 /opt/autoware/setup.bash；develop 镜像需手动 source /opt/autoware/setup.bash。',
        commands: `# 仅 develop 镜像需要手动执行：
source /opt/autoware/setup.bash`,
        note:
          '想用 VS Code 开发 Core，可选 devcontainer 的 core-devel 配置（基于 core-devel-jazzy）。'
      },
      {
        title: '按需补充数据与开发配置',
        tag: '下一步',
        summary:
          'Core 不包含神经网络目标检测；如果需要样例地图或完整 ML 能力，转到数据准备或 Universe 安装页。',
        commands: `# 查看完整 Core 镜像、标签与 docker run 选项
# https://github.com/autowarefoundation/autoware/blob/main/docker/README.md`,
        note: '完整规划仿真、自动驾驶 ML 感知与红绿灯识别应使用 Universe（Docker 或源码）。',
        links: [{ label: 'Autoware Core 安装', to: '/installation/core' }]
      }
    ]
  },
  source: {
    id: 'core-source',
    name: 'Core 源码',
    badge: '5 步',
    color: '#0d9488',
    headline: '只导入 autoware.repos 并构建 src/core，避免构建整个 Universe。',
    steps: [
      {
        title: '确认前置并可选地用 Ansible 装 Core 依赖',
        tag: '前置',
        summary:
          '需要 Ubuntu 22.04/24.04 + 对应 ROS 2 + Git；ROS 2 尚未安装时可用 install_dev_env --tags core。',
        commands: `git clone https://github.com/autowarefoundation/autoware.git $HOME/autoware_core_workspace
cd $HOME/autoware_core_workspace
bash ansible/scripts/install-ansible.sh
source ~/.bashrc
ansible-galaxy collection install -f -r ansible-galaxy-requirements.yaml
ansible-playbook autoware.dev_env.install_dev_env --tags core --ask-become-pass`,
        note:
          '--tags core 会安装 ROS 2、开发/构建工具、RMW 实现、Agnocast、推荐工具与 RViz 主题，也会执行 rosdep init，可跳过下一步的手动工具安装。'
      },
      {
        title: '建立工作空间并导入仓库',
        tag: 'vcs',
        summary: '使用独立的 autoware_core_workspace，切换到 2.0.0 后导入 autoware.repos；nightly 可选。',
        commands: `cd $HOME/autoware_core_workspace
git checkout 2.0.0  # 可选：稳定发布标签
mkdir -p src
vcs import src < repositories/autoware.repos
# 可选：
vcs import src < repositories/autoware-nightly.repos`,
        note:
          'src/core 包含 autoware.repos 中 core/ 下的仓库：autoware_core、消息与工具仓库、lanelet2 extension、rviz plugins、simple planning simulator、system designer、agnocast 等。'
      },
      {
        title: '安装 Core 依赖',
        tag: 'rosdep',
        summary: '手动装工具（若未用 Ansible），然后只为 src/core 安装 ROS 依赖。',
        commands: `# 未用 Ansible 时先执行：
sudo apt -y update
sudo apt -y install git python3-colcon-common-extensions python3-rosdep python3-vcs2l
sudo rosdep init

cd $HOME/autoware_core_workspace
source /opt/ros/jazzy/setup.bash
sudo apt update && sudo apt -y upgrade
rosdep update
rosdep install -y --from-paths src/core --ignore-src --rosdistro $ROS_DISTRO`,
        note:
          'Ubuntu 22.04 把 jazzy 换成 humble；rosdep 已初始化时 sudo rosdep init 报错可忽略。'
      },
      {
        title: '只构建 src/core',
        tag: 'colcon',
        summary: '用 --base-paths src/core 限定构建范围并指定 Release。',
        commands: `cd $HOME/autoware_core_workspace
source /opt/ros/jazzy/setup.bash
colcon build --symlink-install --base-paths src/core --cmake-args -DCMAKE_BUILD_TYPE=Release`,
        note: '不加 --base-paths src/core 会尝试构建整个 src/ 下的仓库。'
      },
      {
        title: 'source 工作空间并配置网络',
        tag: '验证',
        summary: '运行前 source Core 工作空间，并按官方要求完成网络设置。',
        commands: `source $HOME/autoware_core_workspace/install/setup.bash
# 然后按网络配置页设置 DDS / lo 多播 / 内核缓冲`,
        note: '需要完整 ML 感知或红绿灯识别时改用 Universe；Core 目前没有神经网络目标检测。',
        links: [
          { label: '网络配置', to: '/installation/settings#network-configuration' },
          { label: 'Autoware Core 安装', to: '/installation/core' }
        ]
      }
    ]
  },
  debian: {
    id: 'core-debian',
    name: 'Core Debian',
    badge: '4 步',
    color: '#d97706',
    headline: '已有 ROS 2 环境时用 apt 安装 Core；注意 build farm 版本可能落后于 release 固定版本。',
    steps: [
      {
        title: '确认 ROS 2 apt 源已配置',
        tag: '前置',
        summary:
          'Ubuntu 22.04 + Humble 或 Ubuntu 24.04 + Jazzy，并已按 ROS 2 官方指南配置 apt 仓库。',
        commands: `lsb_release -a
echo $ROS_DISTRO
sudo apt update`,
        note: '如果还未安装 ROS 2，请先按 ROS 2 官方 Ubuntu Deb 安装指南完成配置。'
      },
      {
        title: '安装 Autoware Core 包',
        tag: 'apt',
        summary: '根据发行版选择 ros-jazzy-autoware-core 或 ros-humble-autoware-core。',
        commands: `# Ubuntu 24.04（ROS 2 Jazzy）
sudo apt install ros-jazzy-autoware-core

# Ubuntu 22.04（ROS 2 Humble）
sudo apt install ros-humble-autoware-core`,
        note: 'Debian 路线只提供 Core，不包含 Universe 的完整栈与 ML 能力。'
      },
      {
        title: '核对实际安装版本',
        tag: '版本',
        summary:
          'ROS build farm 版本可能旧于 release 固定版本（Autoware 2.0.0 固定 autoware_core 1.10.0）。',
        commands: `apt policy ros-jazzy-autoware-core
# Ubuntu 22.04：
# apt policy ros-humble-autoware-core`,
        note:
          '需要与某个 Autoware release 完全一致的 Core 版本时，请改用 Core 源码或 Core Docker（如 core-jazzy-2.0.0）。'
      },
      {
        title: 'source ROS 2 环境并配置网络',
        tag: '验证',
        summary: 'source 对应发行版的 ROS 2 setup，然后完成 DDS 与网络设置。',
        commands: `# Ubuntu 22.04 换成 humble
source /opt/ros/jazzy/setup.bash
# 然后按网络配置页设置 DDS / lo 多播 / 内核缓冲`,
        note: '与 ROS 2 其他包一起使用时，保持同一个已 source 的环境。',
        links: [{ label: 'Autoware Core 安装', to: '/installation/core' }]
      }
    ]
  }
}

const props = withDefaults(
  defineProps<{
    initialMode?: FlowId
    initialCoreRoute?: CoreRoute
  }>(),
  {
    initialMode: 'docker',
    initialCoreRoute: 'docker'
  }
)

const tabIds = tabs.map((tab) => tab.id)
const coreRouteIds = coreRoutes.map((route) => route.id)
const isFlowId = (value: string): value is FlowId => tabIds.includes(value as FlowId)
const isCoreRoute = (value: string): value is CoreRoute => coreRouteIds.includes(value as CoreRoute)

const mode = ref<FlowId>(isFlowId(props.initialMode) ? props.initialMode : 'docker')
const coreRoute = ref<CoreRoute>(
  isCoreRoute(props.initialCoreRoute) ? props.initialCoreRoute : 'docker'
)
const stepIndex = ref(0)
const copied = ref(false)

const activeFlow = computed<Flow>(() => {
  if (mode.value === 'docker') return dockerFlow
  if (mode.value === 'source') return sourceFlow
  return coreFlows[coreRoute.value]
})

const activeStep = computed<FlowStep>(
  () => activeFlow.value.steps[stepIndex.value] ?? activeFlow.value.steps[0]
)
const stepCount = computed(() => activeFlow.value.steps.length)

watch(
  () => props.initialMode,
  (value) => {
    if (isFlowId(value)) mode.value = value
  }
)

watch(
  () => props.initialCoreRoute,
  (value) => {
    if (isCoreRoute(value)) coreRoute.value = value
  }
)

watch([mode, coreRoute], () => {
  stepIndex.value = 0
  copied.value = false
})

const selectMode = (id: FlowId) => {
  mode.value = id
}

const selectCoreRoute = (id: CoreRoute) => {
  coreRoute.value = id
}

const selectStep = (index: number) => {
  stepIndex.value = Math.max(0, Math.min(index, stepCount.value - 1))
  copied.value = false
}

const stepBy = (offset: number) => {
  selectStep(stepIndex.value + offset)
}

const copyCommands = async () => {
  const text = activeStep.value.commands
  if (!text) return
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
    } else {
      const area = document.createElement('textarea')
      area.value = text
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      document.body.removeChild(area)
    }
    copied.value = true
    window.setTimeout(() => {
      copied.value = false
    }, 1600)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <div class="if-wrap" :style="{ '--if-color': activeFlow.color }">
    <div class="if-head">
      <div>
        <span class="if-kicker">分步命令流</span>
        <strong>{{ activeFlow.name }}</strong>
      </div>
      <span class="if-badge">{{ activeFlow.badge }} · 点击步骤切换</span>
    </div>

    <div class="if-tabs" role="tablist" aria-label="安装方式">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        role="tab"
        class="if-tab"
        :class="{ 'is-active': mode === tab.id }"
        :aria-selected="mode === tab.id"
        @click="selectMode(tab.id)"
      >
        <strong>{{ tab.name }}</strong>
        <span>{{ tab.badge }}</span>
      </button>
    </div>

    <div v-if="mode === 'core'" class="if-subtabs" role="group" aria-label="Core 安装路线">
      <button
        v-for="route in coreRoutes"
        :key="route.id"
        type="button"
        class="if-subtab"
        :class="{ 'is-active': coreRoute === route.id }"
        :aria-pressed="coreRoute === route.id"
        @click="selectCoreRoute(route.id)"
      >
        {{ route.name }} <span>{{ route.badge }}</span>
      </button>
    </div>

    <p class="if-headline">{{ activeFlow.headline }}</p>

    <div class="if-steps" role="group" aria-label="安装步骤">
      <button
        v-for="(step, index) in activeFlow.steps"
        :key="`${activeFlow.id}-${index}`"
        type="button"
        class="if-step"
        :class="{ 'is-active': stepIndex === index, 'is-done': index < stepIndex }"
        :aria-pressed="stepIndex === index"
        @click="selectStep(index)"
      >
        <span class="if-step-no">{{ index + 1 }}</span>
        <span class="if-step-title">{{ step.title }}</span>
      </button>
    </div>

    <div class="if-detail" aria-live="polite">
      <div class="if-detail-head">
        <span class="if-step-tag">步骤 {{ stepIndex + 1 }} / {{ stepCount }} · {{ activeStep.tag }}</span>
        <h3>{{ activeStep.title }}</h3>
        <p>{{ activeStep.summary }}</p>
      </div>

      <div v-if="activeStep.commands" class="if-code-box">
        <div class="if-code-bar">
          <span>命令</span>
          <button type="button" class="if-copy" :class="{ 'is-copied': copied }" @click="copyCommands">
            {{ copied ? '已复制' : '复制命令' }}
          </button>
        </div>
        <pre class="if-pre"><code>{{ activeStep.commands }}</code></pre>
      </div>

      <p v-if="activeStep.note" class="if-note">
        <strong>注意</strong>{{ activeStep.note }}
      </p>

      <div v-if="activeStep.links?.length" class="if-links">
        <a v-for="link in activeStep.links" :key="link.to" :href="withBase(link.to)">
          {{ link.label }} →
        </a>
      </div>
    </div>

    <div class="if-nav">
      <button type="button" class="if-nav-btn" :disabled="stepIndex === 0" @click="stepBy(-1)">
        ← 上一步
      </button>
      <span class="if-progress">{{ stepIndex + 1 }} / {{ stepCount }}</span>
      <button
        type="button"
        class="if-nav-btn"
        :disabled="stepIndex >= stepCount - 1"
        @click="stepBy(1)"
      >
        下一步 →
      </button>
    </div>
  </div>
</template>

<style scoped>
.if-wrap {
  margin: 18px 0 26px;
  padding: 18px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background:
    linear-gradient(140deg, color-mix(in srgb, var(--if-color) 9%, transparent), transparent 55%),
    var(--vp-c-bg-soft);
}

.if-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.if-head > div {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px;
}

.if-kicker {
  color: var(--vp-c-text-3);
  font-size: 10.5px;
  font-weight: 750;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.if-head strong {
  color: var(--vp-c-text-1);
  font-size: 14px;
  font-weight: 750;
}

.if-badge {
  color: var(--vp-c-text-3);
  font-size: 10.5px;
}

.if-tabs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-top: 12px;
}

.if-tab {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: 10px 11px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 11px;
  background: var(--vp-c-bg);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.18s ease, background 0.18s ease;
}

.if-tab strong {
  color: var(--vp-c-text-1);
  font-size: 12.5px;
  font-weight: 700;
}

.if-tab span {
  color: var(--vp-c-text-3);
  font-size: 10.5px;
}

.if-tab:hover {
  border-color: color-mix(in srgb, var(--if-color) 45%, var(--vp-c-divider));
}

.if-tab.is-active {
  border-color: var(--if-color);
  background: color-mix(in srgb, var(--if-color) 12%, var(--vp-c-bg));
}

.if-tab.is-active span {
  color: var(--if-color);
}

.if-subtabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 9px;
}

.if-subtab {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 9px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 11px;
  font-weight: 650;
  cursor: pointer;
}

.if-subtab span {
  color: var(--vp-c-text-3);
  font-size: 9.5px;
  font-weight: 500;
}

.if-subtab.is-active {
  border-color: var(--if-color);
  background: color-mix(in srgb, var(--if-color) 12%, var(--vp-c-bg));
  color: var(--if-color);
}

.if-headline {
  margin: 11px 0 0;
  color: var(--vp-c-text-2);
  font-size: 12px;
  line-height: 1.65;
}

.if-steps {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 7px;
  margin-top: 11px;
}

.if-step {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  min-width: 0;
  padding: 8px 9px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.18s ease, background 0.18s ease;
}

.if-step-no {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 19px;
  height: 19px;
  border-radius: 50%;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
  font-size: 10px;
  font-weight: 700;
}

.if-step-title {
  font-size: 11px;
  font-weight: 600;
  line-height: 1.45;
}

.if-step:hover {
  border-color: color-mix(in srgb, var(--if-color) 45%, var(--vp-c-divider));
}

.if-step.is-done .if-step-no {
  background: color-mix(in srgb, var(--if-color) 18%, transparent);
  color: var(--if-color);
}

.if-step.is-active {
  border-color: var(--if-color);
  background: color-mix(in srgb, var(--if-color) 10%, var(--vp-c-bg));
}

.if-step.is-active .if-step-no {
  background: var(--if-color);
  color: #fff;
}

.if-step.is-active .if-step-title {
  color: var(--vp-c-text-1);
}

.if-detail {
  margin-top: 12px;
  padding: 15px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 13px;
  background: var(--vp-c-bg);
}

.if-step-tag {
  color: var(--if-color);
  font-size: 10.5px;
  font-weight: 750;
  letter-spacing: 0.03em;
}

.if-detail h3 {
  margin: 5px 0 0;
  color: var(--vp-c-text-1);
  font-size: 16px;
  font-weight: 750;
  line-height: 1.4;
}

.if-detail-head p {
  margin: 6px 0 0;
  color: var(--vp-c-text-2);
  font-size: 12.5px;
  line-height: 1.7;
}

.if-code-box {
  margin-top: 11px;
  overflow: hidden;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}

.if-code-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 9px 5px 11px;
  border-bottom: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-3);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.if-copy {
  padding: 3px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 10px;
  font-weight: 650;
  letter-spacing: 0;
  text-transform: none;
  cursor: pointer;
}

.if-copy.is-copied {
  border-color: #10b981;
  color: #059669;
}

.if-pre {
  max-width: 100%;
  margin: 0;
  padding: 11px;
  overflow-x: auto;
  background: transparent;
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  line-height: 1.7;
  -webkit-overflow-scrolling: touch;
}

.if-pre code {
  padding: 0;
  background: transparent;
  font-size: inherit;
  white-space: pre;
}

.if-note {
  margin: 10px 0 0;
  padding: 9px 11px;
  border-left: 3px solid color-mix(in srgb, var(--if-color) 65%, transparent);
  border-radius: 0 8px 8px 0;
  background: color-mix(in srgb, var(--if-color) 6%, transparent);
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  line-height: 1.65;
}

.if-note strong {
  margin-right: 6px;
  color: var(--if-color);
  font-weight: 750;
}

.if-links {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
  margin-top: 10px;
}

.if-links a {
  color: var(--vp-c-brand-1);
  font-size: 11.5px;
  font-weight: 650;
  text-decoration: none;
}

.if-links a:hover {
  text-decoration: underline;
}

.if-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 11px;
}

.if-nav-btn {
  padding: 6px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 9px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  font-weight: 650;
  cursor: pointer;
}

.if-nav-btn:hover:not(:disabled) {
  border-color: var(--if-color);
  color: var(--if-color);
}

.if-nav-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.if-progress {
  color: var(--vp-c-text-3);
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 650;
}

@media (max-width: 760px) {
  .if-steps {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .if-wrap {
    padding: 12px;
    border-radius: 13px;
  }

  .if-tabs {
    grid-template-columns: 1fr;
  }

  .if-tab {
    flex-direction: row;
    align-items: baseline;
    justify-content: space-between;
  }

  .if-steps {
    grid-template-columns: 1fr;
  }

  .if-detail {
    padding: 12px;
  }

  .if-detail h3 {
    font-size: 15px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .if-tab,
  .if-step {
    transition: none;
  }
}
</style>
