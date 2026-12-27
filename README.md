# tCo ·《许其少年时》阅读页复现

根据 Figma 设计稿 `Desktop - 6 (1).svg`（1920 × 1164，Figma 导出）复现的静态页面。原生 HTML / CSS / JavaScript，无构建、无第三方依赖，`file://` 直接打开即可运行。

## 运行

直接双击 `index.html`，或在 `main/` 目录启动任意静态服务器：

```bash
python -m http.server 8080 -d .
# 打开 http://localhost:8080/
```

设计基准视口为 **1920 × 1080 / 1164**；首屏按 1920 宽逐像素对齐，同时适配 1440、1280、1024、768、390、320 等宽度。

## 目录结构

```text
main/
├── index.html                  # 语义骨架 + 资源引用顺序
├── README.md
└── assets/
    ├── css/
    │   ├── fonts.css           # 3 套 FZ 字体的 @font-face 与来源说明
    │   ├── tokens.css          # Design Tokens（色板、语义色、字阶、间距、圆角、阴影、布局、动效、层级）
    │   ├── base.css            # Reset、焦点、无障碍工具类、通用卡片表面
    │   ├── navbar.css          # 粘性顶部胶囊（滚动毛玻璃、背景模糊带、胶囊展开）+ 抽屉
    │   ├── layout.css          # 12 栏栅格、标题区、操作按钮
    │   ├── article.css         # 阅读卡片（元信息 / 标题 / 正文 / 翻页）
    │   ├── sidebar.css         # 信息卡 + 封面板卡组
    │   ├── comments.css        # 标题行、输入条、表情面板、叠层评论卡、评论菜单
    │   ├── toast.css           # 轻提示
    │   ├── modal.css           # 通用模态弹层（栏目说明 / 登录）
    │   ├── gallery.css         # 封面图集弹层
    │   └── responsive.css      # 全部断点适配
    ├── js/
    │   ├── app.js              # 入口：注入图标精灵 → 挂载 [data-component]
    │   ├── core/
    │   │   ├── icons.js        # 37 枚 SVG symbols 的矢量数据（原稿提取 + 7 枚补绘）
    │   │   └── ui.js           # 事件总线、图标、转义、复制、日期、本地存储等工具
    │   ├── data/               # 纯数据：navigation / article / sidebar(含 covers) / comments
    │   └── components/         # 按职责拆分的渲染器
    │       ├── navbar.js       # 导航滚动收起 / 展开、栏目弹层、演示登录、移动端抽屉
    │       ├── page-header.js  # 标题、收藏、分享、关注
    │       ├── article.js      # 试读页切换、翻页按钮、键盘可达
    │       ├── info-card.js    # 贡献者 / 分支 / 收藏数 / 发布日期
    │       ├── cover.js        # 封面板卡组与图集入口
    │       ├── gallery.js      # 5 张取景切换（按钮 / 方向键 / 缩略图）
    │       ├── comments.js     # 输入、表情、发布、点赞、菜单、回复、叠层轮换
    │       ├── dialog.js       # 原生 <dialog> 封装（焦点陷阱、Esc、焦点归还）
    │       └── toast.js        # 轻提示
    ├── fonts/                  # WOFF2 字体（见下）
    ├── icons/favicon.svg       # 站点图标（四叶草，取自项目根目录 assets/icons/favicon.svg）
    └── images/                 # 头像、表情、封面图集（见下）
```

每个组件在 `data-component` 占位元素上挂载，样式与脚本按同名职责一一对应；组件之间只通过 `TCO.bus`（收藏变化、翻页、图集切换、Toast）通信。

## 12 栏布局

`layout.css` 的 `.content-shell` 在宽屏（≥ 1340px）采用真正的 12 栏 CSS Grid：

