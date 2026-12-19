---
title: 实车集成：车辆接口
description: Autoware 2.0.0 车辆接口 vehicle_interface：Type A/Type B 底盘接口、控制命令与车辆状态话题、创建与接入 launch、Ackermann 模型与 Control 消息、差速底盘转换公式与 wheel_base 注意点、线控验证与常见坑。
---

# 实车集成：车辆接口

> **一句话定位**：`vehicle_interface` 是 Autoware 与底盘之间的翻译层——一边把 `vehicle_cmd_gate` 算出的转向/速度/挡位/灯光命令发给线控底盘，一边把底盘的实际状态解码成 Autoware 期望的 ROS 2 话题。

<div class="page-meta">
  <span>教程 · 8 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 说出车辆接口的两项核心职责，以及它位于 Autonomous 控制链路的哪个位置。
- 区分 Type A（目标转向+速度/加速度）与 Type B（油门/刹车踏板、转向扭矩等广义命令）及混合用法。
- 列出 Autoware 发送给车辆接口的主要控制命令话题和车辆接口应回报的状态话题与类型。
- 按步骤在 `src/vehicle/external` 创建车辆接口包、接入 `vehicle_interface.launch.xml`、构建并用 `autoware.launch.xml` 启动。
- 读懂 Ackermann 模型下的 `autoware_control_msgs/msg/Control` 消息字段，并能为差速底盘做 Ackermann→差速转换、设置合理伪 `wheel_base`。
- 设计一套从话题检查到线控低速验证的验收流程，并避开常见坑。

## 本节精要

- `vehicle_interface` 的职责：**转换 Autoware 控制命令为底盘格式**（转向、速度/加速度、挡位、转向灯、双闪、紧急命令等）并驱动车辆；**把底盘状态解码为 Autoware 消息**（速度、转向、挡位、控制模式、灯光等）。
- 两类线控接口：**Type A** 直接接受目标转向角 + 目标速度/加速度；**Type B** 接受更底层的油门/刹车、转向扭矩等执行命令，需要 `autoware_raw_vehicle_cmd_converter` 与油门/刹车图谱标定；也可混合（横向 Type A + 纵向 Type B）。
- 主要命令话题：`/control/command/control_cmd`（`autoware_control_msgs/msg/Control`）、`/control/command/gear_cmd`、`/control/command/emergency_cmd`、`/control/command/turn_indicators_cmd`、`/control/command/hazard_lights_cmd`、`/control/current_gate_mode`；Type B 还使用 `/control/command/actuation_cmd`。
- 主要状态话题：`/vehicle/status/velocity_status`（`VelocityReport`）、`/vehicle/status/steering_status`（`SteeringReport`）、`/vehicle/status/gear_status`、`/vehicle/status/control_mode`（`ControlModeReport`）、`turn_indicators_status`、`hazard_lights_status`、`battery_charge`；Type B 另有 `/vehicle/status/actuation_status`。
- 实现位置推荐 `<your-autoware-dir>/src/vehicle/external/<YOUR_VEHICLE_INTERFACE>`；实现后先创建接口自己的 launch，再 **include** 到 `<YOUR_VEHICLE>_launch/launch/vehicle_interface.launch.xml`。
- **Autoware 控制输出默认按 Ackermann 模型**：`Control.lateral.steering_tire_angle`（逆时针为正）、`longitudinal.velocity/acceleration/jerk`。差速底盘可在车辆接口里按 `ω = v·tan(δ)/L`、`v_l = v − lω/2`、`v_r = v + lω/2` 转换；`wheel_base` 需设合理伪值（如等于 `wheel_tread`），过大/过小都会影响规划与控制。
- `autoware.launch.xml` 默认 `launch_vehicle_interface=true`，会启动你的车辆接口；**`planning_simulator.launch.xml` 默认不启动车辆接口**，由 simple planning simulator 代替车辆，只用车辆描述。

## 1. 车辆接口的职责与两类接口

```text
Autoware 控制侧                                     车辆 / 底盘
┌────────────────────────────┐                     ┌────────────────────────────┐
│ vehicle_cmd_gate            │  control_cmd 等     │ 转向 / 油门 / 刹车 / 挡位    │
│  → /control/command/*       │ ──────────────────▶ │ 灯光 / 线控 ECU（CAN/串口） │
│                             │    vehicle_interface │                             │
│ 规划/定位/控制/状态监控       │ ◀────────────────── │ 车辆状态反馈                 │
└────────────────────────────┘  /vehicle/status/*   └────────────────────────────┘
```

车辆接口做两件事：

