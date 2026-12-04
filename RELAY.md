# 项目接力文档 — Personal Website

> 最后更新：2026-12-04 | 同步 11 个实战项目（含 `/momotalk` 静态托管）、`RevealText` 整行揭示修复、性能与滚动交互优化、项目元数据去耦及内置测试套件（基于 `464efae` 拆解修复）
> Commit: 见 git log（本文末「Git 历史摘要」）

---

## 1. 项目概览

| 属性 | 值 |
|------|----|
| 项目名 | personal-website |
| 仓库 | `ForJiang/ForJiang.github.io` |
| 线上地址 | https://forjiang.github.io |
| 框架 | Next.js 14.2.35 (App Router, 静态导出，`output: "export"`) |
| 语言 | TypeScript 5 |
| UI 库 | shadcn/ui (default style, slate color) + Tailwind CSS 3.4 |
| 视觉特效 | `@paper-design/shaders-react` 0.0.81 (LiquidMetal shader) + Canvas 鼠标轨迹 |
| 动画 | 无动画库——全部纯 CSS transition/animation（globals.css）+ 单例 IO 钩子（lib/use-in-view.ts） |
| 国际化 | 客户端四语切换（zh/en/ja/zh-TW），默认英文，localStorage 记住手动选择（`components/language-context.tsx`） |
| 部署 | GitHub Actions → GitHub Pages (静态导出 `out/`)，用户主站根路径，无 basePath |
| 包管理 | npm (有 package-lock.json，`--no-save` 装 sharp / playwright 不写进依赖) |
| Git 分支 | main |

## 2. 目录结构

```
personal-website/
├── .github/workflows/deploy.yml  # GitHub Actions 自动部署
├── app/                           # Next.js App Router (无 src/ 前缀)
│   ├── layout.tsx                 # 根布局: Inter 字体, metadata, lang="en", favicon 内联 data URI, 播放器 preconnect, WebKit 打类脚本
│   ├── page.tsx                   # 整站单页: Hero/关于/技能/实战项目/插画/视频/联系/页脚 + 灯箱
│   ├── sitemap.ts / robots.ts     # 构建期生成 sitemap.xml / robots.txt（静态导出原生支持）
│   └── globals.css               # Tailwind directives + shadcn CSS 变量 + 行距收口 + .shader-bg + reveal 动画 + .menu-collapse（移动端菜单开合）
├── components/
│   ├── brand-icons.tsx           # Bilibili / Pixiv / X / Telegram 官方标志 (simple-icons, CC0)
│   ├── enter-block.tsx           # 区块级入场包装（单例 IO 触发一次 + CSS 过渡）
│   ├── img-reveal.tsx            # 图片擦除揭示包装（复用自 AL-1S，与悬停缩放解耦）
│   ├── language-context.tsx      # 全站语言状态 (Provider + useLanguage)
│   ├── lightbox.tsx              # 全屏原图查看器 (dynamic 按需加载，挂载级焦点锁 + Save-Data 判据)
│   ├── liquid-metal-background.tsx # 全站固定液态金属背景 + 画质自适应 + 降动态偏好静止
│   ├── mouse-trail.tsx           # 鼠标流光轨迹（精细指针限域 + 帧率无关 dt + 离屏光晕）
│   ├── site-nav.tsx              # 全站导航 (含 #gallery 锚点 + 平滑滚动 + 移动端菜单开合过渡)
│   ├── site-shell.tsx            # 页面外框 (背景 + 轨迹 + 导航 + main + footer 地标分离)
│   ├── video-player.tsx           # 视频点击播放（封面 + 播放键 → autoplay 注入播放器）
│   └── ui/
│       ├── badge.tsx / button.tsx / card.tsx   # shadcn/ui 组件 (已裁掉未用变体，Button 支持 href 真实 <a>)
│       ├── liquid-metal-hero.tsx               # Hero 区 (居中平衡占位 + 双 CTA)
│       ├── origin-button.tsx                   # 指针扩散填充按钮
│   │   ├── project-album-menu.tsx              # 上方大展示 + 下方三行渐暗竖向滚轮切歌菜单（11 项）
│   │   └── reveal-text.tsx                     # 整行/逐字模糊上浮揭示动画 (纯 CSS transition，默认 stagger=0)
│   ├── lib/
│   │   ├── favicon-inline.ts         # 主图标的圆角 PNG 内联 data URI
│   │   ├── i18n.ts                   # 四语（zh / en / ja / zh-TW）文案字典 + 11 个实战项目文案
│   │   ├── image-variants.ts         # 由脚本生成的图片变体清单
│   │   ├── origin-math.ts            # OriginButton 指针覆盖圆径几何计算
│   │   ├── projects.ts               # 11 个项目单一事实源（repo/demo）与曲目步进纯函数
│   │   ├── reveal-units.ts           # RevealText 码点拆字与 BLUR_UNIT_CAP 常量
│   │   ├── ui-kit.ts                 # 全站共用样式常量 + rAF 合批卡片 spotlight 追踪
│   │   ├── use-in-view.ts            # 单例 IntersectionObserver「进入视口一次」钩子
│   │   └── utils.ts                  # cn() 工具函数
│   ├── public/
│   │   ├── favicon-<hash8>.jpg / favicon-rounded-<hash8>.png   # apple-touch / 高分辨率图标
│   │   ├── images/                   # 4 张插画的 3864×2176 WebP q90 原图（约 2.76MB，连变体共 3.44MB）
│   │   └── momotalk/                 # 静态托管 MomoTalk v1.30.1 Web 版（17.65MB，含 AI/语音扩展）
│   ├── assets/
│   │   └── favicon-master.png       # 图标/分享卡源图（故意不进 public/：运行时无请求）
│   ├── scripts/
│   │   ├── generate-images.mjs       # 母版 → 响应式变体生成脚本 (需 --no-save 装 sharp)
│   │   └── run-tests.mjs             # 零新增依赖测试运行器（tsc 编译 + node --test）
│   ├── tests/                        # 单元测试与静态导出产物契约回归套件
├── README.md / RELAY.md          # 项目文档 (README 是主文档，坑与实测都在里面)
├── components.json                # shadcn/ui 配置
├── next.config.js                 # output:"export", images.unoptimized
├── tailwind.config.ts             # content 必须含 app/ components/ lib/ 三处
├── postcss.config.js              # tailwindcss + autoprefixer
├── tsconfig.json                  # strict, @/* → ./*
└── package.json
```

