"""代码生成的轻拨弦配乐，没有版权问题"""
import numpy as np
def make(total, sr):
    N = int(total * sr); y = np.zeros(N + sr * 4)
    def note(m, d, t0, g):
        t = np.arange(int(d * sr)) / sr; f = 440 * 2 ** ((m - 69) / 12); x = (np.sin(2 * np.pi * f * t) + .25 * np.sin(4 * np.pi * f * t) * np.exp(-t * 4)) * np.exp(-t * 2.2) * np.minimum(1, t / .008)
        i = int(t0 * sr); x = x[:len(y) - i]; y[i:i + len(x)] += x * g
    b = 60 / 88 / 2; ch = [[48, 60, 64, 67, 71], [45, 57, 60, 64, 67], [41, 53, 57, 60, 64], [43, 55, 59, 62, 67]]; pat = [1, 3, 2, 4, 3, 2, 1, 3]
    for k in range(int(total / b) + 1):
        c = ch[(k // 16) % 4]
        if k % 8 == 0: note(c[0], 3, k * b, .9)
        if k % 16 not in (7, 13, 15): note(c[pat[k % 8]], 1.6, k * b, .45)
    return y[:N]
