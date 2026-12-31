// 成品画面·截图讲解：图片其余部分压暗，只亮一块，旁边写说明，可以一处接一处讲
// const s = spotlight(img, [{region:[左,上,宽,高], label:'…', side:'right'}, …]); s.play([t1, t2], 结束时间)
function spotlight(img, spots, { size = 42, shade = .6, pad = 8 } = {}) {
  const b = img.b, L = b.x - b.w / 2, T = b.y - b.h / 2;
  const N = spots.map(({ region: r, label, side = 'right', gap = 90 }) => {
    const x = L + b.w * r[0] - pad, y = T + b.h * r[1] - pad, w = b.w * r[2] + 2 * pad, h = b.h * r[3] + 2 * pad, k = side == 'left' ? -1 : 1, q = 14;
    const hole = `M${x + q} ${y}h${w - 2 * q}q${q} 0 ${q} ${q}v${h - 2 * q}q0 ${q} ${-q} ${q}h${-(w - 2 * q)}q${-q} 0 ${-q} ${-q}v${-(h - 2 * q)}q0 ${-q} ${q} ${-q}z`;
    const mask = svg(`<path data-f=1 fill-rule=evenodd fill="#171717" fill-opacity=${shade} stroke=none d="M${L} ${T}h${b.w}v${b.h}h${-b.w}z${hole}" />`), edge = svg(`<path d="${hole}" stroke="var(--accent)" stroke-width=6 />`);
    if (!label) return { mask, edge };
    if (side == 'top' || side == 'bottom') { const v = side == 'top' ? -1 : 1, e = v < 0 ? T : T + b.h, t = text(label, { x: b.x, y: e + v * gap, size, weight: 700 }); return { mask, edge, t }; }
    const ex = k > 0 ? L + b.w : L, cy = y + h / 2, room = (k > 0 ? S.x + S.w - ex : ex - S.x) - gap - 10, t = text(label, { x: ex, y: cy, size, weight: 700, max: room }); place(t, ex + k * (gap + 10 + t.offsetWidth / 2), cy);
    return { mask, edge, t, line: arrow(k > 0 ? x + w + 6 : x - 6, cy, ex + k * gap, cy, { head: false, color: 'accent' }) };
  });
  return { spots: N, play(times, stop) { N.forEach((s, i) => { const t = times[i], z = times[i + 1] ?? stop, P = [s.mask, s.edge, s.line, s.t].filter(Boolean); draw(s.mask, t, { dur: .3 }); draw(s.edge, t + .05, { dur: .45, sound: 'thud' }); if (s.line) draw(s.line, t + .3, { dur: .25 }); if (s.t) up(s.t, t + .35); if (z) out(P, z - .1, { dur: .2 }); }); return this; } };
}
