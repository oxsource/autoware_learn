---
title: 开发与调试技巧
description: Autoware 2.0.0 开发调试速查：自定义 ROS 消息、colcon 与 ccache、clang-tidy、固定依赖版本、组件依赖分析、ros2/rqt/RViz/ros2_graph/ros2doctor/gdb 调试、无 CUDA 运行、分片点云地图、新节点与时间性能评测。
---

# 开发与调试技巧

> **一句话定位**：把 Autoware 日常开发最常用的工具串起来——改消息、加速编译、静态检查、锁依赖、查依赖与通信、定位问题、无 GPU 降级、处理大图、评估新节点与时间性能。

<div class="page-meta">
  <span>教程 · 8 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 按 Autoware 约定决定自定义消息放在哪个仓库/包，并完成消息定义、构建与引用。
- 用 colcon 进阶选项、清理/覆盖规则和 ccache 加速迭代，用 clang-tidy 做 C++ 静态检查。
- 用 `vcs export` 固定依赖版本，用 `colcon graph`、`rosdep`、`autoware_dependency_checker` 和 `rqt_graph` 分析依赖与通信。
- 用 ROS 2 日志/CLI、rqt、RViz、ros2_graph、ros2doctor 与 GDB 定位问题。
- 在不安装 CUDA 的情况下运行 Autoware，并用分片点云加载大图。
- 按“基线 → 录包 → 开发 → 回放验证 → 实车验证”的流程评测新节点，并理解时间性能指标与场景/车道线评测入口。

## 本节精要

- **自定义消息**：Core 接口放 `autoware_msgs`，改动前先在 Autoware Foundation Design 讨论；组件内部/次要消息放 `autoware_internal_msgs`（如 `autoware_internal_planning_msgs`）或 `tier4_autoware_msgs` 等；`.msg`/`.srv` 首字母大写，CMake 用 `rosidl_generate_interfaces` 并推荐 `ament_cmake_auto`。
- **colcon**：只在工作空间根目录运行；避免不必要地叠加 other workspace（`echo $COLCON_PREFIX_PATH` 检查）；`--packages-select` / `--packages-up-to` 限定构建；清理用 `rm -rf build/ install/`（或指定包缓存）；Ccache 通过 `CC/CXX` 指向 ccache 包装器并设置 `CCACHE_DIR`。
- **clang-tidy**：需 `CMAKE_EXPORT_COMPILE_COMMANDS=1` 生成 `build/compile_commands.json`；用 `run-clang-tidy -p build/ -config="$(cat .clang-tidy-ci)"`，配合 `fd-find` 选文件，可 `-export-fixes` 或 `-fix`；Ubuntu 22.04 需一次性补 `.clang-tidy-ci` 的 C++ 头文件路径（官方说明）。
- **锁依赖**：`vcs export src --exact`（或 `--exact-with-tags`）导出每个仓库 commit 到 `.repos`；恢复时 `vcs import src < repositories/my_autoware.repos` 再 rosdep/colcon。`vcs status`/`vcs log` 检查漂移；有未提交改动时先 commit/stash。
- **查依赖**：`colcon graph --dot --legend --packages-up-to <pkg> | dot -Tpng -o graph.png`；`colcon list --packages-up-to ... --names-only` / `--paths-only`；`rosdep keys --ignore-src --from-paths ...`；`autoware_dependency_checker` 找未使用依赖；`rqt_graph` 看话题通信。
- **调试工具**：ROS 2 日志、`ros2` CLI、`rviz2`、`rqt_graph`/`rqt_console`/`rqt_plot`/`rqt_image_view`、`ros2_graph`（生成 Mermaid）、`ros2 doctor`（查网络/环境与“无发布者的订阅”）、IDE + GDB 断点。
- **无 CUDA**：Ansible 加 `--skip-tags nvidia`（CUDA/TensorRT 包在 CMake 找不到库时不编译 GPU 代码）；LiDAR 检测改 `clustering`（CPU 规则聚类）；红绿灯关闭高精度检测并设分类器 `0`（HSV）；保持 CUDA 地面分割/PTv3/点云预处理开关为 `false`。
- **分片点云**：`autoware_pointcloud_divider` 把大 PCD 切成网格（默认 20 m × 20 m、默认降采样 0.2 m，`leaf_size:=-1.0` 保留全部点），输出 `pointcloud_map.pcd/` 目录 + `pointcloud_map_metadata.yaml`；工具会先删除输出目录已有内容。
- **新节点评测**：先跑通标准 Autoware 并记录全量相关 rosbag（含初始化所需话题/服务触发输入），实现同接口新节点后先用 `logging_simulator` 回放验证（`planning:=false control:=false`），再上实车/AWSIM 实时验证，最后考虑上游 PR/Discussion。
- **时间性能**：分执行频率（消息率）与响应时间（路径首尾时间戳差）；优先选传感器消费边界、组件功能边界、定时器频率切换点、同步合并点与必须按频率发送的命令消息；参考值是 2023 年版本示例，不是 2.0.0 指标。

