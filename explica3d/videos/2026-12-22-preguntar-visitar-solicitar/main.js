import { THREE, W, H, renderer, ctx, clamp, lerp, eio, eo, back, P, mat, mesh, box, cyl, sphere,
  person, pose, wpos, toScreen, rr, card, drawIcon, ring, buildTimeline, cueFn, captions, profileCard } from '../../engine.js';
import { loadImages, laptop3d, cursor3d, tapWave, lensW, mark } from '../../web.js';

// Explica la web: los tres botones de la ficha de un piso (Preguntar · Solicitar visita · Solicitar la habitación).
// Portátil 3D con la página real de un piso de muestra (captura de escritorio, sin sesión) ↔ maqueta del piso.
// Lo que solo se ve con sesión (chat, visita, solicitud, %) va dibujado como ejemplo ilustrativo.
const TIMING = window.TIMING, GUION = window.GUION;
renderer.toneMappingExposure = 1.05;
await Promise.all(['500 30px Inter', '600 46px Inter', '400 30px Inter', '500 56px Fraunces', 'italic 400 44px Fraunces'].map((f) => document.fonts.load(f)));
const IMG = await loadImages('assets/web/2026-12-22/', ['escritorio-piso']);
const PAGE = IMG['escritorio-piso'];
const BG = 0xf6ecdf;
const camAt = (cam, p, l) => { cam.position.set(...p); cam.lookAt(...l); };
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const tapK = (t, at) => 1 - Math.abs(clamp((t - at) / .16, -1, 1));
const walkPose = (p, t, w, o = {}) => pose(p, { llx: Math.sin(t * 9) * .45 * w, rlx: -Math.sin(t * 9) * .45 * w, lax: -Math.sin(t * 9) * .3 * w, rax: Math.sin(t * 9) * .3 * w, bob: Math.abs(Math.sin(t * 9)) * .02 * w + Math.sin(t * 2) * .006 * (1 - w), ...o });
const wave = (t) => ({ rax: -2.5 + Math.sin(t * 9) * .1, raz: .45 + Math.sin(t * 9) * .28, rex: -.1 });
const PHONE_POSE = { rax: -1.25, raz: -.2, rex: -.9, lax: -.3, hx: .35 };
const muestra = (g, a, txt = 'Piso de muestra') => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = '600 25px Inter'; const w = g.measureText(txt).width + 44; g.fillStyle = 'rgba(31,27,22,.82)'; rr(g, W / 2 - w / 2, 1692, w, 48, 24); g.fill(); g.fillStyle = '#FAF7F2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, 1717); g.restore(); };

// reparto nuevo
const NURIA = { skin: 0xf0c3a4, shirt: 0xd4a24c, pants: 0x3a3f4b, hair: 'bun', hc: 0x5a3a22 };
const TEO = { skin: 0x8d5a3b, shirt: 0x6b7a4f, pants: 0x23262e, hair: 'short', hc: 0x1b1210, beard: true };
const RUBEN = { skin: 0xe0ac8a, shirt: 0x7da0c4, pants: 0x2b3140, hair: 'curly', hc: 0x8a5a32 };
const TU = { skin: 0xd9a47e, shirt: 0xc75b3c, pants: 0x30343f, hair: 'bob', hc: 0x2a1a10 };

