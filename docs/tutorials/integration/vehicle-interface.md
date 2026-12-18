---
title: 实车集成：车辆接口
description: 实现 vehicle_interface 包：把控制指令发给线控底盘，并把车辆状态回报给 Autoware。
---

# 实车集成：车辆接口

> **一句话定位**：实现 vehicle_interface 包：把控制指令发给线控底盘，并把车辆状态回报给 Autoware。

## 本节精要

- vehicle_interface 包两个职责：接收 vehicle_cmd_gate 命令驱动车辆；向 Autoware 上报车辆状态
- 先遵循车辆接口设计规范，再按底盘类型选择 Ackermann 或差速运动学模型
- Ackermann 示例可参考官方 sample；差速车型参考 differential drive 定制指南
- 完成线控对接后，在仿真与实车验证控制模式切换和状态反馈

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[实车集成：总体流程与仓库（T2）](/tutorials/integration/overview)
- 后续：[实车集成：启动、调参与评测（T6）](/tutorials/integration/launch-tuning)

## 原始文档引用

- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-interface-package/vehicle-interface/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-interface-package/creating-vehicle-interface/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-interface-package/ackermann-kinematic-model/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-interface-package/customizing-for-differential-drive-model/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
