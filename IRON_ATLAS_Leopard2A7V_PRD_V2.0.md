# IRON ATLAS — Leopard 2 A7V 3D 交互数字展
## 产品需求文档（PRD）V2.0

> **文档状态**：批准进入工程原型阶段  
> **产品类型**：Web 端 3D 交互式军事科技科普产品  
> **首发对象**：Leopard 2 A7V 主战坦克  
> **核心定位**：电影级数字展品 × 交互式 3D 科普 × 工业设计体验  
> **目标平台**：Desktop Web 优先，兼容 Tablet / Mobile；预留展馆大屏模式  
> **工程交付对象**：zcode  
> **文档版本日期**：2026-08-29

---

# 0. 执行摘要

## 0.1 一句话产品定义

**IRON ATLAS 是一座可以在浏览器里“观察、理解、拆解”现代主战坦克的数字博物馆。**

首发数字展品采用 **Leopard 2 A7V**。产品不追求把网页做成“坦克参数数据库”，也不模拟战斗操作，而是通过电影级开场、自由观察、系统高亮、风格化透视、爆炸拆解、乘员协作演示和引导式章节，让普通用户在 5–10 分钟内理解一辆现代主战坦克如何由多个复杂系统共同构成。

---

## 0.2 产品体验公式

```text
视觉冲击
   ↓
产生好奇
   ↓
主动操作
   ↓
看到系统关系
   ↓
理解原理
   ↓
继续探索
```

产品成功的第一标准不是“资料很多”，而是：

> 用户愿意继续转动它、点击它、拆开它，并在过程中真正理解它。

---

## 0.3 V2.0 相对原方案的核心调整

1. **锁定唯一首发型号：Leopard 2 A7V。**
2. 所有 3D 节点、内容、参数与交互必须围绕该型号建立，禁止混用其他现代坦克的自动装弹机、125 mm 主炮、3 人乘员等特征。
3. 将产品从“3D 装备百科”重新定位为“电影级数字展品”。
4. 将 **Cinematic Intro** 与 **Guided Tour** 提升为 P0。
5. V1 核心交互热点控制在 **12–18 个**，不在首版制作 80–120 个百科热点。
6. 默认 UI 保持 3D 视口完整，目录、搜索和信息面板按需出现。
7. X-Ray 改为 **Stylized X-Ray**，避免普通透明材质造成视觉混乱。
8. 保留原方案优秀的 **模型节点规范、数据驱动、状态机、JSON 内容解耦、LOD 与懒加载** 思路。
9. WebGL2 作为 V1 稳定基线；WebGPU 不进入 P0。
10. 任何无法由公开可靠资料确认的内部结构，都以“概念示意 / 系统体块”呈现，不伪造精确内部构造。

---

# 1. 产品背景与定位

## 1.1 背景

传统军事科普通常依赖图文、视频或静态剖面图。它们擅长“告诉用户某个部件是什么”，但不容易建立：

- 部件与整车之间的空间关系；
- 不同系统之间的协同关系；
- 乘员与机械系统之间的关系；
- 尺寸、重量和复杂度带来的直观感受；
- 装备技术随版本演进的整体脉络。

Web 3D 可以让用户从“被动观看”转向“主动观察”。

IRON ATLAS 的目标不是复刻一本百科，而是把装备知识设计成一段可以被操作的视觉体验。

---

## 1.2 产品定位

### 主定位

**高质量 3D 军事科技数字展览。**

### 辅助定位

- 数字博物馆展项；
- 青少年科技科普；
- 工业设计 / 机械结构审美展示；
- 军事历史与装备技术教育；
- 可持续扩展的“现代装备数字档案”平台。

---

## 1.3 非产品定位

本产品明确 **不是**：

- 坦克驾驶模拟器；
- 射击模拟器；
- 弹道计算器；
- 穿甲 / 穿深模拟器；
- 战术训练工具；
- 装甲弱点查询工具；
- 武器操作流程教学；
- 军事对抗游戏。

---

# 2. 展示对象：Leopard 2 A7V

## 2.1 选择理由

Leopard 2 A7V 适合作为 IRON ATLAS 的首发数字展品：

1. 外形辨识度高，具有强工业机械美感；
2. 官方公开资料相对充分；
3. “机动—观察—乘员—防护—信息化—动力辅助”的系统逻辑适合科普；
4. Leopard 2 系列存在清晰的型号演进脉络，适合后续制作 Evolution 模块；
5. 其四人乘员构成适合制作“多人协作”交互章节。

---

## 2.2 已核验公开基础信息

以下作为 V1 的“车型事实锁定项”，不得由工程侧自行修改：

| 字段 | V1 锁定值 |
|---|---|
| 型号 | Leopard 2 A7V |
| 乘员 | 4 人 |
| 典型乘员角色 | 车长、炮长、装填手、驾驶员 |
| 主炮 | 120 mm |
| A7V 主炮型号 | L55 A1 |
| 战斗重量 | 约 63.9 t |
| 发动机功率 | 1,500 PS / 1,100 kW |
| 长度 | 约 10.97 m |
| 宽度 | 约 3.76 m |
| 高度 | 约 3.03 m |
| 最高速度 | 约 68 km/h |
| 驾驶员夜视系统 | SPECTUS |
| 车长观察 | 周视潜望系统，公开资料提及第三代热成像能力 |
| A7V 特征方向 | 增强防护、改进冷却 / NBC 系统、L55 A1、动力传动与行走系统改进等 |

> 数据展示时原则上使用“约”“级别”或官方原始表达，避免把科普产品包装成工程参数手册。

资料依据见文末 **附录 F：来源与许可登记**。

---

## 2.3 车型边界

### A7V 不应被错误建模为：

- 125 mm 主炮；
- 3 人乘员；
- 自动装弹机；
- 车体内弹药转盘式自动装弹结构；
- 默认安装 Trophy 主动防护系统。

### Trophy 的展示方式

Trophy 属于后续 **Leopard 2 A7A1 / A8** 版本演进的重要内容。

因此：

```text
A7V
 ↓
A7A1
 ↓
Trophy APS
 ↓
A8
```

应在 **Evolution / 技术演进** 中解释，而不是直接装在 A7V 主模型上。

---

# 3. 产品目标

## 3.1 核心目标

