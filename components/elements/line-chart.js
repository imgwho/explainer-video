// 成品画面·趋势图：线一路画出去，圆点跑在线头，终点报数。数据必须有出处，用 source 写在图下
// lineChart([{name,data:[..],color}], {labels:[..], fmt:v=>v+'%', source}).play({axis:t, line:t, dur:1.6})
function lineChart(series, { labels = [], x = S.cx, y = S.cy, w = S.w * .8, h = S.h * .82, min, max, fmt = v => v, source } = {}) {
  const all = series.flatMap(s => s.data), lo = min ?? Math.min(0, ...all), hi = max ?? Math.max(...all) * 1.12, L = x - w / 2, B = y + h / 2 - 70, T = y - h / 2, n = Math.max(...series.map(s => s.data.length));
  const X = i => L + 20 + (w - 200) * i / (n - 1), Y = v => B - (B - T) * (v - lo) / (hi - lo), k = c => ({ warm: '#D98A62', cool: '#5E9A6E' }[c] || col(c || 'accent'));
  const axis = arrow(L, B, L + w, B, { head: false }), lab = labels.map((t, i) => text(t, { x: X(i), y: B + 38, size: 30, color: 'mute', max: (w - 200) / (n - 1) }));
  const S1 = series.map(s => { const P = s.data.map((v, i) => [X(i), Y(v)]), z = P[P.length - 1], line = shape('M' + P.map(p => p.join(' ')).join('L'), { color: k(s.color), width: 9 }), dot = place(mk('bx', '', { width: '30px', height: '30px', borderRadius: '50%', background: k(s.color) }), P[0][0], P[0][1]);
    return { P, line, dot, val: text(fmt(s.data[s.data.length - 1]), { x: z[0] + 95, y: z[1] - (s.name ? 28 : 0), size: 58, weight: 700, max: 150 }), name: s.name ? text(s.name, { x: z[0] + 95, y: z[1] + 42, size: 30, max: 150 }) : null }; });
  const src = source ? text('来源：' + source, { x, y: B + 92, size: 24, color: 'mute' }) : null;
  const o = { series: S1, axis, labels: lab, all: [axis, lab, src, ...S1.map(s => [s.line, s.dot, s.val, s.name])].flat().filter(Boolean),
    play({ axis: ta, line: tl0 = ta + .5, dur = 1.6 }) {
      draw(axis, ta); fade(lab, ta + .1, { gap: .04 }); if (src) fade(src, ta);
      S1.forEach((s, i) => { const t = Array.isArray(tl0) ? tl0[i] : tl0, D = s.P.slice(1).map((p, j) => Math.hypot(p[0] - s.P[j][0], p[1] - s.P[j][1])), sum = D.reduce((a, b) => a + b, 0); let u = t;
        fade(s.dot, t, { sound: false }); use(t); tl.set(s.line, { autoAlpha: 1 }, t); gsap.set(s.line, { autoAlpha: 0 }); const p = s.line.querySelector('path'), N = p.getTotalLength(); p.style.strokeDasharray = N + 1; tl.fromTo(p, { strokeDashoffset: N + 1 }, { strokeDashoffset: 0, duration: dur, ease: 'none' }, t);
        D.forEach((d, j) => { const q = dur * d / sum; tl.to(s.dot, { x: s.P[j + 1][0] - s.P[0][0], y: s.P[j + 1][1] - s.P[0][1], duration: q, ease: 'none' }, u); u += q; }); pop(s.val, t + dur); if (s.name) fade(s.name, t + dur); });
      return o; } };
  return o;
}
