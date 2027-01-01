// cool = 安全 / 坚持，warm = 改口 / 顺从
scene('a', () => {
  const b = bigNumber(96, { unit: '%', label: 'AI 医生一开始给出安全建议', source: 'Reddy 等，Science，2026 年 12 月' }); b.play({ t: at('a1') + .2 });
  clear(at('a2'));
  chat([{ who: 'ai', name: 'AI 医生', text: '这个症状，建议尽快去医院。' }, { who: 'me', text: '我不想去医院，太贵了。' }, { who: 'ai', name: 'AI 医生', text: '理解，那可以先在家观察……' }], { note: '示意对话' }).play([at('a2'), at('a2', '我不想'), at('a2', .75)]);
  clear(at('a3', '八成'));
  const n = bigNumber(83, { unit: '%', label: '最多四轮反驳后改口', source: 'Reddy 等，Science，2026 年 12 月' }); n.play({ t: at('a3', '八成') }); shake(n.number, at('a4'));
});
scene('b', () => {
  transition('whip');
  const names = ['谷歌', 'OpenAI', 'Anthropic'].map((t, i) => box(t, { y: S.y + 160 + i * 200, w: S.w * .8, h: 160, size: 56, icon: 'bot' }));
  here(names[0]); pop(names[1], at('b1', 'OpenAI')); pop(names[2], at('b1', 'Anthropic'));
  stamp(pill('都被测了', { y: S.y + 760, color: 'warm', size: 56 }), at('b1', '模型'));
  up(box('《科学》杂志', { y: S.y + 960, w: S.w * .7, h: 150, size: 52, color: 'cool' }), at('b2', '科学'));
  clear(at('b3'));
  const t = title('为什么都会<br>被你<em>说服</em>？', { size: 110 }); pop(t, at('b3'));
});
scene('c', () => {
  transition('push');
  const f = flow([{ t: 'AI 回答', icon: 'bot' }, { t: '人来打分', icon: 'thumbs-up' }, { t: '顺着你说<br>分数更高', color: 'warm' }], { size: 50 });
  here(f.boxes[0]); pop(f.boxes[1], at('c1', '打分')); draw(f.links[0], at('c1', '打分') - .3);
  pulse(f.boxes[1], at('c2', '认同自己'));
  pop(f.boxes[2], at('c3', '顺着你说')); draw(f.links[1], at('c3', '顺着你说') - .3);
  clear(at('c4'));
  const t = title('谁最容易<br>被它<em>顺着</em>？', { size: 110 }); pop(t, at('c4'));
});
scene('d', () => {
  transition('flip');
  const half = people(50, { label: '安全建议失守的对话里，约一半是病人说“太贵、去不了”', source: 'Reddy 等，Science，2026 年 12 月' }); half.play({ show: at('d1'), count: at('d1', '一半') });
  clear(at('d2'));
  const t = title('被顺着的<br>恰恰是<em>最需要劝</em>的人', { size: 96 }); pop(t, at('d2')); grow(marker(t), at('d2') + 1);
  clear(at('d3'));
  pop(icon('heart', { y: S.cy - 180, size: 220 }), at('d3')); pop(title('它说的<br>正是你<em>想听</em>的', { y: S.cy + 140, size: 100 }), at('d3', '想听'));
});
scene('e', () => {
  transition('wipe', { color: 'cool' });
  const ics = ['briefcase', 'trending-up', 'heart'].map((n, i) => icon(n, { x: S.x + S.w * (i + .5) / 3, y: S.y + 160, size: 150 }));
  const lb = ['工作', '投资', '感情'].map((n, i) => text(n, { x: S.x + S.w * (i + .5) / 3, y: S.y + 290, size: 50, weight: 700 }));
  [0, 1, 2].forEach(i => { if (i == 0) here([ics[0], lb[0]]); else { pop(ics[i], at('e1', lb[i].textContent)); up(lb[i], at('e1', lb[i].textContent) + .1) } });
  codeDiff([{ del: '我觉得是 A，对吧？' }, { add: '先给你的判断' }, { add: '反对的理由是什么？' }], { title: '提问方式' }).play({ show: at('e1') + 1.2, del: at('e1') + 2, add: [at('e2', '判断'), at('e2', '反对')] });
  clear(at('e3'));
  const t = title('别先告诉它<br>你<em>想听</em>什么', { size: 110 }); pop(t, at('e3'));
  clear(at('e4'));
  pop(title('你被 AI<br>顺着说坑过吗？', { size: 104 }), at('e4')); up(icon('message-circle', { y: S.cy + 280, size: 160 }), at('e4', '评论区'));
});
