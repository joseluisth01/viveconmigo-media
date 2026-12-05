// Vídeo animado de Vive Conmigo (personajes + subtítulos karaoke + voz + música + efectos).
//   node explica/render.js <slug> --probe 1.2,5,9     → fotogramas sueltos + hoja de contacto (explica/out/<slug>-sheet.jpg) para MIRARLOS
//   node explica/render.js <slug> --cover             → solo la portada (explica/out/<slug>-cover.jpg)
//   node explica/render.js <slug>                     → videos/<slug>.mp4 + videos/<slug>-cover.jpg + videos/<slug>.json
// Lee explica/videos/<slug>.json (guion y voz) y explica/videos/<slug>.js (escenas). La voz se genera sola la primera vez
// (y otra vez si cambias el guion) en explica/vo/<slug>/.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const slug = args[0];
if (!slug) { console.log('uso: node explica/render.js <slug> [--probe t1,t2,...]'); process.exit(1); }
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
const D = __dirname, ROOT = path.resolve(D, '..');
const gpath = path.join(D, 'videos', slug + '.json');
const guion = JSON.parse(fs.readFileSync(gpath, 'utf8'));
const voDir = path.join(D, 'vo', slug);
const fps = 30;

function ensureVoice() {
  const tj = path.join(voDir, 'timing.json');
  const fresh = fs.existsSync(tj) && fs.statSync(tj).mtimeMs > fs.statSync(gpath).mtimeMs;
  if (!fresh) execFileSync('python3', [path.join(D, 'tts_words.py'), gpath, voDir], { stdio: 'inherit' });
  return JSON.parse(fs.readFileSync(tj, 'utf8'));
}

