---
title: 开发者附加设置、工具与部署
description: Autoware 开发者附加设置：网络与 CycloneDDS / Zenoh / 多机配置、console 日志格式与颜色、autoware_tools / 仿真器 / 标定工具 / Colcon Dashboard、Open AD Kit 与 Autoware Index 入口及安装验收清单。
---

# 开发者附加设置、工具与部署

> **一句话定位**：装好 Autoware 只是开始——这些设置修改的是**你的电脑与 shell** 而不是 Autoware 代码：先调好网络让点云/图像大消息能送达，再配置日志与工具，最后按部署与验收清单确认环境可用。

<div class="page-meta">
  <span>安装 · 6 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 解释为什么 Autoware 必须调整内核缓冲与 CycloneDDS 配置，并完成单机 `lo` 配置。
- 临时或永久开启 `lo` 多播，并写出本机与多机场景的 CycloneDDS XML。
- 在 DDS 之外理解 Zenoh 的适用场景，并启动 `rmw_zenohd` 运行 Autoware。
- 配置多机 DDS 通信与 chrony 时钟同步，验证两台电脑能互相发现。
- 设置 ROS 2 console 颜色、格式与 GoogleTest 着色，改善开发和测试体验。
- 按需安装 `autoware_tools`、场景仿真器、TIER IV 标定工具与 Colcon Dashboard。
- 了解 Open AD Kit 部署扩展与 Autoware Index 社区包流程，并用验收清单排查环境问题。

## 本节精要

- 这些设置是**开发者附加设置**：官方建议**安装 Autoware 之后**再应用，它们改变的是电脑与 shell 配置，不是 Autoware 本身。**源码安装**在运行前就必须完成网络配置。
- Autoware 通过 ROS 2 中间件（RMW）传点云与图像；默认内核与中间件设置会**丢弃大消息**。官方默认、测试最充分的是 **CycloneDDS（`rmw_cyclonedds_cpp`）+ `lo` 多播 + 内核缓冲调优**。
- 单机：调 `net.core.rmem_max`、`net.ipv4.ipfrag_time`、`net.ipv4.ipfrag_high_thresh`，写 `~/cyclonedds.xml` 只使用 `lo`，`~/.bashrc` 导出 `RMW_IMPLEMENTATION` 与 `CYCLONEDDS_URI`；**不要**设置已废弃且会导致 RMW 错误的 `ROS_LOCALHOST_ONLY=1`。
- 多机：每台都做 DDS 设置、同 `ROS_DOMAIN_ID`、同子网高带宽、放行 UDP；把 CycloneDDS `Interfaces` 改成自动选择或实际网卡名，并用 **chrony** 同步时钟。
- Zenoh（`rmw_zenoh_cpp`）支持云、命名空间与非多播网络，适合 5G/无线场景；需要先启动 `rmw_zenohd` 路由。官方建议使用修复了 GuardCondition 问题的 ROS 2 Jazzy。
- 工具与部署：`autoware_tools`（`tools.repos`，2.0.0 为 0.8.0）、`scenario_simulator_v2`（`simulator.repos`，2.0.0 为 22.0.0）、TIER IV 标定工具、Colcon Dashboard；Open AD Kit 用于容器化部署，Autoware Index 用于社区扩展包。

## Network configuration

### 为什么必须配置

Autoware 节点之间会发送点云、图像等大消息。官方文档明确警告：如果不调优 DDS 设置，Autoware 会接收不到这些大数据。源码安装的 Ansible playbook 会安装 CycloneDDS（`rmw_cyclonedds_cpp`）并把 `export RMW_IMPLEMENTATION=rmw_cyclonedds_cpp` 加入 `~/.bashrc`；Docker 镜像则内置了针对 `lo` 的 CycloneDDS 配置，entrypoint 也会尝试启用 `lo` 多播和应用内核设置，但这两步只有在容器带 `--privileged` 或 `--cap-add=NET_ADMIN` 时才生效。

单机场景选一种中间件即可：

