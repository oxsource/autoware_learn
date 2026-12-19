---
title: 接口设计
description: Autoware 三类接口（AD API、组件接口、局部接口）、四种通信方式与 ROS 2 映射、命名约定、数据结构约定与版本兼容。
---

# 接口设计

> **一句话定位**：接口决定 Autoware 的边界：对外用 **AD API**，组件之间用 **组件接口**，组件内部用 **局部接口**；每种接口再按行为选择 Function Call、Notification、Reliable Stream 或 Realtime Stream。

<div class="page-meta">
  <span>架构设计 · 7 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 区分 **AD API、组件接口与局部接口** 三者的面向对象与稳定周期。
- 说出四种通信方式的行为差异，以及它们到 ROS 2 Service/Topic 与 QoS 的映射。
- 说出当前实际命名方式与设计文档命名约定的差异，并判断一个接口名是否合规。
- 复述数据类型、常量、时间戳与 ResponseStatus 的关键约定。
- 解释 AD API 与组件接口的规范分别在哪里定义，以及版本兼容应如何处理。
- 通过一个跨边界调用例子，把 AD API、组件接口与内部实现串起来。

## 本节精要

- 三类接口：**AD API** 面向 FMS/HMI 等外部应用（长期稳定）；**组件接口** 连接 Autoware 内部组件（中期稳定）；**局部接口** 留在组件内部（随实现调整）。
- **AD API 实现本身也是一个组件**；组件接口只是规范、不包含实现；AD API 的功能元素由组件接口支撑，因此其他组件不需要直接感知 AD API。
- 四种通信方式：**Function Call**（Service / HTTP）、**Notification**（reliable + transient_local / MQTT retain）、**Reliable Stream**（reliable + volatile / MQTT QoS 2）、**Realtime Stream**（best_effort + volatile / MQTT QoS 0）。
- 当前组件接口是 `/<component>/<interface>`，AD API 以 `/api` 开头；设计文档提出的 `/<component>/api/<interface>` 目前只有 AD API 遵循，尚无组件接口使用 `/<component>/api/`。
- 规范本身是代码：`autoware_adapi_specs` 管 AD API，`autoware_component_interface_specs` 管组件接口；Autoware 2.0.0 的 AD API 接口版本为 **1.9.1**，组件接口目前均为 **0.1.0**（0.x 仍可能变化）。

## 1. 三类接口：边界在哪里

| 接口类别 | 面向谁 | 作用 | 典型例子 | 稳定周期 |
|---|---|---|---|---|
| **AD API** | Autoware 外部应用：FMS、HMI、远程操作、仿真器、用户应用 | 统一操作车辆、读取状态、设置路线、切换运行模式、控制车门等 | `/api/routing/route`、`/api/autoware/state` | 长期稳定 |
| **组件接口** | Autoware 内部组件之间 | 让感知、规划、控制等协作，并允许替换实现 | `/planning/route`、`/control/command/control_cmd` | 中期稳定 |
| **局部接口** | 单个组件内部的模块与实现 | 组件内部细节，不构成跨组件承诺 | 组件内部私有话题、服务或库接口 | 随实现调整 |

关键架构关系：

- **AD API 的实现是一个组件**。AD API 所需的功能元素定义在组件接口中，所以其他组件不需要直接考虑 AD API；AD API 组件再去调用其他组件接口。
- **组件接口是规范，不是实现**。官方明确将“组件接口只是规范、不包含实现”列为非目标（即不要求组件接口提供实现）。
- **工具与评估组件**（例如仿真器）可以同时访问 AD API 与组件接口；调试/评估工具不局限于某一个边界。
- **局部接口不是公共接口**。它可以帮助组件内部保持模块化，但其他组件或外部应用不应依赖它。

## 2. 三类接口 × 四种通信方式

接口按行为分为四种通信方式：Function Call 是请求-响应，其余三种是发布-订阅。下面切换接口类别与通信方式，查看每格示例、ROS 2 映射与说明：

<InterfaceMatrix initial-type="component" initial-method="function-call" />

> 注意：三类接口都可以采用四种通信方式；区别在**面向对象与稳定周期**，而不是某种通信方式只属于某一类接口。选哪种方式取决于“请求-响应 / 事件通知 / 可靠连续流 / 低延迟实时流”的行为需求。

### 为什么还需要 HTTP 与 MQTT

Autoware 以 ROS 2 为主，但 FMS 与 HMI 往往不运行 ROS。为每个非 ROS 应用都写一个适配器是浪费；因此设计文档建议把 HTTP 与 MQTT 作为可选实现，用来等价替代 Service 与 Topic 的行为。此时 JSON 等文本格式中重复字段名会有开销，需要额外考虑序列化方式。

## 3. 命名约定

当前实现与设计文档的约定并不完全相同，需要分开看：

