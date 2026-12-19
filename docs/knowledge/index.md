---
title: 知识图谱与六方向精要
description: Autoware 中文学习手册知识索引首页：覆盖 41 个页面节点的交互知识图谱，按方向筛选、搜索、拖拽缩放与跳转；六方向精要总结与必读页面入口。
---

# 知识图谱与六方向精要

> **一句话定位**：把 6 个官方方向与知识索引的 41 个页面节点连成一张可筛选、可搜索、可拖拽的知识图谱；再用六方向精要卡片快速回顾每个方向最该记住的要点与必读页面。

<div class="page-meta">
  <span>知识索引 · 5 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 说出知识图谱中节点、颜色、连线分别表示什么，以及它**不**表示什么。
- 用方向筛选、关键词搜索、悬停邻接高亮、拖拽/缩放/重置与点击跳转来定位要学的页面。
- 在手机或小屏上切换到列表视图，按方向浏览页面摘要。
- 用六方向精要卡片回顾每个方向 3–5 条核心要点，并找到必读页面。
- 规划自己的学习顺序：先建立全景，再按目标方向深入，最后用页面内的“本节精要”和官方引用核对事实。

## 本节精要

- 图谱覆盖 **41 个规划页面节点**：首页 1 + 架构设计 7 + 安装 6 + 仿真 8 + 教程 8 + 参考设计 3 + 数据集 3 + 知识索引 5；节点按方向分列着色。
- **连线表示学习前置依赖**（例如读接口设计前先看架构总览与组件栈），它不是 Autoware 软件架构依赖图；软件真实依赖看 [架构总览](/architecture/) 与 [核心概念与仓库模型](/architecture/concepts-repos)。
- 交互能力：方向筛选、关键词搜索、悬停/聚焦显示节点摘要、拖拽节点或空白平移、滚轮/按钮缩放、重置视图；手机端默认列表视图，可随时切回图谱视图。
- 41 个规划页面节点现已全部发布：图谱中所有节点均可点击跳转；`KnowledgeGraph` 仍保留基于 `published.ts` 的未发布节点禁用能力，未来扩展时可直接复用。
- 图谱下方是**六方向精要**：每个方向给出 4 条核心要点 + 必读页面链接。它们是从各页“本节精要”抽出的复习线索，具体细节、命令与版本事实仍以各页正文和官方引用为准。
- 推荐用法：第一次用图谱看全景与前置关系 → 用精要卡片做复习 → 点进必读页面读正文与常见误区 → 需要原始依据时打开页末官方链接。

## 1. 交互知识图谱

<KnowledgeGraph />

> 说明：节点按方向着色（列内从上到下为页面顺序），悬停或键盘聚焦节点会高亮相邻依赖并显示摘要与前置/后续节点；手机端默认显示列表视图，也可切换图谱视图并拖动/缩放。

### 1.1 怎么读这张图

| 元素 | 含义 | 使用建议 |
|---|---|---|
| 节点 | 一个页面（编号如 A1、S2、T5、R1、D2、K1） | 点击已发布节点打开页面；也可在列表视图看摘要 |
| 颜色 / 列 | 页面所属方向：架构、安装、仿真、教程、参考设计、数据集、知识索引 | 用顶部方向 chip 只看某一方向，快速了解该方向页面构成 |
| 连线 | 学习前置关系（由前置页面指向后续页面） | 悬停节点看邻接高亮；不熟悉先修页面时先补前置 |
| 发布集 / 待发布 | 未列入发布集的页面显示虚线“待发布” | 当前 41 个规划页面均已发布；未来未发布节点会被禁用，不影响已发布页面学习 |
| 搜索框 | 匹配页面编号、中英文标题、摘要与路径 | 输入 `Lanelet2`、`AWSIM`、`MRM`、`Docker` 等快速定位 |

### 1.2 两条注意

- 图谱节点顺序是**学习组织顺序**，不是 Autoware 官方仓库/组件依赖顺序；例如安装页放在架构页之后是为了先建立心智模型，不代表安装依赖架构文档。
- 知识索引自身也作为节点出现（K1–K5），它们的前置关系帮助你把“复习/查漏”放到学完主要内容之后。

## 2. 六方向精要