| 方案 | 适用 | 入口 |
|---|---|---|
| **DDS（CycloneDDS）** | 同一台电脑；官方默认、最常测试 | 下文 DDS settings + Enable multicast for lo + CycloneDDS 配置 |
| **Zenoh** | 需要云通信、命名空间、非多播网络（5G 等） | 下文 Zenoh 小节 |

多机场景（Autoware 与 AWSIM 等仿真器分机运行）按「DDS settings → 多机 CycloneDDS → 时钟同步」执行。

### DDS settings

**1. 开启 `lo` 多播**（DDS 发现依赖多播，Linux 默认关闭 `lo` 多播）——见下一小节。

**2. 确认 `.bashrc` 中没有 `export ROS_LOCALHOST_ONLY=1`**。它已被 ROS 2 Iron 起废弃，且在 CycloneDDS 上有已知问题；本机限定改用 `~/cyclonedds.xml` 只绑定 `lo`。如果曾写过，从 `~/.bashrc` 删除。

**3. 调优内核参数**（启动 Autoware 前）：

```bash
# 增大网络包最大接收缓冲（默认约 208 KiB）
sudo sysctl -w net.core.rmem_max=2147483647  # 2 GiB

# IP 分片设置（默认 ipfrag_time 30 s、ipfrag_high_thresh 256 KiB）
sudo sysctl -w net.ipv4.ipfrag_time=3
sudo sysctl -w net.ipv4.ipfrag_high_thresh=134217728  # 128 MiB
```

永久生效：创建 `/etc/sysctl.d/10-cyclone-max.conf` 并写入：

```bash
# Increase the maximum receive buffer size for network packets
net.core.rmem_max=2147483647  # 2 GiB, default is 208 KiB

# IP fragmentation settings
net.ipv4.ipfrag_time=3  # in seconds, default is 30 s
net.ipv4.ipfrag_high_thresh=134217728  # 128 MiB, default is 256 KiB
```

验证：

```bash
sysctl net.core.rmem_max net.ipv4.ipfrag_time net.ipv4.ipfrag_high_thresh
```

预期输出分别约为 `2147483647`、`3`、`134217728`。

### Enable multicast for lo

临时开启（重启后失效）：

```bash
sudo ip link set lo multicast on
```

永久方案：创建 systemd 服务 `/etc/systemd/system/multicast-lo.service`，写入：

```ini
[Unit]
Description=Enable Multicast on Loopback

[Service]
Type=oneshot
ExecStart=/usr/sbin/ip link set lo multicast on

[Install]
WantedBy=multi-user.target
```

然后启用并验证：

```bash
sudo systemctl daemon-reload
sudo systemctl enable multicast-lo.service
sudo systemctl start multicast-lo.service
sudo systemctl status multicast-lo.service
ip link show lo
```

`ip link show lo` 的尖括号中应出现 `MULTICAST`（例如 `<LOOPBACK,MULTICAST,UP,LOWER_UP>`）。如果不再需要该服务：

```bash
sudo systemctl stop multicast-lo.service
sudo systemctl disable multicast-lo.service
sudo rm /etc/systemd/system/multicast-lo.service
sudo systemctl daemon-reload
```

> `lo` 是回环接口；如果你要给其他接口开多播，用 `ip link show` 找到实际名称替换即可。

### CycloneDDS 配置文件

保存以下内容为 `~/cyclonedds.xml`：

```xml
<?xml version="1.0" encoding="UTF-8" ?>
<CycloneDDS xmlns="https://cdds.io/config" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="https://cdds.io/config https://raw.githubusercontent.com/eclipse-cyclonedds/cyclonedds/master/etc/cyclonedds.xsd">
  <Domain Id="any">
    <General>
      <Interfaces>
        <NetworkInterface autodetermine="false" name="lo" priority="default" multicast="default" />
      </Interfaces>
      <AllowMulticast>default</AllowMulticast>
      <MaxMessageSize>65500B</MaxMessageSize>
    </General>
    <Discovery>
      <ParticipantIndex>none</ParticipantIndex>
    </Discovery>
    <Internal>
      <SocketReceiveBufferSize min="10MB"/>
      <Watermarks>
        <WhcHigh>500kB</WhcHigh>
      </Watermarks>
    </Internal>
  </Domain>
</CycloneDDS>
```

