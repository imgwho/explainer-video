"""四种音效：pop 弹出、tick 落点、thud 重击、swish 转场。返回 {名称: (波形, 音量)}"""
import numpy as np
from scipy.signal import butter, sosfilt
def make(sr):
    T = lambda d: np.arange(int(d * sr)) / sr; S = {}
    t = T(.12); S['pop'] = (np.sin(2 * np.pi * (420 * t + 1800 * t * t)) * np.exp(-t * 38), .09)
    t = T(.05); S['tick'] = (np.sin(2 * np.pi * 1500 * t) * np.exp(-t * 120), .025)
    t = T(.22); S['thud'] = (np.sin(2 * np.pi * (150 * t - 180 * t * t)) * np.exp(-t * 20), .22)
    t = T(.4); S['swish'] = (sosfilt(butter(2, [500, 2500], 'band', fs=sr, output='sos'), np.random.default_rng(1).normal(size=len(t))) * np.sin(np.pi * t / .4) ** 2, .09)
    return S
