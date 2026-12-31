"""事实清单：把片子里的数字和 facts.json 里的出处对上号。
facts.json = [{"claim": "30% 的……", "source": "网址 / 用户原文 / 示意 / 用户口述", "ok": true}]，ok 表示用户已核对"""
import re
from common import *
NUM = r'\d[\d,]*(?:\.\d+)?(?:\s*%)?'
CN = r'百分之[零一二三四五六七八九十百点]+|[一二三四五六七八九十两][零一二三四五六七八九十百千万亿两点]*[十百千万亿][零一二三四五六七八九十百千万亿两点]*'
norm = lambda s: re.sub(r'[\s,]', '', s)
def found(P):
    out = {}; s = read_json(P / 'script.json')
    for sc in s.get('scenes', []):
        for i, l in enumerate(sc['lines']):
            t = (l if isinstance(l, str) else l['text']).replace('**', '')
            for n in re.findall(f'{NUM}|{CN}', t): out.setdefault(norm(n), f"{sc['id']}{i + 1}「{t}」")
    f = P / 'scenes.js'
    if f.exists():
        code = re.sub(r'^\s*//.*$', '', f.read_text(encoding='utf-8-sig'), flags=re.M)
        for m in re.finditer(r"""(at|end|keep|carry|morph|image|scene)?\(?\s*(['"`])((?:(?!\2)[^\\\n]|\\.)*)\2""", code):
            t = re.sub(r'<[^>]*>|\$\{[^}]*\}', '', m[3])
            if m[1] or re.fullmatch(r'[a-z]+\d+', t) or not (re.search(r'[\u4e00-\u9fff%]', t) or re.fullmatch(r'\d{4}', t)): continue
            for n in re.findall(f'{NUM}|{CN}', t): out.setdefault(norm(n), f'画面「{t[:24]}」')
        for n in re.findall(r'\bvalue\s*:\s*([\d.]+)|bigNumber\(\s*([\d.]+)|people\(\s*([\d.]+)', code): n = ''.join(n); out.setdefault(n, f'图表数值 {n}')
    return out
def load(P):
    f = P / 'facts.json'; L = read_json(f) if f.exists() else []
    if not isinstance(L, list) or any(not isinstance(x, dict) or not x.get('claim') for x in L): die('facts.json 应为数组，每条至少有 claim 和 source')
    return L
def missing(P, L):
    have = {norm(n).rstrip('%') for x in L for n in re.findall(f'{NUM}|{CN}', x['claim'])}
    return {n: w for n, w in found(P).items() if n.rstrip('%') not in have}
def report(P):
    L = load(P); bad = 0
    for x in L:
        no = not str(x.get('source', '')).strip(); bad += no; print(('✗ 没写出处 ' if no else '✓ 已核对  ' if x.get('ok') else '· 待核对  ') + x['claim'] + ('' if no else f"\n             出处：{x['source']}"))
    M = missing(P, L)
    for n, w in M.items(): print(f'? 清单里没有 {n}：{w}')
    print(f"事实清单：{len(L)} 条，{sum(bool(x.get('ok')) for x in L)} 条已由用户核对，{bad} 条缺出处，{len(M)} 个数字不在清单里"); return not bad and not M
def remind(P):
    L = load(P); M = missing(P, L); no = [x for x in L if not str(x.get('source', '')).strip()]
    if M or no: print(f"! 建议看  有 {len(M)} 个数字不在 facts.json 里{f'，{len(no)} 条没写出处' if no else ''}，运行 facts 查看")
