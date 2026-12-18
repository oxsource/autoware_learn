---
title: 组件栈（下）：规划、控制、车辆接口
description: 规划、控制与车辆接口如何把目标轨迹变成可执行的控制指令。
---

# 组件栈（下）：规划、控制、车辆接口

> **一句话定位**：规划、控制与车辆接口如何把目标轨迹变成可执行的控制指令。

## 本节精要

- Planning 分为 mission / behavior / motion / validation 四层，输出轨迹与速度
- Control 通过 trajectory follower、shift decider、vehicle command gate 等生成控制指令
- Operation mode、MRM 与 checkers 负责故障安全与运行模式切换
- Vehicle interface 把控制指令转成线控信号，并回传车辆状态

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[架构总览（A1）](/architecture/)
- 前置：[组件栈（上）：传感、地图、定位、感知（A4）](/architecture/components-environment)

## 原始文档引用

- <https://docs.autoware.org/main/design/autoware-architecture-v1/components/planning/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/components/control/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/components/vehicle/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
