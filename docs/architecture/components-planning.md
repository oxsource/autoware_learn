---
title: 组件栈（下）：规划、控制、车辆接口
description: Autoware 架构 1.0 后三个组件：Planning 分层与模块、Control 轨迹跟踪与命令门、Vehicle Interface 线控适配，以及 MRM 与 operation mode。
---

# 组件栈（下）：规划、控制、车辆接口

> **一句话定位**：七栈的后三个组件把“去哪、怎么走”变成真实车辆的动作：Planning 产出轨迹与灯语，Control 跟踪轨迹并选择安全命令源，Vehicle Interface 把通用控制量转成线控信号并回传车辆状态。

<div class="page-meta">
  <span>架构设计 · 7 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 说出 Planning 的高层组成：Mission planning、Planning modules（Behavior / Motion）与 Validation，并区分输入与输出。
- 列出 Planning 的参考实现节点与模块预设机制，知道行为/速度类模块可以按 ODD 开关。
- 解释 Control 的轨迹跟踪、档位决策、车辆命令门、运行模式切换与控制器检查器各自做什么。
- 区分 `/control/command/control_cmd` 的通用控制量与车辆线控所需的踏板/扭矩/制动压力。
- 说出 Vehicle Interface 的输入/输出话题，以及 Type 1 / Type 2 车辆的差别。
- 区分 Operation mode、Control mode、MRM、AEB 与命令门，并说出 2.0.0 中 MRM 默认只使用舒适停车与紧急停车。

## 本节精要

- **Planning** 是模块化规划平台：Mission planning 算路线；Behavior 与 Motion 模块算路径与速度；Validation 独立校验轨迹安全，最终向 Control 发布 `/planning/trajectory` 与转向灯/危险灯命令。
- **Planning 2.0.0 默认**使用规则场景规划（`planning_setting:=rule_based`）；`planning_module_preset` 默认 `default` 选择启用的规划模块；`planning_setting:=diffusion_planner` 时 Mission planning 与规划校验器仍然运行。
- **Control** 只处理通用的横向/纵向控制量：轨迹跟随器（横向 MPC 默认，纵向 PID 默认）生成转向与速度/加速度/jerk；档位决策器生成档位；**车辆命令门**在轨迹跟随器、外部操作员与 MRM 命令之间选择并限制异常值。
- **Operation mode** 是 Autoware 控制下的 Stop / Autonomous / Local / Remote；由运行模式切换管理器检查安全切换并向车辆请求控制模式，是否可用受诊断图与 MRM 请求影响。
- **Vehicle Interface** 双向适配：下行把通用命令转换为线控指令，上行把速度、转向、档位、灯语与控制模式等状态转为 Autoware 消息。Type 2 车辆需要 `autoware_raw_vehicle_cmd_converter` 通过加速/制动映射把目标加速度转为踏板量。
- **MRM 不是 AEB**：AEB 是 Control 中基于目标/点云预测碰撞的最后安全层；MRM 是异常时由系统选择并执行的“最小风险动作”，默认仅启用舒适停车与紧急停车（不使用 pull over）。

## 1. 下半栈全景

