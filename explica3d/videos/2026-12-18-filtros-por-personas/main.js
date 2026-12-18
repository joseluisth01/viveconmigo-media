import { THREE, W, H, renderer, ctx, clamp, lerp, eio, eo, back, P, mat, mesh, box, cyl, sphere,
  person, pose, wpos, toScreen, rr, card, drawIcon, ring, buildTimeline, cueFn, captions } from '../../engine.js';
import { loadImages, laptop3d, cursor3d, tapWave, lensW, mark } from '../../web.js';

// Explica la web: los FILTROS POR PERSONAS de /buscar (bloque «Afinidad con los compañeros» + ordenar por «Más compatibles»).
// Portátil 3D con la web real en movimiento (capturas de escritorio, sin sesión) ↔ maqueta de tres pisos con sus compañeros.
const TIMING = window.TIMING, GUION = window.GUION;
renderer.toneMappingExposure = 1.05;
await Promise.all(['500 30px Inter', '600 46px Inter', '400 30px Inter', '500 56px Fraunces', 'italic 400 44px Fraunces'].map((f) => document.fonts.load(f)));
const IMG = await loadImages('assets/web/2026-12-18/escritorio-', ['0', '1', '2', '3', '4', '5']);
const BG = 0xf6ecdf;
const camAt = (cam, p, l) => { cam.position.set(...p); cam.lookAt(...l); };
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const tapK = (t, at) => 1 - Math.abs(clamp((t - at) / .16, -1, 1));
function lights(s, size = 9) {
  s.add(new THREE.HemisphereLight(0xfffaf2, 0xd8c0a4, 1.45));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.4); sun.position.set(-6, 12, 6); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -size, right: size, top: size + 3, bottom: -size - 3, near: 1, far: 50 });
  sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
}

