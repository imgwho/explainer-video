// 圆形展开：从一个点扩散开，适合引出新概念。{from:'keep 过的名字', color:'warm'|'cool'|'dark'}
defineTransition('iris', ({ tl, from, to, t, W, H, opt, layer, rectOf }) => {
  const r = rectOf(opt.from), x = r.x + r.width / 2, y = r.y + r.height / 2, R = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 20;
  const p = layer({ inset: 'auto', left: x - R + 'px', top: y - R + 'px', width: 2 * R + 'px', height: 2 * R + 'px', borderRadius: '50%', background: `var(--${opt.color || 'cool'})` });
  tl.set(p, { visibility: 'visible' }, t - .5); tl.fromTo(p, { scale: 0 }, { scale: 1, duration: .5, ease: 'power2.in' }, t - .5);
  tl.to(p, { opacity: 0, duration: .4 }, t + .04); tl.set(p, { visibility: 'hidden' }, t + .45); tl.set(from, { opacity: 0 }, t);
});
