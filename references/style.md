# 设计风格：换一整套，或做一套自己的

风格是独立的一层：同一份 `scenes.js` 不改，换 `style` 就换掉配色、字体、线条、外框、字幕、转场和动作的性格。

## 自带六套
| style | 样子 | 适合 |
|---|---|---|
| `paper`（默认） | 暖米色卡片，宋体标题 | 知识科普、观点 |
| `swiss` | 白底黑字一点红，粗黑体，直角，动作利落 | 科技、商业、数据 |
| `pop` | 高饱和撞色，粗描边，硬阴影，弹跳 | 轻松话题、年轻观众 |
| `chalk` | 黑板，楷体，手画方框 | 教学、解题、推导 |
| `ink` | 宣纸、朱砂印、细线，动作舒缓 | 历史、文化、人文 |
| `alert` | 近黑底、黄黑警示带、红色强调 | 防骗、避坑、安全提醒 |

`python SKILL/scripts/video.py styles P` 用这条片子的三个画面，把每套风格各出一行，存成 `build/styles.jpg`（只比几套就加名字：`styles P swiss,ink`）。拿不准用哪套时，把这张图发给用户选，比用文字描述快。

风格应当贯穿一个账号，而不是每条片换一套。用户已有固定风格时不要擅自更换。

## 做一套用户自己的
用户给了参考图、品牌规范，或者说“我想要某种感觉”时：

1. **先看，再归纳成下面这张表**。只取规律，不照搬别人的标志、插画和独特版式。

| 要回答的问题 | 写到哪里 |
|---|---|
| 底色、主文字色、两种强调底色、一种警示色 | 主题里的 `--bg --card --ink --warm --cool --accent` |
| 有没有描边，多粗；圆角还是直角；影子是柔、硬还是没有 | `--bw --radius --pill --img-radius --shadow` |
| 箭头和图形的线条粗细 | `--lw`（倍数，1 为标准） |
| 动起来像什么：弹跳、利落、舒缓 | `--motion`：`spring` / `crisp` / `soft` |
| 深色底上荧光笔太亮、压住白字 | `--marker-mix`：荧光笔颜色浓度，如 `40%` |
| 标题和正文各用什么字，标题多粗 | 字体组件的 `--serif --sans --title-weight` |
| 画面四周是什么：卡片、网格、黑板、留白 | 外框组件 |

2. **复制最接近的一套来改**：
```bash
python SKILL/scripts/video.py customize style/swiss mine
python SKILL/scripts/video.py customize theme/swiss mine
python SKILL/scripts/video.py customize frame/grid mine
```
它们会放进 `~/.explainer-video/components/`。然后改 `style/mine.json`，让它指向自己的部件：
```json
{ "desc": "一句话说明", "theme": "mine", "font": "black", "frame": "mine", "captions": "plain", "transition": "whip" }
```
还可以写 `music`、`sfx`、`colors`、`drift`。

3. **用 `styles P mine` 看图**，对照参考再调。重点看：正文在 `--card` 上、`--onfill` 在 `--warm` 和 `--cool` 上是否看得清；深色底要写 `--scheme:dark`。
4. 满意后写进 `~/.explainer-video/defaults.json`：`{"style": "mine"}`，以后每条片都用它。

单条片子只想改一项，直接在 `script.json` 里写，会盖过风格：`{"style": "swiss", "font": "noto"}`。

## 让场景代码能换风格
- 颜色只用 `'warm'` `'cool'` `'accent'` 等名字或 `var(--ink)`，不要写死色号。
- 自己画的 SVG 不写死圆角和阴影；`stroke-width` 会按 `--lw` 自动缩放。
- 颜色的含义不要写进台词（“红色的是错题”换一套风格就不对了）。
- 换风格后必须重新 `check` 和看图，因为字宽会变。

## 加东西之前先问
新的动效、转场或画面，只在能回答下面任意一条时才加：**观众因此更容易看懂**，或**每次发布都省事**。只是“更炫”就不加。辨识度来自始终如一的风格和讲法，不来自效果的数量。
