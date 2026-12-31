# 组件：替换签名、配色、字体……

## 放在哪
查找顺序是 **项目 > 个人 > 自带**，同名时前者生效：

| 位置 | 适合 |
|---|---|
| `项目/components/` | 只用于这一条片子 |
| `~/.explainer-video/components/`（Windows 为 `C:\Users\你\.explainer-video\components\`） | 以后每条片子都用。更新 skill 不会丢 |
| skill 自带的 `components/` | 不要直接改，更新时会被覆盖 |

最省事的做法是复制一个自带的来改：
```bash
python SKILL/scripts/video.py customize brand/example me
```
再写进 `~/.explainer-video/defaults.json`，之后所有片子自动使用：
```json
{ "brand": "me", "theme": "paper", "voice": { "speaker": 60 } }
```
看有哪些可选：`python SKILL/scripts/video.py components`

## 各组件

| 种类 | 形式 | 怎么替换 |
|---|---|---|
| `style` | `名称.json` | 一整套设计：指定下面各部件用哪一个，见 `style.md` |
| `brand` | 文件夹 | 换掉里面的签名图（SVG 或透明底 PNG），改 `brand.json` |
| `theme` | `名称.css` | 改颜色变量。`--warm` `--cool` 是两种强调底色，`--accent` 是警示色，深色主题要写 `--scheme:dark`。边框、圆角、阴影、线宽、动作性格也在这里，见 `style.md` |
| `font` | 文件夹，含 `font.css` | 把字体文件放进文件夹，用 `@font-face` 引入（相对路径），并设 `--serif`（标题）和 `--sans`（正文）；需要下载 npm 字体包时加一个 `packages.json` |
| `frame` | `名称.js` | 外框、页眉。`defineFrame()` 用 `layout({mx,my,side})` 算好内容区和字幕位置，照着 `grid.js` 改 |
| `captions` | `名称.js` | 字幕样式：`size` 字号、`style` 整行样式、`inner` 文字底框、`key` 重点词颜色、`follow: true` 逐字点亮 |
| `cover` | `名称.js` | 封面版式，照着 `shot.js` 改，在 `cover.layout` 里指定 |
| `voice` | `名称.py` | 实现 `synth(text, out, opt, cache)`，把音频写到 out；可选 `prepare(opt, cache)`、`WORKERS` 并发数 |
| `music` | 音频文件，或 `名称.py` | 直接放 mp3/wav 就行；py 实现 `make(total, sr)`。短于片长会循环 |
| `sfx` | 文件夹，或 `名称.py` | 文件夹里放 `pop` `tick` `thud` `swish` 四个音频，缺哪个哪个就静音 |
| `elements` | `名称.js` | 自制图形。写一个全局函数，内部用 `box()`、`svg()` 等拼装并返回元素；会自动载入，场景里直接调用 |
| `transition` | `名称.js` | 场景怎么切换。`defineTransition('名称', ({tl,from,to,t,W,H,S,opt,layer,rectOf})=>{…})`（`rectOf('名字')` 取上一场 keep 过的元素位置；返回秒数可让旧场景多留一会），from 在 t 前离场、to 从 t 开始进场，照着 `push.js` 改；场景里 `transition('名称')` 使用 |

### brand.json
```json
{
  "signature": "signature.svg",
  "signature_height": 46,
  "invert_on_dark": true,
  "label": "栏目名，可留空",
  "outro": { "text": "下期见", "seconds": 2.6 }
}
```
- 不要签名就删掉 `signature`，不要片尾就把 `outro` 设为 `null`。
- 彩色签名把 `invert_on_dark` 设为 `false`，否则深色主题下会反色。
- 场景里要出现签名时用 `signature({x,y,h})`，不要当图片写死，这样换品牌时会一起换。

### 换配音服务
已有命令行配音工具时，不用写代码：
```json
"voice": { "engine": "command", "cmd": ["my-tts", "--text", "{text}", "--output", "{out}"] }
```
密钥放在环境变量里，不要写进 `script.json` 或组件文件。台词会发送给该服务，用户没有明确同意时，不要把默认的本地配音换成联网服务。

`voice`、`music`、`sfx` 的 `.py` 组件会作为代码运行，只安装信任来源的组件。
