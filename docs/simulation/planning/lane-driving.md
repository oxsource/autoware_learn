---
title: 规划仿真：车道行驶主流程
description: 从启动 planning simulator 到设置初始/目标位姿并起步的四步主流程。
---

# 规划仿真：车道行驶主流程

> **一句话定位**：从启动 planning simulator 到设置初始/目标位姿并起步的四步主流程。

## 本节精要

- 启动前 source ~/autoware/install/setup.bash；地图路径使用 $HOME 而不是 ~
- 启动 planning_simulator.launch.xml，搭配 sample_vehicle、sample_sensor_kit 与 sample-map-planning
- 四步：启动 → P 键设初始位姿 → G 键设目标位姿 → Auto 按钮或 /api/operation_mode/change_to_autonomous 服务起步
- 默认场景最高速度约 15 km/h；需要更高速度时按调参说明修改规划参数

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[仿真总览与选型（S1）](/simulation/)
- 前置：[地图、模型与数据准备（I5）](/installation/artifacts)
- 后续：[规划仿真：基础场景（S3）](/simulation/planning/basic-scenarios)
- 后续：[规划仿真：进阶场景（S4）](/simulation/planning/advanced-scenarios)
- 后续：[场景仿真与评测（延伸）（S8）](/simulation/scenario-eval)

## 原始文档引用

- <https://docs.autoware.org/main/simulation/planning-simulation/lane-driving/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