- 容器宽 `1273px`（1920 下居中），`column-gap: 20px`，栏宽约 `87.75px`；
- **主栏（标题 + 阅读卡 + 评论区）跨 9 栏**（实测 950px），**侧栏（信息卡 + 封面）跨 3 栏**（实测 303px），9 + 3 = 12；
- 12 栏轨道宽度为 949.75 / 303.25px，为保证与原稿 1920 像素对齐，内部内容宽度保持 950 / 303，侧栏并做 `0.5px` 光学补偿（见 `responsive.css` 的 `min-width: 1340px` 段落）；
- 1241–1339px：保留双栏，主栏弹性收缩、侧栏固定 303px；
- 921–1240px：单栏，主栏最大 870px，侧栏横排；
- ≤ 920px：阅读卡正文由固定坐标改为文档流；≤ 1080px 导航折叠为菜单 + 抽屉；≤ 700px 侧栏纵向；≤ 680px 评论叠层收窄为单卡；≤ 560px 启用紧凑移动版式。

## 顶部导航：滚动收起与毛玻璃胶囊

主导航为 `position: sticky; top: 34px`（≤ 1080px 为 `16px`），在文档流中保留原占位，因此首屏像素与设计稿一致、其他断点的内容起点也不受影响。滚动逻辑在 `components/navbar.js`，视觉状态由 `.site-nav` 上的两个类控制：

| 状态 | 触发条件 | 表现 |
| --- | --- | --- |
| `.is-floating` | `scrollY > 4px`（页面离开顶部） | 胶囊由纯色 `#FDFDFD` 切换为半透明毛玻璃（`backdrop-filter: blur(18px) saturate(1.35)` + 1px 杏色描边 + 浮起阴影）；同时 `::before` 顶部模糊带（全宽、`blur(22px)`、向下渐隐）淡入，导航所在区域的背景被模糊 |
| `.is-hidden` | 距顶 > 56px 后累计下滑 ≥ 40px | 按展开动画的**逆序**收起：① 内容 90ms 快速淡出（不裁切任何文字）→ ② 100ms 后胶囊在顶部原位由整条宽度缩回短胶囊（`--nav-capsule-collapsed: 132px`，560ms 弹簧缓动）→ ③ 260ms 后短胶囊用 320ms 上移出视口并关闭交互（`pointer-events: none`） |
| 展开（移除 `.is-hidden`） | 仅「快速上滑」：**最近 280ms 内累计上滑 ≥ 140px**（约 ≥ 500px/s，单次滚轮格约 100px 或慢速上滑均不触发）；回到顶部（≤ 4px）直接展开 | 短胶囊自上方滑入并同时由 132px 向两侧展开到整条宽度（`--duration-nav: 560ms`，`--ease-spring: cubic-bezier(0.32, 0.72, 0, 1)`）；内容层延迟 `--nav-reveal-content-delay: 300ms`（此时胶囊已盖过内容区，右侧 Log in 等不会被裁切）后淡入 + 去模糊；与 iOS 动态岛式「从一定长度扩展到当前长度」一致 |
| 保持展开 | 抽屉或弹层（`dialog[open]` / `body.is-locked`）打开、键盘焦点进入导航（`focusin`） | 不收起，避免操作目标被藏起来 |

- 展开逻辑用 280ms 滚动采样窗计算上滑速度，不再保留「慢速上滑足够远也展开」的后备条件：向上正常滚动页面时导航不会呼出；动画中途反向滚动时，CSS 过渡会从当前宽度 / 位移平滑反向播放。
- 所有滚动监听为 `passive` + `requestAnimationFrame` 节流；阈值、时长、缓动、延迟与模糊半径均在 `tokens.css`（`--nav-*`、`--duration-nav*`、`--ease-spring`）。
- 内容层 `.navbar__inner` 延迟淡入并在收起时最先淡出，保证胶囊宽度小于内容宽度时没有任何文字可见，彻底避免 Log in 等右侧内容被胶囊 `overflow: hidden` 裁切。
- 内容层 `.navbar__inner` 的宽度由 `ResizeObserver` 写入 `--nav-inner-width`（等于收起前的整条导航宽），保证胶囊由中间裁切展开时导航内容位置不漂移；≤ 1080px 折叠态同样适用。
- `prefers-reduced-motion: reduce` 下胶囊展开 / 收起过渡降为 0.01ms。
- 为便于测试滚动交互，`.page` 底部增加了 `--layout-scroll-tail: 900px` 的留白（位于首屏之下，不影响 1920 × 1164 首屏还原），可在 `tokens.css` 中调整或设 0 关闭。

