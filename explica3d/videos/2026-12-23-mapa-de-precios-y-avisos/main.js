import { THREE, W, H, renderer, ctx, clamp, lerp, eio, eo, back, P, mat, mesh, box, cyl, sphere, canvasTex,
  person, pose, wpos, toScreen, rr, card, drawIcon, buildTimeline, cueFn, captions } from '../../engine.js';
import { loadImages, phone3d, cursor3d, tapWave, lens, lensW, mark } from '../../web.js';

// Explica la web: EL MAPA CON PRECIOS (/buscar → «Mapa», «Ubicación aproximada. Toca un precio para verlo.») y el AVISO DE
// BÚSQUEDA GUARDADA («Avisarme de nuevos pisos así»). Móvil gigante con /buscar real en movimiento ↔ maqueta 3D de un barrio
// con chinchetas de precio (dibujada: las capturas del mapa real llevan el fondo desenfocado para que no se lea ninguna ciudad).
const TIMING = window.TIMING, GUION = window.GUION;
renderer.toneMappingExposure = 1.05;
await Promise.all(['500 30px Inter', '600 46px Inter', '700 60px Inter', '400 30px Inter', '500 56px Fraunces', 'italic 400 44px Fraunces'].map((f) => document.fonts.load(f)));
const IMG = await loadImages('assets/web/2026-12-23/', ['movil-lista', 'movil-mapa', 'escritorio-buscar']);
const LISTA = IMG['movil-lista'], MAPA = IMG['movil-mapa'], DESK = IMG['escritorio-buscar'];

const TU = { skin: 0xf0c6a4, shirt: 0x6f9a8d, pants: 0x30343f, hair: 'bun', hc: 0x3a2214 };
const camAt = (cam, p, l) => { cam.position.set(...p); cam.lookAt(...l); };
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const tapK = (t, at) => 1 - Math.abs(clamp((t - at) / .16, -1, 1));
function mkp(s, o) { // a la altura de los ojos: pelo más arriba, ojos grandes y sonrisa
  const p = person(o), hd = p.userData.head, ch = hd.children; s.add(p);
  ch[3].position.y += .062; ch[3].position.z -= .045; ch.slice(4).forEach((m) => { if (o.hair === 'curly' && m.position.z > -.02) { m.position.y += .085; m.position.z -= .045; } });
  [1, 2].forEach((i) => { ch[i].scale.set(1.35, 1.6, 1.1); ch[i].position.set(i === 1 ? -.058 : .058, .012, .15); });
  const sm = mesh(new THREE.TorusGeometry(.045, .009, 5, 10, Math.PI * .8), mat(0x7a3524), 0, -.05, .148, false); sm.rotation.z = Math.PI * 1.1; hd.add(sm);
  return p;
}
function lights(s, z = 7, pos = [-5, 10, 9]) {
  s.add(new THREE.HemisphereLight(0xfffaf2, 0xe0c9ac, 1.5));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.3); sun.position.set(...pos); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -z, right: z, top: z, bottom: -z, near: 1, far: 60 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
}
function plant(s, x, z, sc = 1, pot = 0xc75b3c) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); s.add(g); cyl(g, .3, .22, .5, pot, 0, .25, 0, 9); const lv = []; for (let i = 0; i < 9; i++) { const l = sphere(g, .28, [0x6b8f4f, 0x5a8a4f, 0x7d9f5f][i % 3], Math.cos(i * 2.1) * .26, .75 + (i % 4) * .24, Math.sin(i * 2.1) * .22, 0); l.scale.set(.75, 1.35, .75); lv.push(l); } return (t) => lv.forEach((l, i) => { l.rotation.z = Math.sin(t * 1.3 + i) * .07; }); }
// iconos propios
function bell(g, x, y, s, col, swing = 0) { g.save(); g.translate(x, y); g.rotate(swing); g.fillStyle = col; const u = s / 2; g.beginPath(); g.moveTo(-u * .75, u * .45); g.quadraticCurveTo(-u * .7, -u * .75, 0, -u * .78); g.quadraticCurveTo(u * .7, -u * .75, u * .75, u * .45); g.lineTo(u * .9, u * .6); g.lineTo(-u * .9, u * .6); g.closePath(); g.fill(); g.beginPath(); g.arc(0, u * .75, u * .2, 0, 7); g.fill(); g.beginPath(); g.arc(0, -u * .85, u * .12, 0, 7); g.fill(); g.restore(); }
function pinIco(g, x, y, s, col) { g.save(); g.translate(x, y); g.fillStyle = col; const u = s / 2; g.beginPath(); g.arc(0, -u * .2, u * .6, Math.PI * .85, Math.PI * .15); g.lineTo(0, u * .9); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -u * .2, u * .24, 0, 7); g.fill(); g.restore(); }
function refresh(g, x, y, r, rot, col, a = 1) { if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = r * .22; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, r, .3, Math.PI * 1.75); g.stroke(); const e = Math.PI * 1.75, ex = Math.cos(e) * r, ey = Math.sin(e) * r; g.beginPath(); g.moveTo(ex + r * .45, ey - r * .1); g.lineTo(ex - r * .05, ey - r * .5); g.lineTo(ex - r * .15, ey + r * .3); g.closePath(); g.fill(); g.restore(); }