## 3. 架构分析

### 3.1 单页滚动架构

整站是单页（`app/page.tsx` 顶部 `"use client"`），`Home()` 包 `LanguageProvider` → `HomeContent` 渲染 `SiteShell`（固定背景 + 鼠标轨迹 + 导航）+ 六个锚点区块：

| 锚点 | 内容 |
|------|------|
| `about` | 玻璃拟态自我介绍面板，高中生/学习者身份 |
| `skills` | 技术栈分组卡片（前端与可视化 / 浏览器端 AI 与媒体 / 工程与算法） |
| `projects` | 上方大面积当前项目展示 + 下方三行渐暗竖向滚轮切歌菜单（11 个离线工具，每次仅显示 3 项，支持滚轮边界放行/触屏水平滑切/点击/方向键切歌） |
| `gallery` | AI 插画卡片（4 张，封面固定 16:9，点击开灯箱） |
| `videos` | 视频点击播放：封面 WebP + 播放键，点击注入 autoplay 播放器（iframe，1440px 上限） |
| `contact` | 邮件 / GitHub / Bilibili / Pixiv / X / Telegram 六个真实 `<a>` 链接 + 页脚同款图标 |

导航常驻但**不参与逐字动画**（反复进入视口，错峰显碎）。Hero 两个按钮平滑滚动到 `projects` / `contact`。**用户明确要求过：技能与实战项目不拆子路由**（曾拆成 /skills、/projects 又合并回来，不要重做）。

### 3.2 视觉系统

