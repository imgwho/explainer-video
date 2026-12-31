// 成品画面·拆解：一叠斜放的薄片先合在一起，再一层层拉开，逐层点名。适合“里面有几样东西”“分几层”
// const l = layers([{t:'说明书',sub:'写规矩',color:'warm'}, …]); l.play({show:t, open:t, each:[t1,t2,…]})；从上到下排
function layers(items, { x = S.cx - S.w * .2, y = S.cy, w = portrait ? 290 : 360, size = 54 } = {}) {
  const n = items.length, step = Math.min(portrait ? 260 : 165, (S.h - w * .9) / Math.max(1, n - 1)), lx = x + w * .8 + (portrait ? 30 : 90);
  const L = items.map((d, i) => {   // items[0] 在最上面，盖住下面的
    const e = box('', { x, y: y + (i - (n - 1) / 2) * step, w, h: w * .72, color: d.color, dashed: d.dashed }); if (!d.color) e.style.background = 'var(--card)';
    e.style.boxShadow = '14px 14px 0 #17171718'; e.style.zIndex = n - i; e.off = (i - (n - 1) / 2) * (26 - step); return e; });
  const T = items.map((d, i) => { const ly = y + (i - (n - 1) / 2) * step, tx = lx + 70, room = S.x + S.w - tx; return { line: arrow(x + w * .78, ly, lx + 50, ly, { head: false, color: 'mute', width: 3 }), t: text(d.t, { x: tx, y: ly - (d.sub ? size * .5 : 0), size, serif: true, align: 'left', max: room }), s: d.sub ? text(d.sub, { x: tx, y: ly + size * .72, size: size * .62, color: 'mute', align: 'left', max: room }) : null }; });
  const tilt = { rotation: 30, skewX: -30, scaleY: .864 };
  const o = { layers: L, labels: T, all: [L, ...T.map(t => [t.line, t.t, t.s])].flat().filter(Boolean),
    play({ show, open = show + .8, each: E = items.map((_, i) => open + .5 + i * .5) }) {
      use(show); snd(show, 'pop'); use(open); snd(open, 'swish');
      L.forEach((e, i) => { tl.fromTo(e, { autoAlpha: 0, ...tilt, y: e.off - 60 }, { autoAlpha: 1, ...tilt, y: e.off, duration: .45, ease: 'power3.out' }, show + (n - 1 - i) * .07); tl.to(e, { y: 0, duration: .7, ease: 'power3.inOut' }, open); });
      T.forEach((t, i) => { draw(t.line, E[i], { dur: .25 }); up([t.t, t.s].filter(Boolean), E[i] + .1, { gap: .08 }); tl.to(L[i], { x: 22, duration: .22, yoyo: true, repeat: 1, ease: 'power1.inOut' }, E[i]); snd(E[i], 'pop'); }); return o; },
    only(i, t) { L.forEach((e, k) => { if (k != i) dim([e, T[k].line, T[k].t, T[k].s].filter(Boolean), t); }); return o; } };
  return o;
}