## Design Tokens

全部设计变量集中在 `assets/css/tokens.css`，组件样式只引用变量：

- **原始色板**：`--c-white / --c-surface / --c-ink-900…400 / --c-taupe-700…500 / --c-apricot-700…400 / --c-line / --c-overlay / --c-focus`，取自原稿 SVG 的 `fill` / `stroke`；
- **语义色**：`--color-text-* / --color-nav / --color-border / --color-icon-* / --color-hover-bg / --color-focus / --color-image-badge …`；
- **字体与字阶**：`--font-song / --font-kai / --font-nav`，桌面 `--fs-hero: 36px`、`--fs-section: 32px`、`--fs-body: 20.4px`、`--fs-lead: 20px`、`--fs-label: 18px`、`--fs-ui: 16px`、`--fs-nav: 20px`、`--fs-badge: 15px`，以及移动端 `--fs-mobile-*`、弹层用 `--fs-title-md` 等；
- **间距 / 圆角 / 阴影**：`--space-*`、`--radius-*`、`--shadow-ring`（1px 内描边）、`--shadow-float`、`--shadow-modal`、`--shadow-focus`；
- **布局 / 动效 / 层级**：`--layout-*`、`--duration-*`、`--ease-*`、`--z-*`。

> 说明：Figma 原稿卡片为 2px 居中描边，导出 SVG 时被轮廓遮罩裁掉外侧一半，实际可见为 **1px 内描边**。页面用 `box-shadow: inset 0 0 0 1px` 复现，因此不占布局且与子元素坐标一致。

## 字体说明

| 设计稿字体 | 页面声明名 | 来源文件（本机已安装字体） | 产物 | 用途 |
| --- | --- | --- | --- | --- |
| FZBoYaSong | `"FZBoYaSong"`（400） | `FZBYSK.TTF`（方正博雅宋_GBK，22,001 字形） | `FZBoYaSong.woff2`（3.51 MB） | 大标题 36px、章节标题 / 评论标题 32px、元信息 16px、信息卡 18px、封面说明 16px、输入 / 评论正文 20px、评论日期 18px、导航弹层 UI |
| FZYueKaiZhenS | `"FZYueKaiZhenS"`（700） | `FZYUEKZJW-B.TTF`（方正昊格阅楷真 简 Bold，仅 Bold 字重） | `FZYueKaiZhenS-Bold.woff2`（2.31 MB） | 阅读卡正文（20.4px / 30px，`font-weight: 700`；原稿即该字库的 Bold 形态） |
| FZFW ZhuZi GuDianS LMC | `"FZFW ZhuZi GuDianS LMC"`（400） | `FZFWZhuZGDLMCJW.TTF`（方正FW筑紫古典L明朝 简，Fontworks 合作字体） | `FZFWZhuZiGuDianS-LMC.woff2`（2.22 MB） | 顶部导航 Archive / Program / Academics / About / Log in（20px） |