// ════════ estudio con el móvil gigante ════════
const ST = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xf6ead9);
  const fl = mesh(new THREE.PlaneGeometry(40, 30), mat(0xeed9bb), 0, 0, 4, false); fl.rotation.x = -Math.PI / 2; s.add(fl);
  box(s, 30, 14, .2, 0xf8eedf, 0, 7, -3.6);
  const disc = (r, c, x, y, z) => { const m = mesh(new THREE.CircleGeometry(r, 48), mat(c), x, y, z, false); s.add(m); return m; };
  disc(3.1, 0xdfe6cf, 0, 3.0, -3.45); const d2 = disc(.75, 0xf3cdb6, 2.6, 5.7, -3.42), d3 = disc(.5, 0xe6d3a0, -2.7, 5.1, -3.42);
  // ventana redonda y estantería
  box(s, 2.2, .1, .5, 0xa07850, -3.3, 3.2, -3.3); [0xc75b3c, 0x6b7a4f, 0xd4a24c, 0x3d5a80].forEach((c, i) => box(s, .18, .55, .35, c, -4.0 + i * .24, 3.53, -3.3));
  cyl(s, 2.6, 2.7, .1, 0xfbf4e8, 0, .05, .9, 48); cyl(s, 2.71, 2.71, .04, 0x6b7a4f, 0, .03, .9, 48);
  const pl = [plant(s, -3.2, -2.0, 1.3, 0xd4a24c), plant(s, 3.1, -2.2, 1.05)];
  const tu = mkp(s, TU); tu.position.set(-1.75, .1, 1.3); tu.rotation.y = .55;
  const ph = phone3d(s); ph.g.position.set(.25, 0, 2.3); const cur = cursor3d(ph, { size: .3 });
  lights(s, 6);
  const cam = new THREE.PerspectiveCamera(36, W / H, .1, 100);
  function state(t, o = {}) {
    pl.forEach((f) => f(t)); d2.position.y = 5.7 + Math.sin(t * .7) * .12; d3.position.y = 5.1 + Math.cos(t * .6) * .12;
    const p = o.phone ?? 1; ph.g.visible = p > .001; ph.g.position.y = lerp(-5, .03, p); ph.g.rotation.y = (1 - p) * .9 + Math.sin(t * .9) * .03 + (o.shake || 0) * Math.sin(t * 60) * .03;
    const tp = o.tap || 0, w = o.wave || 0, wv = Math.sin(t * 9) * .3;
    pose(tu, { rax: lerp(lerp(-1.25 - tp * .35, -2.7 + wv, w), -.1, o.relax || 0), raz: lerp(-.25, -.5, w), rex: lerp(-.6 + tp * .3, -.2, w), lax: -.2, hx: lerp(.15, -.15, w) + (o.sigh || 0) * .25, hy: .35 * (1 - w), bob: Math.sin(t * 2.2) * .012, tz: (o.sigh || 0) * .06 });
    cur.at(0, 0, 0, 0);
  }
  return { s, cam, state, ph, cur, tu };
})();
const WIDE = { p: [-.3, 2.3, 13.4], l: [-.3, 2.25, 0] }, PHONE = { p: [.25, 2.85, 10.0], l: [.25, 2.85, 0] };
const setCam = (a, b, k) => camAt(ST.cam, mix3(a.p, b.p, k), mix3(a.l, b.l, k));

// ════════ maqueta del barrio con chinchetas de precio ════════
const pillTex = (txt, bg, fg, ic, CW = 300) => canvasTex(CW, 130, (g) => { g.font = '700 60px Inter'; const tw = g.measureText(txt).width + (ic ? 50 : 0), w = tw + 56; const x = (CW - w) / 2;
  g.shadowColor = 'rgba(60,35,15,.35)'; g.shadowBlur = 12; g.shadowOffsetY = 5; g.fillStyle = bg; rr(g, x, 8, w, 84, 42); g.fill(); g.beginPath(); g.moveTo(CW / 2 - 12, 88); g.lineTo(CW / 2, 112); g.lineTo(CW / 2 + 12, 88); g.fill(); g.shadowColor = 'transparent';
  if (ic) bell(g, x + 52, 50, 46, fg); g.fillStyle = fg; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(txt, x + 28 + (ic ? 50 : 0), 52); });
