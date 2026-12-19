import { THREE, W, H, renderer, ctx, clamp, lerp, eio, eo, back, P, mat, mesh, box, cyl, sphere,
  person, pose, wpos, toScreen, rr, card, drawIcon, ring, buildTimeline, cueFn, captions } from '../../engine.js';
import { loadImages, phone3d, cursor3d, tapWave, lens, mark } from '../../web.js';

// Explica la web: si vives en un piso y sobra una habitación, la publicas tú aunque no seas el propietario
// (/busco-companero-de-piso + etiqueta «Lo publica un inquilino» en /buscar). Maqueta del piso + móvil gigante con la web real.
const TIMING = window.TIMING, GUION = window.GUION;
renderer.toneMappingExposure = 1.05;
await Promise.all(['500 30px Inter', '600 46px Inter', '400 30px Inter', '500 56px Fraunces', 'italic 400 44px Fraunces'].map((f) => document.fonts.load(f)));
const IMG = await loadImages('assets/web/2026-12-19/movil-', ['busco', 'buscar']);

// reparto nuevo
const IRIS = { skin: 0xf0c3a4, shirt: 0x7fb3a8, pants: 0x3a3f4b, hair: 'bob', hc: 0x2a1a10 };
const OLI = { skin: 0xe0ac8a, shirt: 0xd4a24c, pants: 0x2b3140, hair: 'buzz', hc: 0x3a2618, beard: true };
const TU = { skin: 0xb07a52, shirt: 0xc75b3c, pants: 0x30343f, hair: 'curly', hc: 0x1b1210 };
const CAND = [
  { skin: 0xe8b896, shirt: 0x9a6fb0, pants: 0x2b3140, hair: 'long', hc: 0xa4462a },
  { skin: 0xf2c9a8, shirt: 0x6b7a4f, pants: 0x23262e, hair: 'bun', hc: 0xe0b866 },
  { skin: 0x8d5a3b, shirt: 0x3d5a80, pants: 0x2b3140, hair: 'short', hc: 0x1b1210 },
];
const PCT = [78, 93, 61];

function camAt(cam, p, l) { cam.position.set(...p); cam.lookAt(...l); }
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const BG = 0xf6ecdf;
const walkPose = (p, t, w, o = {}) => pose(p, { llx: Math.sin(t * 9) * .45 * w, rlx: -Math.sin(t * 9) * .45 * w, lax: -Math.sin(t * 9) * .3 * w, rax: Math.sin(t * 9) * .3 * w, bob: Math.abs(Math.sin(t * 9)) * .02 * w + Math.sin(t * 2) * .006 * (1 - w), ...o });
const wave = (t) => ({ rax: -2.5 + Math.sin(t * 9) * .1, raz: .45 + Math.sin(t * 9) * .28, rex: -.1 });
const tapK = (t, at) => 1 - Math.abs(clamp((t - at) / .16, -1, 1));

