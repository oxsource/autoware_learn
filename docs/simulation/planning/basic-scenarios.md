---
title: 规划仿真：基础场景
description: 在车道行驶主流程之上，通过不同初始/目标位姿体验泊车、靠边与变道。
---

# 规划仿真：基础场景

> **一句话定位**：在车道行驶主流程之上，通过不同初始/目标位姿体验泊车、靠边与变道。

## 本节精要

- 泊车：在停车场设置目标位姿，LaneDriving 进入停车场后切换到 Parking，自由空间规划倒车入库
- 靠边驶出 / 靠边停车：由 start planner / goal planner 规划从路肩汇入或驶向路肩的路径
- 变道：使用 Nishishinjuku 地图，在相邻车道设置初始位姿与目标位姿后按 Auto 触发 lane change
- 各场景共用 planning simulator 启动流程；泊车、靠边用 sample map，变道与后续人行横道需 Nishishinjuku 地图

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[规划仿真：车道行驶主流程（S2）](/simulation/planning/lane-driving)

## 原始文档引用

- <https://docs.autoware.org/main/simulation/planning-simulation/parking/>
- <https://docs.autoware.org/main/simulation/planning-simulation/pull-over-out/>
- <https://docs.autoware.org/main/simulation/planning-simulation/lane-change/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