- 三款字体均来自设计稿指定，本机已安装，未做字形子集化；用 `fontTools` 转为 WOFF2 以减小体积，字形轮廓与 TTF 一致。
- 字体文件由 `@font-face` 声明于 `assets/css/fonts.css`，测试时三者状态均为 `loaded`，**无缺失、无需替代**。
- 每个字体族均配置了回退栈（`Songti SC / STSong / SimSun`、`Kaiti SC / STKaiti / KaiTi`）。若字体文件被移除，中文回退为系统宋体 / 楷体，字形风格、字宽和标点间距会与设计稿有差异，正文行宽也会变化；届时可调整 `tokens.css` 中的 `--font-*` 或补充授权字体文件。
- **授权提示**：以上三款均为方正付费商业字库，本机装有字体不等于取得网页嵌入权利；`README` 不构成授权证明。核对结论见下方「授权状态」。
- 原稿正文的「行尾 / 逗号后留白」由文本本身的全角空格与显式分行实现（`data/article.js` 的 `preface.lines`），以锁定 1920 宽下的 5 行断行位置。
- 页面标题、按钮文字均由浏览器字体引擎实时渲染，原稿是转曲后的 SVG 路径，因此边缘抗锯齿会存在 1px 级差异（见「还原度」）。

### 授权状态（依据方正字库官网 2026-12 公开信息整理，不构成法律意见）

按方正字库官网《「商业发布」授权价格说明》及《方正字库知识产权用户许可协议》，把字库文件转换为 WOFF2 上传到服务器、用 `@font-face` 对外提供下载，属于**「嵌入使用 / 内置使用」**：

> 将字库文件整体或部分、直接或格式转换后，以嵌入的方式应用到网站、计算机程序或带有可视化显示功能的电子产品中的行为。

它在官方价格表附注第 7 条中被明确**排除在商业发布之外**——「企业官网 3000 元 / 年」「全媒体发布 7000 元 / 年起」等报价均**不涵盖**网站字体文件嵌入。

| 页面字体 | 字体内名（取自字体 name 表） | 方正分类（按官网口径） | 自托管 WOFF2 的授权状态 |
| --- | --- | --- | --- |
| FZBoYaSong | 方正博雅宋_GBK（`FZBYSK`） | 精选字体（付费） | 需「嵌入使用」授权；方正云字库已上架同名字体（字体 ID `FZBYSK`） |
| FZYueKaiZhenS | 方正昊格阅楷真 简 Bold（`FZYUEKZS-B`，2024 年发布） | 精品字，单独授权 | 需「嵌入使用」授权；云字库已上架该家族（如 GBK Medium 为 `FZYUEKZK-M`），简体 Bold 的字体 ID 以云字库页面为准 |
| FZFW ZhuZi GuDianS LMC | 方正FW筑紫古典L明朝 简（方正字库 × Fontworks） | 精品字，单独授权 | 需「嵌入使用」授权；由方正商务单独报价 |

**合法上线路径（按接入成本与风险从低到高）**

1. **方正云字库（Web Font 服务）**：由方正按需截取小字库并分发，不自行托管字体文件；官网提供 1 个月免费试用，之后按量计费 / 包年包月 / 阶梯计价（公开页面未标单价）。需要把 `fonts.css` 的 `@font-face` 改为其 JS 插件调用。
2. **嵌入式授权**：联系方正商务（4006-516763、`font_sales@founder.com`），合同写明授权域名、自有服务器 / 对象存储分发、是否允许子集化、期限、访问量口径与续费价；**不要**把字体放进 jsDelivr / unpkg 等公共 CDN。
3. **替换为 OFL 开源字体**（思源宋体、思源黑体、霞鹜文楷等）：无需授权费，但字形、行宽与原稿会有差异，`tokens.css` 与正文分行需重新校准。

> 字体文件 `OS/2.fsType = 8`（Editable embedding）只是桌面文档嵌入标记，**不能**当作 Web 字体对外分发的许可依据。若仅作本地 / 内部设计还原演示、不公开部署，风险最低；一旦公网可访问（含放在公开作品集里），建议先完成上述任一路径。

## 交互与状态