### G1 — WOW

用户进入后的前 10 秒，对产品形成明确的“高级、震撼、想继续看”的第一印象。

### G2 — UNDERSTAND

用户在一次完整体验后，可以用自己的话解释至少 4 个核心系统：

- 机动；
- 观察；
- 乘员；
- 动力；
- 结构 / 防护；
- 炮塔与武器系统。

### G3 — EXPLORE

用户主动进行：

- 旋转；
- 缩放；
- 热点点击；
- 模式切换；
- X-Ray；
- Exploded View。

### G4 — SCALE

建立可复用的数字装备展示引擎，未来能够通过替换：

```text
model.glb
vehicle.json
parts.json
hotspots.json
tour.json
```

扩展新的展品，而不是重新开发一个站点。

---

## 3.2 V1 关键指标

| 指标 | 目标 |
|---|---:|
| 首次进入后完成第一次主动操作 | ≤ 20 s |
| 低模可交互 | ≤ 5 s（指定测试网络） |
| Guided Tour 首章完成率 | ≥ 60% |
| 人均核心热点点击 | ≥ 6 |
| X-Ray / Explode 使用率 | ≥ 40% |
| 平均体验时长 | ≥ 4 min |
| Desktop 稳态帧率 | ≥ 50 FPS |
| Mobile 稳态帧率 | ≥ 30 FPS |
| JS 致命错误率 | < 0.5% session |

---

# 4. 目标用户

| 用户 | 核心诉求 | 产品策略 |
|---|---|---|
| 泛兴趣用户 | “这东西好帅，我想转转看” | 强视觉、低门槛、少文字 |
| 军事爱好者 | 系统、型号、结构、演进 | 深度信息卡、系统模式 |
| 青少年学生 | 看得懂现代坦克怎么工作 | Guided Tour、原理动画 |
| 科技 / 工业设计爱好者 | 机械结构与工业美学 | 摄影级自由观察 |
| 博物馆访客 | 3–5 分钟快速体验 | 导览、大按钮、大屏适配 |
| 教师 / 科普讲解员 | 展示系统关系 | 镜头预设、章节模式 |

---

# 5. 核心设计原则

## P1 — 体验先于百科

先让用户看懂整体，再允许深挖细节。

## P2 — 视觉克制

避免“军绿色 HUD + 雷达 + 红色敌我标记”的游戏化俗套。

## P3 — 一屏一件事

任何时刻最多突出一个系统 / 一个部件 / 一个知识问题。

## P4 — 信息渐进展开

```text
一句话
 ↓
三个事实
 ↓
详细解释
 ↓
资料来源
```

## P5 — 真实不等于堆细节

模型几何与关键外观必须准确；无法可靠确认的内部结构不得伪造“精确复刻”。

## P6 — 运动有意义

所有镜头和动画都必须服务：

- 建立尺度；
- 引导注意；
- 解释空间关系；
- 展示系统协作。

禁止为了“炫”而无意义绕飞。

---

# 6. 总体体验结构

```text
BOOT
 ↓
LOADING
 ↓
CINEMATIC INTRO
 ↓
HERO REVEAL
 ↓
USER TAKEOVER
 ↓
HOME / EXPLORE
 ├── GUIDED TOUR
 │    ├── SCALE
 │    ├── MOBILITY
 │    ├── VISION
 │    ├── CREW
 │    ├── SYSTEMS
 │    └── EVOLUTION
 │
 └── FREE EXPLORE
      ├── EXTERIOR
      ├── SYSTEMS
      ├── CREW
      ├── X-RAY
      └── EXPLODED
```

---

# 7. Cinematic Intro — 首次进入的 10 秒

## 7.1 目标

Cinematic Intro 是 P0，不是装饰。

它必须完成三件事：

1. 建立产品气质；
2. 建立坦克体量；
3. 自然把“观看权”交给用户。

---

## 7.2 分镜脚本

### 00:00–00:01.5

全黑。

极轻微低频工业环境声。

中央：

```text
IRON ATLAS

AN INTERACTIVE MACHINE ARCHIVE
```

字距较大，缓慢淡入。

---

### 00:01.5–00:03.0

Logo 淡出。

黑暗中只出现：

- 炮管轮廓；
- 炮塔前部边缘；
- 履带金属边缘反光。

顶部窄光带从后方向前移动。

---

### 00:03.0–00:05.0

低机位镜头沿左前履带向车体前方移动。

坦克逐渐完整进入主灯光。

不快速绕飞。

---

### 00:05.0–00:07.0

镜头切至 3/4 Hero Angle。

动画冻结 300 ms。

四个数据依次出现：

```text
63.9 t
1,500 PS
120 mm
4 CREW
```

数字出现节奏与声音同步。

---

### 00:07.0–00:09.0

数据消失。

标题：

```text
LEOPARD 2 A7V
MAIN BATTLE TANK
```

镜头轻微后拉。

---

### 00:09.0–00:10.0

UI 淡入。

中央短提示：

```text
DRAG TO EXPLORE
拖动以探索
```

此时 OrbitControls 解锁。

用户第一次拖动后提示立即淡出。

---

## 7.3 跳过规则

- 首次访问播放完整 Intro；
- Intro 任意时刻可 Skip；
- 第二次访问默认简化为 1.5 s Hero Reveal；
- 设置中可重新播放；
- `prefers-reduced-motion` 用户直接进入静态 Hero 状态。

---

# 8. 主界面设计

## 8.1 默认界面

**不常驻左右侧栏。**

3D 视口占满屏幕。

```text
┌───────────────────────────────────────────────────────┐
│ IRON ATLAS        LEOPARD 2 A7V            中 / EN   │
│                                                       │
│                                                       │
│                  [ FULL 3D VIEW ]                     │
│                                                       │
│                                                       │
│ EXPLORE   SYSTEMS   CREW   X-RAY   EXPLODE           │
│                                        TOUR  ·  INFO  │
└───────────────────────────────────────────────────────┘
```

---

## 8.2 信息卡

点击热点后，右侧浮出信息卡，但不把 3D 视口永久挤窄。

Desktop：

- 宽度 360–420 px；
- 半透明深色实底；
- 边缘柔和；
- 可折叠。

Mobile：

- Bottom Sheet；
- 三档高度：Peek / Half / Full。

