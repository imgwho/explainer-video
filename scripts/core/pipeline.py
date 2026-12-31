"""配音、对时、混音、合成。"""
import os, re, sys, json, math, shutil, hashlib, subprocess, difflib
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
import numpy as np, soundfile as sf
from common import *
import browser
SR = 24000
AUDIO = ('.wav', '.mp3', '.m4a', '.aac', '.ogg', '.flac')

def ffmpeg():
    f = shutil.which('ffmpeg')
    if f: return f
    import imageio_ffmpeg; return imageio_ffmpeg.get_ffmpeg_exe()
def ff(*a): subprocess.run([ffmpeg(), '-y', '-loglevel', 'error', *map(str, a)], check=True)
def marked(t):
    """**词** 是字幕里要高亮的重点词：返回去掉星号的台词，和 [[起点, 长度]]"""
    out = ''; keys = []
    for i, x in enumerate(t.split('**')):
        if i % 2 and x: keys.append([len(out), len(x)])
        out += x
    if t.count('**') % 2: die(f'台词里的 ** 没有成对：{t}')
    return out, keys
def load(P):
    s = config(P); lines = []; seen = set()
    if not s.get('scenes'): die('script.json 里没有 scenes')
    for sc in s['scenes']:
        if not re.fullmatch(r'[a-z]+', sc['id']) or sc['id'] in seen: die(f"场景 id 须为不重复的小写字母：{sc['id']}")
        seen.add(sc['id'])
        if not sc.get('lines'): die(f"场景 {sc['id']} 没有台词")
        for i, l in enumerate(sc['lines']):
            l = {'text': l} if isinstance(l, str) else l
            text, keys = marked(l['text'])
            lines.append(dict(id=f"{sc['id']}{i+1}", scene=sc['id'], text=text, keys=keys, say=l.get('say', text), gap=l.get('gap')))
    return s, lines

# ---------- 配音
def trim(out):
    x, sr = sf.read(out); x = x if x.ndim == 1 else x.mean(1); i = np.where(np.abs(x) > .012)[0]
    if len(i): x = x[max(0, i[0] - int(.03 * sr)):i[-1] + int(.09 * sr)]
    sf.write(out, x, sr)
def to_wav(src, out): ff('-i', src, '-ac', 1, '-ar', SR, out); trim(out)
def synth(job):
    path, text, out, opt = job; raw = Path(out).with_suffix('.raw.wav')
    plugin(Path(path)).synth(text, str(raw), opt, str(CACHE)); to_wav(raw, out); raw.unlink()
def weight(c): return .55 if c.isascii() and c.isalnum() else .35 if c.isspace() else 1
def voice(P, silent=False):
    s, lines = load(P); A = P / 'build/audio'; A.mkdir(parents=True, exist_ok=True); v = s['voice']; eng = find('voice', v['engine'], P); jobs = []; own = 0
    sig = hashlib.md5(eng.read_bytes()).hexdigest()
    for l in lines:
        w = A / f"{l['id']}.wav"; kf = w.with_suffix('.key'); rec = [P / 'recordings' / (l['id'] + e) for e in AUDIO]; rec = [r for r in rec if r.exists()]
        key = hashlib.md5((f'rec{rec[0].stat().st_mtime}' if rec else f"{l['say']}|{json.dumps(v, sort_keys=True)}|{sig}|{silent}").encode()).hexdigest(); own += bool(rec)
        if w.exists() and kf.exists() and kf.read_text() == key: continue
        if rec: to_wav(rec[0], w)
        elif silent: sf.write(w, np.zeros(int(SR * max(.8, sum(map(weight, l['say'])) / 4.9 / v.get('speed', 1)))), SR)
        else: jobs.append(((str(eng), l['say'], str(w), v), kf, key)); continue
        kf.write_text(key)
    if jobs:
        m = plugin(eng)
        if hasattr(m, 'prepare'): m.prepare(v, str(CACHE))
        with ProcessPoolExecutor(min(getattr(m, 'WORKERS', 4), os.cpu_count() or 1, len(jobs))) as ex: list(ex.map(synth, [j[0] for j in jobs]))
        for _, kf, key in jobs: kf.write_text(key)
    D = timing(P, s, lines); print(f"配音：{len(lines)} 句（新合成 {len(jobs)}，自录 {own}）{'，静音占位' if silent else ''}；总长 {int(D['total']//60)}:{D['total']%60:04.1f}，共 {sum(len(l['text']) for l in lines)} 字")
    for sc in s['scenes']:
        a = D['lines'][sc['id'] + '1']['t']; e = D['lines'][f"{sc['id']}{len(sc['lines'])}"]; print(f"  {sc['id']} {sc['name']}: {a:.1f}–{e['t']+e['d']:.1f}s")

