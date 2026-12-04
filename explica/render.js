// Vídeo explicativo animado (personajes + subtítulos karaoke).
// Uso: node render.js <vo_dir> <salida.mp4> [--probe 1.2,5,9]  |  [--music id]
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const [voDir, out] = args;
const flag = args[2];
const fps = 30;
const timing = JSON.parse(fs.readFileSync(path.join(voDir, 'timing.json'), 'utf8'));
const music = (args.includes('--music') && args[args.indexOf('--music') + 1]) || 'loyalty-frea-go-to-the-picnic';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('console', (m) => { if (m.type() === 'warning' || m.type() === 'error') console.log('[page]', m.text()); });
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.addInitScript((tm) => { window.TIMING = tm; }, timing);
  await page.goto('file://' + path.resolve(__dirname, 'engine.html'));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const info = await page.evaluate(() => ({ dur: window.DURATION, vo: window.VO, sfx: window.SFX }));
  console.log('duración', info.dur.toFixed(2));

  if (flag === '--probe') {
    for (const t of args[3].split(',').map(Number)) {
      await page.evaluate((x) => window.render(x), t);
      await page.screenshot({ path: `${out}-${t}.jpg`, type: 'jpeg', quality: 85 });
    }
    await browser.close();
    return;
  }

  // ── audio: voz + efectos (numpy) y música con ducking ──
  const tmp = path.join(voDir, 'mix');
  fs.mkdirSync(tmp, { recursive: true });
  fs.writeFileSync(path.join(tmp, 'plan.json'), JSON.stringify({ dur: info.dur, vo: info.vo.map((v) => ({ file: path.join(voDir, v.id + '.wav'), at: v.at })), sfx: info.sfx }));
  execFileSync('python3', [path.join(__dirname, 'mix.py'), path.join(tmp, 'plan.json'), tmp], { stdio: 'inherit' });

  const total = Math.round(info.dur * fps);
  const mfile = path.resolve(__dirname, '../assets/music', music + '.mp3');
  const cat = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../assets/music/catalog.json'), 'utf8'));
  const ms = (cat.find((c) => c.id === music) || {}).clipStart || 0;
  const fo = (info.dur - 1.6).toFixed(2);
  const tmpOut = out.replace(/\.mp4$/, '.part.mp4');
  const ff = spawn('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-i', mfile,
    '-i', path.join(tmp, 'vo.wav'), '-i', path.join(tmp, 'sfx.wav'), '-i', mfile,
    '-filter_complex',
    `[1:a][4:a]acrossfade=d=2.5:c1=tri:c2=tri,volume=0.42,afade=t=in:d=0.4,afade=t=out:st=${fo}:d=1.6[mus];[2:a]volume=1.8,asplit[va][vb];` +
    `[mus][va]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[duck];` +
    `[3:a]volume=0.55[fx];[duck][vb][fx]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.95[aout]`,
    '-map', '0:v', '-map', '[aout]',
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '160k', '-t', (total / fps).toFixed(3), '-movflags', '+faststart', tmpOut,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let i = 0; i < total; i++) {
    await page.evaluate((x) => window.render(x), i / fps);
    const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (i % 300 === 0) console.log(`frame ${i}/${total} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  const code = await new Promise((r) => ff.on('close', r));
  if (code !== 0) { console.log('ffmpeg falló', code); process.exit(1); }
  fs.renameSync(tmpOut, out);
  console.log('ok', out, info.dur.toFixed(1) + 's');
  await browser.close();
})();