---

## 8.3 深度目录

`ALL SYSTEMS` 打开时才显示目录。

目录不是产品的默认首页结构。

---

# 9. Free Explore — 自由探索

## 9.1 EXTERIOR

默认模式。

目标：欣赏整车外观与工业结构。

提供：

- Orbit；
- Zoom；
- 轻微 Pan；
- 5 个摄影机预设；
- 自动慢速 Turntable；
- 12–18 个精选热点。

---

## 9.2 SYSTEMS

整车降低饱和度与亮度。

选择系统后：

- 系统本体恢复高亮；
- 相关部件轻微 emissive；
- 其余系统进入暗部；
- 出现 1–3 条关键关系线。

一级系统建议：

```text
S1 HULL           车体结构
S2 TURRET         炮塔
S3 ARMAMENT       武器系统
S4 MOBILITY       行走 / 悬挂
S5 POWER          动力 / 传动
S6 VISION         观瞄 / 感知
S7 PROTECTION     防护 / 生存性
S8 CREW           乘员 / 工作空间
```

---

## 9.3 CREW

外壳进入 Stylized X-Ray。

显示四名半透明人体代理：

```text
COMMANDER
GUNNER
LOADER
DRIVER
```

用户点击角色：

- 镜头聚焦该位置；
- 角色高亮；
- 相关设备亮起；
- 显示“一句话职责”。

重点不是精确展示人体动作，而是解释：

> 四个人如何共享同一辆复杂机器。

---

## 9.4 X-RAY

### 禁止实现

```css
material.opacity = 0.2;
```

直接把整车所有外壳变成玻璃会产生严重视觉噪声和透明排序问题。

### 目标效果

**Stylized X-Ray / Technical Ghost**

外壳：

- opacity 0.08–0.15；
- Fresnel Edge；
- 冷灰蓝轮廓；
- 深度淡化；
- 必要时部分 shell 直接隐藏。

内部选中系统：

- emissive；
- 保持实体；
- 颜色唯一。

移动端低性能模式：

> 不做多层半透明，直接切换“外壳隐藏 + 系统高亮”。

---

## 9.5 EXPLODED

产品核心招牌交互。

底部出现：

```text
ASSEMBLED ─────────────── STRUCTURE
   0%                         100%
```

滑杆具有 5 个磁吸节点：

| 位置 | 含义 |
|---:|---|
| 0% | ASSEMBLED |
| 25% | EXTERIOR |
| 50% | MAJOR SYSTEMS |
| 75% | POWER / CREW |
| 100% | STRUCTURE |

### 运动原则

- 不是所有零件同时均匀散开；
- 使用预设 explode vectors；
- 保留整车空间逻辑；
- 尽量沿真实装配关系或视觉合理方向展开；
- 每组动画可逆；
- 选中某组时轻微二次位移。

V1 只拆到 **系统 / 部件组级**，不要把螺栓、连接件等做成碎片。

---

# 10. Guided Tour — 引导式数字展览

V1 必须至少完整实现前三章。

---

## Chapter 01 — SCALE
### “它到底有多大？”

目标：

让用户在参数出现之前形成尺度直觉。

演示：

```text
Human silhouette
      ↓
Passenger car
      ↓
Leopard 2 A7V
```

最后出现：

```text
10.97 m
63.9 t
```

用户应该先“感觉到巨大”，再看到数字。

---

## Chapter 02 — MOBILITY
### “64 吨级机器为什么还能快速运动？”

场景：

- 车体其余部分变暗；
- 动力区域亮起；
- 主动轮、履带、负重轮逐步高亮；
- 用抽象能量流展示动力路径。

概念关系：

```text
ENGINE
 ↓
TRANSMISSION
 ↓
DRIVE SPROCKET
 ↓
TRACK
 ↓
GROUND CONTACT
```

原理重点：

- 发动机提供动力；
- 传动系统改变并传递动力；
- 主动轮驱动履带；
- 履带形成连续接地表面；
- 悬挂与负重轮帮助车辆适应不平整地面。

不进入维修、拆装、操作步骤。

---

## Chapter 03 — CREW
### “为什么需要四个人？”

进入 Stylized X-Ray。

四个人依次亮起。

```text
COMMANDER
决定与协调

GUNNER
操作主要观瞄 / 武器系统

LOADER
负责主炮装填等工作

DRIVER
控制车辆机动
```

最后形成一个关系图：

```text
           COMMANDER
        /      |      \
   GUNNER    LOADER   DRIVER
        \      |      /
           VEHICLE
```

重点：

> 现代主战坦克是一套多人协同的人机系统，而不是一辆由一个人控制的“大汽车”。

---

## Chapter 04 — VISION

问题：

### “装甲包住了乘员，他们怎么知道外面发生了什么？”

演示：

- 场景降到夜间；
- 观察系统高亮；
- DAY / NIGHT / THERMAL 三种科普视觉模式切换。

这里只解释传感器与环境感知概念。

不制作瞄准训练，不出现目标锁定 / 弹道操作流程。

---

## Chapter 05 — SYSTEMS

问题：

### “一辆现代坦克到底由多少系统共同工作？”

进入 Exploded 60%。

系统依次高亮：

```text
POWER
MOBILITY
VISION
CREW
TURRET
PROTECTION
```

最后全部归位。

---

## Chapter 06 — EVOLUTION

时间轴：

```text
A4
 ↓
A5
 ↓
A6 / A6M
 ↓
A7
 ↓
A7V
 ↓
A7A1
 ↓
A8
```

重点不做“战力排行”，而解释技术迭代：

- 观察与信息化；
- 防护；
- 人机环境；
- 冷却与辅助供电；
- 主炮升级；
- 主动防护系统在后续型号中的引入。

---

# 11. V1 核心热点

首版控制在 **16 个**。

