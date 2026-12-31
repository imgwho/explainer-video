// 无边框：只有纯底色，签名在右上角，底部一条细进度线
defineFrame(({ W, H, portrait, brand, el, signature, total, inset }) => {
  const io = inset || { t: 0, r: 0, b: 0 }, m = Math.max(portrait ? 64 : 90, io.r), bottom = inset ? io.b + 100 : H > 1500 ? 280 : 130, y = Math.max(120, io.t + 90);
  el('div', { inset: 0, background: 'var(--card)' });
  const s = signature(brand.signature_height || 46); if (s) { const h = el('div', { right: m + 'px', top: (inset ? io.t + 6 : 44) + 'px' }); h.append(s); }
  const bar = el('div', { left: 0, bottom: 0, height: '8px', width: W + 'px', background: 'var(--accent)', transformOrigin: 'left' });
  return {
    safe: { x: m, y, w: W - 2 * m, h: H - bottom - 40 - y }, bounds: { l: 20, r: W - 20, t: 20, b: H - 20 }, caption: { y: H - bottom, x: inset ? m : 40, w: W - 2 * (inset ? m : 40) },
    init: tl => tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: total, ease: 'none' }, 0),
  };
});
