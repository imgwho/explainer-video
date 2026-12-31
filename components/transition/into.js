// 放大穿入：钻进上一场的某个东西，里面就是下一场。适合从整体讲到内部
// 上一场 keep('名字', el)，这一场 transition('into', {from:'名字'})；不写 from 就从画面中心穿入
defineTransition('into', ({ tl, from, to, t, W, H, S, opt, rectOf }) => {
  const r = rectOf(opt.from), x = r.x + r.width / 2, y = r.y + r.height / 2, k = Math.min(9, Math.max(W / r.width, H / r.height));
  tl.fromTo(from, { scale: 1, x: 0, y: 0 }, { scale: k, x: (S.cx - x) * k, y: (S.cy - y) * k, duration: .65, ease: 'power3.in' }, t - .65);
  tl.to(from, { opacity: 0, duration: .22 }, t - .22);
  tl.fromTo(to, { scale: .45, opacity: 0 }, { scale: 1, opacity: 1, duration: .55, ease: 'power3.out' }, t);
});
