---
title: CLI 与 Autoware Launch GUI
description: 用命令行或 Launch GUI 管理三类启动配置、Profile 与常用参数。
---

# CLI 与 Autoware Launch GUI

> **一句话定位**：用命令行或 Launch GUI 管理三类启动配置、Profile 与常用参数。

## 本节精要

- 分清 planning_simulator、logging_simulator、e2e_simulator 三种 launch 配置的用途
- Autoware Launch GUI 可启动车道行驶/logging 仿真并监控运行状态
- 通过 Profile 切换参数配置；常见参数 map_path、vehicle_model、sensor_model 需与场景一致
- 修改参数后重启对应 launch，并用 RViz 与 AutowareStatePanel 验证

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[仿真总览与选型（S1）](/simulation/)

## 原始文档引用

- <https://docs.autoware.org/main/simulation/planning-simulation/using-launch-gui/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
