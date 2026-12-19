---
title: 官方文档全景索引
description: Autoware 官方文档全景映射：OfficialIndex 筛选表把 6 个官方方向与 Home / Contributing / Community 映射到官方 URL、必掌握要点、本站页面与优先级（必读/选读/查阅）。
---

# 官方文档全景索引

> **一句话定位**：一张可筛选的官方—本站映射表：按官方方向（Design、Installation、Simulation、Tutorials、Reference Design、Datasets）与 Home / Contributing / Community 查找原始位置，同时知道该栏目要点、对应本站页面和阅读优先级。

<div class="page-meta">
  <span>知识索引 · 5 页</span>
  <span>Autoware 2.0.0</span>
  <span>文档核对：2026-12-18</span>
</div>

## 学习目标

读完本页，你应该能够：

- 用官方方向、优先级（必读/选读/查阅）与关键词筛选映射表，快速定位某个主题的官方原文。
- 说出官方文档 9 个入口（6 个方向 + Home / Contributing / Community）各自覆盖什么，以及哪些内容本站没有展开。
- 根据“必掌握要点”判断自己是否理解了该栏目的核心，而不是只收藏链接。
- 从映射表跳到对应本站页面学习中文整理，再回到官方 URL 核对版本、命令和最新变更。
- 知道映射表的优先级只是学习建议，不是官方重要度排名；遇到差异以官方原文为准。

## 本节精要

- 映射表当前收录 **33 条**官方入口（随官方文档更新可继续补充）；筛选维度：**官方方向**、**优先级**、**关键词**（匹配栏目、URL、要点与对应页面）。
- 覆盖 **6 个官方方向**：Design、Installation、Simulation、Tutorials、Reference Design、Datasets；另含 **Home**、**Contributing**、**Community** 三类入口。
- 每条记录含：官方栏目/URL、必掌握要点、对应本站页面（可点击）、优先级。
- **优先级含义（本站学习建议）**：
  - **必读**：构建完整心智模型或完成上手必须掌握的主干（如设计总览/概念、安装总览/Docker、仿真总览、教程总览、Reference Design 决策树、Datasets 总览）。
  - **选读**：按目标方向深入时再读（如架构 2.0、源码安装、Rosbag/数字孪生、模型训练、匿名化、参考设计总览）。
  - **查阅**：需要时定位原文/查细节（如 Core 安装、Index、节点图、scenario simulation、metrics/参考硬件、Contributing、Community）。
- **本站未展开的内容**：Contributing（编码/测试/文档/讨论/许可规范）与 Community（支持渠道、活动等）仅给官方入口，避免把社区流程误当技术教程；需要贡献前直接读官方原文。
- 映射是学习导航，不是官方文档目录的镜像；栏目结构、URL 与内容会随官方更新，遇到差异以 `docs.autoware.org` 为准。

## 1. 官方—本站映射表

<OfficialIndex />

> 表内官方链接在新标签页打开；对应本站页面均为已发布页面（当前共 33 条映射：必读 14、选读 8、查阅 11）。若发现某条官方 URL 失效或内容已迁移，以官方文档首页导航为准。

### 1.1 筛选用法

| 你想做什么 | 筛选方式 | 示例 |
|---|---|---|
| 补一个方向的官方原貌 | 点方向 chip，如 `Design` / `Installation` | 看 Installation 下 Docker/Source/Core/Index 四条入口，核对本站 I1–I6 |
| 只学主干，先不看边角 | 优先级选 `必读` | 得到全部 14 条必读主干入口；按对应本站页面顺序学习 |
| 查一个具体词/命令来源 | 搜索框输入 `Lanelet2`、`AWSIM`、`applanix`（或中文关键词） | 定位官方栏目与对应本站页面，再读原文 |
| 准备给 Autoware 贡献 | 方向选 `Contributing` 或 `Community`，或搜索 `PR` / `support` | 直达官方贡献/支持入口 |
| 核对版本相关事实 | 方向选对应方向 + 打开官方 URL | 以官方原文与 Autoware 2.0.0 发布信息为准 |

### 1.2 九个官方入口分别是什么

