---
title: 实车集成：建图与地图
description: 准备点云地图、Lanelet2 矢量地图与投影信息：制作流程、工具与 SLAM 方案选择。
---

# 实车集成：建图与地图

> **一句话定位**：准备点云地图、Lanelet2 矢量地图与投影信息：制作流程、工具与 SLAM 方案选择。

## 本节精要

- Autoware 需要点云地图（PCD）、矢量地图（Lanelet2 .osm）与投影信息
- 点云地图可用 SLAM 工具制作；矢量地图可用 Vector Map Builder 或 Lanelet2 工具编辑
- Lanelet2 元素含 lane、lanelet、regulatory element，以及停止线、人行横道、红绿灯、检测区域、减速带等
- SLAM 方案按场景比较（如 FAST-LIO、LIO-SAM、SC 系列）；UTM→MGRS 转换与点云预处理是常见步骤

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[实车集成：总体流程与仓库（T2）](/tutorials/integration/overview)
- 后续：[实车集成：启动、调参与评测（T6）](/tutorials/integration/launch-tuning)

## 原始文档引用

- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/creating-vector-map/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/open-source-slam/slam-comparison/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/converting-utm-to-mgrs-map/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-maps/pointcloud-map-pre-processing/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
