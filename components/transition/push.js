// 推穿：镜头往里走，适合“再往深处看”“答案是……”
defineTransition('push', ({ tl, from, to, t }) => {
  tl.fromTo(from, { scale: 1, filter: 'blur(0px)' }, { scale: 1.45, filter: 'blur(9px)', opacity: 0, duration: .36, ease: 'power2.in' }, t - .36);
  tl.fromTo(to, { scale: .8, opacity: 0 }, { scale: 1, opacity: 1, duration: .6, ease: 'power3.out' }, t);
});
