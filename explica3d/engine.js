// Motor 3D de vídeo: escenas three.js + capa 2D (subtítulos, tarjetas). Todo es función pura de t.
import * as THREE from 'three';
export { THREE };

export const W = 1080, H = 1920;
const glc = document.getElementById('gl');
export const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const out = document.getElementById('out');
export const ctx = out.getContext('2d');

// ── utilidades ──
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const eio = (k) => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
export const eo = (k) => 1 - Math.pow(1 - clamp(k), 3);
export const back = (k) => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
export const P = (t, a, d = .4) => clamp((t - a) / d);
// semilla fija → mismo "azar" en cada fotograma
export function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ── materiales y piezas ──
const mcache = {};
export function mat(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (!mcache[k]) mcache[k] = new THREE.MeshStandardMaterial({ color, roughness: .82, metalness: 0, flatShading: true, ...o });
  return mcache[k];
}
export function mesh(geo, m, x = 0, y = 0, z = 0, cast = true) {
  const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o;
}
export function box(parent, w, h, d, color, x, y, z, o = {}) {
  const b = mesh(new THREE.BoxGeometry(w, h, d), typeof color === 'object' ? color : mat(color, o), x, y, z, o.cast !== false);
  parent.add(b); return b;
}
export function cyl(parent, rt, rb, h, color, x, y, z, seg = 10, o = {}) {
  const c = mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof color === 'object' ? color : mat(color, o), x, y, z, o.cast !== false);
  parent.add(c); return c;
}
export function sphere(parent, r, color, x, y, z, det = 1, o = {}) {
  const s = mesh(new THREE.IcosahedronGeometry(r, det), typeof color === 'object' ? color : mat(color, o), x, y, z, o.cast !== false);
  parent.add(s); return s;
}
// textura con texto/dibujo hecho en canvas
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// sprite blando (humo, brillos)
export const softTex = canvasTex(128, 128, (g, w, h) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.4, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});

