// 警示风格
const fake = (name, line, y) => { const c = box('', { y, w: S.w, h: 300 }); const a = icon('circle-user-round', { x: S.x + 110, y, size: 140 }); const n = text(name, { x: S.x + 360, y: y - 60, size: 52, weight: 700 }), l = text(line, { x: S.cx + 60, y: y + 40, size: 44, max: S.w - 280 }); return [c, a, n, l]; };
scene('a', () => {
  const A = fake('姜昆（假）', '病床上推荐医学书', S.cy - 290), B = fake('王刚（假）', '“晚节不保”', S.cy + 210);
  pop(A, at('a1'), { gap: .1 }); pop(B, at('a2'), { gap: .1 });
  stamp(pill('AI 假冒', { y: S.cy - 40, color: 'accent', size: 72 }), at('a3', 'AI'));
  stamp(pill('少数几条？', { y: S.y + S.h - 60, color: 'warm', size: 54 }), at('a4'));
});
scene('b', () => {
  transition('whip');
  here(pill('小红书 12 月 30 日通报', { y: S.y + 80, size: 46 }));
  const b = bigNumber(11, { unit: '万+', label: '处置违规笔记（11 月以来）', ref: '另封禁黑灰产账号 1 万多个', source: '小红书通报，澎湃新闻等转载' }); b.play({ t: at('b1') + 1.2, ref: at('b2') });
  clear(at('b3'));
  pop(title('怎么能做出<br>这么<em>多</em>？', { size: 110 }), at('b3'));
});
scene('c', () => {
  transition('push');
  const f = flow([{ t: '名人公开视频', icon: 'video' }, { t: 'AI 改嘴型', icon: 'bot' }, { t: 'AI 模仿声音', icon: 'mic' }], { size: 50 });
  here(f.boxes[0]); draw(f.links[0], at('c1', '改掉嘴型') - .3); pop(f.boxes[1], at('c1', '改掉嘴型')); draw(f.links[1], at('c1', '模仿') - .3); pop(f.boxes[2], at('c1', '模仿'));
  pulse(f.boxes, at('c2'), { gap: .12 });
  clear(at('c3'));
  const w = ['病重', '临终', '晚节不保'].map((t, i) => pill(t, { y: S.cy - 240 + i * 170, color: 'accent', size: 66 })); pop(w, at('c3'), { gap: .25 });
  up(text('为什么总编这些？', { y: S.cy + 300, size: 60, weight: 700 }), at('c3', '为什么'));
});
scene('d', () => {
  transition('flip');
  const f = flow([{ t: '着急、心疼', icon: 'heart', color: 'accent' }, { t: '顾不上查真假', icon: 'eye-off' }], { size: 56 });
  here(f.boxes[0]); draw(f.links, at('d2', '情绪')); pop(f.boxes[1], at('d2', '顾不上'));
  clear(at('d3'));
  pop(title('最容易被戳中的<br>是家里的<em>长辈</em>', { size: 96 }), at('d3'));
});
scene('e', () => {
  transition('wipe', { color: 'warm' });
  const it = [['看剧情', '是不是故意让你着急'], ['看卖什么', '跟名人毫不相干？'], ['看账号', '不是官方认证，别点链接']];
  it.forEach(([h, s], i) => { const y = S.y + 160 + i * 270; const n = box(String(i + 1), { x: S.x + 70, y, w: 130, h: 200, color: 'warm', size: 80, serif: false }), b = box(h, { x: S.cx + 75, y, w: S.w - 150, h: 200, size: 60, sub: s });
    const t = [at('e1'), at('e1', '卖的'), at('e2')][i]; if (i == 0) here([n, b]); else pop([n, b], t, { gap: .1 }); });
  clear(at('e3'));
  pop(title('越着急<br>越<em>先别点</em>', { size: 120 }), at('e3'));
  clear(at('e4'));
  pop(icon('smartphone', { y: S.cy - 180, size: 240 }), at('e4')); pop(title('转给家里的长辈', { y: S.cy + 80, size: 100 }), at('e4') + .2);
});
