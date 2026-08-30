# IRON ATLAS — Leopard 2 A7V · 3D 交互数字展

黑暗数字展厅中的 Leopard 2：观察、理解、拆解一辆现代主战坦克。
当前状态：**M0–M5 全部完成**（交互原型 / 资产管线 / P0 核心 / 引导叙事 / 优化 / 内容 QA）。

## 运行

```bash
npm install     # 安装依赖（Node ≥ 20.19）
npm run dev     # 开发服务器 → http://localhost:5173
npm run build   # 类型检查 + 产线构建 → dist/
npm run preview # 预览产线构建 → http://localhost:4173
npm run check   # M5 内容 QA（数据锁/热点引用/文案合规/禁词/禁用节点）
```

## URL 参数（开发/测试用，不影响正常访问）

| 参数 | 作用 |
|---|---|
| `?debug=1` | 顶部显示 FPS / Draw Calls / 三角形 |
| `?turbo` | GSAP lagSmoothing 禁用（供节流/无头环境测试） |
| `?skipintro` | 跳过开场，直接进入探索模式 |
| `?mode=xray` / `?mode=exploded` | 初始显示模式 |
| `?explode=75` | 初始拆解量（配合 mode=exploded） |
| `?introslow=3` | 开场时间线放慢 N 倍（分镜检查） |
| `?quality=low` / `?light=1` | 强制低质量档 |
| `?model=blockout` | 使用 M0 程序化体块模型（正式 GLB 的回退路径） |

## 架构总览

```text
src/
├── app/            App 根 + Zustand 状态机（experience/display/camera mode 等）
├── camera/         CameraDirector（唯一相机所有者）+ presets + Orbit 绑定
├── content/        数据层：vehicle / systems / parts / hotspots / sources（全部文案与爆炸向量）
├── hotspots/       热点投影 + 射线遮挡 + 选中聚焦
├── intro/          电影级开场（10s 分镜 / Skip / 二访简化 / reduced-motion）
├── lib/            质量检测 / 灯光情绪 / 音效合成 / 埋点 stub
├── scene/          Digital Hangar：灯光 / 地面反射 / 尘埃 / PostFX / 关系线 / FPS 守护
├── systems/        Exploded View 运行时（磁吸滑杆、分组子区间）
├── tank/           TankAssetAdapter（语义节点注册表）+ MaterialDirector（材质状态唯一所有者）
│   └── procedural/ M0 体块模型与内部概念代理
├── tour/           Guided Story 播放器 + SCALE 剪影参照
└── ui/             TopBar / ModeDock / SystemsPanel / CrewHUD / PresetBar / InfoCard / ExplodeSlider
```

## 功能地图（P0 全量）

- **探索**：Orbit/Zoom/Pan、5 相机预设（数字键 1–5）、16 热点（遮挡淡出；
  内部热点点击自动切入 X-Ray/Crew）、信息卡（一句话→事实→展开→来源）。
- **模式**（Dock，快捷键 S/C/X/E，0=外观）：SYSTEMS 系统高亮+关系线、
  CREW 四角色、X-RAY 风格化透视、EXPLODE 磁吸拆解。
- **导览**：dock 上方"▶ 导览"三章（尺度/机动/乘员）——分镜相机、字幕、
  剪影参照、章节跳转；拖动画面即接管退出（PRD §33 tour_takeover）。
- **声音**：WebAudio 合成，无音频资产——开场低频、UI tick、拆解磁吸
  thock；顶栏 🔊/🔇 持久静音（PRD §29）。
- **降级**：三档质量（DPR/后处理/反射/LOD），低端换用 61k 三角形简化
  网格；连续两个慢窗口自动降档并轻提示；模型失败 → RETRY / LIGHT MODE。

关键纪律（PRD §39）：相机动画只经 `CameraDirector`；材质状态只经
`MaterialDirector`；车型数据只读 `src/content`；所有 Three 资源在卸载时 dispose。

## 资产管线

正式外源模型：`public/models/leopard2a6_buh_v1.glb`（Leopard 2 A6，作者 buh，
**CC-BY 4.0**，署名义务见 `assets/attribution/assets.json`，发布时需在"关于"
中展示 attributionText）。接入方式：

- `src/content/model.json` 声明 GLB 路径、归一化参数（旋转/落地/缩放）与
  节点映射（body→hull_shell，turret→group_turret，gun→group_gun，
  track*→track_group_L/R，*wheel*→roadwheels_L/R，其余→hull_shell）；
- `TankModel.tsx` 的 GLB 分支按映射注册进 `TankAssetAdapter`，业务层零改动；
- 外部 PBR 材质在外观模式原样保留，X-Ray / 选中态仍由 `MaterialDirector` 统一接管；
- 概念内部体块与乘员代理（S5/S8）叠加在真实外壳内，供 X-Ray/Crew 使用；
- 低端档自动换用 `leopard2a6_buh_low.glb`（gltf-transform simplify，61k 三角形）。

### 车型差异（登记在案）

现模型为 A6，与 A7V 的差异点（SPECTUS 驾驶员观瞄外形、车顶储物布置、
烟幕弹发射器细节）待二次建模或换用 A7V 模型后核对外观。

## 数据来源

`src/content/sources.json` — Bundeswehr / KNDS 官方公开资料（S1–S5），
资产许可登记见 `assets/attribution/assets.json`。
