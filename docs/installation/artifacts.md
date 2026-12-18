---
title: 地图、模型与数据准备
description: Autoware 运行前需要的 ~/autoware_data 布局、artifacts 下载方式与模型变体。
---

# 地图、模型与数据准备

> **一句话定位**：Autoware 运行前需要的 ~/autoware_data 布局、artifacts 下载方式与模型变体。

## 本节精要

- 数据默认放在 ~/autoware_data：maps、ml_models 等子目录
- 可用 Ansible tags artifacts 或 demo_artifacts 下载样例地图、rosbag 与模型
- 2.0.0 的模型使用 Hugging Face 的变体目录结构（例如 lidar_centerpoint/tiny/）
- 无 CUDA 环境可使用 CPU 检测器/红绿灯识别；详见「无 CUDA 运行」指南

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[安装总览与路线选择（I1）](/installation/)
- 后续：[仿真总览与选型（S1）](/simulation/)
- 后续：[规划仿真：车道行驶主流程（S2）](/simulation/planning/lane-driving)
- 后续：[Rosbag 回放仿真（S6）](/simulation/rosbag-replay)
- 后续：[模型训练与部署（T7）](/tutorials/ml-models)

## 原始文档引用

- <https://docs.autoware.org/main/installation/autoware/source-installation/>
- <https://docs.autoware.org/main/installation/autoware/docker-installation/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
