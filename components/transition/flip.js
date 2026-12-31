// 翻面：画面像卡片一样翻过来，适合“另一面”“误解与真相”“问题与答案”。{axis:'y'|'x'}
defineTransition('flip', ({ tl, from, to, t, opt }) => {
  const p = opt.axis == 'x' ? 'rotationX' : 'rotationY';
  tl.fromTo(from, { [p]: 0, transformPerspective: 2200 }, { [p]: 90, duration: .32, ease: 'power2.in' }, t - .32);
  tl.fromTo(to, { [p]: -90, transformPerspective: 2200 }, { [p]: 0, duration: .45, ease: 'power2.out' }, t);
});