在 `~/.bashrc` 中加入（`CYCLONEDDS_URI` 使用**绝对路径**并带 `file://`）：

```bash
export RMW_IMPLEMENTATION=rmw_cyclonedds_cpp
export CYCLONEDDS_URI=file:///absolute/path/to/cyclonedds.xml
# 示例：export CYCLONEDDS_URI=file:///home/user/cyclonedds.xml
```

> **ROS 2 Jazzy 特别注意**：Jazzy 默认的 `rmw_cyclonedds_cpp` 最大 Participant Index 约为 32，运行很多节点（如规划仿真）时可能报 `Failed to find a free participant index for domain 0`。上面的 `<Discovery><ParticipantIndex>none</ParticipantIndex></Discovery>` 可避开该问题。
>
> `RMW_IMPLEMENTATION` 可能已经被 Ansible 的 RMW 角色写入 `.bashrc`，检查并删除重复行。

关于 `ROS_DOMAIN_ID`：默认是 `0`；Linux 推荐范围 `0–101`，可用来避开同网段其他 ROS 2 节点的干扰。但范围较小，多机环境要确保所有机器设置一致且不与邻居冲突；ROS 2 的 `launch_testing` 测试默认会在同机使用随机 domain ID 隔离。

### Zenoh

Autoware 默认用 CycloneDDS，但也兼容 Zenoh（`rmw_zenoh_cpp`）。Zenoh 的优势：可跨云通信、支持命名空间、适合 5G 等非多播环境、发现开销更低；官方建议使用 **ROS 2 Jazzy**（包含 GuardCondition use-after-free 修复，无需补丁）。

安装并把 Zenoh 设为默认 RMW：

```bash
sudo apt update && sudo apt install ros-jazzy-rmw-zenoh-cpp
# 在 ~/.bashrc 中加入：
export RMW_IMPLEMENTATION=rmw_zenoh_cpp
```

重开终端或 `source ~/.bashrc`。运行需要一个 Zenoh 路由：

```bash
# 终端 1：启动路由
ros2 run rmw_zenoh_cpp rmw_zenohd

# 终端 2：启动 Autoware
source <YOUR-AUTOWARE-DIR>/install/setup.bash
ros2 launch autoware_launch autoware.launch.xml ...
```

Zenoh 用 Rust 编写，可通过 `RUST_LOG` 控制日志级别（`info`、`debug`、`trace`）：

```bash
export RUST_LOG=zenoh=debug
ros2 run rmw_zenoh_cpp rmw_zenohd
# 或单条命令启动 Autoware
RUST_LOG=zenoh=info ros2 launch autoware_launch autoware.launch.xml ...
```

### 多机通信与时钟同步

当 Autoware 与仿真器（如 AWSIM）运行在不同的电脑上时，假设所有电脑都用 CycloneDDS。

**每台电脑前置：**

1. 完成上面的 DDS settings：内核缓冲、`~/cyclonedds.xml`、`RMW_IMPLEMENTATION`、`CYCLONEDDS_URI`。
2. 所有电脑使用**相同的 `ROS_DOMAIN_ID`**（不设置时默认为 `0`）。
3. 连到同一网络、处于**同一子网**；点云/图像需要高带宽（官方多 PC AWSIM 测试使用 10 GbE 直连）。
4. 如有防火墙，放行其他电脑的 **UDP** 流量（DDS 发现与数据都走 UDP）。

**改 CycloneDDS 网卡**：单机的 `~/cyclonedds.xml` 只用 `lo`，其他电脑访问不到。把 `Interfaces` 改为：

```xml
<!-- 省事：自动选择最合适的网卡 -->
<Interfaces>
  <NetworkInterface autodetermine="true" priority="default" multicast="default" />
</Interfaces>
```

或（官方推荐）手动指定实际网卡名：

