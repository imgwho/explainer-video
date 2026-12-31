// 封面：上面（横版在左边）大标题，另一侧是片子里的一帧。art 是截好的画面地址
defineCover(({ W, H, title, sub, art, sig }) => {
  const wide = W > H, m = W * .07, tw = wide ? W * .44 : W - 2 * m, th = wide ? H * .62 : H * .3, aw = wide ? W * .5 : W * .92;
  return `<div style="position:absolute;inset:0;background:var(--bg)"></div>
  <img src="${art}" style="position:absolute;width:${aw}px;${wide ? `right:${-W * .02}px;top:50%;transform:translateY(-50%) rotate(2deg)` : `left:50%;top:${H * .44}px;transform:translateX(-50%) rotate(-2deg)`};border:var(--bw,3.5px) solid var(--ink);border-radius:var(--radius,20px);box-shadow:var(--shadow,0 20px 60px #0003)">
  <div data-fit="${th}" data-w="${tw}" style="position:absolute;left:${m}px;max-width:none;top:${wide ? H * .16 : H * .1}px;font:var(--title-weight,700) ${wide ? 150 : 140}px/1.22 var(--serif),serif;white-space:nowrap;width:max-content">${title}</div>
  ${sub ? `<div style="position:absolute;left:${m}px;bottom:${wide ? H * .1 : H * .06}px;font:700 ${wide ? 44 : 46}px var(--sans),sans-serif;background:var(--warm);color:var(--onfill);padding:.3em .8em;border-radius:var(--pill,60px)">${sub}</div>` : ''}
  ${sig ? `<img src="${sig}" style="position:absolute;right:${m * .7}px;${wide ? 'bottom' : 'bottom'}:${H * .05}px;height:${wide ? 70 : 80}px">` : ''}`;
});
