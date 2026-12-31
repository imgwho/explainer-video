// 成品画面·对比：左右（竖屏上下）两块面板对撞，要点逐条出现，可宣布胜负
// const v = versus({title,color,points:[…]}, {…}, {mid:'VS'}); v.play({a:t, b:t, mid:t, pa:[…], pb:[…]}); v.win('a', t)
function versus(a, b, { mid = 'VS', y = S.cy, h = S.h * .9 } = {}) {
  const g = 36, w = portrait ? S.w : (S.w - g) / 2, ph = portrait ? (h - g) / 2 : h, hh = portrait ? 110 : 130;
  const side = (d, i) => {
    const x = portrait ? S.cx : S.cx + (i ? 1 : -1) * (w + g) / 2, py = portrait ? y + (i ? 1 : -1) * (ph + g) / 2 : y, c = d.color || (i ? 'cool' : 'warm');
    const panel = box('', { x, y: py, w, h: ph }), head = box('', { x, y: py - ph / 2 + hh / 2, w, h: hh, color: c }), t = text(d.title, { x, y: py - ph / 2 + hh / 2, size: 62, serif: true, max: w - 60 });
    head.style.borderRadius = '20px 20px 0 0'; const n = d.points.length, free = ph - hh, step = Math.min(120, free / (n + .4)), y0 = py + hh / 2 - step * (n - 1) / 2;
    const pts = d.points.map((p, k) => text(p, { x, y: y0 + k * step, size: 44, max: w - 80, weight: 500 }));
    return { all: [panel, head, t], pts };
  };
  const A = side(a, 0), B = side(b, 1), m = mid ? box(mid, { x: portrait ? S.x + S.w - 90 : S.cx, y, w: 112, h: 112, color: 'dark', size: 40, serif: false }) : null; if (m) m.style.borderRadius = '50%';
  const o = {
    a: A, b: B, all: [A.all, A.pts, B.all, B.pts, m].flat(),
    play({ a: ta, b: tb = ta, mid: tm = Math.max(ta, tb) + .45, pa = ta + .5, pb = tb + .5, gap = .45 }) {
      slide(A.all, ta, { from: portrait ? 'none' : 'left', gap: 0 }); slide(B.all, tb, { from: portrait ? 'none' : 'right', gap: 0 });
      if (mid) stamp(m, tm);
      [[A, pa], [B, pb]].forEach(([s, t]) => s.pts.forEach((p, k) => up(p, Array.isArray(t) ? t[k] : t + k * gap))); return o;
    },
    win(k, t) { const L = k == 'a' ? B : A; dim([...L.all, ...L.pts], t, .28); pulse((k == 'a' ? A : B).all[2], t + .1); return o; }
  };
  return o;
}