1. **命令下发**：把 Autoware 控制命令转成车辆专用格式（CAN、串口等）并执行：
   - 横向：转向轮角、转向角速度/扭矩
   - 纵向：速度、加速度、加加速度，或油门/刹车踏板
   - 挡位、转向灯、双闪、紧急制动等
2. **状态回报**：把车辆专用格式的状态解码并发布为 Autoware 期望的 ROS 2 话题。

### Type A、Type B 与混合

| 接口类型 | 控制输入 | 纵向控制方式 | 横向控制方式 | 前置与注意 |
|---|---|---|---|---|
| **Type A** | 目标转向 + 目标速度/加速度 | 直接目标速度或加速度（线控底层闭环） | 目标转向角（可选转向角速度） | 车辆线控需支持按目标速度/加速度与转向角控制，并能回报速度/加速度与转向状态 |
| **Type B** | 广义目标命令（油门/刹车踏板、转向扭矩等） | 需要 `autoware_raw_vehicle_cmd_converter` 把控制命令转换为油门/刹车等 actuation 命令 | 需要底层支持转向扭矩等具体执行命令 | 需要油门/刹车/转向图谱标定（如 `autoware_accel_brake_map_calibrator`）；订阅 `actuation_cmd` 并回报 `actuation_status` |
| **混合** | 横向 Type A + 纵向 Type B（或反之） | 从 `/control/command/control_cmd` 取转向信息，从 `/control/command/actuation_cmd` 取油门/刹车 | 同左 | 需自定义车辆接口分别处理两条命令流 |

无论哪种类型，车辆还必须能被目标**挡位**控制并回报挡位信息；若使用 CAN，可参考 `ros2_socketcan`；使用串口可参考 serial-port 相关库。你的底层控制器也需要适配 Autoware 的命令与状态。

## 2. 控制命令与状态话题

> 以下为官方教程列出的主要话题示例；完整列表与 QoS 以 [vehicle interface 设计文档](/architecture/interfaces) 及官方接口规范为准，消息定义可能随 Autoware 版本更新。

### 2.1 从 Autoware 接收的命令

| 话题 | 消息类型 | 用途 |
|---|---|---|
| `/control/command/control_cmd` | `autoware_control_msgs/msg/Control` | 主控制命令：转向、速度、加速度、jerk 等 |
| `/control/command/gear_cmd` | `autoware_vehicle_msgs/msg/GearCommand` | 自动驾驶挡位命令 |
| `/control/current_gate_mode` | `tier4_control_msgs/msg/GateMode` | 控制门模式：当前是否由 Autoware 控制 |
| `/control/command/emergency_cmd` | `tier4_vehicle_msgs/msg/VehicleEmergencyStamped` | Autoware 处于紧急状态时的紧急命令 |
| `/control/command/turn_indicators_cmd` | `autoware_vehicle_msgs/msg/TurnIndicatorsCommand` | 转向灯命令 |
| `/control/command/hazard_lights_cmd` | `autoware_vehicle_msgs/msg/HazardLightsCommand` | 双闪命令 |
| `/control/command/actuation_cmd` | `tier4_vehicle_msgs/msg/ActuationCommandStamped` | **仅 Type B**：油门、刹车、转向等 actuation 命令（来自 `raw_vehicle_cmd_converter`） |

### 2.2 向 Autoware 发布的状态

| 话题 | 消息类型 | 用途 |
|---|---|---|
| `/vehicle/status/control_mode` | `autoware_vehicle_msgs/msg/ControlModeReport` | 当前控制模式（人工/自动等） |
| `/vehicle/status/gear_status` | `autoware_vehicle_msgs/msg/GearReport` | 当前挡位 |
| `/vehicle/status/velocity_status` | `autoware_vehicle_msgs/msg/VelocityReport` | 当前速度（**m/s** 等 Autoware 期望单位） |
| `/vehicle/status/steering_status` | `autoware_vehicle_msgs/msg/SteeringReport` | 当前转向状态 |
| `/vehicle/status/turn_indicators_status` | `autoware_vehicle_msgs/msg/TurnIndicatorsReport` | 转向灯实际状态 |
| `/vehicle/status/hazard_lights_status` | `autoware_vehicle_msgs/msg/HazardLightsReport` | 双闪实际状态 |
| `/vehicle/status/battery_charge` | `tier4_vehicle_msgs/msg/BatteryStatus` | 电量/油量等（`BatteryStatus`） |
| `/vehicle/status/actuation_status` | `tier4_vehicle_msgs/msg/ActuationStatusStamped` | **仅 Type B**：当前油门/刹车/转向 actuation 值，供 `raw_vehicle_cmd_converter` 闭环 |