| 官方入口 | 覆盖内容 | 本站对应（示例） | 阅读建议 |
|---|---|---|---|
| **Home** | 官方文档总入口、Autoware 2.0 发布说明与全站导航 | 首页、安装总览 | 第一次访问先看官方首页确认版本 |
| **Design** | 架构原则、概念、v1 七栈组件、v2 Generator–Selector、接口、仓库与节点图 | A1–A7 | 先读 Design 总览/概念/接口；组件与节点图按需查阅 |
| **Installation** | 平台/硬件要求、Docker/源码/Core 安装、Autoware Index、开发者设置与工具 | I1–I6 | Docker 先跑通；源码/Index/Core 按需 |
| **Simulation** | 规划仿真、Rosbag 回放、数字孪生、场景仿真与评测 | S1–S8 | 规划仿真主干必读；回放/AWSIM/场景评测按目标选读 |
| **Tutorials** | 实车集成 8 步、模型训练与部署、开发/调试/评测短文 | T1–T8 | 实车集成主线必读；模型与 Others 按需 |
| **Reference Design** | 参考设计定义与四问决策树、指南/示例平台、指标与参考硬件 | R1–R3 | 先决策树；选型时再读指标与硬件 |
| **Datasets** | Istanbul、Bus-ODD、AutoCore.ai 与匿名化工具 | D1–D3 | 需要真实数据时读；注意下载/消息依赖与来源条款 |
| **Contributing** | 编码/测试/文档/讨论/PR 规范与许可 | （无专门页面） | 准备贡献或提交 PR 前直接读官方原文 |
| **Community** | 支持渠道、社区活动、文档指南等 | （无专门页面） | 遇到问题/想参与社区时查阅官方原文 |

## 2. 怎么用这张表高效查漏

1. **先看方向计数**：某个方向条目多，说明官方在该方向拆得细（如 Design、Installation、Simulation、Tutorials）；如果你只学过本站的一页，可能还有官方栏目没覆盖到。
2. **再用“必掌握要点”对照自己**：能用自己的话解释要点，才算掌握该栏目核心；解释不了就点“对应本站页面”补课，再回官方原文。
3. **最后核对官方原文**：本站是学习整理，版本事实（2.0.0、0.53.x、文件路径、参数默认值）以官方基线为准；官方更新后优先看官方链接。
4. **找不到时换关键词**：搜索同时匹配英文栏目名、官方 URL、要点与页面名；也可以回 [K1 知识图谱](/knowledge/) 用页面摘要定位。

### 2.1 本站与官方文档的关系

- 本站只做中文学习整理：每页保留“一句话定位/本节精要/正文/常见误区/官方引用”，**不替代官方文档**。
- 官方文档是持续更新的工程文档；本站基于冻结基线整理（`autoware-documentation` `main` @ `61389ad`，对应 Autoware 2.0.0），差异处请以官方为准。
- Contributing 与 Community 两类入口没有对应中文页，原因是它们不是使用 Autoware 的技术前置；但如果你要报告文档/代码问题或参与社区，请直接阅读官方规范。

## 常见误区与常见坑

| 误区 / 坑 | 正确理解 |
|---|---|
| 把优先级当官方重要度排名 | 必读/选读/查阅是本站按学习路径给出的建议；官方栏目本身没有这个分级 |
| 只看本站页面，从不打开官方 URL | 本站是学习整理且基于固定基线；检查版本更新、最新命令与完整表格要回官方原文 |
| 认为映射表覆盖了官方所有页面 | 映射表按主题聚合栏目入口（33 条），不是官方 sitemap 的逐页镜像 |
| 直接点 Contributing/Community 找安装教程 | 这两类分别是贡献规范与社区支持入口；使用/安装看 Installation、Simulation、Tutorials |
| 忽略官方 URL 的末尾路径 | 官方页面迁移后旧链接可能失效；从 `docs.autoware.org/main/` 导航确认最新路径 |
| 把本站页面编号当官方编号 | A1、I2、K3 是本站组织编号；官方没有对应编号 |
| 发现与官方不一致仍按本站操作 | 以官方为主，并把差异反馈给本站维护者修正 |

## 相关页面

- [首页总览](/)
- [K1 知识图谱与六方向精要](/knowledge/)
- [K2 学习路线](/knowledge/roadmap)
- 本页：官方文档全景索引
- [K4 术语速查表](/knowledge/glossary)
- [K5 命令与场景速查卡](/knowledge/cheatsheet)
- [安装总览与路线选择](/installation/)
- [架构总览](/architecture/)
- [教程总览与阅读地图](/tutorials/)
- [参考设计总览与选型](/reference-design/)
- [数据集总览与使用方式](/datasets/)

## 原始文档引用

- <https://docs.autoware.org/main/>
- <https://docs.autoware.org/main/design/>
- <https://docs.autoware.org/main/installation/>
- <https://docs.autoware.org/main/simulation/>
- <https://docs.autoware.org/main/tutorials/>
- <https://docs.autoware.org/main/reference-design/>
- <https://docs.autoware.org/main/datasets/>
- <https://docs.autoware.org/main/contributing/>
- <https://docs.autoware.org/main/community/support/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
