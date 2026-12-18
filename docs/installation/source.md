---
title: 源码安装（Universe）
description: 需要细粒度控制环境或定制代码时，用 vcs + rosdep + colcon 从源码构建。
---

# 源码安装（Universe）

> **一句话定位**：需要细粒度控制环境或定制代码时，用 vcs + rosdep + colcon 从源码构建。

## 本节精要

- 前置：Ubuntu、ROS 2（Humble 或 Jazzy）与开发依赖；clone 后 checkout 2.0.0
- 核心步骤：vcs import repositories/autoware.repos → rosdep install → colcon build
- install_dev_env 脚本可安装开发环境（可选择包含或跳过 NVIDIA 支持）
- 构建前 source ROS 与工作空间；ccache 可加速；网络与 console 设置见后续页面

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[安装总览与路线选择（I1）](/installation/)

## 原始文档引用

- <https://docs.autoware.org/main/installation/autoware/source-installation/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