<div class="cmd-chain" role="img" aria-label="下半栈数据流：Planning 输出规划轨迹与灯语命令给 Control，Control 经轨迹跟随器与车辆命令门生成通用控制命令给 Vehicle Interface，车辆接口通过线控驱动车辆并把状态反馈回 Autoware。">
  <div class="cmd-stage">
    <strong>Planning</strong>
    <span>Mission → Behavior → Motion → Validation</span>
    <div class="cmd-stage-out"><code>/planning/trajectory</code> + 转向灯/危险灯命令</div>
  </div>
  <div class="cmd-arrow" aria-hidden="true">→</div>
  <div class="cmd-stage">
    <strong>Control</strong>
    <span>轨迹跟随 → 档位决策 → 车辆命令门（← 外部操作员 / MRM）</span>
    <div class="cmd-stage-out"><code>/control/command/control_cmd</code> + 档位/灯语/控制模式</div>
  </div>
  <div class="cmd-arrow" aria-hidden="true">→</div>
  <div class="cmd-stage">
    <strong>Vehicle Interface</strong>
    <span>通用命令 → 线控适配（Type 2 经 raw converter）</span>
    <div class="cmd-stage-out"><code>/vehicle/status/*</code> 反馈给定位与控制</div>
  </div>
</div>
<p class="cmd-feedback">反馈回路：车辆状态 → Sensing / Localization / Control → 继续闭环</p>

| 组件 | 一句话职责 | 关键输入 | 关键输出 |
|---|---|---|---|
| **Planning** | 从路线计算安全、遵守交通规则并完成任务的轨迹 | 矢量地图、感知目标/障碍物/占用栅格/红绿灯、自车位姿与运动、路线/速度限制、HMI 协作请求 | `/planning/trajectory`、转向灯/危险灯命令、诊断/协作状态 |
| **Control** | 跟踪参考轨迹，并选择最终发给车辆的命令 | 规划轨迹、自车运动状态、车辆状态、运行模式状态 | `/control/command/control_cmd`、档位/灯语命令、控制模式请求、运行模式状态 |
| **Vehicle Interface** | 在 Autoware 与车辆线控系统之间做双向适配 | 控制/档位/灯语命令、控制模式请求、可选的踏板/转向执行命令 | 车辆状态（速度、转向、档位、灯语、控制模式等）、可选的车门/执行器状态 |

点击下方任一栈，查看七栈默认配置下的输入、输出与职责（默认展开 Planning）：

<ArchLayers initial="planning" />

## 2. Planning：从路线到轨迹

Planning 计算车辆要跟随的目标轨迹（路径 + 速度曲线），要求轨迹安全、遵守交通规则并完成使命。官方把它定位为**可定制、可扩展的规划开发平台**，而不是默认解决所有 ODD 的完整功能；基本能力包括移动、停车、转向，以及相对安全简单场景下的变道与避障。

### 高层组成

| 子组件 | 职责 | 细节 |
|---|---|---|
| **Mission planning** | 根据地图计算从当前位置到目的地的路线 | 类似车队管理系统（FMS）或车载导航的路线规划；可与外部服务替换 |
| **Planning modules — Behavior** | 计算遵守交通规则的安全路径 | 决定是否变道、是否进入路口、是否在停止线停车等 |
| **Planning modules — Motion** | 与 Behavior 协作计算车辆运动轨迹，考虑车辆运动学与乘坐舒适性 | 包含横向规划（路径形状）与纵向规划（速度） |
| **Validation** | 独立校验规划轨迹是否安全、正确，并在异常时响应 | 若轨迹不合法，可触发应急响应、替换路径或上报故障；与规划模块分离，保证最低安全水平 |

> 当前实现与高层设计有两处重要差异：**Scenario planning layer**（按车道行驶、泊车等场景切换规划子组件）和 **Behavior 与 Motion 的耦合**（当前实现并未完全分离，以换取更好的性能/可扩展性权衡）。学习源码时会看到 `scenario_selector` 与各类 path/velocity 模块。

### 输入与输出

| 来源 / 去向 | 数据 | 默认话题 |
|---|---|---|
| Map | 矢量地图 | `/map/vector_map` |
| Perception | 动态目标 | `/perception/object_recognition/objects` |
| Perception | 障碍物点云 | `/perception/obstacle_segmentation/pointcloud` |
| Perception | 占用栅格地图 | `/perception/occupancy_grid_map/map` |
| Perception | 红绿灯状态 | `/perception/traffic_light_recognition/traffic_signals` |
| Localization | 车辆运动状态 | `/localization/kinematic_state`、`/localization/acceleration` |
| System | 运行模式状态 | `/system/operation_mode/state` |
| AD API | 目的地 / 途经点 / 限速 | `/planning/set_waypoint_route`、`/planning/set_lanelet_route`、`/planning/scenario_planning/max_velocity_default` 等 |
| HMI | 操作员协作/批准请求（RTC） | `/planning/cooperate_commands/` 下的服务 |
| **→ Control** | **目标轨迹** | **`/planning/trajectory`** |
| → Control | 转向灯、危险灯命令 | `/planning/turn_indicators_cmd`、`/planning/hazard_lights_cmd` |
| → System | 诊断信息 | `/diagnostics` |
| → HMI / AD API | 协作状态、候选路径、规划原因 | `/planning/cooperate_status/<module>`、`/planning/path_candidate/<module>`、`/planning/planning_factors/<module>` |

内部数据流可以概括为：

```text
Mission planner
  └─ /planning/mission_planning/route（路径由 Lanelet ID 序列表示）
        ▼
Behavior planning（路径约 1 m 间隔 + 可行驶区域）
  ├─ 路径 / 可行驶区域（autoware_planning_msgs/msg/Path）
  ▼
Motion planning（速度、轨迹约 0.1 s 间隔）
  └─ autoware_planning_msgs/msg/Trajectory
        ▼
Planning validator
  └─ /planning/trajectory（通过安全检查的轨迹）
        ▼
Control
```

### 参考实现与模块预设

规划节点由 `autoware_planning_launch`（属于 `autoware_launch`）启动；**模块预设**决定启动哪些模块：

- `planning_module_preset` 默认 `default`，对应 `autoware_planning_config/config/preset/default_preset.yaml`。
- 预设文件用 `launch_*` 参数启用或关闭各模块，例如 `launch_obstacle_cruise_module`、`launch_obstacle_stop_module`、`launch_lane_change_left_module` 等；也可在启动命令行覆盖。
- `planning_setting` 选择轨迹来源：`rule_based`（默认）或 `diffusion_planner`（详见 [架构 2.0：生成器—选择器](/architecture/architecture-v2)）。

下面切换 `planning_setting`，交互查看轨迹来源、Selector 状态与实际路径：

<GeneratorSelector initial="rule_based" />

主要参考实现节点：

| 节点 | 所属包 | 作用 |
|---|---|---|
| `mission_planner` | `autoware_mission_planner_universe` | 根据地图计算起点到终点的路线；`route_selector` 在普通路线与 MRM 路线之间切换 |
| `behavior_path_planner` | `autoware_behavior_path_planner` | 按交通规则与行为模块计算路径与可行驶区域；**车道跟随不是独立模块**，它本身会沿 Lanelet 中心线生成参考路径 |
| `behavior_velocity_planner` | `autoware_behavior_velocity_planner`（Core） | 按交通规则计算最高允许速度（人行横道、红绿灯、路口、停止线等） |
| `motion_velocity_planner` | `autoware_motion_velocity_planner`（Core） | 根据周围障碍物调整轨迹速度（障碍物停车、减速、巡航等） |
| `velocity_smoother` | `autoware_velocity_smoother`（Core） | 施加速度、加速度、jerk 约束，默认类型 `JerkFiltered`（`velocity_smoother_type`） |
| `path_smoother` / `path_optimizer` | `autoware_path_smoother` / `autoware_path_optimizer` | 路径平滑（默认 `elastic_band`）与运动学可行路径优化（默认 `path_optimizer`） |
| `scenario_selector` | `autoware_scenario_selector` | 在当前场景（车道行驶、泊车等）的轨迹之间选择 |
| `planning_validator` | `autoware_planning_validator` | 在轨迹发给 Control 前做安全检查，加载 latency、trajectory、intersection collision、rear collision 等 checker 插件 |

**默认预设中开启/关闭的例子**（Autoware 2.0.0 参考实现）：
- 默认开启：静态障碍物避障、通过变道避障、左右变道、目标/起点规划、侧向平移、双向交通、人行横道、人行道、红绿灯、路口、盲区、停止线、障碍物停车/减速/巡航、动态障碍物停车、越出车道、障碍物限速、run out、道路使用者停车、规划 validator 的 latency/trajectory/intersection/rear 检查器等。
- 默认关闭：动态障碍物避障、方向变化、采样规划器、环岛、occlusion spot、减速带、no drivable lane、从私有区域汇入、外部请求变道等；它们可通过预设文件或启动参数按 ODD 开启。

规划模块的可扩展方式：给 planner 节点加载**插件模块**（遵循模块接口即可装载/卸载）、在流水线中**新增 ROS 节点**为轨迹补充信息，或**新增/替换 scenario**（通过 `scenario_selector` 切换）。详细步骤见官方参考实现文档。

### 规划与 AD API / 路线

- 路线请求经 AD API 的 `/api/routing/*` 服务转为 Planning 的 `set_lanelet_route` 与 `set_waypoint_route` 服务；Planning 还发布 `/planning/route`、`/planning/route_state` 等。
- AD API 的 `set_route` 等服务会调用 `set_lanelet_route` 或 `set_waypoint_route`；`route_selector` 在普通路线与 MRM 路线之间切换（MRM 路线服务位于 `/planning/mission_planning/route_selector/mrm/...`）。
- 协作请求（RTC）用于人行横道、路口等需要操作员批准的场景；HMI 可读取候选路径、协作状态与规划原因（planning factors）。
- 路线是 Lanelet ID 序列，可能包含多条车道；Behavior Path Planner 负责在路线内选择具体路径。

### 规划相关安全功能

- **Trajectory validation**：`autoware_planning_validator` 的 checker 插件检查延迟、轨迹形状、路口碰撞、后方碰撞等；轨迹不合法时阻止其进入 Control 或触发应急响应。
- **AEB（Autonomous Emergency Braking）**：位于 Control 组件（`autoware_autonomous_emergency_braking`），在预测到与前方物体碰撞时做紧急制动；官方称其为**最后安全层**，要求在定位或感知失效时仍能工作，依赖基础点云。
- **MRM（Minimal Risk Maneuver）**：位于 System 组件（`autoware_mrm_handler` 及其 operators），在下文“运行模式与 MRM”中说明。

## 3. Control：跟踪轨迹并生成车辆命令

Control 生成车辆可订阅的控制信号。核心原则是**只使用通用控制量**（目标加速度/减速度、转角等），不直接使用制动压力等车辆特定信息；因此控制参数可以独立于具体线控接口调校。

```
轨迹跟随器 ──► 档位决策器 ──► 车辆命令门 ──► 车辆接口
     ▲                              ▲
     │                              └─ 外部操作员 / MRM 命令
     └─ 定位与车辆状态反馈
```

### 核心部件

| 部件 | 作用 |
|---|---|
| **Trajectory follower（轨迹跟随器）** | 根据规划参考轨迹计算控制命令：横向控制器（MPC 或 pure pursuit）算转向；纵向控制器（PID）算速度/加速度 |
| **Shift decider（档位决策器）** | 根据轨迹跟随器输出的控制命令决定档位（如前进或倒车） |
| **Vehicle command gate（车辆命令门）** | 在轨迹跟随器、外部操作员与 MRM 紧急命令之间选择一个来源；限制异常值（例如转向突变），再把命令发给车辆 |
| **Operation mode transition manager（运行模式切换管理器）** | 管理 Operation mode（Stop / Autonomous / Local / Remote）；检查切换到自动驾驶是否安全，并向车辆请求控制模式 |
| **External command selector / converter** | 选择远程或本地操作员的命令；外部命令转换器把油门/踏板输入转为控制命令交给命令门 |
| **Control checkers（控制器检查器）** | 检查 Control 输出并报告诊断：`autoware_control_validator`、AEB、车道偏离检查器、碰撞检测器等 |

### 控制命令是什么

Control 的核心输出是 `/control/command/control_cmd`，类型为 `autoware_control_msgs/msg/Control`，字段是通用目标量而不是车辆底层信号：

| 部分 | 字段 |
|---|---|
| **横向 Lateral** | `steering_tire_angle`（目标前轮转角）、`steering_tire_rotation_rate`（目标转向角速度）、`is_defined_steering_tire_rotation_rate` |
| **纵向 Longitudinal** | `velocity`、`acceleration`、`jerk`，以及 `is_defined_acceleration`、`is_defined_jerk` |
| 时间 | 消息戳、`control_time`（横向与纵向各带时间戳） |

注意：**不包含**踏板位置、车轮转速、制动压力等车辆特定值。若车辆需要这些信号，由 Vehicle Interface 的适配器转换。

### 输入与输出

| 方向 | 话题 / 服务 | 类型 | 说明 |
|---|---|---|---|
| 输入 | `/planning/trajectory` | `autoware_planning_msgs/msg/Trajectory` | 要跟随的参考轨迹 |
| 输入 | `/planning/turn_indicators_cmd`、`/planning/hazard_lights_cmd` | 车辆灯语命令 | 由 Planning 生成，贯穿到车辆接口 |
| 输入 | `/localization/kinematic_state`、`/localization/acceleration` | `nav_msgs/Odometry`、`geometry_msgs/AccelWithCovarianceStamped` | 自车位姿、速度与加速度 |
| 输入 | `/vehicle/status/steering_status`、`/vehicle/status/gear_status`、`/vehicle/status/control_mode` | 车辆状态 | 当前转角、档位、控制模式 |
| 输入 | `/system/operation_mode/change_operation_mode`（服务） | `autoware_system_msgs/srv/ChangeOperationMode` | AD API 发起的运行模式切换请求 |
| **输出** | **`/control/command/control_cmd`** | **`autoware_control_msgs/msg/Control`** | **通用横向/纵向控制命令** |
| 输出 | `/control/command/gear_cmd`、`/control/command/turn_indicators_cmd`、`/control/command/hazard_lights_cmd` | 车辆命令 | 档位与灯语命令 |
| 输出 | `/control/control_mode_request`（服务） | `autoware_vehicle_msgs/srv/ControlModeCommand` | 向车辆请求切换控制模式 |
| 输出 | `/system/operation_mode/state` | `autoware_adapi_v1_msgs/msg/OperationModeState` | 当前运行模式 |
| 输出 | `/control/trajectory_follower/lateral/predicted_trajectory` | `autoware_planning_msgs/msg/Trajectory` | 横向控制器预测的车辆路径 |

Control 的检查器还会读取 `/perception/object_recognition/objects` 与 `/perception/obstacle_segmentation/pointcloud`（例如 AEB）；车道偏离检查器使用 `/map/vector_map` 与 `/planning/mission_planning/route`。

### 控制启动与车辆适配

- 控制包位于 Universe 与 Core；`autoware_control_launch` 在 `/control` 命名空间启动。
- 启动参数选择控制器：
  - `lateral_controller_mode`：`mpc`（默认）或 `pure_pursuit`。
  - `longitudinal_controller_mode`：`pid`（默认）。
  - `module_preset`：默认预设会启动外部命令选择器/转换器、车道偏离检查器、控制校验器、AEB、碰撞检测器与控制评估器。
  - `use_control_command_gate`：为 `true` 时使用 `autoware_control_command_gate` 与 `autoware_stop_mode_operator`；默认 `false` 时使用 `autoware_vehicle_cmd_gate`。
- Core 还提供最小控制栈 `autoware_core_control`：运行 `autoware_simple_pure_pursuit`，并在 `launch_command_gate:=true` 时运行 `autoware_command_gate`。

**车辆适配器**：`autoware_raw_vehicle_cmd_converter` 位于 Control 与车辆线控之间，把通用控制命令转换为机械/执行器输入（如油门、制动踏板、转向指令），发布到 `/control/command/actuation_cmd`。

- 横向：把目标转角转换为转向指令，可使用转向映射与反馈控制器，或可变齿轮比。
- 纵向：把目标加速度转换为油门/制动踏板量，使用加速映射（accel map）与制动映射（brake map）。
- 映射未知时可用自动标定工具：`autoware_accel_brake_map_calibrator` 从驾驶数据更新加速/制动映射并发布不准确时的 `WARN` 诊断。
- 其他能力：坡道补偿（纵向 PID 控制器，可用地图/传感器坡度或车辆俯仰估计）、延迟补偿（需预先提供或从数据估计固定延迟）、转向零点校正（`autoware_steer_offset_estimator`）、异常检测（`autoware_control_validator` 报告大加速度误差、溜车、超速、大偏航偏差等）。

**当前限制**：横向控制目前仅支持前轮转向；延迟只能分别给横向/纵向设置固定值，不能区分油门与制动不同延迟；转向死区估计/校正、重量估计/补偿当前不可用；ABS/ESC 被假定由车辆本身提供。

## 4. Vehicle Interface：Autoware 与线控车辆之间

Vehicle Interface 在 Autoware 与车辆之间传递控制信号并回传车辆状态：把 Autoware 命令转为车辆特定格式，把车辆特定状态转为 Autoware 消息。接口尽量与硬件无关，并支持扩展车辆特定命令（例如车灯控制）。

### 两类车辆与适配方式

| 类型 | 车辆特征 | 接口处理 |
|---|---|---|
| **Type 1** | 线控系统直接接受速度、加速度、转角与转角速率的一个子集 | 可以把通用命令直接作为车辆命令（或只做简单映射） |
| **Type 2** | 需要专用命令，例如电机扭矩、电压或踏板压力 | 需要车辆适配器；Autoware 用 `autoware_raw_vehicle_cmd_converter` 把目标加速度/转角转为油门、制动与转向输入，发布 `/control/command/actuation_cmd` |

`autoware_raw_vehicle_cmd_converter` 可以使用车辆回传的 `/vehicle/status/actuation_status` 作为反馈（例如转向可变齿轮比）。

### 启动与节点

- `tier4_vehicle_launch`（属于 `autoware_launch`）启动 `robot_state_publisher`；当 `launch_vehicle_interface:=true` 时包含车辆 launch 包中的 `vehicle_interface.launch.xml`。
- 每个车辆 launch 包自行决定运行哪些节点：例如 `awsim_labs_vehicle_launch` 运行 `autoware_raw_vehicle_cmd_converter`，`sample_vehicle_launch` 不运行车辆接口节点。
- 该组件没有运行时插拔插件机制；车辆特定接口通常构建为普通可执行程序（如 `pacmod_interface`）。

### 通向车辆的命令（Autoware → Vehicle Interface）

| 输入 | 话题 / 服务 | 类型 |
|---|---|---|
| 控制命令 | `/control/command/control_cmd` | `autoware_control_msgs/msg/Control` |
| 档位命令 | `/control/command/gear_cmd` | `autoware_vehicle_msgs/msg/GearCommand` |
| 转向灯命令 | `/control/command/turn_indicators_cmd` | `autoware_vehicle_msgs/msg/TurnIndicatorsCommand` |
| 危险灯命令 | `/control/command/hazard_lights_cmd` | `autoware_vehicle_msgs/msg/HazardLightsCommand` |
| 控制模式请求 | `/control/control_mode_request`（服务） | `autoware_vehicle_msgs/srv/ControlModeCommand` |
| 可选：执行器命令 | `/control/command/actuation_cmd` | `tier4_vehicle_msgs/msg/ActuationCommandStamped`（Type 2，经 raw converter） |
| 可选：紧急命令 | `/control/command/emergency_cmd` | `tier4_vehicle_msgs/msg/VehicleEmergencyStamped` |
| 可选：车门命令/布局 | `/vehicle/doors/command`、`/vehicle/doors/layout`（服务） | `autoware_adapi_v1_msgs/srv/SetDoorCommand`、`GetDoorLayout` |

### 车辆状态（Vehicle Interface → Autoware）

| 输出 | 话题 | 类型 | 说明 |
|---|---|---|---|
| 速度状态 | `/vehicle/status/velocity_status` | `autoware_vehicle_msgs/msg/VelocityReport` | 供 Localization 使用；Sensing 的 `autoware_vehicle_velocity_converter` 会转成 `TwistWithCovarianceStamped` |
| 转向状态 | `/vehicle/status/steering_status` | `autoware_vehicle_msgs/msg/SteeringReport` | 当前转向轮胎角 |
| 档位状态 | `/vehicle/status/gear_status` | `autoware_vehicle_msgs/msg/GearReport` | 档位决策器使用 |
| 转向灯状态 | `/vehicle/status/turn_indicators_status` | `autoware_vehicle_msgs/msg/TurnIndicatorsReport` | 左右转向灯当前状态 |
| 危险灯状态 | `/vehicle/status/hazard_lights_status` | `autoware_vehicle_msgs/msg/HazardLightsReport` | 危险灯当前状态 |
| 控制模式 | `/vehicle/status/control_mode` | `autoware_vehicle_msgs/msg/ControlModeReport` | 当前为手动还是自动驾驶 |
| 可选：执行器状态 | `/vehicle/status/actuation_status` | `tier4_vehicle_msgs/msg/ActuationStatusStamped` | 机械输入车辆反馈的加速、制动、转向值 |
| 可选：车门状态 | `/vehicle/doors/status` | `autoware_adapi_v1_msgs/msg/DoorStatusArray` | 车门当前状态 |

### 假设与限制

- 控制命令面向 **Ackermann 式平台**；多转向轮时，转向轮胎角指所有转向轮平均横向位置处的“虚拟轮胎”角度。
- 速度/转向状态的设计频率约为 **10 Hz**，真实频率取决于车辆接口（例如 `autoware_simple_planning_simulator` 以 40 Hz 发布）；控制命令约 **33 Hz**。
- 没有档位的车辆会模拟档位行为；没有转向灯或危险灯的车辆会忽略相关命令并报告为禁用。
- 控制模式请求支持 `AUTONOMOUS`、`AUTONOMOUS_STEER_ONLY`、`AUTONOMOUS_VELOCITY_ONLY`、`MANUAL`、`NO_COMMAND`；控制模式报告还包括 `DISENGAGED`、`NOT_READY`。
- 车辆特定可选控制包括手刹、大灯、危险灯、车门、喇叭、雨刮等；Autoware 对转向灯、危险灯、档位与车门有标准消息，其余需要车辆自定义消息。
- 2.0.0 中 `autoware_raw_vehicle_cmd_converter` 与 `autoware_component_interface_specs_universe` 仍使用 `tier4_vehicle_msgs` 的 `ActuationCommandStamped` / `ActuationStatusStamped`，尽管 `autoware_vehicle_msgs` 已定义新的 `ActuationCommandStamped` / `ActuationReportStamped`。
- 安全功能可以由车辆接口提供：例如紧急解除按钮、驾驶员手动转动方向盘或踩刹车以退出自动驾驶；车辆本身预期具备 ABS、ESC 等能力（低速受控环境可能不需要）。

## 5. 运行模式、命令门与 MRM

这是控制链上最容易被混淆的一组概念，先看它们分别在哪一层：

| 概念 | 所在位置 | 解决什么问题 |
|---|---|---|
| **Operation mode** | Control / System / AD API | Autoware 控制时车辆处于 Stop、Autonomous、Local 还是 Remote |
| **Control mode** | Vehicle Interface / Control | 车辆线控当前由谁控制（Autonomous / Manual 等）以及请求切换控制模式 |
| **Vehicle command gate** | Control | 选择最终命令来源（轨迹跟随器、外部操作员、MRM）并限制异常值 |
| **AEB** | Control 检查器 | 预测到碰撞时执行紧急制动，是最后安全层 |
| **MRM** | System 的 MRM handler 与 operators，通过命令门作用于车辆 | 检测到异常时选择并执行最小风险动作（舒适停车/紧急停车） |

### Operation mode 与 Control mode

AD API 把车辆分为两个层次：

- **Autoware control 模式**：由 Autoware 控制车辆，下面有四种运行模式：

| Operation mode | 含义 |
|---|---|
| **Stop** | 让车辆保持停止 |
| **Autonomous** | 自动驾驶 |
| **Local** | 近场人员用摇杆等设备手动控制 |
| **Remote** | 通过云端 Web 应用远程手动控制 |

- **Direct control 模式**：使用方向盘、踏板等直接控制车辆；如果车辆不支持直接控制，则系统始终视为 Autoware control 模式。

Operation mode 的关键字段与行为：

- `is_autoware_control_enabled` 表示是否由 Autoware 控制；是否可通过软件切换取决于车辆支持。
- `mode` 表示当前运行模式；`is_stop_mode_available` / `is_autonomous_mode_available` / `is_local_mode_available` / `is_remote_mode_available` 表示各模式当前可否切换；默认实现需要 operation mode 组件与诊断图（`/system/operation_mode/availability`）同时允许。
- 在 `autoware_launch` 的诊断图中，Autonomous 模式只有在**地图、定位、规划（含路线）、感知、控制、车辆与系统诊断均正常**时才可用；带有 `DELEGATE` 策略的 MRM 请求也会使模式不可用。
- `is_in_transition` 在模式切换过程中为 `true`；此时操作切换的人需要自行确保安全，切换完成后变为 `false`。如果切换失败，会回到原模式。

Control 的 **Operation mode transition manager** 负责检查切换是否安全并向车辆请求控制模式（`/control/control_mode_request`）；默认实现中它发布 `/system/operation_mode/state`。AD API 的 `/api/operation_mode/change_to_*` 服务调用系统侧的 `/system/operation_mode/change_operation_mode` 来请求切换。

### Vehicle command gate

命令门是 Control 里的**安全选择器**，至少做三件事：

1. **选择命令来源**：轨迹跟随器、外部操作员（Local/Remote）或 MRM 紧急命令。
2. **限制异常值**：例如限制转向突变，避免把不合理的命令直接发给车辆。
3. **发送最终命令**：把通过检查的控制命令、档位、转向灯、危险灯命令交给 Vehicle Interface。

默认使用 `autoware_vehicle_cmd_gate`；当 `use_control_command_gate:=true` 时改用 `autoware_control_command_gate` 与 `autoware_stop_mode_operator`（系统侧同时使用 `command_mode_switcher` 与 `command_mode_decider`）。

### MRM：异常时的最小风险动作

MRM 是 fail-safe 机制的一部分。AD API 的 fail-safe 模块提供 RTI（请求人工接管，默认实现尚未发布）、MRM 与 MRC 相关 API；当检测到异常时，Autoware 切换到 MRM，由 fail-safe 模块选择具体行为并切换命令门输出。

**MRM 状态**（AD API `/api/fail_safe/mrm_state` 等）：

| 状态 | 含义 |
|---|---|
| `NORMAL` | MRM 未运行 |
| `MRM_OPERATING` | 检测到异常，MRM 正在运行 |
| `MRM_SUCCEEDED` | MRM 成功，车辆处于安全状态 |
| `MRM_FAILED` | MRM 失败，车辆仍不安全 |

**MRM 行为**（默认描述列表）：

| 行为 | ID | 含义 |
|---|---:|---|
| `NONE` | 1 | 未运行或不需要特殊动作 |
| `EMERGENCY_STOP` | 2 | 以尽可能大的减速度立即停车 |
| `COMFORTABLE_STOP` | 3 | 以舒适减速度快速停车 |
| `PULL_OVER` | 4 | 先驶向路边再停车 |

实现与默认配置：

- **MRM Handler**（`autoware_mrm_handler`，System 组件）根据异常选择 MRM 行为；**MRM operators**（`autoware_mrm_emergency_stop_operator`、`autoware_mrm_comfortable_stop_operator`）执行具体动作。
- 在 `autoware_launch` 中 MRM Handler **不使用 pull over**（`use_pull_over=false`），只使用舒适停车与紧急停车；行为之间默认可从舒适停车切换到紧急停车，但不会反向切换（具体依赖服务）。
- **MRM request**：应用可通过 AD API 发送 MRM 请求，需带发送者名称；策略包括 `CANCEL`（取消该发送者的请求）与 `DELEGATE`（委托 Autoware 选择 MRM 行为）。默认实现会在存在 `DELEGATE` 请求时报告诊断错误，使运行模式不可用并启动 MRM；发送同名的 `CANCEL` 可移除请求。
- `autoware_launch` 的 `system.launch.xml` 始终启动 `mrm_emergency_stop_operator`；当 `use_control_command_gate` 为 `false`（默认）时还会启动 `mrm_comfortable_stop_operator` 与 `mrm_handler`。

> 记忆方法：**Operation mode 决定“谁在开车”，command gate 决定“这一帧听谁的”，MRM 决定“异常时怎么安全停下”，AEB 是最后一道碰撞防线。**

## 6. 一次默认闭环：从规划轨迹到线控反馈

把下半栈串起来看，默认情况下的命令流如下：

1. **Planning** 通过 Mission planner 得到路线；Behavior 与 Motion 模块计算路径和速度；`planning_validator` 检查后发布 `/planning/trajectory`，同时发布转向灯与危险灯命令。
2. **Control** 的轨迹跟随器结合自车位姿与车辆状态计算横向/纵向控制量；档位决策器从控制量生成档位命令。
3. **Vehicle command gate** 在轨迹跟随器、外部操作员与 MRM 命令之间选择来源并限制异常值，输出 `/control/command/control_cmd`、档位与灯语命令。
4. **Vehicle Interface** 如需机械输入，则由 `autoware_raw_vehicle_cmd_converter` 把目标加速度/转角转成油门/制动/转向执行命令；车辆特定接口再驱动线控底盘。
5. **反馈**：车辆回传 `/vehicle/status/*`（速度、转向、档位、控制模式等）；速度状态经 Sensing 转成 twist 给 Localization，Localization 再将位姿/运动状态送回 Planning 与 Control，形成闭环。
6. **异常**：Control 检查器（AEB、控制校验器等）与系统诊断监控状态；若触发 MRM，MRM Handler/Operator 通过命令门接管命令，使车辆舒适停车或紧急停车。

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 把 Planning 当成单一算法节点 | Planning 是模块化平台：Mission planning、Behavior/Motion 模块与独立 Validation；当前实现还有 scenario layer 与 `scenario_selector` |
| 以为车道跟随是一个独立的 Behavior Path 模块 | 官方明确说明车道跟随不是单独模块；`behavior_path_planner` 本身沿 Lanelet 中心线生成参考路径 |
| 以为切换 `planning_setting:=diffusion_planner` 会跳过 Mission planning 与校验 | 2.0.0 中 Mission planning 与规划校验器仍然运行，只是轨迹来源换成了 Diffusion Planner |
| 把 Planning 的默认模块当成全部开启 | 很多功能由 `planning_module_preset` 控制，默认预设只开启基础能力；环岛、occlusion spot、减速带、no drivable lane 等默认关闭 |
| 以为 `/planning/trajectory` 会直接送到线控 | 它先到 Control，由轨迹跟随器、档位决策器与车辆命令门处理，再由 Vehicle Interface 转换或直通 |
| 把 Operation mode 与 Control mode 混为一谈 | Operation mode 是 Autoware 控制下的 Stop/Autonomous/Local/Remote；Control mode 是车辆报告/请求的线控模式，另还有不使用 Autoware 控制的 Direct control |
| 认为 Operation mode 切换失败只影响界面 | 默认诊断图要求地图、定位、规划、感知、控制、车辆、系统均正常，Autonomous 才可用；MRM `DELEGATE` 请求也会让模式不可用并启动 MRM |
| 以为 `is_in_transition=true` 表示系统保证安全 | 模式切换过程中安全由发起切换的操作员负责；切换失败会回到原运行模式 |
| 把命令门当成简单的话题多路复用器 | 命令门还负责异常值限制（例如转向突变）并在轨迹跟随器、外部操作员与 MRM 之间做安全选择 |
| 把 MRM 与 AEB 当成同一个功能 | AEB 是 Control 里基于感知做防碰撞紧急制动的最后防线；MRM 是异常时由 System 选择舒适停车/紧急停车等最小风险动作的 fail-safe 机制 |
| 以为 MRM 默认会靠边停车 | `autoware_launch` 中 `use_pull_over=false`，只使用舒适停车与紧急停车 |
| 以为 Control 直接输出踏板或制动压力 | Control 输出通用的前轮转角/角速度与速度、加速度、jerk；踏板/扭矩/制动压力属于 Vehicle Interface 或 Type 2 适配器 |
| 以为所有车辆只需直通控制命令 | Type 1 可直接接受部分通用量；Type 2 需要 `autoware_raw_vehicle_cmd_converter` 通过映射把加速度/转角转为执行器命令 |
| 以为车辆状态固定 10 Hz | 10 Hz 是接口设计频率；实际取决于车辆接口，例如简单规划仿真器以 40 Hz 发布速度/转向状态 |
| 以为手刹、大灯、喇叭、雨刮已有标准接口 | 转向灯、危险灯、档位、车门有标准消息；手刹、大灯、喇叭、雨刮目前没有标准消息，需车辆特定实现 |
| 以为控制模块会自动弥补 ABS/ESC 缺失 | 控制模块假定车辆具备 ABS、ESC 等车辆侧能力；缺少时在目标 ODD 下可能不可靠 |

## 相关页面

- [首页总览](/)
- [架构总览](/architecture/)
- [核心概念与仓库模型](/architecture/concepts-repos)
- [架构 2.0：生成器—选择器](/architecture/architecture-v2)
- [组件栈（上）：传感、地图、定位、感知](/architecture/components-environment)
- 本页：组件栈（下）：规划、控制、车辆接口
- 延伸阅读（整理中）：接口设计、启动与运行架构、规划仿真主流程、实车集成与车辆接口、开发与调试技巧

## 原始文档引用

- <https://docs.autoware.org/main/design/autoware-architecture-v1/components/planning/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/components/control/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/components/vehicle/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/components/planning/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/components/control/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/components/vehicle-interface/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/ad-api/features/fail-safe/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/ad-api/features/operation_mode/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/system/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
