// 成品画面·误解与真相：正面写误解，盖上叉，翻过来是真相
// mythFact('误解', '真相', {labels:['你以为','其实']}).play({myth:t, wrong:t, fact:t})
function mythFact(myth, fact, { labels = ['你以为', '其实'], w = Math.min(S.w, 1240), h = Math.min(S.h * .78, portrait ? 720 : 580), size = portrait ? 76 : 96, y = S.cy + 20 } = {}) {
  const side = (s, l, c) => { const e = box(s, { y, w, h, size, color: c, wrap: true }), t = pill(l, { x: S.cx - w / 2 + 150, y: y - h / 2, color: c == 'cool' ? 'dark' : 'warm', size: 44 }); return [e, t]; };
  const A = side(myth, labels[0]), B = side(fact, labels[1], 'cool'), X = cross(S.cx + w / 2 - 90, y - h / 2 + 90, 56), k = svg(`<path d="M${S.cx + w / 2 - 128} ${y - h / 2 + 92}l28 30l58 -66" stroke-width=15 stroke="var(--onfill)" />`);
  const f = (e, a, b, t, d, ease) => tl.fromTo(e, { rotationY: a, transformPerspective: 2200 }, { rotationY: b, duration: d, ease, immediateRender: false }, t);
  return { front: A, back: B, all: [A, B, X, k].flat(), play({ myth: t, wrong = t + 1.2, fact: u }) {
    pop(A[0], t); pop(A[1], t + .15, { sound: false }); stamp(X, wrong); shake(A[0], wrong + .1); use(u); snd(u, 'swish'); out([A[1], X], u - .05, { dur: .12 });
    f(A[0], 0, 90, u, .25, 'power2.in'); tl.set(A[0], { autoAlpha: 0 }, u + .25); A[0]._out = 1; gsap.set(B[0], { autoAlpha: 0 }); tl.set(B[0], { autoAlpha: 1 }, u + .25); f(B[0], -90, 0, u + .25, .35, 'power2.out'); pop(B[1], u + .5, { sound: false }); draw(k, u + .55, { dur: .3, sound: 'pop' }); return this; } };
}