> 特别提醒：`sensing.launch.xml` 的 `vehicle_velocity_converter` 默认读取 `/vehicle/status/velocity_status`（`VelocityReport`）给 `gyro_odometer`；若你的接口不发布该话题或使用不同名称，按 [T3](/tutorials/integration/vehicle-sensor) 修改 `input_vehicle_velocity_topic`。同时注意单位转换：Autoware 期望速度以 m/s 表示，若底盘回报 km/h 等格式，必须在接口内转换。

## 3. 创建车辆接口包

### 3.1 目录与包

推荐放在 `<your-autoware-dir>/src/vehicle/external/`：

```bash
cd <your-autoware-dir>/src/vehicle/external
ros2 pkg create --build-type ament_cmake my_vehicle_interface
```

如果已有成熟的接口包（如 TIER IV 的 `pacmod_interface`），可以直接安装/复用；否则在 `my_vehicle_interface/src` 中实现你自己的订阅/发布逻辑。也可以把接口拆成多个包，并在接口 launch 中一起启动。

### 3.2 节点骨架（示意）

下面的示例只演示最核心的 `control_cmd` 订阅与 `gear_status` 发布，实际还要按你的底盘处理挡位、速度、转向、转向灯、双闪、紧急命令与控制模式：

```cpp
#include <autoware_control_msgs/msg/control.hpp>
#include <autoware_vehicle_msgs/msg/gear_report.hpp>
#include <rclcpp/rclcpp.hpp>

class MyVehicleInterface : public rclcpp::Node
{
public:
  MyVehicleInterface() : Node("my_vehicle_interface")
  {
    using std::placeholders::_1;
    control_cmd_sub_ = create_subscription<autoware_control_msgs::msg::Control>(
      "/control/command/control_cmd", 1,
      std::bind(&MyVehicleInterface::callbackControlCmd, this, _1));
    gear_status_pub_ = create_publisher<autoware_vehicle_msgs::msg::GearReport>(
      "/vehicle/status/gear_status", rclcpp::QoS{1});
  }

private:
  void callbackControlCmd(const autoware_control_msgs::msg::Control::ConstSharedPtr msg)
  {
    control_cmd_ptr_ = msg;  // 在定时器/线程中转换成底盘命令并发送
  }

  void toVehicle();
  void toAutoware();  // 读取底盘状态并填充 GearReport 等消息后发布

  rclcpp::Subscription<autoware_control_msgs::msg::Control>::SharedPtr control_cmd_sub_;
  rclcpp::Publisher<autoware_vehicle_msgs::msg::GearReport>::SharedPtr gear_status_pub_;
  autoware_control_msgs::msg::Control::ConstSharedPtr control_cmd_ptr_;
};
```

实现要点：

- 为每条命令建立订阅，为每个需要的状态建立发布者；注意 QoS 设置与接口规范一致。
- 在 `to_vehicle()` 中把控制命令周期性发给底盘（CAN/串口等），并在 `to_autoware()` 中解析底盘回报并发布状态；具体周期、看门狗与超时策略按你的线控系统设计。
- 单位/符号/取值范围转换（如 steering tire angle 弧度、速度 m/s、挡位枚举）；无效或超时时要有安全回退策略。
- 消息定义与字段见 `autoware_msgs`、`tier4_autoware_msgs` 对应消息文件；完整输入输出与 QoS 见官方 vehicle interface 设计文档。

### 3.3 创建并 include launch 文件

**不要混淆**：先为接口包创建自己的 launch（如 `my_vehicle_interface/launch/my_vehicle_interface.launch.xml`），再把它 include 到车辆描述包的 `vehicle_interface.launch.xml`。

```xml
<?xml version="1.0" encoding="UTF-8"?>
<launch>
  <arg name="vehicle_id" default="$(env VEHICLE_ID default)"/>
  <include file="$(find-pkg-share my_vehicle_interface)/launch/my_vehicle_interface.launch.xml"/>
</launch>
```

`tier4_vehicle_launch` 会 include 该 `vehicle_interface.launch.xml` 并传入 `vehicle_id`、`raw_vehicle_cmd_converter_param_path`、`initial_engage_state` 等参数；你的接口用到哪些参数就在 launch 中声明并传递。

预期目录结构：