| 区域 | 交互 |
| --- | --- |
| 顶部导航 | 向下滚动收起、快速上滑时以胶囊展开动画回归，滚动后为毛玻璃 + 顶部背景模糊（详见上节）；四个栏目打开说明弹层（Archive 可直接跳转试读章节）；Log in 打开演示登录，含必填 / 长度校验、错误提示、登录态与退出；Logo 返回顶部；≤ 1080px 折叠为菜单按钮 + 抽屉，支持遮罩点击、Esc、焦点归还 |
| 标题区操作 | 收藏（星标填充、`aria-pressed`，同步信息卡 `345 ↔ 346 收藏`，本地持久化）；分享（复制当前链接并 Toast 反馈）；关注作者（加号切换为对勾） |
| 阅读卡 | 4 个试读章节（序言 / 旧夏 / 灯下 / 归途）通过左右翻页切换，页码 `01/56 → 04/56`；首页上一页禁用（透明度 0.4）；末页再下一页给出「试读章节已读完」提示；切换时同步评论区 `# 章节名`，并提供 `aria-live` 状态播报与入场动效 |
| 封面图集 | 点击照片 / 展开图标 / 底部箭头打开图集弹层；支持按钮、`←` `→`、缩略图切换 5 张取景；关闭后主封面与角标 `1/5` 保持当前张 |
| 评论输入 | 输入后发送键才激活；Enter 发送；「⋮」展开 6 个表情并可插入光标末尾；发送后评论数 `+1`、新评论置顶、清空输入并持久化（`localStorage: tco:user-comments`，最多 20 条） |
| 单条评论 | 星标点赞（`237 ↔ 238`，`aria-pressed`）；「⋮」菜单：复制评论 / 下一条评论 / 举报；回复按钮自动聚焦输入框并切换占位文案，发送后生成「回复 @作者：…」；点击卡片右侧露出的背卡边或菜单可轮换 3 条示例评论 |
| 全页动效偏好 | `prefers-reduced-motion` 下关闭弹层入场、翻页 / 评论淡入、平滑滚动与导航胶囊过渡；系统 `prefers-contrast: more` 时自动切换高对比度色板（页面内不提供切换选项） |

本地存储键：`tco:favorited`、`tco:following`、`tco:user`、`tco:user-comments`。

## 可访问性

- **语义与结构**：`header > nav`、`main`、`article`、`section`、`aside`，`h1` 仅一个，章节 / 评论区 / 弹窗均有 `aria-labelledby` 或 `aria-label`；
- **图片替代文本**：封面图按取景给出描述（"孩子在木桌前低头写作业的侧脸，手里握着铅笔" 等），装饰性头像 `alt=""`，表情图带表情字符；
- **表单**：输入框有 `label`（视觉隐藏）、`maxlength`、`enterkeyhint`；表情按钮、发送、更多、点赞、回复、翻页、关闭等纯图标按钮均有 `aria-label` 与 `title`；错误提示通过 `aria-describedby` / `aria-invalid` 关联；
- **键盘**：`Tab` 顺序为 跳转链接 → Logo → 导航 → 标题操作 → 翻页 → 输入 → 表情 / 发送 → 评论操作 → 封面 → 图集；导航收起时 Tab 进入会自动重新展开；`Esc` 关闭弹层 / 菜单 / 抽屉 / 图集，焦点回到触发元素；弹层内菜单使用 `role="menu"` + `role="menuitem"`，支持 `↑` `↓` `Home` `End` 在菜单项间移动；
- **焦点样式**：全局 `:focus-visible` 2px 深棕描边（`#7a4630`，对浅底 4.5:1 以上）+ 3px 偏移；图片上的按钮改用白色描边加内阴影；输入框通过 `:focus-within` 在胶囊上显示深色焦点环；
- **对比度**：原稿的浅杏 / 灰褐色小字（`#D5B19E` 1.95:1、`#AE9283` 2.85:1、`#988B84` 3.25:1）低于 WCAG AA 4.5:1。为满足「像素级复现」，**默认保留原稿配色**，Axe 4.10.2 默认模式下仅剩 17 处 `color-contrast` 提示（全部来自上述原稿色值，属有意取舍），无其他违规；页面内**不再提供对比度切换选项**（原页脚开关已移除）。系统开启 `prefers-contrast: more` 时仍会自动切换到 AA 色板（导航 6.0:1、标签 6.1:1、元信息 6.7:1，焦点 `#5f3422` 10.3:1），该模式下 Axe 为 **0 violations**；
- **动效**：`prefers-reduced-motion: reduce` 下禁用弹层入场、翻页 / 评论淡入、导航胶囊展开 / 收起过渡与平滑滚动。