// ════════ tres pisos-maqueta con tejado ════════
const P0 = { skin: 0xf0c3a4, shirt: 0x6f9a8d, pants: 0x3a3f4b, hair: 'bob', hc: 0x2a1a10 };
const FL = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(BG); s.fog = new THREE.Fog(BG, 45, 80);
  const ground = mesh(new THREE.PlaneGeometry(140, 140), mat(0xe9dcc4), 0, -.21, 0, false); ground.rotation.x = -Math.PI / 2; s.add(ground);
  // caminos y árboles
  box(s, 1.3, .02, 18, 0xf3e7d4, 3.3, -.19, 0, { cast: false });
  const tree = (x, z, sc) => { const g = new THREE.Group(); g.position.set(x, -.2, z); g.scale.setScalar(sc); s.add(g); cyl(g, .12, .16, .8, 0x8a6446, 0, .4, 0, 7); sphere(g, .62, 0x7d9f5f, 0, 1.15, 0, 0); sphere(g, .45, 0x6b8f4f, .25, 1.55, .1, 0); return g; };
  const trees = [tree(-3.4, -2.3, 1.1), tree(-3.3, 2.4, .9), tree(3.4, -6.6, 1), tree(-3.5, 6.9, 1.2), tree(3.5, 7.2, .8), tree(-3.6, -6.9, .9)];
  const defs = [
    { z: -4.6, wall: 0xfbf6ee, floor: 0xd6ae84, sofa: 0x8a6f9a, bed: 0x3d5a80, roof: 0xc4623f, ppl: [
      [{ ...P0, shirt: 0xd4a24c, hair: 'long', hc: 0x5a3a22 }, 's', 1], [{ skin: 0x8d5a3b, shirt: 0x3d5a80, pants: 0x23262e, hair: 'curly', hc: 0x1b1210 }, 's', 0], [{ skin: 0xe8b896, shirt: 0xc75b3c, pants: 0x30343f, hair: 'buzz', hc: 0x3a2618 }, 's', 0]] },
    { z: 0, wall: 0xfdf3e6, floor: 0xdcc0a0, sofa: 0x7d8f6a, bed: 0xc75b3c, roof: 0xb85a3a, ppl: [
      [{ ...P0 }, 'm', 0], [{ skin: 0xe0ac8a, shirt: 0xf2efe8, pants: 0x3d5a80, hair: 'short', hc: 0x8a5a32 }, 'm', 0], [{ skin: 0xb07a52, shirt: 0xd98c4a, pants: 0x2b3140, hair: 'bun', hc: 0x1b1210 }, 'm', 0]] },
    { z: 4.6, wall: 0xf7f0f2, floor: 0xcfa680, sofa: 0xc4823f, bed: 0x6f9a8d, roof: 0xc9704a, ppl: [
      [{ skin: 0xf2c9a8, shirt: 0x5e8c4a, pants: 0x30343f, hair: 'short', hc: 0xc0843a, beard: true }, 'w', 1], [{ skin: 0xe3b08f, shirt: 0x9a6fb0, pants: 0x2b3140, hair: 'bob', hc: 0xa4462a }, 'w', 0], [{ skin: 0xd9a47e, shirt: 0x7da0c4, pants: 0x23262e, hair: 'curly', hc: 0x3a2214 }, 'w', 1]] },
  ];
  const flats = defs.map((d, fi) => {
    const g = new THREE.Group(); g.position.z = d.z; g.scale.setScalar(.88); s.add(g);
    box(g, 4.4, .2, 4.2, 0xe2d3bf, 0, -.1, 0); box(g, 4.2, .02, 4.0, d.floor, 0, .01, 0, { cast: false });
    const wl = (w, d2, x, z) => { box(g, w, .9, d2, d.wall, x, .45, z); box(g, w + .002, .03, d2 + .002, 0xc75b3c, x, .915, z, { cast: false }); };
    wl(4.4, .12, 0, -2.1); wl(4.4, .12, 0, 2.1); wl(.12, 4.2, -2.2, 0); wl(.12, 4.2, 2.2, 0); wl(.1, 1.6, -.6, -1.3); wl(.1, 1.6, .9, 1.3);
    const so = new THREE.Group(); so.position.set(1.4, 0, -1.4); g.add(so); box(so, 1.3, .35, .6, d.sofa, 0, .18, 0); box(so, 1.3, .4, .14, d.sofa, 0, .5, -.25);
    box(g, .9, .28, 1.5, 0xe9e1d4, -1.5, .14, 1.2); box(g, .92, .07, 1.1, d.bed, -1.5, .3, 1.35); box(g, .6, .08, .26, 0xffffff, -1.5, .32, .6);
    if (fi === 1) { box(g, .9, .05, .6, 0x8a6446, 1.5, .55, 1.4); box(g, .3, .03, .22, 0xf3ead8, 1.4, .59, 1.35); box(g, .26, .2, .03, 0x2a2a30, 1.7, .66, 1.5); } // escritorio con libros
    if (fi === 0) { cyl(g, .5, .5, .04, 0xd4a24c, 1.3, .02, 1.3, 16, { cast: false }); }
    if (fi === 2) { box(g, .5, .7, .3, 0x6b4a32, 1.75, .35, 1.75); box(g, .44, .06, .26, 0x8a9a6f, 1.75, .72, 1.75); }
    const pot = new THREE.Group(); pot.position.set(-1.8, 0, -1.7); g.add(pot); cyl(pot, .15, .11, .28, 0xc75b3c, 0, .14, 0, 8); sphere(pot, .22, 0x5a8a4f, 0, .45, 0, 0).scale.set(.8, 1.2, .8);
    const ppl = d.ppl.map(([o, kind, smoke], i) => { const p = person(o); p.position.set(-1 + i * 1.05, 0, .1 + (i % 2) * .5); p.rotation.y = .3 - i * .25; g.add(p); p.userData.kind = kind; p.userData.smoke = smoke; return p; });
    // tejado (se levanta)
    const roof = new THREE.Group(); roof.position.y = .98; g.add(roof);
    box(roof, 4.75, .16, 4.55, d.roof, 0, 0, 0); for (let i = -2; i <= 2; i++) box(roof, 4.75, .03, .05, 0xa9502f, 0, .095, i * .9, { cast: false });
    box(roof, .4, .5, .4, 0xe2d3bf, 1.4, .3, -1.2); box(roof, .5, .08, .5, 0xa9502f, 1.4, .56, -1.2);
    return { g, ppl, roof, z0: d.z };
  });
  lights(s, 10);
  const cam = new THREE.PerspectiveCamera(40, W / H, .1, 200);
  // o: roof(i) 0-1 (tejado levantado), on(i) 0-1 (piso que encaja, sube), wave(i), z(i) posición
  function state(t, { roof = () => 1, on = () => 0, wave = () => 0, z = null } = {}) {
    flats.forEach((f, i) => {
      const r = roof(i), k = on(i);
      f.roof.visible = r < .999; f.roof.position.y = .98 + eio(r) * 7; f.roof.rotation.z = eio(r) * .5 * (i % 2 ? 1 : -1); f.roof.rotation.x = eio(r) * .25;
      f.g.position.y = eo(k) * .6; f.g.position.z = z ? z(i) : f.z0; f.g.rotation.y = Math.sin(t * 1.1 + i) * .02;
      f.ppl.forEach((p, j) => { p.visible = r > .3; const wv = Math.max(wave(i), k); pose(p, { bob: Math.abs(Math.sin(t * 6 + j)) * .02 * wv, rax: lerp(-.1 + Math.sin(t * 1.5 + j) * .08, -2.6 + Math.sin(t * 9 + j) * .3, wv), raz: lerp(-.12, -.5, wv), hy: Math.sin(t * .8 + j * 2) * .3 }); });
    });
    trees.forEach((tr, i) => { tr.rotation.z = Math.sin(t * 1.2 + i) * .03; });
  }
  return { s, cam, flats, state };
})();
const FCAM = { p: [2.2, 30.5, 13.8], l: [0, 0, -.6] };
// atenuar un piso (silueta proyectada)
function dimFlat(g, f, k) {
  if (k <= 0) return;
  const all = [];
  for (const [x, z] of [[-2.3, -2.2], [2.3, -2.2], [-2.3, 2.2], [2.3, 2.2]]) for (const yy of [-.2, 2.1]) all.push(toScreen(wpos(f.g, x, yy, z), FL.cam));
  all.sort((a, b) => a.x - b.x || a.y - b.y);
  const cr = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lo = [], up = [];
  for (const p of all) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of all.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  const hull = lo.slice(0, -1).concat(up.slice(0, -1));
  g.fillStyle = `rgba(246,236,223,${.78 * k})`; g.beginPath(); hull.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.closePath(); g.fill();
}
// iconos sobre cada compañero: estudia (Medicina) / estudia / trabaja + fuma o no
function badges(g, a) {
  if (a <= 0) return;
  FL.flats.forEach((f) => f.ppl.forEach((p) => {
    const hp = toScreen(wpos(p.userData.head, 0, .5, 0), FL.cam), k = p.userData.kind;
    g.save(); g.globalAlpha = a; g.translate(hp.x, hp.y); g.scale(.8 + back(a) * .2, .8 + back(a) * .2);
    g.shadowColor = 'rgba(80,50,20,.25)'; g.shadowBlur = 10; g.fillStyle = '#FFFDF9'; rr(g, -50, -24, 100, 48, 24); g.fill(); g.shadowColor = 'transparent';
    drawIcon(g, k === 'w' ? 'brief' : 'grad', -24, 0, 28, k === 'm' ? '#5E8C4A' : k === 'w' ? '#3D5A80' : '#C75B3C');
    drawIcon(g, p.userData.smoke ? 'cig' : 'nocig', 24, 0, 28, p.userData.smoke ? '#8a7f74' : '#5E8C4A');
    g.restore();
  }));
}
const flatTop = (i, y = 1.6) => toScreen(wpos(FL.flats[i].g, 0, y, -2.1), FL.cam);

