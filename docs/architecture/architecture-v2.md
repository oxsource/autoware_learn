---
title: 架构 2.0：生成器—选择器
description: 从固定管线走向「生成器产生候选轨迹、选择器评估挑选」的架构 2.0 数据流。
---

# 架构 2.0：生成器—选择器

> **一句话定位**：从固定管线走向「生成器产生候选轨迹、选择器评估挑选」的架构 2.0 数据流。

## 本节精要

- 固定管线通过 planning_setting 选择单一生成器，例如 rule_based 或 diffusion_planner
- Generator 输出候选轨迹，Selector 负责评估挑选，但 Autoware 2.0.0 的 Selector 尚未运行
- 2.0.0 集成 Diffusion Planner、tensorrt_vad / Vision Pilot 等 AI 模型与组件
- 学习时先分清“已启用”与“路线图规划”，避免把 2.0 规划能力误当成现状

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[架构总览（A1）](/architecture/)
- 前置：[核心概念与仓库模型（A2）](/architecture/concepts-repos)

## 原始文档引用

- <https://docs.autoware.org/main/design/autoware-architecture-v2/>
- <https://docs.autoware.org/main/design/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