// ════════ el piso (maqueta) + móvil gigante al lado ════════
const PX = 4.7, PZ = 1.4;
const DH = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(BG); s.fog = new THREE.Fog(BG, 32, 64);
  const ground = mesh(new THREE.PlaneGeometry(120, 120), mat(0xefe2d1), 0, -.21, 0, false); ground.rotation.x = -Math.PI / 2; s.add(ground);
  const house = new THREE.Group(); s.add(house);
  const wallC = 0xfbf6ee, cut = 0x6b7a4f, wh = 1.15;
  box(house, 5.0, .2, 8.4, 0xe2d3bf, 0, -.1, 0);
  box(house, 2.7, .02, 8.0, 0xdcb68e, -1.0, .01, 0, { cast: false });
  box(house, 1.9, .02, 8.0, 0xe8dcc6, 1.35, .01, 0, { cast: false });
  const wall = (w, d, x, z) => { box(house, w, wh, d, wallC, x, wh / 2, z); box(house, w + .002, .03, d + .002, cut, x, wh + .015, z, { cast: false }); };
  wall(5.0, .14, 0, -4.13); wall(.14, 8.4, -2.43, 0); wall(.14, 8.4, 2.43, 0); wall(5.0, .14, 0, 4.13);
  wall(2.7, .1, -1.0, -1.35); wall(2.7, .1, -1.0, 1.35);
  [-2.75, 0, 2.75].forEach((z) => { wall(.1, .95, .38, z - .85); wall(.1, .95, .38, z + .85); });
  wall(1.3, .1, 1.77, -1.6);
  box(house, 1.9, .02, 2.4, 0xd9b48a, 1.4, .02, -2.85, { cast: false });
  const bed = (x, z, col) => { const b = new THREE.Group(); b.position.set(x, 0, z); house.add(b); box(b, 1.0, .3, 1.7, 0xe9e1d4, 0, .15, 0); if (col) box(b, 1.02, .08, 1.3, col, 0, .33, .2); box(b, .7, .1, .3, 0xffffff, 0, .34, -.62); box(b, 1.0, .5, .08, 0xa07850, 0, .25, -.86); return b; };
  bed(-1.75, -2.95, 0xd4a24c); bed(-1.75, 2.55, 0x9a6fb0); bed(1.75, -3.1, null);
  // habitación libre: luz en el suelo, cajas de mudanza y lámpara
  const freeGlow = mesh(new THREE.PlaneGeometry(1.85, 2.35), new THREE.MeshBasicMaterial({ color: 0xffd9a8, transparent: true, opacity: 0, depthWrite: false }), 1.4, .04, -2.85, false);
  freeGlow.rotation.x = -Math.PI / 2; house.add(freeGlow);
  box(house, .42, .32, .36, 0xc9a275, 1.05, .16, -2.05); box(house, .32, .24, .3, 0xd8b48a, 1.1, .44, -2.05); box(house, .44, .02, .04, 0xb08a5e, 1.05, .325, -2.05, { cast: false });
  cyl(house, .03, .03, .9, 0x6b4a32, 2.1, .45, -2.0, 6); cyl(house, .18, .12, .2, 0xfff1d6, 2.1, .95, -2.0, 10);
  // muebles
  box(house, 1.2, .01, .8, 0xbcd0c4, -1.3, .02, -1.95, { cast: false });
  box(house, 1.1, .06, .55, 0x8a6446, -1.6, .74, -.85); [[-.5, -.22], [.5, -.22], [-.5, .22], [.5, .22]].forEach(([a, b]) => box(house, .05, .72, .05, 0x6b4a32, -1.6 + a, .36, -.85 + b));
  box(house, .3, .04, .22, 0x3d5a80, -1.5, .79, -.8); box(house, .26, .2, .03, 0x2a2a30, -1.95, .88, -1.05);
  const shelf = new THREE.Group(); shelf.position.set(-2.2, 0, -3.6); house.add(shelf); box(shelf, .35, 1.0, .3, 0xa07850, 0, .5, 0); [0xc75b3c, 0x6b7a4f, 0xd4a24c, 0x3d5a80].forEach((c, i) => box(shelf, .08, .22, .2, c, -.1 + i * .07, .78, 0));
  const plant = (par, x, z, sc = 1) => { const pot = new THREE.Group(); pot.position.set(x, 0, z); pot.scale.setScalar(sc); par.add(pot); cyl(pot, .16, .12, .3, 0xc75b3c, 0, .15, 0, 8); for (let i = 0; i < 6; i++) { const lf = sphere(pot, .17, [0x5a8a4f, 0x6b8f4f][i % 2], Math.cos(i) * .1, .45 + (i % 3) * .12, Math.sin(i * 2) * .1, 0); lf.scale.set(.7, 1.2, .7); } return pot; };
  plant(house, -2.1, .95); plant(house, -.2, -1.1, .7); plant(house, 2.15, 1.0, .8); plant(house, -2.1, 3.85, .6);
  box(house, 1.1, .01, .8, 0xe6c9a8, -1.2, .02, 3.45, { cast: false });
  const sofa = new THREE.Group(); sofa.position.set(2.0, 0, 2.2); sofa.rotation.y = -Math.PI / 2; house.add(sofa);
  box(sofa, 1.6, .38, .7, 0xc4823f, 0, .19, 0); box(sofa, 1.6, .45, .16, 0xc4823f, 0, .55, -.28);
  box(house, .6, .3, .5, 0x8a6446, 1.2, .15, 2.2); box(house, 1.3, .01, 1.6, 0xd9e0cc, 1.3, .02, 2.2, { cast: false });
  box(house, .9, .02, .5, 0x7a5a3a, 1.35, .03, 3.85, { cast: false });
  // gente del piso
  const iris = person(IRIS); iris.position.set(-1.0, 0, -2.4); iris.rotation.y = .5; house.add(iris);
  const oli = person(OLI); oli.position.set(-1.6, 0, -.25); oli.rotation.y = Math.PI; house.add(oli);
  const chair = new THREE.Group(); chair.position.set(-1.6, 0, -.28); house.add(chair); box(chair, .45, .05, .45, 0x6b4a32, 0, .46, 0); box(chair, .45, .45, .05, 0x6b4a32, 0, .7, .22); [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]].forEach(([a, b]) => box(chair, .04, .46, .04, 0x5b3d28, a, .23, b));
  const tu = person(TU); house.add(tu);
  const dog = new THREE.Group(); dog.position.set(-1.2, 0, 3.0); dog.rotation.y = .8; house.add(dog); const dc = 0xe9c48f;
  sphere(dog, .17, dc, 0, .2, 0, 1).scale.set(.8, .8, 1.35); const dh = sphere(dog, .12, dc, 0, .36, .22, 1); [-.08, .08].forEach((x) => { const e = sphere(dog, .05, 0x8a5a32, x, .4, .22, 0); e.scale.set(.6, 1.4, .6); }); const dtail = cyl(dog, .025, .015, .2, dc, 0, .3, -.24, 5); dtail.rotation.x = -.9;
  [[-.08, .14], [.08, .14], [-.08, -.14], [.08, -.14]].forEach(([x, z]) => cyl(dog, .03, .03, .14, dc, x, .07, z, 5));
  // fuera: candidatos y móvil gigante
  const cands = CAND.map((o) => { const p = person(o); s.add(p); return p; });
  const bags = cands.map((p, i) => { const b = new THREE.Group(); s.add(b); box(b, .34, .48, .2, [0xd4a24c, 0xc75b3c, 0x6f9a8d][i], 0, .24, 0); box(b, .18, .03, .03, 0x2a2622, 0, .52, 0); return b; });
  const ph = phone3d(s); ph.g.position.set(PX, -.2, PZ); const cur = cursor3d(ph);
  const tu2 = (() => { const p = person(TU), hd = p.userData.head, ch = hd.children; s.add(p);
    ch[3].position.y += .062; ch[3].position.z -= .045; ch.slice(4).forEach((m) => { if (m.position.z > -.02) { m.position.y += .085; m.position.z -= .045; } });
    [1, 2].forEach((i) => { ch[i].scale.set(1.35, 1.6, 1.1); ch[i].position.set(i === 1 ? -.058 : .058, .012, .15); });
    const sm = mesh(new THREE.TorusGeometry(.045, .009, 5, 10, Math.PI * .8), mat(0x7a3524), 0, -.05, .148, false); sm.rotation.z = Math.PI * 1.1; hd.add(sm); return p; })();
  const pl2 = [plant(s, PX + 1.55, PZ + .6, 1.5), plant(s, PX - 1.65, PZ - .4, 1.15)];
  const rug = cyl(s, 2.1, 2.1, .02, 0xf0dcc4, PX, -.19, PZ + 1.0, 40, { cast: false }); cyl(s, 1.85, 1.85, .02, 0xe6b89c, PX, -.185, PZ + 1.0, 40, { cast: false });
  s.add(new THREE.HemisphereLight(0xfffaf2, 0xd8c0a4, 1.45));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.5); sun.position.set(-6, 11, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -9, right: 10, top: 11, bottom: -9, near: 1, far: 45 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
  const cam = new THREE.PerspectiveCamera(36, W / H, .1, 200);
  // o: free (luz habitación libre), tu: 'hall' | 'door' | null, phone 0-1, ry, cand: fn(i) → {x, z, ry, walk, o}
  function state(t, o = {}) {
    const st = (Math.sin(t * 1.6) + 1) / 2;
    pose(iris, { lax: -2.9 + st * .2, laz: .25, rax: -2.9 + st * .2, raz: -.25, lex: -.2, rex: -.2, hx: -.15 });
    pose(oli, { sit: true, lax: -.9, lex: -.8, rax: -.9 + Math.sin(t * 4) * .15, raz: -.12, rex: -.8, hx: .35 }); oli.userData.hip.position.y = .48;
    dtail.rotation.z = Math.sin(t * 8) * .6; dh.rotation.y = Math.sin(t * .9) * .3;
    freeGlow.material.opacity = (o.free || 0) * (.45 + .2 * Math.sin(t * 5));
    tu.visible = !!o.tu;
    if (o.tu === 'hall') { tu.position.set(1.05, 0, -1.05); tu.rotation.y = Math.PI - .25; }
    if (o.tu === 'door') { tu.position.set(1.3, 0, 3.15); tu.rotation.y = 0; }
    if (o.tuPose) pose(tu, o.tuPose); else walkPose(tu, t, 0);
    ph.g.visible = (o.phone || 0) > .001; ph.g.position.y = lerp(-5.0, -.2, o.phone || 0); ph.g.rotation.y = (o.ry || 0) + Math.sin(t * .9) * .04;
    cur.at(0, 0, 0, 0);
    tu2.visible = !!o.tu2; if (o.tu2) { tu2.position.set(PX - 1.42, -.2, PZ + 1.0); tu2.scale.setScalar(.8); tu2.rotation.y = .35; walkPose(tu2, t, 0, o.tu2Pose || {}); }
    cands.forEach((p, i) => { const c = o.cand ? o.cand(i) : null; p.visible = bags[i].visible = !!c; if (!c) return; p.position.set(c.x, 0, c.z); p.rotation.y = c.ry; walkPose(p, t + i, c.walk, c.o || {}); bags[i].position.set(c.x + .38 * Math.cos(c.ry), 0, c.z - .38 * Math.sin(c.ry)); bags[i].rotation.y = c.ry; bags[i].visible = c.bag !== false; });
    pl2.forEach((p, i) => { p.rotation.z = Math.sin(t * 1.1 + i) * .02; });
  }
  return { s, cam, house, state, ph, cur, tu, tu2, cands, iris, oli };
})();
const FREE = [1.4, .6, -2.85];
const OV = { p: [8.6, 11.2, 12.4], l: [1.9, .3, -.3] };
const PC = { p: [PX, 2.3, PZ + 9.4], l: [PX, 2.37, PZ] };
const MATCH = { p: [1.6, 8.6, 13.8], l: [1.15, .2, 2.9] };
const muestra = (g, a, tx = 'Pisos de muestra') => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = '600 25px Inter'; const w = g.measureText(tx).width + 44; g.fillStyle = 'rgba(31,27,22,.82)'; rr(g, W / 2 - w / 2, 1692, w, 48, 24); g.fill(); g.fillStyle = '#FAF7F2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(tx, W / 2, 1717); g.restore(); };
const C = { // coords.json (px CSS)
  h1: [14, 140, 362, 250], cta: [20, 539, 350, 52], owner: [20, 673, 350, 16],
  step01: [20, 984, 350, 234], step02: [20, 1242, 350, 234], d02: [49, 1367, 292, 80], t01: [49, 1073, 292, 28],
  tag: [39, 3535, 148, 24], cardTxt: [20, 3418, 350, 190], cardTop: 3175,
};

