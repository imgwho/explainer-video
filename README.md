# explainer-video

把文章、笔记或一个问题，做成带配音、字幕、动效和配乐的科普视频。这是一个给 AI 用的 skill：AI 负责判断讲什么、怎么讲、配什么动作；引擎负责配音、对时、排版、检查和渲染。

Windows、macOS、Linux 通用，只需要 [Python](https://www.python.org/downloads/) 3.9 以上（推荐 3.10–3.13）。

## 安装
把整个文件夹放进 AI 工具的 skill 目录，例如 Claude Code 的 `~/.claude/skills/explainer-video`。其他能运行命令的 AI，让它先读 `SKILL.md` 即可。

```bash
git clone --depth 1 https://github.com/imgwho/explainer-video.git ~/.claude/skills/explainer-video
```

然后对 AI 说：

> 用 explainer-video，把这篇文章做成 2 分钟的科普视频。

首次使用会自动下载约 500MB（配音模型、字体、必要时含浏览器），放在独立的缓存目录，不改动系统环境。

## 自己动手
macOS、Linux 把 `python` 换成 `python3`。

```bash
python scripts/video.py init demo --example
python scripts/video.py voice demo
python scripts/video.py preview demo
python scripts/video.py sample demo
python scripts/video.py render demo
```
`sample` 先出前 30 秒样片；`render` 出整片，以后只重画改过的场景，并自动生成三种尺寸的封面；`render demo --size landscape,portrait` 一次导出多个尺寸；`facts` 列出片中数字和出处。

## 六套设计风格
同一份代码，改一个词就换一整套配色、字体、线条、外框和动作性格：`paper` 暖米卡片、`swiss` 现代极简、`pop` 波普、`chalk` 黑板、`ink` 水墨留白、`alert` 防骗警示。

![风格对比](demos/styles.jpg)

```bash
python scripts/video.py styles demo
```
会用你自己的片子生成上面这样的对比图。把参考图或品牌规范交给 AI，它会按 [references/style.md](references/style.md) 做一套你自己的。

## 换成自己的签名和部件
```bash
python scripts/video.py customize brand/example me
```
换掉生成的文件夹里的 `signature.svg`，再新建 `~/.explainer-video/defaults.json`，写入 `{"brand": "me"}`。配色、字体、边框、字幕、配音、配乐、音效、图形元素都能这样换，见 [references/components.md](references/components.md)。

## 有哪些画面和转场
- **成品画面 16 种**：对比、时间线、趋势图、截图讲解、拆解、大数字、误解与真相、聊天对话、代码改动、循环图、漏斗、占比小人、四象限、树状图、排行榜、地图（地图数据需自备）
- **转场**：推穿、甩镜、色块换幕、淡入淡出、放大穿入、翻面、圆形展开、长镜头平移，以及带着元素过场、形状变形
- **2500 多个线条图标**、字幕重点词高亮、镜头慢推
- **竖屏**默认避开抖音的顶栏、右侧按钮和底部文案（按常见界面估算）

## 效果
| 片子 | 时长 | 看什么 | 源文件 |
|---|---|---|---|
| [一条片子，五套风格](https://github.com/imgwho/explainer-video/blob/main/demos/styles.mp4) | 1:58 | 每讲一段换一套风格，动画代码完全相同 | `examples/hallucination/` |
| [AI 为什么会一本正经地胡说](https://github.com/imgwho/explainer-video/blob/main/demos/ai-hallucination.mp4)（[竖屏](https://github.com/imgwho/explainer-video/blob/main/demos/ai-hallucination-portrait.mp4)） | 1:58 | 完整科普片，主要用成品画面和转场搭成 | `examples/hallucination/` |
| [二维码缺一角，为什么还能扫](https://github.com/imgwho/explainer-video/blob/main/demos/qrcode.mp4) | 1:15 | 完整科普片，专门画的机制演示 | `examples/qrcode/` |
| [新画面一览（横屏）](https://github.com/imgwho/explainer-video/blob/main/demos/gallery-landscape.mp4) | 1:50 | 逐个展示画面和转场，数据为示意 | `examples/gallery/` |
| [新画面一览（竖屏）](https://github.com/imgwho/explainer-video/blob/main/demos/gallery-portrait.mp4) | 1:50 | 同一份代码改成竖屏 | 同上，`size` 改为 `portrait` |

## 目录
| 路径 | 内容 |
|---|---|
| `SKILL.md` | 给 AI 的工作流程 |
| `references/` | 讲述方法、讲述结构库（22 种结构）、设计风格、动效对照表、函数手册、组件说明 |
| `components/` | 可替换的部分 |
| `engine/` | 动画引擎和自动检查 |
| `scripts/` | 命令行工具 |
| `demos/` | 示例成片，删掉不影响使用 |
| `examples/` | 三个示例：`qrcode`、`hallucination`、`gallery`（每种画面怎么写） |
| `drafts/` | 5 条竖屏科普视频的稿子：台词、出处、画面说明、参考画面代码 |

## 网络不好时
| 环境变量 | 作用 |
|---|---|
| `PIP_INDEX_URL` | Python 依赖的镜像 |
| `EXPLAINER_GITHUB_MIRROR` | 配音模型的 GitHub 加速地址前缀 |
| `EXPLAINER_BROWSER` | 指定已有的 Chrome 或 Edge 程序路径 |
| `EXPLAINER_CACHE` | 改变缓存位置 |

## 在三个系统上测试
仓库的 Actions 页面里有 “三系统测试”，手动点运行，会在 Windows、macOS、Linux 上各生成一条几秒的无声短片。

## 第三方组件
运行时会下载 GSAP、Noto 思源字体、霞鹜文楷、站酷字体、Lucide 图标、sherpa-onnx、Kokoro 和 SenseVoice 模型、Playwright 等，它们各有自己的许可证，本仓库不包含这些文件。

## 许可证
本仓库代码采用 [MIT](LICENSE) 许可证，可自由使用、修改和分发，保留版权声明即可。