const TW = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xf7ecdd);
  const gr = mesh(new THREE.PlaneGeometry(90, 90), mat(0xefdfc6), 0, -.32, 0, false); gr.rotation.x = -Math.PI / 2; s.add(gr);
  cyl(s, 6.7, 6.8, .3, 0xe8d8bd, 0, -.15, 0, 64); cyl(s, 6.82, 6.82, .06, 0xc75b3c, 0, -.28, 0, 64);
  // calles
  box(s, 13, .02, 1.0, 0xfbf4e8, 0, .01, 0, { cast: false }); box(s, 1.0, .02, 13, 0xfbf4e8, 0, .01, 0, { cast: false });
  box(s, 13, .02, .55, 0xf3e6d0, 0, .012, -2.4, { cast: false }); box(s, 13, .02, .55, 0xf3e6d0, 0, .012, 2.4, { cast: false });
  box(s, .55, .02, 13, 0xf3e6d0, -2.4, .012, 0, { cast: false }); box(s, .55, .02, 13, 0xf3e6d0, 2.4, .012, 0, { cast: false });
  for (let i = -5; i <= 5; i++) { box(s, .5, .025, .06, 0xd4a24c, i * 1.2, .02, 0, { cast: false }); box(s, .06, .025, .5, 0xd4a24c, 0, .02, i * 1.2, { cast: false }); }
  const WALLS = [0xf3d9c4, 0xe9dbb0, 0xdfe6cf, 0xf6e3cf, 0xe8cfc0, 0xf1e7d6], ROOFS = [0xc4623f, 0x6b7a4f, 0xd4a24c, 0xb0563a, 0x8a9a6a];
  const tree = (x, z, sc = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); s.add(g); cyl(g, .06, .08, .4, 0x8a6446, 0, .2, 0, 6); const a = sphere(g, .32, 0x6b8f4f, 0, .62, 0, 0); a.scale.set(1, 1.15, 1); sphere(g, .22, 0x7d9f5f, .14, .82, .05, 0); return g; };
  const win = (g, w, d, h) => { const n = Math.max(1, Math.floor(h / .42)); for (let r = 0; r < n; r++) for (let c = -1; c <= 1; c++) { box(g, .2, .2, .02, 0xbfe0ee, c * w * .3, .35 + r * .42, d / 2 + .01, { cast: false }); box(g, .02, .2, .2, 0xbfe0ee, w / 2 + .01, .35 + r * .42, c * d * .3, { cast: false }); } };
  const bld = (x, z, i, h, w = 1.5, d = 1.5) => { const g = new THREE.Group(); g.position.set(x, 0, z); s.add(g); box(g, w, h, d, WALLS[i % WALLS.length], 0, h / 2, 0); win(g, w, d, h); if (i % 3 === 0) { const r = mesh(new THREE.ConeGeometry(Math.max(w, d) * .74, .55, 4), mat(ROOFS[i % ROOFS.length]), 0, h + .27, 0); r.rotation.y = Math.PI / 4; r.castShadow = true; g.add(r); } else { box(g, w + .1, .1, d + .1, ROOFS[i % ROOFS.length], 0, h + .05, 0); box(g, .3, .25, .3, 0xe2d3bf, w * .25, h + .22, -d * .2); } return g; };
  const L = [-3.6, -1.2, 1.2, 3.6], lots = [];
  L.forEach((x, xi) => L.forEach((z, zi) => lots.push([x, z, xi, zi])));
  const keep = (x, z) => Math.hypot(x, z) < 5.6;
  const blds = []; const PARK = [-1.2, -3.6], NEWL = [3.6, -1.2], FLAT = [1.2, 1.2];
  lots.forEach(([x, z, xi, zi], i) => {
    if (!keep(x, z)) return;
    if (x === PARK[0] && z === PARK[1]) { const p = mesh(new THREE.CylinderGeometry(.95, .95, .04, 24), mat(0x9fbf7f), x, .03, z, false); s.add(p); tree(x - .4, z - .2, 1.1); tree(x + .45, z + .3, .9); tree(x + .3, z - .45, .8); return; }
    if (x === NEWL[0] && z === NEWL[1]) return;
    if (x === FLAT[0] && z === FLAT[1]) return;
    const h = .9 + ((i * 7) % 5) * .32; blds.push({ g: bld(x, z, i, h), x, z, h });
  });
  [[-5.2, .55], [5.1, .6], [.6, 5.2], [-.6, -5.3], [-2.9, 4.4], [4.3, 3.0]].forEach(([x, z]) => tree(x, z, .8));
  // el piso que se abre: paredes, tabiques, muebles, tres compis y tejado
  const F = new THREE.Group(); F.position.set(FLAT[0], 0, FLAT[1]); s.add(F);
  const fw = 1.7, fh = 1.0, wc = 0xfbf4e8;
  box(F, fw, .06, fw, 0xd6ae84, 0, .03, 0); [[0, -fw / 2, fw, .08], [0, fw / 2, fw, .08]].forEach(([a, b, w, d]) => box(F, w, fh, d, wc, a, fh / 2, b)); [[-fw / 2, 0], [fw / 2, 0]].forEach(([a, b]) => box(F, .08, fh, fw, wc, a, fh / 2, b));
  box(F, .05, fh * .8, fw * .5, wc, 0, fh * .4, -fw * .25); box(F, fw * .5, fh * .8, .05, wc, fw * .25, fh * .4, 0);
  box(F, .5, .12, .7, 0xe9e1d4, -.5, .1, -.45); box(F, .5, .05, .5, 0x6f9a8d, -.5, .18, -.38); box(F, .5, .12, .7, 0xe9e1d4, .5, .1, -.45); box(F, .5, .05, .5, 0xd4a24c, .5, .18, -.38); box(F, .6, .18, .28, 0x7d8f6a, .45, .1, .62);
  [.12, .14].forEach(() => 0);
  const FR = new THREE.Group(); F.add(FR); FR.position.y = fh; const fr = mesh(new THREE.ConeGeometry(fw * .76, .55, 4), mat(0xc4623f), 0, .27, 0); fr.rotation.y = Math.PI / 4; fr.castShadow = true; FR.add(fr); box(FR, fw + .06, .06, fw + .06, 0xa9502f, 0, .0, 0);
  const mates = [
    [{ skin: 0xe8b896, shirt: 0xd4a24c, pants: 0x3a3f4b, hair: 'curly', hc: 0x2a1a10 }, -.45, .25],
    [{ skin: 0x9a6644, shirt: 0x3d5a80, pants: 0x23262e, hair: 'buzz', hc: 0x1b1210 }, .5, -.05],
    [{ skin: 0xf2c9a8, shirt: 0xc75b3c, pants: 0x30343f, hair: 'long', hc: 0xb5562e }, -.35, -.45],
  ].map(([o, x, z]) => { const p = mkp(s, o); s.remove(p); F.add(p); p.scale.setScalar(.42); p.position.set(x, .06, z); return p; });
  // el piso nuevo que aparece
  const N = new THREE.Group(); N.position.set(NEWL[0], 0, NEWL[1]); s.add(N);
  const nb = bld(0, 0, 4, 1.55, 1.45, 1.45); s.remove(nb); N.add(nb);
  const zone = mesh(new THREE.CircleGeometry(1.5, 48), new THREE.MeshBasicMaterial({ color: 0xc75b3c, transparent: true, opacity: 0, depthWrite: false }), FLAT[0] + .25, .05, FLAT[1] - .2, false); zone.rotation.x = -Math.PI / 2; s.add(zone);
  const zoneR = mesh(new THREE.RingGeometry(1.46, 1.56, 64), new THREE.MeshBasicMaterial({ color: 0xc75b3c, transparent: true, opacity: 0, depthWrite: false }), FLAT[0] + .25, .06, FLAT[1] - .2, false); zoneR.rotation.x = -Math.PI / 2; s.add(zoneR);
  // chinchetas de precio (precios de ejemplo)
  const mkPin = (txt, bg = '#FFFFFF', fg = '#1F1B16', ic = false, CW = 300) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: pillTex(txt, bg, fg, ic, CW), transparent: true, depthTest: false, toneMapped: false })); sp.renderOrder = 5; sp.center.set(.5, .12); s.add(sp); return sp; };
  const PRICES = ['310 €', '280 €', '395 €', '350 €', '420 €', '290 €', '365 €', '330 €', '450 €', '300 €', '375 €'];
  const pins = blds.slice(0, PRICES.length).map((b, i) => ({ sp: mkPin(PRICES[i]), b }));
  const fpin = mkPin('340 €', '#1F1B16', '#FFFFFF'); const npin = mkPin('Nuevo · 325 €', '#6B7A4F', '#FFFFFF', true, 560);
  lights(s, 8, [-6, 14, 8]);
  const cam = new THREE.PerspectiveCamera(36, W / H, .1, 200);
  // o: pins(i) 0-1, fpin 0-1, fsel 0-1, zone 0-1, open 0-1, wave, grow 0-1, npin 0-1, dimPins
  function state(t, o = {}) {
    const S = 1.35;
    pins.forEach(({ sp, b }, i) => { const k = o.pins ? o.pins(i) : 0; sp.visible = k > .001; const sc = back(clamp(k)) * S * (1 - (o.dim || 0) * .25); sp.scale.set(sc, sc * 130 / 300, 1); sp.position.set(b.x, b.h + .6 + Math.sin(t * 2 + i) * .05, b.z); sp.material.opacity = 1 - (o.dim || 0) * .55; });
    const fk = o.fpin || 0; fpin.visible = fk > .001; const fs = back(clamp(fk)) * S * (1 + (o.fsel || 0) * .25 - tapK(t, o.ftap ?? -9) * .15); fpin.scale.set(fs, fs * 130 / 300, 1); fpin.position.set(FLAT[0], fh + .95 + Math.sin(t * 2) * .05, FLAT[1]); fpin.material.opacity = 1 - clamp((o.open || 0) * 2);
    const op = eio(o.open || 0); FR.position.set(op * 1.2, fh + op * 1.9, -op * .6); FR.rotation.set(-op * .5, op * .8, op * .4);
    mates.forEach((p, j) => { const w = (o.wave || 0); pose(p, { rax: lerp(-.2, -2.7 + Math.sin(t * 9 + j) * .3, w), raz: lerp(-.12, -.5, w), hx: -.5 * op, bob: Math.sin(t * 2.4 + j) * .015 }); p.rotation.y = Math.sin(t * .8 + j * 2) * .4 + .2; });
    const z = o.zone || 0; zone.material.opacity = z * (.22 + .06 * Math.sin(t * 4)); zoneR.material.opacity = z * .75; zone.scale.setScalar(.6 + eo(z) * .4); zoneR.scale.setScalar(.6 + eo(z) * .4);
    const gk = o.grow ?? 1; N.visible = gk > .001; N.scale.set(1, Math.max(.001, back(clamp(gk))), 1);
    const nk = o.npin || 0; npin.visible = nk > .001; const ns = back(clamp(nk)) * S * 1.05; npin.scale.set(ns * 560 / 300, ns * 130 / 300, 1); npin.position.set(NEWL[0], 2.3 + Math.sin(t * 3) * .08, NEWL[1]);
  }
  return { s, cam, state, F, mates, FLAT, NEWL, fh };
})();
const TOP = { p: [0, 21, 14.5], l: [0, 0, .6] }, TILT = { p: [3.2, 7.8, 8.4], l: [1.2, .6, 1.0] };
const setT = (a, b, k) => camAt(TW.cam, mix3(a.p, b.p, k), mix3(a.l, b.l, k));