// ════════ el piso (maqueta) ════════
const DH = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(BG); s.fog = new THREE.Fog(BG, 32, 64);
  const ground = mesh(new THREE.PlaneGeometry(120, 120), mat(0xefe2d1), 0, -.21, 0, false); ground.rotation.x = -Math.PI / 2; s.add(ground);
  // acera y portal
  box(s, 8, .03, 2.4, 0xf3e7d4, .5, -.19, 5.6, { cast: false });
  const house = new THREE.Group(); s.add(house);
  const wallC = 0xfdf3e6, cut = 0xd4a24c, wh = 1.15;
  box(house, 5.0, .2, 8.4, 0xe2d3bf, 0, -.1, 0);
  box(house, 2.7, .02, 8.0, 0xcfa680, -1.0, .01, 0, { cast: false });
  box(house, 1.9, .02, 8.0, 0xebe0cc, 1.35, .01, 0, { cast: false });
  const wall = (w, d, x, z) => { box(house, w, wh, d, wallC, x, wh / 2, z); box(house, w + .002, .03, d + .002, cut, x, wh + .015, z, { cast: false }); };
  wall(5.0, .14, 0, -4.13); wall(.14, 8.4, -2.43, 0); wall(.14, 8.4, 2.43, 0);
  wall(3.6, .14, -.7, 4.13); wall(.4, .14, 2.23, 4.13); // hueco de la puerta
  wall(2.7, .1, -1.0, -1.35); wall(2.7, .1, -1.0, 1.35);
  [-2.75, 0, 2.75].forEach((z) => { wall(.1, .95, .38, z - .85); wall(.1, .95, .38, z + .85); });
  wall(1.3, .1, 1.77, -1.6);
  const door = new THREE.Group(); door.position.set(1.1, 0, 4.13); house.add(door); box(door, .9, 1.05, .06, 0x6f9a8d, .45, .525, 0); sphere(door, .04, 0xd4a24c, .8, .55, .05, 0);
  box(house, 1.9, .02, 2.4, 0xdcb68e, 1.4, .02, -2.85, { cast: false });
  const bed = (x, z, col) => { const b = new THREE.Group(); b.position.set(x, 0, z); house.add(b); box(b, 1.0, .3, 1.7, 0xe9e1d4, 0, .15, 0); if (col) box(b, 1.02, .08, 1.3, col, 0, .33, .2); box(b, .7, .1, .3, 0xffffff, 0, .34, -.62); box(b, 1.0, .5, .08, 0x8a6446, 0, .25, -.86); return b; };
  bed(-1.75, -2.95, 0x7da0c4); bed(-1.75, 2.55, 0xc75b3c); bed(1.75, -3.1, null);
  const freeGlow = mesh(new THREE.PlaneGeometry(1.85, 2.35), new THREE.MeshBasicMaterial({ color: 0xffd9a8, transparent: true, opacity: 0, depthWrite: false }), 1.4, .04, -2.85, false);
  freeGlow.rotation.x = -Math.PI / 2; house.add(freeGlow);
  // muebles nuevos: escritorio con flexo, estantería, mesa de comedor con sillas, guitarra
  box(house, 1.2, .01, .8, 0xf0d9a8, -1.3, .02, -1.95, { cast: false });
  box(house, 1.1, .06, .55, 0xa07850, -1.6, .74, -.85); [[-.5, -.22], [.5, -.22], [-.5, .22], [.5, .22]].forEach(([a, b]) => box(house, .05, .72, .05, 0x6b4a32, -1.6 + a, .36, -.85 + b));
  box(house, .26, .2, .03, 0x2a2a30, -1.95, .88, -1.05); cyl(house, .03, .03, .35, 0x2a2622, -1.2, .95, -1.0, 6); cyl(house, .06, .12, .12, 0x6f9a8d, -1.2, 1.12, -1.0, 10);
  const shelf = new THREE.Group(); shelf.position.set(-2.2, 0, -3.6); house.add(shelf); box(shelf, .35, 1.0, .3, 0x8a6446, 0, .5, 0); [0x6f9a8d, 0xc75b3c, 0xd4a24c, 0x9a6fb0].forEach((c, i) => box(shelf, .08, .22, .2, c, -.1 + i * .07, .78, 0));
  const table = new THREE.Group(); table.position.set(1.4, 0, 1.6); house.add(table); cyl(table, .45, .45, .05, 0xa07850, 0, .62, 0, 16); cyl(table, .05, .08, .6, 0x6b4a32, 0, .3, 0, 8);
  [[-.6, 0], [.6, 0], [0, -.6]].forEach(([x, z]) => { box(table, .3, .04, .3, 0xd4a24c, x, .4, z); box(table, .04, .4, .04, 0x6b4a32, x, .2, z); });
  cyl(table, .08, .06, .12, 0xffffff, .1, .7, .05, 10);
  const guitar = new THREE.Group(); guitar.position.set(-2.2, 0, 3.6); guitar.rotation.z = .25; house.add(guitar); sphere(guitar, .16, 0xc4823f, 0, .25, 0, 1).scale.set(1, 1.2, .35); box(guitar, .05, .55, .03, 0x5b3d28, 0, .65, 0);
  const plant = (x, z, sc = 1) => { const pot = new THREE.Group(); pot.position.set(x, 0, z); pot.scale.setScalar(sc); house.add(pot); cyl(pot, .16, .12, .3, 0xc75b3c, 0, .15, 0, 8); for (let i = 0; i < 6; i++) { const lf = sphere(pot, .17, [0x5a8a4f, 0x6b8f4f][i % 2], Math.cos(i) * .1, .45 + (i % 3) * .12, Math.sin(i * 2) * .1, 0); lf.scale.set(.7, 1.2, .7); } return pot; };
  plant(-2.1, .95); plant(-.2, -1.1, .7); plant(2.15, 3.6, .8); plant(2.1, -3.85, .6);
  const tree = (x, z, sc) => { const g = new THREE.Group(); g.position.set(x, -.2, z); g.scale.setScalar(sc); s.add(g); cyl(g, .12, .16, .8, 0x8a6446, 0, .4, 0, 7); sphere(g, .62, 0x7d9f5f, 0, 1.15, 0, 0); sphere(g, .45, 0x6b8f4f, .25, 1.55, .1, 0); return g; };
  const trees = [tree(-3.6, 6.0, 1.1), tree(4.4, 6.4, .9), tree(4.0, -2.0, 1.2)];
  // gente del piso
  const nuria = person(NURIA); nuria.position.set(-1.0, 0, -2.4); nuria.rotation.y = .5; house.add(nuria);
  const teo = person(TEO); teo.position.set(-1.6, 0, -.25); teo.rotation.y = Math.PI; house.add(teo);
  const chair = new THREE.Group(); chair.position.set(-1.6, 0, -.28); house.add(chair); box(chair, .45, .05, .45, 0x6b4a32, 0, .46, 0); box(chair, .45, .45, .05, 0x6b4a32, 0, .7, .22); [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]].forEach(([a, b]) => box(chair, .04, .46, .04, 0x5b3d28, a, .23, b));
  const ruben = person(RUBEN); ruben.position.set(1.15, 0, 1.0); ruben.rotation.y = .2; house.add(ruben);
  const rphone = box(ruben.userData.R.hand, .08, .14, .015, 0x1f1b16, 0, -.03, .06);
  const tu = person(TU); s.add(tu);
  const tphone = box(tu.userData.R.hand, .08, .14, .015, 0x1f1b16, 0, -.03, .06);
  const suit = new THREE.Group(); s.add(suit); box(suit, .36, .5, .2, 0x6f9a8d, 0, .27, 0); box(suit, .2, .03, .03, 0x222, 0, .58, 0);
  s.add(new THREE.HemisphereLight(0xfffaf2, 0xd8c0a4, 1.45));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.5); sun.position.set(-6, 11, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -9, right: 10, top: 11, bottom: -9, near: 1, far: 45 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
  const cam = new THREE.PerspectiveCamera(36, W / H, .1, 200);
  // o: free, door 0-1, tu {x,z,ry,walk,pose,phone}, ruben phone 0-1
  function state(t, o = {}) {
    const st = (Math.sin(t * 1.6) + 1) / 2;
    pose(nuria, { lax: -2.9 + st * .2, laz: .25, rax: -2.9 + st * .2, raz: -.25, lex: -.2, rex: -.2, hx: -.15 });
    pose(teo, { sit: true, lax: -.9, lex: -.8, rax: -.9 + Math.sin(t * 4) * .15, raz: -.12, rex: -.8, hx: .35 }); teo.userData.hip.position.y = .48;
    const rp = o.rphone || 0; rphone.visible = rp > .01;
    pose(ruben, rp > .01 ? { rax: lerp(-.1, -1.25, rp), rex: -.9 * rp, raz: -.2, hx: .35 * rp, ...(o.rubenPose || {}) } : (o.rubenPose || { rax: -.1 + Math.sin(t * 1.5) * .08, hy: Math.sin(t * .8) * .3 }));
    ruben.rotation.y = o.rubenRy ?? .2;
    freeGlow.material.opacity = (o.free || 0) * (.45 + .2 * Math.sin(t * 5));
    door.rotation.y = -eio(o.door || 0) * 1.4;
    const u = o.tu; tu.visible = !!u; suit.visible = !!u && !!u.bag;
    if (u) { tu.position.set(u.x, 0, u.z); tu.rotation.y = u.ry; walkPose(tu, t, u.walk || 0, u.pose || {}); tphone.visible = !!u.phone;
      suit.position.set(u.x + .38 * Math.cos(u.ry), 0, u.z - .38 * Math.sin(u.ry)); suit.rotation.y = u.ry; }
    trees.forEach((tr, i) => { tr.rotation.z = Math.sin(t * 1.2 + i) * .03; });
  }
  return { s, cam, house, state, tu, ruben, nuria, teo };
})();
const FREE = [1.4, .6, -2.85];
const OV = { p: [8.6, 11.2, 12.4], l: [1.9, .3, -.3] };
const DOOR = { p: [1.9, 7.6, 13.2], l: [1.2, .3, 2.6] };

