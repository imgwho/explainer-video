// 淡出淡入：最安静，适合同一话题里换个角度
defineTransition('fade', ({ tl, from, to, t }) => { tl.to(from, { opacity: 0, duration: .25 }, t - .25); tl.fromTo(to, { opacity: 0 }, { opacity: 1, duration: .2 }, t); });
