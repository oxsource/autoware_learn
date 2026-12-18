---
title: 接口设计
description: 三类接口划分边界，四种通信方式落到 ROS 2 的 Service 与 Topic。
---

# 接口设计

> **一句话定位**：三类接口划分边界，四种通信方式落到 ROS 2 的 Service 与 Topic。

## 本节精要

- 三类接口：AD API（应用 ↔ Autoware）、组件接口（组件之间）、局部接口（组件内部）
- 四种通信方式：Function Call（Service）、Notification（reliable + transient_local Topic）、Reliable Stream、Realtime Stream
- 命名约定：组件接口采用 `/<component>/<interface>`；AD API 采用 `/api/...`（规范建议 `/<component>/api/...`）
- 功能调用使用统一 ResponseStatus；数据结构约定避免跨接口共享内部类型

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[架构总览（A1）](/architecture/)
- 前置：[核心概念与仓库模型（A2）](/architecture/concepts-repos)
- 后续：[启动与运行架构（A7）](/architecture/launch-runtime)

## 原始文档引用

- <https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/>
- <https://docs.autoware.org/main/design/autoware-architecture-v1/interfaces/components/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
