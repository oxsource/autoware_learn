---
title: 模型训练与部署
description: 训练红绿灯分类、CenterPoint 3D 检测与 YOLOX 细检测模型，并转 ONNX 部署。
---

# 模型训练与部署

> **一句话定位**：训练红绿灯分类、CenterPoint 3D 检测与 YOLOX 细检测模型，并转 ONNX 部署。

## 本节精要

- 支持训练红绿灯分类器、CenterPoint 3D 检测器、YOLOX 红绿灯细检测
- 按文档准备自有数据与对应格式（如分类/VOC 示例、YOLOX 数据流程）
- 训练后转换为 ONNX，并部署到 ~/autoware_data/ml_models 的对应变体目录
- 部署后确认 launch 参数与 2.0.0 的 Hugging Face 目录布局一致

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[教程总览与阅读地图（T1）](/tutorials/)
- 前置：[地图、模型与数据准备（I5）](/installation/artifacts)

## 原始文档引用

- <https://docs.autoware.org/main/tutorials/training-machine-learning-models/training-models/>
- <https://docs.autoware.org/main/installation/autoware/source-installation/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