**核心设计不变量** (不可破坏):
1. 液态金属 shader 是全站 **fixed 固定背景** (`-z-10`), 不在 Hero 内部
2. 全站 **单一深色主题**, 暗色/亮色切换已移除
3. 所有内容区使用 **半透明深色玻璃面板** (`bg-black/35~40 + backdrop-blur`), 不能用不透明背景
4. 文字系统全部 **白色** + text-shadow, 不能引入 `bg-background`/`text-foreground` 等主题色
5. 鼠标轨迹是 **纯白色** (lighter 混合模式), 没有深浅色分支
6. `body` 底色 = 着色器 `colorBack`（`#0a0a0c`），兜住 iOS 工具栏收起时 fixed 背景露出的黑带

**样式常量** (定义在 `lib/ui-kit.ts`，注意: 这个目录必须进 `tailwind.config.ts` 的 content):
- `SECTION_BADGE = "bg-white/10 text-white border-white/25"`
- `TEXT_SHADOW = "[text-shadow:0_2px_18px_rgba(0,0,0,0.78),0_0_8px_rgba(0,0,0,0.55)]"`
- `GLASS_CARD = "border-white/15 bg-black/40 backdrop-blur-sm"`
- `GLASS_TAG = "bg-white/10 text-white/85 border-transparent"`
- `SECTION_SHELL = "min-h-screen flex flex-col justify-center bg-black/35 py-24 scroll-mt-16"`

### 3.3 自适应画质系统

`liquid-metal-background.tsx` 实现了四档画质控制（按像素总数，非分辨率）:
- 档位: 1920×1080×4 ≈8.3MP（1440p 级 Retina 原生精度）→ 2560×1440 → 1920×1080 → 1280×720
- 判据: 从最高档起步，**先等连续 8 帧回到正常帧时**（剔掉 setMaxPixelCount 触发的
  resize/重编长帧对 p95 的污染，实测不剔会一路误降到底）再正式采 60 帧，取
  `max(median, p90×0.8) ≤ 17.5ms`（≈57fps 预算）即停；稳定等待超 240 帧按最差处理
- 通过 `paperShaderMount.setMaxPixelCount()` API 调节；cancelled 标志防卸载后继续跑

### 3.4 国际化

`lib/i18n.ts` 导出 `translations` 字典, 类型 `Lang = "zh" | "en" | "ja" | "zh-TW"`（四语：简体/英/日/繁）:
- 首帧固定英文（`useState<Lang>("en")`，与 `layout.tsx` 的 `<html lang="en">` 一致，否则注水失败）
- 挂载后 `useEffect` 只恢复 localStorage 里手动切过的选择，不再跟随浏览器语言
- 切换按钮在导航栏 (桌面端和移动端都有)，点击弹出四语菜单直接选择，同时改 `document.documentElement.lang`（zh→zh-CN、zh-TW→zh-TW、ja→ja）
- 所有 UI 文案通过 `t.xxx` 引用, 新增文案需四语补齐

### 3.5 图片与灯箱

- 封面: `<picture>` + AVIF/WebP srcset (`lib/image-variants.ts` 的 `IMAGE_SIZES`)，容器固定 16:9
- 灯箱: `dynamic()` 按需加载；`gallery` 区块进入视口时预载 chunk + 按 2.5s 间隔预热全部 3864×2176 WebP q90 原图（四张约 2.8MB；Save-Data 不预热）；桌面端悬停卡片立即预热该张；打开时挂载级焦点锁（翻页保留当前按钮焦点），相邻预载同步检查 `Save-Data`
- 灯箱滑动手势仅绑在图片舞台元素并 `closest("a, button")` 放行，700ms 时间窗吞掉翻页补发 click

## 4. 依赖清单

### 运行时依赖
| 包 | 版本 | 用途 |
|---|---|---|
| next | 14.2.35 | 框架 |
| react / react-dom | ^18.2.0 | UI 运行时 |
| @paper-design/shaders-react | ^0.0.81 | 液态金属 WebGL shader |
| lucide-react | ^0.400.0 | 图标 |
| clsx | ^2.1.1 | 类名合并 |
| tailwind-merge | ^2.4.0 | Tailwind 类名去重 |