| 范围 | 当前实际使用 | 设计文档约定 |
|---|---|---|
| **组件接口** | `/<component>/<interface>`，不带 `api` 命名空间 | `/<component>/api/<interface>` |
| **AD API** | 以 `/api` 开头，如 `/api/routing/route`、`/api/autoware/state` | 省略组件名，以 `/api` 开头 |
| **规范落地情况** | `interface_manifest.json` 中所有组件接口都采用 `/<component>/<interface>`；只有 AD API 遵循 `/api` 约定 | 尚无组件接口使用 `/<component>/api/` 形式 |

命名规则与限制：

- 名称形式为 `/<component name>/api/<interface name>`；其中 `<interface name>` 是用斜杠分隔的任意字符串。
- 对于 AD API，省略 `<component name>`，直接以 `/api` 开头；例如 `/api/autoware/state`。
- 命名限制：**不要将 `api` 命名空间用于 AD API 与组件接口之外的名称**。
- 有些名称**不符合**约定：`/ad_api/autoware/state`、`/autoware/engage`、`/planning/route/set/api`、`/vehicle/my_api/status`。

当前组件接口命名示例：

| 接口 | 所属组件 | 说明 |
|---|---|---|
| `/planning/route` | Planning | 当前路线（`LaneletRoute`） |
| `/control/command/control_cmd` | Control | 通用横向/纵向控制命令 |
| `/localization/kinematic_state` | Localization | 车辆位姿与速度 |
| `/perception/object_recognition/objects` | Perception | 预测后的动态目标 |

## 4. 数据结构与行为约定

### 数据类型定义

- **不要在 AD API 之间共享类型**，除非它们显然相同；否则一个 API 的改动会影响另一个 API。
- **不要在 AD API 中使用依赖实现的类型**，包括组件接口类型；同理，AD API 类型也不应直接暴露实现细节。
- 正确做法：实现中使用 AD API 定义的类型，或创建结构相同的类型并在边界处复制/转换数据。

### 常量与枚举

ROS 2 不支持真正枚举，因此使用常量：

- 不要用类型默认值（如零、空字符串）判断“未赋值”；应为未定义状态分配专门名称/常量。
- 如果一个类型有多个枚举值，要注释常量与变量的对应关系。
- **不要直接使用枚举数值**，因为版本升级时赋值可能变化；应使用命名常量。

### 时间戳与 Header

- 明确每个时间戳的含义：发送时间、测量时间、更新时间等。
- 必要时使用多个时间戳；使用 ROS transform 时使用 `std_msgs/msg/Header`。
- 明确 Header 是全部数据共用、各数据独立，还是某些数据需要额外时间戳；当前没有强制要求的请求 Header。

### ResponseStatus：统一 Function Call 响应

- 凡通信方式为 **Function Call** 的接口，响应中都应包含名为 `status` 的 `ResponseStatus` 字段，用于统一错误格式。
- 参考类型：`autoware_adapi_v1_msgs/msg/ResponseStatus`。
- 这样调用方可以用同一套逻辑处理成功、失败与错误码，而不必为每个 Service 自定义错误结构。

### 行为限制（应在接口规范中写明）

- **Service**：响应时间、前置条件、后置条件、执行顺序、是否允许并发执行。
- **Topic**：推荐延迟范围、最大延迟、推荐频率范围、最低频率、默认频率。
- **日志建议**：建议记录接口调用以便分析车辆行为；Topic 可用 rosbag，Service 可在 `rclcpp`/`rclpy` 中使用 logger，通常包装 service/client 类在调用时记录。

## 5. 一个跨边界调用例子

把三类接口与四种通信方式放回真实链路，可以这样理解一次“外部应用设置路线”：

```text
FMS / HMI
  │  AD API · Function Call（Service）
  │  /api/routing/set_route
  ▼
autoware_default_adapi（这是一个组件）
  │  组件接口 · Function Call（Service）
  │  /planning/set_lanelet_route
  ▼
Planning 组件
  │  组件接口 · Reliable Stream（Topic: reliable + volatile）
  │  /planning/trajectory
  ▼
Control 组件
```

- 对 FMS/HMI 来说，只需要依赖稳定的 **AD API**；AD API 版本号帮助应用检查兼容性。
- AD API 实现组件把外部调用转换成内部 **组件接口**调用；Planning 与 Control 之间只依赖组件接口。
- 如果 Planning 内部某个子模块需要私有通道，那属于 **局部接口**，不会出现在对外或跨组件的接口契约里。

## 6. 规范在哪里、版本如何兼容

| 范围 | 规范位置 | 说明 |
|---|---|---|
| **AD API** | `autoware_adapi_specs`（Core） | 用 C++ 头文件定义每个 API 的名称、类型与 QoS；接口列表页给出每个 API 的发布版本与通信方式 |
| **组件接口** | `autoware_component_interface_specs`（Core） | 用 C++ struct 定义接口，并输出机器可读的 `interface_manifest.json`；所有接口目前版本为 `0.1.0`（0.x 表示仍可能变化） |
| **AD API 默认实现** | `autoware_default_adapi`（Core）与 `autoware_default_adapi_universe`（Universe） | 默认实现本身也是组件；`launch_api`（默认 `true`）时随 Autoware 启动 |

