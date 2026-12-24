import { THREE, W, H, renderer, ctx, clamp, lerp, eio, eo, back, P, mat, mesh, box, cyl, sphere,
  person, pose, wpos, toScreen, rr, card, drawIcon, ring, buildTimeline, cueFn, captions } from '../../engine.js';
import { loadImages, laptop3d, cursor3d, tapWave, lens, lensW, mark } from '../../web.js';

// Explica la web: si vives en un piso, publicas tú la habitación libre (sin ser el propietario) y eliges quién entra:
// perfil de convivencia, zona/precio/fotos/normas, líneas rojas y, en cada solicitud, en qué encajáis y dónde chocaríais.
// PORTÁTIL 3D con la página real /busco-companero-de-piso (captura de escritorio, sin sesión) ↔ maqueta del piso.
// Lo que solo se ve con sesión (la solicitud con su %) va dibujado como ejemplo ilustrativo.
const TIMING = window.TIMING, GUION = window.GUION;
renderer.toneMappingExposure = 1.05;
await Promise.all(['500 30px Inter', '600 46px Inter', '400 30px Inter', '500 56px Fraunces', 'italic 400 44px Fraunces'].map((f) => document.fonts.load(f)));
const IMG = await loadImages('assets/web/2026-12-24/', ['escritorio-busco', 'movil-busco']);
const PAGE = IMG['escritorio-busco'], MOB = IMG['movil-busco'];
const BG = 0xf6ecdf;
const camAt = (cam, p, l) => { cam.position.set(...p); cam.lookAt(...l); };
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const tapK = (t, at) => 1 - Math.abs(clamp((t - at) / .16, -1, 1));
const walkPose = (p, t, w, o = {}) => pose(p, { llx: Math.sin(t * 9) * .45 * w, rlx: -Math.sin(t * 9) * .45 * w, lax: -Math.sin(t * 9) * .3 * w, rax: Math.sin(t * 9) * .3 * w, bob: Math.abs(Math.sin(t * 9)) * .02 * w + Math.sin(t * 2) * .006 * (1 - w), ...o });
const wave = (t) => ({ rax: -2.5 + Math.sin(t * 9) * .1, raz: .45 + Math.sin(t * 9) * .28, rex: -.1 });
const PHONE_POSE = { rax: -1.25, raz: -.2, rex: -.9, lax: -.3, hx: .35 };
const pill = (g, a, txt, y = 1717) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = '600 25px Inter'; const w = g.measureText(txt).width + 44; g.fillStyle = 'rgba(31,27,22,.82)'; rr(g, W / 2 - w / 2, y - 25, w, 48, 24); g.fill(); g.fillStyle = '#FAF7F2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, y); g.restore(); };
// chip con icono de "línea roja" (círculo tachado)
function redChip(g, x, y, txt, a) {
  if (a <= 0) return; g.save(); g.globalAlpha = clamp(a * 2); g.translate(x, y); const s = .75 + back(a) * .25; g.scale(s, s);
  g.font = '600 36px Inter'; const w = g.measureText(txt).width + 110;
  g.shadowColor = 'rgba(80,50,20,.22)'; g.shadowBlur = 24; g.shadowOffsetY = 8; g.fillStyle = '#FFFDF9'; rr(g, -w / 2, -40, w, 80, 40); g.fill(); g.shadowColor = 'transparent';
  g.strokeStyle = '#C75B3C'; g.lineWidth = 4; rr(g, -w / 2, -40, w, 80, 40); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.arc(-w / 2 + 44, 0, 17, 0, 7); g.moveTo(-w / 2 + 32, -12); g.lineTo(-w / 2 + 56, 12); g.stroke();
  g.fillStyle = '#1F1B16'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(txt, -w / 2 + 76, 2); g.restore();
}

// reparto nuevo
const IRENE = { skin: 0xf2c9a8, shirt: 0x7da0c4, pants: 0x3a3f4b, hair: 'long', hc: 0xa4462a };
const MARCOS = { skin: 0xc98e6a, shirt: 0x6b7a4f, pants: 0x23262e, hair: 'curly', hc: 0x2a1a10, beard: true };
const TU = { skin: 0xf0c3a4, shirt: 0xc75b3c, pants: 0x2b3140, hair: 'short', hc: 0x3a2618 };
const SARA = { skin: 0x8d5a3b, shirt: 0xd4a24c, pants: 0x30343f, hair: 'curly', hc: 0x1b1210 };