// ════════ el escritorio con el portátil ════════
const LP = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xf8efe2);
  const fl = mesh(new THREE.PlaneGeometry(40, 30), mat(0xdcc3a0), 0, 0, 4, false); fl.rotation.x = -Math.PI / 2; s.add(fl);
  box(s, 26, 12, .2, 0xf3e3d0, 0, 6, -3.4); box(s, 26, 1.0, .06, 0xe6b89c, 0, .5, -3.27, { cast: false });
  // ventana redonda con cielo y estantes
  const win = new THREE.Mesh(new THREE.CircleGeometry(1.35, 32), mat(0xffffff)); win.position.set(3.5, 6.0, -3.27); s.add(win);
  const sky = new THREE.Mesh(new THREE.CircleGeometry(1.2, 32), new THREE.MeshBasicMaterial({ color: 0xbfe0ee })); sky.position.set(3.5, 6.0, -3.24); s.add(sky);
  const cloud = new THREE.Group(); cloud.position.set(3.5, 6.2, -3.22); s.add(cloud); [[-.35, 0, .24], [0, .1, .3], [.35, 0, .22]].forEach(([x, y, r]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 16), new THREE.MeshBasicMaterial({ color: 0xffffff })); m.position.set(x, y, 0); cloud.add(m); });
  box(s, 2.6, .1, .5, 0x8a6446, -3.4, 5.2, -3.05); [[0x6f9a8d, -4.2], [0xd4a24c, -3.95], [0xc75b3c, -3.7], [0x3d5a80, -3.45]].forEach(([c, x]) => box(s, .2, .6, .38, c, x, 5.55, -3.05));
  const pot2 = new THREE.Group(); pot2.position.set(-2.5, 5.25, -3.05); s.add(pot2); cyl(pot2, .18, .14, .3, 0xc75b3c, 0, .15, 0, 8); sphere(pot2, .26, 0x5a8a4f, 0, .45, 0, 0).scale.set(.9, 1.1, .9);
  // mesa
  box(s, 8, .16, 3.8, 0xe9dcc4, 0, 2.0, -.6); [[-3.7, -2.2], [3.7, -2.2], [-3.7, 1.0], [3.7, 1.0]].forEach(([x, z]) => box(s, .14, 2.0, .14, 0xa07850, x, 1.0, z));
  const lp = laptop3d(s, { body: 0xcfd6dc }); lp.g.position.set(0, 2.08, -.4);
  const cur = cursor3d(lp, { size: .1 });
  // cuaderno, auriculares, vaso con lápices, cactus
  box(s, 1.2, .06, .9, 0xd4a24c, 2.9, 2.11, .3); box(s, 1.1, .02, .82, 0xfffaf0, 2.9, 2.15, .3);
  const hp = new THREE.Mesh(new THREE.TorusGeometry(.35, .06, 8, 20, Math.PI), mat(0x3d5a80)); hp.position.set(-2.9, 2.14, .4); hp.rotation.x = -Math.PI / 2; s.add(hp);
  cyl(s, .15, .15, .06, 0x3d5a80, -3.25, 2.12, .4, 10); cyl(s, .15, .15, .06, 0x3d5a80, -2.55, 2.12, .4, 10);
  const cup = new THREE.Group(); cup.position.set(-2.9, 2.08, -1.5); s.add(cup); cyl(cup, .22, .2, .5, 0x6f9a8d, 0, .25, 0, 12); [[0xc75b3c, -.06], [0xd4a24c, .05], [0x3d5a80, 0]].forEach(([c, x], i) => { const p = cyl(cup, .025, .025, .6, c, x, .65, (i - 1) * .05, 5); p.rotation.z = x * 2; });
  const cac = new THREE.Group(); cac.position.set(3.1, 2.08, -1.5); s.add(cac); cyl(cac, .25, .2, .35, 0xd4a24c, 0, .17, 0, 10); cyl(cac, .14, .16, .7, 0x6b8f4f, 0, .7, 0, 8); const arm = cyl(cac, .08, .08, .35, 0x6b8f4f, .2, .8, 0, 6); arm.rotation.z = -.6;
  s.add(new THREE.HemisphereLight(0xfffaf2, 0xe0c9ac, 1.5));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.2); sun.position.set(-5, 10, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 9, bottom: -5, near: 1, far: 40 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
  const cam = new THREE.PerspectiveCamera(36, W / H, .1, 100);
  function state(t) { cur.at(0, 0, 0, 0); cloud.position.x = 3.5 + Math.sin(t * .3) * .12; }
  return { s, cam, lp, cur, state };
})();
// coords.json (escritorio, px CSS de la página)
const C = { h1: [32, 565, 788, 54], box: [869, 566, 378, 712], compat: [897, 710, 322, 176], solicitar: [897, 911, 322, 52], sinpagos: [897, 971, 322, 18], visita: [897, 1001, 322, 42], preguntar: [897, 1051, 157, 42], guardar: [1062, 1051, 157, 42] };
const ctr = (r) => [r[0] + r[2] / 2, r[1] + r[3] / 2];
const SCR = 470; // scroll de la página cuando se ve la caja de botones
const WIDE = { p: [4.6, 5.4, 8.4], l: [0, 3.3, -1.2] };
const SCREEN = () => LP.lp.scrCam(640, 400, 1330);
const BOXCAM = (y = 540, span = 600) => LP.lp.scrCam(1058, y, span);
function markScreen(g, [x, y, w, h], k, col = '#C75B3C') { if (k <= 0) return; const a = LP.lp.screen(LP.cam, x, y), b = LP.lp.screen(LP.cam, x + w, y + h), m = 8 + (1 - eo(k)) * 30; g.save(); g.globalAlpha = clamp(k * 2); g.strokeStyle = col; g.lineWidth = 8; const hh = b.y - a.y + m * 2; rr(g, a.x - m, a.y - m, b.x - a.x + m * 2, hh, Math.min(hh / 2, 40)); g.stroke(); g.restore(); }
// panel blanco dibujado (como la web) para lo que solo se ve con sesión iniciada
function panel(g, a, y0, h, title, icon) {
  g.save(); g.globalAlpha = a; g.translate(0, (1 - eo(a)) * 50);
  g.shadowColor = 'rgba(60,30,10,.25)'; g.shadowBlur = 40; g.shadowOffsetY = 12; g.fillStyle = 'rgba(255,253,249,.985)'; rr(g, 90, y0, 840, h, 40); g.fill(); g.shadowColor = 'transparent';
  drawIcon(g, icon, 150, y0 + 58, 34, '#C75B3C'); g.fillStyle = '#1F1B16'; g.font = '600 36px Inter'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(title, 188, y0 + 60);
  g.fillStyle = '#eadfce'; g.fillRect(130, y0 + 104, 760, 2);
  g.restore();
}
function bubble(g, a, x, y, text, me) {
  if (a <= 0) return; g.save(); g.globalAlpha = clamp(a * 2); g.font = '500 31px Inter'; const w = g.measureText(text).width + 52, X = me ? 890 - w : 130, Y = y + (1 - eo(a)) * 24;
  g.fillStyle = me ? '#C75B3C' : '#F3EBDF'; rr(g, X, Y, w, 66, 30); g.fill(); g.fillStyle = me ? '#fff' : '#1F1B16'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(text, X + 26, Y + 34); g.restore();
}

