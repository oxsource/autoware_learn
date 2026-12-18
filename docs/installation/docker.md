---
title: Docker 安装（Universe）
description: 用 GHCR 预构建镜像最快跑起完整 Autoware Universe，并保留开发与部署扩展。
---

# Docker 安装（Universe）

> **一句话定位**：用 GHCR 预构建镜像最快跑起完整 Autoware Universe，并保留开发与部署扩展。

## 本节精要

- GHCR 镜像 tag 带发行版与版本，例如 ghcr.io/autowarefoundation/autoware:universe-jazzy-2.0.0
- 前置：Docker、NVIDIA Container Toolkit 与驱动；clone autoware 仓库并 checkout tag 2.0.0
- 通过 Ansible role 安装运行依赖；runtime quick start 可运行样例 demo
- 提供 devel / basic / demo Compose、devcontainer 与 buildx bake 等不同用法

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[安装总览与路线选择（I1）](/installation/)

## 原始文档引用

- <https://docs.autoware.org/main/installation/autoware/docker-installation/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
