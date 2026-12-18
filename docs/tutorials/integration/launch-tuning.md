---
title: 实车集成：启动、调参与评测
description: 按模块启动 Autoware，定位瓶颈并调参，最后用指标评测控制与实时性能。
---

# 实车集成：启动、调参与评测

> **一句话定位**：按模块启动 Autoware，定位瓶颈并调参，最后用指标评测控制与实时性能。

## 本节精要

- launch-autoware 按模块组织：sensing / map / localization / perception / planning / control / vehicle / system
- 启动后分模块验证：地图加载 → 定位 → 感知 → 规划 → 控制 → 车辆接口
- 调参重点：定位、感知、规划；性能评测关注控制器性能与实时性/时延
- 减少启动延迟需检查启动顺序与等待项；后续还要接入 AWSIM 与相机等传感器

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[实车集成：车辆/传感器模型与标定（T3）](/tutorials/integration/vehicle-sensor)
- 前置：[实车集成：车辆接口（T4）](/tutorials/integration/vehicle-interface)
- 前置：[实车集成：建图与地图（T5）](/tutorials/integration/maps)

## 原始文档引用

- <https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/tuning-parameters-and-performance/tuning-parameters/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/tuning-parameters-and-performance/evaluation/evaluating-controller-performance/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/tuning-parameters-and-performance/evaluation/evaluating-real-time-performance/>
- <https://docs.autoware.org/main/tutorials/others/reducing-start-delays/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
