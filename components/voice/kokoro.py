"""Kokoro 本地配音，免费、离线，中英混读。选项：speaker（3–57 女声，58–102 男声）、speed"""
WORKERS = 4
_t = None
def prepare(opt, cache):
    from install import model, KOKORO
    model(KOKORO, 'tts-models')
def synth(text, out, opt, cache):
    global _t
    import numpy as np, soundfile as sf, sherpa_onnx as so
    from pathlib import Path
    if _t is None:
        d = Path(cache) / 'models/kokoro-multi-lang-v1_1'; f = lambda *n: ','.join(str(d / x) for x in n)
        _t = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(
            model=f('model.onnx'), voices=f('voices.bin'), tokens=f('tokens.txt'), data_dir=f('espeak-ng-data'), dict_dir=f('dict'), lexicon=f('lexicon-us-en.txt', 'lexicon-zh.txt')), num_threads=1),
            rule_fsts=f('date-zh.fst', 'number-zh.fst')))
    g = _t.generate(text, sid=int(opt.get('speaker', 60)), speed=float(opt.get('speed', 1.0)))
    sf.write(out, np.array(g.samples), g.sample_rate)
