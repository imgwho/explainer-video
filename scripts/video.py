#!/usr/bin/env python3
"""科普视频工具的统一入口，Windows / macOS / Linux 通用，只需要 Python 3.9+。
用法：python video.py <setup|init|voice|check|preview|asr|render|components|customize> …
首次运行会自动安装依赖到独立目录，不影响系统里的 Python。"""
import sys, os, subprocess, hashlib, shutil
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent

def cache_dir():
    if os.environ.get('EXPLAINER_CACHE'): return Path(os.environ['EXPLAINER_CACHE']).expanduser().resolve()
    if os.name == 'nt': return Path(os.environ.get('LOCALAPPDATA') or Path.home() / 'AppData/Local') / 'explainer-video'
    return Path.home() / '.cache' / 'explainer-video'

def main():
    for s in (sys.stdout, sys.stderr):
        try: s.reconfigure(encoding='utf-8', errors='replace')
        except Exception: pass
    if sys.version_info < (3, 9): sys.exit('错误：需要 Python 3.9 或更新版本，当前是 ' + sys.version.split()[0])
    args = sys.argv[1:]
    if not args or args[0] in ('-h', '--help'): sys.exit(__doc__)
    C = cache_dir(); C.mkdir(parents=True, exist_ok=True)
    venv = C / 'venv'; py = venv / ('Scripts/python.exe' if os.name == 'nt' else 'bin/python')
    req = ROOT / 'requirements.txt'; want = hashlib.md5(req.read_bytes()).hexdigest(); stamp = C / 'requirements.stamp'
    if not py.exists() or not stamp.exists() or stamp.read_text() != want:
        print('安装 Python 依赖…', flush=True)
        if not py.exists():
            shutil.rmtree(venv, ignore_errors=True)
            if subprocess.call([sys.executable, '-m', 'venv', str(venv)]):
                shutil.rmtree(venv, ignore_errors=True)
                sys.exit('错误：创建虚拟环境失败。Debian/Ubuntu 请先运行 sudo apt install python3-venv')
        if subprocess.call([str(py), '-m', 'pip', 'install', '-q', '--disable-pip-version-check', '-r', str(req)]):
            sys.exit('错误：依赖安装失败。请检查网络；国内可先设置环境变量 PIP_INDEX_URL 指向镜像。若提示找不到匹配版本，请换用 Python 3.10–3.13')
        stamp.write_text(want)
    env = dict(os.environ, EXPLAINER_CACHE=str(C), PYTHONUTF8='1', PYTHONIOENCODING='utf-8')
    sys.exit(subprocess.call([str(py), str(HERE / 'core' / 'main.py'), *args], env=env))

if __name__ == '__main__': main()
