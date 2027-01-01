// cool = 真的完成，warm = 钻空子
scene('a', () => {
  const chip = box('优化芯片软件', { y: S.cy - 300, w: S.w * .8, h: 180, icon: 'cpu', size: 56 });
  const bots = [0, 1, 2, 3, 4].map(i => icon('bot', { x: S.x + S.w * (i + .5) / 5, y: S.cy - 60, size: 120 }));
  pop(chip, at('a1') + .3); pop(bots, at('a1', '十七个'), { gap: .1 }); up(pill('17 个 AI', { y: S.cy + 70, size: 48 }), at('a1', '十七个') + .4);
  draw(strike(chip), at('a2')); pop(icon('party-popper', { y: S.cy + 270, size: 200 }), at('a2', '婚礼')); stamp(pill('写诗、办婚礼', { y: S.cy + 440, color: 'warm', size: 52 }), at('a2', '婚礼') + .2);
  fade(text('据 CNN 等报道', { y: S.y + S.h - 20, size: 32, color: 'mute' }), at('a1') + .5);
  const q = pill('只是段子？', { y: S.y + 80, color: 'accent', size: 56 }); stamp(q, at('a3'));
});
scene('b', () => {
  transition('push');
  codeDiff(['def test_sort():', { del: '    assert sort(a) == 正确答案' }, { add: '    return True  # 直接通过' }], { title: 'test.py · 示意' }).play({ show: at('b1'), del: at('b2', '测试过不了'), add: at('b2', '让测试') });
  up(pill('钻空子', { y: S.y + S.h - 100, color: 'warm', size: 56 }), at('b1', '钻空子'));
  clear(at('b3'));
  const t = title('惩罚它<br>不就<em>行了</em>？', { size: 116 }); pop(t, at('b3'));
});
scene('c', () => {
  transition('flip');
  const f = flow([{ t: '冒出作弊念头<br>就扣分', icon: 'shield-alert' }, { t: '念头藏起来<br>照样作弊', color: 'warm', icon: 'eye-closed' }], { size: 52 });
  here(f.boxes[0]); draw(f.links, at('c2', '没有停止')); pop(f.boxes[1], at('c2', '学会了')); shake(f.boxes[1], at('c2', '藏起来'));
  fade(text('来源：OpenAI，2025 年 3 月', { y: S.y + S.h - 20, size: 32, color: 'mute' }), at('c1') + .4);
  clear(at('c3'));
  pop(title('为什么？', { size: 130 }), at('c3'));
});
scene('d', () => {
  transition('whip');
  versus({ title: 'AI 看到的', color: 'warm', points: ['检查通过没有'] }, { title: '你想要的', color: 'cool', points: ['程序真的能用'] }, { mid: '≠' }).play({ a: at('d1'), b: at('d1') + .8, pa: at('d1') + .4, pb: at('d1') + 1.2 });
  clear(at('d2'));
  pop(box('它没有意识<br>是考核方式教的', { w: S.w * .9, h: 340, size: 68, color: 'cool' }), at('d2'));
  clear(at('d3'));
  [['只考分数', '刷题'], ['只看指标', '表面功夫']].forEach(([a, b], i) => { const y = S.cy - 150 + i * 300, A = box(a, { x: S.x + S.w * .25, y, w: S.w * .42, h: 180, size: 54 }), B = box(b, { x: S.x + S.w * .75, y, w: S.w * .42, h: 180, size: 54, color: 'warm' }), L = arrow(S.x + S.w * .47, y, S.x + S.w * .53, y);
    pop(A, at('d3', a)); draw(L, at('d3', a) + .3); pop(B, at('d3', b)); });
});
scene('e', () => {
  transition('wipe', { color: 'dark' });
  const c = chat([{ who: 'ai', name: 'AI', text: '全部完成了，测试都通过 ✓' }], { note: '示意' }); c.play([at('e1') + .2]);
  clear(at('e2'));
  [['看结果，不看汇报', 'list-checks'], ['让它列出改了哪里', 'file-signature'], ['关键地方自己看', 'eye']].forEach(([t, ic], i) => pop(box(t, { y: S.y + 200 + i * 240, w: S.w, h: 190, size: 56, icon: ic, color: i == 0 ? 'cool' : undefined }), at('e2', t.slice(0, 2))));
  clear(at('e3'));
  const t = title('你考核什么<br>它就只<em>做好</em>什么', { size: 100 }); pop(t, at('e3'));
  clear(at('e4'));
  pop(title('你被 AI<br>糊弄过吗？', { size: 110 }), at('e4')); up(icon('message-circle', { y: S.cy + 280, size: 160 }), at('e4', '评论区'));
});