<div class="rd-grid three">
  <div class="rd-card" style="--rd-color:#3f2ee3">
    <span class="rd-pill">一、架构设计 · 7 页</span>
    <h3>先看全景：如何拆分模块、组织仓库与定义接口</h3>
    <ul>
      <li><code>microautonomy</code>：用可替换的小组件组合不同车辆与场景，而不是固定单体。</li>
      <li>仓库模型：<strong>Core</strong> 是质量基线，<strong>Universe</strong> 依赖 Core，<strong>Index</strong> 是社区扩展注册表。</li>
      <li>架构 1.0 用七栈描述组件；架构 2.0 引入 Generator–Selector，但 Selector 在 2.0.0 尚未启用。</li>
      <li>接口分三类：AD API、组件接口、局部接口；通信方式映射到 ROS 2 Service 与 Topic。</li>
    </ul>
    <p><strong>必读：</strong><a href="../architecture/">架构总览</a> · <a href="../architecture/concepts-repos">核心概念与仓库模型</a> · <a href="../architecture/interfaces">接口设计</a> · <a href="../architecture/architecture-v2">架构 2.0</a></p>
  </div>
  <div class="rd-card" style="--rd-color:#0284c7">
    <span class="rd-pill">二、安装 · 6 页</span>
    <h3>先确认平台，再选 Docker、源码或 Core，最后准备数据与模型</h3>
    <ul>
      <li>支持 Ubuntu 22.04 + ROS 2 Humble 与 Ubuntu 24.04 + ROS 2 Jazzy（amd64/arm64）。</li>
      <li>Docker 最快跑通完整 Universe；源码适合定制环境；Core 只含质量基线包。</li>
      <li>数据与模型默认放在 <code>~/autoware_data</code>，2.0.0 的模型按变体目录组织。</li>
      <li>网络、DDS/CycloneDDS、Zenoh 与相关工具在开发者设置中按需配置。</li>
    </ul>
    <p><strong>必读：</strong><a href="../installation/">安装总览</a> · <a href="../installation/docker">Docker 安装</a> · <a href="../installation/artifacts">地图、模型与数据准备</a> · <a href="../installation/source">源码安装</a></p>
  </div>
  <div class="rd-card" style="--rd-color:#0d9488">
    <span class="rd-pill">三、仿真 · 8 页</span>
    <h3>先跑规划仿真，再按需要进入回放、数字孪生或场景评测</h3>
    <ul>
      <li>四类仿真：规划仿真、Rosbag 回放、数字孪生、场景仿真/评测。</li>
      <li>规划仿真主流程：启动 → 初始位姿（P）→ 目标位姿（G）→ 起步（Auto 或服务调用）。</li>
      <li>Rosbag 回放用 <code>logging_simulator</code>；AWSIM 用 <code>e2e_simulator</code> 与 <code>awsim_sensor_kit</code>。</li>
      <li>常见坑：<code>$HOME</code> 不能写成 <code>~</code>；默认限速约 15 km/h；回放注意时间戳与图像数据。</li>
    </ul>
    <p><strong>必读：</strong><a href="../simulation/">仿真总览与选型</a> · <a href="../simulation/planning/lane-driving">规划仿真主流程</a> · <a href="../simulation/rosbag-replay">Rosbag 回放</a> · <a href="../simulation/awsim">AWSIM</a></p>
  </div>
  <div class="rd-card" style="--rd-color:#d97706">
    <span class="rd-pill">四、教程 · 8 页</span>
    <h3>从仿真到实车：按 8 步主线集成，模型训练与调试按需选读</h3>
    <ul>
      <li>实车集成 8 步：建仓库 → 车辆/传感模型 → 车辆接口 → 建图 → 启动 → 调参评测 → AWSIM → 传感器。</li>
      <li>车辆/传感模型要完成几何描述与内外参标定，再由 launch 参数挂载；2.0.0 不用 <code>individual_params</code>。</li>
      <li><code>vehicle_interface</code> 负责接收控制命令驱动底盘，并回报车辆状态。</li>
      <li>建图需同时准备 PCD 点云、Lanelet2 矢量地图与投影信息；训练模型转 ONNX 后部署到 <code>ml_models</code> 变体目录。</li>
    </ul>
    <p><strong>必读：</strong><a href="../tutorials/">教程总览</a> · <a href="../tutorials/integration/overview">总体流程与仓库</a> · <a href="../tutorials/integration/maps">建图与地图</a> · <a href="../tutorials/integration/launch-tuning">启动、调参与评测</a> · <a href="../tutorials/ml-models">模型训练与部署</a></p>
  </div>
  <div class="rd-card" style="--rd-color:#db2777">
    <span class="rd-pill">五、参考设计 · 3 页</span>
    <h3>用四问决策树找到适合你的设计指南、示例平台与参考硬件</h3>
    <ul>
      <li>Reference Design = Deployment Profile + Reference Software Stack。</li>
      <li>决策树四问：技术成熟度（TRL）→ 环境 → 位置 → 车辆尺寸。</li>
      <li>指南：PoV、LSA、Off-road、Racing robots（RoboRacer / GoKart）及示例平台。</li>
      <li>Meta-info / Tech-info 用 0–5 分指标横向比较平台与方案（描述符，不是质量排名）。</li>
    </ul>
    <p><strong>必读：</strong><a href="../reference-design/">参考设计总览与选型</a> · <a href="../reference-design/guidelines">指南与示例平台</a> · <a href="../reference-design/metrics-hardware">指标与参考硬件</a></p>
  </div>
  <div class="rd-card" style="--rd-color:#7c3aed">
    <span class="rd-pill">六、数据集 · 3 页</span>
    <h3>下载官方合作数据集，回放验证，并在共享前做好匿名化</h3>
    <ul>
      <li>官方数据集：Istanbul Open Dataset、Bus-ODD（ISUZU）、AutoCore.ai。</li>
      <li>Istanbul 用 Google Drive；Bus-ODD 用 AWS CLI（约 10.9 GB）；AutoCore.ai 约 553 MB。</li>
      <li>Bus-ODD 的 Applanix 原始消息需要先构建并 source <code>applanix_msgs</code>。</li>
      <li>共享数据前可用 <code>autoware_rosbag2_anonymizer</code> 匿名化图像中的隐私目标。</li>
    </ul>
    <p><strong>必读：</strong><a href="../datasets/">数据集总览</a> · <a href="../datasets/catalog">数据集详解与下载</a> · <a href="../datasets/anonymization">数据匿名化与共享</a></p>
  </div>
