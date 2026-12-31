"""浏览器与本地服务器：检查、截图、逐帧渲染。"""
import os, re, sys, json, threading, subprocess, functools
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import unquote, urlsplit
from pathlib import Path
from common import ROOT, CACHE, KINDS, bases, find, listing, die, Fail
MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml',
        '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf'}

def launch(pw):
    """依次试：指定路径、Playwright 自带、系统 Chrome、系统 Edge、预装 Chromium"""
    e = os.environ.get('EXPLAINER_BROWSER'); tries = ([dict(executable_path=e)] if e else []) + [{}, dict(channel='chrome'), dict(channel='msedge')]
    for p in ('/opt/pw-browsers/chromium', '/usr/bin/chromium', '/usr/bin/chromium-browser'):
        if os.path.isfile(p): tries.append(dict(executable_path=p))
    err = None
    for t in tries:
        try: return pw.chromium.launch(**t)
        except Exception as x: err = x
    raise err
def probe():
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        try: launch(pw).close(); return True
        except Exception: return False

def resolve(P, u):
    """URL → 文件。/_e 引擎，/_n 下载的库，/_c 组件（项目>个人>自带），其余为项目文件"""
    def inside(b, r):
        f = (b / r).resolve(); return f if f.is_file() and b.resolve() in f.parents else None
    if u.startswith('/_e/'): return inside(ROOT / 'engine', u[4:])
    if u.startswith('/_n/'): return inside(CACHE / 'web', u[4:])
    if u.startswith('/_c/'):
        for b in bases(P):
            f = inside(b, u[4:])
            if f: return f
        return None
    return inside(P, u[1:])
def serve(P):
    P = Path(P)
    class H(BaseHTTPRequestHandler):
        protocol_version = 'HTTP/1.1'
        def log_message(self, *a): pass
        def do_GET(self):
            u = unquote(urlsplit(self.path).path); code = 200; t = 'application/json'
            if u == '/assets.json':
                d = P / 'assets'; b = json.dumps(sorted(f.name for f in d.iterdir() if f.suffix.lower() in ('.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif')) if d.is_dir() else []).encode()
            elif u == '/geo.json':
                d = P / 'assets'; b = json.dumps(sorted(f.name for f in d.iterdir() if f.suffix.lower() == '.geojson') if d.is_dir() else []).encode()
            elif u == '/elements.json': b = json.dumps(sorted(listing('elements', P))).encode()
            elif u == '/transitions.json': b = json.dumps(sorted(listing('transition', P))).encode()
            else:
                f = resolve(P, u); b = f.read_bytes() if f else b''; code = 200 if f else 404; t = MIME.get(f.suffix.lower(), 'application/octet-stream') if f else 'text/plain'
            try:
                self.send_response(code); self.send_header('Content-Type', t); self.send_header('Content-Length', str(len(b))); self.send_header('Cache-Control', 'no-store'); self.end_headers(); self.wfile.write(b)
            except OSError: pass
    class Server(ThreadingHTTPServer):
        request_queue_size = 256; daemon_threads = True   # 默认只排 5 个连接，多个渲染进程同时打开页面时 Windows 会直接拒绝
    s = Server(('127.0.0.1', 0), H); threading.Thread(target=s.serve_forever, daemon=True).start(); return s

def open_page(pw, port, W, H, tries=3):
    b = launch(pw); p = b.new_page(viewport={'width': W, 'height': H}); p.set_default_timeout(60000); errs = []; lost = []
    p.on('requestfailed', lambda q: lost.append(q.url))
    p.on('pageerror', lambda e: errs.append(str(getattr(e, 'stack', None) or e)))
    p.goto(f'http://127.0.0.1:{port}/_e/index.html')
    for _ in range(300):
        if errs or p.evaluate('!!window.ready'): break
        p.wait_for_timeout(100)
    if errs or not p.evaluate('!!window.ready'):
        b.close()
        if lost and tries > 1: return open_page(pw, port, W, H, tries - 1)   # 文件没载入成功，不是代码的错，重开一次
        die('画面代码出错：' + ('\n'.join(re.sub(r'http://127[^/]*/', '', '\n'.join(e.split('\n')[:3])) for e in errs) or '加载超时'))
    return b, p
def session(fn):
    @functools.wraps(fn)
    def w(P, D, *a):
        from playwright.sync_api import sync_playwright
        s = serve(P)
        try:
            with sync_playwright() as pw:
                b, p = open_page(pw, s.server_address[1], D['W'], D['H'])
                try: return fn(p, P, *a)
                finally: b.close()
        finally: s.shutdown()
    return w
@session
def check(p, P):
    r = p.evaluate('runCheck()'); (Path(P) / 'build/sfx.json').write_text(json.dumps(p.evaluate('sfx')))
    src = p.evaluate('Object.fromEntries(Object.entries(scenes).map(([k,f])=>[k,f.toString()]))'); (Path(P) / 'build/scenes.json').write_text(json.dumps(src, ensure_ascii=False), encoding='utf-8')
    for x in r: print(('✗ 必须修  ' if x['level'] == 'error' else '! 建议看  ') + x['msg'])
    bad = any(x['level'] == 'error' for x in r); print('检查未通过' if bad else '检查通过' + (f'，有 {len(r)} 条建议' if r else '')); return not bad
@session
def shots(p, P, times):
    out = []
    for t in times: p.evaluate('t=>seek(t)', t); out.append(p.screenshot(type='jpeg', quality=88))
    return out
def render_part(port, W, H, a, z, out, ff):
    """独立进程：渲染第 a 到 z 帧"""
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b, p = open_page(pw, port, W, H)
        w = subprocess.Popen([ff, '-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-c:v', 'libx264', '-threads', '1', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', '-f', 'mp4', out + '.tmp'], stdin=subprocess.PIPE)
        for f in range(a, z): p.evaluate('t=>seek(t)', f / 30); w.stdin.write(p.screenshot(type='jpeg', quality=95))
        w.stdin.close(); b.close()
        if w.wait(): raise RuntimeError('ffmpeg 编码失败')
        os.replace(out + '.tmp', out)