const note = (g, a, txt, y = 1770) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = '600 25px Inter'; const w = g.measureText(txt).width + 44; g.fillStyle = 'rgba(31,27,22,.82)'; rr(g, W / 2 - w / 2, y, w, 48, 24); g.fill(); g.fillStyle = '#FAF7F2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, y + 25); g.restore(); };
const pop1 = (g, x, y, txt, k, o = {}) => card(g, x, y, txt, { a: clamp(k * 1.5), s: .8 + back(k) * .2, ...o });

const SC = [];
// 1 · gancho: recargar, recargar, recargar… y nada
SC.push({
  id: 'hook', pre: .1, post: .3, scene: ST.s, markY: 1850,
  sfx: [{ at: .05, k: 'whoosh', v: .6 }, { at: .3, k: 'tap' }, { at: ['dia', 1, 0], k: 'tap' }, { at: ['recargando', 1, .15], k: 'tap' }, { at: ['sale', 1, 0], k: 'pop' }],
  taps(c) { return [.3, c('dia', 1, 0), c('recargando', 1, .15)]; },
  update(t, c) {
    const taps = this.taps(c), tp = Math.max(...taps.map((x) => tapK(t, x)));
    setCam({ p: [-.4, 2.5, 10.6], l: [-.35, 2.45, 0] }, WIDE, eo(P(t, 0, 2.4)));
    ST.state(t, { tap: tp, shake: tp, sigh: P(t, c('sale', 1, -.3), .4) });
    ST.ph.show(LISTA, 110 + Math.sin(t * 1.3) * 10);
    return ST.cam;
  },
  overlay(g, t, c) {
    const taps = this.taps(c), top = ST.ph.screen(ST.cam, 195, 200);
    taps.forEach((x, i) => { const k = P(t, x, .9); if (k > 0 && k < 1) refresh(g, top.x, top.y + eo(k) * 60, 38, k * 9, '#C75B3C', 1 - P(t, x + .65, .25)); });
    // avisos «Nada nuevo» que se apilan
    taps.forEach((x, i) => { const k = P(t, x + .25, .3); if (k > 0) pop1(g, 330 + i * 30, 640 + i * 105, 'Nada nuevo', k, { fs: 40, icon: 'clock', ic: '#8a7f74' }); });
    const q = P(t, c('sale', 1, -.1), .3); pop1(g, W / 2, 1000, '¿Y si sale mientras no miras?', q, { fs: 44, bg: '#C75B3C', fg: '#fff' });
  },
});
// 2 · la web: Buscar piso → Mapa (capturas reales)
const BTN = [177, 670, 85, 34];
SC.push({
  id: 'web', noMark: true, pre: .12, post: .45, scene: ST.s,
  sfx: [{ at: .02, k: 'whoosh', v: .7 }, { at: ['Mapa', 1, .05], k: 'tap' }, { at: ['Mapa', 1, .35], k: 'ding', v: .6 }],
  update(t, c) {
    const tm = c('Mapa', 1, .05), e = SC[1]._dur;
    setCam(WIDE, PHONE, eio(P(t, 0, .8)));
    ST.state(10 + t, { tap: 0 });
    const sc0 = lerp(110, 330, eio(P(t, .1, Math.max(.5, tm - .6)))), sw = eio(P(t, tm + .05, .25));
    const scr = lerp(sc0, 790, eio(P(t, tm + .3, e - tm - .5)));
    ST.ph.show(LISTA, scr, MAPA, sw);
    const cx = lerp(300, 219, eio(P(t, .4, tm - .7))), cy = lerp(900, 687, eio(P(t, .4, tm - .7)));
    ST.cur.at(cx, cy, tapK(t, tm), P(t, .35, .25) * (1 - P(t, tm + .3, .2)));
    return ST.cam;
  },
  overlay(g, t, c) {
    const tm = c('Mapa', 1, .05), at = (x, y) => ST.ph.screen(ST.cam, x, y);
    mark(g, at, BTN, P(t, tm - .5, .3) * (1 - P(t, tm + .2, .2)), '#C75B3C');
    tapWave(g, at(219, 687), P(t, tm, .45));
    pop1(g, 560, 560, 'Buscar piso', P(t, c('Buscar', 1, -.1), .3) * (1 - P(t, tm - .2, .2)), { fs: 40, icon: 'check', ic: '#6B7A4F' });
    note(g, P(t, tm + .3, .3), 'Pisos de muestra');
  },
});
// 3 · el barrio con sus precios + ubicación aproximada
const FOOT = [32, 1479, 326, 32];
SC.push({
  id: 'mapa', pre: .2, post: .45, scene: TW.s, markY: 1850,
  sfx: [{ at: .02, k: 'whoosh', v: .7 }, ...[0, 1, 2, 3, 4].map((i) => ({ at: ['precio', 1, -.6 + i * .14], k: 'pop', v: .6 })), { at: ['aproximada', 1, -.1], k: 'whoosh', v: .5 }, { at: ['portal', 1, 0], k: 'tap' }],
  update(t, c) {
    const tp = c('precio', 1, -.7), ta = c('aproximada', 1, -.2);
    setT({ p: [0, 30, 16], l: [0, 0, .8] }, TOP, eo(P(t, 0, 1.8))); TW.cam.position.x += Math.sin(t * .5) * .6;
    const z = eio(P(t, ta, 1.2)); camAt(TW.cam, mix3(TW.cam.position.toArray(), [2.2, 13.5, 10.5], z), mix3(TOP.l, [1.3, 0, 1.0], z));
    TW.state(t, { pins: (i) => P(t, tp + i * .09, .3), fpin: P(t, tp + .3, .3), zone: P(t, ta, .5), dim: z * .6, grow: 0 });
    return TW.cam;
  },
  overlay(g, t, c) {
    const ta = c('aproximada', 1, -.2);
    note(g, P(t, c('precio', 1, -.6), .3), 'Ejemplo ilustrativo');
    const a = P(t, ta + .25, .35); lens(g, MAPA, FOOT, 70, 1480, 940, { a });
    const pz = toScreen(wpos(TW.F, .25, 1.2, -.2), TW.cam); pop1(g, pz.x - 80, Math.min(pz.y - 250, 1300), 'Nunca el portal', P(t, c('portal', 1, -.2), .3), { fs: 42, icon: 'key', bg: '#1F1B16', fg: '#fff', ic: '#E9C98F' });
  },
});
// 4 · tocas un precio: el piso se abre y ves quién vive
const WHO = [['Inés, 23', 'grad', 'Estudia Diseño'], ['Omar, 27', 'brief', 'Trabaja de enfermero'], ['Clara, 21', 'nocig', 'No fuma']];
SC.push({
  id: 'toca', pre: .15, post: .55, scene: TW.s, markY: 1850,
  sfx: [{ at: ['precio', 1, 0], k: 'tap' }, { at: ['entras', 1, 0], k: 'whoosh', v: .6 }, { at: ['quien', 1, -.1], k: 'pop' }, { at: ['quien', 1, .15], k: 'pop' }, { at: ['quien', 1, .4], k: 'pop' }],
  update(t, c) {
    const tt = c('precio', 1, 0), to = c('entras', 1, -.1);
    setT({ p: [2.2, 13.5, 10.5], l: [1.3, 0, 1.0] }, TILT, eio(P(t, .2, to + .6))); TW.cam.position.x += Math.sin(t * .6) * .2;
    TW.state(t, { pins: () => 1 - P(t, 0, .4), dim: 1, fpin: 1, fsel: P(t, tt, .2), ftap: tt, zone: 1 - P(t, .1, .4), open: P(t, to, .9), wave: eio(P(t, c('quien', 1, -.1), .4)), grow: 0 });
    return TW.cam;
  },
  overlay(g, t, c) {
    const tt = c('precio', 1, 0), tq = c('quien', 1, -.15);
    const fp = toScreen(wpos(TW.F, 0, TW.fh + 1.1, 0), TW.cam); tapWave(g, fp, P(t, tt, .45));
    const hand = P(t, tt - .5, .2) * (1 - P(t, tt + .35, .2)); if (hand > 0) { g.save(); g.globalAlpha = hand; const pr = tapK(t, tt); g.fillStyle = 'rgba(31,27,22,.25)'; g.beginPath(); g.arc(fp.x, fp.y + 30, 34 + pr * 12, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(fp.x, fp.y + 30, 20, 0, 7); g.fill(); g.restore(); }
    TW.mates.forEach((p, i) => {
      const k = P(t, tq + i * .25, .3); if (k <= 0) return; const hp = toScreen(wpos(p.userData.head, 0, .3, 0), TW.cam);
      const y = 1160 + i * 150, x = 540; g.save(); g.globalAlpha = clamp(k * 1.5) * .7; g.strokeStyle = '#C75B3C'; g.lineWidth = 4; g.setLineDash([2, 10]); g.lineCap = 'round'; g.beginPath(); g.moveTo(hp.x, hp.y); g.lineTo(x, y - 40); g.stroke(); g.restore();
      card(g, x, y, WHO[i][0], { icon: WHO[i][1], sub: WHO[i][2], a: clamp(k * 1.5), s: .8 + back(k) * .2, fs: 36 });
    });
    note(g, P(t, tq, .3), 'Ejemplo ilustrativo');
  },
});
// 5 · ¿hoy nada? filtros + «Avisarme de nuevos pisos así» (captura real de escritorio)
const QUICK = [90, 370, 405, 54], NOF = [97, 378, 125, 38], H300 = [345, 378, 140, 38], AV = [362, 498, 216, 50], AVL = [372, 532, 194, 20];
SC.push({
  id: 'alerta', noMark: true, pre: .15, post: .45, scene: ST.s,
  sfx: [{ at: .02, k: 'whoosh', v: .7 }, { at: ['filtros', 1, -.15], k: 'tap' }, { at: ['filtros', 1, .1], k: 'tap' }, { at: ['Avisarme', 1, 0], k: 'pop' }, { at: ['asi', 1, 0], k: 'tap' }, { at: ['asi', 1, .2], k: 'ding', v: .7 }],
  update(t, c) {
    setCam(WIDE, { p: [-.15, 2.55, 10.8], l: [-.15, 2.6, 0] }, eio(P(t, 0, .8)));
    ST.state(30 + t, { sigh: (1 - P(t, c('Marca', 1, -.2), .3)) * P(t, .1, .3), tap: tapK(t, c('asi', 1, 0)) });
    ST.ph.show(MAPA, 790 + Math.sin(t) * 6);
    return ST.cam;
  },
  overlay(g, t, c) {
    const tf = c('filtros', 1, -.2), ta = c('Avisarme', 1, -.15), ts = c('asi', 1, 0);
    const q = P(t, .1, .3) * (1 - P(t, c('Marca', 1, -.25), .2)); pop1(g, W / 2, 640, 'Hoy, nada nuevo', q, { fs: 42, icon: 'clock', ic: '#8a7f74' });
    const a1 = P(t, tf - .3, .3) * (1 - P(t, ta + .2, .3)), L1 = lensW(g, DESK, QUICK, 60, 600, 960, { a: a1, from: { x: 540, y: 1200 } });
    if (a1 > 0) { mark(g, L1, NOF, P(t, tf - .05, .25)); mark(g, L1, H300, P(t, tf + .2, .25)); }
    const a2 = P(t, ta, .35), L2 = lensW(g, DESK, AV, 70, 860, 940, { a: a2, from: { x: 540, y: 1300 } });
    if (a2 > 0) { mark(g, L2, AVL, P(t, ta + .25, .3)); const p = L2(470, 542); tapWave(g, p, P(t, ts, .45));
      const hd = P(t, ts - .45, .2) * (1 - P(t, ts + .4, .2)); if (hd > 0) { const pr = tapK(t, ts); g.save(); g.globalAlpha = hd; g.fillStyle = 'rgba(31,27,22,.25)'; g.beginPath(); g.arc(p.x, p.y, 34 + pr * 12, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(p.x, p.y, 20, 0, 7); g.fill(); g.restore(); } }
    note(g, P(t, ta, .3), 'Con tu cuenta · capturas reales de vive-conmigo.es', 1770);
  },
});
// 6 · entra uno que encaja → aviso
SC.push({
  id: 'aviso', pre: .15, post: .5, scene: TW.s, markY: 1850,
  sfx: [{ at: .02, k: 'whoosh', v: .6 }, { at: ['entre', 1, 0], k: 'pop' }, { at: ['encaje', 1, .05], k: 'pop' }, { at: ['avisamos', 1, -.1], k: 'ding' }],
  update(t, c) {
    const te = c('entre', 1, -.1);
    camAt(TW.cam, [lerp(1.0, 3.6, eio(P(t, 0, SC[5]._dur))), 15, 11], [2.6, .4, -2.2]);
    TW.state(t, { pins: () => 1, dim: 1, fpin: 1, open: 0, grow: P(t, te, .5), npin: P(t, c('encaje', 1, -.05), .35) });
    return TW.cam;
  },
  overlay(g, t, c) {
    const tv = c('avisamos', 1, -.15), a = P(t, tv, .35);
    if (a > 0) { // notificación de aviso (ilustrativa)
      g.save(); g.globalAlpha = a; const y = 1290 + (1 - eo(a)) * 60; g.shadowColor = 'rgba(60,30,10,.25)'; g.shadowBlur = 36; g.shadowOffsetY = 10; g.fillStyle = 'rgba(255,253,249,.98)'; rr(g, 90, y, W - 180, 160, 36); g.fill(); g.shadowColor = 'transparent';
      g.fillStyle = '#C75B3C'; g.beginPath(); g.arc(180, y + 80, 52, 0, 7); g.fill(); bell(g, 180, y + 76, 56, '#fff', Math.sin(t * 14) * .25 * (1 - P(t, tv + 1, .5)));
      g.fillStyle = '#1F1B16'; g.font = '600 38px Inter'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('Nuevo piso para tu búsqueda', 258, y + 58); g.fillStyle = '#6b6259'; g.font = '500 30px Inter'; g.fillText('No fumadores · gastos incluidos', 258, y + 106); g.restore(); }
    const r = P(t, c('mirando', 1, -.2), .35); pop1(g, W / 2, 1530, 'Tú, a tu vida', r, { fs: 42, icon: 'sun', ic: '#D4A24C' });
    note(g, P(t, .3, .3), 'Ejemplo ilustrativo');
  },
});
// 7 · cierre
SC.push({
  id: 'cta', pre: .15, post: 1.5, scene: TW.s, merge: [['Vive', 'es', 'vive-conmigo.es']], noMark: true,
  sfx: [{ at: ['Vive', 1, 0], k: 'pop' }, { at: ['cuanto', 1, -.1], k: 'whoosh', v: .5 }],
  update(t) {
    const k = eio(P(t, 0, 2.4)), a = .9 + t * .1;
    camAt(TW.cam, [Math.sin(a) * lerp(14, 17, k), lerp(15.5, 19, k), Math.cos(a) * lerp(14, 17, k)], [0, lerp(0, -3.2, k), 0]);
    TW.state(40 + t, { pins: () => 1, fpin: 1, grow: 1, npin: 1, open: 0 });
    return TW.cam;
  },
  overlay(g, t, c) {
    const a = P(t, .35, .45); g.save(); g.globalAlpha = a; const y0 = 1060 + (1 - eo(a)) * 60;
    g.shadowColor = 'rgba(60,30,10,.22)'; g.shadowBlur = 40; g.shadowOffsetY = 12; g.fillStyle = 'rgba(255,253,249,.98)'; rr(g, 90, y0, W - 180, 570, 44); g.fill(); g.shadowColor = 'transparent';
    if (window.LOGO) g.drawImage(window.LOGO, W / 2 - 50, y0 + 34, 100, 100);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1F1B16'; g.font = '500 52px Fraunces'; g.fillText('Mira el mapa.', W / 2, y0 + 200); g.fillStyle = '#C75B3C'; g.font = 'italic 400 52px Fraunces'; g.fillText('Y deja que te avisen.', W / 2, y0 + 262);
    const u = P(t, c('Vive', 1, -.05), .3); g.save(); g.translate(W / 2, y0 + 350); g.scale(.85 + back(u) * .15, .85 + back(u) * .15); g.globalAlpha = a * (.2 + .8 * u); g.fillStyle = '#1F1B16'; rr(g, -270, -46, 540, 92, 46); g.fill(); g.fillStyle = '#FAF7F2'; g.font = '600 46px Inter'; g.textBaseline = 'middle'; g.fillText('vive-conmigo.es', 0, 2); g.restore();
    const b = P(t, c('cuanto', 1, -.1), .35); g.globalAlpha = a * b; g.fillStyle = '#1F1B16'; g.font = '600 40px Inter'; g.fillText('¿Cuánto pagas tú por tu habitación?', W / 2, y0 + 470); g.fillStyle = '#C75B3C'; g.font = 'italic 400 36px Fraunces'; g.fillText('Te leo en comentarios', W / 2, y0 + 525);
    g.restore();
  },
});

const TL = buildTimeline(SC, TIMING, GUION);
TL.list.forEach((x, i) => { SC[i]._dur = x.dur; SC[i].dur = x.dur; });
window.DURATION = TL.total;
window.SCENE_TIMES = TL.list.map((x) => ({ id: x.id, start: x.start, end: x.start + x.dur }));
window.SFX = [];
TL.list.forEach((x, i) => { const c = cueFn(x); (SC[i].sfx || []).forEach((f) => { const at = Array.isArray(f.at) ? c(...f.at) : f.at; window.SFX.push({ t: x.start + at, k: f.k, v: f.v ?? 1 }); }); });
window.VO = TL.list.map((x) => ({ id: x.id, at: x.start + x.pre }));
const img = new Image(); img.src = 'fonts/logo.png'; img.onload = () => { window.LOGO = img; };

window.render = (T) => {
  let i = TL.list.findIndex((x) => T >= x.start && T < x.start + x.dur); if (i < 0) i = TL.list.length - 1;
  const sc = TL.list[i], S = SC[i], t = T - sc.start, c = cueFn(sc);
  const cam = S.update.call(S, t, c);
  renderer.render(S.scene, cam);
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(renderer.domElement, 0, 0);
  const tg = ctx.createLinearGradient(0, 140, 0, 520); tg.addColorStop(0, 'rgba(250,244,236,.9)'); tg.addColorStop(.7, 'rgba(250,244,236,.86)'); tg.addColorStop(1, 'rgba(250,244,236,0)'); ctx.fillStyle = tg; ctx.fillRect(0, 140, W, 380); ctx.fillStyle = 'rgba(250,244,236,.9)'; ctx.fillRect(0, 0, W, 140);
  if (S.overlay) S.overlay.call(S, ctx, t, c);
  const fin = 1 - P(t, 0, .18); if (i > 0 && fin > 0 && S.scene !== SC[i - 1].scene) { ctx.fillStyle = `rgba(250,244,236,${fin})`; ctx.fillRect(0, 0, W, H); }
  captions(ctx, sc, t, { y: 330, fs: 62, light: true });
  if (!S.noMark) { ctx.save(); ctx.font = '600 28px Inter'; ctx.letterSpacing = '3px'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(31,27,22,.4)'; ctx.fillText('@VIVECONMIGOAPP', W / 2, S.markY || 1668); ctx.restore(); }
};
window.frame = (T, q = .92) => { window.render(T); return document.getElementById('out').toDataURL('image/jpeg', q); };
window.READY = true;
