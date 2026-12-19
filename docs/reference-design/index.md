---
title: 参考设计总览与选型
description: Autoware 2.0.0 Reference Design：Deployment Profile + Reference Software Stack，Autoware Index 标记、TRL 成熟度、四问决策树、生产平台示例与真实案例速查。
---

# 参考设计总览与选型

> **一句话定位**：Reference Design（参考设计）把“部署画像 + 参考软件栈”写成可复现的系统方案；先按技术成熟度、环境、位置与尺寸四问选出设计指南或生产平台示例。

<div class="page-meta">
  <span>参考设计 · 3 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 用自己的话解释 Reference Design 由什么组成，以及它与“某辆 demo 车”或“某个软件版本”的区别。
- 说出 Autoware Index 如何标记 Reference Design，以及去哪里查。
- 区分 TRL 7+ 的生产平台示例与 TRL 6 及以下从设计指南起步的路线。
- 用四问决策树（成熟度 → 环境 → 位置 → 尺寸）定位到合适的指南或示例平台。
- 了解 TalTech iseAuto、NC A&T Aggie Auto 等真实部署案例，并知道下一步该读指南、示例平台还是指标与参考硬件。

## 本节精要

- **Reference Design = Deployment Profile（部署画像）+ Reference Software Stack（参考软件栈）**。部署画像描述车辆、运行条件与用例；参考软件栈列出模块、模型版本与参数；合起来形成别人可复现的完整文档化系统。
- 设计指南通常覆盖：传感器/ECU/执行器选择、软件栈、如何定义 **ODD**（运行设计域）、评测与测试流程；它们定义“怎么选与怎么验收”，**不强制某一款车架/底盘**。
- **Autoware Index**（[index.autoware.org](https://index.autoware.org)）是社区 ROS 2 包注册表，并标记哪些条目属于 **Reference Design**；例如 [Vision Pilot](https://github.com/autowarefoundation/vision_pilot) 是其中之一。
- 选型从 **TRL** 开始：**TRL 7 及以上**已接近生产，优先看生产平台示例；**TRL 6 及以下**从设计指南起步。
- **四问决策树**：① 技术成熟度 → ② 环境（纯室内 / 室内外混合 / 室外）→ ③ 位置（封闭园区 / 公路 / 非铺装）→ ④ 车辆尺寸（大型城市车辆 → Bus；轿车尺寸 → RoboTaxi）。Go-Kart 不在主树分支中，是室外竞速/开发平台。
- 官方给出的四份核心指南：**PoV**（私家车，含端到端 ML 路线）、**LSA**（低速自动驾驶，含室内外）、**Off-road**（越野/非铺装，无图 + AI/E2E）、**Racing robots**（RoboRacer / GoKart）。
- 真实案例展示决策树叶子在现实中的样子：TalTech **iseAuto** 与 NC A&T **Aggie Auto** 都属于 LSA 的校园配置。

## 1. 什么是 Reference Design

<div class="rd-def">
  <div class="rd-card" style="--rd-color:#3f2ee3">
    <span class="rd-pill">Deployment Profile · 部署画像</span>
    <h3>在什么车上、什么条件、做什么</h3>
    <p>描述车辆类型与尺寸、传感器/执行器与算力、运行环境与 ODD、目标用例（通勤/接驳/货运/竞速/教育等）以及部署约束。</p>
  </div>
  <div class="rd-card" style="--rd-color:#0891b2">
    <span class="rd-pill">Reference Software Stack · 参考软件栈</span>
    <h3>用什么模块、模型版本与参数实现</h3>
    <p>列出 Autoware 模块组合、感知/规划模型及版本、关键参数、标定与启动方式，以及评测/验证结果，使别人可以复现同一套系统。</p>
  </div>
</div>

> 一个“参考设计”不是单个硬件清单，也不是“我们跑过 demo”的视频；它同时回答**部署条件**与**软件实现**，并给出可复现依据。

### 1.1 Autoware Index 与标记方式

- [Autoware Index](https://index.autoware.org) 记录社区 ROS 2 包的位置与验证状态，同时**标记 Reference Design 条目**。
- 查找方式：在 index.autoware.org 浏览/筛选 Reference Design 条目，查看对应仓库、包与文档入口。
- [Vision Pilot](https://github.com/autowarefoundation/vision_pilot) 是官方点名的 Reference Design 之一；它对应 PoV 指南中的单相机起步路线。

> 本站只做学习整理；索引中的条目与版本会更新，**以 index.autoware.org 当前页面为准**。

### 1.2 内容边界

- 指南原文托管在独立的 GitHub Pages 站点（PoV、LSA、Off-road 等），由各项目维护；官方文档在本页汇总入口与选用逻辑。
- 设计指南不替代安装与实车集成教程：选定路线后，仍要用 [安装](/installation/) → [仿真](/simulation/) → [实车集成](/tutorials/integration/overview) 把软件跑起来。

## 2. 成熟度：TRL 7+ 还是 TRL 6？

| 技术成熟度 | 含义 | 建议起点 | 去哪看 |
|---|---|---|---|
| **TRL 7 及以上** | 系统已在接近真实运行环境中演示，接近生产部署 | 优先看**生产平台示例**（已有车辆/传感器/定位与关键特征） | 本页第 3 节；示例包括 KingWayTek Micro LSV、Bus、RoboTaxi |
| **TRL 6 及以下** | 原型/研发阶段，需要从需求与 ODD 开始做架构与选型 | 从**设计指南**起步（PoV / LSA / Off-road / Racing robots） | 本页第 4 节与 [R2 指南与示例平台](/reference-design/guidelines) |

> 不要把“自己项目的当前成熟度”和“Autoware 软件版本”混为一谈：TRL 描述的是你的完整部署系统（车 + 传感器 + 软件 + ODD + 测试），不是 ROS 2 或 Autoware 的版本号。

## 3. 四问决策树

> 顺序不能乱：先判断成熟度决定“看生产示例还是看指南”，再按环境、位置、尺寸继续分。最终得到的是一份**起点指南或示例**，不是强制选某款车。

<div class="rd-flow">
  <div class="rd-gate" style="--rd-color:#3f2ee3">
    <div class="rd-gate-head"><span class="rd-gate-no">1</span><strong>技术成熟度：TRL 7+ 还是 ≤ TRL 6？</strong></div>
    <p><strong>TRL 7+（接近生产）</strong> → 看第 4 节“生产平台示例”，按场景/环境/定位/关键特征选择。</p>
    <p><strong>TRL 6 及以下</strong> → 进入问题 2，从设计指南开始。</p>
    <small>判据：是否已在真实/近真实运行环境完成演示并通过系统级验证，而不是只看算法在数据集上的精度。</small>
  </div>
  <div class="rd-gate" style="--rd-color:#0891b2">
    <div class="rd-gate-head"><span class="rd-gate-no">2</span><strong>环境：纯室内、室内外混合，还是室外？</strong></div>
    <p><strong>纯室内</strong> → 选 <strong>LSA</strong> 指南，或竞速机器人（RoboRacer / GoKart 方向中的室内竞速）。</p>
    <p><strong>室内外混合</strong> → 选 <strong>LSA</strong> 指南（明确支持室内与室外用例，灵活底盘/硬件）。</p>
    <p><strong>室外</strong> → 进入问题 3。</p>
    <small>室内通常 GPS 拒止：LSA 室内配置使用 LiDAR SLAM + 标记（AprilTag/反光板）等定位；先确定传感器是否能获得特征/基础设施。</small>
  </div>
  <div class="rd-gate" style="--rd-color:#d97706">
    <div class="rd-gate-head"><span class="rd-gate-no">3</span><strong>位置：封闭园区、公路，还是非铺装？</strong></div>
    <p><strong>室外封闭园区</strong> → <strong>LSA</strong> 指南，或概念性的 <strong>Delivery vehicle</strong>（仅私有园区内货运）。</p>
    <p><strong>公路</strong> → <strong>PoV</strong>（Privately Owned Vehicles）指南：高速/私家车，含 Vision Pilot（L2+/2++）到 Vision Drive（L4）路线。</p>
    <p><strong>非铺装 / 越野</strong> → <strong>Off-road</strong> 指南（无图、AI/E2E 基础模型；许多章节仍在编写）。</p>
    <small>若为封闭园区竞速/教育，LSA 校园配置之外还看 Racing robots：RoboRacer（室内赛道）与 GoKart（室外，树中无单独分支）。</small>
  </div>
  <div class="rd-gate" style="--rd-color:#7c3aed">
    <div class="rd-gate-head"><span class="rd-gate-no">4</span><strong>尺寸：大型城市车辆还是轿车尺寸？</strong></div>
    <p><strong>大型城市车辆</strong> → <strong>Bus</strong> 类配置（示例见 [ITRI Bus](/reference-design/guidelines) 与 Bus ODD 项目）。</p>
    <p><strong>轿车尺寸</strong> → <strong>RoboTaxi</strong> 类城市出行配置（生产示例见 LeoTaxi；概念指南可用 PoV/LSA 按环境选择）。</p>
    <small>尺寸主要影响道路几何可行性、传感器视场/覆盖、制动距离与乘客舒适性；大型车还需关注转弯半径与停靠空间。</small>
  </div>
</div>

| 你的情况 | 起点 | 下一步 |
|---|---|---|
| TRL 7+，要参考已运营平台 | KingWayTek Micro LSV / Bus / RoboTaxi（见下表） | 对照自身 ODD、定位、预算与舒适性；再看 [R3 指标与硬件](/reference-design/metrics-hardware) |
| TRL ≤6，想造私家车/高速方案 | PoV 指南（Vision Pilot → Vision Drive） | [R2 指南与示例平台](/reference-design/guidelines) |
| TRL ≤6，校园接驳/园区小车/室内外低速 | LSA 指南（Campus / Indoor 等配置） | [R2 指南与示例平台](/reference-design/guidelines) |
| TRL ≤6，非铺装/越野 | Off-road 指南 | [R2 指南与示例平台](/reference-design/guidelines) |
| 竞速/教育小车 | RoboRacer（室内赛道）或 GoKart（室外） | [R2 指南与示例平台](/reference-design/guidelines) |
| 私有园区货运概念 | Delivery vehicle（AW1，仅概念阶段） | [R2 指南与示例平台](/reference-design/guidelines) |

> Go-Kart 是室外竞速/开发平台，四问主树中没有专门分支；按目标直接查看其平台与文档即可。

## 4. 生产平台示例（TRL 7+）

官方列出的示例生产平台：

| 配置 / 平台 | 最适合 | 环境 | 定位 | 关键特征 |
|---|---|---|---|---|
| [KingWayTek Micro LSV](https://github.com/autowarefoundation/LSA-reference-design-docs/blob/main/docs/get-started/KWT_LSV/Kingway_LSV_introduction_ENG_0729AWF_v1.pdf) | 混合交通流、低预算 | 铺装路面、有 GPS | RTK GNSS | 成本与能力均衡 |
| [Bus](/reference-design/guidelines)（ITRI Bus / Bus ODD） | 固定路线接驳服务 | 铺装路面、有 GPS | RTK GNSS | 乘坐舒适、安全 |
| [RoboTaxi](https://chishengshih.github.io/autoware-documentation/latest/reference-design/LeoTaxi/ReferenceDesignforLeoTaxi/) | 点到点按需出行服务 | 铺装路面、有 GPS | RTK GNSS | 乘坐舒适、安全 |

### 4.1 参考概念设计指南速查

官方同时列出面向不同部署场景的概念配置（不是产品，而是指南/示例的设计取向）：

| 配置 / 指南 | 最适合 | 环境 | 定位 | 关键特征 |
|---|---|---|---|---|
| [LSA](https://autowarefoundation.github.io/LSA-reference-design-docs/main/) | 混合交通流、低预算 | 铺装路面、有 GPS | RTK GNSS | 成本与能力均衡 |
| [PoV](https://autowarefoundation.github.io/autoware.pov-reference-design-docs/main/) | 高速公路/私家车 | 铺装路面、有 GPS | RTK GNSS | 端到端机器学习管线（Vision 路线） |
| [Off-road](https://autowarefoundation.github.io/autoware.orv-reference-design-docs/main/) | 竞速、教育、研究 | 非铺装路面、有 GPS | 单一 GNSS | 无地图、AI 赋能；部分章节尚未完成 |
| Truck（planned） | 重型车辆 | 室外 | RTK GNSS | 规划中，暂无完整细节 |
| [RoboRacer](/reference-design/guidelines) | 竞速与教育 | 室内赛道 | 无（不依赖定位） | 使用 Autoware 的竞速机器人 |
| [Go-Kart](/reference-design/guidelines) | 竞速与开发 | 室外 | RTK GNSS | 使用 Autoware 的电动卡丁车 |
| [Delivery vehicle](/reference-design/guidelines) | 私有园区货运 | 私有园区 | GNSS/IMU | 对称车身、四轮转向/蟹行 |

## 5. 真实案例：LSA 校园配置

官方“Find your reference design”页面给出两个落地案例，帮助理解 LSA 校园配置在现实中如何组合：

<div class="rd-grid">
  <div class="rd-example" style="--rd-color:#3f2ee3">
    <span class="rd-pill">爱沙尼亚 · TalTech iseAuto</span>
    <h3>TalTech iseAuto 自动驾驶接驳车</h3>
    <p>塔林理工大学（Tallinn University of Technology）自动驾驶研究组的自动驾驶接驳车。在校园测试跑道上，研究人员与合作伙伴验证远程接管、V2X、网络安全与连接能力，并使用校园私有 5G 网络。</p>
    <ul>
      <li>平台：定制电动接驳车</li>
      <li>传感器：3D LiDAR、车规相机、GNSS/IMU</li>
      <li>连接：私有 5G 网络</li>
    </ul>
  </div>
  <div class="rd-example" style="--rd-color:#0891b2">
    <span class="rd-pill">美国 · NC A&T Aggie Auto</span>
    <h3>NC A&T Aggie Auto 校园接驳项目</h3>
    <p>北卡罗来纳农工州立大学的自动驾驶接驳车项目，曾开展为期一个月的公开试点，连接校园与格林斯伯勒市中心；两片区约 1 英里，车辆最高约 25 mph（40 km/h）。</p>
    <ul>
      <li>平台：GEM e6 电动车</li>
      <li>传感器：多传感器 LiDAR 套件、NovAtel 双天线 GNSS</li>
      <li>线控：AutonomouStuff PACMod</li>
    </ul>
  </div>
</div>

> 两个案例都来自 LSA 指南的校园配置：铺装路面、开放/半开放低速接驳、RTK GNSS 主导航、LiDAR 与相机辅助。它们说明“指南 + 参考硬件 + 集成与测试”如何组合成真实部署；不是让所有人照抄同一套车。

## 6. 选型速查表

| 问题 | 先看什么 | 产出 |
|---|---|---|
| 我的系统还在研发，没有明确指南 | 第 2 节 TRL + 第 3 节四问 | 选定 PoV / LSA / Off-road / Racing robots 与对应 ODD |
| 要横向比较平台 | 指南对比（R2）+ Meta/Tech 指标（R3） | 用 0–5 指标列对比表，别只看单一参数 |
| 要选传感器/ECU/线控 | [R3 参考硬件](/reference-design/metrics-hardware) + 指南的硬件配置章节 | 候选清单 + 需验证的 ROS 2 驱动/接口/性能 |
| 已选平台，要开始装软件 | [安装](/installation/) → [仿真](/simulation/) → [实车集成](/tutorials/integration/overview) | 可运行环境与集成验证 |
| 指南说“无图/AI/E2E” | R2 Off-road 说明与模型训练页 | 评估数据、算力与可解释性/验证方法，别当作成熟量产路线 |

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| Reference Design 就是一套固定硬件 BOM | 它是 Deployment Profile + Reference Software Stack；硬件选择可随车辆/ODD 调整，指南通常不强制车架 |
| TRL 数字指 Autoware 软件版本 | TRL 描述完整部署系统的技术成熟度；Autoware 2.0.0 是软件版本 |
| 不管 TRL 直接套生产平台 | TRL 7+ 可参考生产平台；TRL ≤6 应从设计指南开始，否则容易忽略 ODD 与验证 |
| 把所有“带 Autoware 的项目”都当 Reference Design | 只有满足部署画像 + 参考软件栈并被 Autoware Index 标记的条目才属于 Reference Design |
| Go-Kart 能在四问树里找到专属分支 | 官方明确 Go-Kart 是室外竞速/开发平台，主树没有分支；按目标直接选用 |
| Off-road 指南已经完整 | 官方说明该指南很多章节尚未写完，属于早期/方向性指南，别假设所有细节都可直接照搬 |
| 生产平台示例可以不经适配照抄 | 它们对应特定 ODD/环境/定位与法规条件；要按自己的场景重新做 ODD、兼容性与安全验证 |
| 把概念配置当已交付产品 | Truck 是 planned；Delivery vehicle（AW1）是概念原型，部分执行器/相机/GNSS/IMU 尚未选定 |

## 相关页面

- [首页总览](/)
- [教程总览与阅读地图](/tutorials/)
- [架构总览](/architecture/)
- [安装总览与路线选择](/installation/)
- [实车集成：总体流程与仓库](/tutorials/integration/overview)
- 本页：参考设计总览与选型
- [R2 参考设计指南与示例平台](/reference-design/guidelines)
- [R3 指标与参考硬件](/reference-design/metrics-hardware)
- [启动与运行架构](/architecture/launch-runtime)

## 原始文档引用

- <https://docs.autoware.org/main/reference-design/>
- <https://docs.autoware.org/main/reference-design/get-started/find-your-reference-design/>
- <https://docs.autoware.org/main/reference-design/get-started/build-examples/>
- <https://autowarefoundation.github.io/autoware.pov-reference-design-docs/main/>
- <https://autowarefoundation.github.io/LSA-reference-design-docs/main/>
- <https://autowarefoundation.github.io/autoware.orv-reference-design-docs/main/>

> 以上链接指向官方文档或独立参考设计指南；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
