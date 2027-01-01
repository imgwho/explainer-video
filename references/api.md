# 引擎函数

`scenes.js` 里直接可用，无需 import。为 `script.json` 的每个场景写一个 `scene(id, () => {…})`。
**所有 x、y 都是元素中心点。** 所有元素都要用动效函数让它出现，否则会从场景开头一直显示。后创建的盖在先创建的上面。

## 时间
- `at('b2')` 第 b2 句开始；`at('b2','关键词')` 念到该词（取第一次出现，必须与台词逐字一致）；`at('b2',.6)` 该句进行到 60%；`end('b2')` 该句结束。返回秒数，可以加减：`at('b2')+.3`。
- 动效时间必须落在本场景内。

## 画布
- `W, H` 画布；`S` 安全区 `{x,y,w,h,cx,cy}`（避开页眉和字幕）；`portrait` 是否竖屏或 3:4。
- 横屏安全区约 1680×730，竖屏约 900×1420，3:4 约 900×1100。用 `S` 算坐标，不要写死数字，换画幅才不会乱。
- `cols(n,{from,to,gap})` → `[{x,w}]` 等分列；`rows(n,{from,to,gap})` → `[{y,h}]` 等分行。

## 元素（都返回元素，`el.b` = `{x,y,w,h}`）
| 函数 | 说明 |
|---|---|
| `text(字,{x,y,size,max,serif,color,weight,align})` | 超过 `max` 自动缩小；`<br>` 换行，`<em>` 强调色；`align:'left'` 时 x 为左边缘；color 可用 `'mute'`、`'accent'` |
| `title(字,{…})` | 大号宋体 |
| `pill(字,{x,y,color,size})` | 圆角标签 |
| `box(字,{x,y,w,h,color,size,sub,icon,dashed,serif})` | 方框，字自动适配；`sub` 小字说明 |
| `icon('brain',{x,y,size,color,width})` | 线条图标，入场用 `pop` 或 `draw`（一笔画出）；`box` 里用 `icon:'brain'` 放在文字上方。名字用 `icons 英文关键词` 命令查 |
| `image('a.png',{x,y,w,h,shadow})` | `assets/` 里的图，保持比例；同时给 w 和 h 时放进该范围 |
| `code(['行1','行2'],{x,y,size})` | 深色代码块；`<b>` 橙、`<i>` 绿 |
| `flow(['甲',{t:'乙',color:'warm',sub:'…'}],{y,h,gap})` | 流程，返回 `{boxes,links}`；竖屏自动竖排 |
| `bars([{label,value,show,color}],{x,y,w,h,max})` | 返回 `{bars,labels,values,axis}`；bars 用 `grow`，axis 用 `draw`，其余 `fade` |
| `dots([[x,y],…],{r,color})` | 一组小圆点；随机用 `rand()`、`gauss()`（结果固定，不要用 Math.random） |
| `connect(甲,乙,{curve,offset,gap,color,dashed})` | 两元素间自动连箭头；`el.mid` 是线的中点，可放标签 |
| `arrow(x1,y1,x2,y2,{curve,color,dashed,head})` | 自由箭头 |
| `cross(x,y,r)` `circle(x,y,r,{color,fill})` `shape(路径,{color,fill,dashed})` | 叉号、圆、任意 SVG 路径 |
| `svg(标记,范围)` | 自由 SVG，画布坐标；可选范围 `{x,y,w,h}` 供连线、圈选使用。给子元素加 `data-f=1` 则淡入而不描边 |
| `signature({x,y,h})` | 当前品牌的签名；没设签名时返回空，动效会自动跳过 |
| `browserWindow({x,y,w,h,color,dashed})` `miniCard({x,y,w,h,color})` | 自带的元素组件：网页窗口、卡片示意。更多见 `components` 命令 |
| `ring(el,{region:[左,上,宽,高],pad})` | 圈出元素，region 用 0–1 表示局部 |
| `strike(el)` `marker(el)` | 划掉 / 底色划线（marker 用 `grow`） |

颜色：方框类用 `'warm'`、`'cool'`、`'dark'`，不填为底色；线条类还可用 `'accent'`、`'mute'`、`'ink'` 或任意 CSS 颜色。