已删除: `@radix-ui/react-slot`（asChild 无人用）、`tailwindcss-animate`（无 animate 类）、`class-variance-authority`（Button 只剩页脚图标一种用法、Badge 只剩胶囊外形，cva 变体系统整个拆掉了）、`framer-motion`（入场/填充/灯箱动画全部 CSS 化后无残留用途，First Load JS 146kB→120kB）。**现状 122kB**（增量来自视频点击播放组件与两张项目卡）。

### 开发依赖
| 包 | 版本 | 用途 |
|---|---|---|
| typescript | ^5.0.0 | 类型检查 |
| tailwindcss | ^3.4.0 | CSS 框架 |
| postcss + autoprefixer | ^8.4 / ^10.4 | CSS 处理 |
| eslint + eslint-config-next | ^8 / 14.2.35 | 代码检查 |

已删除: `gh-pages` 与 `package.json` 里的 `deploy` 脚本（部署走 Actions，脚本引的是已卸载的包）。本地按需 `npm i --no-save` 的: `sharp`（生成图片变体）、`playwright`（WebKit 帧率测量）。

> **方法论 caveat（2026-10-10 审计补记）**：本地与 CI 产物高度一致（CSS/webpack 字节
> 相同，index.html 仅差模块 ID 与随机 buildId），但**全新沙盒冷重建会产出另一套 chunk
> 布局**（根因未确认）。因此「构建产物逐字节比对」只在**环境等价**的两个构建间有意义，
> chunk 哈希不同不代表源码漂移，别据此误判。

## 5. Git 历史摘要 (最近 15 条)

```
（本地 sha）最近 15 条：
5518553 fix: 多 Agent 只读审计波次收口——修轮播连点空白等 12 处问题
0e88d35 refactor: 删除冗余——四区块标题抽成 SectionHeading、清掉 EnterBlock 死 prop
1864141 fix: 多 Agent 并行巡检收口——焦点圆角覆盖、灯箱淡出期翻页、取图路径统一
d5c53dd content: 全站文案核对更新——两处测试数勘误、技能标签补全、标题措辞理顺
5a056f5 feat: 无障碍与加载细枝修补——封面懒加载、全站焦点描边、灯箱焦点锁
6c11e49 feat: 补上 P1 遗留两项——sitemap/robots 与 skip-nav 无障碍跳转
43dc789 chore: npm audit 告警 13→6——开发期依赖顶到修复版，剩余两项定性后记录决策
b2369cc fix: 轮播归位区间 [-W, W) 改 [0, W)——修掉长拖左缘露空洞 + 注释勘误
9d31174 feat: 实战项目补齐 GitHub 全部在页项目——加入晨昏线世界时钟与 AR 取景器
ef9fcc3 fix: 视频播放补全带声开播的条件——allow=autoplay 权限属性 + muted=0
a45493f feat: 视频改为「点击播放」——封面 + 播放键，点击注入 autoplay 播放器
7dec02b chore: 第五轮巡检——简介同步第六个项目、删除重复的 docs 部署副本
40c3e2e feat: 实战项目加入「文件加密系统」
4447fe6 fix: 图标文件改内容哈希名，绕开 Safari 按 URL 的图标缓存
f80964b fix: 移动端菜单与标题行色差 + 开合动画生硬
bf03dc3 docs: RELAY 同步换图轮——预热体积、1:1 决策反转记录、历史摘要刷新
df9e361 feat: 灯箱原图 1:1 加载这四张照片（3864×2176 直出分辨率）
cab0f00 docs: README 目录结构补齐配置文件条目
a3af7ac docs: RELAY 记录「已评估不做的优化」
3aff6fc chore: 第五轮巡检——源图移出 public，部署体积 -868KB
e7b4f09 style: 站点标题改为 ForJiang
8700298 feat: 补 Open Graph / Twitter Card——iMessage 等分享链接出预览大卡
b6ca1eb perf: 动画库清退——framer-motion 整个移除，First Load JS 146kB→120kB
e98b132 style: 站点图标换为插画头像
91ac4ed docs: README/RELAY 同步瘦身轮与现状
cc871e9 perf: 全站瘦身——HTML -33%、CSS -17%，净删 90 行冗余代码
28b7428 fix: 修卡片链接时灵时不灵——指针捕获三连坑
8868e56 docs: 更新 README 与 RELAY 至现状
419ba3e chore: 死依赖与死脚本清理
21eac44 perf: 清理死代码 + 封面 sizes 校准
a4c401e fix: 中文逐字之间的多余间距——reveal-gap 按源文本空格决定
```