</div>

## 3. 全站页面索引

按方向或关键词筛选全部 41 个页面，查看每页摘要与前置页面；适合知道关键词但不确定在哪一页时快速跳转。

<PageIndex />

## 4. 用图谱规划学习

| 你的状态 | 建议动作 | 过关检查点 |
|---|---|---|
| 完全新手，不知道从哪开始 | 先去首页看 4 条学习路线摘要，或从图谱的架构列开始点 [架构总览](/architecture/) | 能说出六个方向各自解决什么问题 |
| 想尽快让车跑起来 | 选安装（Docker）→ 仿真（规划仿真主流程）→ 教程（总体流程） | 能在规划仿真里用 P/G/Auto 让车动起来 |
| 准备做架构/二次开发 | 按图谱连线顺序读架构 7 页与安装设置/仿真入口 | 能画出七栈数据流与 Core/Universe/Index 关系 |
| 准备实车集成 | 教程 8 页为主线，遇到地图/标定/接口问题回查对应页 | 能说清 8 步交付物与过关检查点（用 T1 管线组件自测） |
| 要选型/写方案 | 参考设计 R1 → R2 → R3，配合决策树与指标卡 | 能用四问定位到一份指南并列出候选硬件与指标 |
| 要用真实数据/模型 | 数据集 D1 → D2/D3；模型 T7 → 安装 I5 | 能下载一套数据、核对 topic 并知道如何匿名化共享 |

> 图谱只表达学习关系与阅读顺序；具体版本事实、命令、参数与限制，始终以对应页面正文和页末官方引用为准。发现页面内容与官方不一致时，以官方文档为准并欢迎反馈修正。

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 把图谱连线当 Autoware 软件架构依赖 | 连线是学习前置关系；软件依赖看 A1/A2 与官方架构文档 |
| 以为任何规划节点都能点击 | 当前 41 个规划页面均已发布、全部可点击；未来新增未发布页面会以虚线“待发布”禁用跳转 |
| 把六方向精要当完整知识 | 精要是复习线索；命令、参数、版本与边界条件在正文与官方引用里 |
| 在手机上只看图谱硬拖 | 手机默认列表视图，也支持切换图谱；列表按方向分组显示摘要，更易读 |
| 一次想读完 41 页 | 先按目标和前置关系选一条路径，边读边做页面里的操作与检查点 |
| 把知识索引当官方目录 | 本站是学习整理，页面编号（A1/S2/T5 等）是本站组织方式，不是官方编号 |
| 忽略页面内的常见误区 | 每页的误区表专门记录高频坑（如 `$HOME`、`individual_params`、CPU/GPU 模式），复习时优先看 |

## 相关页面

- [首页总览](/)
- 本页：知识图谱与六方向精要
- [K2 学习路线](/knowledge/roadmap)
- [K3 官方文档全景索引](/knowledge/official-index)
- [K4 术语速查表](/knowledge/glossary)
- [K5 命令与场景速查卡](/knowledge/cheatsheet)
- [架构总览](/architecture/)
- [安装总览与路线选择](/installation/)
- [仿真总览与选型](/simulation/)
- [教程总览与阅读地图](/tutorials/)
- [参考设计总览与选型](/reference-design/)
- [数据集总览与使用方式](/datasets/)
- [架构设计：接口设计](/architecture/interfaces)
- [T8 开发与调试技巧](/tutorials/dev-debug)

## 原始文档引用

- <https://docs.autoware.org/main/>
- <https://docs.autoware.org/main/design/>
- <https://docs.autoware.org/main/installation/>
- <https://docs.autoware.org/main/simulation/>
- <https://docs.autoware.org/main/tutorials/>
- <https://docs.autoware.org/main/reference-design/>
- <https://docs.autoware.org/main/datasets/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
