// 成品画面·四象限：按两个标准摆放。x、y 取 -1 到 1，右上为正
// quadrant({x:['低','高'], y:['低','高'], items:[{t,x,y,color}], names:['左上','右上','左下','右下']}).play({axis:t, items:[…]}).focus(i, t)
function quadrant({ x: xs, y: ys, items, names = [] }, { w = Math.min(S.w - (portrait ? 0 : 160), 1360), h = S.h - 110, cy = S.cy, size = 42 } = {}) {
  const X = S.cx, ax = [arrow(X - w / 2, cy, X + w / 2, cy, { width: 4 }), arrow(X, cy + h / 2, X, cy - h / 2, { width: 4 })];
  const lab = [text(xs[0], { x: X - w / 2 + 70, y: cy + 38, size: 32, color: 'mute', max: 200 }), text(xs[1], { x: X + w / 2 - 70, y: cy + 38, size: 32, color: 'mute', max: 200 }), text(ys[1], { x: X, y: cy - h / 2 - 28, size: 32, color: 'mute' }), text(ys[0], { x: X, y: cy + h / 2 + 28, size: 32, color: 'mute' })];
  const nm = names.map((t, i) => t && text(t, { x: X + (i % 2 ? 1 : -1) * w * .25, y: cy + (i > 1 ? 1 : -1) * (h / 2 - 30), size: 34, serif: true, color: 'mute', max: w / 2 - 80 })).filter(Boolean);
  const P = items.map(d => { const e = pill(d.t, { color: d.color || 'cool', size }), lx = w / 2 - e.b.w / 2 - 10, ly = h / 2 - e.b.h / 2 - 10; place(e, X + Math.max(-lx, Math.min(lx, d.x * w / 2)), cy - Math.max(-ly, Math.min(ly, d.y * h / 2))); return e; });
  return { items: P, all: [...ax, ...lab, ...nm, ...P], play({ axis, items: T }) { draw(ax, axis); fade([...lab, ...nm], axis + .4, { gap: .06 }); P.forEach((e, i) => pop(e, T[i])); return this; }, only(i, t) { dim(P.filter((_, k) => k != i), t); pulse(P[i], t + .1); return this; } };
}
