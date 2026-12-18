---
title: 安装总览与路线选择
description: 先确认平台与硬件，再在 Universe/Core、Docker/源码/Debian 之间做选择。
---

# 安装总览与路线选择

> **一句话定位**：先确认平台与硬件，再在 Universe/Core、Docker/源码/Debian 之间做选择。

## 本节精要

- 官方支持 Ubuntu 22.04 + ROS 2 Humble 与 Ubuntu 24.04 + ROS 2 Jazzy（amd64 / arm64）
- 推荐最低 8 核 CPU、16 GB RAM；GPU 可选，但神经网络感知与红绿灯功能需要 NVIDIA GPU
- Autoware Universe 包含全栈与第三方包；Core 只含基础包且无 NVIDIA 依赖
- 安装路线：Docker（快速开始）、源码（需要定制环境）、Debian 包（Core）

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[首页总览（H1）](/)
- 后续：[Docker 安装（Universe）（I2）](/installation/docker)
- 后续：[源码安装（Universe）（I3）](/installation/source)
- 后续：[Autoware Core 安装（I4）](/installation/core)
- 后续：[地图、模型与数据准备（I5）](/installation/artifacts)
- 后续：[开发者设置、工具与部署（I6）](/installation/settings)
- 后续：[仿真总览与选型（S1）](/simulation/)
- 后续：[数字孪生仿真：AWSIM（S7）](/simulation/awsim)
- 后续：[数据集总览与使用方式（D1）](/datasets/)
- 后续：[命令与场景速查卡（K5）](/knowledge/cheatsheet)

## 原始文档引用

- <https://docs.autoware.org/main/installation/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
