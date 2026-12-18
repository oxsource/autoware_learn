---
title: 数字孪生仿真：AWSIM
description: 用 AWSIM 在虚拟城市中跑端到端仿真：先启动 AWSIM，再启动 e2e_simulator。
---

# 数字孪生仿真：AWSIM

> **一句话定位**：用 AWSIM 在虚拟城市中跑端到端仿真：先启动 AWSIM，再启动 e2e_simulator。

## 本节精要

- AWSIM 是数字孪生仿真器，常与 Shinjuku-Map 搭配验证端到端 E2E 仿真
- 推荐按文档使用 Quick Start Demo 或 URP 轻量版
- 启动顺序：先启动 AWSIM，再运行 e2e_simulator.launch.xml，sensor_model 使用 awsim_sensor_kit
- Docker Compose 可简化启动；其他仿真器见兼容性测试入口

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[仿真总览与选型（S1）](/simulation/)
- 前置：[安装总览与路线选择（I1）](/installation/)

## 原始文档引用

- <https://docs.autoware.org/main/simulation/digital-twin-simulation/awsim-tutorial/>
- <https://docs.autoware.org/main/simulation/digital-twin-simulation/compatibility-test/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