```xml
<Interfaces>
  <NetworkInterface autodetermine="false" name="enp38s0" priority="default" multicast="default" />
</Interfaces>
```

用 `ip -brief address`（或 `ifconfig`）查看接口名和地址；每台电脑的网卡名可以不同。CycloneDDS 只在节点启动时读取配置，改完要**重启节点**，并执行 `ros2 daemon stop` 让 `ros2` 命令行工具重新读取。

**Docker 容器跨机**：镜像内置的 `/home/aw/cyclonedds.xml` 只使用 `lo`。用 `--net host` 启动并用宿主机文件覆盖：

```bash
docker run --rm -it \
  --net host \
  -v /path/to/your/cyclonedds.xml:/home/aw/cyclonedds.xml \
  ghcr.io/autowarefoundation/autoware:universe-cuda-jazzy
```

**验证发现：**

```bash
# 电脑 A：接收
ros2 multicast receive

# 电脑 B：发送
ros2 multicast send
```

电脑 A 应打印类似 `Received from 192.168.10.2:43210: 'Hello World!'`。注意该测试由操作系统选网卡，不受 `~/cyclonedds.xml` 控制。

```bash
# 每台电脑同时运行
ros2 doctor hello
```

每台每秒打印 `MULTIMACHINE COMMUNICATION SUMMARY` 表格，`Subscribed from:` 应包含其他电脑的主机名。按 `Ctrl+C` 停止。如果互相发现不了：检查每台 `~/cyclonedds.xml` 的网卡名、所有机器 `ROS_DOMAIN_ID`/`RMW_IMPLEMENTATION` 是否一致、防火墙是否放行 UDP。

**chrony 时钟同步**（多机节点会比较消息时间戳）：以 `192.168.10.1` 为服务器、`192.168.10.2` 为客户端为例，替换为你的地址。

```bash
sudo apt install chrony   # 每台电脑都装
```

服务器 `/etc/chrony/chrony.conf` 添加（每个客户端一行 `allow`）：

```text
allow 192.168.10.2
```

如果服务器没有互联网，还需要加 `local stratum 10`，让它使用自己的时钟对外服务。

客户端 `/etc/chrony/chrony.conf`：注释掉 `pool` 行，添加：

```text
server 192.168.10.1 iburst minpoll 0 maxpoll 5 maxdelay .05
makestep 0 1
```

`minpoll 0 maxpoll 5` 让客户端每 1–32 秒请求一次；`makestep 0 1` 允许首次更新时一步校正大偏差。

```bash
sudo systemctl restart chrony      # 每台电脑
chronyc sources                    # 客户端：服务器行以 ^* 开头
chronyc tracking                   # 客户端：System time 显示相对服务器的偏差
```

官方多 PC AWSIM 测试在 10 GbE 直连下达到约 50 µs 的时间差。

## Console settings

默认情况下，ROS 2 logger 只在直接写终端时着色；`ros2 launch` 启动的节点输出没有颜色，也不显示文件名、函数名、行号。以下设置都是可选的，写入 `~/.bashrc`：

```bash
# 1. 始终给 logger 输出着色
export RCUTILS_COLORIZED_OUTPUT=1

# 2. 给日志加上严重级别、时间、节点名、函数名与文件行号
export RCUTILS_CONSOLE_OUTPUT_FORMAT="[{severity} {time}] [{name}]: {message} ({function_name}() at {file_name}:{line_number})"

# 3. 给 colcon test 使用的 GoogleTest 输出着色
export GTEST_COLOR=1
```

更多格式选项见 ROS 2 的 Console output formatting 文档与 GoogleTest 的 Colored Terminal Output 文档。

## 相关工具

官方说明：Autoware 本身运行时**不需要**以下工具；只有评测或车辆集成需要时再装。协作示例假设已有一个位于 `autoware` 目录的源码工作空间。

### Autoware tools

`autoware_tools` 收集运行时不需要的工具：基准测试、调试、调参、标定与地图工具。`repositories/tools.repos` 固定版本（**2.0.0 对应 0.8.0**）：