// ════════ el piso (maqueta) ════════
const DH = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(BG); s.fog = new THREE.Fog(BG, 32, 64);
  const ground = mesh(new THREE.PlaneGeometry(120, 120), mat(0xefe2d1), 0, -.21, 0, false); ground.rotation.x = -Math.PI / 2; s.add(ground);
  box(s, 8, .03, 2.4, 0xf3e7d4, .5, -.19, 5.6, { cast: false });
  const house = new THREE.Group(); s.add(house);
  const wallC = 0xfbf3ea, cut = 0x6f9a8d, wh = 1.15;
  box(house, 5.0, .2, 8.4, 0xe2d3bf, 0, -.1, 0);
  box(house, 2.7, .02, 8.0, 0xd9b48c, -1.0, .01, 0, { cast: false });
  box(house, 1.9, .02, 8.0, 0xeadcc6, 1.35, .01, 0, { cast: false });
  const wall = (w, d, x, z) => { box(house, w, wh, d, wallC, x, wh / 2, z); box(house, w + .002, .03, d + .002, cut, x, wh + .015, z, { cast: false }); };
  wall(5.0, .14, 0, -4.13); wall(.14, 8.4, -2.43, 0); wall(.14, 8.4, 2.43, 0);
  wall(3.6, .14, -.7, 4.13); wall(.4, .14, 2.23, 4.13);
  wall(2.7, .1, -1.0, -1.35); wall(2.7, .1, -1.0, 1.35);
  [-2.75, 0, 2.75].forEach((z) => { wall(.1, .95, .38, z - .85); wall(.1, .95, .38, z + .85); });
  wall(1.3, .1, 1.77, -1.6);
  const door = new THREE.Group(); door.position.set(1.1, 0, 4.13); house.add(door); box(door, .9, 1.05, .06, 0xd4a24c, .45, .525, 0); sphere(door, .04, 0x6b4a32, .8, .55, .05, 0);
  box(house, 1.9, .02, 2.4, 0xe0bf98, 1.4, .02, -2.85, { cast: false });
  const bed = (x, z, col) => { const b = new THREE.Group(); b.position.set(x, 0, z); house.add(b); box(b, 1.0, .3, 1.7, 0xe9e1d4, 0, .15, 0); if (col) box(b, 1.02, .08, 1.3, col, 0, .33, .2); box(b, .7, .1, .3, 0xffffff, 0, .34, -.62); box(b, 1.0, .5, .08, 0x8a6446, 0, .25, -.86); return b; };
  bed(-1.75, -2.95, 0xd4a24c); bed(-1.75, 2.55, 0x6f9a8d); bed(1.75, -3.1, null);
  const freeGlow = mesh(new THREE.PlaneGeometry(1.85, 2.35), new THREE.MeshBasicMaterial({ color: 0xffd9a8, transparent: true, opacity: 0, depthWrite: false }), 1.4, .04, -2.85, false);
  freeGlow.rotation.x = -Math.PI / 2; house.add(freeGlow);
  // cajas de mudanza en la habitación libre (saltan en el gancho)
  const boxes = [[1.0, -2.2, .42, 0], [1.45, -2.05, .34, .4], [1.15, -2.2, .3, -.3]].map(([x, z, sz, r], i) => {
    const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = r; house.add(b);
    box(b, sz, sz * .8, sz, 0xc9a06a, 0, sz * .4, 0); box(b, sz + .005, .03, .07, 0xe8d6b0, 0, sz * .8, 0, { cast: false });
    if (i === 2) { b.position.y = .34; } return b; });
  // muebles nuevos: sofá en L, alfombra redonda, lámpara de pie, estantería baja, bici
  box(house, 1.2, .01, .8, 0xc9d6c0, -1.3, .02, -1.95, { cast: false });
  box(house, 1.1, .06, .55, 0xa07850, -1.6, .74, -.85); [[-.5, -.22], [.5, -.22], [-.5, .22], [.5, .22]].forEach(([a, b]) => box(house, .05, .72, .05, 0x6b4a32, -1.6 + a, .36, -.85 + b));
  box(house, .26, .2, .03, 0x2a2a30, -1.95, .88, -1.05);
  const sofa = new THREE.Group(); sofa.position.set(1.95, 0, 1.7); sofa.rotation.y = -Math.PI / 2; house.add(sofa);
  box(sofa, 1.6, .36, .7, 0x9a6fb0, 0, .18, 0); box(sofa, 1.6, .42, .16, 0x9a6fb0, 0, .5, -.28); box(sofa, .7, .36, .7, 0x9a6fb0, .45, .18, .7);
  const rug = cyl(house, .7, .7, .015, 0xe6c9a8, 1.1, .02, 1.7, 24, { cast: false });
  const lamp = new THREE.Group(); lamp.position.set(2.1, 0, .55); house.add(lamp); cyl(lamp, .02, .02, 1.0, 0x2a2622, 0, .5, 0, 6); cyl(lamp, .1, .18, .2, 0xfbe3b0, 0, 1.05, 0, 12);
  const shelf = new THREE.Group(); shelf.position.set(-2.2, 0, 3.4); house.add(shelf); box(shelf, .3, .55, 1.0, 0x8a6446, 0, .27, 0); [0x6f9a8d, 0xc75b3c, 0xd4a24c].forEach((c, i) => box(shelf, .2, .2, .08, c, 0, .65, -.3 + i * .12));
  const bike = new THREE.Group(); bike.position.set(.75, 0, 3.6); bike.rotation.y = 1.4; house.add(bike);
  [-.32, .32].forEach((x) => { const w = new THREE.Mesh(new THREE.TorusGeometry(.2, .03, 6, 16), mat(0x2a2622)); w.position.set(x, .22, 0); bike.add(w); }); box(bike, .6, .04, .04, 0xc75b3c, 0, .38, 0); box(bike, .04, .3, .04, 0xc75b3c, .2, .5, 0);
  const plant = (x, z, sc = 1) => { const pot = new THREE.Group(); pot.position.set(x, 0, z); pot.scale.setScalar(sc); house.add(pot); cyl(pot, .16, .12, .3, 0xc75b3c, 0, .15, 0, 8); for (let i = 0; i < 6; i++) { const lf = sphere(pot, .17, [0x5a8a4f, 0x6b8f4f][i % 2], Math.cos(i) * .1, .45 + (i % 3) * .12, Math.sin(i * 2) * .1, 0); lf.scale.set(.7, 1.2, .7); } return pot; };
  plant(-2.1, .95); plant(-.2, -1.1, .7); plant(2.1, -3.85, .6); plant(-2.1, -3.8, .8);
  const tree = (x, z, sc) => { const g = new THREE.Group(); g.position.set(x, -.2, z); g.scale.setScalar(sc); s.add(g); cyl(g, .12, .16, .8, 0x8a6446, 0, .4, 0, 7); sphere(g, .62, 0x7d9f5f, 0, 1.15, 0, 0); sphere(g, .45, 0x6b8f4f, .25, 1.55, .1, 0); return g; };
  const trees = [tree(-3.6, 6.0, 1.1), tree(4.4, 6.4, .9), tree(4.0, -2.0, 1.2), tree(-4.2, -3.0, 1.0)];
  const irene = person(IRENE); irene.position.set(-1.0, 0, -2.4); irene.rotation.y = .5; house.add(irene);
  const marcos = person(MARCOS); marcos.position.set(-1.6, 0, -.25); marcos.rotation.y = Math.PI; house.add(marcos);
  const chair = new THREE.Group(); chair.position.set(-1.6, 0, -.28); house.add(chair); box(chair, .45, .05, .45, 0x6b4a32, 0, .46, 0); box(chair, .45, .45, .05, 0x6b4a32, 0, .7, .22); [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]].forEach(([a, b]) => box(chair, .04, .46, .04, 0x5b3d28, a, .23, b));
  const tu = person(TU); house.add(tu);
  const tphone = box(tu.userData.R.hand, .08, .14, .015, 0x1f1b16, 0, -.03, .06);
  const sara = person(SARA); s.add(sara);
  const suit = new THREE.Group(); s.add(suit); box(suit, .36, .5, .2, 0x3d5a80, 0, .27, 0); box(suit, .2, .03, .03, 0x222, 0, .58, 0);
  s.add(new THREE.HemisphereLight(0xfffaf2, 0xd8c0a4, 1.45));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.5); sun.position.set(-6, 11, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -9, right: 10, top: 11, bottom: -9, near: 1, far: 45 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
  const cam = new THREE.PerspectiveCamera(36, W / H, .1, 200);
  // o: free, door, hop (cajas), tu {x,z,ry,pose,phone}, sara {x,z,ry,walk,bag,pose}
  function state(t, o = {}) {
    const st = (Math.sin(t * 1.6) + 1) / 2;
    pose(irene, o.wave ? wave(t) : { lax: -2.9 + st * .2, laz: .25, rax: -2.9 + st * .2, raz: -.25, lex: -.2, rex: -.2, hx: -.15 });
    irene.rotation.y = o.wave ? 2.4 : .5;
    pose(marcos, { sit: true, lax: -.9, lex: -.8, rax: -.9 + Math.sin(t * 4) * .15, raz: -.12, rex: -.8, hx: .35 }); marcos.userData.hip.position.y = .48;
    freeGlow.material.opacity = (o.free || 0) * (.45 + .2 * Math.sin(t * 5));
    door.rotation.y = -eio(o.door || 0) * 1.4;
    const hop = o.hop || 0; boxes.forEach((b, i) => { b.position.y = (i === 2 ? .34 : 0) + Math.max(0, Math.sin(t * 7 + i * 1.3)) * .12 * hop; });
    const u = o.tu || { x: 1.1, z: 2.3, ry: .6 }; tu.position.set(u.x, 0, u.z); tu.rotation.y = u.ry; walkPose(tu, t, u.walk || 0, u.pose || {}); tphone.visible = !!u.phone;
    const v = o.sara; sara.visible = !!v; suit.visible = !!v && !!v.bag;
    if (v) { sara.position.set(v.x, 0, v.z); sara.rotation.y = v.ry; walkPose(sara, t, v.walk || 0, v.pose || {}); suit.position.set(v.x + .38 * Math.cos(v.ry), 0, v.z - .38 * Math.sin(v.ry)); suit.rotation.y = v.ry; }
    trees.forEach((tr, i) => { tr.rotation.z = Math.sin(t * 1.2 + i) * .03; });
  }
  return { s, cam, house, state, tu, sara, irene, marcos };
})();
const FREE = [1.4, .6, -2.85];
const DOORV = { p: [5.6, 10.2, 13.4], l: [1.0, .2, 1.5] };
const SOFA = { p: [7.6, 9.4, 8.4], l: [1.0, .3, 1.2] };

