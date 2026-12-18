---
title: Autoware Core 安装
description: 只安装质量基线包集合：Core 的 Docker、源码与 Debian 三种获取方式。
---

# Autoware Core 安装

> **一句话定位**：只安装质量基线包集合：Core 的 Docker、源码与 Debian 三种获取方式。

## 本节精要

- Core 是 AWF 维护的质量基线包集合，适合不需要 ML 感知的部署
- 安装路线：Core Docker、Core 源码、Core Debian 包（ros-jazzy-autoware-core）
- Debian 包版本可能落后于 release pin 的版本；精确版本请用源码或 Docker
- 依赖方向：Core 不依赖 Universe；Universe 依赖 Core

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[安装总览与路线选择（I1）](/installation/)

## 原始文档引用

- <https://docs.autoware.org/main/installation/autoware/core-docker-installation/>
- <https://docs.autoware.org/main/installation/autoware/core-source-installation/>
- <https://docs.autoware.org/main/installation/autoware/core-debian-installation/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
