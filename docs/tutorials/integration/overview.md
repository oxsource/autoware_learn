---
title: 实车集成：总体流程与仓库
description: 实车集成第 1 步：准备硬件、创建 Autoware 元仓库并适配自己的车辆/传感器 launch。
---

# 实车集成：总体流程与仓库

> **一句话定位**：实车集成第 1 步：准备硬件、创建 Autoware 元仓库并适配自己的车辆/传感器 launch。

## 本节精要

- 前置硬件：满足安装要求的车载计算机 + 线控接口 + LiDAR（IMU、相机、GNSS 可选）
- 创建自己的 Autoware 元仓库，并准备 YOUR_VEHICLE_launch / YOUR_SENSOR_KIT_launch 等描述包
- Autoware 2.0.0 中 sample vehicle/sensor kit 位于 autoware_launch 仓库；复制示例后适配你的 fork
- 更新 repositories/autoware.repos 指向你的 fork，并先验证 planning simulator 能加载你的车辆与传感包

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[教程总览与阅读地图（T1）](/tutorials/)
- 后续：[实车集成：车辆/传感器模型与标定（T3）](/tutorials/integration/vehicle-sensor)
- 后续：[实车集成：车辆接口（T4）](/tutorials/integration/vehicle-interface)
- 后续：[实车集成：建图与地图（T5）](/tutorials/integration/maps)

## 原始文档引用

- <https://docs.autoware.org/main/tutorials/integrating-autoware/overview/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-your-autoware-repositories/creating-autoware-repositories/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
