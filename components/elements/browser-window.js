// 浏览器窗口示意图：browserWindow({x,y,w,h,color,dashed})
function browserWindow({ x = S.cx, y = S.cy, w = 300, h = 190, color, dashed } = {}) {
  const e = box('', { x, y, w, h, color, dashed }), c = dashed ? 'var(--mute)' : 'var(--onfill)', line = (l, t, r) => `<div style="position:absolute;left:${l}%;right:${r}%;top:${t}%;height:3px;background:${c}"></div>`;
  e.innerHTML = line(0, 20, 0) + line(11, 42, 14) + line(11, 58, 22) + line(11, 74, 32); return e;
}