| ID | 热点 | 系统 | 核心问题 |
|---|---|---|---|
| H01 | Main Gun | ARMAMENT | 为什么现代主战坦克使用大口径滑膛炮？ |
| H02 | Gun Mantlet / Front Turret Area | TURRET | 炮塔与主炮怎样形成独立运动系统？ |
| H03 | Commander Panoramic Sight | VISION | 车长如何观察周围环境？ |
| H04 | Gunner Main Sight | VISION | 炮长为什么需要独立观瞄设备？ |
| H05 | Driver Vision / SPECTUS Area | VISION | 驾驶员在夜间如何观察？ |
| H06 | Turret | TURRET | 炮塔为什么可以相对车体旋转？ |
| H07 | Engine Compartment | POWER | 1,500 PS 级动力在哪里？ |
| H08 | Transmission / Driveline Concept | POWER | 发动机动力怎样传到履带？ |
| H09 | Drive Sprocket | MOBILITY | 哪个轮真正“驱动”履带？ |
| H10 | Track | MOBILITY | 履带为什么适合越野？ |
| H11 | Road Wheels / Suspension | MOBILITY | 为什么坦克过起伏地面仍能保持机动？ |
| H12 | Commander Position | CREW | 车长负责什么？ |
| H13 | Gunner Position | CREW | 炮长负责什么？ |
| H14 | Loader Position | CREW | 为什么 Leopard 2 仍保留装填手？ |
| H15 | Driver Position | CREW | 驾驶员的位置为什么与炮塔成员分开？ |
| H16 | Auxiliary Power / Cooling Concept | POWER | 主发动机关闭时为什么车辆仍需要供电与冷却？ |

> 如果 3D 资产无法准确表达某个内部设备，热点应落在“系统区域”而不是伪造精确零件。

---

# 12. 信息卡内容设计

## 12.1 层级

### Level A — 一句话

≤ 40 个中文字。

### Level B — 关键事实

最多 3 项。

### Level C — 详细解释

150–300 字。

### Level D — Source

显示资料来源。

---

## 12.2 示例

```text
PERI R17A3

车长的“全景观察窗口”

• 日间光学
• 热成像
• 周向观察

车长需要独立观察战场环境，而不能只依赖炮塔当前朝向。
因此现代坦克通常为车长配置独立周视观察设备……

[了解更多]
[查看相关：炮长观瞄]
```

---

## 12.3 写作要求

禁止：

- 军事论坛口吻；
- “秒杀”“无敌”等夸张表述；
- 参数堆叠；
- 长篇复制百科；
- 不可验证的传闻；
- 涉密 / 敏感制造细节；
- 装甲等效厚度；
- 弹药穿深与弱点数据库；
- 操作 / 战术指导。

---

# 13. 视觉设计系统

## 13.1 关键词

```text
Industrial Museum
Aerospace Interface
Editorial Minimalism
Dark Gallery
Technical Elegance
Cinematic Machinery
```

---

## 13.2 色彩

| Token | 色值 | 用途 |
|---|---|---|
| `bg` | `#07090A` | 主背景 |
| `panel` | `#111517` | 信息面板 |
| `steel` | `#20272A` | 辅助层 |
| `text` | `#EDF0EE` | 主文字 |
| `muted` | `#8D979B` | 次级文字 |
| `science` | `#75D6E6` | 科普高亮 |
| `warm` | `#C69A63` | 机械 / 能量强调 |
| `warning` | 克制使用 | 错误或提示，不作为军事 HUD |

---

## 13.3 字体

中文：

- Noto Sans SC / 思源黑体。

英文标题 / 参数：

- Barlow Condensed；
- DIN Condensed 类似字体可作为替代。

---

## 13.4 动效语言

### Camera

- 慢；
- 稳；
- 有质量感；
- 避免急转。

### UI

- 180–320 ms；
- `ease-out`；
- 大面板避免弹跳动画。

### 机械系统

- 600–1600 ms；
- 使用更重的缓动；
- 可加入极轻微惯性。

---

# 14. 场景与灯光

## 14.1 Digital Hangar

不是战场。

场景：

- 无限深黑 / 深灰空间；
- 极轻微地面反射；
- 大型顶部矩形灯；
- 少量环境雾；
- 极少量 dust；
- 坦克是唯一视觉主体。

---

## 14.2 灯光结构

建议：

```text
Key Area Light
Fill Area Light
Rim Light
Soft Ground Reflection
HDRI Environment (very subtle)
```

不要模拟强烈正午太阳。

---

## 14.3 后处理

Desktop High：

- SSAO / GTAO；
- subtle Bloom；
- Tone Mapping；
- very subtle Vignette；
- FXAA / SMAA / MSAA 路径按设备测试。

默认不启用：

- 重 DOF；
- 强 Lens Flare；
- 大量粒子；
- 夸张 Chromatic Aberration。

---

# 15. 3D 模型交付规范

## 15.1 文件格式

最终 Runtime：

```text
GLB / glTF 2.0
```

源文件：

```text
.blend
```

---

## 15.2 模型层级

```text
TankRoot
├── S1_HULL
│   ├── hull_shell
│   ├── front_hull
│   ├── driver_hatch
│   ├── side_skirt_L
│   └── side_skirt_R
│
├── S2_TURRET
│   ├── turret_shell
│   ├── turret_ring_proxy
│   ├── commander_hatch
│   └── turret_bustle
│
├── S3_ARMAMENT
│   ├── main_gun_L55A1
│   ├── gun_mantlet
│   ├── coax_mg_proxy
│   └── smoke_launcher_groups
│
├── S4_MOBILITY
│   ├── track_L
│   ├── track_R
│   ├── drive_sprocket_L
│   ├── drive_sprocket_R
│   ├── idler_L
│   ├── idler_R
│   ├── roadwheels_L
│   ├── roadwheels_R
│   └── suspension_proxy
│
├── S5_POWER
│   ├── engine_volume
│   ├── transmission_volume
│   ├── cooling_volume
│   └── apu_volume
│
├── S6_VISION
│   ├── commander_sight
│   ├── gunner_sight
│   └── driver_vision
│
├── S7_PROTECTION
│   ├── protection_shell
│   ├── mine_protection_proxy
│   ├── nbc_proxy
│   └── smoke_system
│
└── S8_CREW
    ├── commander_proxy
    ├── gunner_proxy
    ├── loader_proxy
    └── driver_proxy
```

---

## 15.3 重要规则

### R1

禁止：

```text
Cube.001
Object.027
Mesh_53
```

成为业务节点。

### R2

炮塔 Pivot 必须位于实际旋转轴。

### R3

主炮 Pivot 必须支持独立俯仰。

### R4

驱动轮、负重轮、履带必须单独组织。

### R5

