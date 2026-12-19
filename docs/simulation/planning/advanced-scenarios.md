---
title: 规划仿真：进阶场景
description: Autoware 2.0.0 规划仿真进阶场景：放置假车/假人（交互模式、Delete All、快捷键）、静止障碍避障、红绿灯 TrafficLightPublishPanel 与 dummy 模式、人行横道非信号化/信号化实验。
---

# 规划仿真：进阶场景

> **一句话定位**：在 RViz 规划仿真里主动“制造”交通场景——放假车假人做避障、用面板控制红绿灯、在 Nishishinjuku 地图上验证人行横道行为，理解规划器在交互与规则约束下如何反应。

<div class="page-meta">
  <span>仿真 · 8 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 在 RViz 中放置静态或交互式假车/假人/公交车，并知道速度参数只影响新对象。
- 用 `Delete All Objects` 清空假对象，并用快捷键添加、删除、移动交互式对象。
- 完成静止障碍避障实验，并说出障碍物放置位置与速度的正确条件。
- 解释为什么规划仿真默认把所有红绿灯当绿灯，并用 `TrafficLightPublishPanel` 设置/更新/重置信号灯。
- 完成非信号化与信号化人行横道实验，理解行人/物体与信号灯状态如何共同影响停车。
- 避开假车速度、路中央障碍物、信号灯被 dummy publisher 覆盖等常见坑。

## 本节精要