// ════════ el escritorio con el portátil ════════
const LP = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xf8efe2);
  const fl = mesh(new THREE.PlaneGeometry(40, 30), mat(0xe6cfae), 0, 0, 4, false); fl.rotation.x = -Math.PI / 2; s.add(fl);
  box(s, 26, 12, .2, 0xf7ebda, 0, 6, -3.4); box(s, 26, 1.0, .06, 0xc9d0b4, 0, .5, -3.27, { cast: false });
  // ventana con cielo
  box(s, 3.2, 2.6, .08, 0xffffff, -3.6, 5.6, -3.27); box(s, 2.9, 2.3, .02, 0xbfe0ee, -3.6, 5.6, -3.22, { cast: false }); box(s, .08, 2.3, .04, 0xffffff, -3.6, 5.6, -3.2, { cast: false }); box(s, 2.9, .08, .04, 0xffffff, -3.6, 5.6, -3.2, { cast: false });
  const cloud = new THREE.Group(); cloud.position.set(-3.6, 6.0, -3.19); s.add(cloud); [[-.4, 0, .28], [0, .12, .36], [.4, 0, .26]].forEach(([x, y, r]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 16), new THREE.MeshBasicMaterial({ color: 0xffffff })); m.position.set(x, y, 0); cloud.add(m); });
  // cuadro
  box(s, 1.6, 1.2, .06, 0xd4a24c, 3.4, 5.9, -3.28); box(s, 1.4, 1.0, .02, 0x6f9a8d, 3.4, 5.9, -3.24, { cast: false }); box(s, .7, .5, .02, 0xc75b3c, 3.2, 5.75, -3.22, { cast: false });
  // mesa
  box(s, 8, .16, 3.8, 0xc79b6e, 0, 2.0, -.6); [[-3.7, -2.2], [3.7, -2.2], [-3.7, 1.0], [3.7, 1.0]].forEach(([x, z]) => box(s, .14, 2.0, .14, 0x8a6446, x, 1.0, z));
  const lp = laptop3d(s); lp.g.position.set(0, 2.08, -.4);
  const cur = cursor3d(lp, { size: .1 });
  // planta, taza, libros, lámpara
  const pot = new THREE.Group(); pot.position.set(-3.1, 2.08, -1.6); s.add(pot); cyl(pot, .32, .24, .6, 0xc75b3c, 0, .3, 0, 9); const lv = []; for (let i = 0; i < 9; i++) { const l = sphere(pot, .3, [0x6b8f4f, 0x5a8a4f, 0x7d9f5f][i % 3], Math.cos(i * 2.1) * .28, .85 + (i % 4) * .25, Math.sin(i * 2.1) * .24, 0); l.scale.set(.75, 1.35, .75); lv.push(l); }
  const mug = new THREE.Group(); mug.position.set(2.75, 2.08, .5); s.add(mug); cyl(mug, .22, .2, .45, 0x6f9a8d, 0, .225, 0, 14); const hd = new THREE.Mesh(new THREE.TorusGeometry(.13, .04, 6, 12), mat(0x6f9a8d)); hd.position.set(.25, .25, 0); hd.rotation.y = Math.PI / 2; mug.add(hd);
  [[0xd4a24c, 0], [0x3d5a80, .14], [0xc75b3c, .28]].forEach(([c, y]) => box(s, 1.1, .13, .8, c, 3.0, 2.15 + y, -1.4));
  const lamp = new THREE.Group(); lamp.position.set(-2.7, 2.08, .6); s.add(lamp); cyl(lamp, .3, .34, .08, 0x2a2622, 0, .04, 0, 14); const arm = cyl(lamp, .04, .04, 1.4, 0x2a2622, 0, .75, 0, 6); arm.rotation.z = .3; const sh = cyl(lamp, .12, .38, .4, 0xd4a24c, .42, 1.45, 0, 14); sh.rotation.z = -.5;
  s.add(new THREE.HemisphereLight(0xfffaf2, 0xe0c9ac, 1.5));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.2); sun.position.set(-5, 10, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 9, bottom: -5, near: 1, far: 40 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
  const cam = new THREE.PerspectiveCamera(36, W / H, .1, 100);
  function state(t) { cur.at(0, 0, 0, 0); lv.forEach((l, i) => { l.rotation.z = Math.sin(t * 1.3 + i) * .06; }); cloud.position.x = -3.6 + Math.sin(t * .3) * .25; }
  return { s, cam, lp, cur, state };
})();
const C = JSON.parse('{"buscar":[350,35],"nofum":[209,1528],"med":[189,2393],"est":[198,2554],"ing":[167,2766],"sort":[187,3273]}');
const WIDE = { p: [4.8, 5.6, 8.6], l: [0, 3.3, -1.2] };
const SCREEN = () => LP.lp.scrCam(640, 394, 1330);
const PANEL = (y = 420) => LP.lp.scrCam(205, y, 440);
// rectángulo resaltado sobre la pantalla (x, y, w, h en px CSS de la página)
function markScreen(g, [x, y, w, h], k, col = '#C75B3C') { if (k <= 0) return; const a = LP.lp.screen(LP.cam, x, y), b = LP.lp.screen(LP.cam, x + w, y + h), m = 10 + (1 - eo(k)) * 30; g.save(); g.globalAlpha = clamp(k * 2); g.strokeStyle = col; g.lineWidth = 8; const hh = b.y - a.y + m * 2; rr(g, a.x - m, a.y - m, b.x - a.x + m * 2, hh, Math.min(hh / 2, 40)); g.stroke(); g.restore(); }
const muestra = (g, a, txt = 'Pisos de muestra') => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = '600 25px Inter'; const w = g.measureText(txt).width + 44; g.fillStyle = 'rgba(31,27,22,.82)'; rr(g, W / 2 - w / 2, 1692, w, 48, 24); g.fill(); g.fillStyle = '#FAF7F2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, 1717); g.restore(); };