## 1. 添加自定义 ROS 消息

### 1.1 先选对仓库

| 消息用途 | 放置位置 | 说明 |
|---|---|---|
| Autoware Core 公共接口 | `autoware_msgs` | 想改/新增 Core 接口，先在 [Design 讨论区](https://github.com/orgs/autowarefoundation/discussions/categories/design) 发起讨论 |
| 组件内部或提案中的消息 | `autoware_internal_msgs`（如 `autoware_internal_planning_msgs`） | 例如组件内部通信的规划消息 |
| 其他示例/外部接口 | `tier4_autoware_msgs` 等 | 官方文档列出的另一示例 |

> 消息包一旦被外部依赖就成公共接口；先在讨论区确认命名与归属，再动手改公共消息。

### 1.2 创建消息包与消息文件

以在 `src/core/autoware_msgs` 下创建 `autoware_sensing_msgs` 为例（官方说明该包和示例 GNSS/INS 消息已存在，这里只演示步骤；自己的包用未占用名字）：

```bash
cd ./src/core/autoware_msgs
ros2 pkg create --build-type ament_cmake autoware_sensing_msgs

mkdir msg && cd msg
touch GnssInsOrientation.msg GnssInsOrientationStamped.msg
```

**`.msg` 与 `.srv` 文件名首字母必须大写。** 示例内容：

```c++
# GnssInsOrientation.msg
geometry_msgs/Quaternion orientation
float32 rmse_rotation_x
float32 rmse_rotation_y
float32 rmse_rotation_z
```

```c++
# GnssInsOrientationStamped.msg
std_msgs/Header header
GnssInsOrientation orientation
```

### 1.3 配置 `CMakeLists.txt` 与 `package.xml`

`CMakeLists.txt`：

```cmake
# 官方推荐使用 ament_cmake_auto：
find_package(ament_cmake_auto REQUIRED)
ament_auto_package()

rosidl_generate_interfaces(${PROJECT_NAME}
  "msg/GnssInsOrientation.msg"
  "msg/GnssInsOrientationStamped.msg"
  DEPENDENCIES
    geometry_msgs
    std_msgs
  ADD_LINTER_TESTS
)
```

`package.xml` 需要：

```xml
<buildtool_depend>ament_cmake_auto</buildtool_depend>
<buildtool_depend>rosidl_default_generators</buildtool_depend>
<exec_depend>rosidl_default_runtime</exec_depend>
<depend>geometry_msgs</depend>
<depend>std_msgs</depend>
<member_of_group>rosidl_interface_packages</member_of_group>
```

### 1.4 构建与在 C++ 中使用

```bash
# 工作空间根目录
colcon build --packages-select autoware_sensing_msgs
```

使用方：

1. `package.xml` 加 `<depend>autoware_sensing_msgs</depend>`；
2. `CMakeLists.txt` 用 `ament_auto_find_build_dependencies()` 或 `find_package(autoware_sensing_msgs REQUIRED)` 并链接；
3. C++ include 自动生成的 `.hpp`：

```cpp
#include <autoware_sensing_msgs/msg/gnss_ins_orientation_stamped.hpp>
```

## 2. colcon 进阶与 ccache

### 2.1 常见错误与清理

- **只能在工作空间根目录构建**：colcon 只处理当前目录下的包；误在其他目录构建后，用 `rm -rf build/ install/ log/` 清理生成物。
- **避免不必要地 overlay**：构建前 source 了其他工作空间会把它们叠加进来；用 `echo $COLCON_PREFIX_PATH` 检查，有意外 overlay 时清理并重开终端后再构建。
- **缓存错误**：`rm -rf build/ install/`；已知问题包可只删 `rm -rf {build,install}/{package_a,package_b}`。

### 2.2 选择包与优化级别

```bash
# 只构建指定包
colcon build --packages-select <pkg1> <pkg2>

# 构建指定包及其依赖
colcon build --packages-up-to <pkg1> <pkg2>

# 优化级别：Release 常用；Debug/未指定对整个 Autoware 可能极慢
colcon build --cmake-args -DCMAKE_BUILD_TYPE=Release
colcon build --cmake-args -DCMAKE_BUILD_TYPE=RelWithDebInfo
colcon build --cmake-args -DCMAKE_BUILD_TYPE=Debug
```

- 默认配置可写到 `~/.colcon/defaults.yaml`，例如默认 `symlink-install: true`：

```bash
mkdir -p ~/.colcon
cat <<'EOS' > ~/.colcon/defaults.yaml
{
  "build": {
    "symlink-install": true
  }
}
EOS
```

- 生成 `compile_commands.json`（IDE/静态分析需要）：`colcon build --cmake-args -DCMAKE_EXPORT_COMPILE_COMMANDS=1`。
- 看实际编译/链接命令：`VERBOSE=1 colcon build --packages-up-to <pkg> --event-handlers console_cohesion+`。

### 2.3 Ccache 加速二次编译

```bash
sudo apt update && sudo apt install ccache

mkdir -p ~/.cache/ccache
touch ~/.cache/ccache/ccache.conf
echo "max_size = 60G" >> ~/.cache/ccache/ccache.conf
```

在 `~/.bashrc` 加入（路径为 Ubuntu 常见 ccache 包装器位置）：

```bash
export CC="/usr/lib/ccache/gcc"
export CXX="/usr/lib/ccache/g++"
export CCACHE_DIR="$HOME/.cache/ccache/"
```

重开终端后 `ccache -s` 查看命中率/容量；首次编译仍慢，二次编译开始受益。大工程可按磁盘调整 `max_size`。

## 3. Clang-Tidy 静态检查

### 3.1 安装与准备

```bash
sudo apt-get install fd-find clang-tidy clang-tools
# 如遇 clang-diagnostic-error，可尝试：
sudo apt-get install libomp-dev

# 在工作空间根目录生成 compile_commands.json
colcon build --cmake-args -DCMAKE_EXPORT_COMPILE_COMMANDS=1
```

Ubuntu 22.04 上按官方说明**只运行一次**，让 `run-clang-tidy` 找到 C++ 头文件路径：

```bash
sed -i '/- -Wno-c11-extensions/a\  - -I/usr/include/c++/11\n  - -I/usr/include/x86_64-linux-gnu/c++/11' .clang-tidy-ci
```

### 3.2 运行与修复

```bash
# 以 autoware_utils 为例，检查包内所有 cpp/hpp，并导出修复建议
cd autoware/
run-clang-tidy -p build/ -config="$(cat .clang-tidy-ci)" \
  -export-fixes clang-tidy-fixes.yaml -j $(nproc) \
  $(fdfind -e cpp -e hpp --full-path "/autoware_utils/") > clang-tidy-report.log

# 直接应用修复（先看报告再执行，避免一次性大改）
run-clang-tidy -p build/ -config="$(cat .clang-tidy-ci)" -j $(nproc) -fix \
  $(fdfind -e cpp -e hpp --full-path "/autoware_utils/")

# 或从导出的 YAML 应用修复
clang-apply-replacements clang-tidy-fixes.yaml
```

- IDE：CLion 原生支持 clang-tidy；VS Code 可用 C/C++ 或 clangd 扩展，需正确指向 `compile_commands.json`。
- `.clang-tidy-ci` 是项目 CI 规则集；若本地改过规则需说明原因，不要为了通过检查默默放宽规则。

## 4. 固定依赖版本

Autoware 用 `repositories/autoware.repos` 固定依赖版本。2.0.0 标签下多数仓库用发布 tag（如 `autoware_core: 1.10.0`、`autoware_universe: 0.53.1`、`autoware_launch: 0.53.0`），部分外部仓库用 commit hash；`autoware-nightly.repos` 把部分仓库指向 `main` 分支，不是固定版本。

```bash
# 开始开发前：保存当前所有仓库的精确 commit
vcs export src --exact > repositories/my_autoware.repos

# 若希望有 tag 时保留 tag、其他写 commit
vcs export src --exact-with-tags > repositories/my_autoware.repos

# 恢复依赖版本
vcs import src < repositories/my_autoware.repos
rosdep install -y --from-paths src --ignore-src --rosdistro $ROS_DISTRO
colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release

# 检查漂移
vcs status src
vcs log -l 1 src
```

- 把 `my_autoware.repos` 提交到你的 fork（或随分支保存），其他人和 CI 才能复现同一套源码。
- 若某仓库有未提交改动，`vcs import` 可能拒绝切换版本；先 commit 或 stash。
- `vcs pull` 前先想清楚：拉了 `autoware_universe` 而其他依赖没同步，版本不一致会导致整个构建失败。

## 5. 组件依赖分析

以 Perception 为例（2.0.0 launch 包为 `autoware_perception_launch`），下列命令在工作空间根目录运行：

```bash
sudo apt install graphviz   # 提供 dot

# 1) 包依赖图：蓝=构建依赖，红=运行依赖，棕=测试依赖，虚线=间接依赖
colcon graph --dot --legend --packages-up-to autoware_perception_launch | dot -Tpng -o graph.png

# 2) 依赖包列表（2.0.0 示例为 102 个包）
colcon list --packages-up-to autoware_perception_launch --names-only
colcon list --packages-up-to autoware_perception_launch --paths-only

# 3) 系统依赖（rosdep keys）
rosdep keys --ignore-src --from-paths \
  $(colcon list --packages-up-to autoware_perception_launch --paths-only)
rosdep resolve libpcl-all-dev   # 查某个 key 对应系统包

# 4) 查找 package.xml 中未使用的依赖（autoware_tools）
vcs import src < repositories/tools.repos
colcon build --packages-up-to autoware_dependency_checker
source install/setup.bash
cd src/universe/autoware_universe/perception/autoware_lidar_centerpoint
ros2 run autoware_dependency_checker dependency_checker.sh

# 5) 运行时通信：启动 Autoware 后查看节点/话题连接
ros2 run rqt_graph rqt_graph
```

- `colcon graph` 图只显示包间依赖边，不显示每个包具体依赖谁；需要细节打开 `graph.png` 或用 `colcon list`。
- `colcon list` 不加 `--names-only` 会输出名称与路径；`--names-only` 适合喂给脚本/rosdep。
- `rqt_graph` 的 namespace filter 填 `/perception`（或对应组件）只看该组件；节点多时配合 `ros2 node list` / `ros2 topic list` 排查。
- 微服务/拆组件部署前先做依赖分析：区分构建期依赖与运行期通信，避免把仅编译用到的包误算进部署镜像。

## 6. 调试 Autoware

### 6.1 日志、命令行与图形工具

- **日志**：ROS 2 logging（`RCLCPP_DEBUG/INFO/WARN/ERROR`）与 `ros2 run rqt_console rqt_console` 看各节点输出；日志设计规范见官方 coding guidelines 的 Console logging。
- **命令行**：`ros2` CLI 查节点/话题/服务/参数/频率，例如 `ros2 topic list`、`ros2 topic hz <topic>`、`ros2 topic echo <topic>`、`ros2 service list`；不知道 launch 参数时先 `ros2 launch <pkg> <file> --show-args`。
- **RViz**：`rviz2`，启动仿真时默认打开；看 TF、点云、路径、检测框、局部/全局轨迹。
- **rqt 系列**：

| 工具 | 命令 | 用途 |
|---|---|---|
| rqt_graph | `ros2 run rqt_graph rqt_graph` | 节点与话题连接可视化 |
| rqt_console | `ros2 run rqt_console rqt_console` | 聚合/过滤日志消息 |
| rqt_plot | `ros2 run rqt_plot rqt_plot` | 实时画数值曲线 |
| rqt_image_view | `ros2 run rqt_image_view rqt_image_view` | 看相机/可视化图像（调试相机与感知） |

### 6.2 ros2_graph 与 ros2doctor

```bash
pip install ros2-graph
ros2_graph your_node
ros2_graph /turtlesim -o turtle_diagram.md
ros2_graph /turtlesim /teleop_turtle
```

- `ros2_graph` 生成 Mermaid 文本，可在 Mermaid Live Editor、VS Code Mermaid 插件或 JetBrains 中渲染。
- `ros2 doctor`（`ros2doctor`）检查平台、版本、网络、环境与运行系统，并列出 “Subscribers without publishers”，帮你发现“该运行的节点没起/话题名字写错”。

### 6.3 断点调试

- Linux 上 VS Code 与 CLion 都支持 GDB/C++ 调试；配置 `launch.json` / CLion 调试配置指向可执行文件与参数（可用 `--ros-args` 附加节点参数）。
- 需要符号时使用 `RelWithDebInfo` 或 `Debug` 构建目标包（只构建要调的小包，避免全量 Debug 极慢）。
- 多线程/高频回调断点会改变时序：优先在初始化或低频回调断点，或用日志/条件断点减少扰动。

### 6.4 调试顺序建议

1. 先确认 Pod/容器与宿主机时间、DDS 网络配置（见 [安装设置](/installation/settings)）。
2. `ros2 node list`、`ros2 topic list/hz` 确认节点与话题存在、频率正确。
3. 用 `rqt_graph` 看输入是否连到你的节点；`ros2topic echo` 检查 frame_id、时间戳与消息内容。
4. 在 RViz 看 TF、点云与 marker，判断是数据、坐标还是算法逻辑问题。
5. 最后才用 GDB/PMU 深入代码路径；把复现 bag 与参数一起保存。

## 7. 无 CUDA 环境运行

安装时给 Ansible playbook 加 `--skip-tags nvidia`，不安装 NVIDIA 库（CUDA/cuDNN/TensorRT）；依赖 CUDA/TensorRT 的包在构建期检查库，找不到就略过 GPU 代码。

### 7.1 无 CUDA 的 LiDAR 检测

`component_perception.launch.xml` 的 `lidar_detection_model` 选 `centerpoint`（默认）、`transfusion`、`bevfusion`、`apollo`、`clustering` 等。除 `clustering` 外都需要 TensorRT/CUDA。改用 CPU 规则聚类：

```xml
<!-- 修改你 fork 的 autoware_launch/launch/components/component_perception.launch.xml -->
<arg name="lidar_detection_model" default="clustering" .../>
```

同时保持以下 GPU 开关为 `false`（默认）：

- `use_cuda_ground_segmentation`（CUDA 地面分割）
- `use_semantic_segmentation_ptv3`（PTv3 地面分割网络）
- `cuda_pointcloud_preprocessing`（公共点云下采样 CUDA 后端）

如果工作空间不是 `--symlink-install` 构建，改 launch 后需重建 `autoware_launch`。注意 `pointpainting` 需要相机图，且默认 `component_perception` 不启动相机管线。

### 7.2 无 CUDA 的红绿灯识别

- 检测：在 `autoware.launch.xml` 把 `traffic_light_recognition/use_high_accuracy_detection` 设为 `false`，跳过 YOLOX 细检测/整图检测，改用 `autoware_traffic_light_map_based_detector`（由地图计算灯在图像中的位置）。`e2e_simulator.launch.xml` 自己已强制设为 `false`。
- 分类：在 `component_traffic_light.launch.xml` 把车用和行人分类器类型都设为 `0`（HSVFilter）：

```xml
<arg name="traffic_light_recognition/classification/car/classifier_type" default="0" .../>
<arg name="traffic_light_recognition/classification/pedestrian/classifier_type" default="0" .../>
```

- 默认值 `1`（CNN）和 `2`（LAMP classifier/recognizer）都需 TensorRT/CUDA；只有 `0` 是 CPU HSV。

## 8. 分片点云地图

大 PCD 无法整张通过话题传输或一次载入内存时，按网格分片让 `map_loader` 随自车位置动态加载。

### 8.1 构建分片工具并切分

```bash
# 导入并构建 autoware_pointcloud_divider（autoware_tools）
cd ~/autoware
vcs import src < repositories/tools.repos
colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release \
  --packages-up-to autoware_pointcloud_divider
source ~/autoware/install/setup.bash

# 按 20m x 20m 网格切分；leaf_size:=-1.0 保留全部点（不降采样）
ros2 launch autoware_pointcloud_divider pointcloud_divider.launch.xml \
  input_pcd_or_dir:=$HOME/autoware_data/maps/sample-map-rosbag/pointcloud_map.pcd \
  output_pcd_dir:=$HOME/autoware_data/maps/sample-map-rosbag-divided \
  prefix:=pointcloud_map \
  leaf_size:=-1.0
```

**警告**：若 `output_pcd_dir` 已存在，工具会先**删除整个目录**；不要把输出目录设为原地图目录或任何有保留文件的目录。

### 8.2 组织结果并启动

输出目录会生成 `pointcloud_map.pcd/`（内含 `pointcloud_map_<ix>_<iy>.pcd` 网格文件）与旁边的 `pointcloud_map_metadata.yaml`；把其余地图文件复制进新目录：

```bash
cp ~/autoware_data/maps/sample-map-rosbag/{lanelet2_map.osm,map_projector_info.yaml} \
  ~/autoware_data/maps/sample-map-rosbag-divided/

source ~/autoware/install/setup.bash
ros2 launch autoware_launch logging_simulator.launch.xml \
  map_path:=$HOME/autoware_data/maps/sample-map-rosbag-divided \
  pointcloud_map_file:=pointcloud_map.pcd \
  vehicle_model:=sample_vehicle \
  sensor_model:=sample_sensor_kit
```

- `pointcloud_map_file` 可指向单个 PCD 文件，也可指向包含多个 PCD 的目录；默认 `pointcloud_map.pcd`。分片目录同名时照常传 `pointcloud_map_file:=pointcloud_map.pcd`。
- 网格尺寸与降采样可按地图与内存调整（如更大网格、`leaf_size` 降采样）；metadata 记录每个分片位置，不要手工改坏与文件名/坐标的对应关系。
- 跑通后按 [Rosbag 回放仿真](/simulation/rosbag-replay) 播放 bag；分片只解决加载，不会修正地图投影或标定错误。

## 9. 评测与研究

### 9.1 评测新节点：六步流程

适用于实现新的定位/感知/规划等节点（官方以定位新节点为例，默认已用公开数据验证过算法思路）：

1. **运行标准 Autoware 基线**：确认当前版本在预期配置下（AWSIM 或实车）正常，作为对比基线。
2. **录制 rosbag**：开发前录下完整数据。需要新传感器就先加进车辆或 AWSIM。**尽量保存所有话题**，无论当前是否用到；例如定位初始化依赖 RViz/初始位姿与 GNSS 话题，不录就回放不出初始化；数据大可考虑 `mcap` 格式。注意录包会增加计算负载，录完检查传感器流与时序；可用 `rqt_image_view` 配合 `ros2 bag play` 检查图像。
3. **开发新节点**：参考类似包与架构设计，保持与旧节点相同的输入/输出话题与服务接口（例如替换 `ndt_scan_matcher` 要产出同样的定位相关话题并改对应 launch）。
4. **用回放仿真评测**：启动 `logging_simulator`，关闭不需要的组件（官方示例 `planning:=false control:=false`，参数名以当前 launch `--show-args` 为准），播放第 2 步的 bag；可重映射话题让新节点结果被消费，或用 `ros2 bag play --topics` 只发必要话题；`ros2bag_extensions` 可裁剪 bag。
5. **实时环境验证**：回放通过后在实车或 AWSIM 运行新节点，用 [调试工具](#_6-调试-autoware) 排查；需要固定目标位姿时可用 `tier4_automatic_goal_rviz_plugin` 提高复现性。
6. **分享结果**：稳定后可向 Autoware 提 PR；也可先在 GitHub Discussions “Show and tell” 分享想法。

### 9.2 时间性能指标（Temporal performance metrics）

- 两类核心指标：**执行频率（execution frequency）** 看 IPC 消息率；**响应时间（response time）** 看一条处理路径的起止时间戳差。只选关键消息/路径，不要给所有话题建指标。
- 选点提示：① 传感器观测值被消费的边界；② 功能边界（如感知→规划）；③ timer 驱动频率切换处；④ 两路消息同步/合并处；⑤ 必须按期望频率发出的消息（如车辆命令）。从架构级到实现级逐步细化，避免混粒度。
- 顶层服务指标示例（官方页面基于 2023 年版本，**不是 2.0.0 实测值**）：感知→规划结果 10 Hz（AWOV-001）、定位→规划 50 Hz（AWOV-009）、规划轨迹 10 Hz（AWOV-011）、控制命令约 33 Hz（AWOV-012）；响应时间项（如感知主体、规划到控制消费）参考值为 N/A，需要自己测。指标编号如 AWOV / APER / OSEG 用于跨团队沟通。
- 工具推荐：Linux + ROS 2 可用 **CARET**（TIER IV，附 sample report，基于 2022.12 回放仿真）或 **ros2_tracing**；其他平台需选支持工具。这些指标用于比较新算法延迟、桌面与车端差异、软硬件选型，不是功能正确性的全部。

### 9.3 场景与车道线评测入口

- **场景评测**：用 Scenario Editor 创建场景、Scenario Simulator 执行、Autoware Evaluator 管理 CI 与结果；示例是直道前方静止自行车，当自车与自行车纵向距离 ≤10 m 时自行车以 2 m/s 起步，成功为到达目标、失败为碰撞。详细入门见 [S8 场景仿真与评测](/simulation/scenario-eval)。
- **车道线检测方法**：官方“Lane detection methods”页面汇总常见预训练模型（如 CLRerNet、CLRNet、FENet，以及多任务 YOLOPv2、HybridNets、TwinLiteNet），按数据集/backbone/置信度列出实验配置；结果是预训练模型在校园/道路视频上的演示，**并不等于 Autoware 2.0.0 默认组件或通用排名**。选型应看你的输入相机、车道线类型与算力，并用自有数据复测。

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 直接往 `autoware_msgs` 加新消息 | Core 公共接口改动先在 Design 讨论；内部/提案消息放 `autoware_internal_msgs` 等仓库 |
| `.msg` 文件名小写、CMake 忘加依赖 | `.msg`/`.srv` 首字母必须大写；`rosidl_generate_interfaces` 的 `DEPENDENCIES` 和 `package.xml` 都要包含引用消息包 |
| 在非工作空间根目录 colcon build | colcon 只看当前目录；误构建后清理 `build/ install/ log/` 并回到根目录 |
| 在已有 overlay 的终端里直接构建 | `echo $COLCON_PREFIX_PATH` 检查，重开干净终端或清理后再构建 |
| clang-tidy 没生成 compile_commands | 必须 `colcon build --cmake-args -DCMAKE_EXPORT_COMPILE_COMMANDS=1`；Ubuntu 22.04 按官方说明补 `.clang-tidy-ci` include 路径 |
| 改动前不锁依赖版本 | 开始开发前 `vcs export src --exact > repositories/my_autoware.repos` 并提交；恢复用 `vcs import` |
| 有未提交改动还执行 `vcs import` | 先 commit/stash；用 `vcs status src` 检查 |
| `colcon graph` 输出看成包列表 | 它是 Graphviz 图；要列表用 `colcon list --packages-up-to ... --names-only` |
| 无 CUDA 仍用默认 `centerpoint`/高精度红绿灯 | 改 `clustering`、关闭高精度检测、分类器设 HSV 0；保持 CUDA 地面分割/PTv3/预处理为 false；非 symlink 安装重建 launch |
| 分片工具输出目录填了原地图目录 | 工具会先删除输出目录，必须用独立目录；输入输出都用绝对路径 |
| `leaf_size` 设为 0 想“不降采样” | 官方示例用 `leaf_size:=-1.0` 保留全部点；0 不是“关闭”的安全写法 |
| 新节点评测只录当前用到的话题 | 初始化/服务触发依赖也可能需要回放数据（如 GNSS、自车位姿）；尽量录全，或用 mcap 控制体积 |
| 把官方时间性能参考值当 2.0.0 验收门槛 | 参考值来自 2023 年版本；先在目标平台自测基线，再定义需求/对比 |

## 相关页面

- [教程总览与阅读地图](/tutorials/)
- [T6 实车集成：启动、调参与评测](/tutorials/integration/launch-tuning)
- [T7 模型训练与部署](/tutorials/ml-models)
- [T3 车辆/传感器模型与标定](/tutorials/integration/vehicle-sensor)
- [T5 建图与地图](/tutorials/integration/maps)
- [安装总览与路线选择](/installation/)
- [开发者附加设置、工具与部署](/installation/settings)
- [地图、模型与数据准备](/installation/artifacts)
- [Rosbag 回放仿真](/simulation/rosbag-replay)
- [场景仿真与评测（延伸）](/simulation/scenario-eval)
- [启动与运行架构](/architecture/launch-runtime)

## 原始文档引用

- <https://docs.autoware.org/main/tutorials/others/add-a-custom-ros-message/>
- <https://docs.autoware.org/main/tutorials/others/advanced-usage-of-colcon/>
- <https://docs.autoware.org/main/tutorials/others/applying-clang-tidy-to-ros-packages/>
- <https://docs.autoware.org/main/tutorials/others/fixing-dependent-package-versions/>
- <https://docs.autoware.org/main/tutorials/others/determining-component-dependencies/>
- <https://docs.autoware.org/main/tutorials/others/debug-autoware/>
- <https://docs.autoware.org/main/tutorials/others/running-autoware-without-cuda/>
- <https://docs.autoware.org/main/tutorials/others/using-divided-map/>
- <https://docs.autoware.org/main/tutorials/others/an-example-procedure-for-adding-and-evaluating-a-new-node/>
- <https://docs.autoware.org/main/tutorials/others/defining-temporal-performance-metrics/>
- <https://docs.autoware.org/main/tutorials/others/planning-evaluation-using-scenarios/>
- <https://docs.autoware.org/main/tutorials/others/lane-detection-methods/>
- <https://docs.autoware.org/main/simulation/evaluation/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