// ── personaje low-poly ──
// o: {skin, shirt, pants, shoes, hair:'short'|'long'|'bun'|'curly'|'buzz', hc}
export function person(o = {}) {
  const skin = mat(o.skin || 0xe0ac8a), shirt = mat(o.shirt || 0xc75b3c), pants = mat(o.pants || 0x2b3140), shoes = mat(o.shoes || 0x1d1d1f), hc = mat(o.hc || 0x3a2618);
  const g = new THREE.Group();
  const hip = new THREE.Group(); hip.position.y = .92; g.add(hip);
  const torso = new THREE.Group(); hip.add(torso);
  cyl(torso, .2, .17, .62, shirt, 0, .31, 0, 7);
  sphere(torso, .21, shirt, 0, .6, 0, 1).scale.set(1, .45, .8);
  cyl(torso, .065, .07, .12, skin, 0, .7, 0, 6);
  const head = new THREE.Group(); head.position.y = .86; torso.add(head);
  sphere(head, .16, skin, 0, 0, 0, 1).scale.set(.95, 1.08, 1);
  const eye = mat(0x1a1410, { flatShading: false, roughness: .4 });
  sphere(head, .018, eye, -.055, .02, .145, 1, { cast: false });
  sphere(head, .018, eye, .055, .02, .145, 1, { cast: false });
  const hs = o.hair || 'short';
  if (hs !== 'none') {
    const cap = sphere(head, .172, hc, 0, .035, -.012, 1); cap.scale.set(1, hs === 'buzz' ? .78 : .9, 1.02);
    if (hs === 'buzz') cap.position.y = .045;
  }
  if (hs === 'long') { const l = box(head, .34, .42, .14, hc, 0, -.14, -.1); l.rotation.x = .08; }
  if (hs === 'bob') { const l = box(head, .36, .24, .22, hc, 0, -.06, -.07); }
  if (hs === 'bun') sphere(head, .085, hc, 0, .12, -.15, 1);
  if (hs === 'curly') for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; sphere(head, .075, hc, Math.cos(a) * .14, .07 + Math.sin(i * 1.7) * .03, Math.sin(a) * .12 - .02, 0); }
  if (o.beard) { const b = box(head, .22, .1, .12, hc, 0, -.1, .08); }
  const mkArm = (side) => {
    const sh = new THREE.Group(); sh.position.set(side * .26, .56, 0); torso.add(sh);
    cyl(sh, .06, .055, .32, shirt, 0, -.16, 0, 6);
    const el = new THREE.Group(); el.position.y = -.31; sh.add(el);
    cyl(el, .05, .045, .28, skin, 0, -.14, 0, 6);
    const hand = new THREE.Group(); hand.position.y = -.3; el.add(hand);
    sphere(hand, .055, skin, 0, 0, 0, 0);
    return { sh, el, hand };
  };
  const mkLeg = (side) => {
    const th = new THREE.Group(); th.position.set(side * .1, 0, 0); hip.add(th);
    cyl(th, .085, .075, .46, pants, 0, -.23, 0, 6);
    const kn = new THREE.Group(); kn.position.y = -.45; th.add(kn);
    cyl(kn, .07, .06, .44, pants, 0, -.22, 0, 6);
    box(kn, .11, .08, .22, shoes, 0, -.45, .05);
    return { th, kn };
  };
  const L = mkArm(-1), R = mkArm(1), LL = mkLeg(-1), RL = mkLeg(1);
  g.userData = { hip, torso, head, L, R, LL, RL };
  // brazos caídos por defecto
  L.sh.rotation.z = .12; R.sh.rotation.z = -.12;
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; } });
  return g;
}
// poses: valores en radianes. sit=true dobla piernas (asiento a ~0.48 m)
export function pose(p, q = {}) {
  const u = p.userData;
  const set = (o, k, v) => { if (v !== undefined) o.rotation[k] = v; };
  set(u.L.sh, 'x', q.lax ?? 0); set(u.L.sh, 'z', q.laz ?? .12); set(u.L.el, 'x', q.lex ?? 0);
  set(u.R.sh, 'x', q.rax ?? 0); set(u.R.sh, 'z', q.raz ?? -.12); set(u.R.el, 'x', q.rex ?? 0);
  set(u.head, 'x', q.hx ?? 0); set(u.head, 'y', q.hy ?? 0); set(u.head, 'z', q.hz ?? 0);
  set(u.torso, 'z', q.tz ?? 0); set(u.torso, 'x', q.tx ?? 0);
  if (q.sit) {
    u.hip.position.y = .5; u.LL.th.rotation.x = -1.5; u.RL.th.rotation.x = -1.45; u.LL.kn.rotation.x = 1.5; u.RL.kn.rotation.x = 1.45;
  } else {
    u.hip.position.y = .92 + (q.bob || 0); u.LL.th.rotation.x = q.llx ?? 0; u.RL.th.rotation.x = q.rlx ?? 0; u.LL.kn.rotation.x = q.lkx ?? 0; u.RL.kn.rotation.x = q.rkx ?? 0;
  }
}
// posición en mundo de un objeto (para humo, tarjetas...)
const _v = new THREE.Vector3();
export function wpos(o, x = 0, y = 0, z = 0) { o.updateWorldMatrix(true, false); return _v.set(x, y, z).applyMatrix4(o.matrixWorld).clone(); }
// mundo → pantalla (px)
export function toScreen(v, cam) { const p = v.clone().project(cam); return { x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * H, z: p.z }; }

// humo sin estado: n sprites cuyo ciclo depende solo de t
export function smoke(scene, n = 14, color = 0xd8d4cc) {
  const sp = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.SpriteMaterial({ map: softTex, color, transparent: true, depthWrite: false, opacity: 0 });
    const s = new THREE.Sprite(m); scene.add(s); sp.push(s);
  }
  return (t, origin, { rate = .35, rise = 1.3, spread = .35, op = .35, on = 1 } = {}) => {
    sp.forEach((s, i) => {
      const a = ((t * rate + i / n) % 1);
      const r = rng(i * 77 + 3);
      const sx = (r() - .5) * spread, sz = (r() - .5) * spread;
      s.position.set(origin.x + sx * a + Math.sin(t * 1.3 + i) * .08 * a, origin.y + a * rise, origin.z + sz * a);
      const sc = .08 + a * .55; s.scale.set(sc, sc, sc);
      s.material.opacity = on * op * Math.sin(Math.PI * a) * (1 - a * .4);
    });
  };
}

