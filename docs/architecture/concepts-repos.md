---
title: 核心概念与仓库模型
description: 理解仓库模型与依赖方向，以及 .repos 文件如何把多个仓库固定到同一版本。
---

# 核心概念与仓库模型

> **一句话定位**：理解仓库模型与依赖方向，以及 .repos 文件如何把多个仓库固定到同一版本。

## 本节精要

- Core 由 AWF 维护；Universe 依赖 Core，Core 不反向依赖 Universe
- Autoware Index 是社区扩展包注册表，可用 aw-index-cli 生成 .repos
- 关键仓库：autoware_core、autoware_universe、autoware_launch、autoware_adapi_msgs；外层 autoware 元仓库聚合引用
- 版本由 .repos + Git tag 固定：Autoware 2.0.0 对应 Core 1.10.0、Universe 0.53.1

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[架构总览（A1）](/architecture/)
- 后续：[架构 2.0：生成器—选择器（A3）](/architecture/architecture-v2)
- 后续：[接口设计（A6）](/architecture/interfaces)

## 原始文档引用

- <https://docs.autoware.org/main/design/autoware-concepts/>
- <https://docs.autoware.org/main/design/repository-structure/>
- <https://docs.autoware.org/main/design/repos-files/>
- <https://docs.autoware.org/main/design/versioning-and-release/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
