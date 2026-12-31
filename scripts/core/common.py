"""路径、组件查找与配置合并。"""
import os, sys, json, functools, time, importlib.util
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
CACHE = Path(os.environ['EXPLAINER_CACHE'])
USER = Path(os.environ.get('EXPLAINER_HOME') or Path.home() / '.explainer-video').expanduser()
SIZES = {'landscape': (1920, 1080), 'portrait': (1080, 1920), 'card': (1080, 1440)}
# 竖屏平台界面大致会挡住的区域（1080×1920，按常见界面估算，各版本略有出入）：顶部栏、右侧按钮列、底部文案
PLATFORMS = {'none': None, 'douyin': dict(inset=dict(t=150, r=140, b=370),
             zones=[dict(x=0, y=0, w=1080, h=150), dict(x=940, y=820, w=140, h=730), dict(x=0, y=1550, w=1080, h=370)])}
# 组件种类 → 文件形式（按顺序查找；'' 表示文件夹）
KINDS = {'brand': [''], 'theme': ['.css'], 'font': [''], 'frame': ['.js'], 'captions': ['.js'], 'voice': ['.py'],
         'music': ['.py', '.mp3', '.wav', '.m4a', '.ogg', '.flac'], 'sfx': ['.py', ''], 'elements': ['.js'], 'transition': ['.js'],
         'style': ['.json'], 'cover': ['.js']}
LOOK = ('theme', 'font', 'frame', 'captions', 'transition', 'music', 'sfx', 'colors', 'drift')   # 一套风格可以包含的项
DEFAULTS = dict(style='paper', cover={}, drift=.035, size='landscape', brand='none', theme='paper', font='noto', frame='card', captions='plain', transition='push', voice={'engine': 'kokoro'},
                music='soft', sfx='soft', music_db=-41, gap=.27, colors={}, title='', platform=None)

class Fail(Exception): pass
def die(m): raise Fail(m)
def read_json(p):
    try: return json.loads(Path(p).read_text(encoding='utf-8-sig'))
    except FileNotFoundError: die(f'找不到 {p}')
    except json.JSONDecodeError as e: die(f'{p} 不是合法的 JSON：第 {e.lineno} 行，{e.msg}')
def write_json(p, d):
    p = Path(p); t = p.with_name(f'{p.name}.{os.getpid()}.tmp'); t.write_text(json.dumps(d, ensure_ascii=False), encoding='utf-8')
    for i in range(20):   # 先写临时文件再替换，别的进程不会读到半截；Windows 上目标正被读取时稍等重试
        try: return os.replace(t, p)
        except PermissionError: time.sleep(.05)
    t.unlink(); die(f'{p} 正被别的程序占用')

def bases(P=None): return ([Path(P) / 'components'] if P else []) + [USER / 'components', ROOT / 'components']
def find(kind, name, P=None):
    """项目 > 个人（~/.explainer-video）> 自带"""
    if not isinstance(name, str) or not name or '/' in name or '\\' in name or name.startswith('.'): die(f'{kind} 组件名无效：{name}')
    for b in bases(P):
        for ext in KINDS[kind]:
            f = b / kind / (name + ext)
            if (f.is_dir() if ext == '' else f.is_file()): return f
    die(f"没有名为 {name} 的 {kind} 组件，现有：{'、'.join(sorted(listing(kind, P)))}")
def listing(kind, P=None):
    out = {}
    for b, src in zip(bases(P), (['项目'] if P else []) + ['个人', '自带']):
        d = b / kind
        if not d.is_dir(): continue
        for f in sorted(d.iterdir()):
            if f.name.startswith(('.', '_')): continue
            n = f.name if f.is_dir() else f.stem
            if ('' if f.is_dir() else f.suffix.lower()) in KINDS[kind]: out.setdefault(n, (src, f))
    return out
@functools.lru_cache(None)
def plugin(path):
    s = importlib.util.spec_from_file_location('comp_' + path.stem, path); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m

def config(P):
    """自带默认 < 个人 defaults.json < 项目 script.json；每一层里，单独写的项盖过该层 style 带来的项"""
    s = dict(DEFAULTS); u = USER / 'defaults.json'
    layers = ([read_json(u)] if u.exists() else []) + [read_json(Path(P) / 'script.json')]
    for l in layers:
        if l.get('style'): l = {**{k: v for k, v in read_json(find('style', l['style'], P)).items() if k in LOOK}, **l}
        v = l.pop('voice', None)
        if v is not None:
            v = {'speaker': v} if isinstance(v, int) else {'engine': v} if isinstance(v, str) else v
            s['voice'] = v if v.get('engine', s['voice']['engine']) != s['voice']['engine'] else {**s['voice'], **v}
        s.update(l)
    if s['captions'] is False: s['captions'] = 'none'
    if s['captions'] is True: s['captions'] = 'plain'
    if isinstance(s['cover'], str): s['cover'] = {'title': s['cover']}
    if not 0 <= s['drift'] <= .1: die('drift 应在 0 到 0.1 之间')
    if s['size'] not in SIZES: die(f"size 只能是 {'、'.join(SIZES)}")
    if s['platform'] is None: s['platform'] = 'douyin' if s['size'] == 'portrait' else 'none'
    if s['platform'] not in PLATFORMS: die(f"platform 只能是 {'、'.join(PLATFORMS)}")
    if s['size'] != 'portrait': s['platform'] = 'none'
    for k in ('theme', 'font', 'frame', 'captions'): find(k, s[k], P)   # 名称写错时尽早报错
    find('voice', s['voice']['engine'], P)
    b = find('brand', s['brand'], P); f = b / 'brand.json'; s['_brand'] = read_json(f) if f.exists() else {}
    sig = s['_brand'].get('signature')
    if sig and not (b / sig).is_file(): die(f'签名文件不存在：{b / sig}')
    return s