// ── capa 2D ──
export function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
// tarjeta con icono dibujado + texto
export function card(g, x, y, text, { icon, a = 1, s = 1, bg = 'rgba(250,247,242,.96)', fg = '#1F1B16', ic = '#C75B3C', fs = 34, sub } = {}) {
  if (a <= 0) return;
  x = clamp(x, 230, W - 230); y = Math.max(y, 500);
  g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s);
  g.font = `600 ${fs}px Inter`; const tw = g.measureText(text).width;
  let sw = 0; if (sub) { g.font = `500 ${fs * .7}px Inter`; sw = g.measureText(sub).width; }
  const iw = icon ? fs * 1.5 : 0, w = Math.max(tw, sw) + iw + fs * 1.3, h = sub ? fs * 2.45 : fs * 1.85;
  g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 24; g.shadowOffsetY = 8;
  g.fillStyle = bg; rr(g, -w / 2, -h / 2, w, h, h / 2 > 30 ? 30 : h / 2); g.fill();
  g.shadowColor = 'transparent';
  if (icon) drawIcon(g, icon, -w / 2 + fs * .65 + fs * .5, 0, fs * .9, ic);
  g.fillStyle = fg; g.textBaseline = 'middle'; g.textAlign = 'left';
  g.font = `600 ${fs}px Inter`; g.fillText(text, -w / 2 + fs * .65 + iw, sub ? -fs * .42 : 1);
  if (sub) { g.font = `500 ${fs * .7}px Inter`; g.fillStyle = '#6b6259'; g.fillText(sub, -w / 2 + fs * .65 + iw, fs * .55); }
  g.restore();
}
// iconos de línea simples
export function drawIcon(g, k, x, y, s, col) {
  g.save(); g.translate(x, y); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = s * .11; g.lineCap = 'round'; g.lineJoin = 'round';
  const u = s / 2;
  g.beginPath();
  if (k === 'sun') { g.arc(0, 0, u * .45, 0, 7); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.moveTo(Math.cos(a) * u * .7, Math.sin(a) * u * .7); g.lineTo(Math.cos(a) * u * .95, Math.sin(a) * u * .95); } g.stroke(); }
  else if (k === 'nocig') { g.rect(-u * .8, -u * .12, u * 1.4, u * .28); g.moveTo(u * .75, -u * .12); g.lineTo(u * .75, u * .16); g.stroke(); g.beginPath(); g.arc(0, 0, u * .95, 0, 7); g.moveTo(-u * .67, -u * .67); g.lineTo(u * .67, u * .67); g.stroke(); }
  else if (k === 'cig') { g.rect(-u * .8, -u * .12, u * 1.4, u * .28); g.moveTo(u * .75, -u * .12); g.lineTo(u * .75, u * .16); g.stroke(); }
  else if (k === 'paw') { g.arc(0, u * .25, u * .38, 0, 7); g.fill(); [[-.55, -.25], [-.2, -.6], [.2, -.6], [.55, -.25]].forEach(([a, b]) => { g.beginPath(); g.arc(a * u, b * u, u * .17, 0, 7); g.fill(); }); }
  else if (k === 'moon') { g.arc(0, 0, u * .8, .9, 5.4); g.arc(u * .35, -u * .2, u * .6, 4.6, 1.5, true); g.fill(); }
  else if (k === 'camera') { rr(g, -u * .9, -u * .55, u * 1.8, u * 1.2, u * .2); g.stroke(); g.beginPath(); g.arc(0, u * .05, u * .35, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-u * .35, -u * .55); g.lineTo(-u * .2, -u * .8); g.lineTo(u * .2, -u * .8); g.lineTo(u * .35, -u * .55); g.stroke(); }
  else if (k === 'ruler') { g.rect(-u * .9, -u * .35, u * 1.8, u * .7); g.stroke(); for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * u * .35, -u * .35); g.lineTo(i * u * .35, i % 2 ? -u * .05 : u * .1); g.stroke(); } }
  else if (k === 'euro') { g.arc(u * .1, 0, u * .7, .8, 5.5); g.stroke(); g.beginPath(); g.moveTo(-u * .85, -u * .15); g.lineTo(u * .2, -u * .15); g.moveTo(-u * .85, u * .2); g.lineTo(u * .1, u * .2); g.stroke(); }
  else if (k === 'music') { g.moveTo(-u * .3, u * .5); g.lineTo(-u * .3, -u * .7); g.lineTo(u * .6, -u * .9); g.lineTo(u * .6, u * .3); g.stroke(); g.beginPath(); g.arc(-u * .5, u * .55, u * .22, 0, 7); g.fill(); g.beginPath(); g.arc(u * .4, u * .35, u * .22, 0, 7); g.fill(); }
  else if (k === 'heart') { g.moveTo(0, u * .8); g.bezierCurveTo(-u * 1.2, -u * .1, -u * .5, -u * 1, 0, -u * .35); g.bezierCurveTo(u * .5, -u * 1, u * 1.2, -u * .1, 0, u * .8); g.fill(); }
  else if (k === 'grad') { g.moveTo(-u, -u * .25); g.lineTo(0, -u * .7); g.lineTo(u, -u * .25); g.lineTo(0, u * .2); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-u * .55, 0); g.lineTo(-u * .55, u * .45); g.quadraticCurveTo(0, u * .8, u * .55, u * .45); g.lineTo(u * .55, 0); g.stroke(); }
  else if (k === 'brief') { rr(g, -u * .9, -u * .4, u * 1.8, u * 1.2, u * .2); g.stroke(); g.beginPath(); rr(g, -u * .35, -u * .75, u * .7, u * .35, u * .1); g.stroke(); g.beginPath(); g.moveTo(-u * .9, u * .15); g.lineTo(u * .9, u * .15); g.stroke(); }
  else if (k === 'cake') { g.rect(-u * .75, -u * .1, u * 1.5, u * .8); g.stroke(); g.beginPath(); g.moveTo(0, -u * .25); g.lineTo(0, -u * .6); g.stroke(); g.beginPath(); g.arc(0, -u * .75, u * .12, 0, 7); g.fill(); }
  else if (k === 'clock') { g.arc(0, 0, u * .85, 0, 7); g.stroke(); g.beginPath(); g.moveTo(0, -u * .5); g.lineTo(0, 0); g.lineTo(u * .4, u * .2); g.stroke(); }
  else if (k === 'key') { g.arc(-u * .4, 0, u * .38, 0, 7); g.stroke(); g.beginPath(); g.moveTo(0, 0); g.lineTo(u * .9, 0); g.moveTo(u * .6, 0); g.lineTo(u * .6, u * .35); g.moveTo(u * .85, 0); g.lineTo(u * .85, u * .3); g.stroke(); }
  else if (k === 'check') { g.moveTo(-u * .6, 0); g.lineTo(-u * .15, u * .45); g.lineTo(u * .65, -u * .45); g.stroke(); }
  g.restore();
}
// anillo de compatibilidad
export function ring(g, x, y, pct, { a = 1, s = 1, r = 62, k = 1 } = {}) {
  if (a <= 0) return;
  x = clamp(x, 110, W - 110); y = Math.max(y, 500);
  const col = pct >= 80 ? '#5E8C4A' : pct >= 60 ? '#D4A24C' : '#C75B3C';
  g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s);
  g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 22; g.shadowOffsetY = 6;
  g.fillStyle = 'rgba(250,247,242,.97)'; g.beginPath(); g.arc(0, 0, r + 14, 0, 7); g.fill(); g.shadowColor = 'transparent';
  g.lineWidth = 12; g.strokeStyle = '#eadfce'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke();
  g.strokeStyle = col; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct / 100 * k); g.stroke();
  g.fillStyle = '#1F1B16'; g.font = `600 ${r * .62}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(Math.round(pct * k) + '%', 0, 2);
  g.restore();
}

// ── línea de tiempo, voz y subtítulos ──
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
export function buildTimeline(SC, TIMING, GUION) {
  let t0 = 0; const list = [];
  for (const s of SC) {
    const tm = TIMING[s.id]; const pre = s.pre ?? .3, post = s.post ?? .45;
    const g = GUION.scenes.find((x) => x.id === s.id);
    // palabras por frase (para cortar subtítulos por frase)
    const words = tm.words.map((w) => ({ ...w, t: w.t + pre }));
    let k = 0; const parts = [];
    g.vo.forEach((p) => { const n = p.t.split(/\s+/).filter((x) => norm(x)).length; parts.push(words.slice(k, k + n)); k += n; });
    if (k < words.length) parts[parts.length - 1].push(...words.slice(k));
    // fusiones (p. ej. "Vive Conmigo punto es" → "vive-conmigo.es")
    const merged = parts.map((ws) => {
      const o = [];
      for (let i = 0; i < ws.length; i++) {
        const m = (s.merge || []).find(([a, b]) => norm(ws[i].w) === norm(a) && ws.slice(i).some((x) => norm(x.w) === norm(b)));
        if (m) { const j = i + ws.slice(i).findIndex((x) => norm(x.w) === norm(m[1])); o.push({ w: m[2], t: ws[i].t, d: ws[j].t + ws[j].d - ws[i].t, bold: true }); i = j; }
        else o.push(ws[i]);
      }
      return o;
    });
    // trozos de ≤4 palabras, equilibrados
    const chunks = [];
    merged.forEach((ws) => {
      const n = Math.ceil(ws.length / 4), per = Math.ceil(ws.length / n);
      for (let i = 0; i < ws.length; i += per) chunks.push(ws.slice(i, i + per));
    });
    const dur = pre + tm.dur + post;
    list.push({ ...s, start: t0, dur, pre, words, chunks, voDur: tm.dur });
    t0 += dur;
  }
  return { list, total: t0 };
}
export function cueFn(sc) {
  return (w, n = 1, off = 0) => {
    if (typeof w === 'number') return w;
    let c = 0;
    for (const x of sc.words) if (norm(x.w) === norm(w) && ++c === n) return x.t + off;
    console.error('cue no encontrada: ' + w + ' en ' + sc.id); return 0;
  };
}
export function captions(g, sc, t, { y = 330, fs = 64, light = false } = {}) {
  if (sc.noCaps) return;
  const ch = sc.chunks;
  let ci = -1;
  for (let i = 0; i < ch.length; i++) if (t >= ch[i][0].t - .06) ci = i;
  if (ci < 0) return;
  const c = ch[ci], last = c[c.length - 1];
  const next = ch[ci + 1];
  if (!next && t > last.t + last.d + .7) return;
  const fade = clamp((t - (c[0].t - .06)) / .12);
  g.save(); g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  // medir
  const sp = fs * .28, parts = c.map((w) => {
    const cur = t >= w.t && (t < w.t + w.d + .12 || w === last);
    const said = t >= w.t;
    g.font = `${cur || w.bold ? 600 : 400} ${fs}px Inter`;
    return { w, cur, said, wd: g.measureText(w.w).width };
  });
  const tw = parts.reduce((a, p) => a + p.wd, 0) + sp * (parts.length - 1);
  // si no cabe, dos líneas
  const lines = tw > 940 ? [parts.slice(0, Math.ceil(parts.length / 2)), parts.slice(Math.ceil(parts.length / 2))] : [parts];
  lines.forEach((ln, li) => {
    const lw = ln.reduce((a, p) => a + p.wd, 0) + sp * (ln.length - 1);
    let x = (W - lw) / 2; const yy = y + li * fs * 1.22 - (lines.length - 1) * fs * .61;
    ln.forEach((p) => {
      g.font = `${p.cur || p.w.bold ? 600 : 400} ${fs}px Inter`;
      if (light) { g.shadowColor = 'rgba(255,250,242,.9)'; g.shadowBlur = 16; g.shadowOffsetY = 0;
        g.fillStyle = p.cur ? `rgba(199,91,60,${fade})` : p.said ? `rgba(31,27,22,${.9 * fade})` : `rgba(31,27,22,${.28 * fade})`; }
      else { g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 18; g.shadowOffsetY = 3;
      g.fillStyle = p.cur ? `rgba(255,255,255,${fade})` : p.said ? `rgba(222,222,222,${.82 * fade})` : `rgba(222,222,222,${.3 * fade})`; }
      g.fillText(p.w.w, x, yy); x += p.wd + sp;
    });
  });
  g.restore();
}

// ficha de compañero: rows = [{icon, text, a}] que aparecen poco a poco
export function profileCard(g, x, y, { name, color = '#C75B3C', rows = [], a = 1, s = 1, w = 400 } = {}) {
  if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s);
  const rh = 50, h = 82 + rows.reduce((acc, r) => acc + rh * eo(r.a), 0) + 14;
  g.shadowColor = 'rgba(80,50,20,.22)'; g.shadowBlur = 30; g.shadowOffsetY = 10;
  g.fillStyle = '#FFFDF9'; rr(g, 0, -h / 2, w, h, 26); g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = color; g.beginPath(); g.arc(46, -h / 2 + 44, 24, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.font = '600 26px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name[0], 46, -h / 2 + 45);
  g.textAlign = 'left'; g.fillStyle = '#1F1B16'; g.font = '600 34px Inter'; g.fillText(name, 84, -h / 2 + 45);
  let yy = -h / 2 + 82 + rh / 2 - 4;
  rows.forEach((r) => {
    if (r.a <= 0) return;
    g.save(); g.globalAlpha = a * clamp(r.a * 1.5); g.translate((1 - eo(r.a)) * 30, 0);
    g.fillStyle = r.bg || '#F3EBDF'; rr(g, 22, yy - 20, w - 44, 40, 20); g.fill();
    drawIcon(g, r.icon, 50, yy, 26, r.ic || '#C75B3C');
    g.fillStyle = '#1F1B16'; g.font = '500 27px Inter'; g.textBaseline = 'middle'; g.fillText(r.text, 76, yy + 1);
    g.restore();
    yy += rh * eo(r.a);
  });
  g.restore();
  return h;
}
