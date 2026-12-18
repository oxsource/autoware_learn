---
title: 数据匿名化与共享
description: 用 autoware_rosbag2_anonymizer 模糊图像中的隐私目标，再安全共享 bag。
---

# 数据匿名化与共享

> **一句话定位**：用 autoware_rosbag2_anonymizer 模糊图像中的隐私目标，再安全共享 bag。

## 本节精要

- autoware_rosbag2_anonymizer 组合 GroundingDINO、OpenCLIP、SAM 2、YOLO 四个模型对图像目标模糊
- 安装：clone 仓库、下载预训练权重、创建 venv 并 pip install；如用 mcap 先安装 rosbag2 storage mcap
- 在 validation.json 配置 prompts，在 config/ 选择 unified model 或 YOLO 流程
- 两种用法：统一模型直接匿名化；或先创建 YOLO 数据集/训练/验证，再做匿名化

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[数据集总览与使用方式（D1）](/datasets/)

## 原始文档引用

- <https://docs.autoware.org/main/datasets/data-anonymization/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
