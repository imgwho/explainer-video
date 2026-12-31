// 成品画面·大数字：一个数字占满画面，再给一个能感受到的参照。真实数据必须填 source
// bigNumber(97, {unit:'%', label:'…', ref:'相当于……', source, from:0, fmt}).play({t, ref:t})
function bigNumber(value, { unit = '', label, ref, source, from = 0, fmt = v => Math.round(v).toLocaleString('en-US'), size = portrait ? 260 : 340, y = S.cy, color: c = 'accent' } = {}) {
  const h = v => `${fmt(v)}<span style="font-size:.42em;margin-left:.08em">${unit}</span>`;
  const n = text(h(value), { y: y - (ref ? 30 : 0), size, serif: true, color: c, max: S.w * .94 }); n.style.width = n.offsetWidth + 'px';
  const top = n.b.y - n.b.h / 2, bot = n.b.y + n.b.h / 2, L = label ? text(label, { y: top - 24, size: 56, weight: 700 }) : null, R = ref ? text(ref, { y: Math.min(bot + 40, S.y + S.h - 70), size: 58, serif: true }) : null, m = R && marker(R), s = source ? text('来源：' + source, { y: S.y + S.h - 16, size: 24, color: 'mute' }) : null;
  return { number: n, all: [n, L, R, m, s].filter(Boolean), play({ t, ref: tr = t + 1.6, dur = 1.2 }) { up(L, t); pop(n, t + .1); count(n, t + .1, { from, to: value, dur, fmt: h }); pulse(n, t + dur + .15); fade(s, t + .3); if (R) { grow(m, tr); up(R, tr); } return this; } };
}
