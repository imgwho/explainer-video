// 示例：全部用引擎画，没有外部图片。注意每个动效都挂在“台词 id + 关键词”上。
// 示意二维码：21×21，三个定位块 + 随机点（不是真码，扫不出内容）
const N = 21, cells = [];
for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
  const f = [[0, 0], [0, 14], [14, 0]].find(([a, b]) => r >= a - 1 && r <= a + 7 && c >= b - 1 && c <= b + 7);
  let on = rand() > .52;
  if (f) { const y = r - f[0], x = c - f[1], d = Math.max(Math.abs(x - 3), Math.abs(y - 3)); on = d == 3 || d < 2; }
  if (on) cells.push([r, c, !!f]);
}
const qr = (x, y, size, { pick = () => true, fill = 'ink' } = {}) => {
  const u = size / N;
  return svg(cells.filter(([r, c, f]) => pick(r, c, f)).map(([r, c]) =>
    `<rect data-f=1 x=${x - size / 2 + c * u} y=${y - size / 2 + r * u} width=${u + .5} height=${u + .5} fill="${col(fill)}" stroke="none" />`).join(''),
    { x, y, w: size, h: size });
};
const torn = (r, c) => r + c > 31;

scene('a', () => {
  const y = S.cy - 40, good = qr(S.cx, y, 430, { pick: (r, c) => !torn(r, c) }), corner = qr(S.cx, y, 430, { pick: torn });
  pop([good, corner], at('a1'), { gap: 0 });
  out(corner, at('a1', '撕掉') + .25, { dur: .5 }); move(corner, at('a1', '撕掉'), { x: 160, y: 130, rotate: 24, dur: .7 });
  shake(good, at('a1', '撕掉'));
  stamp(pill('还能扫', { x: S.cx + 380, y, color: 'cool', size: 52 }), at('a1', '还能扫'));
  up(text('手机<em>猜</em>出来的？', { y: S.y + S.h - 50, size: 64, serif: true }), at('a2', '是不是'));
});

scene('b', () => {
  const g = title('猜', { x: S.cx - 200, size: 150 }), s = title('算', { x: S.cx + 200, size: 190 });
  pop(g, at('b1')); draw(strike(g), at('b1', '不会')); pop(s, at('b1', '算'));
  clear(at('b2'));
  const x = S.cx - 380, y = S.cy, data = (r, c) => c < 13;
  const base = qr(x, y, 520), A = qr(x, y, 520, { pick: (r, c, f) => !f && data(r, c), fill: '#E59A73' }), B = qr(x, y, 520, { pick: (r, c, f) => !f && !data(r, c), fill: '#6FA37C' });
  pop(base, at('b2'));
  const b1 = box('内容', { x: S.cx + 330, y: y - 130, w: 420, h: 170, color: 'warm', size: 60 }), b2 = box('纠错码', { x: S.cx + 330, y: y + 130, w: 420, h: 170, color: 'cool', size: 60 });
  fade(A, at('b3')); pop(b1, at('b3')); fade(B, at('b3', '另一部分')); pop(b2, at('b3', '另一部分'));
  fade(text('示意，非真实分布', { x, y: y + 300, size: 24, color: 'mute' }), at('b3'));
  shake(b1, at('b4')); dim(b1, at('b4'), .3); draw(connect(b2, b1, { color: 'accent', width: 6 }), at('b4', '反推')); undim(b1, at('b4', '反推') + .5); pulse(b1, at('b4', '反推') + .6);
});

scene('c', () => {
  up(text('怎么反推？', { y: S.cy - 130, size: 58, serif: true }), at('c1')); up(title('先看最简单的版本'), at('c1', '先看')); clear(at('c2'));
  const c = cols(4, { from: S.x + 130, to: S.x + S.w - 130, gap: 110 }), y = S.cy - 90, w = 210;
  const n = ['3', '5', '2'].map((v, i) => box(v, { x: c[i].x, y, w, h: w, size: 110 })), sum = box('10', { x: c[3].x, y, w, h: w, size: 110, color: 'cool' });
  pop(n, at('c2'), { gap: .3 }); ['三、', '五', '二。'].forEach((k, i) => pulse(n[i], at('c2', k)));
  pop(sum, at('c2', '十')); fade([text('＋', { x: (c[0].x + c[1].x) / 2, y, size: 60 }), text('＋', { x: (c[1].x + c[2].x) / 2, y, size: 60 }), text('＝', { x: (c[2].x + c[3].x) / 2, y, size: 60 })], at('c2', '它们的和'));
  fade([text('要存的内容', { x: c[1].x, y: y + 165, size: 34, color: 'mute' }), text('多存的一个', { x: c[3].x, y: y + 165, size: 34, color: 'mute' })], at('c2', '再多存'));
  const hole = box('？', { x: c[1].x, y, w, h: w, size: 100, dashed: true });
  out(n[1], at('c3', '撕掉')); stamp(hole, at('c3', '撕掉') + .15);
  up(text('10 − 3 − 2 = <em>5</em>', { y: y + 290, size: 90, serif: true }), at('c4'));
  swap(hole, box('5', { x: c[1].x, y, w, h: w, size: 110, color: 'warm' }), at('c4', '五就'));
  clear(at('c5'));
  const f = flow([{ t: '多存一点关系', color: 'cool' }, '丢了一部分', { t: '反推补上', color: 'warm' }], { h: 190 });
  ['真正', '思路', '丢了'].forEach((k, i) => { pop(f.boxes[i], at('c5', k)); if (i) draw(f.links[i - 1], at('c5', k) - .1); });
});

scene('d', () => {
  up(text('能补多少？', { y: S.cy - 130, size: 58, serif: true }), at('d1')); stamp(title('有上限'), at('d1', '有上限')); clear(at('d2'));
  const b = bars([{ label: 'L 档', value: 7, show: '约 7%' }, { label: 'M 档', value: 15, show: '约 15%' }, { label: 'Q 档', value: 25, show: '约 25%' }, { label: 'H 档', value: 30, show: '约 30%', color: 'warm' }], { w: S.w * .72 });
  draw(b.axis, at('d2')); fade(b.labels, at('d2')); 
  b.bars.forEach((e, i) => { const t = i < 3 ? at('d2', '最低') + i * .5 : at('d2', '最高'); grow(e, t); fade(b.values[i], t + .3); });
  clear(at('d3'));
  const q = qr(S.cx, S.cy, 560, { pick: (r, c, f) => f || r < 7 || r > 13 || c < 7 || c > 13 });
  pop(q, at('d3')); stamp(box('图标', { w: 170, h: 170, color: 'warm', size: 48 }), at('d3', '放一个'));
  const p = [0, 14 / 21];
  draw([[0, 0], [p[1], 0], [0, p[1]]].map(([x, y]) => ring(q, { region: [x, y, 1 / 3, 1 / 3], pad: 8 })), at('d4', '三个'), { gap: .3, sound: 'thud' });
  up(text('用来<br>定位', { x: S.cx + 480, y: S.cy, size: 60, serif: true }), at('d4', '手机'));
});

scene('e', () => {
  up(text('撕掉一角还能扫，靠的是', { y: S.cy - 130, size: 58, serif: true }), at('e1'));
  const k = title('提前多存一点', { y: S.cy, size: 120 });
  grow(marker(k), at('e1', '提前')); up(k, at('e1', '提前'));
  pop(pill('冗余', { y: S.cy + 180, color: 'cool', size: 60 }), at('e2', '冗余'));
});
