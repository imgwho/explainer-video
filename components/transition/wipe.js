// 色块换幕：整块颜色扫过，存在感最强，一条片用一两次，留给大转折。{color:'warm'|'cool'|'dark'}
defineTransition('wipe', ({ tl, from, to, t, W, opt, layer }) => {
  const p = layer({ background: `var(--${opt.color || 'warm'})` });
  tl.set(p, { visibility: 'visible' }, t - .4);
  tl.fromTo(p, { x: -W }, { x: 0, duration: .4, ease: 'power3.inOut' }, t - .4); tl.to(p, { x: W, duration: .45, ease: 'power3.inOut' }, t + .06);
  tl.set(p, { visibility: 'hidden' }, t + .52); tl.set(from, { opacity: 0 }, t); tl.set(to, { opacity: 1 }, t);
});