(async () => {
  const timing = ensureVoice();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.addInitScript((tm) => { window.TIMING = tm; }, timing);
  await page.goto('file://' + path.join(D, 'engine.html') + '?v=' + encodeURIComponent(slug));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const info = await page.evaluate(() => ({ dur: window.DURATION, vo: window.VO, sfx: window.SFX, scenes: window.SCENE_TIMES, missing: window.MISSING }));
  if (errs.length || !info.dur) { console.log('ERROR en la página:', errs.join(' | ')); process.exit(1); }
  console.log('duración', info.dur.toFixed(2), 's');
  info.scenes.forEach((s) => console.log(`  ${s.id.padEnd(14)} ${s.start.toFixed(2)} → ${s.end.toFixed(2)}`));
  if (info.missing.length) console.log('AVISOS:\n  ' + [...new Set(info.missing)].join('\n  '));

  const outDir = path.join(D, 'out');
  fs.mkdirSync(outDir, { recursive: true });
  if (args.includes('--cover')) { // solo la portada (fotograma de cover_ms, sin parpadeo) para mirarla
    const ms = guion.cover_ms != null ? guion.cover_ms : 1800;
    await page.evaluate((x) => { window.NO_BLINK = true; window.render(x); }, ms / 1000);
    const f = path.join(outDir, `${slug}-cover.jpg`);
    await page.screenshot({ path: f, type: 'jpeg', quality: 90 });
    console.log('portada:', f, '(' + ms + ' ms)');
    await browser.close();
    return;
  }
  if (opt('--probe')) {
    const ts = opt('--probe').split(',').map(Number);
    const files = [];
    for (const t of ts) {
      await page.evaluate((x) => window.render(x), t);
      const f = path.join(outDir, `${slug}-p-${t}.jpg`);
      await page.screenshot({ path: f, type: 'jpeg', quality: 85 });
      files.push(f);
    }
    const sheet = path.join(outDir, `${slug}-sheet.jpg`);
    execFileSync('python3', ['-c', `
import sys
from PIL import Image, ImageDraw
fs=sys.argv[2:]; n=len(fs); cols=min(3,n); rows=(n+cols-1)//cols
S=Image.new('RGB',(cols*370,rows*660),'white'); d=ImageDraw.Draw(S)
for i,f in enumerate(fs):
  im=Image.open(f).resize((360,640)); x,y=(i%cols)*370,(i//cols)*660; S.paste(im,(x,y)); d.text((x+6,y+644),f.split('-p-')[-1][:-4]+' s',fill='black')
S.save(sys.argv[1],quality=85)`, sheet, ...files]);
    console.log('hoja:', sheet);
    await browser.close();
    return;
  }

  // ── audio: voz + efectos (mix.py) y música en bucle con ducking ──
  const tmp = path.join(voDir, 'mix');
  fs.mkdirSync(tmp, { recursive: true });
  fs.writeFileSync(path.join(tmp, 'plan.json'), JSON.stringify({ dur: info.dur, vo: info.vo.map((v) => ({ file: path.join(voDir, v.id + '.wav'), at: v.at })), sfx: info.sfx }));
  execFileSync('python3', [path.join(D, 'mix.py'), path.join(tmp, 'plan.json'), tmp], { stdio: 'inherit' });
  const music = opt('--music') || guion.music || 'loyalty-frea-go-to-the-picnic';
  const mfile = path.join(ROOT, 'assets/music', music + '.mp3');
  if (!fs.existsSync(mfile)) { console.log(`ERROR: no existe la música "${music}" (usa un id de assets/music/catalog.json)`); await browser.close(); process.exit(1); }
  const total = Math.round(info.dur * fps);
  const fo = (info.dur - 1.6).toFixed(2);
  const out = path.join(ROOT, 'videos', slug + '.mp4');
  const part = out.replace(/\.mp4$/, '.part.mp4');
  const ff = spawn('ffmpeg', [
    '-y', '-loglevel', 'error', '-nostdin',
    '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-i', mfile, '-i', path.join(tmp, 'vo.wav'), '-i', path.join(tmp, 'sfx.wav'), '-i', mfile,
    '-filter_complex',
    `[1:a][4:a]acrossfade=d=2.5:c1=tri:c2=tri,volume=0.42,afade=t=in:d=0.4,afade=t=out:st=${fo}:d=1.6[mus];` +
    `[2:a]highpass=f=90,equalizer=f=3000:t=q:w=1:g=3,volume=1.8,asplit[va][vb];` +
    `[mus][va]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[duck];` +
    `[3:a]volume=0.55[fx];[duck][vb][fx]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=44100[aout]`,
    '-map', '0:v', '-map', '[aout]',
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '160k', '-t', (total / fps).toFixed(3), '-movflags', '+faststart', part,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });
  let ffDone = false; ff.on('close', () => { ffDone = true; });
  const t0 = Date.now();
  for (let i = 0; i < total; i++) {
    if (ffDone) { console.log('ERROR: ffmpeg se ha parado antes de tiempo (mira el mensaje de arriba)'); process.exit(1); }
    await page.evaluate((x) => window.render(x), i / fps);
    const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise((r) => { ff.stdin.once('drain', r); ff.once('close', r); });
    if (i % 300 === 0) console.log(`fotograma ${i}/${total} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  }
  ff.stdin.end();
  const code = ffDone ? ff.exitCode : await new Promise((r) => ff.on('close', r));
  if (code !== 0) { console.log('ffmpeg falló', code); process.exit(1); }
  fs.renameSync(part, out);
  // portada: se dibuja el fotograma de guion.cover_ms con los ojos abiertos (sin parpadeo)
  const coverMs = guion.cover_ms != null ? guion.cover_ms : 1800;
  await page.evaluate((x) => { window.NO_BLINK = true; window.render(x); }, coverMs / 1000);
  await page.screenshot({ path: out.replace(/\.mp4$/, '-cover.jpg'), type: 'jpeg', quality: 90 });
  fs.writeFileSync(out.replace(/\.mp4$/, '.json'), JSON.stringify({ slug, engine: 'explica', duration: +info.dur.toFixed(2), coverOffsetMs: coverMs, voice: guion.voice || 'es-ES-AlvaroNeural', music }, null, 1));
  const mb = (fs.statSync(out).size / 1048576).toFixed(1);
  console.log(`ok ${out} · ${info.dur.toFixed(1)} s · ${mb} MB · portada ${coverMs} ms`);
  await browser.close();
})();
