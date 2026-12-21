import { THREE, W, H, renderer, ctx, clamp, lerp, eio, eo, back, P, mat, mesh, box, cyl, sphere, canvasTex,
  person, pose, wpos, toScreen, rr, card, drawIcon, ring, buildTimeline, cueFn, captions } from '../../engine.js';
import { loadImages, phone3d, cursor3d, tapWave, lens, mark } from '../../web.js';

// Explica la web: CÓMO SE CALCULA TU COMPATIBILIDAD (/como-funciona «¿Cómo calculamos la compatibilidad?» + portada «Tus líneas rojas»).
// Escenario con dos piezas de puzle gigantes → móvil con la web en movimiento → torre de bloques (las 7 dimensiones de la web)
// → móvil con la portada → edificio de tres pisos en sección con anillos de % → las piezas encajan.
const TIMING = window.TIMING, GUION = window.GUION;
renderer.toneMappingExposure = 1.05;
await Promise.all(['500 30px Inter', '600 46px Inter', '400 30px Inter', '500 56px Fraunces', 'italic 400 44px Fraunces'].map((f) => document.fonts.load(f)));
const IMG = await loadImages('assets/web/2026-12-21/', ['movil-como', 'movil-home']);
const COMO = IMG['movil-como'], HOME = IMG['movil-home'];

const TU = { skin: 0xe8b896, shirt: 0xc75b3c, pants: 0x3d5a80, hair: 'curly', hc: 0x4a2a18 };
const VERA = { skin: 0xf0c6a4, shirt: 0x6b7a4f, pants: 0x30343f, hair: 'long', hc: 0x8a4a24 };
const C2 = [0xc75b3c, 0x6b7a4f, 0xd4a24c, 0x6f9a8d, 0xc98a6b, 0x3d5a80, 0x9a6a4a];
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
function lights(s, z = 7) {
  s.add(new THREE.HemisphereLight(0xfffaf2, 0xe0c9ac, 1.5));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.3); sun.position.set(-5, 10, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -z, right: z, top: z + 2, bottom: -z, near: 1, far: 40 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
}
function plant(s, x, z, sc = 1, pot = 0xc75b3c) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); s.add(g); cyl(g, .3, .22, .5, pot, 0, .25, 0, 9); const lv = []; for (let i = 0; i < 9; i++) { const l = sphere(g, .28, [0x6b8f4f, 0x5a8a4f, 0x7d9f5f][i % 3], Math.cos(i * 2.1) * .26, .75 + (i % 4) * .24, Math.sin(i * 2.1) * .22, 0); l.scale.set(.75, 1.35, .75); lv.push(l); } return (t) => lv.forEach((l, i) => { l.rotation.z = Math.sin(t * 1.3 + i) * .07; }); }

// ════════ iconos propios (limpieza, dieta) ════════
function ico(g, k, x, y, s, col) {
  if (k === 'spark') { g.save(); g.translate(x, y); g.fillStyle = col; [[0, .05, .42], [.36, -.34, .18], [-.36, .34, .15]].forEach(([a, b, r]) => { g.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .3 : r, an = i * Math.PI / 4 - Math.PI / 2; g.lineTo((a + Math.cos(an) * q) * s, (b + Math.sin(an) * q) * s); } g.closePath(); g.fill(); }); g.restore(); return; }
  if (k === 'leaf') { g.save(); g.translate(x, y); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = s * .09; g.lineCap = 'round'; g.beginPath(); g.moveTo(-s * .3, s * .3); g.quadraticCurveTo(-s * .4, -s * .4, s * .42, -s * .42); g.quadraticCurveTo(s * .4, s * .35, -s * .3, s * .3); g.fill(); g.beginPath(); g.moveTo(-s * .46, s * .46); g.lineTo(-s * .2, s * .2); g.stroke(); g.restore(); return; }
  drawIcon(g, k, x, y, s, col);
}
// las 7 dimensiones que explica /como-funciona, en su orden
const DIM = [['horarios', 'Horarios', 'clock', .82], ['limpieza', 'Limpieza', 'spark', .7], ['habitos', 'Hábitos', 'nocig', .58], ['ruido', 'Ruido', 'music', .58], ['mascotas', 'Mascotas', 'paw', .46], ['comun', 'Perfil similar', 'heart', .46], ['dieta', 'Dieta y estilo', 'leaf', .38]];

