---
title: 架构总览
description: Autoware 2.0.0 的分层全景：microautonomy、Core/Universe/Index 仓库模型、七栈与规划生成器/选择器。
---

# 架构总览

> **一句话定位**：Autoware 2.0.0 的分层全景：microautonomy、Core/Universe/Index 仓库模型、七栈与规划生成器/选择器。

## 本节精要

- Autoware 以 microautonomy 为理念：按需组合组件，而非固定单体
- 仓库分层：Core（质量基线）← Universe（社区扩展）← Index（扩展注册表）
- 架构 1.0 以七栈描述组件；架构 2.0 引入 Generator–Selector，Selector 在 2.0.0 尚未启用
- 后续架构、安装、仿真与教程页面都建立在本页的全景之上

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 七栈速览（交互）

<ArchLayers />

## 相关页面

- 前置：[首页总览（H1）](/)
- 后续：[核心概念与仓库模型（A2）](/architecture/concepts-repos)
- 后续：[架构 2.0：生成器—选择器（A3）](/architecture/architecture-v2)
- 后续：[组件栈（上）：传感、地图、定位、感知（A4）](/architecture/components-environment)
- 后续：[组件栈（下）：规划、控制、车辆接口（A5）](/architecture/components-planning)
- 后续：[接口设计（A6）](/architecture/interfaces)
- 后续：[启动与运行架构（A7）](/architecture/launch-runtime)
- 后续：[参考设计总览与选型（R1）](/reference-design/)

## 原始文档引用

- <https://docs.autoware.org/main/design/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/>
- <https://docs.autoware.org/main/design/autoware-architecture-v2/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
