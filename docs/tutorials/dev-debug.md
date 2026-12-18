---
title: 开发与调试技巧
description: 开发、调试与评测常用技巧：自定义消息、colcon/ccache、调试工具、无 CUDA 运行等。
---

# 开发与调试技巧

> **一句话定位**：开发、调试与评测常用技巧：自定义消息、colcon/ccache、调试工具、无 CUDA 运行等。

## 本节精要

- 开发：添加自定义 ROS 消息、colcon 进阶与 ccache、clang-tidy、固定依赖版本、组件依赖分析
- 调试：日志、ros2 CLI、RViz、rqt、ros2_graph、ros2doctor、gdb
- 无 CUDA 环境可选 CPU 检测器/红绿灯识别；点云地图可切片后按需加载
- 评测与研究：新节点评测流程、时间性能指标定义、场景评测、车道线检测方法比较

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[教程总览与阅读地图（T1）](/tutorials/)

## 原始文档引用

- <https://docs.autoware.org/main/tutorials/others/debug-autoware/>
- <https://docs.autoware.org/main/tutorials/others/advanced-usage-of-colcon/>
- <https://docs.autoware.org/main/tutorials/others/running-autoware-without-cuda/>
- <https://docs.autoware.org/main/tutorials/others/using-divided-map/>
- <https://docs.autoware.org/main/tutorials/others/applying-clang-tidy-to-ros-packages/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