用于爆炸动画的 L2 Group 必须具有明确 Parent。

### R6

外部模型与内部概念层分离。

### R7

内部无法公开准确复原的设备使用：

```text
*_proxy
*_volume
```

明确表示概念示意。

---

## 15.4 extras 元数据

```json
{
  "partId": "commander_sight",
  "systemId": "S6_VISION",
  "displayName": "Commander Panoramic Sight",
  "explodeDir": [0.1, 0.6, 0.2],
  "explodeDistance": 0.45,
  "hotspotAnchor": [0.2, 2.85, -0.15],
  "isPublicDetail": true
}
```

---

# 16. 资产精度分级

## Exterior Accuracy — A

必须尽量准确：

- 外轮廓；
- 炮塔；
- 主炮；
- 车体比例；
- 履带；
- 负重轮；
- 主要观察装置；
- 外挂结构。

## Interior Accuracy — B/C

只有在可靠公开资料支持时制作。

否则：

- 使用系统体块；
- 使用人体 Proxy；
- 使用抽象流向；
- UI 标注“概念示意”。

### 禁止

为了“看起来厉害”而把其他坦克的内部结构复制进 Leopard 2 A7V。

---

# 17. 材质规范

## 17.1 PBR

```text
BaseColor
Normal
ORM
```

ORM：

```text
R = AO
G = Roughness
B = Metallic
```

---

## 17.2 贴图

Desktop：

- Hero exterior：最高 2K；
- 次级部件：1K–2K；
- 通过 atlas 控制材质数量。

Mobile：

- 1K 为主。

使用 KTX2 / Basis 压缩。

---

# 18. 相机系统

## 18.1 Free Camera

Desktop：

- Left drag：Orbit；
- Wheel：Zoom；
- Right drag：有限 Pan。

Mobile：

- 1 finger：Orbit；
- 2 fingers pinch：Zoom；
- 2 fingers drag：Pan。

---

## 18.2 限制

不允许：

- 镜头进入模型内部；
- 穿过地板；
- Orbit 到极端倒置；
- 无限拉远。

---

## 18.3 Presets

V1：

```text
HERO_3Q
FRONT_LOW
LEFT_PROFILE
REAR_POWER
TOP_SYSTEM
```

所有 preset 必须用插值过渡。

---

## 18.4 Focus

点击热点：

```text
CURRENT CAMERA
 ↓
FOCUS PATH
 ↓ 0.7–1.2 s
SELECTED PART
```

动画期间：

- 不直接“硬锁死”全部输入超过必要时间；
- 用户强制拖动可中断动画；
- 中断后回到 Free Camera。

---

# 19. 隐形新手教学

不制作传统 3 步弹窗。

## 第一次进入

### Prompt 1

```text
DRAG TO EXPLORE
```

用户拖动后消失。

### Prompt 2

3–5 秒后，一个精选热点进行轻微脉冲。

```text
DISCOVER
```

用户点中任一热点后永久结束教学。

帮助菜单提供：

```text
Controls
Replay Intro
Replay Tour
```

---

# 20. 前端状态机

不要使用大量互相独立的 Boolean。

建议：

```ts
type ExperienceMode =
  | 'intro'
  | 'explore'
  | 'guided';

type DisplayMode =
  | 'exterior'
  | 'systems'
  | 'crew'
  | 'xray'
  | 'exploded';

type CameraMode =
  | 'cinematic'
  | 'free'
  | 'focusing';

type QualityTier =
  | 'low'
  | 'medium'
  | 'high';
```

主 Store：

```text
app
├── experienceMode
├── displayMode
├── cameraMode
├── selectedSystemId
├── selectedPartId
├── explodedAmount
├── qualityTier
├── language
├── reducedMotion
└── introSeen
```

所有：

- UI；
- 模型材质；
- hotspot；
- camera；
- panel；

都从 Store 派生。

---

# 21. 内容数据结构

建议：

```text
/content
  vehicle.json
  systems.json
  parts.json
  hotspots.json
  tour.json
  sources.json
```

---

## 21.1 `vehicle.json`

```json
{
  "id": "leopard_2_a7v",
  "name": "Leopard 2 A7V",
  "category": "Main Battle Tank",
  "crew": 4,
  "combatWeightTonnes": 63.9,
  "enginePowerPS": 1500,
  "mainGun": "120 mm L55 A1",
  "lengthM": 10.97,
  "widthM": 3.76,
  "heightM": 3.03,
  "topSpeedKmh": 68,
  "sourceRefs": ["S1", "S2", "S3"]
}
```

---

## 21.2 `parts.json`

```json
{
  "id": "commander_sight",
  "systemId": "S6_VISION",
  "nodeName": "commander_sight",
  "nameZh": "车长周视观察系统",
  "nameEn": "Commander Panoramic Sight",
  "summaryZh": "帮助车长独立观察周围环境。",
  "facts": [
    "具备日间观察能力",
    "公开资料提及第三代热成像能力",
    "支持车长进行独立环境观察"
  ],
  "descriptionZh": "……",
  "related": ["gunner_sight", "driver_vision"],
  "sourceRefs": ["S4"]
}
```

---

# 22. Guided Tour 数据结构

```json
{
  "chapterId": "mobility",
  "titleZh": "64 吨级机器为什么还能快速运动？",
  "steps": [
    {
      "camera": "REAR_POWER",
      "duration": 1.2,
      "action": "highlight",
      "targets": ["engine_volume"]
    },
    {
      "duration": 0.8,
      "action": "highlight",
      "targets": ["transmission_volume"]
    },
    {
      "duration": 1.0,
      "action": "highlight",
      "targets": ["drive_sprocket_L", "drive_sprocket_R"]
    },
    {
      "duration": 1.5,
      "action": "highlight",
      "targets": ["track_L", "track_R"]
    }
  ]
}
```

---

# 23. 技术栈

## 23.1 V1

```text
Vite
React
TypeScript
React Three Fiber
Three.js
@react-three/drei
Zustand
GSAP
Framer Motion
Postprocessing
```

建议：

- **GSAP**：镜头 / 3D 时间线；
- **Framer Motion**：DOM UI；
- 避免同一个属性同时被两个动画系统控制。

---

## 23.2 Renderer

### P0

WebGL2。

### P2

评估 WebGPU。

