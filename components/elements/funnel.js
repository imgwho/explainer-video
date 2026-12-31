// 成品画面·漏斗：一步步变窄，最后剩多少。宽度按数值比例（太窄时保留最小宽度）
// funnel([{t:'看到',value:1000,show:'1000 人'}, …], {source}).play([t1,t2,…])
function funnel(stages, { w = Math.min(S.w * .66, 1000), y = S.cy, source } = {}) {
  const n = stages.length, g = 12, hh = Math.min(170, (S.h - 60) / n - g), H0 = n * (hh + g), M = stages[0].value, ww = v => Math.max(.2, v / M) * w, x = S.cx - (portrait ? 70 : 100);
  const L = stages.map((s, i) => { const a = ww(s.value) / 2, b = ww(stages[i + 1]?.value ?? s.value * .85) / 2, t = y - H0 / 2 + i * (hh + g), c = s.color || (i == n - 1 ? 'warm' : 'cool');
    const e = svg(`<path data-f=1 d="M${x - a} ${t}H${x + a}L${x + b} ${t + hh}H${x - b}Z" fill="var(--${c})" />`, { x, y: t + hh / 2, w: 2 * a, h: hh }); e.style.transformOrigin = `${x}px ${t}px`;
    const narrow = a + b < 190; return { e, t: text(s.t, { x: narrow ? x - a - 20 - 90 : x, y: t + hh / 2, size: 46, weight: 700, max: narrow ? 180 : a + b - 30 }), v: text(s.show ?? s.value, { x: x + a + 110, y: t + hh / 2, size: 44, serif: true, max: 200 }) }; });
  const src = source ? text('来源：' + source, { y: S.y + S.h - 8, size: 24, color: 'mute' }) : null;
  return { stages: L, all: L.flatMap(l => [l.e, l.t, l.v]).concat(src || []), play(T) { if (src) fade(src, T[0]); L.forEach((l, i) => { const t = T[i]; use(t); snd(t, 'pop'); tl.fromTo(l.e, { autoAlpha: 0, scaleY: 0 }, { autoAlpha: 1, scaleY: 1, duration: .4, ease: 'power3.out' }, t); fade([l.t, l.v], t + .2, { gap: .08 }); }); return this; } };
}
