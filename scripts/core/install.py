"""下载动画库、字体、配音模型和浏览器。可重复运行，已有的会跳过。"""
import os, re, ssl, sys, json, shutil, tarfile, time, urllib.request, subprocess
from pathlib import Path
import certifi
from common import CACHE, die
KOKORO = 'kokoro-multi-lang-v1_1'
SENSE = 'sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17'
NPM = {'gsap': '3.15.0', '@fontsource/noto-serif-sc': '5.2.8', '@fontsource/noto-sans-sc': '5.2.8'}
GH = 'https://github.com/k2-fsa/sherpa-onnx/releases/download/'

def ctx():
    c = ssl.create_default_context(); c.load_verify_locations(certifi.where()); return c
def fetch(urls, dst, label):
    """依次尝试多个地址，写到临时文件后再改名，避免留下半个文件"""
    dst = Path(dst); dst.parent.mkdir(parents=True, exist_ok=True); tmp = dst.with_name(dst.name + '.part'); err = None
    for u in urls:
        for k in range(3):
            try:
                with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'explainer-video'}), timeout=60, context=ctx()) as r, open(tmp, 'wb') as f:
                    tot = int(r.headers.get('content-length') or 0); n = 0; mark = 0
                    while True:
                        b = r.read(1 << 20)
                        if not b: break
                        f.write(b); n += len(b)
                        if tot > 5e7 and n * 4 // tot > mark: mark = n * 4 // tot; print(f'  {label} {n * 100 // tot}%', flush=True)
                    if tot and n != tot: raise IOError('下载不完整')
                os.replace(tmp, dst); return
            except Exception as e:
                err = e
                if getattr(e, 'code', 0) in (403, 404): break
                time.sleep(2 * (k + 1))
    die(f'{label} 下载失败：{err}\n  地址：{urls[0]}')
def untar(a, d):
    with tarfile.open(a) as t:
        if hasattr(tarfile, 'data_filter'): t.extractall(d, filter='data')
        else: t.extractall(d)
def model(name, tag):
    d = CACHE / 'models' / name
    if (d / 'tokens.txt').exists() and (d / '.ok').exists(): return d
    if (d / 'tokens.txt').exists() and list(d.glob('*.onnx')): (d / '.ok').write_text('1'); return d
    m = os.environ.get('EXPLAINER_GITHUB_MIRROR', ''); u = GH + f'{tag}/{name}.tar.bz2'; a = CACHE / 'models' / 'dl.tar.bz2'
    fetch(([m.rstrip('/') + '/' + u] if m else []) + [u], a, name)
    print('  解压…', flush=True); shutil.rmtree(d, ignore_errors=True); untar(a, a.parent); a.unlink(); (d / '.ok').write_text('1'); return d
def packages(want=None, keep=None):
    """want：额外需要的 npm 包 {名称: 版本}；keep：只留包里符合前缀的文件"""
    for n, v in (want or NPM).items():
        d = CACHE / 'web' / n
        if (d / 'package.json').exists(): continue
        b = n.split('/')[-1]; a = CACHE / 'web' / f'{b}.tgz'
        fetch([f'https://registry.npmjs.org/{n}/-/{b}-{v}.tgz', f'https://registry.npmmirror.com/{n}/-/{b}-{v}.tgz'], a, b)
        t = CACHE / 'web' / ('_' + b); shutil.rmtree(t, ignore_errors=True); untar(a, t)
        if keep:
            for f in [f for f in (t / 'package').rglob('*') if f.is_file() and not f.relative_to(t / 'package').as_posix().startswith(keep)]: f.unlink()
        d.parent.mkdir(parents=True, exist_ok=True)
        shutil.rmtree(d, ignore_errors=True); shutil.move(str(t / 'package'), str(d)); shutil.rmtree(t); a.unlink()
def icons():
    packages({'lucide-static': '1.98.0'}, ('icons/', 'tags.json', 'LICENSE', 'package.json')); return CACHE / 'web/lucide-static'
def extras(P, s):
    """这条片子额外要用的字体和图标，用到才下载"""
    from common import find, listing, read_json
    f = find('font', s['font'], P) / 'packages.json'
    if f.exists(): packages(read_json(f))
    src = [P / 'scenes.js'] + [f for _, f in listing('elements', P).values()]
    if any(re.search(r'\bicon(\(|:)', f.read_text(encoding='utf-8-sig')) for f in src if f.exists()): icons()
def browser():
    from browser import probe
    if probe(): return
    print('下载浏览器…', flush=True); subprocess.call([sys.executable, '-m', 'playwright', 'install', 'chromium'])
    if not probe(): die('没有可用的浏览器。可以安装 Chrome 或 Edge，或把 EXPLAINER_BROWSER 设为浏览器程序的路径。'
                        + ('\n  Linux 缺系统库时运行：sudo ' + sys.executable + ' -m playwright install-deps chromium' if sys.platform.startswith('linux') else ''))
def ready(voice=True):
    packages(); browser()
    if voice: model(KOKORO, 'tts-models')
