// 成品画面·时间线：线随讲述向前长，走到哪亮到哪。横屏上下交错，竖屏自动竖排
// timeline([{t:'1994',text:'发明',color:'warm'}, …]).play([at(..), at(..)])
function timeline(items, { y = S.cy, size = 46 } = {}) {
  const n = items.length, c = cols(n, { gap: 20 }), r = rows(n, { gap: 20 }), px = S.x + 60;
  const P = items.map((_, i) => portrait ? [px, r[i].y] : [c[i].x, y]);
  const seg = P.slice(1).map((p, i) => { const v = !portrait, q = P[i]; return arrow(q[0] + (v ? 24 : 0), q[1] + (v ? 0 : 24), p[0] - (v ? 24 : 0), p[1] - (v ? 0 : 24), { head: false, color: 'mute', width: 5 }); });
  const N = items.map((d, i) => {
    const [x, py] = P[i], dot = dots([[x, py]], { r: 18, color: d.color || 'cool' })[0];
    if (portrait) { const a = text(d.t, { x: x + 60, y: py - 34, size: size * 1.2, serif: true, align: 'left', max: S.w - 140 }), b = text(d.text, { x: x + 60, y: py + 36, size: size * .85, align: 'left', max: S.w - 140 }); return { dot, a, b, stem: null }; }
    const k = i % 2 ? 1 : -1, w = c[i].w * (n > 3 ? 1.5 : 1), stem = arrow(x, py + k * 26, x, py + k * 92, { head: false, color: 'mute', width: 3 });
    return { dot, stem, a: text(d.t, { x, y: py + k * (k < 0 ? 205 : 135), size: size * 1.35, serif: true, max: w }), b: text(d.text, { x, y: py + k * (k < 0 ? 130 : 210), size: size * .85, max: w }) };
  });
  const o = { nodes: N, seg, all: [seg, ...N.map(e => [e.dot, e.stem, e.a, e.b])].flat().filter(Boolean),
    play(T) { N.forEach((e, i) => { const t = T[i]; if (i) draw(seg[i - 1], t - .3, { dur: .35 }); pop(e.dot, t); if (e.stem) draw(e.stem, t + .1, { dur: .2 }); up([e.a, e.b], t + .15); if (i) dim([N[i - 1].a, N[i - 1].b], t, .5); }); return o; },
    end(t) { N.forEach(e => undim([e.a, e.b], t)); return o; } };
  return o;
}
