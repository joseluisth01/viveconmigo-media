// Vídeo 3D de Vive Conmigo (three.js en Chromium con SwiftShader).
//   node explica3d/render.js <slug> --probe 1,5,9   → fotogramas + hoja explica3d/out/<slug>-sheet.jpg (MÍRALA)
//   node explica3d/render.js <slug> --cover         → explica3d/out/<slug>-cover.jpg (fotograma cover_ms)
//   node explica3d/render.js <slug> [--only escena] → videos/<slug>.mp4 + -cover.jpg + .json
// Lee explica3d/videos/<slug>/guion.json y main.js. La voz se genera sola (explica/tts_words.py) en explica3d/videos/<slug>/vo/.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2), slug = args[0], opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
if (!slug) { console.log('uso: node explica3d/render.js <slug> [--probe t1,t2] [--cover] [--only escena]'); process.exit(1); }
const D = __dirname, ROOT = path.resolve(D, '..'), VD = path.join(D, 'videos', slug), fps = 30;
const gpath = path.join(VD, 'guion.json'), GUION = JSON.parse(fs.readFileSync(gpath, 'utf8'));
const voDir = path.join(VD, 'vo'), tj = path.join(voDir, 'timing.json');
if (!fs.existsSync(tj) || fs.statSync(tj).mtimeMs < fs.statSync(gpath).mtimeMs) execFileSync('python3', [path.join(ROOT, 'explica/tts_words.py'), gpath, voDir], { stdio: 'inherit' });
const TIMING = JSON.parse(fs.readFileSync(tj, 'utf8'));
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.addInitScript(([a, g]) => { window.TIMING = a; window.GUION = g; }, [TIMING, GUION]);
  await p.goto('file://' + path.join(D, 'index.html') + '?v=' + encodeURIComponent(slug));
  await p.waitForFunction(() => window.READY, null, { timeout: 60000 }).catch(() => {});
  await p.evaluate(async () => { for (const f of ['400 64px Inter', '500 30px Inter', '600 64px Inter', '500 64px Fraunces', 'italic 400 64px Fraunces']) await document.fonts.load(f); await document.fonts.ready; });
  await p.waitForTimeout(400);
  const info = await p.evaluate(() => ({ dur: window.DURATION, sc: window.SCENE_TIMES, vo: window.VO, sfx: window.SFX }));
  if (errs.length) console.log('ERRORES EN LA PÁGINA:\n  ' + [...new Set(errs)].slice(0, 8).join('\n  '));
  if (!info.dur) { await b.close(); process.exit(1); }
  console.log('duración', info.dur.toFixed(2), 's'); info.sc.forEach((s) => console.log(' ', s.id.padEnd(12), s.start.toFixed(2), '→', s.end.toFixed(2)));
  const grab = async (t, q = .92) => Buffer.from((await p.evaluate(([x, qq]) => window.frame(x, qq), [t, q])).split(',')[1], 'base64');
  const OUT = path.join(D, 'out'); fs.mkdirSync(OUT, { recursive: true });
  const coverMs = GUION.cover_ms ?? 2000;
  if (args.includes('--cover')) { const f = path.join(OUT, `${slug}-cover.jpg`); fs.writeFileSync(f, await grab(coverMs / 1000, .9)); console.log('portada:', f); await b.close(); return; }
  if (opt('--probe')) {
    const ts = opt('--probe').split(',').map(Number), files = [];
    for (const t of ts) { const f = path.join(OUT, `${slug}-p-${t}.jpg`); fs.writeFileSync(f, await grab(t, .85)); files.push(f); }
    const sheet = path.join(OUT, `${slug}-sheet.jpg`);
    execFileSync('python3', ['-c', `
import sys
from PIL import Image, ImageDraw
fs=sys.argv[2:]; n=len(fs); cols=min(4,n); rows=(n+cols-1)//cols
S=Image.new('RGB',(cols*370,rows*660),'white'); d=ImageDraw.Draw(S)
for i,f in enumerate(fs):
  im=Image.open(f).resize((360,640)); x,y=(i%cols)*370,(i//cols)*660; S.paste(im,(x,y)); d.text((x+6,y+644),f.split('-p-')[-1][:-4]+' s',fill='black')
S.save(sys.argv[1],quality=85)`, sheet, ...files]);
    console.log('hoja:', sheet); await b.close(); return;
  }
  // una pieza por escena (para repetir solo una con --only), luego concat + audio
  const only = opt('--only'), sdir = path.join(OUT, slug + '-scenes'); fs.mkdirSync(sdir, { recursive: true });
  const t0 = Date.now();
  for (const s of info.sc) {
    const fn = path.join(sdir, s.id + '.mp4');
    if (only && only !== s.id && fs.existsSync(fn)) continue;
    const part = path.join(sdir, s.id + '.part.mp4');
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(fps), part], { stdio: ['pipe', 'inherit', 'inherit'] });
    let done = false; ff.on('close', () => { done = true; });
    for (let i = Math.round(s.start * fps); i < Math.round(s.end * fps); i++) {
      if (done) { console.log('ERROR: ffmpeg se ha parado'); process.exit(1); }
      const buf = await grab(i / fps);
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); const code = await new Promise((r) => (done ? r(ff.exitCode) : ff.on('close', r)));
    if (code !== 0) { console.log('ERROR: ffmpeg falló'); process.exit(1); }
    fs.renameSync(part, fn); console.log(s.id, 'ok', ((Date.now() - t0) / 1000).toFixed(0) + ' s');
  }
  const coverFile = path.join(ROOT, 'videos', slug + '-cover.jpg');
  fs.writeFileSync(coverFile, await grab(coverMs / 1000, .9));
  await b.close();
  const mixDir = path.join(sdir, 'mix'); fs.mkdirSync(mixDir, { recursive: true });
  fs.writeFileSync(path.join(mixDir, 'plan.json'), JSON.stringify({ dur: info.dur, vo: info.vo.map((v) => ({ file: path.join(voDir, v.id + '.wav'), at: v.at })), sfx: info.sfx }));
  execFileSync('python3', [path.join(ROOT, 'explica/mix.py'), path.join(mixDir, 'plan.json'), mixDir], { stdio: 'inherit' });
  fs.writeFileSync(path.join(sdir, 'list.txt'), info.sc.map((s) => `file '${path.join(sdir, s.id + '.mp4')}'`).join('\n'));
  const music = GUION.music || 'loyalty-frea-go-to-the-picnic', M = path.join(ROOT, 'assets/music', music + '.mp3');
  if (!fs.existsSync(M)) { console.log(`ERROR: no existe la música "${music}"`); process.exit(1); }
  const out = path.join(ROOT, 'videos', slug + '.mp4'), part = out.replace(/\.mp4$/, '.part.mp4'), fo = (info.dur - 1.8).toFixed(2);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(sdir, 'list.txt'), '-i', M, '-i', path.join(mixDir, 'vo.wav'), '-i', path.join(mixDir, 'sfx.wav'), '-i', M,
    '-filter_complex', `[1:a][4:a]acrossfade=d=2.5:c1=tri:c2=tri,volume=${GUION.musicVolume ?? .4},afade=t=in:d=0.3,afade=t=out:st=${fo}:d=1.8[mus];[2:a]highpass=f=90,equalizer=f=3000:t=q:w=1:g=3,volume=1.8,asplit[va][vb];[mus][va]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[duck];[3:a]volume=0.5[fx];[duck][vb][fx]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=44100[aout]`,
    '-map', '0:v', '-map', '[aout]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-t', info.dur.toFixed(3), '-movflags', '+faststart', part], { stdio: 'inherit' });
  fs.renameSync(part, out);
  fs.writeFileSync(out.replace(/\.mp4$/, '.json'), JSON.stringify({ slug, engine: 'explica3d', duration: +info.dur.toFixed(2), coverOffsetMs: coverMs, voice: GUION.voice, music }, null, 1));
  console.log(`ok ${out} · ${info.dur.toFixed(1)} s · ${(fs.statSync(out).size / 1048576).toFixed(1)} MB · portada ${coverMs} ms`);
})();