不要在 V1 同时维护两个完整渲染路径。

---

# 24. 文件与项目结构建议

```text
src/
├── app/
│   ├── App.tsx
│   └── store.ts
│
├── scene/
│   ├── TankScene.tsx
│   ├── TankModel.tsx
│   ├── Lighting.tsx
│   ├── Environment.tsx
│   └── PostFX.tsx
│
├── camera/
│   ├── CameraRig.tsx
│   ├── presets.ts
│   └── focus.ts
│
├── systems/
│   ├── ExteriorMode.tsx
│   ├── SystemsMode.tsx
│   ├── CrewMode.tsx
│   ├── XrayMode.tsx
│   └── ExplodedMode.tsx
│
├── hotspots/
│   ├── HotspotLayer.tsx
│   └── Hotspot.tsx
│
├── tour/
│   ├── GuidedTour.tsx
│   └── TourDirector.ts
│
├── ui/
│   ├── TopBar.tsx
│   ├── ModeDock.tsx
│   ├── InfoCard.tsx
│   ├── ExplodeSlider.tsx
│   └── QualityNotice.tsx
│
├── content/
│   ├── vehicle.json
│   ├── systems.json
│   ├── parts.json
│   ├── hotspots.json
│   ├── tour.json
│   └── sources.json
│
└── lib/
    ├── gltf.ts
    ├── quality.ts
    └── analytics.ts
```

---

# 25. 加载策略

## Stage 0 — Shell

HTML / CSS / Logo。

## Stage 1 — Preview

低分辨率背景 / 模型 silhouette。

## Stage 2 — Interactive Low LOD

先让用户可操作。

## Stage 3 — Exterior High

后台替换更高质量外部模型 / 纹理。

## Stage 4 — On Demand

用户进入：

- X-Ray；
- Crew；
- Exploded；

再加载内部 proxy / 深度资源。

---

# 26. 性能预算

## 26.1 测试环境

不再使用模糊的“4G”。

统一 Lighthouse / DevTools Profile：

```text
Downlink: 10 Mbps
Latency: 100 ms
CPU: 4× slowdown
Viewport: 1440 × 900
```

---

## 26.2 网络预算

| 项 | 目标 |
|---|---:|
| HTML/CSS/initial JS gzip | ≤ 1.2 MB |
| Preview / Loader | ≤ 0.5 MB |
| Low-LOD interactive model | ≤ 5 MB |
| High exterior incremental | ≤ 15 MB |
| Interior / explode on demand | ≤ 10 MB |
| 首次完整 session 总 3D 下载 | 建议 ≤ 30 MB |

---

## 26.3 Geometry

Desktop High：

- 约 150k–350k visible triangles 为优先目标；
- 复杂版本可以更高，但必须通过 GPU 测试。

Mobile：

- 50k–150k 目标区间；
- 使用更低 LOD。

不要把“面数越高越高级”作为目标。

---

## 26.4 Draw Calls

- 主 Hero 场景尽量 < 150；
- Mobile 尽量 < 80；
- 避免每个小部件独立材质。

---

# 27. 自适应质量

启动时根据：

- DPR；
- GPU renderer；
- FPS sample；
- device memory；
- mobile / desktop；

选择：

```text
LOW
MEDIUM
HIGH
```

如果连续 3 秒 FPS 低于阈值：

依次降低：

1. DPR；
2. SSAO；
3. shadow resolution；
4. reflection；
5. particles；
6. model LOD。

---

# 28. Mobile 策略

手机不是把桌面版按比例缩小。

## Mobile 默认

- 信息卡 Bottom Sheet；
- Dock 保留 4 个主要入口；
- Search / More 折叠；
- 更低 LOD；
- 关闭重后处理；
- X-Ray 使用 shell hide fallback。

## 不建议

手机首版强行支持复杂剖切。

---

# 29. 音效

音效服务“重量感”，不是战争氛围。

允许：

- Logo 低频；
- 模型 reveal 的机械低频；
- 模式切换轻微 click；
- Explode 滑杆节点 subtle mechanical tick；
- 系统高亮 ambient pulse。

避免：

- 枪炮声；
- 爆炸音；
- 战斗喊话；
- 夸张战争音乐。

提供 Mute。

默认音量克制。

---

# 30. 无障碍

必须：

- Keyboard 能切换主要模式；
- Hotspot 具有可访问 label；
- Info card 可用屏幕阅读器；
- `prefers-reduced-motion`；
- 字体对比达到 WCAG AA；
- 颜色不是唯一信息编码；
- 所有动画都有文本解释。

---

# 31. 科普准确性与合规

## 31.1 来源优先级

```text
1. Bundeswehr 官方
2. KNDS 官方
3. Rheinmetall 等公开厂商资料
4. 博物馆 / 研究机构
5. Wikimedia Commons（图像参考，核对许可）
6. 高质量模型 / 出版物作为外形辅助
```

论坛、游戏 Wiki、短视频：

**不得作为核心事实唯一来源。**

---

## 31.2 资料字段

每条事实建议包含：

```json
{
  "sourceId": "S1",
  "verified": true,
  "verifiedAt": "2026-08-29"
}
```

---

## 31.3 安全边界

产品可以讲：

- 基础结构；
- 历史；
- 系统功能；
- 工业设计；
- 基础物理；
- 公开性能；
- 乘员分工；
- 版本演进。

产品不讲：

- 装甲弱点坐标；
- 具体易损部位；
- 穿甲计算；
- 战术打法；
- 打击角度；
- 弹药制造；
- 维修拆装流程；
- 真实操作 SOP。

---

# 32. 版权与资产合规

所有资产进入仓库前填写：

```text
Asset Name
Author
Source URL
License
Modification Allowed
Attribution Required
Commercial Use Allowed
Local Copy Path
```

### 特别规则

Bundeswehr / KNDS 官网图片：

- 可用于研究和视觉核对；
- 未确认授权时不得直接作为产品正式素材发布。

优先正式使用：

- 自制渲染图；
- 自建模型；
- 明确 CC0 / CC BY / CC BY-SA 的素材；
- 已获得商业授权的模型 / HDRI / 纹理。

---

# 33. 埋点

## Acquisition / Performance

```text
app_loaded
low_lod_ready
high_lod_ready
intro_skip
intro_complete
fps_quality_downgrade
```

