---
title: 组件栈（上）：传感、地图、定位、感知
description: 传感、地图、定位与感知四个前端组件的输入、输出和关键数据。
---

# 组件栈（上）：传感、地图、定位、感知

> **一句话定位**：传感、地图、定位与感知四个前端组件的输入、输出和关键数据。

## 本节精要

- Sensing 接收 LiDAR、相机、雷达与 GNSS/INS 等原始数据并输出标准化消息
- Map 加载 Lanelet2 矢量地图、PCD 点云与投影信息，供定位与规划使用
- Localization 组合 GNSS/INS、LiDAR/相机匹配与 EKF 输出车辆位姿与 twist
- Perception 输出目标识别、障碍物分割与红绿灯状态等供规划使用

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[架构总览（A1）](/architecture/)
- 后续：[组件栈（下）：规划、控制、车辆接口（A5）](/architecture/components-planning)

## 原始文档引用

- <https://docs.autoware.org/main/design/autoware-architecture-v1/components/sensing/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/components/map/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/components/localization/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/components/perception/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
