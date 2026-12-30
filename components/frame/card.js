// 圆角卡片 + 页眉：左边签名和标题，右边章节名
defineFrame(({ W, H, portrait, brand, title, el, signature }) => {
  const mx = portrait ? 32 : 48, my = portrait ? 40 : 36, px = portrait ? 76 : 104, bottom = H > 1500 ? 300 : portrait ? 150 : 138;
  el('div', { inset: `${my}px ${mx}px`, background: 'var(--card)', borderRadius: '34px', border: '1.5px solid var(--line)' });
  const hd = el('div', { left: px + 'px', right: px + 'px', top: my + 22 + 'px', height: '62px', borderBottom: '1.5px solid var(--line)', fontSize: '24px', color: 'var(--mute)', display: 'flex', alignItems: 'center', gap: '22px', paddingBottom: '10px', whiteSpace: 'nowrap' });
  const s = signature(brand.signature_height || 46); if (s) hd.append(s);
  for (const t of [brand.label, title]) if (t) { const d = document.createElement('span'); d.textContent = t; hd.append(d); }
  const chap = document.createElement('span'); chap.style.marginLeft = 'auto'; hd.append(chap);
  return {
    safe: { x: px + 16, y: my + 110, w: W - 2 * px - 32, h: H - bottom - 40 - my - 110 },   // 内容区
    bounds: { l: mx + 8, r: W - mx - 8, t: my + 70, b: H - my - 8 },                       // 出界判定线
    caption: { y: H - bottom, x: mx + 20, w: W - 2 * mx - 40 },                            // 字幕位置
    chapter: (name, t, tl) => tl.set(chap, { textContent: name }, t),
  };
});
