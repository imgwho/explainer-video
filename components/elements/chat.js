// 成品画面·聊天对话：气泡逐条出现，对方先“正在输入”，放不下时整体上滚
// chat([{who:'me',text:'…'},{who:'ai',text:'…',name:'AI'}]).play([t1,t2,…])。演示用的对话要标“示意”
function chat(msgs, { size = 44, x = S.cx, w = Math.min(S.w, 1300), note = '示意对话' } = {}) {
  const g = 34; let y = S.y + 30; const max = w * (portrait ? .82 : .66);
  const N = msgs.map(m => {
    const me = m.who == 'me', e = mk('bx ' + (me ? 'cool' : ''), m.text, { fontSize: size + 'px', lineHeight: 1.45, padding: '.5em .8em', maxWidth: max + 'px', width: 'max-content', display: 'block', borderRadius: me ? '30px 30px 6px 30px' : '30px 30px 30px 6px', transformOrigin: me ? 'right bottom' : 'left bottom' });
    const nm = m.name ? text(m.name, { x: 0, y: 0, size: 28, color: 'mute' }) : null, W0 = e.offsetWidth, H0 = e.offsetHeight, cx = me ? x + w / 2 - W0 / 2 : x - w / 2 + W0 / 2;
    if (nm) { place(nm, me ? x + w / 2 - nm.offsetWidth / 2 - 8 : x - w / 2 + nm.offsetWidth / 2 + 8, y + 16); y += 44; }
    place(e, cx, y + H0 / 2); const ty = me ? null : place(mk('bx', '<span style="letter-spacing:.2em">···</span>', { fontSize: size + 'px', padding: '.1em .7em', borderRadius: '30px 30px 30px 6px', color: 'var(--mute)' }), x - w / 2 + 70, y + 40);
    y += H0 + g; return { e, nm, ty, top: e.b.y - H0 / 2 - (nm ? 44 : 0), end: y - g };
  });
  N.forEach(n => n.ty && place(n.ty, x - w / 2 + n.ty.offsetWidth / 2, n.ty.b.y));
  const s = note ? text(note, { x: S.x + S.w - 70, y: S.y + S.h - 14, size: 24, color: 'mute' }) : null, bottom = S.y + S.h - 40;
  return { bubbles: N.map(n => n.e), all: N.flatMap(n => [n.e, n.nm, n.ty]).concat(s).filter(Boolean), play(T) {
    let off = 0; fade(s, T[0]);
    N.forEach((n, i) => { const t = T[i], need = Math.max(off, n.end - bottom);
      if (need > off) { const d = need; use(t); N.forEach((p, j) => { [p.e, p.nm, p.ty].forEach(q => { if (!q) return; if (j < i) tl.to(q, { y: -d, duration: .35, ease: 'power2.inOut' }, t - .4); else q.dy = d; }); if (j < i && p.top - d < S.y - 12 && !p.gone) { p.gone = 1; out([p.e, p.nm].filter(Boolean), t - .4, { dur: .2 }); } }); off = need; }
      const go = (q, u, k) => { if (!q) return; const d = q.dy || 0; use(u); snd(u, k); tl.fromTo(q, { autoAlpha: 0, scale: .8, y: 16 - d }, { autoAlpha: 1, scale: 1, y: -d, duration: .3, ease: 'back.out(1.6)' }, u); };
      if (n.ty && t - .8 > sceneT) { go(n.ty, t - .75); tl.to(n.ty, { autoAlpha: 0, duration: .1 }, t - .05); } else if (n.ty) { n.ty.remove(); n.ty = null; }
      go(n.nm, t); go(n.e, t, 'pop'); });
    return this; } };
}