> 注意：本仓库 git push 直连经常超时，实际推送走 GitHub API（`/tmp/pushfull.cjs`）。
> 两道校验：前置的远端树与本地 HEAD~1 树一致性 + **建树后全量校验**（重建树必须与
> 本地 `git ls-tree -r HEAD` 逐条 path+sha 相同，否则拒绝提交）。rename 必须显式
> 发旧路径的 `"sha": null` 删除项——只传新路径会让旧文件永远留在远端树上继续被
> 提供（2026-10-02 图标改名踩过，残留靠收尾的删除提交清掉）。API 重建的提交 sha
> 与本地不同但树相同，所以远端 sha 与本地对不上是正常现象，别据此判断分叉。

## 6. 当前完成度

| 功能模块 | 状态 | 文件 | 说明 |
|----------|------|------|------|
| 项目脚手架 | ✅ | 根目录配置文件 | Next.js + TS + Tailwind + shadcn |
| 导航栏 | ✅ | components/site-nav.tsx | 响应式, 四语下拉菜单, 平滑滚动锚点（含 #gallery）, 移动端菜单开合过渡（单一背景层无色差） |
| 液态金属背景 | ✅ | components/liquid-metal-background.tsx | 全站 fixed, 自适应画质（跳过首档重复设定 + prefers-reduced-motion 下 speed=0） |
| 鼠标轨迹 | ✅ | components/mouse-trail.tsx | 纯白流光 + 水晶碎粒（pointer:fine 限域 + 帧率无关 dt 积分 + 离屏光晕） |
| Hero 区 | ✅ | components/ui/liquid-metal-hero.tsx | 标题居中占位 + 双行动按钮 |
| 关于我 | ✅ | app/page.tsx, lib/i18n.ts | 高中生身份, 玻璃面板 |
| 技能展示 | ✅ | app/page.tsx, lib/i18n.ts | 3 组卡片, 按真实项目技术栈 |
| 实战项目菜单 | ✅ | components/ui/project-album-menu.tsx, lib/projects.ts | 11 个项目，上方正在播放大舞台 + 下方三行渐暗竖向菜单（90ms 冷却+边界放行页面滚动，触屏水平滑切） |
| AI 插画 + 灯箱 | ✅ | app/page.tsx, components/lightbox.tsx | 4 张插画, 16:9 封面, 原图 1:1 WebP q90（3864×2176，约 2.76MB；useMemo+URL 收窄依赖） |
| 视频板块 | ✅ | app/page.tsx, app/layout.tsx | B 站外链播放器, 点击注入 + preconnect |
| 联系方式 | ✅ | app/page.tsx | 邮件/GitHub/Bilibili/Pixiv/X/Telegram 真实 `<a>` 链接 |
| 四语切换 | ✅ | components/language-context.tsx | 默认英文, localStorage 持久化（含异常捕获） |
| GitHub Pages 部署 | ✅ | .github/workflows/deploy.yml | Actions 自动构建部署（含 `/momotalk/` 静态子应用，`public/` 共 21.21MB） |
| 文字揭示动画 | ✅ | components/ui/reveal-text.tsx, lib/reveal-units.ts | 纯 CSS transition + 单例 IO，默认 stagger=0 整行揭示 |
| 深色主题 | ✅ (设计决策) | — | 单一深色主题, 切换已移除 |
| SEO/元数据 | ✅ | app/layout.tsx, app/sitemap.ts, app/robots.ts, public/og-image.jpg | title/description（十一个工具）/favicon/theme-color + OpenGraph/Twitter Card + sitemap.xml(`/` 与 `/momotalk/`)/robots.txt |
| 自动化测试 | ✅ | scripts/run-tests.mjs, tests/, tsconfig.test.json | `npm test` 零新增依赖覆盖核心纯逻辑与构建产物契约 |
| 无障碍 | ✅ | components/site-shell.tsx, app/globals.css, components/lightbox.tsx | skip-nav 越过导航直达 #main + footer 独立地标 + 统一 :focus-visible + 灯箱焦点锁 + noscript 含图片揭示 |
| 子页面/路由 | ❌ 不做 | — | 用户要求保持单页滚动, 不拆子路由 |
| npm audit | ⚠️ 6 项 (5 high + 1 critical) | tailwindcss 3.4.19（braces 链）+ next 14.2.35 | 已处置：13→6（见下）；剩余两条均需破坏性大版本升级，适用性分析后决定不做 |

