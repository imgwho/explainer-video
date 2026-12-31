// 示例二：主要用成品画面和各种转场搭成。颜色含义贯穿全片：绿=答对，红=胡说，灰=承认不知道

// 让人感到落差：前半句是自信，后半句是编的；再用三个错误答案证明
scene('a', () => {
  const q = title('又快又<em>自信</em>', { size: portrait ? 130 : 150 });
  pop(q, at('a1', '又快')); draw(strike(q), at('a1', '编的')); stamp(pill('编的', { x: portrait ? S.cx + 250 : S.cx + 480, y: S.cy - (portrait ? 190 : 130), color: 'warm', size: 64 }), at('a1', '编的'));
  up(text('你问，它答', { y: S.cy - (portrait ? 330 : 190), size: 56, color: 'mute' }), at('a1'));
  pop(icon('message-circle-question-mark', { x: S.cx, y: S.cy + 190, size: 190, color: 'mute' }), at('a1'));
  clear(at('a2'));
  const c = chat([{ who: 'me', text: '我的博士论文叫什么名字？' }, { who: 'ai', name: 'AI', text: '叫《答案一》，我很确定。' }, { who: 'ai', text: '叫《答案二》，没有问题。' }, { who: 'ai', text: '叫《答案三》，就是这篇。' }]);
  const t = at('a3', '三个'); c.play([at('a2'), t, t + .55, t + 1.1]);
  pulse(c.bubbles[0], at('a2', '叫什么'));
  draw(c.bubbles.slice(1).map(b => cross(b.b.x + b.b.w / 2 + 70, b.b.y, 34)), at('a3', '没有'), { gap: .2 });
  clear(at('a4'));
  const e = title('为什么不说“<em>不知道</em>”？', { size: 120 }); pop(e, at('a4')); grow(marker(e), at('a4', '不知道'));
});

// 误解先立起来，再翻面
scene('b', () => {
  transition('flip');
  mythFact('学得够多，就不胡说', '考试在奖励瞎蒙').play({ myth: at('b1'), wrong: at('b2'), fact: at('b2', '我们') });
});

// 让人亲手算一遍：不会的题，蒙比空着划算
scene('c', () => {
  transition('pan');
  const C = cols(3, { gap: 50 }), D = [['答对', '1 分', 'cool', '答对'], ['答错', '0 分', '', '答错'], ['空着', '0 分', '', '空着']];
  up(text('选择题试卷', { y: S.y + 60, size: 60, serif: true }), at('c1'));
  C.forEach((c, i) => pop(box(D[i][1], { x: c.x, y: S.cy + 30, w: c.w, h: 320, color: D[i][2], size: 120, sub: D[i][0], icon: ['check', 'x', 'minus'][i] }), at('c1', D[i][3])));
  clear(at('c2'));
  up(text('一道不会的题', { y: S.y + 70, size: 60, serif: true }), at('c2'));
  const O = cols(4, { gap: 40 }).map((c, i) => box('ABCD'[i], { x: c.x, y: S.cy, w: c.w, h: 260, size: 110 })); pop(O, at('c2') + .2, { gap: .12 });
  draw(ring(O[2]), at('c2', '蒙')); stamp(pill('蒙一个', { x: O[2].b.x, y: S.cy + 210, color: 'warm', size: 52 }), at('c2', '蒙') + .2);
  clear(at('c3'));
  versus({ title: '蒙一个', color: 'warm', points: ['四选一', '有机会得分'] }, { title: '空着', points: ['很诚实', '一分都没有'] }, { mid: 'VS' }).play({ a: at('c3'), b: at('c3', '空着'), mid: at('c3', '有机会'), pa: at('c3', '有机会'), pb: at('c3', '一分') }).win('a', end('c3'));
  clear(at('c4'));
  const e = title('AI 的考试，也这样打分', { size: 110 }); pop(e, at('c4')); grow(marker(e), at('c4', '这样'));
});

// 越滚越大的循环
scene('d', () => {
  transition('whip');
  const c = cycle(['敢蒙', '分数更高', '被当成更好'], { center: '越考越敢蒙' });
  c.play([at('d1'), at('d1', '分数'), at('d2', '更好')], { close: at('d3') }); c.run(at('d3', '继续'), { turns: 3, dur: end('d3') - at('d3', '继续') });
});