const SC = [];
// 1 · gancho: pisos bonitos con tejado… se levantan y aparece quién vive dentro
SC.push({
  id: 'hook', pre: .1, post: .4, scene: FL.s,
  sfx: [{ at: ['bonito', 1, 0], k: 'pop' }, { at: ['encajas', 1, -.1], k: 'whoosh', v: .9 }, { at: ['dentro', 1, 0], k: 'ding', v: .6 }],
  update(t, c) {
    const r0 = c('encajas', 1, -.15);
    FL.state(t, { roof: (i) => P(t, r0 + i * .12, .7), wave: (i) => P(t, c('dentro', 1, -.1) + i * .1, .3) });
    const k = eio(P(t, 0, c('dentro', 1, .3)));
    camAt(FL.cam, mix3([7.5, 9, 9.5], FCAM.p, k), mix3([0, .5, -1.5], FCAM.l, k));
    return FL.cam;
  },
  overlay(g, t, c) {
    const b = P(t, c('bonito', 1, -.05), .3) * (1 - P(t, c('encajas', 1, -.2), .25)), p = flatTop(0, 2.2);
    card(g, p.x, Math.max(p.y, 600), 'Piso bonito', { icon: 'heart', a: b, s: .8 + back(b) * .2, fs: 38 });
    const d = P(t, c('dentro', 1, -.05), .3);
    card(g, W / 2, 1530, '¿Quién vive dentro?', { a: d, s: .8 + back(d) * .2, fs: 46, bg: '#C75B3C', fg: '#fff' });
  },
});
// 2 · la web: /buscar en el portátil
SC.push({
  id: 'web', markY: 1850, pre: .2, post: .45, scene: LP.s,
  sfx: [{ at: .05, k: 'whoosh', v: .6 }, { at: ['personas', 1, -.1], k: 'pop' }, { at: ['paredes', 1, 0], k: 'tap' }],
  update(t, c) {
    LP.state(t); const k = eio(P(t, 0, 1.3)), S = SCREEN();
    camAt(LP.cam, mix3(WIDE.p, S.p, k), mix3(WIDE.l, S.l, k));
    LP.lp.show(IMG['0'], lerp(0, 60, P(t, 1, 2.5)));
    LP.cur.at(lerp(820, 640, eio(P(t, .6, 1.2))), lerp(560, 340, eio(P(t, .6, 1.2))), 0, P(t, .5, .3));
    return LP.cam;
  },
  overlay(g, t, c) {
    const a = P(t, c('personas', 1, -.2), .45);
    const at = lensW(g, IMG['0'], [32, 2128, 310, 150], 90, 760, 900, { a, from: LP.lp.screen(LP.cam, 100, 600) });
    mark(g, at, [55, 2228, 264, 46], P(t, c('paredes', 1, -.1), .3), '#E79A80');
    muestra(g, P(t, .3, .3));
  },
});
// 3 · los filtros: abre el panel y marca con quién quieres vivir
const CLK = [['fumen', 'nofum', '1', 'No fuman', 'nocig'], ['Medicina', 'med', '2', 'Medicina', 'grad'], ['estudiantes', 'est', '3', 'Estudiantes', 'check'], ['inglés', 'ing', '4', 'Inglés', 'check']];
const VY = 470; // altura (px CSS de la ventana) a la que queda cada filtro
SC.push({
  id: 'filtros', markY: 1850, pre: .15, post: .45, scene: LP.s,
  sfx: [{ at: ['Buscar', 1, .25], k: 'tap' }, { at: ['filtros', 1, -.1], k: 'whoosh', v: .6 }, ...CLK.flatMap(([w]) => [{ at: [w, 1, 0], k: 'tap' }, { at: [w, 1, .15], k: 'pop', v: .8 }])],
  update(t, c) {
    LP.state(30 + t);
    const tb = c('Buscar', 1, .25), tf = c('filtros', 1, -.25), at = CLK.map(([w]) => c(w, 1, 0));
    // cámara: pantalla entera → panel de filtros
    const S = SCREEN(), Pn = PANEL(VY - 50), k = eio(P(t, tf, .8));
    camAt(LP.cam, mix3(S.p, Pn.p, k), mix3(S.l, Pn.l, k));
    // scroll hasta cada filtro (llega un poco antes de la palabra)
    let sc = lerp(60, 0, eio(P(t, 0, .5)));
    at.forEach((x, i) => { const y = C[CLK[i][1]][1] - VY, prev = i ? at[i - 1] + .15 : tf + .1; sc = lerp(sc, y, eio(P(t, prev, Math.max(.35, x - prev - .3)))); });
    const n = at.filter((x) => t >= x).length, i = Math.max(0, n - 1);
    LP.lp.show(IMG[n ? String(i) : '0'], sc, n ? IMG[CLK[i][2]] : null, n ? P(t, at[i], .15) : 0);
    // cursor: «Buscar piso» del menú y luego cada filtro
    let cx = 640, cy = 300; const go = (x, y, t0, d = .35) => { const q = eio(P(t, t0, d)); cx = lerp(cx, x, q); cy = lerp(cy, y, q); };
    go(C.buscar[0], C.buscar[1] + 8, tb - .55, .45); go(205, sc + 300, tf, .4); at.forEach((x, j) => go(C[CLK[j][1]][0], C[CLK[j][1]][1], x - .4, .32));
    LP.cur.at(cx, cy, Math.max(tapK(t, tb), ...at.map((x) => tapK(t, x))), P(t, .1, .25));
    return LP.cam;
  },
  overlay(g, t, c) {
    const tb = c('Buscar', 1, .25); tapWave(g, LP.lp.screen(LP.cam, ...C.buscar), P(t, tb, .45));
    const tr = P(t, c('fumen', 1, 0), .3);
    if (tr > 0) { g.save(); g.globalAlpha = tr; g.shadowColor = 'rgba(80,50,20,.25)'; g.shadowBlur = 36; g.shadowOffsetY = 10; g.fillStyle = 'rgba(255,253,249,.97)'; rr(g, 70, 1400 + (1 - eo(tr)) * 40, W - 140, 290, 40); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = '#8a7f74'; g.font = '600 24px Inter'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('TUS FILTROS', 112, 1440 + (1 - eo(tr)) * 40); g.restore(); }
    CLK.forEach(([w, key, , txt, ic], j) => {
      const x0 = c(w, 1, 0); tapWave(g, LP.lp.screen(LP.cam, ...C[key]), P(t, x0, .45));
      const a = P(t, x0 + .1, .3); const X = j % 2 ? 770 : 310, Y = 1515 + Math.floor(j / 2) * 105;
      card(g, X, Y, txt, { icon: ic, a, s: .7 + back(a) * .3, fs: 38, bg: '#1F1B16', fg: '#FAF7F2', ic: '#E79A80' });
    });
    const h = P(t, c('elige', 1, -.1), .3) * (1 - P(t, c('fumen', 1, -.2), .2));
    card(g, W / 2, 1560, 'Elige con quién vivir', { a: h, s: .85 + back(h) * .15, fs: 38 });
  },
});
// 4 · solo quedan los pisos que encajan
const ZZ = [-4.6, 0, 4.6];
SC.push({
  id: 'pisos', pre: .15, post: .45, scene: FL.s,
  sfx: [{ at: .05, k: 'whoosh', v: .5 }, { at: ['quedan', 1, 0], k: 'pop' }, { at: ['así', 1, 0], k: 'ding', v: .7 }],
  update(t, c) {
    const q = c('quedan', 1, 0);
    FL.state(20 + t, { on: (i) => (i === 1 ? P(t, q, .45) : 0) });
    const k = eio(P(t, 0, 2.6)); camAt(FL.cam, mix3([FCAM.p[0] + 3, FCAM.p[1] + 3, FCAM.p[2] + 2], FCAM.p, k), FCAM.l);
    return FL.cam;
  },
  overlay(g, t, c) {
    const q = c('quedan', 1, 0);
    badges(g, P(t, .1, .35));
    FL.flats.forEach((f, i) => { if (i !== 1) dimFlat(g, f, P(t, q, .4)); });
    const a = P(t, c('así', 1, -.1), .3), p = flatTop(1, 2.4);
    card(g, p.x, p.y - 20, 'Encaja con tus filtros', { icon: 'check', a, s: .8 + back(a) * .2, fs: 36, bg: '#6B7A4F', fg: '#fff', ic: '#fff', sub: undefined });
    muestra(g, 1, 'Pisos y personas de ejemplo');
  },
});
// 5 · ordenar por «Más compatibles» (web real)
SC.push({
  id: 'orden', markY: 1850, pre: .15, post: .35, scene: LP.s,
  sfx: [{ at: ['perfil', 1, -.05], k: 'pop' }, { at: ['ordena', 1, .1], k: 'tap' }, { at: ['compatibles', 1, 0], k: 'ding', v: .6 }],
  update(t, c) {
    LP.state(50 + t);
    const to = c('ordena', 1, .1), tc = c('compatibles', 1, 0);
    const sc = lerp(C.ing[1] - VY, 2600, eio(P(t, .05, .9)));
    const s = LP.lp.show(IMG['4'], sc, IMG['5'], P(t, tc, .15));
    const vy = C.sort[1] - s; const A = PANEL(VY - 50), B = PANEL(vy - 40), k = eio(P(t, .05, .9));
    camAt(LP.cam, mix3(A.p, B.p, k), mix3(A.l, B.l, k));
    LP.cur.at(lerp(167, C.sort[0], eio(P(t, to - .6, .45))), lerp(C.ing[1], C.sort[1], eio(P(t, to - .6, .45))), Math.max(tapK(t, to), tapK(t, tc)), P(t, 0, .2));
    return LP.cam;
  },
  overlay(g, t, c) {
    const p0 = P(t, c('perfil', 1, -.1), .3);
    card(g, W / 2, 560, 'Tu perfil de convivencia', { icon: 'check', a: p0, s: .85 + back(p0) * .15, fs: 38, bg: '#FFFDF9' });
    tapWave(g, LP.lp.screen(LP.cam, ...C.sort), P(t, c('ordena', 1, .1), .45));
    markScreen(g, [55, 3253, 264, 41], P(t, c('compatibles', 1, -.05), .3));
    const m = P(t, c('compatibles', 1, .05), .3); card(g, W / 2, 1530, 'Más compatibles', { icon: 'heart', a: m, s: .8 + back(m) * .2, fs: 44, bg: '#C75B3C', fg: '#fff', ic: '#fff' });
  },
});
// 6 · el ranking: anillos de % y los pisos se reordenan
const PCT = [78, 92, 61], ORD = [0, -4.6, 4.6];
SC.push({
  id: 'ranking', pre: .1, post: .5, scene: FL.s,
  sfx: [{ at: .05, k: 'whoosh', v: .5 }, { at: ['primero', 1, 0], k: 'ding', v: .6 }, { at: ['encajas', 1, 0], k: 'pop' }],
  update(t, c) {
    const r = eio(P(t, c('primero', 1, -.1), .9));
    FL.state(30 + t, { z: (i) => lerp(ZZ[i], ORD[i], r), on: (i) => (i === 1 ? P(t, c('encajas', 1, -.1), .4) : 0) });
    camAt(FL.cam, mix3(FCAM.p, [FCAM.p[0] - 1.5, FCAM.p[1] - 1, FCAM.p[2]], eio(P(t, 0, 3))), FCAM.l);
    return FL.cam;
  },
  overlay(g, t, c) {
    FL.flats.forEach((f, i) => {
      const a = P(t, .15 + i * .12, .3), p = toScreen(wpos(f.g, 2.0, 1.2, -1.6), FL.cam);
      ring(g, p.x + 60, p.y, PCT[i], { a, s: .7 + back(a) * .3, r: 58, k: eo(P(t, .2 + i * .12, .9)) });
    });
    const a = P(t, c('primero', 1, .3), .3), p = toScreen(wpos(FL.flats[1].g, -1.4, 1.2, -1.9), FL.cam);
    card(g, p.x, p.y - 10, '1º', { a, s: .8 + back(a) * .2, fs: 40, bg: '#6B7A4F', fg: '#fff' });
    muestra(g, P(t, .2, .3), 'Ejemplo ilustrativo');
  },
});
// 7 · cierre
SC.push({
  id: 'cta', pre: .15, post: 1.5, scene: FL.s, merge: [['Vive', 'es', 'vive-conmigo.es']], noMark: true,
  sfx: [{ at: ['gratis', 1, 0], k: 'pop' }, { at: ['Vive', 1, 0], k: 'pop' }, { at: ['filtro', 1, -.1], k: 'whoosh', v: .5 }],
  update(t, c) {
    const k = eio(P(t, 0, 2.4));
    FL.state(40 + t, { z: (i) => ORD[i], wave: () => P(t, .2, .5) });
    camAt(FL.cam, mix3(FCAM.p, [9, 13, 14], k), mix3(FCAM.l, [0, -2.5, 4], k));
    return FL.cam;
  },
  overlay(g, t, c) {
    const a = P(t, .3, .45); g.save(); g.globalAlpha = a; const y0 = 1050 + (1 - eo(a)) * 60;
    g.shadowColor = 'rgba(60,30,10,.22)'; g.shadowBlur = 40; g.shadowOffsetY = 12; g.fillStyle = 'rgba(255,253,249,.98)'; rr(g, 90, y0, W - 180, 560, 44); g.fill(); g.shadowColor = 'transparent';
    if (window.LOGO) g.drawImage(window.LOGO, W / 2 - 50, y0 + 34, 100, 100);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1F1B16'; g.font = '500 54px Fraunces'; g.fillText('Busca por las personas,', W / 2, y0 + 200); g.fillStyle = '#C75B3C'; g.font = 'italic 400 54px Fraunces'; g.fillText('no por las paredes.', W / 2, y0 + 262);
    const u = P(t, c('Vive', 1, -.05), .3); g.save(); g.translate(W / 2, y0 + 352); g.scale(.85 + back(u) * .15, .85 + back(u) * .15); g.globalAlpha = a * (.2 + .8 * u); g.fillStyle = '#1F1B16'; rr(g, -270, -46, 540, 92, 46); g.fill(); g.fillStyle = '#FAF7F2'; g.font = '600 46px Inter'; g.textBaseline = 'middle'; g.fillText('vive-conmigo.es', 0, 2); g.restore();
    const b = P(t, c('filtro', 1, -.1), .35); g.globalAlpha = a * b; g.fillStyle = '#1F1B16'; g.font = '600 40px Inter'; g.fillText('¿Qué filtro marcarías tú primero?', W / 2, y0 + 470); g.fillStyle = '#C75B3C'; g.font = 'italic 400 36px Fraunces'; g.fillText('Te leo en comentarios', W / 2, y0 + 522);
    g.restore();
    const gr = P(t, c('gratis', 1, -.05), .3); if (gr > 0) card(g, W / 2 + 290, 1060, 'Gratis', { a: gr, s: .7 + back(gr) * .3, fs: 36, bg: '#6B7A4F', fg: '#fff' });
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
