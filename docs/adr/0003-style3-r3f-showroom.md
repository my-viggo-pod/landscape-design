# ADR-0003: 风格 3 — 商业级可漫游 3D 庭院实景展厅（R3F + Drei）

- **状态**：Saved（已存档基础工程与单文件预览，后续可替换真实 `.glb` 资产升级）
- **日期**：2026-12-22
- **关联项目**：`my-viggo-pod/landscape-design`
- **关联源码**：`r3f-app/src/components/GardenShowroom3D.tsx`（已合入 PR #6）
- **单文件预览归档**：`archive/style3-r3f-preview.html`

## 1. 定位与能力

面向高客单价澳洲庭院业主的“动工前 3D 实景漫游”展厅，基于 **`pmndrs/react-three-fiber` + `pmndrs/drei`**：
- `<Environment>` HDRI 环境光，联动 6 档光影预设（Twilight 2700K、Sydney Daylight、Golden Hour、Blue Hour、Misty Morning、Editorial B&W）。
- `<OrbitControls>` 阻尼旋转缩放与防穿地仰角限制（`maxPolarAngle`）。
- `<Html>` 空间热点气泡，锚定凉亭、火塘、泳池与耐候钢挡土墙节点。
- `<PerformanceMonitor>` 低性能设备自动回退静态高清图。
- `useGLTF` 自动探测 `public/models/{red-hill,mosman,bondi}.glb`：放入经 `@gltf-transform/cli` Draco 压缩后的真实模型即自动热替换，未放入时无缝兜底至程序化 GLSL 场景。

## 2. 后续升级方向
- 从 Poly Haven / Sketchfab / Blender 引入经 `gltf-transform optimize --compress draco --texture-compress webp` 压缩的真实庭院 `.glb` 模型（单文件控制在 5 MB 内）。
- 融合 `awesome-fable-5.2` 建筑/场景类中的高质量水面焦散与昼夜光照渐变 Shader。
