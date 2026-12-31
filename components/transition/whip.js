// 甩镜：同一方向甩走再甩入，适合换话题、“另一边”。{to:'left'|'right'|'up'|'down'} 是画面甩走的方向
defineTransition('whip', ({ tl, from, to, t, W, H, opt }) => {
  const d = opt.to || 'left', k = d == 'left' || d == 'up' ? -1 : 1, ax = d == 'up' || d == 'down' ? 'y' : 'x', L = (ax == 'x' ? W : H) * k;
  tl.fromTo(from, { [ax]: 0, filter: 'blur(0px)' }, { [ax]: L * .75, filter: 'blur(10px)', opacity: 0, duration: .32, ease: 'power3.in' }, t - .32);
  tl.fromTo(to, { [ax]: -L * .45, filter: 'blur(8px)', opacity: 0 }, { [ax]: 0, filter: 'blur(0px)', opacity: 1, duration: .55, ease: 'power3.out' }, t);
});