def chunks(t,lim=22):
    out=[]
    for q in re.findall(r'.+?(?:[。？！；]+|[.?!;](?=\s|$)|$)["”」]?',t):
        cur=''
        for p in re.findall(r'.+?(?:[，：、]|[,:](?=\s)|$)',q):
            if cur and sum(map(weight,cur+p))>lim:out.append(cur);cur=p
            else:cur+=p
        if cur.strip():out.append(cur)
    return out or [t]
def timing(P,s,lines):
    t=.35;L={};caps=[];prev=lines[0]['scene']
    for l in lines:
        x,sr=sf.read(P / 'build/audio' / f"{l['id']}.wav");d=len(x)/sr
        if l['scene']!=prev:t=math.ceil((t+.55)*30-1e-6)/30;prev=l['scene']   # 场景从整帧开始，前面改了时长，后面的画面也能复用
        h=int(.01*sr);e=np.array([np.abs(x[i:i+h]).max() for i in range(0,max(1,len(x)-h),h)])<.02;pa=[];i=0
        while i<len(e) and not e.all():
            j=i
            while j<len(e) and e[j]:j+=1
            if j-i>=8:pa.append((i+j)/200)
            i=max(j,i+1)
        ch=chunks(l['text'],16 if PLATFORMS[s['platform']] else 22);tot=sum(map(weight,l['text']));marks=[[0,0.]];n=0;w=0
        for c in ch[:-1]:
            n+=len(c);w+=sum(map(weight,c));g=d*w/tot;q=min(pa,key=lambda v:abs(v-g),default=g)
            marks.append([n,round(max(marks[-1][1]+.05,q if abs(q-g)<.8 else g),3)])
        marks.append([len(l['text']),round(d,3)])
        n=0
        for k,c in enumerate(ch):
            b=marks[k+1][1]+(.2 if k==len(ch)-1 else 0)
            caps.append([round(t+marks[k][1],3),round(t+b,3),re.sub(r'[，。：、；,.;:]+$','',c.strip())]);u=c.strip();o=n+len(c)-len(c.lstrip());x0,x1=marks[k][1],marks[k+1][1];ks=[]
            for a,m in l['keys']:   # 重点词落在这条字幕里的部分，以及念到它的时间
                i0=max(a,o)-o;i1=min(a+m,o+len(caps[-1][2]))-o
                if i1>i0:ks.append([i0,i1-i0,round(t+x0+(x1-x0)*i0/max(1,len(u)),3)])
            if ks:caps[-1].append(ks)
            n+=len(c)
        L[l['id']]=dict(t=round(t,3),d=round(d,3),text=l['text'],marks=marks,**({'keys':l['keys']} if l['keys'] else {}))
        t+=d+(l['gap'] if l['gap'] is not None else s.get('gap',.27))
    W,H=SIZES[s['size']];br=s['_brand'];o=br.get('outro');od=float(o.get('seconds',2.6)) if o else 0
    D=dict(lines=L,caps=caps,body=round(t+(.5 if o else 1.6),2),W=W,H=H,scenes=[dict(id=x['id'],name=x['name']) for x in s['scenes']],title=s['title'],colors=s['colors'],
           brand=dict(br,name=s['brand']),**{k:s[k] for k in('theme','font','frame','captions','transition','drift')})
    D.update(PLATFORMS[s['platform']] or {})
    D['total']=round(D['body']+od,2);write_json(P/'build/time.json',D)
    f=lambda t:'%02d:%02d:%02d,%03d'%(t//3600,t//60%60,t%60,round(t*1000)%1000)
    (P/'build/out.srt').write_text('\n'.join(f'{i+1}\n{f(a)} --> {f(b)}\n{c}\n' for i,(a,b,c,*_) in enumerate(caps)),encoding='utf-8')
    return D

# ---------- 画面
def need(P):
    if not (P / 'build/time.json').exists(): die('先运行 voice')
    s, l = load(P); D = read_json(P / 'build/time.json')
    if {x['id']: x['text'] for x in l} != {k: v['text'] for k, v in D['lines'].items()}: die('script.json 的台词改过，先重新运行 voice')
    import install; install.extras(P, s)
    return s, timing(P, s, l)
def check(P):
    ok = browser.check(P, need(P)[1]); import facts; facts.remind(P); return ok
def preview(P, at=None):
    import io
    from PIL import Image, ImageDraw, ImageFont
    _, D = need(P)
    T = [(float(x), '') for x in at.split(',')] if at else [(round(v['t'] + v['d'] * f, 2), k) for k, v in D['lines'].items() for f in ((.5, .97) if v['d'] > 4 else (.97,))]
    if not at and D['total'] > D['body']: T.append((round(D['total'] - .4, 2), 'outro'))
    im = browser.shots(P, D, [t for t, _ in T]); por = D['H'] > D['W']; w = 360 if por else 640; h = w * D['H'] // D['W']; c = 5 if por else 3; per = 10 if por else 12; out = []
    for o in (P / 'build').glob('preview*.jpg'): o.unlink()
    for i in range(0, len(T), per):
        g = T[i:i + per]; S = Image.new('RGB', (c * (w + 8), math.ceil(len(g) / c) * (h + 34)), 'white'); d = ImageDraw.Draw(S)
        for j, (t, k) in enumerate(g):
            x, y = j % c * (w + 8), j // c * (h + 34); m = Image.open(io.BytesIO(im[i + j])).resize((w, h), Image.LANCZOS)
            for z in D.get('zones', []):   # 红色示意平台界面会挡住的地方，只在预览里有
                r = [int(v * w / D['W']) for v in (z['x'], z['y'], z['x'] + z['w'], z['y'] + z['h'])]; c0 = m.crop(r); m.paste(Image.blend(c0, Image.new('RGB', c0.size, '#ff5050'), .22), r[:2])
            S.paste(m, (x, y + 26)); d.text((x + 4, y + 3), f'{k}  {t}s', fill='red', font=ImageFont.load_default(18))
        o = P / f'build/preview{i // per + 1}.jpg'; S.save(o, quality=88); out.append(str(o))
    print('预览图：\n' + '\n'.join(out))

# ---------- 声音
def mix(P, s, D):
    from scipy.signal import resample_poly, butter, sosfilt
    sr = 48000; N = int(D['total'] * sr); v = np.zeros(N + sr); fx = v.copy(); bg = np.zeros(N + sr)
    def add(b, x, t, g=1):
        i = max(0, int(t * sr)); x = x[:max(0, len(b) - i)]; b[i:i + len(x)] += x * g
    for a, l in D['lines'].items():
        x, r = sf.read(P / 'build/audio' / f'{a}.wav'); add(v, resample_poly(x, sr, r), l['t'])
    v = sosfilt(butter(2, 70, 'high', fs=sr, output='sos'), v); m = np.abs(v) > .02
    if m.any(): v *= 10 ** (-19 / 20) / np.sqrt(np.mean(v[m] ** 2))
    def sound(f):
        w = P / 'build/tmp.wav'; ff('-i', f, '-ac', 1, '-ar', sr, w); x = sf.read(w)[0]; w.unlink(); return x
    if s['sfx'] not in (None, False, 'none'):
        c = find('sfx', 'soft' if s['sfx'] is True else s['sfx'], P)
        S = {f.stem: (sound(f), 1) for f in c.iterdir() if f.suffix.lower() in AUDIO} if c.is_dir() else plugin(c).make(sr)
        for t, k in read_json(P / 'build/sfx.json'):
            if k in S: add(fx, S[k][0], t, S[k][1])
    if s['music'] not in (None, False, 'none'):
        c = P / s['music'] if Path(s['music']).suffix.lower() in AUDIO and (P / s['music']).is_file() else find('music', s['music'], P)
        x = plugin(c).make(D['total'], sr) if c.suffix == '.py' else sound(c)
        if len(x) and np.any(x): bg[:N] = np.resize(x, N); f = min(N, 2 * sr); bg[N - f:N] *= np.linspace(1, 0, f); bg *= 10 ** (float(s['music_db']) / 20) / np.sqrt(np.mean(bg[:N] ** 2))
    y = np.tanh((v + fx + bg)[:N] / .9) * .9; sf.write(P / 'build/mix.wav', np.c_[y, y], sr)
def variant(P, tag, **over):
    """同一条片子换个尺寸或风格：在 build/v/ 下建一个派生项目，配音直接复用"""
    need(P); V = P / 'build/v' / tag; (V / 'build').mkdir(parents=True, exist_ok=True); raw = read_json(P / 'script.json')
    if 'style' in over: raw = {k: v for k, v in raw.items() if k not in LOOK}
    write_json(V / 'script.json', {**raw, **over})
    for f in ('scenes.js', 'facts.json'):
        if (P / f).exists(): shutil.copy2(P / f, V / f)
    for d in ('assets', 'components', 'recordings', 'build/audio'):
        shutil.rmtree(V / d, ignore_errors=True)
        if (P / d).is_dir(): shutil.copytree(P / d, V / d)
    s, l = load(V); timing(V, s, l); return V
SIZE_NAME = {'landscape': '横屏', 'portrait': '竖屏', 'card': '3比4'}
def sized(P, size): return P if size == config(P)['size'] else variant(P, size, size=size)
def export(P, sizes, force=False, fresh=False):
    """一次导出多个尺寸。先全部检查，再渲染"""
    V = [(z, sized(P, z)) for z in sizes]; bad = []
    for z, v in V:
        print(f'—— {SIZE_NAME[z]}', flush=True)
        if not browser.check(v, need(v)[1]): bad.append(z)
    if bad and not force: die(f"{'、'.join(SIZE_NAME[z] for z in bad)}没通过检查。用 preview 加 --size {bad[0]} 看图，在 scenes.js 里按 portrait 分别处理")
    for z, v in V:
        o = render(v, True, fresh, checked=True)
        if v != P:
            for f in (o, o.with_suffix('.srt')): shutil.copy(f, P / f'{o.stem}_{SIZE_NAME[z]}{f.suffix}')
            print(f'已放到：{P / (o.stem + "_" + SIZE_NAME[z] + ".mp4")}')
def board(P, names=None):
    """风格对比图：同样三个画面，每种风格一行"""
    import io
    from PIL import Image, ImageDraw, ImageFont
    _, D = need(P); L = list(D['lines'].values()); pick = [L[int(len(L) * q)] for q in (.12, .5, .85)]; names = names or sorted(listing('style', P)); rows = []
    for n in names:
        v = variant(P, 'style-' + n, style=n); d = need(v)[1]; rows.append([Image.open(io.BytesIO(b)) for b in browser.shots(v, d, [round(l['t'] + l['d'] * .97, 2) for l in pick])])
    w = 360 if D['H'] > D['W'] else 640; h = w * D['H'] // D['W']; S = Image.new('RGB', (3 * w + 40, len(rows) * (h + 44)), 'white'); dr = ImageDraw.Draw(S)
    for i, (n, r) in enumerate(zip(names, rows)):
        dr.text((8, i * (h + 44) + 8), n, fill='#111', font=ImageFont.load_default(26))
        for j, m in enumerate(r): S.paste(m.resize((w, h), Image.LANCZOS), (j * (w + 20), i * (h + 44) + 44))
    o = P / 'build/styles.jpg'; S.save(o, quality=90); print(f'风格对比图：{o}\n' + '\n'.join(f"  {n}：{read_json(find('style', n, P)).get('desc', '')}" for n in names))
def cover(P):
    """封面：横版、3:4、竖版各一张。画面默认自动挑内容最丰富的一帧"""
    import base64
    from playwright.sync_api import sync_playwright
    s, D = need(P); c = s['cover']; srv = browser.serve(P); L = D['lines']; b = s['_brand']; out = P / '封面'; out.mkdir(exist_ok=True)
    try:
        with sync_playwright() as pw:
            br, p = browser.open_page(pw, srv.server_address[1], D['W'], D['H']); S = p.evaluate('({x:S.x-20,y:S.y-10,width:S.w+40,height:S.h+20})')
            T = [L[c['at']]['t'] + L[c['at']]['d'] * .97] if c.get('at') in L else [float(c['at'])] if c.get('at') else [l['t'] + l['d'] * .97 for l in L.values()]
            def shot(t): p.evaluate('t=>seek(t)', t); return p.screenshot(type='jpeg', quality=94, clip=S)
            art = max((shot(t) for t in T), key=len); br.close()
            write_json(P / 'build/cover.json', dict(title=c.get('title') or s['title'], sub=c.get('sub', ''), art='data:image/jpeg;base64,' + base64.b64encode(art).decode(), cover=c.get('layout', 'shot'), theme=s['theme'], font=s['font'], colors=s['colors'],
                       sig=f"/_c/brand/{s['brand']}/{b['signature']}" if b.get('signature') else '', invert=bool(b.get('signature') and b.get('invert_on_dark'))))
            br = browser.launch(pw)
            for z, (w, h) in SIZES.items():
                p = br.new_page(viewport={'width': w, 'height': h}); p.goto(f'http://127.0.0.1:{srv.server_address[1]}/_e/cover.html')
                p.wait_for_function('window.ready||window.fail', timeout=60000)
                if p.evaluate('window.fail'): die('封面出错：' + p.evaluate('window.fail'))
                p.screenshot(type='jpeg', quality=93, path=str(out / f'{SIZE_NAME[z]}.jpg')); p.close()
            br.close()
    finally: srv.shutdown()
    print(f'封面：{out}（横屏、竖屏、3比4 各一张）')
def digest(*a):
    h = hashlib.md5()
    for x in a: h.update(x if isinstance(x, bytes) else json.dumps(x, sort_keys=True, ensure_ascii=False).encode())
    return h.hexdigest()
def segments(P, s, D):
    """把全片按场景切段。段的指纹只包含会影响这段画面的东西，没变就直接用上次的结果"""
    files = [f for d in (ROOT / 'engine', CACHE / 'web/gsap/dist/gsap.min.js') for f in ([d] if d.is_file() else sorted(d.glob('*.*')))]
    for k in ('theme', 'font', 'frame', 'captions', 'brand'):
        c = find(k, s[k], P); files += [c] if c.is_file() else sorted(f for f in c.rglob('*') if f.is_file())
    for k in ('elements', 'transition'): files += [f for _, (_, f) in sorted(listing(k, P).items())]
    files += sorted(f for f in (P / 'assets').rglob('*') if f.is_file()) if (P / 'assets').is_dir() else []
    src = read_json(P / 'build/scenes.json'); glob = (P / 'scenes.js').read_text(encoding='utf-8-sig')
    for f in src.values(): glob = glob.replace(f, '')
    base = digest(*[f.name.encode() + f.read_bytes() for f in files], glob, {k: D[k] for k in ('W', 'H', 'title', 'colors', 'brand', 'transition', 'drift')}, D.get('zones'))
    absolute = 'total' in find('frame', s['frame'], P).read_text(encoding='utf-8') or re.search(r'\bD\.', glob + ''.join(src.values()))
    F = math.ceil(D['total'] * 30); ids = [x['id'] for x in D['scenes']]; st = [0] + [round((D['lines'][i + '1']['t'] - .3) * 30) for i in ids[1:]] + [F]; out = []
    def sig(i):
        if not 0 <= i < len(ids): return None
        L = [(k, v) for k, v in D['lines'].items() if re.fullmatch(ids[i] + r'\d+', k)]
        return [ids[i], D['scenes'][i]['name'], src[ids[i]], [[v['text'], v.get('keys'), v['d'], v['marks'], round(v['t'] - L[0][1]['t'], 2)] for _, v in L]]
    for i in range(len(ids)):
        a, z = st[i], st[i + 1]; n = max(1, round((z - a) / 450)); k = digest(base, sig(i - 1), sig(i), sig(i + 1), z - a, [a, F] if absolute else None)
        out += [(a + (z - a) * j // n, a + (z - a) * (j + 1) // n, f'{k}-{n}-{j}.mp4') for j in range(n)]
    return out
def render(P, force=False, fresh=False, upto=None, checked=False):
    s, D = need(P)
    if not checked and not browser.check(P, D) and not force: die('检查没通过，修好再渲染（确认是误报可加 --force）')
    B = P / 'build'; C = B / 'cache'; C.mkdir(exist_ok=True); seg = segments(P, s, D); end = D['total']
    if upto and upto < end:   # 样片：在一句话说完的地方停
        end = min([l['t'] + l['d'] + .35 for l in D['lines'].values() if l['t'] + l['d'] >= upto] or [end]); seg = [x for x in seg if x[0] < end * 30]
    todo = [x for x in seg if fresh or not (C / x[2]).exists()]; n = max(1, min(4, os.cpu_count() or 1))
    print(f'渲染中…共 {len(seg)} 段，需要重画 {len(todo)} 段', flush=True); srv = browser.serve(P)
    try:
        with ProcessPoolExecutor(n) as ex:
            js = [ex.submit(browser.render_part, srv.server_address[1], D['W'], D['H'], a, z, str(C / f), ffmpeg()) for a, z, f in todo]
            mix(P, s, D); [j.result() for j in js]
    finally: srv.shutdown()
    (B / 'list.txt').write_text(''.join(f'file cache/{f}\n' for _, _, f in seg))
    name = (re.sub(r'[\\/:*?"<>|\s]+', '_', s['title']).strip('._') or 'video') + ('_样片' if end < D['total'] else ''); o = P / f'{name}.mp4'
    ff('-f', 'concat', '-safe', 0, '-i', B / 'list.txt', '-i', B / 'mix.wav', '-c:v', 'copy', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', 48000, '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', f'{end:.3f}', o)
    if end < D['total']: print(f'样片：{o}（前 {end:.0f} 秒）。满意后运行 render，已渲好的段会直接复用'); return
    shutil.copy(B / 'out.srt', P / f'{name}.srt'); used = {f for _, _, f in seg}
    for f in C.glob('*.mp4*'):
        if f.name not in used: f.unlink()
    print(f"成片：{o}（{D['total']:.0f} 秒，{o.stat().st_size / 1e6:.1f} MB）\n字幕：{P / (name + '.srt')}"); return o

# ---------- 读音核对
def asr(P):
    import sherpa_onnx as so
    from pypinyin import lazy_pinyin
    from install import model, SENSE
    d = str(model(SENSE, 'asr-models'))
    r=so.OfflineRecognizer.from_sense_voice(model=d+'/model.int8.onnx',tokens=d+'/tokens.txt',use_itn=False,num_threads=4,language='zh')
    _,L=load(P);bad=0;norm=lambda t:[re.sub('ng$','n',p) for p in lazy_pinyin(re.sub(r'[^\u4e00-\u9fff]','',t))]
    for l in L:
        x,sr=sf.read(P / 'build/audio' / f"{l['id']}.wav",dtype='float32')
        x=np.interp(np.arange(0,len(x),sr/16000),np.arange(len(x)),x).astype('float32')
        s=r.create_stream();s.accept_waveform(16000,x);r.decode_stream(s);h=s.result.text
        a=difflib.SequenceMatcher(None,norm(l['say']),norm(h)).ratio()
        if a<.9:bad+=1;print(f"  {l['id']} 相似度 {a:.2f}\n    台词 {l['say']}\n    听到 {h}")
    print(f'读音核对完：{bad} 句存疑（数字、英文容易误报；真读错时在台词里加 "say" 写成同音字）')