- **放置对象**：工具栏选 `2D Dummy Car` / `2D Dummy Pedestrian`（避障场景还用 `2D Dummy Bus`），在地图上点击拖拽设置位姿，在 `Tool Properties -> 2D Dummy ...` 设置速度；**修改 `velocity` 只影响之后新放置的对象**，已有对象不变。
- **交互式假对象**：默认关闭；在对应工具的 `Tool Properties` 勾选 `Interactive`，再点一次该工具激活。之后用 **`Shift + 右键`** 添加、**`Alt + 右键`** 删除、**按住右键拖拽**移动。
- **避障**：`autoware_behavior_path_static_obstacle_avoidance_module` 只避让被判定为**静止**的车辆。公交车放在车道边缘、速度保持 0（bus 默认 0；car 默认 3 m/s 需先改 0）、不要放在路口；放在车道中央会被判为模糊目标，车辆会停下等待操作者确认。
- **红绿灯**：规划仿真不运行真实红绿灯识别，而是运行 `autoware_dummy_traffic_light_publisher`；默认 `empty` 模式发布空信号列表，因此所有红绿灯都按绿灯处理。用 RViz 的 `TrafficLightPublishPanel` 设置 ID/颜色并 `SET` → `PUBLISH`，更新颜色再次 `SET`，移除用 `RESET`。
- **人行横道**：Nishishinjuku 地图；模块同时评估**行人/物体**与**关联交通灯**状态。无信号灯：人行横道上有假人时减速停车，等待数秒后恢复通行；有信号灯：绿灯 + 行人仍会停/等/走；红灯无行人因 `traffic_light` 停车；红灯 + 行人时两者共同作用，之后可能只显示 `traffic_light`；变绿后正常通过。
- **实验地图**：避障与红绿灯可在 `sample-map-planning` 上进行对应路口/车道实验；人行横道使用 Nishishinjuku 地图（与 [变道场景](/simulation/planning/basic-scenarios#_4-变道-lane-change) 同一张图）。

## 0. RViz 快捷键与假对象基础

| 操作 | 按键 / 界面 |
|---|---|
| 设置初始位姿 | `P`（`2D Pose Estimate`） |
| 设置目标位姿 | `G`（`2D Goal Pose`） |
| 设置可移动的粗目标 | `R`（`2D Rough Goal Pose`） |
| 添加交互式假车/假人 | `Shift + 右键` |
| 删除交互式假车/假人 | `Alt + 右键`（点在对象上） |
| 移动交互式假车/假人 | 在对象上按住右键拖拽到新位置 |
| 清空全部假对象 | 点击工具栏 `Delete All Objects`，再点三维视图空白处完成 |

### 放置普通假对象

1. 点击工具栏的 `2D Dummy Car` 或 `2D Dummy Pedestrian`（避障用 `2D Dummy Bus`）。
2. 在地图上点击并拖拽设置对象位姿。
3. 在 `Tool Properties -> 2D Dummy Car/Pedestrian` 面板设置 `velocity`。

> 修改 `velocity` 只对**修改之后**放置的对象生效；已有对象速度不会跟着变。需要清空时用 `Delete All Objects` 并在地图空白处点一下确认。

### 放置交互式假对象

1. 打开 `Tool Properties` 面板，展开对应对象工具（如 `2D Dummy Car`）。
2. 勾选 `Interactive` 复选框（**默认关闭**）。
3. 再点击工具栏中的同一工具。
4. 在地图上用 `Shift + 右键` 添加；用 `Alt + 右键` 删除；按住右键拖拽移动。

## 1. 避障（Avoidance）

场景：一辆公交车停在车道边，自车向旁侧偏移绕过公交车，再回到车道中心。由行为路径规划器的 `static obstacle avoidance` 模块规划路径；它避让静止物体（如停放车辆）。

### 步骤

1. 用样例地图启动 planning simulator（命令同 [主流程](/simulation/planning/lane-driving)）。
2. 在同一车道内设置初始位姿与目标位姿（`P` / `G`），先看到沿车道的规划路径。
3. 点击 `2D Dummy Bus`，在**自车与目标之间**、靠近车道边缘的位置点击拖拽放置公交车，方向与车道一致。
4. 规划器会给出绕行的新路径；点击 `AutowareStatePanel` 的 `Auto`，自车沿新路径绕过公交车。

### 障碍物放在哪里才会被自动避让

| 条件 | 正确做法 | 原因 |
|---|---|---|
| 横向位置 | 放在**车道边缘**附近，不要放在车道中央 | 模块用车辆相对车道中心的横向偏移判断是否停放 |
| 速度 | 保持 `0`（bus 默认 0） | 模块不避让移动物体 |
| 位置 | 不要放在路口 | 模块假设没有车辆停在路口内 |
| 使用假车 | 先把 `Velocity` 改为 `0` | 默认 RViz 配置中假车速度为 `3 m/s`，不是静止障碍 |

> 如果公交车停在车道中央，模块会把它当作**模糊目标**，自车会在后方停下等待操作者确认，而不是自动绕行。完整条件与参数见官方 static obstacle avoidance 模块文档。

## 2. 红绿灯识别仿真（Traffic Light）

### 为什么默认所有灯都是“绿”的

规划仿真**不运行真实红绿灯识别**。它运行 `autoware_dummy_traffic_light_publisher` 节点，并默认处于 `empty` 模式：发布空的信号列表。红绿灯模块对“从未出现过信号”的红绿灯放行，所以车辆会直接驶过有红绿灯的路口。

### 步骤：显示 ID 并手动设置信号灯

1. **显示红绿灯 ID**：在 RViz 的 `Displays` 面板中展开 `Map > Lanelet2VectorMap > Namespaces`，勾选 `traffic_light_id`；再点击 `Map` 复选框两次重新加载该话题。放大区域或切换视角查看 ID。
2. **添加面板**：`Panels -> Add new panel`，选择 `tier4_traffic_light_rviz_plugin/TrafficLightPublishPanel`，点击 `OK`。
3. **设置信号灯**：在面板中填写 `ID` 与颜色，点击 `SET`。
4. **发布**：点击 `PUBLISH` 把信号灯状态发给仿真器。经过该红绿灯的规划路径会相应改变。

### 更新、重置与模式

- **更新颜色**：在面板选择新的颜色（例如把 `RED` 改为 `GREEN`），点击 `SET`；交通灯变化后，自车恢复行驶。
- **重置**：点击 `RESET` 从 `TrafficLightPublishPanel` 移除该信号灯。
- **其他模式**：`planning_simulator.launch.xml` 的参数 `dummy_traffic_light_mode` 可选：
  - `empty`（默认）：发布空信号列表；
  - `standalone`：让地图上所有红绿灯循环绿 → 黄 → 红；
  - `fixed`：让所有红绿灯固定为一种颜色，由节点参数 `fixed_color` 决定（默认红色）。

> ⚠️ 所有模式下 dummy publisher 都以 **10 Hz** 发布到 `/perception/traffic_light_recognition/traffic_signals`；`TrafficLightPublishPanel` 也发布到同一话题。行为速度规划器只使用最后收到的消息，因此 dummy publisher 的消息可能覆盖面板设置的信号。官方说明：dummy publisher 会转发来自 `/simulator/input/traffic_signals` 的消息，但面板并不发布到该话题。

## 3. 人行横道（Crosswalk）

自车通过人行横道时，会同时评估**行人与物体**以及**关联信号灯**的状态。官方实验使用 **Nishishinjuku 地图**（与变道相同）；推荐使用**交互式假行人**，方便随时添加、移动和删除。

准备：

```bash
# 若尚未下载 Nishishinjuku 地图（与变道场景共用）
mkdir -p ~/autoware_data/maps
wget -P ~/autoware_data/maps/ 'https://github.com/autowarefoundation/AWSIM/releases/download/v1.1.0/nishishinjuku_autoware_map.zip'
unzip -d ~/autoware_data/maps ~/autoware_data/maps/nishishinjuku_autoware_map.zip

source ~/autoware/install/setup.bash
ros2 launch autoware_launch planning_simulator.launch.xml map_path:=$HOME/autoware_data/maps/nishishinjuku_autoware_map vehicle_model:=sample_vehicle sensor_model:=sample_sensor_kit
```

### 3.1 非信号化人行横道（无交通灯）

行为逻辑：人行横道无交通灯时，如果计划路径上/人行横道上有行人，自车先停车一次，等前方路径清空后再恢复通行。

**实验步骤：**

1. 设置初始位姿与目标位姿，使规划路径穿过一个**非信号化**人行横道。
2. 在交互式假行人模式下，把人行道上的假行人放到人行横道上（不必在规划路径正中央，只要在人行横道区域内即可；行人是静止还是移动都可以）。
3. 点击 `Auto`：自车会减速并停在人行横道前；RViz 中标记的 `crosswalk` 表示停车由人行横道上的物体触发。
4. 等待数秒后，自车会重新起步并通过人行横道。

### 3.2 信号化人行横道（有交通灯）

实验地点：与变道场景相同的 Nishishinjuku 地图中的信号化人行横道。

**实验 1：绿灯 + 行人在场**

- 行人位于路径附近，交通灯为 `GREEN`：自车行为与无信号化人行横道相同——减速、停车、等待、继续。

**实验 2：行人 + 红灯交互**

1. **红灯、无行人**：移除已有假行人，把交通灯设为 `RED`。自车在人行横道前停下，停车原因只显示 `traffic_light`。
2. **红灯下添加行人**：在红灯时于人行横道添加假行人。自车保持停止，此时同时受 `traffic_light` 与 `crosswalk` 物体影响。
3. **观察停车原因变化**：等待一小段时间后，可能只显示 `traffic_light`；稍微移动行人（`Shift + 右键` 拖拽）会重新引入两个标记，等待期间系统会再次稳定为以交通灯为原因。
4. **转绿**：把灯设为 `GREEN`，在 `Auto` 模式下自车正常通过。

> 更技术性的逻辑见官方 `autoware_behavior_velocity_crosswalk_module` 文档；信号灯设置与避障条件分别见本节前半部分与官方对应页面。

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 改了 `velocity` 以为已有假车速度也会变 | 只影响之后新放置的对象；需要新速度就重新放一个，或用交互模式 |
| 假车默认就是静止的 | 默认 RViz 配置里 `2D Dummy Car` 速度是 `3 m/s`；做静止障碍避障前要改为 `0` |
| 公交车放车道中央也能自动绕行 | 模块会把它当模糊目标，车辆停在后方等待操作者确认；应放车道边缘、速度 0、不放路口 |
| 规划仿真会做真实红绿灯识别 | 不会；它运行 dummy traffic light publisher，`empty` 模式让所有灯按绿灯处理 |
| 在 RViz 里设置红绿灯后没发布 | 需要先 `SET` 再 `PUBLISH`；只设颜色不发消息不会生效 |
| 以为面板设置一定覆盖 dummy 信号 | 两者都发到 `/perception/traffic_light_recognition/traffic_signals`，规划器取最后一条；dummy 消息可能覆盖面板设置 |
| `TrafficLightPublishPanel` 的 `RESET` 是关闭整个仿真 | 只从面板移除该信号灯设置；不等于停止 Autoware |
| 人行横道在 `sample-map-planning` 上测 | 官方人行横道实验使用 Nishishinjuku 地图，与变道相同；先下载并换 `map_path` |
| 人行横道假人必须放在规划路径正中 | 放在人行横道区域内即可；它不必正好在路径中心也会触发人行横道逻辑 |
| 红灯 + 行人时停车原因永远两个都显示 | 短时间后可能只显示 `traffic_light`；移动行人可重新显示两个标记，等待后又稳定回交通灯原因 |
| 忘记交互模式默认关闭 | 在对应 Dummy 工具的 `Tool Properties` 中勾选 `Interactive`，再点一次工具才激活快捷键 |
| `Delete All Objects` 点了没反应 | 点击该按钮后还要在三维视图空白处点击一次完成删除 |

## 相关页面

- [首页总览](/)
- [仿真总览与选型](/simulation/)
- [规划仿真：车道行驶主流程](/simulation/planning/lane-driving)
- [规划仿真：基础场景](/simulation/planning/basic-scenarios)
- 本页：规划仿真：进阶场景
- [CLI 与 Autoware Launch GUI](/simulation/launch-gui)
- [地图、模型与数据准备](/installation/artifacts)
- [组件栈（下）：规划、控制、车辆接口](/architecture/components-planning)

## 原始文档引用

- <https://docs.autoware.org/main/simulation/planning-simulation/placing-objects/>
- <https://docs.autoware.org/main/simulation/planning-simulation/avoidance/>
- <https://docs.autoware.org/main/simulation/planning-simulation/traffic-light/>
- <https://docs.autoware.org/main/simulation/planning-simulation/crosswalk/>
- <https://autowarefoundation.github.io/autoware_universe/main/planning/behavior_path_planner/autoware_behavior_path_static_obstacle_avoidance_module/>
- <https://autowarefoundation.github.io/autoware_universe/main/planning/behavior_velocity_planner/autoware_behavior_velocity_crosswalk_module/>

> 以上链接指向官方文档或官方文档站原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
