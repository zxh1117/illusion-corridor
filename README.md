# 错位碑廊 · Illusion Match (WebGL 3D & HTML5 Canvas 2D)

一款融合《纪念碑谷》视错觉几何建筑与多层三消玩法的治愈系网页解谜游戏。**零外部依赖、纯原生 ES Modules**，同时提供 **WebGL 3D 实时光影引擎** 与 **HTML5 Canvas 2D 矢量等轴引擎**，内置 **中文 / English / 日本語 / 한국어** 四语界面切换，并与微信小游戏版 100% 同步全部 **10 章 100 幕** 手工关卡。

![错位碑廊封面](assets/icon.jpg)

## 在线试玩（GitHub Pages）

- **统一入口（默认 WebGL 3D，可实时切换 HTML5 2D）**：https://zxh1117.github.io/illusion-corridor/
- **WebGL 3D 专版**：https://zxh1117.github.io/illusion-corridor/webgl.html
- **HTML5 Canvas 2D 专版**：https://zxh1117.github.io/illusion-corridor/html.html
- **100 关自动化数学校验**：https://zxh1117.github.io/illusion-corridor/tools/audit100.html

## 双引擎入口

| 入口文件 | 渲染引擎 | 特色说明 |
| :--- | :--- | :--- |
| `index.html` | **WebGL 3D + HTML5 2D 双引擎统一入口** | 默认启动 WebGL 3D（不支持时自动回退 HTML5 2D），支持局内实时无损切换引擎 |
| `webgl.html` | **原生 WebGL 3D 架构引擎** | 自定义 GLSL 天空/星尘/极光着色器、陶瓷高光与半影照明、3D 悬空技能模型、0° 视错觉分层与 360° 自由拖拽俯仰观景 |
| `html.html` | **HTML5 Canvas 2D 引擎** | 与微信小游戏版完全一致的矢量等轴渲染，兼容所有浏览器与低配设备 |
| `tools/audit100.html` | **100 关自动化数学校验工具** | 校验全部 100 幕无开局自消、无重叠、星门成对、首步可解且可通关 |

> 支持通过 URL 参数指定引擎与语言：`?mode=webgl` / `?mode=html`，`?lang=zh` / `en` / `ja` / `ko`。

## 核心玩法与特色

- **10 章 100 幕完整战役**：涵盖初入碑廊、镜穹云殿、倒悬星海、镜像沙海、永恒圣穹、绯樱浮庭、深渊琉璃、黄金日晷、极夜星辰、苍穹神殿，全部通过自动化数学校验（`100/100 PASS`）。
- **视错觉机关系统**：
  - 平移浮桥（横/纵双轴）、垂直升降碑柱、反向联动双桥/双柱、3×3 旋转尖塔；
  - **灵光返步**：移动或旋转机关后直接触发三消自动返还步数；
  - 1~5 层叠砖、双层重封石板、三联星门（A/B/C 跨岛传送）、倒悬反重力与乌鸦守卫。
- **五声音阶琴块（Web Audio 实时合成）**：青瓷 Do、珊瑚 Re、琥珀 Mi、钴蓝 Sol、紫藤 La，轻触即奏单音，连消奏响五声和弦与竖琴滑音。
- **3D 悬空几何技能**：4 连折光棱镜（光束清行/列）、L/T 5 连回响圣钟（3×3 震荡波）、直 5 连星辰图腾（全图同色星弧清除）。
- **纪念明信片导出**：通关或游玩任意时刻点击右上角 `❖`（或按 `P`）一键导出高清 PNG 纪念明信片。

## 操作与快捷键

- **鼠标 / 触控**：
  - 拖动金色浮桥 / 升降柱 / 尖塔把手，或点击底部机关按钮改变空间结构；
  - 点击或滑动相邻音块交换消除（跨层视错觉接缝与成对星门均可直接交换）；
  - 点击白衣寻光者进入「引领模式」，沿已点亮的金色圣路自由前行；
  - **WebGL 3D 自由观景**：在空白天空区域拖拽可 360° 环绕与俯仰观察立体结构（不消耗步数），滚轮缩放。
- **键盘快捷键**：
  - `Q` / `E`：左右旋转 90° 视角（0 步数）
  - `Space` / `0`：平滑回正至 0° 视错觉视角
  - `H`：智能提示 | `R`：重置本关 | `L`：打开 100 关目录 | `P`：保存明信片 PNG | `M`：静音切换

## 本地运行

零构建步骤，使用任意静态服务器即可运行：

```bash
python3 -m http.server 8126
# 或使用 Node: npx serve .
```

然后访问：
- 统一入口：`http://localhost:8126/`
- WebGL 3D 专版：`http://localhost:8126/webgl.html`
- HTML5 2D 专版：`http://localhost:8126/html.html`
- 100 关校验：`http://localhost:8126/tools/audit100.html`

## 项目结构

```text
.
├── index.html              # 统一入口（默认 WebGL 3D，可实时切换 HTML5 2D）
├── webgl.html              # WebGL 3D 独立入口
├── html.html               # HTML5 Canvas 2D 独立入口
├── style.css               # 玻璃态响应式 HUD 与 100 关章节抽屉样式
├── assets/
│   └── icon.jpg            # 封面与图标
├── docs/
│   └── wx_level_and_iaa_design.md
├── tools/
│   └── audit100.html       # 100 幕全自动数学校验页
├── .github/workflows/
│   └── pages.yml           # GitHub Pages 自动部署工作流
└── js/
    ├── engine.js           # 核心视错觉投影图与多层三消引擎
    ├── levels.js           # 第 1–2 章关卡与总导出
    ├── levels_ext.js       # 第 3–5 章关卡蓝图
    ├── levels_ch6_10.js    # 第 6–10 章关卡蓝图
    ├── audio.js            # 五声音阶 Web Audio 合成器
    ├── i18n.js             # 中 / 英 / 日 / 韩 四语本地化与 100 幕多语标题库
    ├── web_platform.js     # Web 存档、适配与明信片 PNG 导出
    ├── renderer_webgl.js   # 原生 WebGL 3D GLSL 着色器与网格渲染引擎
    ├── renderer2d.js       # HTML5 Canvas 2D 矢量等轴渲染引擎
    └── main.js             # 双引擎热切换与统一游戏主控制器
```

## GitHub Pages 自动发布

仓库已内置 `.github/workflows/pages.yml`。推送到 GitHub 后，在仓库 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions**，即可自动发布为在线可玩的 WebGL 3D & HTML5 网页游戏。