## Explore

```text
first_orbit
hotspot_open
system_select
xray_enter
explode_enter
explode_max_depth
crew_select
camera_preset
```

## Guided

```text
tour_start
chapter_start
chapter_complete
tour_takeover
tour_exit
```

---

# 34. P0 / P1 / P2 范围

## P0 — 必须完成

### WOW Experience

- Cinematic Intro；
- Hero lighting；
- 电影级 Camera Rig；
- Sound baseline。

### Core Explore

- Orbit / Zoom；
- Camera presets；
- 16 core hotspots；
- Info Card；
- Systems Mode。

### Signature

- Stylized X-Ray；
- Exploded View；
- Crew Mode。

### Guided

- SCALE；
- MOBILITY；
- CREW。

### Engineering

- 数据驱动；
- Zustand state；
- Responsive；
- Progressive loading；
- Quality tier；
- Error fallback。

---

## P1

- VISION Tour；
- SYSTEMS Tour；
- EVOLUTION；
- 搜索；
- ALL SYSTEMS 深度目录；
- 中英双语完善；
- 截图 / 分享；
- 额外热点；
- 更精细内部概念图。

---

## P2

- 多型号数字展品；
- 型号横向对比；
- WebGPU Enhancement；
- WebXR / AR；
- 展馆 kiosk；
- CMS；
- 教学模式；
- 学习进度。

---

# 35. 首版明确不做

```text
❌ 80–120 热点
❌ 战斗场景
❌ 驾驶模拟
❌ 射击模拟
❌ 弹道
❌ 穿深
❌ 弱点
❌ 完整精密内构
❌ 全模型实时物理
❌ WebGPU 双渲染器
❌ 大型后端
❌ 用户账号系统
```

---

# 36. 异常状态

## Model failed

显示：

```text
3D ASSET FAILED TO LOAD
[RETRY]
[ENTER LIGHT MODE]
```

Light Mode：

- 展示预渲染 360° Turntable；
- 保留文字科普。

## Low Memory

自动进入 Low Quality，并弹一次轻提示：

```text
已为当前设备降低部分视觉效果
```

不弹技术错误。

---

# 37. 开发里程碑

## M0 — Interaction Prototype

目标：

先证明“帅”和“可交互”。

交付：

- 单一临时模型；
- Cinematic Intro；
- Orbit；
- Camera Rig；
- 3 个热点；
- X-Ray prototype；
- Exploded prototype。

通过标准：

> 站在用户角度已经能够感受到最终产品气质。

---

## M1 — Asset Pipeline

- 正式外部模型；
- 节点命名；
- Pivot；
- LOD；
- KTX2；
- explode metadata。

---

## M2 — P0 Core

- 16 hotspots；
- Systems；
- Crew；
- X-Ray；
- Exploded；
- Info Card。

---

## M3 — Guided Story

- SCALE；
- MOBILITY；
- CREW；
- 声音；
- 字幕；
- 镜头。

---

## M4 — Optimization

- Mobile；
- quality tier；
- loading；
- memory；
- accessibility；
- browser matrix。

---

## M5 — Content QA

- 所有参数核验；
- Source ID；
- 拼写；
- 中英文；
- 车型一致性；
- 版权清单。

---

# 38. 工程验收 Checklist

## 视觉

- [ ] 首次进入不是直接出现裸模型。
- [ ] Intro 具备清晰的 Reveal 节奏。
- [ ] 默认界面没有常驻 260 px 目录树。
- [ ] 3D 模型始终是首要视觉主体。
- [ ] UI 无军事游戏 HUD 感。
- [ ] Lighting 具有工业展览感。
- [ ] X-Ray 不是普通玻璃透明。
- [ ] Exploded 具有层级关系。

## 车型

- [ ] 型号明确为 Leopard 2 A7V。
- [ ] 主炮为 120 mm L55 A1。
- [ ] 乘员为 4 人。
- [ ] Loader 存在。
- [ ] 不存在 autoloader 节点。
- [ ] 不存在 ammo carousel 自动装弹机设定。
- [ ] A7V 主模型不默认安装 Trophy。
- [ ] A7A1 / A8 信息只在 Evolution 中出现。
- [ ] 外观参考完成二次核对。

## 3D

- [ ] Turret pivot 正确。
- [ ] Gun pivot 正确。
- [ ] Track 单独分组。
- [ ] Drive sprocket 单独分组。
- [ ] explode group 具有 parent。
- [ ] 无业务节点使用 `Cube.001` 命名。
- [ ] proxy 内构明确标记。

## Interaction

- [ ] 第一次拖动立即接管镜头。
- [ ] Hotspot 点中后相机运动平滑。
- [ ] 相机动画可被用户打断。
- [ ] Mode 切换可逆。
- [ ] Explode slider 可逆。
- [ ] Slider 有磁吸节点。
- [ ] 退出模式能完整恢复模型。

## Performance

- [ ] 指定测试网络下低模 ≤ 5 s 可交互。
- [ ] Desktop ≥ 50 FPS。
- [ ] Mobile ≥ 30 FPS。
- [ ] 没有持续内存增长。
- [ ] 多次切换 X-Ray / Explode 不产生材质泄漏。
- [ ] 低性能设备自动降级。

## Content

- [ ] 每个核心事实有 sourceRef。
- [ ] 没有混用其他坦克参数。
- [ ] 没有装甲厚度 / 穿深 / 弱点数据。
- [ ] 信息卡首屏不超过 3 个事实。
- [ ] 长文默认折叠。
- [ ] 所有外部资产完成 license 登记。

---

# 39. zcode 实施原则

以下规则视为工程强约束。

## Rule 1

**先完成 M0 视觉原型，再扩充内容。**

不要先写 80 个 JSON。

---

## Rule 2

模型是“数据源”，不是单纯一张 3D 图片。

节点命名必须稳定。

---

## Rule 3

所有车型知识不得硬编码在组件。

```text
❌ <div>63.9 t</div>

✅ vehicle.combatWeightTonnes
```

---

## Rule 4

Camera animation 集中管理。

不要每个组件各自 tween camera。

---

## Rule 5

材质状态集中管理。

不要进入 X-Ray 时临时 clone 100 个 material 后不释放。

---