// ════════ el escritorio con el portátil (con cajas de mudanza detrás) ════════
const LP = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xf4efe0);
  const fl = mesh(new THREE.PlaneGeometry(40, 30), mat(0xd9c4a3), 0, 0, 4, false); fl.rotation.x = -Math.PI / 2; s.add(fl);
  box(s, 26, 12, .2, 0xe9ead6, 0, 6, -3.4); box(s, 26, 1.0, .06, 0xb9c4a0, 0, .5, -3.27, { cast: false });
  // ventana rectangular con cielo y una nube
  box(s, 2.8, 2.0, .08, 0xffffff, 3.6, 6.0, -3.28);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.7), new THREE.MeshBasicMaterial({ color: 0xc4e2ef })); sky.position.set(3.6, 6.0, -3.22); s.add(sky);
  box(s, .06, 1.7, .04, 0xffffff, 3.6, 6.0, -3.19); box(s, 2.5, .06, .04, 0xffffff, 3.6, 6.0, -3.19);
  const cloud = new THREE.Group(); cloud.position.set(3.3, 6.3, -3.21); s.add(cloud); [[-.3, 0, .2], [0, .08, .26], [.3, 0, .19]].forEach(([x, y, r]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 16), new THREE.MeshBasicMaterial({ color: 0xffffff })); m.position.set(x, y, 0); cloud.add(m); });
  // cuadro con una casita
  box(s, 1.3, 1.0, .06, 0xffffff, -3.5, 6.2, -3.28); box(s, 1.1, .8, .02, 0xf6d9c4, -3.5, 6.2, -3.24);
  box(s, .44, .3, .02, 0xc75b3c, -3.5, 6.05, -3.22); const roofM = new THREE.Mesh(new THREE.ConeGeometry(.34, .25, 3), mat(0x6f9a8d)); roofM.position.set(-3.5, 6.32, -3.21); roofM.rotation.z = 0; s.add(roofM);
  // cajas de mudanza apiladas al fondo
  const cb = (x, y, z, w, h, r) => { const b = new THREE.Group(); b.position.set(x, y, z); b.rotation.y = r; s.add(b); box(b, w, h, w * .8, 0xc9a06a, 0, h / 2, 0); box(b, w + .01, .04, .14, 0xe8d6b0, 0, h, 0, { cast: false }); };
  cb(-5.6, 0, -2.4, 1.4, 1.1, .2); cb(-5.5, 1.1, -2.4, 1.1, .9, -.15); cb(5.8, 0, -2.2, 1.3, 1.2, -.2);
  // mesa
  box(s, 8, .16, 3.8, 0xf0e4cc, 0, 2.0, -.6); [[-3.7, -2.2], [3.7, -2.2], [-3.7, 1.0], [3.7, 1.0]].forEach(([x, z]) => box(s, .14, 2.0, .14, 0x8a6446, x, 1.0, z));
  const lp = laptop3d(s, { body: 0xe6d7c3 }); lp.g.position.set(0, 2.08, -.4);
  const cur = cursor3d(lp, { size: .1 });
  // taza, llaves, planta colgante, libreta
  const mug = new THREE.Group(); mug.position.set(2.9, 2.08, .2); s.add(mug); cyl(mug, .2, .18, .4, 0xd4a24c, 0, .2, 0, 14); const hd = new THREE.Mesh(new THREE.TorusGeometry(.11, .03, 6, 12), mat(0xd4a24c)); hd.position.set(.22, .22, 0); hd.rotation.y = Math.PI / 2; mug.add(hd);
  const keys = new THREE.Group(); keys.position.set(-2.7, 2.1, .5); s.add(keys); const kr = new THREE.Mesh(new THREE.TorusGeometry(.12, .02, 6, 14), mat(0x8a7f74)); kr.rotation.x = -Math.PI / 2; keys.add(kr); box(keys, .32, .02, .08, 0xd4a24c, .25, 0, .02); box(keys, .26, .02, .07, 0x6f9a8d, .1, 0, .2);
  box(s, 1.1, .05, .8, 0x6f9a8d, -2.9, 2.11, -1.4); box(s, 1.0, .02, .72, 0xfffaf0, -2.9, 2.15, -1.4);
  const pot = new THREE.Group(); pot.position.set(3.0, 2.08, -1.6); s.add(pot); cyl(pot, .26, .2, .4, 0xc75b3c, 0, .2, 0, 10); for (let i = 0; i < 7; i++) { const lf = sphere(pot, .2, [0x5a8a4f, 0x6b8f4f][i % 2], Math.cos(i * 2) * .18, .55 + (i % 3) * .14, Math.sin(i * 2) * .12, 0); lf.scale.set(.7, 1.3, .7); }
  s.add(new THREE.HemisphereLight(0xfffaf2, 0xe0c9ac, 1.5));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.2); sun.position.set(-5, 10, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 9, bottom: -5, near: 1, far: 40 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
  const cam = new THREE.PerspectiveCamera(36, W / H, .1, 100);
  function state(t) { cur.at(0, 0, 0, 0); cloud.position.x = 3.3 + Math.sin(t * .3) * .15; }
  return { s, cam, lp, cur, state };
})();
// coords (escritorio 1280, px CSS de la página real /busco-companero-de-piso)
const C = { cta: [397, 495, 273, 54], prop: [399, 320, 467, 74], owner: [470, 561, 342, 22], c1: [96, 916, 347, 310], c2: [467, 916, 347, 310], c3: [837, 916, 347, 310], d02: [496, 1077, 289, 122], rojas: [224, 1688, 832, 80] };
const ctr = (r) => [r[0] + r[2] / 2, r[1] + r[3] / 2];
const S_PASOS = 760, S_ROJAS = 1460;
const WIDE = { p: [4.4, 5.6, 8.6], l: [0, 3.3, -1.2] };
const SCREEN = () => LP.lp.scrCam(640, 400, 1330);
function markScreen(g, [x, y, w, h], k, col = '#C75B3C') { if (k <= 0) return; const a = LP.lp.screen(LP.cam, x, y), b = LP.lp.screen(LP.cam, x + w, y + h), m = 8 + (1 - eo(k)) * 30; g.save(); g.globalAlpha = clamp(k * 2); g.strokeStyle = col; g.lineWidth = 8; const hh = b.y - a.y + m * 2; rr(g, a.x - m, a.y - m, b.x - a.x + m * 2, hh, Math.min(hh / 2, 40)); g.stroke(); g.restore(); }

