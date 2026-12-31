// 成品画面·循环图：节点绕一圈，箭头首尾相接，还能让一个点沿着圈跑起来
// const c = cycle(['甲','乙','丙'], {center:'越滚越大'}); c.play([t1,t2,t3]); c.run(t, {turns:2, dur:3})
function cycle(items, { center, y = S.cy, rx = portrait ? S.w * .32 : Math.min(S.w * .3, 520), ry = portrait ? S.w * .5 : S.h * .37, w = portrait ? 290 : 330, h = 130, size = 48 } = {}) {
  const n = items.length, A = i => -Math.PI / 2 + i * 2 * Math.PI / n, P = a => [S.cx + rx * Math.cos(a), y + ry * Math.sin(a)];
  const inside = (a, i) => { const [px, py] = P(a), [qx, qy] = P(A(i)); return Math.abs(px - qx) < w / 2 + 16 && Math.abs(py - qy) < h / 2 + 16; };
  const arcs = items.map((_, i) => { let a = A(i), b = A(i + 1); while (inside(a, i) && a < b) a += .01; while (inside(b, i + 1) && b > a) b -= .01; const q = Array.from({ length: 25 }, (_, k) => P(a + (b - a) * k / 24)), z = q[24], v = Math.atan2(z[1] - q[22][1], z[0] - q[22][0]), hd = o => `${z[0] - 22 * Math.cos(v + o)} ${z[1] - 22 * Math.sin(v + o)}`;
    return svg(`<path d="M${q.map(p => p.join(' ')).join('L')}" stroke-width=5 /><path d="M${hd(.5)}L${z.join(' ')}L${hd(-.5)}" stroke-width=5 />`); });
  const ball = dots([[S.cx, y - ry]], { r: 15 })[0]; ball.style.background = 'var(--accent)';
  const B = items.map((d, i) => { d = typeof d == 'string' ? { t: d } : d; const [x, yy] = P(A(i)); return box(d.t, { x, y: yy, w, h, size, color: d.color || (i % 2 ? 'cool' : 'warm') }); }), c = center ? text(center, { y, size: 58, serif: true, max: rx * 1.3 }) : null;
  return { boxes: B, arcs, all: [...arcs, ball, ...B, c].filter(Boolean), play(T, { close = T[T.length - 1] + .5 } = {}) { B.forEach((b, i) => { pop(b, T[i]); if (i) draw(arcs[i - 1], T[i] - .2, { dur: .35 }); }); draw(arcs[n - 1], close, { dur: .45, sound: 'pop' }); if (c) stamp(c, close + .3); return this; },
    run(t, { turns = 2, dur = 3 } = {}) { fade(ball, t, { sound: false }); const o = { a: 0 }; tl.to(o, { a: turns, duration: dur, ease: 'power1.in', onUpdate() { const [x, yy] = P(-Math.PI / 2 + o.a * 2 * Math.PI); ball.style.left = x - 15 + 'px'; ball.style.top = yy - 15 + 'px'; } }, t); for (let i = 0; i < turns * n; i++) { const u = t + dur * Math.sqrt(i / (turns * n)); if (i) { use(u); tl.fromTo(B[i % n], { scale: 1 }, { scale: 1.07, duration: .12, yoyo: true, repeat: 1, immediateRender: false }, u); } } out(ball, t + dur); return this; } };
}