## Rule 6

所有效果必须有 Low Quality fallback。

---

## Rule 7

所有复杂效果开发前先做性能 Spike。

尤其：

- transparency；
- outline；
- SSAO；
- HTML hotspot；
- high DPR；
- explode animations。

---

## Rule 8

视觉验收优先于“功能数量”。

如果：

> 16 个热点做得高级

和：

> 80 个热点做得普通

只能选一个，必须选前者。

---

# 40. 产品最终体验标准

用户第一次打开：

> “这不是一个普通网页。”

30 秒：

> “我可以自己观察这辆机器。”

2 分钟：

> “原来动力、履带、观察和乘员是这样联系起来的。”

5 分钟：

> “原来现代坦克不是只有炮和装甲，而是一整套复杂系统。”

如果用户只记住：

```text
63.9 t
1500 PS
120 mm
```

产品没有真正成功。

如果用户记住：

> “四个人和多个系统共同组成了一辆能感知、移动、供能和工作的复杂机器。”

产品才完成了真正的科普目标。

---

# 附录 A — V1 数据锁

```json
{
  "vehicle": "Leopard 2 A7V",
  "crew": 4,
  "crewRoles": [
    "Commander",
    "Gunner",
    "Loader",
    "Driver"
  ],
  "mainGun": "120 mm L55 A1",
  "combatWeightTonnes": 63.9,
  "enginePowerPS": 1500,
  "enginePowerKW": 1100,
  "lengthM": 10.97,
  "widthM": 3.76,
  "heightM": 3.03,
  "topSpeedKmh": 68,
  "driverVision": "SPECTUS",
  "activeProtectionOnBaseA7V": false
}
```

---

# 附录 B — 3D 节点禁止项

以下节点出现即视为车型模型 QA 不通过：

```text
autoloader
ammo_carousel
125mm_gun
aps_trophy
aps_launcher
aps_radar
crew_3
```

说明：

- `aps_*` 可以存在于独立的 `A7A1_VARIANT` 资产包；
- 不得挂在 `LEOPARD_2_A7V` 基础模型树中。

---

# 附录 C — Source JSON 示例

```json
[
  {
    "id": "S1",
    "organization": "Bundeswehr",
    "title": "Waffensysteme und Großgerät",
    "url": "https://www.bundeswehr.de/resource/blob/5031824/ada0a39d7f58913c5c04c81c261d370c/waffensysteme-und-grossgeraet-data.pdf",
    "type": "official",
    "verifiedAt": "2026-08-29"
  }
]
```

---

# 附录 D — 素材目录建议

```text
assets/
├── models/
│   ├── leopard_a7v_low.glb
│   ├── leopard_a7v_high.glb
│   └── leopard_a7v_internal_proxy.glb
│
├── textures/
│
├── environment/
│
├── audio/
│   ├── intro_low_rumble.ogg
│   ├── ui_tick.ogg
│   └── mechanical_snap.ogg
│
├── reference/
│   └── README_LICENSES.md
│
└── attribution/
    └── assets.json
```

---

# 附录 E — 内容审核标记

内容状态：

```text
DRAFT
 ↓
SOURCE_CHECKED
 ↓
MODEL_MATCHED
 ↓
COPY_EDITED
 ↓
APPROVED
```

只有 `APPROVED` 内容进入生产环境。

---

# 附录 F — 来源与许可登记

## S1 — Bundeswehr：Waffensysteme und Großgerät

用途：

- A7V 基础尺寸；
- 重量；
- 乘员；
- 120 mm 主炮；
- 发动机功率；
- 速度；
- SPECTUS；
- 车长 / 炮长热成像相关公开信息。

URL：

https://www.bundeswehr.de/resource/blob/5031824/ada0a39d7f58913c5c04c81c261d370c/waffensysteme-und-grossgeraet-data.pdf

---

## S2 — Bundeswehr：Kampfpanzer Leopard — Versionen

用途：

- Leopard 2 型号演进；
- A7 → A7V；
- A7V L55 A1；
- A7V 改进方向；
- A7A1 Trophy；
- A8。

URL：

https://www.bundeswehr.de/de/ausruestung-technik-bundeswehr/kampfpanzer-leopard-versionen-bundeswehr

---

## S3 — Bundeswehr：Der Kampfpanzer Leopard 2

用途：

- 4 人乘员组成；
- 观察 / 热成像；
- A7V 公开升级描述。

URL：

https://www.bundeswehr.de/de/ausruestung-technik-bundeswehr/landsysteme-bundeswehr/leopard-2

---

## S4 — KNDS：LEOPARD 2 A7

用途：

- 120 mm / L55；
- Leopard 2 A7/A7V 产品级公开描述；
- 外形与系统核验。

URL：

https://knds.com/en/products/systems/leopard/leopard-2-a7

---

## S5 — Bundeswehr：Leopard 2 A7A1 / Trophy

用途：

- 明确 Trophy 是 A7A1 的主要公开特征；
- 避免把 A7A1 配置错误套入 A7V。

URL：

https://www.bundeswehr.de/de/meldungen/leopard-2-unsichtbares-schutzschild-5853144

---

## S6 — Poly Haven

用途：

- CC0 HDRI；
- 场景材质；
- 环境参考。

URL：

https://polyhaven.com/

许可：

CC0，正式使用前仍需在资产登记表中记录具体资源版本。

---

## S7 — Wikimedia Commons

用途：

- 外形参考；
- 可按单个文件许可选择正式图片。

URL：

https://commons.wikimedia.org/

注意：

每张图片许可证不同，必须逐项登记，不得默认全部可自由商业使用。

---

# 附录 G — 产品负责人最终签批意见

**PRD V2.0：批准进入 M0 Interaction Prototype。**

工程团队在开始正式内容填充或高精度建模前，必须优先验证：

1. Cinematic Intro 是否达到视觉标杆；
2. Hero Tank 是否在桌面与移动端稳定运行；
3. Camera Rig 是否顺滑；
4. X-Ray 是否具有清晰、克制的技术视觉；
5. Exploded View 是否真正体现系统层次；
6. 数据驱动是否建立；
7. Leopard 2 A7V 车型信息是否保持一致。

未经产品验收，不得以“先把功能做全”为理由跳过 M0。

---

**End of PRD V2.0**
