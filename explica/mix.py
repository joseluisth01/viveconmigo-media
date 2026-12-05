# Junta la voz de cada escena en su sitio y sintetiza los efectos (pop, whoosh, ding, tap).
# Uso: python3 mix.py plan.json carpeta  -> carpeta/vo.wav y carpeta/sfx.wav
import json, subprocess, sys, wave
try:
    import numpy as np
except ImportError:
    subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'numpy', '--break-system-packages'], check=True)
    import numpy as np

SR = 44100
plan = json.load(open(sys.argv[1]))
out = sys.argv[2]
n = int((plan['dur'] + 1) * SR)


def read(f):
    with wave.open(f) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
        return a.reshape(-1, w.getnchannels()).mean(axis=1)


def write(f, mono):
    st = np.clip(np.stack([mono, mono], axis=1), -1, 1)
    with wave.open(f, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())


vo = np.zeros(n, np.float32)
for v in plan['vo']:
    a = read(v['file']); i = int(v['at'] * SR)
    vo[i:i + len(a)] += a[:n - i]
write(f'{out}/vo.wav', vo)

rng = np.random.default_rng(3)


def snd(k):
    if k == 'pop':
        t = np.arange(int(.14 * SR)) / SR
        f = 380 + 1500 * t / .14
        return .55 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-28 * t)
    if k == 'tap':
        t = np.arange(int(.06 * SR)) / SR
        return .5 * np.sin(2 * np.pi * 1700 * t) * np.exp(-90 * t)
    if k == 'ding':
        t = np.arange(int(.9 * SR)) / SR
        return .32 * (np.sin(2 * np.pi * 1318.5 * t) * np.exp(-5 * t) + .6 * np.sin(2 * np.pi * 1975.5 * t) * np.exp(-7 * t))
    if k == 'whoosh':
        L = int(.38 * SR); t = np.arange(L) / SR
        x = rng.standard_normal(L).astype(np.float32)
        # ruido filtrado con un paso-banda que sube
        y = np.zeros(L, np.float32); lp = 0.0; hp = 0.0
        for i in range(L):
            a = .02 + .25 * (t[i] / .38)
            lp += a * (x[i] - lp); hp = lp - hp * .2
            y[i] = hp
        env = np.sin(np.pi * t / .38) ** 2
        return .45 * y / (np.abs(y).max() + 1e-6) * env
    return np.zeros(1)


fx = np.zeros(n, np.float32)
cache = {}
for e in plan['sfx']:
    k = e['k']
    if k not in cache: cache[k] = snd(k).astype(np.float32)
    a = cache[k] * e.get('v', 1); i = max(0, int(e['t'] * SR))
    fx[i:i + len(a)] += a[:n - i]
write(f'{out}/sfx.wav', fx)
print('mix ok', len(plan['vo']), 'voces,', len(plan['sfx']), 'efectos')