// ════════ el escenario ════════
const PS = .68;
const ST = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xf7ecdd);
  const fl = mesh(new THREE.PlaneGeometry(40, 30), mat(0xefdcc0), 0, 0, 4, false); fl.rotation.x = -Math.PI / 2; s.add(fl);
  box(s, 30, 14, .2, 0xf8eedf, 0, 7, -3.6);
  const disc = (r, c, x, y, z) => { const m = mesh(new THREE.CircleGeometry(r, 48), mat(c), x, y, z, false); s.add(m); return m; };
  disc(2.9, 0xf3cdb6, 0, 2.9, -3.45); const d2 = disc(.8, 0xe6d3a0, -2.5, 5.6, -3.42), d3 = disc(.6, 0xc9d3b0, 2.4, 6.0, -3.42);
  cyl(s, 2.35, 2.45, .1, 0xfbf4e8, 0, .05, 0, 48); cyl(s, 2.46, 2.46, .04, 0xd4a24c, 0, .03, 0, 48);
  const pl = [plant(s, -2.9, -2.2, 1.25), plant(s, 2.9, -2.4, 1.1, 0xd4a24c)];
  const tu = mkp(s, TU), vera = mkp(s, VERA);
  // caja con «?» en la cabeza de quien aún no conoces
  const qt = canvasTex(256, 256, (g) => { g.fillStyle = '#E9C98F'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#C99B52'; g.lineWidth = 12; g.strokeRect(6, 6, 244, 244); g.fillStyle = '#1F1B16'; g.font = '600 190px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 128, 138); });
  const qbox = new THREE.Mesh(new THREE.BoxGeometry(.56, .56, .56), new THREE.MeshStandardMaterial({ map: qt, roughness: .85 })); qbox.castShadow = true; s.add(qbox);
  // piezas de puzle
  const piece = (side, col) => { // side: 'tab' | 'hole' en el lado interior (derecha)
    const a = .62, r = .2, sh = new THREE.Shape(); sh.moveTo(-a, -a); sh.lineTo(-.16, -a); sh.absarc(0, -a - .1, r, Math.PI * .8, Math.PI * .2, false); sh.lineTo(a, -a); sh.lineTo(a, -.13);
    if (side === 'tab') sh.absarc(a + .13, 0, r, -Math.PI * .75, Math.PI * .75, false); else sh.absarc(a - .13, 0, r + .015, -Math.PI * .25, Math.PI * .25, true);
    sh.lineTo(a, a); sh.lineTo(.16, a); sh.absarc(0, a - .1, r, Math.PI * .3, Math.PI * .7, true); sh.lineTo(-a, a); sh.closePath();
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .26, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2, curveSegments: 14 }), mat(col, { flatShading: false, roughness: .6 })); m.castShadow = m.receiveShadow = true; const g = new THREE.Group(); m.position.z = -.13; g.add(m); s.add(g); return g; };
  const pa = piece('tab', 0xc75b3c), pbad = piece('tab', 0x6b7a4f), pok = piece('hole', 0x6b7a4f);
  // la torre: un bloque por dimensión
  const pw = 2.0, blocks = []; let y = .1;
  DIM.forEach(([, txt, ic, h], i) => {
    const px = 260, tw = Math.round(pw * px), th = Math.round(h * px), hex = '#' + C2[i].toString(16).padStart(6, '0');
    const tex = canvasTex(tw, th, (g) => { g.fillStyle = hex; g.fillRect(0, 0, tw, th); const fs = 58; g.font = `600 ${fs}px Inter`; const w = g.measureText(txt).width + 76, x = (tw - w) / 2; ico(g, ic, x + 26, th / 2, 54, '#FFF6E8'); g.fillStyle = '#FFFDF9'; g.textBaseline = 'middle'; g.fillText(txt, x + 76, th / 2 + 3); });
    const front = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), side = mat(C2[i], { flatShading: false });
    const m = new THREE.Mesh(new THREE.BoxGeometry(pw, h - .03, 1.0), [side, side, side, side, front, side]); m.castShadow = m.receiveShadow = true; s.add(m);
    blocks.push({ m, y: y + h / 2 }); y += h;
  });
  const top = y;
  const ph = phone3d(s); ph.g.position.set(0, 0, 2.3); const cur = cursor3d(ph, { size: .3 });
  lights(s, 6);
  const cam = new THREE.PerspectiveCamera(36, W / H, .1, 100);
  // o: push 0-1 (piezas acercándose), bump (s desde el choque), fit, drops(i) 0-1, q caja 0-1 (1 = se ha ido), phone 0-1, wave, sep
  function state(t, o = {}) {
    const sep = o.sep ?? 1.62; pl.forEach((f) => f(t)); d2.position.y = 5.6 + Math.sin(t * .7) * .12; d3.position.y = 6 + Math.cos(t * .6) * .12;
    const hold = o.hold || 0, w = o.wave || 0, wv = Math.sin(t * 9) * .3, idle = Math.sin(t * 2.2) * .012;
    tu.position.set(-sep, .1, o.pz ?? .1); vera.position.set(sep, .1, o.pz ?? .1); tu.rotation.y = lerp(.35, 1.0, hold); vera.rotation.y = lerp(-.35, -1.0, hold);
    const lk = o.look || 0;
    pose(tu, { rax: lerp(lerp(0, -2.7 + wv, w), -1.45, hold), raz: lerp(-.12, .45, w), lax: -1.45 * hold, hx: -.4 * lk + (o.shock || 0) * .15, hy: .3 * lk * (1 - hold), bob: idle, tx: (o.lean || 0) });
    pose(vera, { lax: lerp(lerp(0, -2.7 - wv, w), -1.45, hold), laz: lerp(.12, -.45, w), rax: -1.45 * hold, hx: -.4 * lk, hy: -.3 * lk * (1 - hold), bob: -idle, tx: (o.lean || 0) });
    const q = o.q || 0; qbox.visible = q < .99; const hp = wpos(vera.userData.head, 0, .05, 0); qbox.position.set(hp.x + q * 1.4, hp.y + Math.sin(Math.min(1, q) * Math.PI * .75) * 3.2, hp.z + q * 1.5); qbox.rotation.set(q * 5, vera.rotation.y * .55 + q * 3, Math.sin(t * 5) * .05 + q * 2); qbox.scale.setScalar(1 - Math.max(0, q - .6) * 2);
    // piezas
    pa.visible = !!o.pieces; pbad.visible = o.pieces === 'bad'; pok.visible = o.pieces === 'ok';
    const g = o.gap ?? 1, py = o.py ?? 1.25, rz = o.pr || 0; [pa, pbad, pok].forEach((p) => p.scale.setScalar(PS)); pa.position.set(-.62 * PS - g, py, .35); pa.rotation.set(0, 0, rz);
    [pbad, pok].forEach((p) => { p.position.set(.62 * PS + g, py, .35); p.rotation.set(0, 0, Math.PI - rz); });
    // torre
    blocks.forEach(({ m, y: by }, i) => { const k = o.drops ? o.drops(i) : 0; m.visible = k > 0; const f = clamp(k), fall = 1 - f * f; const sq = k >= 1 ? Math.max(0, 1 - (k - 1) * 1.2) * Math.sin((k - 1) * 9) * .12 : 0; m.position.set(0, by + fall * 5, 0); m.rotation.y = fall * .7 + (i % 2 ? .03 : -.03) * f; m.scale.set(1 + sq * .4, 1 - sq, 1 + sq * .4); });
    const p = o.phone || 0; ph.g.visible = p > .001; ph.g.position.y = lerp(-5, .03, p); ph.g.rotation.y = (1 - p) * .9 + Math.sin(t * .9) * .035; cur.at(0, 0, 0, 0);
  }
  return { s, cam, state, ph, cur, top, tu, vera };
})();
const CLOSE = { p: [0, 1.9, 10], l: [0, 1.4, 0] }, PHONE = { p: [0, 2.8, 10.1], l: [0, 2.8, 0] }, TOWER = { p: [0, 3.4, 13], l: [0, 2.95, 0] };
const setCam = (a, b, k) => camAt(ST.cam, mix3(a.p, b.p, k), mix3(a.l, b.l, k));

