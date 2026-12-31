// 成品画面·树状图：一层层分下去。横屏从上往下，竖屏从左往右；最多三层、末层 6 个左右
// tree({t:'根', children:[{t:'甲', children:['a','b']}, '乙']}).play([第一层 t, 第二层 t, …])
function tree(root, { size = portrait ? 38 : 44 } = {}) {
  const N = d => typeof d == 'string' ? { t: d, children: [] } : { children: [], ...d }, lv = []; let leaf = 0;
  const walk = (d, k) => { d = { ...N(d), k }; d.children = d.children.map(c => walk(c, k + 1)); d.pos = d.children.length ? (d.children[0].pos + d.children[d.children.length - 1].pos) / 2 : leaf++; (lv[k] ??= []).push(d); return d; }; walk(root, 0);
  const D = lv.length, main = portrait ? S.w : S.h, cross0 = portrait ? S.h : S.w, step = cross0 / leaf, w = portrait ? Math.min(260, main / D - 40) : Math.min(320, step - 30), h = portrait ? Math.min(120, step - 24) : 120;
  lv.forEach((L, k) => L.forEach(d => { const a = (k + .5) * main / D, b = (d.pos + .5) * step; d.el = box(d.t, { x: portrait ? S.x + a : S.x + b, y: portrait ? S.y + b : S.y + a, w: k ? w : Math.max(w, portrait ? 0 : 300), h, size, color: d.color || ['dark', 'warm', 'cool'][Math.min(k, 2)] }); }));
  lv.forEach(L => L.forEach(d => d.links = d.children.map(c => { const a = d.el.b, b = c.el.b, p = portrait ? [a.x + a.w / 2, a.y, b.x - b.w / 2, b.y] : [a.x, a.y + a.h / 2, b.x, b.y - b.h / 2], m = portrait ? (p[0] + p[2]) / 2 : (p[1] + p[3]) / 2; const e = shape(portrait ? `M${p[0]} ${p[1]}H${m}V${p[3]}H${p[2]}` : `M${p[0]} ${p[1]}V${m}H${p[2]}V${p[3]}`, { width: 4 }); return e; })));
  return { levels: lv.map(L => L.map(d => d.el)), all: lv.flatMap(L => L.flatMap(d => [d.el, ...d.links])), play(T, { gap = .14 } = {}) { lv.forEach((L, k) => { if (k) draw(lv[k - 1].flatMap(d => d.links), T[k] - .25, { dur: .35, gap: .05 }); pop(L.map(d => d.el), T[k], { gap }); }); return this; } };
}
