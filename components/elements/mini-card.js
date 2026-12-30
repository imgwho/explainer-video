// 卡片缩略示意：miniCard({x,y,w,h,color})
function miniCard({ x = S.cx, y = S.cy, w = 290, h = 387, color = 'warm' } = {}) {
  const e = box('', { x, y, w, h }), b = (l, t, bw, bh, c, r = 0) => `<div style="position:absolute;left:${l}%;top:${t}%;width:${bw}%;height:${bh};background:${c};border-radius:${r}px"></div>`;
  e.innerHTML = b(9, 7, 22, '4px', 'var(--ink)') + b(73, 7, 18, '4px', 'var(--mute)') + b(9, 20, 62, '9px', 'var(--ink)') + b(9, 27, 48, '9px', 'var(--ink)') + b(22, 48, 56, '28%', `var(--${color})`, 12); return e;
}
