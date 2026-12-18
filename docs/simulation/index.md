---
title: 仿真总览与选型
description: 先分清四类仿真各自验证什么，再选择规划仿真、回放、数字孪生或场景评测。
---

# 仿真总览与选型

> **一句话定位**：先分清四类仿真各自验证什么，再选择规划仿真、回放、数字孪生或场景评测。

## 本节精要

- 四类仿真：规划仿真（planning simulator）、Rosbag 回放、数字孪生（AWSIM 等）、场景仿真/评测
- 规划仿真验证规划控制逻辑；数字孪生验证端到端传感器；Rosbag 回放复现真实数据；场景仿真用于标准化评测
- 三类常用 launch：planning_simulator.launch.xml、logging_simulator.launch.xml、e2e_simulator.launch.xml
- 按目标选择：先跑规划仿真，再按需进入回放、场景评测或数字孪生

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[安装总览与路线选择（I1）](/installation/)
- 前置：[地图、模型与数据准备（I5）](/installation/artifacts)
- 后续：[规划仿真：车道行驶主流程（S2）](/simulation/planning/lane-driving)
- 后续：[CLI 与 Autoware Launch GUI（S5）](/simulation/launch-gui)
- 后续：[Rosbag 回放仿真（S6）](/simulation/rosbag-replay)
- 后续：[数字孪生仿真：AWSIM（S7）](/simulation/awsim)
- 后续：[场景仿真与评测（延伸）（S8）](/simulation/scenario-eval)
- 后续：[教程总览与阅读地图（T1）](/tutorials/)

## 原始文档引用

- <https://docs.autoware.org/main/simulation/>
- <https://docs.autoware.org/main/simulation/planning-simulation/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
