// 成品画面·代码或提示词改动：旧行变红划掉，新行变绿补上，其余变暗
// codeDiff(['不变的行', {del:'旧的行'}, {add:'新的行'}], {title:'prompt.txt'}).play({show:t, del:t, add:t})，del、add 可以给时间数组，逐行出现
function codeDiff(lines, { title: name = '', size = portrait ? 38 : 46, w = Math.min(S.w, 1400), y = S.cy } = {}) {
  const rh = Math.min(size * 2, (S.h - 130) / lines.length), H0 = rh * lines.length + (name ? 100 : 56), L = S.cx - w / 2, top = y - H0 / 2 + (name ? 78 : 28);
  const bg = box('', { y, w, h: H0, color: 'dark' }), hd = name ? text(name, { x: L + 40, y: y - H0 / 2 + 40, size: 28, align: 'left', color: '#B9B2A6' }) : null;
  const R = lines.map((l, i) => { const o = typeof l == 'string' ? { t: l } : l, k = o.del != null ? 'del' : o.add != null ? 'add' : 'same', yy = top + rh * (i + .5), c = k == 'del' ? '#E8836A' : '#8FCB9B';
    const bar = k == 'same' ? null : place(mk('', '', { width: w - 28 + 'px', height: rh - 8 + 'px', borderRadius: '10px', background: c + '33', transformOrigin: 'left' }), S.cx, yy), s = k == 'same' ? null : text(k == 'del' ? '−' : '+', { x: L + 44, y: yy, size, weight: 700, color: c });
    if (bar) bar.grow = 'x'; const e = text(o[k] ?? o.t, { x: L + 108, y: yy, size, align: 'left', color: '#F9F6EF', max: w - 150, weight: 500 }); return { k, bar, s, e, st: k == 'del' ? strike(e, { color: '#E8836A' }) : null }; });
  const of = k => R.filter(r => r.k == k);
  return { panel: bg, rows: R, all: [bg, hd, ...R.flatMap(r => [r.bar, r.s, r.e, r.st])].filter(Boolean), play({ show, del, add }) {
    pop(bg, show); fade(hd, show + .1); fade([...of('same'), ...of('del')].map(r => r.e), show + .2, { gap: .06 });
    dim(of('same').map(r => r.e), Array.isArray(del) ? del[0] : del, .4); of('del').forEach((r, i) => { const t = Array.isArray(del) ? del[i] : del + i * .2; grow(r.bar, t, { dur: .35 }); fade(r.s, t); draw(r.st, t + .1, { dur: .35 }); dim(r.e, t + .3, .55); });
    of('add').forEach((r, i) => { const t = Array.isArray(add) ? add[i] : add + i * .25; grow(r.bar, t, { dur: .35, sound: 'pop' }); fade(r.s, t); slide(r.e, t + .05, { from: 'left' }); }); return this; } };
}
