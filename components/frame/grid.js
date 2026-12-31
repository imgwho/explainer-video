// 极简网格：无卡片，粗黑顶线，章节名压在线上
defineFrame(({ W, H, portrait, brand, title, el, signature, layout }) => {
  const m = portrait ? 70 : 100, L = layout({ mx: 0, my: portrait ? 40 : 34, side: m }), y = L.hy;
  el('div', { inset: 0, background: 'var(--bg)' }); el('div', { left: m + 'px', right: m + 'px', top: y + 'px', height: '10px', background: 'var(--ink)' });
  const row = el('div', { left: m + 'px', right: m + 'px', top: y + 22 + 'px', display: 'flex', gap: '24px', alignItems: 'center', fontSize: '26px', fontWeight: 700, whiteSpace: 'nowrap' }), chap = document.createElement('span'), t = document.createElement('span');
  chap.style.color = 'var(--accent)'; t.textContent = title; Object.assign(t.style, { marginLeft: 'auto', color: 'var(--mute)', fontWeight: 500 }); row.append(chap, t); const s = signature(brand.signature_height || 40); if (s) row.append(s);
  return { ...L, chapter: (n, at, tl) => tl.set(chap, { textContent: n }, at) };
});