## 7. 关键约束 (红线)

1. **Node.js 环境** — 默认环境没有 node, 需下载便携 Node 到 /tmp（每次 bash 调用都要重新 export PATH；/tmp 会被清空）
2. **GitHub 推送** — github.com:443 偶尔连不上, 可用 GitHub API 分步推送（POST blob/tree/commit + PATCH ref，响应务必 `Buffer.concat` 再 `toString('utf8')`，否则多字节字符被 chunk 切断显示成乱码）。两条硬规矩：**git rename 必须同时发旧路径删除项（`"sha": null`）**，只传新路径旧文件会永远挂在远端；**建树后必须全量校验**（`GET /git/trees/<sha>?recursive=1` 与本地 `git ls-tree -r HEAD` 逐条比 path+sha），前置的「远端树 == 本地 HEAD~1 树」守卫挡不住 rename 残留
3. **shadcn 组件** — 不能用 `npx shadcn@latest add`, 需手动创建
4. **shader 包版本** — `@paper-design/shaders-react` 只到 0.0.81, ^1.0.0 不存在
5. **preset API** — `liquidMetalPresets` 条目是 `{ name, params }`, 要展开 `.params`
6. **全站深色不变量** — 不能引入不透明背景/主题色切换, 会遮住固定的液态金属背景
7. **鼠标轨迹纯白** — 不要重新引入颜色分支
8. **Tailwind content 必须含 `lib/`** — `lib/ui-kit.ts` 里的共享类名字符串不进 content 就静默丢失（曾丢 `py-24` / `bg-black/35`，区块挤成一团）；且 Tailwind 连注释里的类名也扫，删死代码时注释里别写完整类名
9. **行距收口在 globals.css 且必须 `!important`** — Tailwind 字号工具类自带 1.1 行高，元素选择器压不过；`p` 1.625 / `h1~h4` 1.375 是全站唯一出处
10. **注水一致性** — 首帧语言由 `layout.tsx` 的 `<html lang>` 与 `language-context.tsx` 的 `useState` 初值共同决定，两边必须同为 `en`；同理 reveal 动画参数全部经 CSS 变量在 render 时算好下发，不在客户端读 `window` 尺寸之类首帧才有的数据
11. **单页结构 / 无 basePath** — 部署在用户主站根路径，不要加 `basePath` 或 `trailingSlash`；不要重新拆 /skills、/projects 子路由
12. **用户对 Emoji 的偏好** — 全站零 Emoji 原则：README、meta description、仓库 description 与技能分组标题均不带 Emoji（`2bfc8b9` 已清理旧版技能标题 emoji，仅联系区副标题保留文末火箭图标）
13. **别把动画库请回来** — 全站动画（逐字揭示、区块入场、按钮填充、灯箱进出）都是纯 CSS + 一个自写 IO 钩子；曾经用 framer-motion，2026-10 移除。新增动画先考虑一行 CSS；「重新引入 framer」会把 First Load JS 拖回 146kB
14. **自定义手势/拖拽组件前先看「指针捕获」三连坑**（2026-10-01 实测修过两次，详见 README 第 9、15 条）：① `setPointerCapture` 会把后续指针事件与最终 `click` 全部重定向到捕获元素 → 落在内部按钮上的点击必须 `closest("a, button")` 提前 return；② 「拖拽过就吞 click」的抑制标记，复位要写在该 return **之前**，否则一次甩动后所有内部链接永久失效；③ 手势面只能覆盖自己那块（轮播轨道、灯箱图片），别铺到「点这里要关」的遮罩上——那次 click 会被重定向进带 `stopPropagation` 的图片容器。改完用 Playwright WebKit + 移动视口实测（「先甩动再点链接」必测）