// ════════ edificio de tres pisos en sección ════════
const BL = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xdcebee);
  const gr = mesh(new THREE.PlaneGeometry(50, 40), mat(0xe9dcc3), 0, 0, 4, false); gr.rotation.x = -Math.PI / 2; s.add(gr);
  box(s, 40, .06, 1.7, 0xf7efe1, 0, .03, 1.9, { cast: false }); box(s, 40, .1, .12, 0xd9c7a8, 0, .05, 2.8, { cast: false });
  const cl = [[-2.6, 6.6, .5], [2.7, 5.6, .42]].map(([x, y, r]) => { const g = new THREE.Group(); g.position.set(x, y, -6); s.add(g); [[-1, 0, .8], [0, .3, 1], [1, 0, .75]].forEach(([a, b, q]) => sphere(g, r * q, 0xffffff, a * r, b * r, 0, 2, { cast: false })); return g; });
  // casas vecinas
  box(s, 3, 3.4, 2, 0xf0d5bf, -3.1, 1.7, -1.8); box(s, 3.2, .2, 2.2, 0xc4623f, -3.1, 3.5, -1.8); box(s, 3, 2.7, 2, 0xe9dbb0, 3.9, 1.35, -1.8); box(s, 3.2, .2, 2.2, 0x6b7a4f, 3.9, 2.8, -1.8);
  const B = new THREE.Group(); B.position.x = .42; s.add(B);
  const fh = 1.45, bw = 3.5, bd = 1.7, wcol = [0xf6d9c4, 0xe7ecd6, 0xf8e6bd], fcol = [0xd9b892, 0xcfa57a, 0xd9b892];
  const glow = [];
  for (let f = 0; f < 3; f++) {
    const y = f * fh; box(B, bw, .1, bd, 0xfbf4e8, 0, y + .05, 0); box(B, bw - .2, .02, bd - .1, fcol[f], 0, y + .11, 0, { cast: false });
    box(B, bw, fh, .1, wcol[f], 0, y + fh / 2, -bd / 2); box(B, .1, fh, bd, 0xfdf6ec, -bw / 2, y + fh / 2, 0); box(B, .1, fh, bd, 0xfdf6ec, bw / 2, y + fh / 2, 0);
    box(B, .62, .62, .03, 0xffffff, .1, y + .92, -bd / 2 + .06); box(B, .52, .52, .02, 0xbfe0ee, .1, y + .92, -bd / 2 + .08, { cast: false });
    const m = new THREE.MeshBasicMaterial({ color: 0xc75b3c, transparent: true, opacity: 0, depthWrite: false }); const gl = new THREE.Group(); [[0, .05, bw + .1, .12], [0, fh + .02, bw + .1, .12], [-bw / 2, fh / 2, .13, fh], [bw / 2, fh / 2, .13, fh]].forEach(([a, b, c, d]) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(c, d), m); q.position.set(a, y + b, bd / 2 + .03); gl.add(q); }); B.add(gl); glow.push(m);
  }
  box(B, bw + .3, .14, bd + .3, 0xc4623f, 0, fh * 3 + .07, 0); box(B, .4, .35, .4, 0xe2d3bf, 1.1, fh * 3 + .3, -.2);
  // muebles
  const sofa = (x, y, c) => { box(B, .95, .22, .45, c, x, y + .22, -.4); box(B, .95, .32, .12, c, x, y + .45, -.6); };
  const lamp = (x, y) => { cyl(B, .015, .015, .8, 0x6b4a32, x, y + .5, -.55, 6); cyl(B, .1, .17, .2, 0xffe3a8, x, y + .95, -.55, 10); };
  const Y = [0, 1, 2].map((f) => f * fh + .11);
  sofa(-.95, Y[2], 0x6f9a8d); lamp(-.28, Y[2]); box(B, .7, .4, .35, 0xa07850, 1.15, Y[2] + .2, -.55); [0xc75b3c, 0x6b7a4f, 0x3d5a80].forEach((c, i) => box(B, .07, .22, .2, c, .95 + i * .09, Y[2] + .51, -.55));
  box(B, .95, .05, .5, 0x8a6446, -.95, Y[1] + .5, -.35); [-1.35, -.55].forEach((x) => box(B, .05, .5, .4, 0x6b4a32, x, Y[1] + .25, -.35)); box(B, .3, .2, .02, 0x2a2a30, -.95, Y[1] + .64, -.4); box(B, 1.0, .5, .45, 0xfbf6ee, 1.1, Y[1] + .25, -.55); box(B, 1.04, .04, .48, 0x8a6446, 1.1, Y[1] + .52, -.55);
  box(B, .8, .25, .5, 0xe9e1d4, 1.15, Y[0] + .13, -.45); box(B, .8, .08, .4, 0xd4a24c, 1.15, Y[0] + .29, -.42); sofa(-.95, Y[0], 0xc98a6b); lamp(.62, Y[0]);
  const mk = (o, x, f, ry) => { const p = mkp(s, o); s.remove(p); B.add(p); p.scale.setScalar(.58); p.position.set(x, Y[f], .3); p.rotation.y = ry; return p; };
  const ppl = [
    [mk({ skin: 0xc98f68, shirt: 0x3d5a80, pants: 0x2b3140, hair: 'buzz', hc: 0x1b1210 }, -.55, 0, .3), mk({ skin: 0xf2c9a8, shirt: 0xd4a24c, pants: 0x4a4038, hair: 'bob', hc: 0xb5562e }, .6, 0, -.3)],
    [mk({ skin: 0xf0c6a4, shirt: 0x9a6a4a, pants: 0x30343f, hair: 'short', hc: 0xd9b066 }, -.45, 1, .3), mk({ skin: 0x9a6644, shirt: 0xf0e2c8, pants: 0x3d5a80, hair: 'bun', hc: 0x1b1210 }, .62, 1, -.3)],
    [mk(VERA, -.3, 2, .3), mk({ skin: 0xe0ac8a, shirt: 0x6f9a8d, pants: 0x23262e, hair: 'short', hc: 0x2a1a10 }, .62, 2, -.3)]];
  const tu = mkp(s, TU); tu.scale.setScalar(.72); const suit = new THREE.Group(); s.add(suit); box(suit, .3, .42, .16, 0xd4a24c, 0, .24, 0); box(suit, .16, .03, .03, 0x3a3f4b, 0, .5, 0);
  lights(s, 6);
  const cam = new THREE.PerspectiveCamera(36, W / H, .1, 100);
  function state(t, { walk = 1, wave = 0, red = 0, best = 0 } = {}) {
    cl.forEach((c, i) => { c.position.x += 0; c.children.forEach((m) => { m.position.y; }); c.rotation.z = Math.sin(t * .5 + i) * .03; });
    ppl.forEach((r, f) => r.forEach((p, j) => { const w = f === 2 ? wave : 0; pose(p, { bob: Math.sin(t * 2 + f + j) * .015, hy: (j ? -1 : 1) * .35 * (1 - w) * Math.cos(t * .6 + f), rax: lerp(-.35 + Math.sin(t * 2.4 + f * 2 + j) * .25, -2.75 + Math.sin(t * 9) * .3, w), raz: lerp(-.12, .45, w), rex: -.5 * (1 - w), hx: .15 * w }); }));
    const x = lerp(-3.4, -.75, eo(walk)), m = 1 - clamp(walk * 1.1 - .1); tu.position.set(x, .06, 2.05); tu.rotation.y = lerp(1.57, 2.5, clamp(walk * 3 - 2)); suit.position.set(x - .42, .06, 2.05);
    pose(tu, { llx: Math.sin(t * 9) * .4 * m, rlx: -Math.sin(t * 9) * .4 * m, bob: Math.abs(Math.sin(t * 9)) * .02 * m, hx: -.35 * clamp(walk * 3 - 2), rax: 0 });
    glow.forEach((g, i) => { g.opacity = i === 0 ? red * (.75 + .25 * Math.sin(t * 7)) : 0; }); 
    if (best) { glow[2].color.setHex(0x5e8c4a); glow[2].opacity = best * .9; }
  }
  const spot = (f, side = -1) => wpos(B, side * (bw / 2), f * fh + .8, bd / 2);
  return { s, cam, state, spot, ppl, tu };
})();

