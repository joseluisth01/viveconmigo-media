# Voz en off con marcas de tiempo por palabra (para subtítulos karaoke y para sincronizar la animación).
# Uso: python3 tts_words.py <guion.json> <carpeta_salida>
# guion: {"voice": "es-ES-AlvaroNeural", "rate": "+12%", "scenes": [{"id": "...", "vo": [{"t": "frase", "rate"?, "pitch"?, "pause"?}]}]}
# Escribe <id>.wav por escena y timing.json: {id: {"dur": s, "words": [{"w": "palabra", "t": s, "d": s}]}, "_env": {...}}
# Además calcula la envolvente de volumen (30 fps) de cada escena para mover la boca de la mascota.
import asyncio, json, os, ssl, subprocess, sys, wave, array, math

try:
    import edge_tts
except ImportError:
    subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'edge-tts', '--break-system-packages'], check=True)
    import edge_tts
import edge_tts.communicate as comm

CA = '/root/.ccr/ca-bundle.crt'
if os.path.exists(CA):
    _ctx = ssl.create_default_context(cafile=CA)
    comm._SSL_CTX = _ctx
    comm.SSL_CTX = _ctx
    try:
        import edge_tts.network as _net
        _net.SSL_CTX = _ctx
    except ImportError:
        pass


def ff(*a):
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *a], check=True)


def dur(f):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f],
                                capture_output=True, text=True).stdout.strip())


async def say(text, voice, rate, pitch, out):
    err = None
    for _ in range(4):
        try:
            words = []
            c = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary='WordBoundary')
            with open(out, 'wb') as fh:
                async for ch in c.stream():
                    if ch['type'] == 'audio':
                        fh.write(ch['data'])
                    elif ch['type'] == 'WordBoundary':
                        words.append({'w': ch['text'], 't': ch['offset'] / 1e7, 'd': ch['duration'] / 1e7})
            if os.path.getsize(out) > 1000 and words:
                return words
        except Exception as e:
            err = e
        await asyncio.sleep(2)
    raise RuntimeError(f'TTS falló: {text!r} {err}')


def lead_silence(wav_path):
    # segundos de silencio al principio (para corregir los tiempos de las palabras al recortar)
    out = subprocess.run(['ffmpeg', '-i', wav_path, '-af', 'silencedetect=noise=-45dB:d=0.02', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    for line in out.splitlines():
        if 'silence_end' in line:
            v = float(line.split('silence_end:')[1].split('|')[0])
            return v if v < 1.5 else 0.0
        if 'silence_start' in line and float(line.split('silence_start:')[1]) > 0.01:
            return 0.0
    return 0.0


def envelope(wav_path, fps=30):
    with wave.open(wav_path) as w:
        n, ch, sr = w.getnframes(), w.getnchannels(), w.getframerate()
        data = array.array('h', w.readframes(n))
    step = sr // fps
    env = []
    for i in range(0, n, step):
        seg = data[i * ch:(i + step) * ch:ch]
        if not seg:
            break
        env.append(math.sqrt(sum(x * x for x in seg) / len(seg)) / 32768)
    peak = max(env) or 1
    return [round(min(1, e / peak * 1.4), 3) for e in env]


async def main(inp, outdir):
    cfg = json.load(open(inp, encoding='utf-8'))
    voice, rate, pitch = cfg.get('voice', 'es-ES-AlvaroNeural'), cfg.get('rate', '+12%'), cfg.get('pitch', '+0Hz')
    os.makedirs(outdir, exist_ok=True)
    timing = {}
    for sc in cfg['scenes']:
        sid = sc['id']
        parts, words, t0 = [], [], 0.0
        for j, p in enumerate(sc['vo']):
            mp3, raw, wav = f'{outdir}/{sid}-{j}.mp3', f'{outdir}/{sid}-{j}-raw.wav', f'{outdir}/{sid}-{j}.wav'
            ws = await say(p['t'], voice, p.get('rate', rate), p.get('pitch', pitch), mp3)
            ff('-i', mp3, '-ar', '44100', '-ac', '2', raw)
            lead = lead_silence(raw)
            trim = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
            ff('-i', raw, '-af', trim, '-ar', '44100', '-ac', '2', wav)
            d = dur(wav)
            for w in ws:
                words.append({'w': w['w'], 't': round(max(0, t0 + w['t'] - lead), 3), 'd': round(w['d'], 3)})
            parts.append(wav)
            t0 += d
            if j < len(sc['vo']) - 1:
                gap = f'{outdir}/{sid}-{j}-gap.wav'
                g = p.get('pause', 0.18)
                ff('-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100', '-t', str(g), gap)
                parts.append(gap)
                t0 += g
        lst = f'{outdir}/{sid}.txt'
        open(lst, 'w').write(''.join(f"file '{os.path.abspath(x)}'\n" for x in parts))
        ff('-f', 'concat', '-safe', '0', '-i', lst, '-c', 'pcm_s16le', f'{outdir}/{sid}.wav')
        timing[sid] = {'dur': round(dur(f'{outdir}/{sid}.wav'), 3), 'words': words, 'env': envelope(f'{outdir}/{sid}.wav')}
        print(sid, timing[sid]['dur'], len(words), file=sys.stderr)
    json.dump(timing, open(f'{outdir}/timing.json', 'w'), ensure_ascii=False)


asyncio.run(main(sys.argv[1], sys.argv[2]))
