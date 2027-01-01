// 警示：顶部黄黑斜纹警示带，章节名压在黑底黄字标签上
defineFrame(({ W, H, portrait, brand, title, el, signature, layout }) => {
  const L = layout({ mx: 0, my: portrait ? 40 : 34, side: portrait ? 76 : 120, head: 96 }), y = L.hy;
  el('div', { inset: 0, background: 'var(--bg)' });
  el('div', { left: 0, right: 0, top: y - 6 + 'px', height: '22px', background: 'repeating-linear-gradient(-45deg,var(--warm) 0 22px,#111 22px 44px)' });
  const row = el('div', { left: L.safe.x + 'px', right: L.safe.x + 'px', top: y + 34 + 'px', display: 'flex', gap: '20px', alignItems: 'center', fontSize: '26px', fontWeight: 700, whiteSpace: 'nowrap', color: 'var(--mute)' }), chap = document.createElement('span'), t = document.createElement('span');
  Object.assign(chap.style, { background: 'var(--warm)', color: '#111', padding: '.15em .6em', borderRadius: '6px' }); t.textContent = title; t.style.marginLeft = 'auto';
  const s = signature(brand.signature_height || 42); row.append(chap, t); if (s) row.append(s);
  return { ...L, chapter: (n, at, tl) => tl.set(chap, { textContent: n, visibility: n ? 'visible' : 'hidden' }, at) };
});