## 动效
第一个参数可以是元素或数组；数组按 `gap` 秒依次出现。自带音效，`{sound:false}` 关闭。
- 出现：`pop` `stamp` `up` `fade` `drop` `slide(el,t,{from:'left'|'right'})`；线条类用 `draw(el,t,{dur})`；柱子和 marker 用 `grow`
- 变化：`move(el,t,{x,y,scale,rotate,dur})`（x、y 是相对原位的位移）`pulse` `shake` `dim` `undim` `count(el,t,{from,to,dur,fmt})`
- 退场：`out(el,t)`；`swap(旧,新,t)`；`clear(t,{keep:[…]})` 清掉本场景**此行之前创建**的元素，所以换幕后的新元素要写在 clear 之后

`count` 只滚动数字，元素本身仍要先出现，且初始文字要和最终一样宽：`const n=title('100%'); pop(n,t); count(n,t,{to:100,fmt:v=>Math.round(v)+'%'})`。

## 成品画面
打磨好的整套画面，自带编排，横竖屏自动换排法。先看内容适不适合套用，适合就优先用它，不要自己用方框拼。时间参数都用 `at(...)`。

| 用在 | 写法 |
|---|---|
| 两方对比 | `versus({title,color,points:[…]}, {…}, {mid:'VS'})` → `.play({a:t, b:t, mid, pa, pb})`（pa、pb 是要点的开始时间或时间数组），`.win('a', t)` 压暗输的一方 |
| 历史、阶段 | `timeline([{t:'1994',text:'…',color}, …]).play([t1,t2,…])`，走到哪亮到哪；`.end(t)` 全部点亮。3–5 个节点 |
| 数据趋势 | `lineChart([{name,data,color}], {labels,fmt,source,min,max}).play({axis:t, line:t, dur})`。真实数据必须填 source |
| 截图讲解 | `spotlight(img, [{region:[左,上,宽,高], label, side:'left'|'right'|'top'|'bottom'}, …]).play([t1,t2], 结束时间)`，压暗其余部分，一处接一处讲 |
| 一个惊人的数 | `bigNumber(97, {unit:'%', label, ref:'相当于……', source, fmt}).play({t, ref:t})`，ref 是能感受到的参照 |
| 误解与真相 | `mythFact('误解', '真相', {labels:['你以为','其实']}).play({myth:t, wrong:t, fact:t})`，盖叉后翻面 |
| 问答、误会 | `chat([{who:'me',text}, {who:'ai',text,name:'AI'}]).play([t1,t2,…])`，带“正在输入”，放不下自动上滚；默认标“示意对话”，真实记录才写 `{note:''}` |
| 改了哪一行 | `codeDiff(['不变', {del:'旧'}, {add:'新'}], {title:'文件名'}).play({show:t, del:t, add:t})`，代码和提示词都行，8 行以内；del、add 可以给时间数组，逐行跟着台词出现 |
| 循环 | `const c = cycle(['甲','乙','丙'], {center:'越滚越大'}); c.play([t1,t2,t3]); c.run(t, {turns:2, dur:3})`，3–5 个节点 |
| 逐步筛掉 | `funnel([{t,value,show}, …], {source}).play([t1,t2,…])`，3–5 层 |
| 一百人里有几个 | `people(37, {label, source}).play({show:t, count:t})` |
| 按两个标准分类 | `quadrant({x:['低','高'], y:['低','高'], items:[{t,x,y,color}], names}).play({axis:t, items:[…]})`，x、y 取 -1–1；`.only(i, t)` 突出一个 |
| 分类、组织 | `tree({t:'根', children:[{t:'甲', children:['a','b']}, '乙']}).play([第一层 t, 第二层 t, …])`，最多三层、末层 6 个 |
| 名次变化 | `rankRace([{name,data}], {labels, fmt, source, top}).play({show:t, start:t, dur})` |
| 地区、路线 | `geoMap('x.geojson', {key:'name', light:[{name,color}], pins:[{at:[经度,纬度], t}], source}).play({show:t, light:[…], pins:[…]})`。地图数据要用户提供，放 `assets/`；在中国公开发布须用标准地图并在 source 写审图号 |
| 拆开看里面 | `layers([{t,sub,color}, …]).play({show:t, open:t, each:[…]})`，一叠薄片拉开后逐层点名；`.only(i, t)` 只留第 i 层。2–4 层 |

