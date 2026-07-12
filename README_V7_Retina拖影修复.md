# V7 Retina / iOS 旋转拖影修复

本版修复总览 3D 地图旋转时出现棕色扇形残影的问题。

## 原因
覆盖层 Canvas 的实际像素尺寸按 devicePixelRatio 放大，但旧版只按 CSS 尺寸清屏。在 Retina、iOS 和高 DPI 屏幕上，部分像素区域没有被清除，中轴线虚线会逐帧累积。

## 修复
- 每帧按 Canvas 实际像素宽高完整清屏。
- 清屏前重置 Canvas transform。
- 更新资源缓存版本为 v7，避免 Safari 继续使用旧脚本。

## 启动
请先关闭旧版终端与网页，再运行新的 start.command 或 start.bat。不要直接双击 index.html。
