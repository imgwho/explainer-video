// 圆角卡片 + 页眉：左边签名和标题，右边章节名
defineFrame(({ W, H, portrait, brand, title, el, signature, inset }) => {
  const mx = portrait ? 32 : 48, my = portrait ? 40 : 36, px = portrait ? 76 : 104, io = inset || { t: 0, r: 0, b: 0 }, bottom = inset ? io.b + 100 : H > 1500 ? 300 : portrait ? 150 : 138;
  const side = Math.max(px + 16, io.r), hy = inset ? io.t + 6 : my + 22;   // inset：竖屏平台界面会挡住的边
  el('div', { inset: `${my}px ${mx}px`, background: 'var(--card)', borderRadius: '34px', border: '1.5px solid var(--line)' });
  const hd = el('div', { left: px + 'px', right: px + 'px', top: hy + 'px', height: '62px', borderBottom: '1.5px solid var(--line)', fontSize: '24px', color: 'var(--mute)', display: 'flex', alignItems: 'center', gap: '22px', paddingBottom: '10px', whiteSpace: 'nowrap' });
  const s = signature(brand.signature_height || 46); if (s) hd.append(s);
  for (const t of [brand.label, title]) if (t) { const d = document.createElement('span'); d.textContent = t; hd.append(d); }
  const chap = document.createElement('span'); chap.style.marginLeft = 'auto'; hd.append(chap);
  return {
    safe: { x: side, y: hy + 88, w: W - 2 * side, h: H - bottom - 40 - hy - 88 },   // 内容区
    bounds: { l: mx + 8, r: W - mx - 8, t: hy + 48, b: H - my - 8 },                       // 出界判定线
    caption: { y: H - bottom, x: inset ? side : mx + 20, w: W - 2 * (inset ? side : mx + 20) },                            // 字幕位置
    chapter: (name, t, tl) => tl.set(chap, { textContent: name }, t),
  };
});
