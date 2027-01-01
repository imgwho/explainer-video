// swiss：warm = 争议
scene('a', () => {
  const cx = S.cx, cy = S.cy - 60;
  const body = svg(`<circle cx=${cx} cy=${cy - 260} r=90 fill="none" stroke="var(--ink)" stroke-width=6 /><path d="M${cx - 170} ${cy + 320} L${cx - 150} ${cy - 90} Q${cx} ${cy - 150} ${cx + 150} ${cy - 90} L${cx + 170} ${cy + 320}" fill="none" stroke="var(--ink)" stroke-width=6 /><path d="M${cx - 150} ${cy - 80} L${cx - 300} ${cy + 180} M${cx + 150} ${cy - 80} L${cx + 300} ${cy + 180}" stroke="var(--ink)" stroke-width=6 />`, { x: cx, y: cy, w: 640, h: 700 });
  const cams = [[cx, cy - 370], [cx - 70, cy - 30], [cx + 70, cy - 30], [cx - 300, cy + 180], [cx + 300, cy + 180]].map(([x, y]) => icon('camera', { x, y, size: 90, color: 'accent' }));
  draw(body, at('a1'), { dur: 1 }); up(pill('5 个摄像头', { y: S.y + S.h - 60, color: 'warm', size: 56 }), at('a1', '五个'));
  pop(cams[0], at('a2', '头上')); pop([cams[1], cams[2]], at('a2', '胸前'), { gap: .15 }); pop([cams[3], cams[4]], at('a2', '手腕'), { gap: .15 });
  clear(at('a3'));
  chat([{ who: 'ai', name: '拍视频的客人', text: '餐厅在收钱，帮人训练机器人。' }], { note: '网传说法' }).play([at('a3')]);
  stamp(pill('真的吗？', { y: S.cy + 200, color: 'accent', size: 64 }), at('a4'));
});
scene('b', () => {
  transition('flip');
  const s = box('未证实', { y: S.cy - 260, w: 480, h: 200, color: 'warm', size: 90, serif: false }); here(s);
  pop(box('录下人干活，拿去教机器人', { y: S.cy + 40, w: S.w, h: 200, size: 52, color: 'cool' }), at('b2'));
  stamp(pill('这是真的，而且常见', { y: S.cy + 240, size: 50 }), at('b2', '是真的'));
  clear(at('b3'));
  pop(title('为什么非得<br>让人<em>戴着</em>？', { size: 110 }), at('b3'));
});
scene('c', () => {
  transition('push');
  const t = title('最缺的是<br><em>见过的例子</em>', { size: 100 }); here(t);
  clear(at('c2'));
  versus({ title: '人的手腕摄像头', color: 'cool', points: ['第一视角看手'] }, { title: '机器人手臂摄像头', color: 'cool', points: ['第一视角看手'] }, { mid: '≈' }).play({ a: at('c2'), b: at('c2', '机器人'), pa: at('c2', '画面'), pb: at('c2', '机器人') + .6 });
  clear(at('c3'));
  pop(title('干一次活<br>多一份<em>教材</em>', { size: 110 }), at('c3'));
  clear(at('c4'));
  pop(title('这些教材<br><em>算谁的</em>？', { size: 116 }), at('c4'));
});
scene('d', () => {
  transition('whip');
  [['书面同意', 'file-signature'], ['额外给钱', 'wallet'], ['数据归谁', 'database']].forEach(([t, ic], i) => { const b = box(t, { y: S.y + 160 + i * 220, w: S.w * .8, h: 170, size: 56, icon: ic }); if (i == 0) here(b); else pop(b, at('d1', t.slice(0, 2))); });
  fade(text('来源：Deccan Herald 等报道', { y: S.y + S.h - 20, size: 32, color: 'mute' }), at('d1') + .3);
  clear(at('d2'));
  pop(title('你教得越好<br>它越快<em>取代</em>你', { size: 104 }), at('d2'));
});
scene('e', () => {
  transition('wipe', { color: 'warm' });
  here(icon('camera', { y: S.cy - 240, size: 220 }));
  pop(title('老板加钱<br>你愿意戴吗？', { y: S.cy + 40, size: 110 }), at('e1', '愿意')); up(icon('message-circle', { y: S.cy + 320, size: 150 }), at('e1', '评论区'));
});