// 记忆点：一百格里，红色有多少，一眼看出
scene('e', () => {
  transition('push');
  // 横屏左右并排，竖屏上下叠放
  const side = Math.min(S.h - 270, 440, portrait ? S.h / 2 - 260 : 440), u = side / 10, mid = S.cy - 10;
  const model = (x, cy, name, sub, good, bad) => {
    const cell = (i, f) => `<rect data-f=1 x=${x - side / 2 + (i % 10) * u + 3} y=${cy - side / 2 + Math.floor(i / 10) * u + 3} width=${u - 6} height=${u - 6} rx=6 fill="${f}" stroke="none" />`, grp = (a, b, f) => svg(Array.from({ length: b - a }, (_, k) => cell(a + k, f)).join(''), { x, y: cy, w: side, h: side });
    const y = cy + side / 2 + 50, n = (t, k, c) => text(t, { x: x + k * 185, y, size: 44, weight: 700, color: c });
    return { base: grp(0, 100, 'var(--line)'), good: grp(0, good, 'var(--cool)'), bad: grp(good, good + bad, 'var(--accent)'), t: text(name, { x: portrait ? x - 130 : x, y: cy - side / 2 - (portrait ? 40 : 78), size: 50, serif: true }), s: text(sub, { x: portrait ? x + 130 : x, y: cy - side / 2 - (portrait ? 36 : 28), size: 28, color: 'mute' }),
      ng: n(`答对 ${good}`, -1), nb: n(`答错 ${bad}`, 0, 'accent'), nn: n(`不知道 ${100 - good - bad}`, 1.08, 'mute') };
  };
  const A = model(portrait ? S.cx : S.cx - S.w * .25, portrait ? S.y + S.h * .24 : mid, '旧模型', 'o4-mini', 24, 75), B = model(portrait ? S.cx : S.cx + S.w * .25, portrait ? S.y + S.h * .71 : mid, '新模型', 'gpt-5-thinking-mini', 22, 26);
  fade([A.base, A.t, A.s], at('e1', '同一套'), { gap: .08 }); fade([B.base, B.t, B.s], at('e1', '新旧'), { gap: .08 });
  fade(text(`来源：OpenAI《Why language models hallucinate》${portrait ? '<br>' : '，'}SimpleQA 评测，换算为每 100 题`, { y: S.y + S.h - (portrait ? 20 : 8), size: 24, color: 'mute' }), at('e1'));
  pulse(A.base, at('e2')); fade(A.good, at('e2', '答对')); up(A.ng, at('e2', '答对')); draw(A.bad, at('e2', '答错'), { dur: .8, sound: 'thud' }); up(A.nb, at('e2', '答错')); up(A.nn, at('e2', '答错') + .7);
  up(B.nn, at('e3', '五十二')); pulse(B.base, at('e3', '五十二')); fade(B.good, at('e3', '答对')); up(B.ng, at('e3', '答对')); draw(B.bad, at('e3', '答错'), { dur: .8 }); up(B.nb, at('e3', '答错'));
  pulse([A.ng, B.ng], at('e4', '答对')); dim([A.good, B.good, A.ng, B.ng, A.nn, B.nn], at('e4', '可它'), .3); pulse([A.nb, B.nb], at('e4', '胡说'));
  stamp(box('约 3 倍', { x: portrait ? S.cx + side / 2 + 115 : S.cx, y: portrait ? S.y + S.h * .24 : mid, w: portrait ? 200 : 260, h: 130, color: 'dark', size: 60 }), at('e4', '三倍'));
});

// 只改两行规则，蒙就不划算
scene('f', () => {
  transition('iris', { color: 'cool' });
  const c = codeDiff(['答对：得 1 分', { del: '答错：0 分' }, { add: '答错：倒扣分' }, { del: '不知道：0 分' }, { add: '不知道：给一点分' }], { title: '评分规则', y: S.cy - 60 });
  c.play({ show: at('f1'), del: at('f1', '改掉'), add: [at('f2', '倒扣'), at('f2', '给一点')] });
  const e = text('瞎蒙，<em>不划算了</em>', { y: S.y + S.h - 40, size: 72, serif: true }); stamp(e, at('f3', '瞎蒙'));
});

// 把规则变成观众自己的一句提示词
scene('g', () => {
  transition('whip', { to: 'up' });
  const e = title('改不了考试，改<em>提问</em>', { size: 120 }); pop(e, at('g1')); grow(marker(e), at('g1', '改提问'));
  up(icon('message-square-text', { y: S.cy + 210, size: 170 }), at('g1', '改提问'));
  clear(at('g2'));
  const c = chat([{ who: 'me', text: '不确定就说不知道，再附上出处。' }, { who: 'ai', name: 'AI', text: '这一点我不确定，请查原文。' }], { size: 50 });
  c.play([at('g2', '不确定'), end('g2') - .5]);
  const y = S.cy + 150; pop(pill('能减少', { x: S.cx - 200, y, color: 'cool', size: 56 }), at('g3', '减少')); pop(pill('不能杜绝', { x: S.cx + 200, y, color: 'warm', size: 56 }), at('g3', '不能'));
  up(text('重要的事，自己核对', { y: y + 110, size: 52, weight: 700 }), at('g3', '重要'));
});

// 一句能带走的话
scene('h', () => {
  transition('wipe', { color: 'dark' });
  const [a, b, c] = cols(3, { from: S.cx - Math.min(620, S.w / 2), to: S.cx + Math.min(620, S.w / 2) }), y = S.cy, z = portrait ? 120 : 190;
  pop(title('自信', { x: a.x, y, size: z }), at('h1', '自信')); pop(title('正确', { x: c.x, y, size: z }), at('h1', '对不对')); stamp(text('≠', { x: b.x, y, size: 220, color: 'accent', weight: 700 }), at('h1', '两回事'));
  up(text('记住一句话', { y: y - 210, size: 54, color: 'mute' }), at('h1'));
});
