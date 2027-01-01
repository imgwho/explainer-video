// 颜色：warm = 判成 AI，cool = 判成真人。检测器界面是复原示意，结果据报道

// 检测器仪表：圆环表示“像 AI 的概率”，中间大字是结论
function meter(y, R = 200) {
  const x = S.cx, C = 2 * Math.PI * R;
  const ring = svg(`<circle cx=${x} cy=${y} r=${R} fill="none" stroke="var(--line)" stroke-width=30 /><circle class=rg cx=${x} cy=${y} r=${R} fill="none" stroke="var(--warm)" stroke-width=30 stroke-linecap=round stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 ${x} ${y})" />`, { x, y, w: 2 * R + 40, h: 2 * R + 40 });
  const rg = ring.querySelector('.rg');
  const o = {
    ring, y,
    to(v, t, c) { if (c) tl.set(rg, { attr: { stroke: `var(--${c})` } }, t); tl.to(rg, { attr: { 'stroke-dashoffset': C * (1 - v) }, duration: .9, ease: 'power3.out' }, t); return o },
    say(big, small, c, t, old) { const a = text(big, { x, y: y - 20, size: 104, weight: 800, color: c }), b = text(small, { x, y: y + 75, size: 40, color: 'mute' }); if (old) { swap(old[0], a, t); swap(old[1], b, t) } else { pop(a, t); fade(b, t + .1) } return [a, b] },
  };
  return o;
}
// 一段“文章”：几行灰条，可以在上面放词
function doc(y, h, n = 6) {
  const card = box('', { y, w: S.w, h }), top = y - h / 2 + 70;
  const bars = svg([...Array(n)].map((_, i) => `<rect x=${S.x + 60} y=${top + i * (h - 120) / (n - 1) - 10} width=${(S.w - 120) * [1, .92, .78, .95, .85, .6, .9][i % 7]} height=20 rx=10 fill="var(--line)" />`).join(''), { x: S.cx, y, w: S.w, h });
  return { card, bars, row: i => top + i * (h - 120) / (n - 1) };
}
const note = s => text(s, { y: S.y + S.h - 20, size: 30, color: 'mute' });

// 第一层：好笑。同一段话，换两个词就翻转
scene('a', () => {
  const D = doc(S.y + 880, 420), m = meter(S.y + 300);
  const w = [[S.cx - 120, 1], [S.cx + 160, 3]].map(([x, r]) => pill('Claude', { x, y: D.row(r), size: 40 }));
  const c = [[S.cx - 120, 1], [S.cx + 160, 3]].map(([x, r]) => pill('Chrome', { x, y: D.row(r), size: 40, color: 'cool' }));
  pop(D.card, at('a1')); fade(D.bars, at('a1') + .15); pop(w, at('a1') + .4, { gap: .12 }); fade(m.ring, at('a1') + .3);
  m.to(1, at('a1', '百分之百')); const s1 = m.say('100%', 'AI 写的', 'warm', at('a1', '百分之百'));
  fade(note('检测器界面为示意，结果据 The Decoder 等报道'), at('a1') + 1);
  pulse(w, at('a2', '两个词')); swap(w[0], c[0], at('a2', '换掉')); swap(w[1], c[1], at('a2', '换掉') + .15);
  m.to(1, at('a2', '改口'), 'cool'); m.say('100%', '真人写的', 'cool', at('a2', '改口'), s1); shake(m.ring, at('a2', '真人'));
  const q = pill('碰巧？', { y: S.y + S.h - 110, color: 'warm', size: 60 }); stamp(q, at('a3'));
});

// 第二层：不是个例。旧文章、逗号、另一家检测器
scene('b', () => {
  transition('whip');
  const D = doc(S.y + 880, 420), m = meter(S.y + 300);
  const yr = pill('2017 年的旧文章', { y: S.y + 880 - 270, size: 44 });
  here([D.card, D.bars]); stamp(yr, at('b1', '二零一七')); fade(m.ring, at('b1', '旧文章'));
  swap(yr, pill('那时还没有 ChatGPT', { y: S.y + 880 - 270, size: 44, color: 'cool' }), at('b2', 'ChatGPT'));
  m.to(.46, at('b2', '百分之四十六')); const s1 = m.say('46%', '像 AI', 'warm', at('b2', '百分之四十六'));
  const comma = text('，', { x: S.cx + 40, y: D.row(2), size: 110, weight: 900, color: 'accent' }); pop(comma, at('b3')); pulse(comma, at('b3', '逗号'));
  out(comma, at('b3', '逗号') + .5); m.to(1, at('b3', '变成'), 'cool'); m.say('100%', '真人写的', 'cool', at('b3', '变成'), s1);
  clear(at('b4'));
  versus({ title: '检测器 A', color: 'warm', points: ['AI 写的'] }, { title: '检测器 B', color: 'cool', points: ['真人写的'] }, { mid: '≠' }).play({ a: at('b4'), b: at('b4', '同一段话'), pa: at('b4', '同一段话') + .3, pb: at('b4', '正好相反') });
  clear(at('b5'));
  const t = title('它到底<br>靠什么判断？', { size: 110 }); pop(t, at('b5'));
});