const SC = [];
// 1 · gancho: la habitación libre brilla y nadie la anuncia
SC.push({
  id: 'hook', pre: .1, post: .35, scene: DH.s,
  sfx: [{ at: .12, k: 'pop' }, { at: ['casero', 1, -.1], k: 'whoosh', v: .6 }, { at: ['anuncia', 1, 0], k: 'pop', v: .8 }],
  update(t, c) {
    const k = eio(P(t, c('casero', 1, -.3), 1.5));
    camAt(DH.cam, mix3([4.4, 9.0, 2.6], OV.p, k), mix3([1.0, 0, -2.3], OV.l, k));
    const sh = P(t, c('anuncia', 1, -.1), .3);
    DH.state(t, { free: 1, tu: 'hall', tuPose: { lax: lerp(0, -.5, sh), laz: lerp(.12, .9, sh), lex: lerp(0, -1.4, sh), rax: lerp(0, -.5, sh), raz: lerp(-.12, -.9, sh), rex: lerp(0, -1.4, sh), hz: Math.sin(t * 3) * .12 * sh } });
    return DH.cam;
  },
  overlay(g, t, c) {
    const a = P(t, .12, .3), fp = toScreen(new THREE.Vector3(FREE[0], 1.75, FREE[2]), DH.cam);
    card(g, fp.x, fp.y, 'Habitación libre', { icon: 'key', a, s: .8 + back(a) * .2, fs: 40 });
    const b = P(t, c('anuncia', 1, -.05), .3), hp = toScreen(wpos(DH.tu.userData.head, 0, .5, 0), DH.cam);
    card(g, hp.x + 60, hp.y + 120, '¿Quién la anuncia?', { a: b, s: .8 + back(b) * .2, fs: 38, bg: '#C75B3C', fg: '#fff' });
  },
});
// 2 · la web: el móvil sale junto al piso con /busco-companero-de-piso
SC.push({
  id: 'web', pre: .1, post: .4, scene: DH.s, markY: 1850,
  sfx: [{ at: .1, k: 'whoosh', v: .8 }, { at: ['publicas', 1, 0], k: 'tap' }, { at: ['seas', 1, -.1], k: 'pop' }, { at: ['propietario', 1, 0], k: 'ding', v: .6 }],
  update(t, c) {
    const T = 10 + t, k = eio(P(t, 0, 1.15)), tp = c('publicas', 1, 0);
    DH.state(T, { free: 1, phone: back(P(t, .05, .85)), ry: lerp(-.7, -.08, eo(P(t, .05, 1.3))), tu2: true, tu2Pose: t < tp - .5 ? wave(T) : { rax: -1.4, raz: -.5, rex: -.3, hy: .4 } });
    camAt(DH.cam, mix3(OV.p, PC.p, k), mix3(OV.l, PC.l, k));
    DH.ph.show(IMG.busco, 0);
    DH.cur.at(lerp(300, 200, eio(P(t, tp - .7, .55))), lerp(760, 565, eio(P(t, tp - .7, .55))), tapK(t, tp), P(t, tp - .8, .25) * (1 - P(t, c('seas', 1, 0), .2)));
    return DH.cam;
  },
  overlay(g, t, c) {
    tapWave(g, DH.ph.screen(DH.cam, 195, 565), P(t, c('publicas', 1, 0), .45));
    const a = P(t, c('seas', 1, -.2), .4), at = lens(g, IMG.busco, C.h1, 95, 600, 890, { a, from: DH.ph.screen(DH.cam, 20, 160) });
    mark(g, at, [40, 300, 312, 80], P(t, c('seas', 1, 0), .3));
  },
});
// 3 · los pasos reales de la página
SC.push({
  id: 'pasos', pre: .15, post: .45, scene: DH.s, markY: 1850,
  sfx: [{ at: .05, k: 'whoosh', v: .6 }, { at: ['perfil', 1, -.1], k: 'pop' }, { at: ['zona', 1, -.1], k: 'pop' }, { at: ['precio', 1, -.05], k: 'tap' }, { at: ['fotos', 1, -.05], k: 'tap' }, { at: ['normas', 1, -.05], k: 'tap' }, { at: ['tanto', 1, -.1], k: 'ding', v: .7 }],
  update(t, c) {
    const T = 20 + t, z = c('zona', 1, -.3);
    DH.state(T, { free: 1, phone: 1, ry: lerp(-.08, .1, eio(P(t, 0, 4))), tu2: true, tu2Pose: { rax: -1.4, raz: -.5, rex: -.3, hy: .4 } });
    camAt(DH.cam, PC.p, PC.l);
    const sc = lerp(0, 900, eio(P(t, 0, .9))) + lerp(0, 290, eio(P(t, z, .8)));
    DH.ph.show(IMG.busco, sc);
    return DH.cam;
  },
  overlay(g, t, c) {
    const z = c('zona', 1, -.3);
    const a1 = P(t, c('perfil', 1, -.25), .35) * (1 - P(t, z, .2));
    const at1 = lens(g, IMG.busco, C.step01, 95, 610, 890, { a: a1, from: DH.ph.screen(DH.cam, 20, 984) });
    mark(g, at1, C.t01, P(t, c('perfil', 1, 0), .3) * (1 - P(t, z, .2)));
    const a2 = P(t, z, .35), at2 = lens(g, IMG.busco, C.step02, 95, 610, 890, { a: a2, from: DH.ph.screen(DH.cam, 20, 1242) });
    if (a2 > 0) {
      const ws = [['zona', [47, 1367, 42, 20]], ['precio', [93, 1367, 46, 20]], ['fotos', [141, 1367, 120, 20]], ['normas', [288, 1367, 54, 20]], ['propietario', [222, 1387, 98, 20]]];
      ws.forEach(([w, r]) => mark(g, at2, r, P(t, c(w, 1, -.08), .25)));
    }
    const o = P(t, c('tanto', 1, -.1), .3); card(g, W / 2, 1330, 'El propietario, al tanto', { icon: 'check', a: o, s: .8 + back(o) * .2, fs: 40, bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
  },
});
// 4 · sale en el buscador con su etiqueta
SC.push({
  id: 'buscador', pre: .15, post: .5, scene: DH.s, markY: 1850,
  sfx: [{ at: .05, k: 'tap' }, { at: ['buscador', 1, -.25], k: 'whoosh', v: .8 }, { at: ['etiqueta', 1, -.1], k: 'pop' }, { at: ['inquilino', 1, -.1], k: 'ding', v: .7 }],
  update(t, c) {
    const T = 30 + t, s0 = c('buscador', 1, -.35);
    DH.state(T, { free: 1, phone: 1, ry: lerp(.1, -.1, eio(P(t, 0, 4))), tu2: true, tu2Pose: t > c('inquilino', 1, 0) ? wave(T) : { rax: -1.4, raz: -.5, rex: -.3, hy: .4 } });
    camAt(DH.cam, PC.p, PC.l);
    const sc = lerp(0, C.cardTop - 140, eio(P(t, s0, 1.2)));
    if (t < .45) DH.ph.show(IMG.busco, 1190, IMG.buscar, P(t, .1, .3)); else DH.ph.show(IMG.buscar, sc);
    DH.cur.at(lerp(330, 110, eio(P(t, c('etiqueta', 1, -.6), .5))), lerp(700, 3547, eio(P(t, c('etiqueta', 1, -.6), .5))) , tapK(t, c('inquilino', 1, -.1)), P(t, c('etiqueta', 1, -.7), .25) * (1 - P(t, c('inquilino', 1, .5), .2)));
    return DH.cam;
  },
  overlay(g, t, c) {
    const a = P(t, c('etiqueta', 1, -.15), .4), at = lens(g, IMG.buscar, C.cardTxt, 95, 620, 890, { a, from: DH.ph.screen(DH.cam, 20, 3420) });
    mark(g, at, C.tag, P(t, c('inquilino', 1, -.1), .3));
    muestra(g, P(t, c('buscador', 1, 0), .3));
  },
});
// 5 · quien la ve sabe cuánto encaja contigo (dibujado: el % solo se ve con sesión iniciada)
SC.push({
  id: 'match', pre: .2, post: .5, scene: DH.s,
  sfx: [{ at: .1, k: 'whoosh', v: .6 }, { at: ['cuanto', 1, -.1], k: 'ding', v: .7 }, { at: ['escribirte', 1, -.05], k: 'pop' }],
  update(t, c) {
    const T = 40 + t, k = eio(P(t, 0, 1.3));
    camAt(DH.cam, mix3(PC.p, MATCH.p, k), mix3(PC.l, MATCH.l, k));
    const w = eo(P(t, .2, 1.4)), xs = [.15, 1.3, 2.45];
    DH.state(T, { free: 1, tu: 'door', tuPose: t > c('escribirte', 1, .1) ? wave(T) : {}, phone: 1 - eio(P(t, 0, .7)), ry: -.1,
      cand: (i) => ({ x: xs[i], z: lerp(9.0 + i * .4, 5.15, w), ry: Math.PI, walk: w < .99 ? 1 : 0, o: w >= .99 && i === 1 && t > c('escribirte', 1, 0) ? wave(T) : {} }) });
    return DH.cam;
  },
  overlay(g, t, c) {
    DH.cands.forEach((p, i) => { const hp = toScreen(wpos(p.userData.head, 0, .45, 0), DH.cam), ra = P(t, c('cuanto', 1, -.15 + [0.15, 0, .3][i]), .3);
      ring(g, hp.x, hp.y - 70, PCT[i], { a: ra, s: (.6 + back(ra) * .4) * (i === 1 ? 1 : .82), r: 58, k: eo(P(t, c('cuanto', 1, [0.15, 0, .3][i]), .9)) }); });
    const tp = toScreen(wpos(DH.tu.userData.head, 0, .45, 0), DH.cam), ta = P(t, .5, .3);
    card(g, tp.x, tp.y - 55, 'Tú', { a: ta, fs: 32, bg: '#C75B3C', fg: '#fff' });
    const m = P(t, c('escribirte', 1, -.1), .5);
    if (m > 0) { const a = toScreen(wpos(DH.cands[1].userData.head, 0, .2, 0), DH.cam), b = toScreen(wpos(DH.tu.userData.head, 0, .2, 0), DH.cam), x = lerp(a.x, b.x, eio(m)), y = lerp(a.y, b.y, eio(m)) - Math.sin(Math.PI * m) * 160;
      g.save(); g.globalAlpha = clamp(m * 3) * (1 - P(m, .92, .08)); g.translate(x, y); g.fillStyle = '#FFFDF9'; g.shadowColor = 'rgba(80,50,20,.3)'; g.shadowBlur = 20; rr(g, -50, -36, 100, 66, 24); g.fill(); g.beginPath(); g.moveTo(-18, 28); g.lineTo(-30, 50); g.lineTo(4, 28); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = '#C75B3C'; [-24, 0, 24].forEach((d) => { g.beginPath(); g.arc(d, -3, 7, 0, 7); g.fill(); }); g.restore(); }
    const e = P(t, c('escribirte', 1, .2), .3); card(g, W / 2, 1520, 'Antes de escribirte', { icon: 'check', a: e, s: .8 + back(e) * .2, fs: 40, bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
    muestra(g, P(t, .6, .3), 'Ejemplo ilustrativo');
  },
});
// 6 · cierre: entra quien encaja y panel final
SC.push({
  id: 'cta', pre: .15, post: 1.8, scene: DH.s, merge: [['Vive', 'es', 'vive-conmigo.es']], noMark: true,
  sfx: [{ at: ['gratis', 1, -.05], k: 'pop' }, { at: ['Vive', 1, 0], k: 'pop' }, { at: ['compi', 1, -.1], k: 'ding', v: .6 }],
  update(t, c) {
    const T = 50 + t, k = eio(P(t, 0, 2.2));
    camAt(DH.cam, mix3(MATCH.p, [Math.sin(t * .3) * 1.5 + 6.5, 17.5, 11.5], k), mix3(MATCH.l, [.6, -2.2, -1.6], k));
    const n = P(t, .1, 2.6), p1 = [1.3, 5.15], p2 = [.85, -1.0], p3 = [1.3, -2.6];
    const pp = n < .7 ? [lerp(p1[0], p2[0], eio(n / .7)), lerp(p1[1], p2[1], eio(n / .7))] : [lerp(p2[0], p3[0], eio((n - .7) / .3)), lerp(p2[1], p3[1], eio((n - .7) / .3))];
    const g2 = eo(P(t, .1, 1.6));
    DH.state(T, { free: 1 - P(t, 2.4, .5), tu: 'door', tuPose: wave(T),
      cand: (i) => (i === 1 ? { x: pp[0], z: pp[1], ry: Math.PI, walk: n < .99 ? 1 : 0, bag: true } : { x: i === 0 ? lerp(.15, -4.5, g2) : lerp(2.45, 6.5, g2), z: 5.15 + g2, ry: i === 0 ? -Math.PI / 2 : Math.PI / 2, walk: g2 < .99 ? 1 : 0 }) });
    DH.tu.rotation.y = lerp(0, Math.PI, eo(P(t, .3, .5)));
    return DH.cam;
  },
  overlay(g, t, c) {
    const a = P(t, .3, .45); g.save(); g.globalAlpha = a; const y0 = 1080 + (1 - eo(a)) * 60;
    g.shadowColor = 'rgba(60,30,10,.22)'; g.shadowBlur = 40; g.shadowOffsetY = 12; g.fillStyle = 'rgba(255,253,249,.98)'; rr(g, 90, y0, W - 180, 540, 44); g.fill(); g.shadowColor = 'transparent';
    if (window.LOGO) g.drawImage(window.LOGO, W / 2 - 50, y0 + 30, 100, 100);
    const u = P(t, c('Vive', 1, -.05), .3); g.save(); g.translate(W / 2, y0 + 196); g.scale(.85 + back(u) * .15, .85 + back(u) * .15); g.globalAlpha = a * (.2 + .8 * u); g.fillStyle = '#1F1B16'; rr(g, -270, -48, 540, 96, 48); g.fill(); g.fillStyle = '#FAF7F2'; g.font = '600 46px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('vive-conmigo.es', 0, 2); g.restore();
    const b = P(t, c('pedirias', 1, -.1), .35); g.globalAlpha = a * b; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1F1B16'; g.font = '500 56px Fraunces'; g.fillText('¿Qué le pedirías', W / 2, y0 + 334); g.fillText('a tu próximo compi?', W / 2, y0 + 402); g.fillStyle = '#C75B3C'; g.font = 'italic 400 44px Fraunces'; g.fillText('Te leo en comentarios', W / 2, y0 + 476); g.restore();
    const gr = P(t, c('gratis', 1, -.05), .3); card(g, W / 2, y0 - 40, 'Publica tu habitación gratis', { icon: 'key', a: gr * a, s: .8 + back(gr) * .2, fs: 38, bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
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
  captions(ctx, sc, t, { y: 330, fs: 62, light: true });
  if (!S.noMark) { ctx.save(); ctx.font = '600 28px Inter'; ctx.letterSpacing = '3px'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(31,27,22,.4)'; ctx.fillText('@VIVECONMIGOAPP', W / 2, S.markY || 1668); ctx.restore(); }
};
window.frame = (T, q = .92) => { window.render(T); return document.getElementById('out').toDataURL('image/jpeg', q); };
window.READY = true;