## 还原度

- 参考：原稿 SVG 经 Chromium 以 1920 × 1164 渲染；产物在相同视口、DPR = 1 下截图逐像素比较；
- 结果（顶部导航增加滚动毛玻璃 / 胶囊结构后的复测）：**平均绝对误差 0.701 / 255，93.85% 像素完全一致，97.46% 像素平均误差 ≤ 3，误差 > 25 的像素占 0.92%**；
- 残差主要来自：文字由浏览器实时排版（字形抗锯齿、hinting 与转曲路径填充不同，尤其 20.4px 正文与评论正文）；照片经浏览器缩放 / 重采样；1px 圆角描边的抗锯齿；
- 主要元素（导航、翻页按钮、卡片轮廓、头像、封面图、徽标）的坐标与尺寸直接取自 SVG 包围盒；导航区域 MAE 0.24，翻页按钮 MAE 0.03。

## 素材说明与已知取舍

- **头像**：`assets/images/avatar.jpg` 为 SVG 内嵌 `image0` 按封面头像圆形视野（143,134 → 2755,2746）裁切并缩放到 640 × 640；信息卡 / 评论 / 输入框共用同一裁剪。
- **封面**：`cover-source.jpg` 为原稿内嵌 `image1` 原图（821 KB），主封面按设计稿精确几何（286 × 375 偏移 −15 / −11 后由 260 × 354 圆角窗口裁切）渲染，保证首屏一致。`cover-1.jpg` 为同一视野的 780 × 1062 预裁版本；`cover-2.jpg`…`cover-5.jpg` 是对同一原图的取景裁切（原稿仅内嵌一张照片，其余 4 张用于支撑 `1/5` 图集交互，替换 `data/sidebar.js` 的 `slides` 即可换成真实素材）。
- **表情**：`emoji-love.png` 为原稿内嵌 `image2`（160 × 160），首条评论按 20px 原图渲染；其余表情使用系统 Emoji 字体。
- **`NaN cs`**：设计稿元信息即显示该占位符，页面按原稿保留（`data/article.js → meta.stat`），接入真实字数统计后替换即可。
- **截图中的粉色竖向色带**：是 Figma 12 栏布局参考线在截图中的叠加，不属于页面视觉；SVG 画布本身为纯白，因此页面背景为 `#FFFFFF`；12 栏规则落实在版式栅格（9 + 3 栏）中。
- **试读章节 2–4、栏目弹层文案、示例评论 2–3**：为支撑交互而补写的演示内容，位于 `assets/js/data/`，不影响首屏原稿内容。
- **站点图标**：`assets/icons/favicon.svg` 使用项目根目录 `assets/icons/favicon.svg` 的四叶草路径（`#D8AE95`），由 `index.html` 的 `<link rel="icon">` 引用。
- **页脚与弹层**：原页脚（高对比度开关）已移除；弹层、Toast、菜单不在原稿画板内，仅在交互后出现。`.page` 底部的 900px 留白（`--layout-scroll-tail`）位于首屏之下，不改变 1920 × 1080 / 1164 的首屏像素，仅用于延长页面、测试导航滚动收起 / 展开；不需要时可把该变量设为 `0`。
- **图标**：27 枚界面图标由原稿矢量路径整理（保留原始 viewBox 与路径），7 枚（`star-fill / check / close / chevron-left / chevron-right / menu / arrow-up`）为同风格补绘。

## 无新增依赖

页面运行不需要任何 npm / Python 依赖。仅在构建素材时使用了本地脚本（`fontTools` 转 WOFF2、`Pillow` 裁切图片、`Playwright + axe-core` 做截图与可访问性校验），这些工具不随页面发布。