const SC = [];
// 1 · gancho: Tú en la puerta de un piso que le encaja, móvil en mano… ¿y ahora qué?
SC.push({
  id: 'hook', pre: .1, post: .35, scene: DH.s,
  sfx: [{ at: .12, k: 'pop' }, { at: ['paso', 1, -.2], k: 'whoosh', v: .6 }, { at: ['paso', 1, .1], k: 'pop', v: .8 }],
  update(t, c) {
    const k = eio(P(t, .4, c('paso', 1, .4)));
    camAt(DH.cam, mix3([4.6, 3.2, 10.2], DOOR.p, k), mix3([1.0, .7, 3.6], DOOR.l, k));
    const sh = P(t, c('paso', 1, -.1), .3);
    DH.state(t, { free: 1, tu: { x: 1.55, z: 5.05, ry: Math.PI + .5, phone: sh < .5, pose: sh < .5 ? PHONE_POSE : { lax: -.5, laz: .9, lex: -1.4, rax: -.5, raz: -.9, rex: -1.4, hz: Math.sin(t * 3) * .12 } } });
    return DH.cam;
  },
  overlay(g, t, c) {
    const a = P(t, .1, .3), fp = toScreen(wpos(DH.house, FREE[0], 1.6, FREE[2]), DH.cam);
    card(g, fp.x, fp.y, 'Te encaja este piso', { icon: 'heart', a, s: .8 + back(a) * .2, fs: 40 });
    const b = P(t, c('paso', 1, -.05), .3), hp = toScreen(wpos(DH.tu.userData.head, 0, .5, 0), DH.cam);
    card(g, hp.x, Math.min(hp.y + 340, 1520), '¿Y ahora qué?', { a: b, s: .8 + back(b) * .2, fs: 50, bg: '#C75B3C', fg: '#fff' });
  },
});
// 2 · la web: la ficha real del piso en el portátil, zoom a la caja con los tres botones
SC.push({
  id: 'web', markY: 1850, pre: .15, post: .4, scene: LP.s,
  sfx: [{ at: .05, k: 'whoosh', v: .6 }, { at: ['tres', 1, -.05], k: 'pop' }, { at: ['botones', 1, 0], k: 'tap' }, { at: ['botones', 1, .25], k: 'tap' }, { at: ['botones', 1, .5], k: 'tap' }],
  update(t, c) {
    LP.state(t); const k1 = eio(P(t, 0, 1.0)), k2 = eio(P(t, c('piso', 1, -.2), .9));
    const S = SCREEN(), B = BOXCAM(560, 640);
    const p = mix3(mix3(WIDE.p, S.p, k1), B.p, k2), l = mix3(mix3(WIDE.l, S.l, k1), B.l, k2);
    camAt(LP.cam, p, l);
    LP.lp.show(PAGE, lerp(0, SCR, eio(P(t, c('piso', 1, -.3), 1.0))));
    LP.cur.at(lerp(700, ctr(C.solicitar)[0], eio(P(t, .4, 1.6))), lerp(700, ctr(C.solicitar)[1] + 20, eio(P(t, .4, 1.6))), 0, P(t, .3, .3));
    return LP.cam;
  },
  overlay(g, t, c) {
    const b = c('botones', 1, 0);
    [C.solicitar, C.visita, C.preguntar].forEach((r, i) => markScreen(g, r, P(t, b + i * .25, .3), ['#6B7A4F', '#D4A24C', '#C75B3C'][i]));
    muestra(g, P(t, .3, .3));
  },
});
// 3 · Preguntar → chat (dibujado: el chat solo existe con sesión)
SC.push({
  id: 'preguntar', markY: 1850, pre: .1, post: .5, scene: LP.s,
  sfx: [{ at: ['Pulsa', 1, .15], k: 'tap' }, { at: ['chat', 1, -.1], k: 'whoosh', v: .5 }, { at: ['chat', 1, .4], k: 'pop' }, { at: ['telefono', 1, -.3], k: 'pop', v: .8 }, { at: ['telefono', 1, .1], k: 'ding', v: .6 }],
  update(t, c) {
    LP.state(10 + t); const B = BOXCAM(560, 640), B2 = BOXCAM(700, 760), k = eio(P(t, c('chat', 1, -.4), .8));
    camAt(LP.cam, mix3(B.p, B2.p, k), mix3(B.l, B2.l, k));
    LP.lp.show(PAGE, SCR);
    const tp = c('Pulsa', 1, .15), [px, py] = ctr(C.preguntar);
    LP.cur.at(lerp(ctr(C.solicitar)[0], px, eio(P(t, 0, Math.max(.3, tp - .2)))), lerp(ctr(C.solicitar)[1] + 20, py, eio(P(t, 0, Math.max(.3, tp - .2)))), tapK(t, tp), 1 - P(t, c('chat', 1, 0), .2));
    return LP.cam;
  },
  overlay(g, t, c) {
    const tp = c('Pulsa', 1, .15); markScreen(g, C.preguntar, P(t, tp - .3, .3) * (1 - P(t, c('chat', 1, 0), .3)));
    tapWave(g, LP.lp.screen(LP.cam, ...ctr(C.preguntar)), P(t, tp, .45));
    const a = P(t, c('chat', 1, -.15), .35);
    if (a > 0) { panel(g, a, 1040, 520, 'Chat con el piso', 'heart');
      g.save(); g.globalAlpha = a; g.translate(0, (1 - eo(a)) * 50);
      bubble(g, P(t, c('chat', 1, .3), .3), 0, 1180, '¿Se puede teletrabajar en casa?', true);
      bubble(g, P(t, c('telefono', 1, -.5), .3), 0, 1275, '¡Claro! Por las mañanas hay silencio.', false);
      g.fillStyle = '#F3EBDF'; rr(g, 130, 1460, 760, 64, 32); g.fill(); g.fillStyle = '#8a7f74'; g.font = '500 28px Inter'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('Escribe un mensaje…', 165, 1493);
      g.restore(); }
    const s = P(t, c('telefono', 1, -.1), .3); card(g, W / 2, 1618, 'Sin dar tu teléfono', { icon: 'check', a: s, s: .8 + back(s) * .2, fs: 38, bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
    muestra(g, P(t, c('chat', 1, 0), .3), 'Ejemplo ilustrativo');
  },
});
// 4 · Solicitar visita → propones horarios y te confirman uno (dibujado)
const SLOTS = [['Jue', '18:00'], ['Sáb', '11:00'], ['Dom', '12:30']];
SC.push({
  id: 'visita', markY: 1850, pre: .1, post: .55, scene: LP.s,
  sfx: [{ at: ['Solicita', 1, .1], k: 'tap' }, { at: ['propon', 1, 0], k: 'whoosh', v: .5 }, { at: ['horarios', 1, -.2], k: 'pop' }, { at: ['horarios', 1, .05], k: 'pop' }, { at: ['horarios', 1, .3], k: 'pop' }, { at: ['confirman', 1, .1], k: 'ding', v: .8 }],
  update(t, c) {
    LP.state(20 + t); const B2 = BOXCAM(700, 760), B = BOXCAM(560, 640), k = eio(P(t, 0, .7));
    camAt(LP.cam, mix3(B2.p, B.p, k), mix3(B2.l, B.l, k));
    LP.lp.show(PAGE, SCR);
    const tp = c('Solicita', 1, .1), [vx, vy] = ctr(C.visita);
    LP.cur.at(lerp(ctr(C.preguntar)[0], vx + 60, eio(P(t, 0, Math.max(.3, tp - .2)))), lerp(ctr(C.preguntar)[1], vy, eio(P(t, 0, Math.max(.3, tp - .2)))), tapK(t, tp), 1 - P(t, c('propon', 1, 0), .2));
    return LP.cam;
  },
  overlay(g, t, c) {
    const tp = c('Solicita', 1, .1); markScreen(g, C.visita, P(t, tp - .3, .3) * (1 - P(t, c('propon', 1, 0), .3)), '#D4A24C');
    tapWave(g, LP.lp.screen(LP.cam, ...ctr(C.visita)), P(t, tp, .45));
    const a = P(t, c('propon', 1, -.2), .35);
    if (a > 0) { panel(g, a, 1080, 500, 'Solicitar visita', 'clock');
      g.save(); g.globalAlpha = a; g.translate(0, (1 - eo(a)) * 50);
      g.fillStyle = '#8a7f74'; g.font = '600 24px Inter'; g.textAlign = 'left'; g.fillText('TUS HORARIOS', 130, 1228);
      const conf = P(t, c('confirman', 1, .05), .3);
      SLOTS.forEach(([d, h], i) => { const sa = P(t, c('horarios', 1, -.25 + i * .25), .25); if (sa <= 0) return; const x = 130 + i * 258, y = 1260, on = i === 1 ? conf : 0;
        g.save(); g.globalAlpha = a * clamp(sa * 2) * (1 - .55 * conf * (i !== 1)); g.translate(x + 120, y + 70); g.scale(.8 + back(sa) * .2, .8 + back(sa) * .2);
        g.fillStyle = on > .5 ? '#6B7A4F' : '#F3EBDF'; rr(g, -120, -70, 240, 140, 28); g.fill();
        g.fillStyle = on > .5 ? '#fff' : '#1F1B16'; g.textAlign = 'center'; g.font = '600 34px Inter'; g.fillText(d, 0, -22); g.font = '500 40px Inter'; g.fillText(h, 0, 30); g.restore(); });
      if (conf > 0) { g.globalAlpha = a * conf; g.fillStyle = '#6B7A4F'; g.font = '600 32px Inter'; g.textAlign = 'center'; g.fillText('Visita confirmada: sábado 11:00', W / 2, 1490); }
      g.restore(); }
    muestra(g, P(t, c('propon', 1, 0), .3), 'Ejemplo ilustrativo');
  },
});
// 5 · Solicitar la habitación (web real) + «Sin pagos»
SC.push({
  id: 'solicitar', markY: 1850, pre: .1, post: .4, scene: LP.s,
  sfx: [{ at: ['Solicita', 1, .15], k: 'tap' }, { at: ['habitacion', 1, .2], k: 'pop' }, { at: ['pagos', 1, -.1], k: 'ding', v: .7 }],
  update(t, c) {
    LP.state(30 + t); const B = BOXCAM(560, 640), B3 = BOXCAM(520, 520), k = eio(P(t, 0, 1.4));
    camAt(LP.cam, mix3(B.p, B3.p, k), mix3(B.l, B3.l, k));
    LP.lp.show(PAGE, SCR);
    const tp = c('Solicita', 1, .15), [sx, sy] = ctr(C.solicitar);
    LP.cur.at(lerp(ctr(C.visita)[0] + 60, sx + 40, eio(P(t, 0, Math.max(.3, tp - .2)))), lerp(ctr(C.visita)[1], sy + 6, eio(P(t, 0, Math.max(.3, tp - .2)))), tapK(t, tp), 1 - P(t, c('pagos', 1, .2), .2));
    return LP.cam;
  },
  overlay(g, t, c) {
    const tp = c('Solicita', 1, .15); markScreen(g, C.solicitar, P(t, tp - .3, .3), '#6B7A4F');
    tapWave(g, LP.lp.screen(LP.cam, ...ctr(C.solicitar)), P(t, tp, .45));
    const a = P(t, c('pagos', 1, -.3), .4), at = lensW(g, PAGE, [880, 960, 356, 40], 70, 1260, 940, { a, from: LP.lp.screen(LP.cam, 897, 971) });
    mark(g, at, [893, 964, 104, 28], P(t, c('pagos', 1, 0), .3));
    muestra(g, 1);
  },
});
// 6 · quien publica ve tu perfil y tu compatibilidad, y acepta o rechaza (dibujado en la maqueta)
SC.push({
  id: 'decide', pre: .15, post: .5, scene: DH.s,
  sfx: [{ at: .05, k: 'whoosh', v: .6 }, { at: ['perfil', 1, -.1], k: 'pop' }, { at: ['compatibilidad', 1, 0], k: 'ding', v: .6 }, { at: ['acepta', 1, 0], k: 'ding', v: .9 }],
  update(t, c) {
    const T = 40 + t, k = eio(P(t, 0, 1.4));
    camAt(DH.cam, mix3([6.5, 14, 14], DOOR.p, k), mix3([1.0, 0, 0], DOOR.l, k));
    const ac = P(t, c('acepta', 1, 0), .3);
    DH.state(T, { free: 1, rphone: 1, rubenRy: .2 + ac * .5, rubenPose: ac > .5 ? wave(T) : null, tu: { x: 1.55, z: 5.05, ry: Math.PI, phone: ac < .5, pose: ac < .5 ? PHONE_POSE : wave(T) } });
    return DH.cam;
  },
  overlay(g, t, c) {
    const rp = toScreen(wpos(DH.ruben.userData.head, 0, .45, 0), DH.cam), tp = toScreen(wpos(DH.tu.userData.head, 0, .45, 0), DH.cam);
    card(g, rp.x, rp.y - 40, 'Publica: Rubén', { a: P(t, .3, .3), fs: 30, bg: '#3D5A80', fg: '#fff' });
    card(g, tp.x, tp.y - 30, 'Tú', { a: P(t, .3, .3), fs: 32, bg: '#C75B3C', fg: '#fff' });
    // tu solicitud viaja hasta el móvil de quien publica
    const pa = P(t, c('perfil', 1, -.4), .3), fly = eio(P(t, c('perfil', 1, -.4), .8));
    const x = lerp(tp.x - 200, 120, fly), y = lerp(tp.y - 150, 1040, fly);
    const rows = [['grad', 'Estudia Arquitectura', 'perfil'], ['sun', 'Madrugadora', 'perfil'], ['nocig', 'No fuma', 'perfil']].map(([icon, text, w], i) => ({ icon, text, a: P(t, c(w, 1, -.1 + i * .15), .3) }));
    const ch = profileCard(g, x, y, { name: 'Tu solicitud', color: '#C75B3C', rows, a: pa, s: lerp(.6, 1, fly), w: 520 }) || 0;
    const ra = P(t, c('compatibilidad', 1, -.2), .3); if (ra > 0) ring(g, x + 590, y - 10, 88, { a: ra, s: .7 + back(ra) * .3, r: 66, k: eo(P(t, c('compatibilidad', 1, -.1), .9)) });
    const ac = P(t, c('acepta', 1, -.05), .3);
    if (ac > 0) { card(g, 330, 1430, 'Aceptar', { icon: 'check', a: ac, s: .8 + back(ac) * .2 * 1.2, fs: 42, bg: '#6B7A4F', fg: '#fff', ic: '#fff' }); }
    const re = P(t, c('rechaza', 1, -.05), .3); card(g, 730, 1430, 'Rechazar', { a: re * .9, s: .8 + back(re) * .2, fs: 38, bg: '#FFFDF9' });
    muestra(g, P(t, .2, .3), 'Ejemplo ilustrativo');
  },
});
// 7 · cierre: se abre la puerta, Tú entra con la maleta y panel final
SC.push({
  id: 'cta', pre: .15, post: 1.7, scene: DH.s, merge: [['Vive', 'es', 'vive-conmigo.es']], noMark: true,
  sfx: [{ at: .2, k: 'whoosh', v: .5 }, { at: ['email', 1, -.05], k: 'pop' }, { at: ['Vive', 1, 0], k: 'pop' }, { at: ['preguntarias', 1, -.1], k: 'ding', v: .6 }],
  update(t, c) {
    const T = 50 + t, k = eio(P(t, 0, 2.4));
    camAt(DH.cam, mix3(DOOR.p, [Math.sin(t * .3) * 1.5 + 6.5, 17.5, 11.5], k), mix3(DOOR.l, [.6, -2.2, -1.6], k));
    const n = P(t, .3, 2.8), p1 = [1.55, 5.05], p2 = [.85, -1.0], p3 = [1.3, -2.6];
    const pp = n < .7 ? [lerp(p1[0], p2[0], eio(n / .7)), lerp(p1[1], p2[1], eio(n / .7))] : [lerp(p2[0], p3[0], eio((n - .7) / .3)), lerp(p2[1], p3[1], eio((n - .7) / .3))];
    DH.state(T, { free: 1 - P(t, 3.0, .5), door: P(t, 0, .5), rubenPose: wave(T), rubenRy: .7, tu: { x: pp[0], z: pp[1], ry: Math.PI, walk: n > 0 && n < .99 ? 1 : 0, bag: true } });
    return DH.cam;
  },
  overlay(g, t, c) {
    const a = P(t, .3, .45); g.save(); g.globalAlpha = a; const y0 = 1080 + (1 - eo(a)) * 60;
    g.shadowColor = 'rgba(60,30,10,.22)'; g.shadowBlur = 40; g.shadowOffsetY = 12; g.fillStyle = 'rgba(255,253,249,.98)'; rr(g, 90, y0, W - 180, 540, 44); g.fill(); g.shadowColor = 'transparent';
    if (window.LOGO) g.drawImage(window.LOGO, W / 2 - 50, y0 + 30, 100, 100);
    const u = P(t, c('Vive', 1, -.05), .3); g.save(); g.translate(W / 2, y0 + 196); g.scale(.85 + back(u) * .15, .85 + back(u) * .15); g.globalAlpha = a * (.2 + .8 * u); g.fillStyle = '#1F1B16'; rr(g, -270, -48, 540, 96, 48); g.fill(); g.fillStyle = '#FAF7F2'; g.font = '600 46px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('vive-conmigo.es', 0, 2); g.restore();
    const b = P(t, c('preguntarias', 1, -.1), .35); g.globalAlpha = a * b; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1F1B16'; g.font = '500 54px Fraunces'; g.fillText('¿Qué preguntarías tú', W / 2, y0 + 334); g.fillText('antes de ir a verlo?', W / 2, y0 + 400); g.fillStyle = '#C75B3C'; g.font = 'italic 400 44px Fraunces'; g.fillText('Te leo en comentarios', W / 2, y0 + 474); g.restore();
    const e = P(t, c('email', 1, -.05), .3); card(g, W / 2, 1040, 'Confirma tu email y escribe', { icon: 'check', a: e * a, s: .8 + back(e) * .2, fs: 38, bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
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
