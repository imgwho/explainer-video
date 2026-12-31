// 留白：宣纸底，细线，章节名做成右上角的朱砂印
defineFrame(({ W, H, portrait, brand, title, el, signature, layout }) => {
  const L = layout({ mx: 0, my: portrait ? 44 : 40, side: portrait ? 100 : 150 });
  el('div', { inset: 0, background: 'radial-gradient(ellipse at 15% 100%,#2321180f,transparent 45%),radial-gradient(ellipse at 90% 0,#23211810,transparent 40%),var(--bg)' });
  const row = el('div', { left: L.safe.x + 'px', right: L.safe.x + 'px', top: L.hy + 'px', height: '60px', display: 'flex', gap: '22px', alignItems: 'center', fontSize: '26px', letterSpacing: '.12em', color: 'var(--mute)', whiteSpace: 'nowrap', borderBottom: '1px solid var(--line)' }), chap = document.createElement('span'), t = document.createElement('span');
  const s = signature(brand.signature_height || 44); if (s) row.append(s); t.textContent = title; Object.assign(chap.style, { marginLeft: 'auto', background: 'var(--accent)', color: '#F8F2E6', padding: '.15em .55em', borderRadius: '3px', fontFamily: 'var(--serif)' }); row.append(t, chap);
  return { ...L, chapter: (n, at, tl) => tl.set(chap, { textContent: n.replace(/^\d+\s*/, ''), visibility: n ? 'visible' : 'hidden' }, at) };
});
