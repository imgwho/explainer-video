"""调用任意命令行配音工具。选项 cmd 是参数列表，{text} 和 {out} 会被替换，例如
"voice": {"engine": "command", "cmd": ["my-tts", "--text", "{text}", "--output", "{out}"]}
输出可以是任何常见音频格式。"""
import subprocess
WORKERS = 2
def synth(text, out, opt, cache):
    c = opt.get('cmd')
    if not isinstance(c, list): raise ValueError('voice.cmd 必须是参数列表')
    subprocess.run([a.replace('{text}', text).replace('{out}', out) for a in c], check=True)