const note = (g, a, txt) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = '600 25px Inter'; const w = g.measureText(txt).width + 44; g.fillStyle = 'rgba(31,27,22,.82)'; rr(g, W / 2 - w / 2, 1770, w, 48, 24); g.fill(); g.fillStyle = '#FAF7F2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, 1795); g.restore(); };
const pop1 = (g, x, y, txt, k, o = {}) => card(g, x, y, txt, { a: clamp(k * 1.5), s: .8 + back(k) * .2, ...o });

const SC = [];
// 1 · gancho: dos piezas que chocan y no encajan; la otra persona lleva una caja con «?»
SC.push({
  id: 'hook', markY: 1850, pre: .1, post: .3, scene: ST.s,
  sfx: [{ at: .02, k: 'whoosh', v: .7 }, { at: .42, k: 'tap' }, { at: ['encajar', 1, .1], k: 'tap' }, { at: ['encajar', 1, .12], k: 'pop' }, { at: ['no', 1, 0], k: 'pop' }],
  update(t, c) {
    const h1 = .42, h2 = c('encajar', 1, .1);
    const gapAt = (h) => (t < h ? 1 - Math.pow(clamp((t - (h - .4)) / .4), 2) : Math.min(1, eo((t - h) / .35) * .55 + .12)); // se acercan, chocan, rebotan
    const gap = t < (h1 + h2) / 2 ? lerp(.2, .7, gapAt(h1)) : lerp(.2, .7, gapAt(h2));
    const hit = Math.max(0, 1 - Math.max(0, t - h1) / .3) * (t >= h1) + Math.max(0, 1 - Math.max(0, t - h2) / .3) * (t >= h2);
    setCam({ p: [-.6, 1.8, 8.9], l: [0, 1.4, 0] }, CLOSE, eo(P(t, 0, 2.6))); ST.cam.position.x += Math.sin(t * 70) * .03 * hit;
    ST.state(t, { sep: 1.1 + gap * .4, hold: 1, pieces: 'bad', gap, py: 1.08, pr: Math.sin(t * 30) * .06 * hit, lean: .12 * (1 - gap) - .1 * hit, shock: hit, pz: .1 });
    return ST.cam;
  },
  overlay(g, t, c) {
    const hs = [.42, c('encajar', 1, .1)], m = toScreen(new THREE.Vector3(0, 1.35, .6), ST.cam);
    hs.forEach((h) => { const k = P(t, h, .35); if (k > 0 && k < 1) { g.save(); g.globalAlpha = 1 - k; g.strokeStyle = '#C75B3C'; g.lineWidth = 10; g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .3; g.beginPath(); g.moveTo(m.x + Math.cos(a) * (150 + 60 * k), m.y + Math.sin(a) * (150 + 60 * k)); g.lineTo(m.x + Math.cos(a) * (190 + 110 * k), m.y + Math.sin(a) * (190 + 110 * k)); g.stroke(); } g.restore(); } });
    pop1(g, W / 2, 560, '¿Encajaréis?', P(t, -.25, .3), { fs: 66, bg: '#C75B3C', fg: '#fff' });
    const v = toScreen(wpos(ST.vera.userData.hip, 0, -.55, .3), ST.cam); pop1(g, v.x - 20, v.y + 190, 'Tu futuro compi', P(t, c('alguien', 1, -.05), .3), { fs: 38 });
    const u = toScreen(wpos(ST.tu.userData.hip, 0, -.55, .3), ST.cam); pop1(g, u.x, u.y + 190, 'Tú', P(t, c('sabes', 1, 0), .3), { fs: 38, bg: '#1F1B16', fg: '#fff' });
  },
});
// 2 · la web: /como-funciona en el móvil
const TIT = [14, 72, 362, 192];
SC.push({
  id: 'web', noMark: true, pre: .12, post: .5, scene: ST.s,
  sfx: [{ at: .02, k: 'whoosh', v: .8 }, { at: ['porcentaje', 1, 0], k: 'ding', v: .7 }, { at: ['no', 1, -.1], k: 'pop' }],
  update(t, c) {
    setCam(CLOSE, PHONE, eio(P(t, 0, .8)));
    const e = SC[1]._dur;
    ST.state(10 + t, { sep: 1.62, pz: -.4, phone: back(P(t, .05, .65)) * (1 - eio(P(t, e - .3, .3))) });
    ST.ph.show(COMO, lerp(0, 395, eio(P(t, .7, c('no', 1, 0) - .5))));
    return ST.cam;
  },
  overlay(g, t, c) {
    const e = 1 - P(t, SC[1]._dur - .35, .2);
    const r = P(t, c('porcentaje', 1, -.12), .3) * (1 - P(t, c('no', 1, -.2), .2));
    ring(g, 800, 1330, 92, { a: r, s: .8 + back(r) * .55, r: 100, k: eo(P(t, c('porcentaje', 1, -.1), .7)) });
    note(g, r, 'Ejemplo ilustrativo');
    const a = P(t, c('no', 1, -.2), .35) * e;
    lens(g, COMO, TIT, 70, 660, 940, { a, from: { x: 300, y: 600 } });
  },
});
// 3 · la torre: un bloque por cada cosa que compara
const dropAt = (c, i) => c(DIM[i][0], 1, -.02);
SC.push({
  id: 'torre', markY: 1850, pre: .3, post: 1.55, scene: ST.s,
  sfx: [{ at: .02, k: 'whoosh', v: .6 }, ...DIM.map((d) => ({ at: [d[0], 1, .02], k: 'tap' })), { at: ['dieta', 1, .4], k: 'whoosh', v: .7 }, { at: ['dieta', 1, .85], k: 'ding' }],
  update(t, c) {
    const td = c('dieta', 1, .4), up = eio(P(t, 0, Math.max(1, c('comun', 1, 0)))); setCam(PHONE, TOWER, eio(P(t, 0, .7))); camAt(ST.cam, [Math.sin(t * .55) * .6, ST.cam.position.y, ST.cam.position.z], [0, lerp(PHONE.l[1], TOWER.l[1], eio(P(t, 0, .7))), 0]);
    ST.state(20 + t, { sep: 1.62, pz: .15, look: up, q: P(t, td, .55), wave: eio(P(t, td + .4, .3)), drops: (i) => { const a = dropAt(c, i); return t < a - .28 ? 0 : t < a ? Math.max(.01, (t - a + .28) / .28) : 1 + (t - a) * 2; } });
    return ST.cam;
  },
  overlay(g, t, c) {
    const td = c('dieta', 1, .4), p = toScreen(new THREE.Vector3(0, ST.top, 0), ST.cam), a = P(t, td + .1, .3);
    ring(g, p.x, Math.max(560, p.y - 100), 92, { a, s: .8 + back(a) * .2, r: 74, k: eo(P(t, td + .15, .7)) });
    note(g, a, 'Ejemplo ilustrativo');
    const w = this.words ? 0 : P(t, c('dieta', 1, 1.2), .15); if (w > 0) { g.save(); g.globalAlpha = w; g.textAlign = 'center'; g.fillStyle = '#1F1B16'; g.font = '500 66px Fraunces'; g.fillText('Así se calcula', W / 2, 300); g.fillStyle = '#C75B3C'; g.font = 'italic 400 70px Fraunces'; g.fillText('tu compatibilidad', W / 2, 382); g.restore(); }
  },
});
// 4 · tu perfil y tus líneas rojas (portada de la web)
const BTN = [20, 1424, 285, 50], LR = [21, 1226, 348, 150], LRT = [45, 1251, 148, 25];
SC.push({
  id: 'perfil', noMark: true, pre: .15, post: .45, scene: ST.s,
  sfx: [{ at: .02, k: 'whoosh', v: .7 }, { at: ['perfil', 1, .1], k: 'tap' }, { at: ['lineas', 1, -.05], k: 'pop' }, { at: ['no', 1, 0], k: 'tap' }],
  update(t, c) {
    const tp = c('perfil', 1, .1), tl = c('lineas', 1, -.1);
    setCam(TOWER, PHONE, eio(P(t, 0, .6)));
    const k0 = P(t, 0, .25); ST.state(30 + t, { sep: 1.62, pz: -.4, q: 1, phone: back(P(t, .05, .6)), drops: (i) => (k0 < 1 ? 5 : 5) });
    ST.ph.show(HOME, lerp(330, 767, eio(P(t, .3, tp - .45))));
    const m = eio(P(t, tp + .3, tl - tp - .3)); ST.cur.at(lerp(300, lerp(230, 150, m), eio(P(t, .4, tp - .5))), lerp(1300, lerp(1458, 1275, m), eio(P(t, .4, tp - .5))), Math.max(tapK(t, tp), tapK(t, tl)), P(t, .35, .25) * (1 - P(t, tl + .2, .2)));
    return ST.cam;
  },
  overlay(g, t, c) {
    const tp = c('perfil', 1, .1), tl = c('lineas', 1, -.1);
    tapWave(g, ST.ph.screen(ST.cam, 230, 1450), P(t, tp, .45)); tapWave(g, ST.ph.screen(ST.cam, 150, 1265), P(t, tl, .45));
    const b = P(t, tp - .15, .3) * (1 - P(t, tl - .15, .2)); mark(g, (x, y) => ST.ph.screen(ST.cam, x, y), BTN, b, '#1F1B16');
    const a = P(t, tl + .12, .35), q = lens(g, HOME, LR, 70, 640, 940, { a, from: ST.ph.screen(ST.cam, 20, 1300) });
    mark(g, q, LRT, P(t, tl + .4, .3)); 
    if (a > 0) { const n = P(t, c('negocias', 1, -.35), .3); g.save(); g.strokeStyle = '#C75B3C'; g.lineWidth = 7; g.lineCap = 'round'; const u = q(46, 1313), v = q(172, 1313); if (n > 0) { g.beginPath(); g.moveTo(u.x, u.y); g.lineTo(lerp(u.x, v.x, eo(n)), u.y); g.stroke(); } g.restore(); }
  },
});
// 5 · cada piso con su % (edificio en sección) y el aviso de línea roja
const PCT = [88, 64, 92], BV = { p: [0, 3.5, 13.6], l: [0, 2.5, 0] };
SC.push({
  id: 'pisos', markY: 1850, pre: .2, post: .55, scene: BL.s,
  sfx: [{ at: .05, k: 'whoosh', v: .6 }, { at: ['cuanto', 1, 0], k: 'pop' }, { at: ['cuanto', 1, .18], k: 'pop' }, { at: ['cuanto', 1, .36], k: 'ding', v: .7 }, { at: ['linea', 1, 0], k: 'tap' }, { at: ['avisa', 1, -.1], k: 'pop' }],
  update(t, c) {
    const k = eo(P(t, 0, 1.6)), z = eio(P(t, c('cruza', 1, -.3), .8)); camAt(BL.cam, mix3([2.6, 5.4, 16.5], BV.p, k), mix3([0, 2.8, 0], BV.l, k)); BL.cam.position.x += Math.sin(t * .6) * .35; BL.cam.position.z -= z * .5;
    BL.state(t, { walk: P(t, .05, 1.7), wave: eio(P(t, c('dentro', 1, -.1), .4)) * (1 - z * .7), red: P(t, c('linea', 1, -.05), .3), best: P(t, c('dentro', 1, -.1), .3) * (1 - P(t, c('cruza', 1, -.2), .3)) });
    return BL.cam;
  },
  overlay(g, t, c) {
    const tc = c('cuanto', 1, 0);
    [0, 1, 2].forEach((f) => { const at = tc + f * .18, a = P(t, at, .3); if (a <= 0) return; const p = toScreen(BL.spot(f), BL.cam); ring(g, p.x - 28, p.y, PCT[f], { a, s: .75 + back(a) * .25, r: 62, k: eo(P(t, at, .8)) }); });
    const v = P(t, c('avisa', 1, -.25), .3), p = toScreen(BL.spot(0, 0), BL.cam); if (v > 0) pop1(g, p.x + 70, p.y + 95, 'Cruza una línea roja', v, { fs: 40, bg: '#C75B3C', fg: '#fff' });
    note(g, P(t, tc, .3), 'Ejemplo ilustrativo');
  },
});
// 6 · cierre: ahora las piezas sí encajan
SC.push({
  id: 'cta', pre: .15, post: 1.5, scene: ST.s, merge: [['Vive', 'es', 'vive-conmigo.es']], noMark: true,
  sfx: [{ at: .5, k: 'tap' }, { at: .52, k: 'ding', v: .8 }, { at: ['Vive', 1, 0], k: 'pop' }, { at: ['cual', 1, -.1], k: 'whoosh', v: .5 }],
  update(t) {
    const k = 1 - Math.pow(P(t, .05, .45), 2), hop = Math.max(0, Math.sin(P(t, .5, .5) * Math.PI)) * .12;
    camAt(ST.cam, [Math.sin(t * .5) * .3, .9, 13], [0, .42, 0]);
    ST.state(50 + t, { sep: lerp(1.5, 1.2, 1 - k), hold: 1 - eio(P(t, .55, .35)), wave: eio(P(t, .6, .35)), pieces: 'ok', gap: k * .6, py: 1.2 + hop + Math.sin(t * 2) * .02, q: 1, pz: -.05 });
    return ST.cam;
  },
  overlay(g, t, c) {
    const a = P(t, .35, .45); g.save(); g.globalAlpha = a; const y0 = 1050 + (1 - eo(a)) * 60;
    g.shadowColor = 'rgba(60,30,10,.22)'; g.shadowBlur = 40; g.shadowOffsetY = 12; g.fillStyle = 'rgba(255,253,249,.98)'; rr(g, 90, y0, W - 180, 580, 44); g.fill(); g.shadowColor = 'transparent';
    if (window.LOGO) g.drawImage(window.LOGO, W / 2 - 50, y0 + 34, 100, 100);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1F1B16'; g.font = '500 52px Fraunces'; g.fillText('Descubre con quién', W / 2, y0 + 200); g.fillStyle = '#C75B3C'; g.font = 'italic 400 52px Fraunces'; g.fillText('encajas de verdad.', W / 2, y0 + 262);
    const u = P(t, c('Vive', 1, -.05), .3); g.save(); g.translate(W / 2, y0 + 352); g.scale(.85 + back(u) * .15, .85 + back(u) * .15); g.globalAlpha = a * (.2 + .8 * u); g.fillStyle = '#1F1B16'; rr(g, -270, -46, 540, 92, 46); g.fill(); g.fillStyle = '#FAF7F2'; g.font = '600 46px Inter'; g.textBaseline = 'middle'; g.fillText('vive-conmigo.es', 0, 2); g.restore();
    const b = P(t, c('cual', 1, -.1), .35); g.globalAlpha = a * b; g.fillStyle = '#1F1B16'; g.font = '600 42px Inter'; g.fillText('¿Cuál es tu línea roja?', W / 2, y0 + 475); g.fillStyle = '#C75B3C'; g.font = 'italic 400 36px Fraunces'; g.fillText('Te leo en comentarios', W / 2, y0 + 530);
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
