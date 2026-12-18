---
title: Rosbag 回放仿真
description: 用真实采集的 rosbag 驱动 Autoware：准备地图与 bag，启动 logging simulator 并回放。
---

# Rosbag 回放仿真

> **一句话定位**：用真实采集的 rosbag 驱动 Autoware：准备地图与 bag，启动 logging simulator 并回放。

## 本节精要

- 准备与 bag 匹配的样例地图，并确认 bag 内容与时间戳
- 启动 logging_simulator.launch.xml，再用 `ros2 bag play <bag> -r 0.2` 回放（速率可调）
- 在 RViz 的 Views 面板把 Target Frame 从 viewer 改为 base_link 以聚焦自车，并可切换 Third Person Follower 视角
- 注意样例 bag 不含图像数据，红绿灯识别无法测试且检测精度会下降；出现时间戳警告属正常现象

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[仿真总览与选型（S1）](/simulation/)
- 前置：[地图、模型与数据准备（I5）](/installation/artifacts)
- 后续：[数据集总览与使用方式（D1）](/datasets/)

## 原始文档引用

- <https://docs.autoware.org/main/simulation/rosbag-replay-simulation/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
