// 长镜头平移：两场像画在同一张大画布上，镜头直接移过去。连续几场都用它，就是一条长镜头
// {to:'right'|'left'|'down'|'up'} 是镜头移动的方向
defineTransition('pan', ({ tl, from, to, t, W, H, opt }) => {
  const d = opt.to || 'right', k = d == 'right' || d == 'down' ? 1 : -1, ax = d == 'up' || d == 'down' ? 'y' : 'x', L = (ax == 'x' ? W : H) * k, o = { duration: .9, ease: 'power3.inOut' };
  tl.set(to, { visibility: 'visible' }, t - .45);
  tl.fromTo(from, { [ax]: 0 }, { [ax]: -L, ...o }, t - .45); tl.fromTo(to, { [ax]: L }, { [ax]: 0, ...o }, t - .45);
  return .45;   // 旧场景在 t 之后还要多留这么久
});