版本与兼容性要点：

- **Autoware 2.0.0 提供的 AD API 接口版本为 `1.9.1`**。
- 应用使用 AD API 提供的版本信息检查兼容性；未知版本在**主版本号相同**时通常仍视为可用（主版本 0 除外）。
- AD API 与组件接口之间的兼容性由版本管理系统维护。
- 如果应用中检测到非预期 AD API 行为，应用侧应采取适当处理；Autoware 会尽量保持运行，但不保证安全，安全需要由包括应用在内的整个系统考虑。
- **AD API 不覆盖安全**（官方非目标）：不要假设接口本身提供安全保证，需结合其他可靠机制。
- 实际实现层面，当前 `interface_manifest.json` 中所有组件接口 Topic 使用 **reliable** 可靠性；是否使用 Realtime Stream 的 best_effort QoS 要以具体规范与接口清单为准，不能只凭通信方式名称推断某个话题的 QoS。

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 把 AD API 与组件接口混为一谈 | AD API 面向外部应用且长期稳定；组件接口面向 Autoware 组件且中期稳定；两者之间还隔着 AD API 实现组件 |
| 以为组件接口是某个实现类 | 组件接口只是规范（名称、类型、QoS），不包含实现；规范本身是代码（specs 包 + manifest JSON） |
| 把局部接口当跨组件接口 | 局部接口只服务组件内部，随意变动不影响其他组件，也不应对其它组件作出承诺 |
| 以为一种接口只能使用一种通信方式 | 三类接口都可以按需要采用四种通信方式；选择依据是请求-响应、事件通知、可靠流或低延迟流的**行为需求** |
| 把 Notification 当成普通 Topic | Notification 使用 reliable + transient_local，让迟到的订阅者也能看到最后状态；与 reliable + volatile 的连续流不同 |
| 忘记发布者与订阅者 QoS 兼容 | 不同 reliability/durability 组合可能导致收不到消息；改 QoS 时要检查发布者与订阅者设置是否兼容 |
| 以为设计文档的 `/<component>/api/` 约定已全面落地 | 当前只有 AD API 使用 `/api` 约定；组件接口仍为 `/<component>/<interface>`，尚无组件接口采用 `/<component>/api/` |
| 在接口名里随便使用 `api` 命名空间 | `api` 命名空间只应留给 AD API 与组件接口；`/planning/route/set/api` 等写法不合规 |
| 在 AD API 中直接复用组件接口类型 | 会让 AD API 依赖实现细节并产生耦合；应使用 AD API 自己的类型，或在边界做转换 |
| 用默认值判断未赋值 | 不要用零值或空字符串表示未定义；使用专门的命名常量，并注意枚举值在版本间可能变化 |
| 时间戳不写清楚含义 | 必须说明时间戳表示发送、测量还是更新时间；必要时多个时间戳，结合 Header 使用 |
| 以为 Function Call 可以随便返回错误格式 | Function Call 接口应使用统一 ResponseStatus，并包含名为 `status` 的字段 |
| 以为 AD API 负责系统安全 | 官方明确 AD API 不覆盖安全；应用与整车系统需结合其他可靠机制保障整体安全 |
| 以为组件接口已经稳定不变 | 目前 `interface_manifest.json` 中所有接口版本为 `0.1.0`；0.x 表示接口仍可能变化，升级时要对照 specs/manifest |
| 把“未知 AD API 版本”一律拒绝 | 除主版本 0 外，主版本号相同的未知版本通常仍视为可用；应用应按版本信息检查兼容性 |

## 相关页面

- [首页总览](/)
- [架构总览](/architecture/)
- [核心概念与仓库模型](/architecture/concepts-repos)
- [架构 2.0：生成器—选择器](/architecture/architecture-v2)
- [组件栈（上）：传感、地图、定位、感知](/architecture/components-environment)
- [组件栈（下）：规划、控制、车辆接口](/architecture/components-planning)
- 本页：接口设计
- [启动与运行架构](/architecture/launch-runtime)
- [安装总览与路线选择](/installation/)
- [Docker 安装（Universe）](/installation/docker)
- [源码安装（Universe）](/installation/source)
- [Autoware Core 安装](/installation/core)
- [开发者附加设置、工具与部署](/installation/settings)

## 原始文档引用

- <https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/components/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/ad-api/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/ad-api/list/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/components/vehicle-interface/>
- <https://github.com/autowarefoundation/autoware_core/tree/1.10.0/common/autoware_component_interface_specs>
- <https://github.com/autowarefoundation/autoware_core/tree/1.10.0/api/autoware_adapi_specs>

> 以上链接指向官方文档或官方仓库原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
