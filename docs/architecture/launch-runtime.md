---
title: 启动与运行架构
description: autoware_launch 如何按启动配置、车辆/传感器模型与地图装配出运行系统。
---

# 启动与运行架构

> **一句话定位**：autoware_launch 如何按启动配置、车辆/传感器模型与地图装配出运行系统。

## 本节精要

- autoware_launch 提供 planning_simulator、logging_simulator、e2e_simulator 三类启动配置
- 通过 vehicle_model、sensor_model、map_path 等参数装配对应车辆、传感器与地图包
- 数据目录示例：~/autoware_data/maps/sample-map-planning；模型与其余数据位于 ~/autoware_data
- 节点图可用 ros2_graph / rqt 查看；启动前务必 source 对应工作空间

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[架构总览（A1）](/architecture/)
- 前置：[接口设计（A6）](/architecture/interfaces)

## 原始文档引用

- <https://docs.autoware.org/main/design/autoware-architecture-v1/node-diagram/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/launch-autoware/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
