// 波普贴纸：网点底，厚描边大卡片加硬阴影，黑底标签
defineFrame(({ W, H, portrait, brand, title, el, signature, layout }) => {
  const mx = portrait ? 34 : 50, my = portrait ? 44 : 38, L = layout({ mx, my, side: portrait ? 96 : 124 });
  el('div', { inset: 0, background: 'radial-gradient(#00000026 22%,transparent 24%) 0 0/26px 26px,var(--bg)' });
  el('div', { inset: `${my}px ${mx + 8}px ${my + 8}px ${mx}px`, background: 'var(--card)', border: '6px solid var(--ink)', borderRadius: '30px', boxShadow: '12px 12px 0 var(--ink)' });
  const row = el('div', { left: L.safe.x + 'px', right: L.safe.x + 'px', top: L.hy + 8 + 'px', display: 'flex', gap: '20px', alignItems: 'center', fontSize: '26px', fontWeight: 700, whiteSpace: 'nowrap' }), chap = document.createElement('span'), t = document.createElement('span');
  Object.assign(chap.style, { background: 'var(--ink)', color: 'var(--card)', padding: '.2em .8em', borderRadius: '10px', transform: 'rotate(-2deg)' }); t.textContent = title; t.style.marginLeft = 'auto'; row.append(chap, t); const s = signature(brand.signature_height || 42); if (s) row.append(s);
  return { ...L, chapter: (n, at, tl) => { tl.set(chap, { textContent: n, visibility: n ? 'visible' : 'hidden' }, at); tl.fromTo(chap, { scale: 1.25 }, { scale: 1, duration: .35, ease: 'back.out(2)', immediateRender: false }, at); } };
});
