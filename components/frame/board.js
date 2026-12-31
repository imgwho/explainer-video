// 黑板：木框、板面、淡淡的擦痕，页眉用粉笔虚线
defineFrame(({ W, H, portrait, brand, title, el, signature, layout }) => {
  const m = portrait ? 26 : 34, L = layout({ mx: m, my: m, side: portrait ? 92 : 120 });
  el('div', { inset: 0, background: 'linear-gradient(100deg,#7d5730,#9a7044 30%,#84592f 60%,#966b3f)' });
  el('div', { inset: m + 'px', borderRadius: '6px', boxShadow: 'inset 0 0 60px #0007,0 0 0 4px #5b3d1f', background: 'radial-gradient(ellipse at 25% 30%,#ffffff0d,transparent 45%),radial-gradient(ellipse at 75% 65%,#ffffff0b,transparent 50%),var(--card)' });
  const row = el('div', { left: L.safe.x + 'px', right: L.safe.x + 'px', top: L.hy + 'px', height: '58px', borderBottom: '3px dashed var(--line)', display: 'flex', gap: '20px', alignItems: 'center', fontSize: '26px', color: 'var(--mute)', whiteSpace: 'nowrap' }), chap = document.createElement('span'), t = document.createElement('span');
  const s = signature(brand.signature_height || 42); if (s) row.append(s); t.textContent = title; chap.style.marginLeft = 'auto'; chap.style.color = 'var(--accent)'; row.append(t, chap);
  return { ...L, chapter: (n, at, tl) => tl.set(chap, { textContent: n }, at) };
});