```bash
cd autoware
vcs import src < repositories/tools.repos
rosdep install -y --from-paths src --ignore-src --rosdistro $ROS_DISTRO
colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release
```

### 仿真器

- **规划仿真**不需要额外仿真器：`autoware_simple_planning_simulator` 属于 Core 仓库，已在 `autoware.repos` 中；只需准备样例地图，见 [数据准备](/installation/artifacts) 与 [规划仿真：车道行驶主流程](/simulation/planning/lane-driving)。
- **scenario_simulator_v2**：对 Autoware 跑场景测试。`repositories/simulator.repos` 固定版本（**2.0.0 对应 22.0.0**）；构建步骤见官方 Scenario simulator 安装页。
- **AWSIM**：Unity 端到端仿真器，见官方 AWSIM 教程。
- **CARLA**：Unreal 仿真器，经 `autoware_carla_interface` 连接，见官方 CARLA 教程。
- `autoware` 仓库也提供 AWSIM、CARLA 与 scenario simulator 的 Docker Compose 示例，见 [Docker 安装：示例 Compose](/installation/docker#_4-预配置示例-compose-场景)。

### TIER IV 标定工具

装好 Autoware 后，在 `autoware` 仓库根目录安装 TIER IV 提供的标定工具：

```bash
cd autoware
wget https://raw.githubusercontent.com/tier4/CalibrationTools/refs/heads/tier4/universe/calibration_tools_autoware.repos
vcs import src < calibration_tools_autoware.repos
rosdep install -y --from-paths src --ignore-src --rosdistro $ROS_DISTRO
colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release
```

更详细说明见 [CalibrationTools README](https://github.com/tier4/CalibrationTools/blob/tier4/universe/README.md)。

### Colcon Dashboard

[Colcon Dashboard](https://github.com/autowarefoundation/colcon-dashboard) 在浏览器中实时显示 `colcon build`：依赖图、每个包的时间线、每个包的日志以及 CPU/内存负载。它读取 colcon 原本就写入 `log/` 的日志，所以构建方式不变。

Ubuntu 22.04 / 24.04 安装并启动：

```bash
sudo add-apt-repository ppa:xmfcx/colcon-dashboard
sudo apt install python3-colcon-dashboard
colcon-dashboard --start-service
```

打开 `http://localhost:8642/`，选择你的 `autoware` 目录，然后照常构建。其他安装方式见 Colcon Dashboard 文档。

## 部署与扩展：Open AD Kit 与 Autoware Index

### Open AD Kit（部署扩展）

Open AD Kit 提供面向不同平台与场景的容器化部署模式与集成方式（第一个 SOAFEE Blueprint，面向自动驾驶）。本地开发之外，如果要把 Autoware 部署到边缘 / 车载 / 云环境，可参考：

- <https://github.com/autowarefoundation/openadkit>
- <https://autowarefoundation.github.io/openadkit/>

Docker 侧的镜像构建与 Compose 示例见 [Docker 安装](/installation/docker)。

### Autoware Index（社区扩展包）

Autoware Index 是社区 ROS 2 包注册表，记录包是否存在、源码位置，以及是否能针对最新 Autoware release 构建并通过测试。常规源码安装**不需要** Index；需要额外社区包时用它生成 `.repos` 文件：

```bash
pipx install aw-index-cli   # 首次安装
pipx upgrade aw-index-cli   # 升级

cd autoware
# 按包名组合（默认写入 repositories/autoware-index.repos）
aw-index-cli compose --rosdistro jazzy --packages <package_name>

# 也可按仓库、标签或 Reference Design 筛选
aw-index-cli compose --rosdistro jazzy --repository <repository_name>
aw-index-cli compose --rosdistro jazzy --tags sensing perception
aw-index-cli compose --rosdistro jazzy --reference-design

# 导入并构建
vcs import src < repositories/autoware-index.repos
rosdep install -y --from-paths src --ignore-src --rosdistro $ROS_DISTRO
colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release
```

- 多个筛选参数（`--packages`、`--repository`、`--tags`、`--reference-design`）之间是 **AND** 关系；生成文件还会自动包含所选包依赖的仓库（注册表中的 `index_dependencies`）。
- 2.0.0 发布时注册表只有 **`jazzy`** 发行版；`--rosdistro` 要匹配你的 ROS 2 发行版。
- `autoware-index.repos` 是生成文件：更新时重新运行 `aw-index-cli compose`，**不要手改**；它属于用户个人选择，已在 `autoware` 仓库中被 git ignore。
- 导入的仓库可能还包含未注册的包；只想构建所选内容时用 `colcon build --packages-up-to <package_name>` 限定范围。
- 检查工作空间：`aw-index-cli check`（全部通过且与注册表一致时退出码 0；验证失败/漂移/移除为 1；无法运行为 2），适合放在 `vcs import` 后作为 CI gate。`aw-index-cli list --rosdistro jazzy` 可列出包及验证状态。
- 不安装 CLI 也可在 [browse site](https://index.autoware.org/) 选择包，用 **Repos builder** 下载 `autoware-index.repos`，放进 `repositories/` 后 `vcs import`。
- `autoware_livox_tag_filter` 在 2.0.0 已从 Universe 移到 Index；如果升级后需要它，用上述流程加入。仓库格式、标签与验证规则见 [autoware-index CONTRIBUTING](https://github.com/autowarefoundation/autoware-index/blob/main/CONTRIBUTING.md)。
- 更多仓库模型见 [核心概念与仓库模型](/architecture/concepts-repos)。

## 安装验收清单与排障入口

| 检查项 | 怎么验 | 不通过时 |
|---|---|---|
| 平台与版本 | `lsb_release -a`；`echo $ROS_DISTRO` 为 `humble` 或 `jazzy` 且与 Ubuntu 匹配 | 回到 [安装总览](/installation/) 核对版本矩阵 |
| ROS 2 与工作空间 | `source /opt/ros/$ROS_DISTRO/setup.bash`；源码安装再 `source ~/autoware/install/setup.bash`；`ros2 --help` | 检查安装步骤与 source 顺序 |
| 网络参数 | `sysctl net.core.rmem_max net.ipv4.ipfrag_time net.ipv4.ipfrag_high_thresh` | 应用 DDS settings 并检查 `/etc/sysctl.d/10-cyclone-max.conf` |
| `lo` 多播 | `ip link show lo` 出现 `MULTICAST`；`sudo systemctl status multicast-lo.service` | 临时 `ip link set lo multicast on` 或启用 systemd 服务 |
| RMW 与 CycloneDDS | `echo $RMW_IMPLEMENTATION`、`echo $CYCLONEDDS_URI`；文件存在且绝对路径正确 | 修正 `~/.bashrc`，删除重复行与 `ROS_LOCALHOST_ONLY=1`，重开终端 |
| 模型 | `~/autoware_data/ml_models` 下有 17 个模型目录 | 重跑 `--tags artifacts` |
| 样例地图/rosbag | `sample-map-planning` 含 `.osm`/`.pcd`/`map_projector_info.yaml`；`sample-rosbag` 存在 | 重跑 `--tags demo_artifacts` |
| Jazzy 多节点 participant 报错 | 日志是否出现 `Failed to find a free participant index` | 在 `~/cyclonedds.xml` 加 `ParticipantIndex=none` 后重启节点 |
| 多机发现 | `ros2 multicast receive/send`；`ros2 doctor hello` | 检查网卡名、domain ID/RMW、UDP 防火墙；用 chrony 对齐时钟 |
| 构建问题 | 查看 colcon 输出与 `log/`；可用 Colcon Dashboard | 参考官方 Troubleshooting 的 Build issues；检查是否在根目录构建、是否有 overlay |

**官方排障与参考入口**：

- <https://docs.autoware.org/main/community/support/troubleshooting/>
- <https://docs.autoware.org/main/installation/additional-settings-for-developers/>
- <https://docs.autoware.org/main/installation/related-tools/>
- <https://docs.autoware.org/main/installation/autoware/autoware-index/>

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 装完 Autoware 不做网络设置就能跑仿真 | 默认设置会丢点云/图像等大消息；必须先做内核缓冲与 CycloneDDS/lo 多播配置 |
| 设置 `ROS_LOCALHOST_ONLY=1` 限定本机通信 | 已废弃且有已知问题，还会导致 RMW 报错；用只绑定 `lo` 的 `~/cyclonedds.xml` |
| 只临时开 `lo` 多播就以为永久生效 | `ip link set lo multicast on` 重启后失效；需要 systemd 服务持久化 |
| `.bashrc` 中重复导出 `RMW_IMPLEMENTATION` | Ansible 可能已写入；先检查再合并，后出现的行会覆盖前面的设置 |
| ROS 2 Jazzy 报 participant index 用尽 | Jazzy 的默认上限约 32；在 CycloneDDS XML 中加 `<ParticipantIndex>none</ParticipantIndex>` |
| 多机仍用带 `lo` 的 CycloneDDS 配置 | 其他电脑无法访问 `lo`；改为实际网卡或 `autodetermine=true`，并重启节点/`ros2 daemon stop` |
| 多机只配网络不同步时钟 | 节点比较消息时间戳，时钟偏差会导致异常；需用 chrony 对齐 |
| 容器跨机不挂载自己的 CycloneDDS 配置 | 镜像内置配置只使用 `lo`；用 `--net host` 并覆盖 `/home/aw/cyclonedds.xml` |
| 用 `ip` 测试通过就认为 CycloneDDS 一定走同一网卡 | `ros2 multicast` 由操作系统选网卡，不受 XML 控制；用 `ros2 doctor hello` 验证实际通信 |
| Zenoh 不启动路由就直接 launch | 需要先运行 `ros2 run rmw_zenoh_cpp rmw_zenohd`，且所有节点使用 `rmw_zenoh_cpp` |
| 在 Humble 上照搬 Zenoh 步骤 | 官方建议用 ROS 2 Jazzy，商店包名也是 `ros-jazzy-rmw-zenoh-cpp`；Humble 需自行评估兼容性 |
| 把 `autoware_tools` / 标定工具当运行时必需 | 它们不是 Autoware 运行时依赖，按评测/集成需要再安装 |
| 手改 `autoware-index.repos` | 它是生成文件，重新 `aw-index-cli compose` 而不手改；已 git ignore |
| 导入 Index 仓库后全量构建 | 仓库可能含未注册包；用 `colcon build --packages-up-to <package>` 限定范围 |
| 在安装前就配置这些开发者设置 | 官方建议先安装 Autoware，再应用附加设置（源码安装例外：运行前必须配置网络） |

## 相关页面

- [首页总览](/)
- [安装总览与路线选择](/installation/)
- [Docker 安装（Universe）](/installation/docker)
- [源码安装（Universe）](/installation/source)
- [Autoware Core 安装](/installation/core)
- [地图、模型与数据准备](/installation/artifacts)
- [核心概念与仓库模型](/architecture/concepts-repos)
- [启动与运行架构](/architecture/launch-runtime)
- 本页：开发者附加设置、工具与部署

## 原始文档引用

- <https://docs.autoware.org/main/installation/additional-settings-for-developers/>
- <https://docs.autoware.org/main/installation/additional-settings-for-developers/console-settings/>
- <https://docs.autoware.org/main/installation/additional-settings-for-developers/network-configuration/>
- <https://docs.autoware.org/main/installation/additional-settings-for-developers/network-configuration/dds-settings/>
- <https://docs.autoware.org/main/installation/additional-settings-for-developers/network-configuration/enable-multicast-for-lo/>
- <https://docs.autoware.org/main/installation/additional-settings-for-developers/network-configuration/zenoh-settings/>
- <https://docs.autoware.org/main/installation/additional-settings-for-developers/network-configuration/multiple-computers/>
- <https://docs.autoware.org/main/installation/related-tools/>
- <https://docs.autoware.org/main/installation/autoware/autoware-index/>
- <https://docs.autoware.org/main/installation/autoware/source-installation/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
