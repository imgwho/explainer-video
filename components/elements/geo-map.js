// 成品画面·地图：画 assets/ 里的 GeoJSON，点亮地区、插图钉。不自带地图数据
// geoMap('world.geojson', {key:'name', light:[{name:'…',color:'warm'}], pins:[{at:[经度,纬度], t:'…'}], source}).play({show:t, light:[…], pins:[…]})
// 在中国公开发布地图要用自然资源部的标准地图并标审图号，写在 source 里
function geoMap(file, { key = 'name', light = [], pins = [], source } = {}) {
  const J = GEO[file]; if (!J) throw Error(`geoMap(): assets/ 里没有 ${file}，现有：${Object.keys(GEO).join('、') || '空'}`);
  const polys = f => f.geometry ? f.geometry.type == 'Polygon' ? [f.geometry.coordinates] : f.geometry.type == 'MultiPolygon' ? f.geometry.coordinates : [] : [], pts = J.features.flatMap(f => polys(f).flatMap(p => p[0])); if (!pts.length) throw Error(`geoMap(): ${file} 里没有多边形`);
  let a = 180, b = -180, c = 90, d = -90; for (const [x, y] of pts) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); }
  const kx = Math.cos((c + d) / 2 * Math.PI / 180), hh = S.h - (source ? 50 : 0), s = Math.min(S.w / ((b - a) * kx), hh / (d - c)), X = x => S.cx + (x - (a + b) / 2) * kx * s, Y = y => S.y + hh / 2 - (y - (c + d) / 2) * s;
  const path = f => polys(f).map(p => p.map(r => 'M' + r.map(q => X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1)).join('L') + 'Z').join('')).join('');
  const draw1 = (F, fill, sw) => svg(`<path data-f=1 fill-rule=evenodd d="${F.map(path).join('')}" fill="${fill}" stroke="var(--mute)" stroke-width=${sw} />`), base = draw1(J.features, 'var(--card)', 1.5);
  const H1 = light.map(l => { const F = J.features.filter(f => f.properties?.[key] == l.name); if (!F.length) throw Error(`geoMap(): ${file} 里没有 ${key}=${l.name} 的地区`); return draw1(F, `var(--${l.color || 'warm'})`, 3); });
  const P = pins.map(p => { const x = X(p.at[0]), y = Y(p.at[1]), e = svg(`<path data-f=1 d="M${x} ${y}c-26 -34 -30 -44 -30 -58a30 30 0 0 1 60 0c0 14 -4 24 -30 58Z" fill="var(--accent)" /><circle data-f=1 cx=${x} cy=${y - 58} r=10 fill="var(--card)" stroke=none />`, { x, y: y - 44, w: 60, h: 88 }), t = p.t ? text(p.t, { x: 0, y: 0, size: 36, weight: 700, max: 320 }) : null; if (t) { const r = x + 50 + t.offsetWidth < S.x + S.w; place(t, x + (r ? 1 : -1) * (46 + t.offsetWidth / 2), y - 58); } return [e, t].filter(Boolean); });
  const src = source ? text(source, { y: S.y + S.h - 8, size: 24, color: 'mute' }) : null;
  return { base, light: H1, pins: P, all: [base, ...H1, ...P.flat(), src].filter(Boolean), play({ show, light: A = [], pins: B = [] }) { fade(base, show); if (src) fade(src, show); H1.forEach((e, i) => draw(e, A[i] ?? show + .6 + i * .4, { dur: .4, sound: 'pop' })); P.forEach((e, i) => drop(e, B[i] ?? show + .8 + i * .4, { gap: 0 })); return this; } };
}