```text
<your-autoware-dir>/
└── src/
    └── vehicle/
        ├── external/
        │   └── my_vehicle_interface/
        │       ├── src/
        │       └── launch/
        │           └── my_vehicle_interface.launch.xml
        └── YOUR_VEHICLE_launch/
            ├── YOUR_VEHICLE_launch/
            │   └── launch/
            │       └── vehicle_interface.launch.xml
            └── YOUR_VEHICLE_description/
                ├── config/
                ├── mesh/
                └── urdf/vehicle.xacro
```

### 3.4 构建与启动

```bash
cd <YOUR-AUTOWARE-DIR>
colcon build --symlink-install --cmake-args -DCMAKE_BUILD_TYPE=Release \
  --packages-select my_vehicle_interface YOUR_VEHICLE_launch YOUR_VEHICLE_description
```

实车启动（`autoware.launch.xml` 默认 `launch_vehicle_interface:=true`）：

```bash
ros2 launch autoware_launch autoware.launch.xml \
  vehicle_model:=YOUR_VEHICLE \
  sensor_model:=YOUR_SENSOR_KIT \
  map_path:=<YOUR-MAP-PATH>
```

> `planning_simulator.launch.xml` 默认不启动你的车辆接口：simple planning simulator 代替真实车辆，只用车辆描述；因此“规划仿真能跑”不等于“车辆接口已通”，接口要在实车/线控环境单独验证。

## 4. Ackermann 模型与差速底盘

### 4.1 Autoware 默认输出：Ackermann 模型

Autoware 的控制输出 `/control/command/control_cmd` 采用 **Ackermann 运动学模型**的命令格式：

- 纵向输入：速度 `v` 与加速度/jerk；
- 横向输入：转向轮角 `φ`（**逆时针为正**；右转时实际为负）；
- 车辆接口要把这些命令通过底盘的转向/驱动/制动装置实现。

`autoware_control_msgs/msg/Control` 主要字段：

```text
builtin_interfaces/Time stamp
builtin_interfaces/Time control_time
autoware_control_msgs/Lateral lateral
    builtin_interfaces/Time stamp
    builtin_interfaces/Time control_time
    float32 steering_tire_angle
    float32 steering_tire_rotation_rate
    bool is_defined_steering_tire_rotation_rate
autoware_control_msgs/Longitudinal longitudinal
    builtin_interfaces/Time stamp
    builtin_interfaces/Time control_time
    float32 velocity
    float32 acceleration
    float32 jerk
    bool is_defined_acceleration
    bool is_defined_jerk
```

此外还要处理挡位、转向灯、双闪、紧急命令等（若车辆有对应装置）。

### 4.2 差速底盘：Ackermann → 左右轮速

差速底盘（两轮或四轮）没有 Ackermann 转向机构。官方建议：在 `vehicle_interface` 内把 Ackermann 命令翻译为差速命令。设：

- `L = wheel_base`（`vehicle_info.param.yaml`）
- `l = wheel_tread`
- 输入：转向角 `δ = lateral.steering_tire_angle`、速度 `v = longitudinal.velocity`

先由自行车模型求横摆角速度：

```text
ω = v · tan(δ) / L
```

再求左右轮速度：

```text
v_l = v − (l · ω) / 2
v_r = v + (l · ω) / 2
```

官方 C++ 示例片段：

```cpp
void convert_ackermann_to_differential(
  const autoware_control_msgs::msg::Control & ackermann_msg,
  my_vehicle_msgs::msg::DifferentialCommand & differential_command)
{
  const double v = ackermann_msg.longitudinal.velocity;
  const double yaw_rate = v * std::tan(ackermann_msg.lateral.steering_tire_angle) / my_wheel_base;
  differential_command.left_wheel.velocity = v - (yaw_rate * my_wheel_tread) / 2;
  differential_command.right_wheel.velocity = v + (yaw_rate * my_wheel_tread) / 2;
}
```

### 4.3 差速底盘的伪 `wheel_base`

差速底盘没有前后轴距，但 Autoware 要求 `vehicle_info.param.yaml` 中有 `wheel_base`。需要设置一个合理的**伪值**：

- 常见选择是把 `wheel_base` 设为与 `wheel_tread` 相同；
- **过小**：车辆可能行为异常，例如驶出规划路径边界；
- **过大**：规划模块会按过长车身计算过于保守的轨迹，限制车辆机动范围。

**已知限制**：Autoware 假设车辆使用转向系统，无法充分利用差速底盘可原地旋转等运动学优势；例如 `autoware_freespace_planner` 泊车时，即使纯旋转更简单，也可能让差速车前进/后退。

## 5. 线控对接验证

建议按“从消息到动作、从静态到低速”的顺序验证，实车测试务必在封闭场地并有安全员/急停：

