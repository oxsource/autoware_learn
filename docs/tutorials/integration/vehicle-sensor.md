---
title: 实车集成：车辆/传感器模型与标定
description: 描述车辆几何与传感器安装位置，并完成内参、外参与多传感器标定。
---

# 实车集成：车辆/传感器模型与标定

> **一句话定位**：描述车辆几何与传感器安装位置，并完成内参、外参与多传感器标定。

## 本节精要

- 车辆模型描述尺寸与运动学参数（如轴距、轮距、车辆轮廓），用于控制与规划适配
- 传感器模型包含 URDF 与内参/外参；extrinsic 需要提前标定
- 标定类型：相机内参、外参、LiDAR-Camera、LiDAR-IMU、LiDAR-LiDAR、地面 LiDAR 标定
- 把标定结果写入 individual params 与 sensor description 后再启动验证

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[实车集成：总体流程与仓库（T2）](/tutorials/integration/overview)
- 后续：[实车集成：启动、调参与评测（T6）](/tutorials/integration/launch-tuning)

## 原始文档引用

- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-and-sensor-model/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-and-sensor-model/calibrating-sensors/>
- <https://docs.autoware.org/main/tutorials/integrating-autoware/creating-vehicle-and-sensor-model/creating-individual-params/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
