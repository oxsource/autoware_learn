---
title: 数据集详解与下载
description: Istanbul、Bus-ODD、AutoCore.ai 的传感器配置、topic、依赖与下载命令。
---

# 数据集详解与下载

> **一句话定位**：Istanbul、Bus-ODD、AutoCore.ai 的传感器配置、topic、依赖与下载命令。

## 本节精要

- Istanbul：Applanix POS LVX GNSS/INS + Hesai Pandar XT32；提供点云地图与 ROS 2 bag，以及 topic 列表和定位评测报告
- Bus-ODD：VLP16、2×VLP32C、Applanix POS LV 120、3×Lucid Vision Triton 5.4MP；回放原始 Applanix 消息前需构建 applanix_msgs
- Bus-ODD 整包约 10.9 GB；可用 aws s3 sync / ls 下载整包或单个 bag
- AutoCore.ai：Ouster OS1-64 的 ROS 2 bag + pcap，约 553 MB

::: info 页面状态（M1 占位）
本节精要与官方引用已就绪；完整正文、图示、命令与常见坑将在 M2 补齐。
:::

## 相关页面

- 前置：[数据集总览与使用方式（D1）](/datasets/)

## 原始文档引用

- <https://docs.autoware.org/main/datasets/>

> 以上链接指向官方文档原文；本站为学习整理，非官方文档。如与官方内容不一致，请以官方文档为准。
