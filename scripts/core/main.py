import sys, shutil, argparse, traceback
from pathlib import Path
from common import *

def init(P, example):
    if (P / 'script.json').exists(): die(f'{P} 已有项目')
    P.mkdir(parents=True, exist_ok=True); shutil.copytree(ROOT / ('examples/qrcode' if example else 'engine/starter'), P, dirs_exist_ok=True)
    for x in ('assets', 'recordings'): (P / x).mkdir(exist_ok=True)
    print(f'已建立项目：{P}')
def components(P):
    for k in KINDS:
        print(k + '：' + '，'.join(f'{n}（{src}）' for n, (src, _) in sorted(listing(k, P).items())))
    print(f'\n个人组件目录：{USER / "components"}\n个人默认设置：{USER / "defaults.json"}{"" if (USER / "defaults.json").exists() else "（还没有）"}')
def customize(ref, new):
    k, _, n = ref.partition('/')
    if k not in KINDS or not n: die('写法：customize 种类/名称 新名称，例如 customize theme/paper mytheme')
    f = find(k, n); new = new or n; d = USER / 'components' / k / (new + (f.suffix if f.is_file() else ''))
    if d.exists(): die(f'{d} 已存在，直接编辑它，或换个名称')
    d.parent.mkdir(parents=True, exist_ok=True); (shutil.copytree if f.is_dir() else shutil.copy)(f, d)
    print(f'已复制到：{d}\n改好后在 script.json 或 {USER / "defaults.json"} 里写 "{k}": ' + ('{"engine": "%s"}' % new if k == 'voice' else f'"{new}"') if k != 'elements' else f'已复制到：{d}\n同名元素会自动覆盖自带版本')
def run():
    a = argparse.ArgumentParser(prog='video.py'); a.add_argument('cmd', choices=['setup', 'init', 'voice', 'check', 'preview', 'sample', 'facts', 'cover', 'styles', 'icons', 'render', 'asr', 'components', 'customize'])
    a.add_argument('target', nargs='?'); a.add_argument('name', nargs='?'); a.add_argument('--example', action='store_true'); a.add_argument('--silent', action='store_true')
    a.add_argument('--no-voice', action='store_true'); a.add_argument('--force', action='store_true'); a.add_argument('--size'); a.add_argument('--fresh', action='store_true'); a.add_argument('--seconds', type=float, default=30); a.add_argument('--at'); o = a.parse_args()
    if o.cmd == 'setup':
        import install; install.ready(not o.no_voice); print(f'环境就绪：{CACHE}'); return 0
    if o.cmd == 'components': return components(Path(o.target).resolve() if o.target else None)
    if o.cmd == 'icons':
        import install; d = install.icons(); T = read_json(d / 'tags.json'); q = [x.lower() for x in (o.target or '', o.name or '') if x]
        hit = [n for n in sorted(T, key=lambda n: (not all(x in n for x in q), n)) if (d / 'icons' / (n + '.svg')).exists() and all(x in n or any(x in t for t in T[n]) for x in q)]
        print('，'.join(hit[:80]) + (f'…共 {len(hit)} 个' if len(hit) > 80 else '') if hit else '没找到，换个英文词试试'); return 0
    if not o.target: die('缺少项目目录')
    if o.cmd == 'customize': return customize(o.target, o.name)
    P = Path(o.target).expanduser().resolve()
    if o.cmd == 'init': return init(P, o.example)
    if o.cmd in ('check', 'preview', 'sample', 'render', 'cover', 'styles'):
        import install; install.ready(False)
    if o.cmd == 'facts':
        import facts; return 0 if facts.report(P) else 1
    import pipeline as p
    Z = [z for z in (o.size or '').replace('，', ',').split(',') if z]
    if any(z not in SIZES for z in Z): die(f"--size 只能是 {'、'.join(SIZES)}，渲染时可以用逗号写多个")
    if o.cmd == 'render' and Z: p.export(P, Z, o.force, o.fresh); p.cover(P); return 0
    if Z and o.cmd in ('check', 'preview', 'sample'): P = p.sized(P, Z[0])
    if o.cmd == 'styles': return p.board(P, [x for x in (o.name or '').split(',') if x])
    if o.cmd == 'cover': return p.cover(P)
    if o.cmd == 'voice': p.voice(P, o.silent)
    elif o.cmd == 'check': return 0 if p.check(P) else 1
    elif o.cmd == 'preview': p.preview(P, o.at)
    elif o.cmd == 'render': p.render(P, o.force, o.fresh), p.cover(P)
    elif o.cmd == 'sample': p.render(P, o.force, o.fresh, o.seconds)
    else: p.asr(P)
if __name__ == '__main__':
    try: sys.exit(run() or 0)
    except Fail as e: print(f'错误：{e}'); sys.exit(2)
    except KeyboardInterrupt: sys.exit(130)