竖屏里 spotlight 的 label 放 `top` 或 `bottom`，左右通常不够宽。

## 镜头与转场
- `focus(el, t, {scale, region, dur})` 镜头推近，`unfocus(t)` 拉回。只在“关键就在这一小块”时用；推近后画面边上的内容会被裁掉，先用 preview 看一眼。
- `transition(名称, 选项)` 写在场景里，决定**这一场怎么进来**；不写就用 script.json 的 `transition`（默认 push）。第一场不用写。
  - `push` 推穿，往深处走；`whip` 甩镜，换个话题，`{to:'left'|'right'|'up'|'down'}`；`wipe` 色块换幕，留给大转折，`{color:'warm'|'cool'|'dark'}`；`fade` 淡出淡入。
  - `into` 钻进上一场的某个东西，`{from:'名字'}`，上一场要 `keep('名字', el)`；`flip` 整幅翻面，`{axis:'y'|'x'}`；`iris` 圆形展开，`{from, color}`；`pan` 镜头平移到隔壁，`{to:'right'|'left'|'down'|'up'}`，连续几场都用就是长镜头。
- `morph('名字', 新el)`：和 carry 一样带元素过场，但形状、颜色会连续变，长宽比可以不同。只用于 box、pill、image。
- **场内长镜头**：`stage(1, () => {…})` 在隔壁一屏布置内容（里面的 `S` 已自动偏移），`panTo(1, t)` 把镜头移过去；第 0 屏是起点。
- `keep('名字', el)` + 下一场 `carry('名字', 新el)`：**带着元素过场**，同一个东西移过去、变大小。用了 carry 就不要再写 transition。两边长宽比保持一致，否则过场途中会变形。上一场结束时它必须还在画面上。
- `here(el)`：元素随转场一起进来。除 carry、morph 外的转场，第一样东西用它，否则转场中途是空的。

高级用法：全局 `tl` 是 GSAP 时间线，可直接 `tl.to(el,{…},at(…))`。不要用 setTimeout、CSS animation 或 Math.random，它们会让逐帧渲染的结果错乱。

## script.json 可选项
优先级：项目 `script.json` > 个人 `~/.explainer-video/defaults.json` > 自带默认。

| 字段 | 默认 | 说明 |
|---|---|---|
| `size` | landscape | `landscape` 1920×1080、`portrait` 1080×1920、`card` 1080×1440 |
| `style` | paper | 整套设计：`paper` `swiss` `pop` `chalk` `ink` `alert`，见 `style.md`；下面各项单独写会盖过它 |
| `cover` | {} | `{title, sub, at, layout}`，at 填台词编号或秒数；不填就自动挑内容最丰富的一帧 |
| `drift` | 0.035 | 每场镜头慢推的幅度，0 关闭，最大 0.1 |
| `brand` | none | 签名和片尾 |
| `theme` / `colors` | paper / {} | `paper` 暖米、`blue` 浅蓝、`night` 深色，以及各风格的同名主题；colors 临时覆盖某个颜色，如 `{"warm":"#FFD9A8"}` |
| `font` | noto | 字体 |
| `frame` | card | `card` 卡片加页眉、`plain` 无边框加进度线、`grid` 网格、`sticker` 贴纸、`board` 黑板、`scroll` 留白 |
| `transition` | push | 默认转场 |
| `platform` | 竖屏 douyin，其余 none | `douyin` 让内容避开顶栏、右侧按钮和底部文案；不发短视频平台就写 `none`。预览里的红色区域就是会被挡住的地方，成片里没有 |
| `captions` | plain | `plain`、`bar` 深色底条、`karaoke` 念到哪亮到哪、`none` 不显示 |
| `voice` | {"engine":"kokoro","speaker":60,"speed":1} | 只写数字等于指定 speaker |
| `music` / `music_db` | soft / -41 | 组件名、项目内音频文件名或 `none`；数值越大越响 |
| `sfx` | soft | 音效，`none` 关闭 |
| `gap` | 0.27 | 句间停顿秒数；单句可用 `gap` 覆盖 |