## 8. 建议的下一步工作

### P0 — 一致性修复
（本轮已全部完成：description 与高中生身份一致 / 技能栈按真实项目重写 / 旧 index.html 早已删除）

### P1 — 内容与元数据增强
1. ~~添加 `sitemap.xml` 与 robots~~ → 2026-10-10 完成：`app/sitemap.ts` + `app/robots.ts`，构建期生成产物（sitemap 的 url 必须绝对地址）
2. ~~无障碍补 skip-nav 跳主内容~~ → 2026-10-10 完成：`.skip-link`（body 第一个可聚焦元素，聚焦浮现，文案随语言），回车直达 `#main`

### 已评估、明确不做（避免重复评估）
- i18n 中文字典按需加载：translations 整体仅占页面 chunk ~8%（≈1.6KB gzip），不值异步切换的复杂度（2026-10 实测）
- ~~插画 -full 缩到 2400 省体积~~ → 2026-10 用户要求原图 1:1，已改存直出分辨率（四张约 28MB）；若要回到省体积版，把 generate-images.mjs 的 FULL_W 改回 2400 重跑即可
- Inter 字体子集：next/font 按 unicode-range 只发浏览器需要的子集，无法再省
- 产物 CSS：死类扫描为 0；HTML 剩余体积即逐字揭示设计的固有开销

### P2 — 功能扩展
4. ~~升级 next 大版本以消掉 npm audit 告警~~ → 2026-10-10 评估后**决定不做**，理由与已做处置：
   - **已做（非破坏性，13→6 项）**：`npm audit fix` 修 source-map-js；直接升 devDep `postcss ^8.5.22` + `overrides` 强制 `postcss ^8.5.22`（next 14.2.35 把 postcss 精确钉在 8.4.31，只有 override 能带动它的嵌套副本）、`postcss-selector-parser ^7.1.6`、`glob ^10.5.0`。**验证：CSS 产物 23720 字节逐字节一致、类名集合一致、lint 全过（现已补齐入库 `npm test` 回归套）**。
   - **剩余 6 项的两个根**：① tailwindcss 3.4.19 → chokidar/micromatch/fast-glob → **braces 栈耗尽 DoS——上游至今没有出修复版**（advisory 的 first_patched_version 为空），整个 3.x 线无解，只能整体换 tailwind 4（CSS-first 配置，破坏性重写）；② next 14.2.35 的 20+ 条告警**全部是服务端运行时 CVE**（Image Optimizer、RSC 反序列化、Server Actions、rewrites、Middleware、响应缓存……），修复版全在 15.5.10+/16.x。
   - **为什么不适用**：本站是 `output: "export"` 纯静态导出，部署在 GitHub Pages——**运行期没有任何 Next 服务器**，上述功能一个都不存在（images 已设 `unoptimized`、无 middleware/rewrites/server actions、无 RSC 运行时；唯一内联脚本是无动态输入的固定串）。构建发生在 CI、源码可信。唯一碰到产物的「beforeInteractive 脚本 XSS」也要求「不可信输入」，本站不成立。
   - **结论**：升 next 15/16（连带 React 19、Tailwind 4）是纯破坏性迁移，对本部署**零运行时收益**，留待用户拍板；真要做时的路径：先锁当前 commit，迁移后用 45 项回归 + 产物比对兜底。
5. 更多插画作品页 / 项目详情（若用户不再坚持单页）
6. 视频板块增加多个视频切换（目前单个 B 站外链播放器）