const SC = [];
// 1 · gancho: habitación libre con cajas que saltan; luego la puerta y «¿Quién entra?»
SC.push({
  id: 'hook', pre: .1, post: .35, scene: DH.s,
  sfx: [{ at: .1, k: 'pop' }, { at: ['elegir', 1, -.1], k: 'whoosh', v: .6 }, { at: ['entra', 1, -.15], k: 'pop' }, { at: ['entra', 1, .05], k: 'pop' }, { at: ['entra', 1, .25], k: 'pop' }],
  update(t, c) {
    const k = eio(P(t, c('elegir', 1, -.5), 1.1));
    const k0 = eio(P(t, 0, 1.8)), s0 = mix3([3.9, 8.6, 1.4], [3.2, 6.8, -.3], k0);
    camAt(DH.cam, mix3(s0, DOORV.p, k), mix3([1.4, 0, -2.75], DOORV.l, k));
    DH.state(t, { free: 1, hop: 1 - k * .7, tu: { x: 1.15, z: 1.1, ry: Math.PI * .1 + Math.sin(t * 1.4) * .3 } });
    return DH.cam;
  },
  overlay(g, t, c) {
    const a = P(t, .05, .3), fp = toScreen(wpos(DH.house, FREE[0], 1.7, FREE[2]), DH.cam);
    card(g, fp.x, Math.max(fp.y, 600), 'Habitación libre', { icon: 'key', a, s: .8 + back(a) * .2, fs: 44 });
    const e = c('entra', 1, -.15);
    [[-.55, 0], [0, -.25], [.55, 0]].forEach(([dx, dy], i) => {
      const b = P(t, e + i * .2, .3); if (b <= 0) return; const dp = toScreen(wpos(DH.house, 1.55 + dx, 2.0 + dy, 5.0), DH.cam);
      g.save(); g.globalAlpha = clamp(b * 2); g.translate(dp.x, dp.y - Math.sin(t * 4 + i) * 6); g.scale(.6 + back(b) * .4, .6 + back(b) * .4);
      g.shadowColor = 'rgba(80,50,20,.25)'; g.shadowBlur = 20; g.fillStyle = ['#FFFDF9', '#FBEDE6', '#FFFDF9'][i]; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill(); g.shadowColor = 'transparent';
      g.fillStyle = '#C75B3C'; g.font = '600 56px Fraunces'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, 4); g.restore();
    });
    const q = P(t, c('entra', 1, .2), .3); card(g, W / 2, 1530, '¿Quién entra?', { a: q, s: .8 + back(q) * .2, fs: 54, bg: '#C75B3C', fg: '#fff' });
  },
});
// 2 · la web real: /busco-companero-de-piso en el portátil, pulsa «Publicar mi habitación gratis»
SC.push({
  id: 'web', markY: 1850, pre: .15, post: .4, scene: LP.s,
  sfx: [{ at: .05, k: 'whoosh', v: .6 }, { at: ['publicas', 1, .1], k: 'tap' }, { at: ['propietario', 1, -.1], k: 'pop' }, { at: ['propietario', 1, .3], k: 'ding', v: .6 }],
  update(t, c) {
    LP.state(t); const k1 = eio(P(t, 0, 1.1)), k2 = eio(P(t, c('publicas', 1, .2), .8));
    const S = SCREEN(), Z = LP.lp.scrCam(632, 420, 940);
    camAt(LP.cam, mix3(mix3(WIDE.p, S.p, k1), Z.p, k2), mix3(mix3(WIDE.l, S.l, k1), Z.l, k2));
    LP.lp.show(PAGE, 0);
    const tp = c('publicas', 1, .1), [cx, cy] = ctr(C.cta);
    LP.cur.at(lerp(900, cx + 30, eio(P(t, .2, Math.max(.4, tp - .3)))), lerp(720, cy + 8, eio(P(t, .2, Math.max(.4, tp - .3)))), tapK(t, tp), P(t, .2, .3));
    return LP.cam;
  },
  overlay(g, t, c) {
    const tp = c('publicas', 1, .1); markScreen(g, C.cta, P(t, tp - .35, .3) * (1 - P(t, c('propietario', 1, -.2), .3)), '#C75B3C');
    tapWave(g, LP.lp.screen(LP.cam, ...ctr(C.cta)), P(t, tp, .45));
    markScreen(g, C.prop, P(t, c('propietario', 1, -.15), .3), '#6B7A4F');
    const o = P(t, c('propietario', 1, .35), .3);
    if (o > 0) { const at = lensW(g, PAGE, [440, 556, 400, 30], 90, 1250, 900, { a: o, from: LP.lp.screen(LP.cam, 640, 572) }); mark(g, at, [470, 561, 342, 20], P(t, c('propietario', 1, .55), .3), '#6B7A4F'); }
  },
});
// 3 · los pasos reales (01 perfil de convivencia · 02 zona, precio, fotos y normas)
const DATOS = [['zona', 'Zona'], ['precio', 'Precio'], ['fotos', 'Fotos'], ['normas', 'Normas']];
SC.push({
  id: 'pasos', markY: 1850, pre: .1, post: .45, scene: LP.s,
  sfx: [{ at: .05, k: 'whoosh', v: .4 }, { at: ['perfil', 1, -.1], k: 'tap' }, ...DATOS.map(([w]) => ({ at: [w, 1, -.05], k: 'pop', v: .8 })), { at: ['casa', 1, .1], k: 'ding', v: .5 }],
  update(t, c) {
    LP.state(10 + t); const Z = LP.lp.scrCam(632, 420, 940), A = LP.lp.scrCam(450, 310, 900), B = LP.lp.scrCam(640, 300, 1180);
    const k1 = eio(P(t, 0, .9)), k2 = eio(P(t, c('zona', 1, -.5), .8));
    camAt(LP.cam, mix3(mix3(Z.p, A.p, k1), B.p, k2), mix3(mix3(Z.l, A.l, k1), B.l, k2));
    LP.lp.show(PAGE, lerp(0, S_PASOS, eio(P(t, 0, 1.0))));
    const [x1, y1] = ctr(C.c1), [x2, y2] = ctr(C.c2), mv = eio(P(t, c('zona', 1, -.6), .5));
    LP.cur.at(lerp(x1 + 40, x2 + 60, mv), lerp(y1 + 60, y2 + 70, mv), tapK(t, c('zona', 1, -.05)), P(t, .5, .3));
    return LP.cam;
  },
  overlay(g, t, c) {
    markScreen(g, C.c1, P(t, c('perfil', 1, -.15), .3) * (1 - .6 * P(t, c('zona', 1, -.3), .3)), '#6B7A4F');
    markScreen(g, C.c2, P(t, c('zona', 1, -.2), .3), '#C75B3C');
    DATOS.forEach(([w, txt], i) => { const a = P(t, c(w, 1, -.1), .3); if (a <= 0) return; const x = 170 + i * 247, y = 1330;
      g.save(); g.globalAlpha = clamp(a * 2); g.translate(x, y); g.scale(.7 + back(a) * .3, .7 + back(a) * .3);
      g.shadowColor = 'rgba(80,50,20,.22)'; g.shadowBlur = 24; g.shadowOffsetY = 8; g.fillStyle = '#FFFDF9'; rr(g, -110, -46, 220, 92, 30); g.fill(); g.shadowColor = 'transparent';
      drawIcon(g, ['key', 'euro', 'camera', 'check'][i], -62, 0, 34, '#C75B3C'); g.fillStyle = '#1F1B16'; g.font = '600 34px Inter'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(txt, -34, 2); g.restore(); });
    const d = P(t, c('casa', 1, .1), .3); card(g, W / 2, 1490, 'Tu anuncio, listo en minutos', { icon: 'check', a: d, s: .8 + back(d) * .2, fs: 36, bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
  },
});
// 4 · líneas rojas: el texto real de la web en lupa + chips dibujados
SC.push({
  id: 'rojas', markY: 1850, pre: .1, post: .45, scene: LP.s,
  sfx: [{ at: .05, k: 'whoosh', v: .4 }, { at: ['rojas', 1, -.05], k: 'pop' }, { at: ['fumar', 1, -.05], k: 'tap' }, { at: ['mascotas', 1, -.05], k: 'tap' }, { at: ['fiestas', 1, -.05], k: 'tap' }, { at: ['antes', 1, -.1], k: 'ding', v: .7 }],
  update(t, c) {
    LP.state(20 + t); const B = LP.lp.scrCam(640, 300, 1180), R = LP.lp.scrCam(640, 260, 960), k = eio(P(t, 0, 1.0));
    camAt(LP.cam, mix3(B.p, R.p, k), mix3(B.l, R.l, k));
    LP.lp.show(PAGE, lerp(S_PASOS, S_ROJAS, eio(P(t, 0, 1.0))));
    LP.cur.at(lerp(700, 420, eio(P(t, .3, .8))), lerp(1300, 1730, eio(P(t, .3, .8))), 0, P(t, .3, .3) * (1 - P(t, c('rojas', 1, .2), .2)));
    return LP.cam;
  },
  overlay(g, t, c) {
    markScreen(g, C.rojas, P(t, c('Marca', 1, 0), .3) * (1 - P(t, c('rojas', 1, .1), .3)));
    const a = P(t, c('rojas', 1, -.15), .35), at = lens(g, MOB, [12, 2426, 366, 88], 70, 930, 940, { a, from: LP.lp.screen(LP.cam, 640, 1730) });
    mark(g, at, [104, 2432, 268, 24], P(t, c('rojas', 1, .1), .3));
    mark(g, at, [174, 2485, 80, 22], P(t, c('antes', 1, -.1), .3), '#6B7A4F');
    redChip(g, 300, 1250, 'Sin fumar', P(t, c('fumar', 1, -.1), .3));
    redChip(g, 740, 1250, 'Sin mascotas', P(t, c('mascotas', 1, -.1), .3));
    redChip(g, W / 2, 1380, 'Sin fiestas', P(t, c('fiestas', 1, -.1), .3));
    const s = P(t, c('cruce', 1, -.05), .3); card(g, W / 2, 1530, 'Lo sabe de antemano', { icon: 'check', a: s, s: .8 + back(s) * .2, fs: 38, bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
  },
});
// 5 · la solicitud (dibujada, con sesión): en qué encajáis y dónde chocaríais
SC.push({
  id: 'solicitud', markY: 1850, pre: .15, post: .55, scene: DH.s,
  sfx: [{ at: .05, k: 'whoosh', v: .6 }, { at: ['escriban', 1, 0], k: 'ding', v: .7 }, { at: ['encajais', 1, -.05], k: 'pop' }, { at: ['chocariais', 1, -.05], k: 'pop' }],
  update(t, c) {
    const T = 40 + t, k = eio(P(t, 0, 1.4));
    camAt(DH.cam, mix3([7.5, 13, 12], SOFA.p, k), mix3([1, 0, 0], SOFA.l, k));
    DH.state(T, { free: 1, tu: { x: 1.15, z: 1.75, ry: .9, phone: true, pose: PHONE_POSE } });
    return DH.cam;
  },
  overlay(g, t, c) {
    const tp = toScreen(wpos(DH.tu.userData.head, 0, .45, 0), DH.cam);
    card(g, tp.x, tp.y - 30, 'Tú: vives aquí', { a: P(t, .3, .3), fs: 32, bg: '#C75B3C', fg: '#fff' });
    const a = P(t, c('escriban', 1, -.1), .35); if (a <= 0) return;
    g.save(); g.globalAlpha = a; const y0 = 980 + (1 - eo(a)) * 60, x0 = 90, w = 840, h = 600;
    g.shadowColor = 'rgba(60,30,10,.25)'; g.shadowBlur = 40; g.shadowOffsetY = 12; g.fillStyle = 'rgba(255,253,249,.985)'; rr(g, x0, y0, w, h, 40); g.fill(); g.shadowColor = 'transparent';
    g.fillStyle = '#D4A24C'; g.beginPath(); g.arc(x0 + 70, y0 + 70, 34, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '600 34px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('S', x0 + 70, y0 + 72);
    g.textAlign = 'left'; g.fillStyle = '#8a7f74'; g.font = '600 24px Inter'; g.fillText('NUEVA SOLICITUD', x0 + 124, y0 + 52); g.fillStyle = '#1F1B16'; g.font = '600 40px Inter'; g.fillText('Sara, 23', x0 + 124, y0 + 92);
    g.restore();
    const ra = P(t, c('escriban', 1, .2), .3); if (ra > 0) ring(g, x0 + w - 90, y0 + 80 + (1 - eo(a)) * 60, 86, { a: ra * a, s: .7 + back(ra) * .3, r: 58, k: eo(P(t, c('escriban', 1, .3), .9)) });
    const rows = [['encajais', 'Encajáis', [['sun', 'Horarios: los dos madrugáis'], ['check', 'Orden: limpieza por turnos']], '#6B7A4F', '#EEF1E6'], ['chocariais', 'Chocaríais', [['moon', 'Visitas: ella recibe más']], '#B7832F', '#FBF1DD']];
    let y = y0 + 170 + (1 - eo(a)) * 60;
    rows.forEach(([w2, title, items, col, bg]) => { const k = P(t, c(w2, 1, -.15), .3); if (k <= 0) { y += 70 + items.length * 70; return; }
      g.save(); g.globalAlpha = a * clamp(k * 2); g.translate((1 - eo(k)) * 30, 0);
      g.fillStyle = col; g.font = '600 28px Inter'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(title.toUpperCase(), x0 + 50, y + 20);
      items.forEach(([ic, tx], j) => { const yy = y + 56 + j * 70; g.fillStyle = bg; rr(g, x0 + 40, yy, w - 80, 58, 29); g.fill(); drawIcon(g, ic, x0 + 82, yy + 29, 30, col); g.fillStyle = '#1F1B16'; g.font = '500 32px Inter'; g.fillText(tx, x0 + 118, yy + 31); });
      g.restore(); y += 70 + items.length * 70; });
    pill(g, P(t, .3, .3), 'Ejemplo ilustrativo');
  },
});
// 6 · cierre: Sara entra con la maleta a la habitación libre + panel final
SC.push({
  id: 'cta', pre: .15, post: 1.7, scene: DH.s, merge: [['Vive', 'es', 'vive-conmigo.es']], noMark: true,
  sfx: [{ at: .2, k: 'whoosh', v: .5 }, { at: ['gratis', 1, -.05], k: 'pop' }, { at: ['Vive', 1, 0], k: 'pop' }, { at: ['negocias', 1, -.1], k: 'ding', v: .6 }],
  update(t, c) {
    const T = 50 + t, k = eio(P(t, 0, 2.6));
    camAt(DH.cam, mix3(DOORV.p, [Math.sin(t * .3) * 1.5 + 6.5, 17.5, 11.5], k), mix3(DOORV.l, [.6, -2.2, -1.6], k));
    const n = P(t, .3, 2.8), p1 = [1.55, 5.2], p2 = [.85, -1.0], p3 = [1.3, -2.6];
    const pp = n < .7 ? [lerp(p1[0], p2[0], eio(n / .7)), lerp(p1[1], p2[1], eio(n / .7))] : [lerp(p2[0], p3[0], eio((n - .7) / .3)), lerp(p2[1], p3[1], eio((n - .7) / .3))];
    DH.state(T, { free: 1 - P(t, 3.0, .5), door: P(t, 0, .5), wave: true, tu: { x: 1.15, z: 1.2, ry: Math.PI * .9, pose: wave(T) }, sara: { x: pp[0], z: pp[1], ry: Math.PI, walk: n > 0 && n < .99 ? 1 : 0, bag: true } });
    return DH.cam;
  },
  overlay(g, t, c) {
    const a = P(t, .3, .45); g.save(); g.globalAlpha = a; const y0 = 1080 + (1 - eo(a)) * 60;
    g.shadowColor = 'rgba(60,30,10,.22)'; g.shadowBlur = 40; g.shadowOffsetY = 12; g.fillStyle = 'rgba(255,253,249,.98)'; rr(g, 90, y0, W - 180, 540, 44); g.fill(); g.shadowColor = 'transparent';
    if (window.LOGO) g.drawImage(window.LOGO, W / 2 - 50, y0 + 30, 100, 100);
    const u = P(t, c('Vive', 1, -.05), .3); g.save(); g.translate(W / 2, y0 + 196); g.scale(.85 + back(u) * .15, .85 + back(u) * .15); g.globalAlpha = a * (.2 + .8 * u); g.fillStyle = '#1F1B16'; rr(g, -270, -48, 540, 96, 48); g.fill(); g.fillStyle = '#FAF7F2'; g.font = '600 46px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('vive-conmigo.es', 0, 2); g.restore();
    const b = P(t, c('norma', 1, -.1), .35); g.globalAlpha = a * b; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1F1B16'; g.font = '500 56px Fraunces'; g.fillText('¿Qué norma de casa', W / 2, y0 + 334); g.fillText('no negocias?', W / 2, y0 + 402); g.fillStyle = '#C75B3C'; g.font = 'italic 400 44px Fraunces'; g.fillText('Te leo en comentarios', W / 2, y0 + 476); g.restore();
    const e = P(t, c('gratis', 1, -.05), .3); card(g, W / 2, 1040, 'Publica gratis, sin ser el dueño', { icon: 'key', a: e * a, s: .8 + back(e) * .2, fs: 38, bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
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