// 第三层：它在猜，分数贴着线
scene('c', () => {
  transition('push');
  const e = icon('eye-off', { y: S.y + 180, size: 220 }); here(e);
  up(text('看不到是谁写的', { y: S.y + 380, size: 60, weight: 700 }), at('c1', '看不到'));
  const p = pill('只能猜一个概率', { y: S.y + 520, color: 'warm', size: 54 }); stamp(p, at('c2') + .3);
  clear(at('c3'));
  const y = S.cy, l = S.x + 30, r = S.x + S.w - 30, m = S.cx;
  const axis = arrow(l, y, r, y, { color: 'ink' }), line = svg(`<line x1=${m} y1=${y - 220} x2=${m} y2=${y + 220} stroke="var(--accent)" stroke-width=6 stroke-dasharray="16 12" />`);
  const L = text('真人', { x: l + 70, y: y + 90, size: 52, weight: 700, color: 'cool' }), R = text('AI', { x: r - 60, y: y + 90, size: 52, weight: 700, color: 'warm' });
  draw(axis, at('c3')); fade([L, R], at('c3') + .3); draw(line, at('c3', '分界线')); up(text('分界线', { x: m, y: y - 270, size: 50, weight: 700, color: 'accent' }), at('c3', '分界线'));
  const dots = [[-40, 'warm'], [30, 'warm'], [-15, 'cool'], [55, 'warm'], [-60, 'cool']].map(([dx, c], i) => circle(m + dx, y - 120 + i * 60, 22, { color: c, fill: c }));
  pop(dots, at('c3', '很多文章'), { gap: .1 });
  const comma = text('，', { x: m + 100, y: y - 60 + 0, size: 100, weight: 900, color: 'accent' }); pop(comma, at('c3', '逗号'));
  move(dots[1], at('c3', '推过去'), { x: -90, dur: .5 }); move(comma, at('c3', '推过去'), { x: -90, dur: .5 });
  clear(at('c4'));
  const t = title('谁的文字<br>最容易<em>像 AI</em>？', { size: 110 }); pop(t, at('c4'));
});

// 第四层：被冤枉的不是随机的人
scene('d', () => {
  transition('flip');
  const f = flow(['写得规范、工整', { t: '更像 AI', color: 'warm' }], { size: 56 }); here(f.boxes[0]); draw(f.links, at('d1', '越工整')); pop(f.boxes[1], at('d1', '越工整') + .3);
  clear(at('d2'));
  people(61, { label: '中国学生的英语作文，被误判成 AI', source: 'Liang 等，Patterns 2023：7 款检测器平均误判 61%' }).play({ show: at('d2'), count: at('d2', '七款') });
  clear(at('d3'));
  versus({ title: '中国学生作文', color: 'warm', points: ['平均误判六成'] }, { title: '美国初中生作文', color: 'cool', points: ['几乎不出错'] }, { mid: '' }).play({ a: at('d3'), b: at('d3', '美国'), pa: at('d3'), pb: at('d3', '几乎') });
  clear(at('d4'));
  const t = title('被冤枉的<br><em>不是随机</em>的人', { size: 110 }); pop(t, at('d4')); grow(marker(t), at('d4') + .5);
});

// 第五层：落到你身上，再回扣开头
scene('e', () => {
  transition('wipe', { color: 'dark' });
  const cap = icon('graduation-cap', { y: S.y + 200, size: 220 }); here(cap);
  const m = meter(S.y + 650, 180); fade(m.ring, at('e1', 'AI 率')); m.to(.38, at('e1', 'AI 率')); m.say('38%', '论文 AI 率', 'warm', at('e1', 'AI 率'));
  fade(text('示意', { y: S.y + 880, size: 30, color: 'mute' }), at('e1', 'AI 率'));
  stamp(pill('可能就是这么来的', { y: S.y + 1000, color: 'warm', size: 54 }), at('e2'));
  clear(at('e3'));
  pop(icon('file-clock', { y: S.cy - 200, size: 240 }), at('e3')); pop(box('草稿 + 修改记录', { y: S.cy + 90, w: S.w * .9, h: 180, color: 'cool', size: 66 }), at('e3', '草稿'));
  clear(at('e4'));
  const big = text('，', { y: S.cy - 200, size: 260, weight: 900, color: 'accent' }); pop(big, at('e4'));
  pop(title('决定不了<br>你到底写没写', { y: S.cy + 120, size: 100 }), at('e4', '决定不了'));
  clear(at('e5'));
  pop(title('你被判过的<br>最高 AI 率是？', { size: 104 }), at('e5')); up(icon('message-circle', { y: S.cy + 280, size: 160 }), at('e5', '评论区'));
});