| 阶段 | 验证内容 | 方法 |
|---|---|---|
| 1. 话题与消息 | 接口能收到命令、发布状态；单位/枚举正确 | `ros2 topic list`、`ros2 topic echo /control/command/control_cmd`、`ros2 topic hz`；检查 `gear_status`、`velocity_status`、`steering_status`、`control_mode` |
| 2. 控制模式/挡位 | 人工/自动模式切换与挡位回报一致 | 手动切挡，观察 `/vehicle/status/gear_status`；检查 `/vehicle/status/control_mode` |
| 3. 灯光/紧急 | 转向灯、双闪、紧急命令能动作并回报 | 发命令或通过 Autoware 触发，检查车灯与状态话题 |
| 4. 静态执行器 | 小角度转向、轻油门/刹车动作方向与幅度正确 | 低速/架空或安全场地，检查转向符号（逆时针为正）与速度单位（m/s） |
| 5. 低速闭环 | 规划仿真/实车低速下沿路径行驶并安全停车 | 先 `autoware.launch.xml` + 安全员，低速小范围；再逐步放开 |
| 6. 兼容性测试（数字孪生） | 仿真器能正确收发 Autoware 命令/状态 | `autoware_tools` 的 `simulator_compatibility_test`（测试挡位、速度、转向、转向灯、双闪），见 [AWSIM：兼容性测试](/simulation/awsim#_4-其他仿真器与兼容性测试) |

> `simulator_compatibility_test` 的命令/状态话题与车辆接口设计一致，可用于检查仿真器或模拟接口的双向通信，但不能替代实车线控安全测试。

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 规划仿真能跑就说明车辆接口没问题 | `planning_simulator.launch.xml` 默认不启动车辆接口，用 simple planning simulator 代替车辆；接口必须在实车/线控环境单独验证 |
| 把接口 launch 直接当成 `vehicle_interface.launch.xml` | 先有接口自己的 launch（如 `my_vehicle_interface.launch.xml`），再在 `YOUR_VEHICLE_launch/launch/vehicle_interface.launch.xml` 中 include 它 |
| 以为所有底盘都直接接受速度/转向角 | Type A 接受目标转向+速度/加速度；Type B 需要踏板/扭矩等 actuation 命令与 `raw_vehicle_cmd_converter`，并需图谱标定 |
| 状态话题只挑几个发布 | 至少控制模式、挡位、速度、转向、灯光状态要正确发布；Type B 还需 `actuation_status`；否则控制/监控/诊断会异常 |
| 速度单位直接发 km/h | Autoware 期望速度以 m/s 等约定单位；必须在接口中转换并处理无效/超时值 |
| 转向符号按右转为正 | Autoware 的 `steering_tire_angle` 逆时针为正；右转对应负值 |
| 差速车不做转换直接发 Ackermann 命令 | 差值底盘接口需按公式转换为左右轮速，或使用其他适配方案 |
| 差速车把 `wheel_base` 随便设成 0 或很小 | 过小可能驶出规划路径，过大限制机动；用合理伪值（例如等于 `wheel_tread`） |
| 忽略车辆接口的看门狗/超时/急停 | 命令超时、通信断开、紧急命令都要有安全策略；实车验证先在封闭场地低速进行 |
| 改完接口没重新构建或没设置 `vehicle_id` 参数 | 重新 `colcon build` 并 source；`vehicle_interface.launch.xml` 声明并传递 `vehicle_id` 等参数 |
| 把车辆接口包留在 `src/` 却忘了加入 `.repos` | 若接口是独立 git 仓库，应加入 `repositories/autoware.repos` 便于团队/多机复现 |

## 相关页面

- [首页总览](/)
- [教程总览与阅读地图](/tutorials/)
- [T2 实车集成：总体流程与仓库](/tutorials/integration/overview)
- [T3 实车集成：车辆/传感器模型与标定](/tutorials/integration/vehicle-sensor)
- 本页：实车集成：车辆接口
- [T5 实车集成：建图与地图](/tutorials/integration/maps)
- [组件栈（下）：规划、控制、车辆接口](/architecture/components-planning)
- [接口设计](/architecture/interfaces)
- [启动与运行架构](/architecture/launch-runtime)
- [数字孪生仿真：AWSIM](/simulation/awsim)

## 原始文档引用

- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-interface-package/vehicle-interface/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-interface-package/creating-vehicle-interface/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-interface-package/ackermann-kinematic-model/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-interface-package/customizing-for-differential-drive-model/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/components/vehicle-interface/>
- <https://docs.autoware.org/main/simulation/digital-twin-simulation/compatibility-test/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
