import { THREE, W, H, renderer, ctx, clamp, lerp, eio, eo, back, P, mat, mesh, box, cyl, sphere,
  person, pose, wpos, toScreen, rr, card, drawIcon, ring, buildTimeline, cueFn, captions, profileCard } from '../../engine.js';
import { loadImages, laptop3d, cursor3d, tapWave, lensW } from '../../web.js';

// Explica la web: la FICHA DE CADA COMPAÑERO en la página de un piso (sección «Conoce a tus posibles compañeros»)
// + «Cómo es la convivencia aquí» + «Tu compatibilidad». Maqueta del piso con Elsa, Alba y Silvia (las del piso de muestra)
// ↔ portátil con la página real del piso en movimiento (captura de escritorio sin sesión, sin ciudad).
const TIMING = window.TIMING, GUION = window.GUION;
renderer.toneMappingExposure = 1.05;
await Promise.all(['500 30px Inter', '600 46px Inter', '400 30px Inter', '500 56px Fraunces', 'italic 400 44px Fraunces'].map((f) => document.fonts.load(f)));
const IMG = await loadImages('assets/web/2026-12-20/', ['escritorio-piso']);
const PG = IMG['escritorio-piso'];

const ELSA = { skin: 0xf2c9a8, shirt: 0xc75b3c, pants: 0x2b3140, hair: 'long', hc: 0xe0b866 };
const ALBA = { skin: 0xe8b896, shirt: 0xd4a24c, pants: 0x30343f, hair: 'bob', hc: 0x1b1210 };
const SILVIA = { skin: 0xb07a52, shirt: 0x7fb3a8, pants: 0x7fb3a8, hair: 'bun', hc: 0x2a1a10 };
const TU = { skin: 0xe0ac8a, shirt: 0x6b7a4f, pants: 0x23262e, hair: 'short', hc: 0x3a2618 };

const camAt = (cam, p, l) => { cam.position.set(...p); cam.lookAt(...l); };
const newCam = (fov = 38) => new THREE.PerspectiveCamera(fov, W / H, .1, 200);
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const tapK = (t, at) => 1 - Math.abs(clamp((t - at) / .16, -1, 1));
const BG = 0xf6ecdf;
function lights(s, size = 7) {
  s.add(new THREE.HemisphereLight(0xfffaf2, 0xd8c0a4, 1.45));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.5); sun.position.set(-6, 11, 5); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -size, right: size, top: size + 3, bottom: -size - 3, near: 1, far: 40 });
  sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
}

// ════════ el piso (maqueta) ════════
const DH = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(BG); s.fog = new THREE.Fog(BG, 30, 60);
  const ground = mesh(new THREE.PlaneGeometry(120, 120), mat(0xefe2d1), 0, -.21, 0, false); ground.rotation.x = -Math.PI / 2; s.add(ground);
  const house = new THREE.Group(); s.add(house);
  const wallC = 0xfdf6ec, cut = 0xd4a24c, wh = 1.15;
  box(house, 5.0, .2, 8.4, 0xe2d3bf, 0, -.1, 0);
  box(house, 2.7, .02, 8.0, 0xd9b892, -1.0, .01, 0, { cast: false });
  box(house, 1.9, .02, 8.0, 0xebdcc4, 1.35, .01, 0, { cast: false });
  const wall = (w, d, x, z) => { box(house, w, wh, d, wallC, x, wh / 2, z); box(house, w + .002, .03, d + .002, cut, x, wh + .015, z, { cast: false }); };
  wall(5.0, .14, 0, -4.13); wall(.14, 8.4, -2.43, 0); wall(.14, 8.4, 2.43, 0); wall(5.0, .14, 0, 4.13);
  wall(2.7, .1, -1.0, -1.35); wall(2.7, .1, -1.0, 1.35);
  [-2.75, 0, 2.75].forEach((z) => { wall(.1, .95, .38, z - .85); wall(.1, .95, .38, z + .85); });
  wall(1.3, .1, 1.77, -1.6);
  box(house, 1.9, .02, 2.4, 0xd6ae84, 1.4, .02, -2.85, { cast: false });
  const bed = (x, z, col) => { const b = new THREE.Group(); b.position.set(x, 0, z); house.add(b); box(b, 1.0, .3, 1.7, 0xe9e1d4, 0, .15, 0); if (col) box(b, 1.02, .08, 1.3, col, 0, .33, .2); box(b, .7, .1, .3, 0xffffff, 0, .34, -.62); box(b, 1.0, .5, .08, 0x9a7452, 0, .25, -.86); return b; };
  bed(-1.75, -2.95, 0xc75b3c); bed(-1.75, 2.55, 0x7fb3a8); bed(1.75, -3.1, null);
  const freeGlow = mesh(new THREE.PlaneGeometry(1.85, 2.35), new THREE.MeshBasicMaterial({ color: 0xffd9a8, transparent: true, opacity: 0, depthWrite: false }), 1.4, .04, -2.85, false);
  freeGlow.rotation.x = -Math.PI / 2; house.add(freeGlow);
  // cuarto de Elsa: esterilla y pesas
  box(house, .6, .015, 1.2, 0x6f9a8d, -.95, .02, -2.4, { cast: false });
  [-.25, .25].forEach((dz) => { const d = cyl(house, .07, .07, .32, 0x2a2622, -.4, .07, -3.2 + dz, 8); d.rotation.z = Math.PI / 2; });
  // cuarto de Alba: escritorio con portátil y dos pantallas
  box(house, 1.1, .06, .55, 0x8a6446, -1.6, .74, -.85); [[-.5, -.22], [.5, -.22], [-.5, .22], [.5, .22]].forEach(([a, b]) => box(house, .05, .72, .05, 0x6b4a32, -1.6 + a, .36, -.85 + b));
  box(house, .34, .02, .24, 0x3a3631, -1.6, .78, -.82); box(house, .34, .22, .02, 0x2a2a30, -1.6, .9, -.95); box(house, .3, .2, .02, 0x9fd0e0, -1.6, .9, -.938, { cast: false });
  box(house, .4, .26, .03, 0x2a2a30, -2.05, .95, -1.05);
  box(house, 1.2, .01, .8, 0xe0b9a2, -1.3, .02, -.2, { cast: false });
  const chair = new THREE.Group(); chair.position.set(-1.6, 0, -.28); house.add(chair); box(chair, .45, .05, .45, 0x6b4a32, 0, .46, 0); box(chair, .45, .45, .05, 0x6b4a32, 0, .7, .22); [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]].forEach(([a, b]) => box(chair, .04, .46, .04, 0x5b3d28, a, .23, b));
  // cuarto de Silvia: mesilla con despertador y estantería
  box(house, .4, .45, .4, 0x8a6446, -.95, .225, 3.75); const alarm = cyl(house, .09, .09, .07, 0x7fb3a8, -.95, .55, 3.75, 16); alarm.rotation.x = Math.PI / 2;
  const shelf = new THREE.Group(); shelf.position.set(-2.2, 0, 1.75); house.add(shelf); box(shelf, .3, .9, .35, 0xa07850, 0, .45, 0); [0xc75b3c, 0x6b7a4f, 0xd4a24c].forEach((c, i) => box(shelf, .2, .2, .08, c, 0, .7, -.1 + i * .1));
  const plant = (x, z, sc = 1) => { const pot = new THREE.Group(); pot.position.set(x, 0, z); pot.scale.setScalar(sc); house.add(pot); cyl(pot, .16, .12, .3, 0xc75b3c, 0, .15, 0, 8); for (let i = 0; i < 6; i++) { const lf = sphere(pot, .17, 0x5a8a4f, Math.cos(i) * .1, .45 + (i % 3) * .12, Math.sin(i * 2) * .1, 0); lf.scale.set(.7, 1.2, .7); } };
  plant(-2.1, -1.85); plant(2.15, 1.0, .8); plant(2.1, -3.85, .6); plant(-.3, 1.9, .7);
  // salón y cocina
  const sofa = new THREE.Group(); sofa.position.set(2.0, 0, 2.5); sofa.rotation.y = -Math.PI / 2; house.add(sofa);
  box(sofa, 1.6, .38, .7, 0x6f9a8d, 0, .19, 0); box(sofa, 1.6, .45, .16, 0x6f9a8d, 0, .55, -.28);
  box(house, 1.3, .01, 1.6, 0xf0d9b5, 1.3, .02, 2.5, { cast: false });
  box(house, .5, .9, 1.6, 0xfbf6ee, 2.1, .45, -.4); box(house, .52, .04, 1.62, 0x8a6446, 2.1, .91, -.4); cyl(house, .12, .12, .14, 0xc75b3c, 2.1, 1.0, -.1, 10);
  box(house, .9, .02, .5, 0x7a5a3a, 1.35, .03, 3.85, { cast: false });
  // tejado (sale volando en el gancho)
  const roof = new THREE.Group(); house.add(roof);
  box(roof, 5.3, .18, 8.7, 0xc4623f, 0, 0, 0);
  for (let i = -4; i <= 4; i++) box(roof, 5.3, .03, .05, 0xa9502f, 0, .105, i * .95);
  box(roof, .5, .6, .5, 0xe2d3bf, 1.4, .35, -2.6); box(roof, .6, .08, .6, 0xa9502f, 1.4, .68, -2.6);
  // gente
  const elsa = person(ELSA); elsa.position.set(-1.0, 0, -2.4); elsa.rotation.y = .5; house.add(elsa);
  const alba = person(ALBA); alba.position.set(-1.6, 0, -.25); alba.rotation.y = Math.PI; house.add(alba);
  const silvia = person(SILVIA); silvia.position.set(-1.0, 0, 3.3); silvia.rotation.y = .3; house.add(silvia);
  const tu = person(TU); house.add(tu);
  const suit = new THREE.Group(); house.add(suit); box(suit, .36, .5, .2, 0xd4a24c, 0, .27, 0); box(suit, .2, .03, .03, 0x222, 0, .58, 0);
  lights(s, 7);
  const cam = newCam(38);
  const ppl = { elsa, alba, silvia, tu };
  function animate(t, o = {}) {
    const wave = o.wave || 0, wv = Math.sin(t * 9) * .35;
    // Elsa estira (entrenadora)
    const st = (Math.sin(t * 1.6) + 1) / 2;
    pose(elsa, { lax: lerp(-2.9 + st * .2, -.2, wave), laz: .25, rax: lerp(-2.9 + st * .2, -2.7 + wv, wave), raz: lerp(-.25, -.5, wave), lex: -.2, rex: -.2, hx: -.15, bob: st * .015 });
    elsa.rotation.y = .5 + wave * 1.2;
    // Alba teletrabaja
    pose(alba, { sit: true, lax: -.9, lex: -.8, rax: lerp(-.9 + Math.sin(t * 5) * .08, -2.7 + wv, wave), raz: lerp(-.12, -.5, wave), rex: lerp(-.8, -.2, wave), hx: lerp(.35, -.2, wave) });
    alba.userData.hip.position.y = .48; alba.rotation.y = Math.PI + wave * 2.6;
    // Silvia se prepara para el turno
    pose(silvia, { rax: lerp(-.3 + Math.sin(t * 2) * .1, -2.7 + wv, wave), raz: lerp(-.1, -.5, wave), hy: lerp(Math.sin(t * .8) * .3, 0, wave), hx: lerp(.1, -.2, wave) });
    silvia.rotation.y = lerp(.3, 2.6, wave);
    tu.visible = suit.visible = !!o.tu;
    if (o.tu) { const k = o.tu; tu.position.set(1.35, 0, lerp(5.6, 3.4, eo(k))); tu.rotation.y = Math.PI; suit.position.set(1.72, 0, tu.position.z); pose(tu, { bob: Math.abs(Math.sin(t * 9)) * .02 * (1 - k), llx: Math.sin(t * 9) * .4 * (1 - k), rlx: -Math.sin(t * 9) * .4 * (1 - k), rax: -.15, hy: k > .99 ? Math.sin(t) * .3 : 0 }); }
    elsa.visible = alba.visible = silvia.visible = (o.roof ?? 1) > .3;
    roof.visible = (o.roof ?? 1) < .999; const r = eio(o.roof ?? 1);
    roof.position.set(r * 1.5, wh + .12 + r * 9, r * -1.5); roof.rotation.set(r * .5, 0, r * .4);
    freeGlow.material.opacity = (o.free || 0) * (.45 + .2 * Math.sin(t * 5));
  }
  return { s, cam, house, animate, ppl };
})();
const PLAN = { p: [3.6, 20.5, 6.4], l: [2.15, 0, -.4] };
const HERO = (t) => ({ p: [Math.sin(.6 - t * .04) * 11, 11.5, Math.cos(.6 - t * .04) * 11], l: [-.2, .2, -.3] });

// fichas sobre la maqueta (datos del piso de muestra de la web)
const PROF = [
  { p: 'elsa', name: 'Elsa, 23', color: '#C75B3C', rows: [['brief', 'Entrenadora personal'], ['heart', 'Deportista'], ['nocig', 'No fuma']] },
  { p: 'alba', name: 'Alba, 26', color: '#D4A24C', rows: [['brief', 'Desarrolladora'], ['check', 'Teletrabaja'], ['nocig', 'No fuma']] },
  { p: 'silvia', name: 'Silvia, 26', color: '#6F9A8D', rows: [['brief', 'Enfermera'], ['clock', 'Trabaja a turnos'], ['nocig', 'No fuma']] },
];
function drawProfiles(g, t, { at = 0, rows = () => 1, a = 1, rings = null } = {}) {
  PROF.forEach((pr, i) => {
    const hp = toScreen(wpos(DH.ppl[pr.p].userData.head, 0, .1, 0), DH.cam);
    const ca = P(t, at + i * .15, .35) * a; if (ca <= 0) return;
    const x = 575, y = [700, 1010, 1390][i];
    g.save(); g.globalAlpha = ca; g.strokeStyle = pr.color; g.lineWidth = 4; g.setLineDash([2, 10]); g.lineCap = 'round';
    g.beginPath(); g.moveTo(hp.x + 30, hp.y); g.lineTo(x - 8, y); g.stroke(); g.restore();
    g.fillStyle = pr.color; g.globalAlpha = ca; g.beginPath(); g.arc(hp.x + 22, hp.y, 9, 0, 7); g.fill(); g.globalAlpha = 1;
    const rw = pr.rows.map(([icon, text], j) => ({ icon, text, a: rows(i, j) }));
    const ch = profileCard(g, x, y, { name: pr.name, color: pr.color, rows: rw, a: ca, s: .9 + back(Math.min(1, ca)) * .1, w: 440 });
    if (rings) { const ra = rings.a(i); if (ra > 0) ring(g, x + 430, y - ch / 2 + 6, rings.pct[i], { a: ra, s: .7 + back(ra) * .3, r: 44, k: rings.k(i) }); }
  });
}
const muestra = (g, a, txt = 'Piso de muestra') => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = '600 25px Inter'; const w = g.measureText(txt).width + 44; g.fillStyle = 'rgba(31,27,22,.82)'; rr(g, W / 2 - w / 2, 1692, w, 48, 24); g.fill(); g.fillStyle = '#FAF7F2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, 1717); g.restore(); };

// ════════ el escritorio con el portátil ════════
const LP = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xf8efe2);
  const fl = mesh(new THREE.PlaneGeometry(40, 30), mat(0xe9d6b8), 0, 0, 4, false); fl.rotation.x = -Math.PI / 2; s.add(fl);
  box(s, 26, 12, .2, 0xf4ead8, 0, 6, -3.4); box(s, 26, 1.0, .06, 0xe3b9a0, 0, .5, -3.27, { cast: false });
  box(s, 3.2, 2.6, .08, 0xffffff, 3.4, 5.6, -3.27); box(s, 2.9, 2.3, .02, 0xbfe0ee, 3.4, 5.6, -3.22, { cast: false }); box(s, .08, 2.3, .04, 0xffffff, 3.4, 5.6, -3.2, { cast: false }); box(s, 2.9, .08, .04, 0xffffff, 3.4, 5.6, -3.2, { cast: false });
  const cloud = new THREE.Group(); cloud.position.set(3.4, 6.0, -3.19); s.add(cloud); [[-.4, 0, .28], [0, .12, .36], [.4, 0, .26]].forEach(([x, y, r]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 16), new THREE.MeshBasicMaterial({ color: 0xffffff })); m.position.set(x, y, 0); cloud.add(m); });
  // estantería con plantas a la izquierda
  box(s, 2.6, .1, .5, 0xa07850, -3.4, 5.0, -3.1); [0xc75b3c, 0x6b7a4f, 0xd4a24c, 0x3d5a80].forEach((c, i) => box(s, .18, .5, .36, c, -4.3 + i * .22, 5.3, -3.1));
  box(s, 8, .16, 3.8, 0xd1a77a, 0, 2.0, -.6); [[-3.7, -2.2], [3.7, -2.2], [-3.7, 1.0], [3.7, 1.0]].forEach(([x, z]) => box(s, .14, 2.0, .14, 0x8a6446, x, 1.0, z));
  const lp = laptop3d(s, { body: 0xe4ddd2 }); lp.g.position.set(0, 2.08, -.4);
  const cur = cursor3d(lp, { size: .1 });
  const pot = new THREE.Group(); pot.position.set(3.1, 2.08, -1.6); s.add(pot); cyl(pot, .32, .24, .6, 0xd4a24c, 0, .3, 0, 9); const lv = []; for (let i = 0; i < 9; i++) { const l = sphere(pot, .3, [0x6b8f4f, 0x5a8a4f, 0x7d9f5f][i % 3], Math.cos(i * 2.1) * .28, .85 + (i % 4) * .25, Math.sin(i * 2.1) * .24, 0); l.scale.set(.75, 1.35, .75); lv.push(l); }
  const mug = new THREE.Group(); mug.position.set(-2.75, 2.08, .5); s.add(mug); cyl(mug, .22, .2, .45, 0xc75b3c, 0, .225, 0, 14); const hd = new THREE.Mesh(new THREE.TorusGeometry(.13, .04, 6, 12), mat(0xc75b3c)); hd.position.set(.25, .25, 0); hd.rotation.y = Math.PI / 2; mug.add(hd);
  [[0x6f9a8d, 0], [0xd4a24c, .14]].forEach(([c, y]) => box(s, 1.1, .13, .8, c, -3.0, 2.15 + y, -1.4));
  s.add(new THREE.HemisphereLight(0xfffaf2, 0xe0c9ac, 1.5));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.2); sun.position.set(-5, 10, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 9, bottom: -5, near: 1, far: 40 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
  const cam = new THREE.PerspectiveCamera(36, W / H, .1, 100);
  function state(t) { cur.at(0, 0, 0, 0); lv.forEach((l, i) => { l.rotation.z = Math.sin(t * 1.3 + i) * .06; }); cloud.position.x = 3.4 + Math.sin(t * .3) * .25; }
  return { s, cam, lp, cur, state };
})();
const WIDE = { p: [4.8, 5.6, 8.6], l: [0, 3.3, -1.2] };
const SCREEN = () => LP.lp.scrCam(640, 394, 1330);
// rectángulo resaltado sobre la pantalla (px CSS de la página)
function markScreen(g, [x, y, w, h], k, col = '#C75B3C') { if (k <= 0) return; const a = LP.lp.screen(LP.cam, x, y), b = LP.lp.screen(LP.cam, x + w, y + h), m = 8 + (1 - eo(k)) * 26; g.save(); g.globalAlpha = clamp(k * 2); g.strokeStyle = col; g.lineWidth = 7; const hh = b.y - a.y + m * 2; rr(g, a.x - m, a.y - m, b.x - a.x + m * 2, hh, Math.min(hh / 2, 30)); g.stroke(); g.restore(); }
// coordenadas de la captura (px CSS, escritorio 1280): ver assets/web/2026-12-20/coords.json
const C = {
  tab: [91, 737], conoce: [60, 1596, 740, 150],
  cards: { s: 1850, cx: [185, 426, 667] },
  name: [96, 1990, 178, 68], job: [98, 2052, 175, 68], idi: [98, 2133, 175, 48], intr: [98, 2193, 175, 70],
  turnos: [98, 2280, 103, 24], tele: [339, 2320, 76, 24], nofuma: [[182, 2308, 62, 24], [339, 2348, 62, 24], [657, 2325, 62, 24]],
  convS: 3270, conv: { fiestas: [436, 3390, 374, 79], mascotas: [436, 3481, 374, 79], visitas: [436, 3572, 374, 79], limpieza: [436, 3663, 374, 79], fumar: [42, 3390, 374, 79] },
  compat: [897, 753, 322, 178],
};

const SC = [];
// 1 · gancho: el tejado sale volando y aparece quién vive dentro
SC.push({
  id: 'hook', pre: .1, post: .35, scene: DH.s,
  sfx: [{ at: .1, k: 'pop', v: .6 }, { at: ['vivir', 1, -.15], k: 'whoosh', v: .9 }, { at: ['mudarte', 1, 0], k: 'pop' }],
  update(t, c) {
    const r0 = c('vivir', 1, -.2), k = eio(P(t, r0, 1.6)), h = HERO(t);
    camAt(DH.cam, mix3([10, 13, 12.5], h.p, k), mix3([0, .3, -.5], h.l, k));
    DH.animate(t, { roof: P(t, r0, .8), wave: eio(P(t, c('mudarte', 1, -.2), .4)) });
    return DH.cam;
  },
  overlay(g, t, c) {
    const a = P(t, .1, .3) * (1 - P(t, c('vivir', 1, -.1), .2));
    card(g, W / 2, 1450, 'Tu próximo piso', { icon: 'key', a, s: .8 + back(a) * .2, fs: 44 });
    const d = P(t, c('mudarte', 1, -.1), .3);
    card(g, W / 2, 1500, '¿Quién vive aquí?', { a: d, s: .8 + back(d) * .2, fs: 50, bg: '#C75B3C', fg: '#fff' });
  },
});
// 2 · la web: la página del piso en el portátil, pulsa «Compañeros»
SC.push({
  id: 'web', markY: 1850, pre: .15, post: .4, scene: LP.s,
  sfx: [{ at: .05, k: 'whoosh', v: .6 }, { at: ['piso', 1, 0], k: 'tap' }, { at: ['quien', 1, -.05], k: 'pop' }],
  update(t, c) {
    LP.state(t); const k = eio(P(t, 0, 1.2)), S = SCREEN();
    camAt(LP.cam, mix3(WIDE.p, S.p, k), mix3(WIDE.l, S.l, k));
    const tp = c('piso', 1, 0);
    const sc = lerp(0, 380, eio(P(t, .3, Math.max(.4, tp - .9)))) + lerp(0, C.cards.s - 380, eio(P(t, tp + .15, 1.1)));
    const s = LP.lp.show(PG, sc);
    LP.cur.at(lerp(500, C.tab[0], eio(P(t, tp - .7, .55))), lerp(500, C.tab[1], eio(P(t, tp - .7, .55))), tapK(t, tp), P(t, .3, .3) * (1 - P(t, tp + .4, .2)));
    return LP.cam;
  },
  overlay(g, t, c) {
    tapWave(g, LP.lp.screen(LP.cam, ...C.tab), P(t, c('piso', 1, 0), .45));
    const a = P(t, c('quien', 1, -.2), .4);
    lensW(g, PG, C.conoce, 70, 560, 940, { a, from: LP.lp.screen(LP.cam, 80, C.conoce[1]) });
    muestra(g, P(t, .2, .3));
  },
});
// 3 · la ficha real: zoom a las tarjetas y se marca cada dato con la voz
SC.push({
  id: 'ficha', markY: 1850, pre: .1, post: .4, scene: LP.s,
  sfx: [{ at: ['ficha', 1, -.05], k: 'pop' }, ...['edad', 'estudia', 'idiomas', 'intereses', 'turnos', 'teletrabaja', 'fuma'].map((w) => ({ at: [w, 1, -.05], k: 'tap', v: .8 })), { at: ['fuma', 1, .2], k: 'ding', v: .5 }],
  update(t, c) {
    LP.state(20 + t);
    const s = LP.lp.show(PG, C.cards.s), vy = (y) => y - s;
    const ALL = LP.lp.scrCam(426, vy(2155), 820), SIL = LP.lp.scrCam(185, vy(2150), 470), ALB = LP.lp.scrCam(426, vy(2150), 470);
    const k1 = eio(P(t, c('ficha', 1, -.3), .8)), k2 = eio(P(t, c('teletrabaja', 1, -.45), .45)), k3 = eio(P(t, c('fuma', 1, -.3), .5));
    let p = mix3(ALL.p, SIL.p, k1), l = mix3(ALL.l, SIL.l, k1);
    p = mix3(p, ALB.p, k2); l = mix3(l, ALB.l, k2); p = mix3(p, ALL.p, k3); l = mix3(l, ALL.l, k3);
    camAt(LP.cam, p, l);
    return LP.cam;
  },
  overlay(g, t, c) {
    const until = (w0, w1) => P(t, c(w0, 1, -.1), .25) * (1 - P(t, c(w1, 1, -.15), .2));
    markScreen(g, C.name, until('edad', 'estudia'));
    markScreen(g, C.job, until('estudia', 'idiomas'));
    markScreen(g, C.idi, until('idiomas', 'intereses'));
    markScreen(g, C.intr, until('intereses', 'turnos'));
    markScreen(g, C.turnos, until('turnos', 'teletrabaja'));
    markScreen(g, C.tele, until('teletrabaja', 'fuma'));
    C.nofuma.forEach((r, i) => markScreen(g, r, P(t, c('fuma', 1, -.05) + i * .12, .25), '#6B7A4F'));
    const lab = [['edad', 'Edad'], ['estudia', 'Estudia o trabaja'], ['idiomas', 'Idiomas'], ['intereses', 'Intereses'], ['turnos', 'Trabaja a turnos'], ['teletrabaja', 'Teletrabaja'], ['fuma', 'No fuma']];
    lab.forEach(([w, txt], i) => { const nx = lab[i + 1]; const a = P(t, c(w, 1, -.08), .2) * (nx ? 1 - P(t, c(nx[0], 1, -.1), .15) : 1); card(g, W / 2, 1530, txt, { a, s: .85 + back(a) * .15, fs: 46, bg: '#1F1B16', fg: '#FAF7F2' }); });
    muestra(g, 1);
  },
});
// 4 · la maqueta: cada compi con su ficha en su habitación
SC.push({
  id: 'piso', pre: .15, post: .45, scene: DH.s,
  sfx: [{ at: .05, k: 'whoosh', v: .5 }, { at: ['sabes', 1, -.1], k: 'pop' }, { at: ['cocina', 1, 0], k: 'tap' }, { at: ['bano', 1, 0], k: 'tap' }, { at: ['mananas', 1, 0], k: 'tap' }],
  update(t, c) {
    const T = 30 + t, k = eio(P(t, 0, 1.4)), h = HERO(8);
    camAt(DH.cam, mix3(h.p, PLAN.p, k), mix3(h.l, PLAN.l, k));
    DH.animate(T, { roof: 1 });
    return DH.cam;
  },
  overlay(g, t, c) {
    const at = c('sabes', 1, -.25);
    drawProfiles(g, t, { at, rows: (i, j) => P(t, at + .25 + i * .15 + j * .18, .3) });
    muestra(g, 1, 'Piso de muestra');
  },
});
// 5 · cómo es la convivencia del piso (web real)
SC.push({
  id: 'convivencia', markY: 1850, pre: .15, post: .45, scene: LP.s,
  sfx: [{ at: .05, k: 'whoosh', v: .5 }, ...['fiestas', 'mascotas', 'visitas', 'limpieza'].map((w) => ({ at: [w, 1, -.05], k: 'tap' })), { at: ['limpieza', 1, .3], k: 'ding', v: .5 }],
  update(t, c) {
    LP.state(40 + t);
    const sc = lerp(C.cards.s, C.convS, eio(P(t, .1, Math.max(.8, c('piso', 1, 0) - .2))));
    const s = LP.lp.show(PG, sc);
    const A = LP.lp.scrCam(426, 2155 - C.cards.s, 820), B = LP.lp.scrCam(426, 3520 - C.convS, 900), k = eio(P(t, .1, 1.0));
    camAt(LP.cam, mix3(A.p, B.p, k), mix3(A.l, B.l, k));
    const ws = ['fiestas', 'mascotas', 'visitas', 'limpieza'];
    let cx = 700, cy = 3420; ws.forEach((w) => { const q = eio(P(t, c(w, 1, -.4), .3)); const r = C.conv[w]; cx = lerp(cx, r[0] + 60, q); cy = lerp(cy, r[1] + 30, q); });
    LP.cur.at(cx, cy, Math.max(...ws.map((w) => tapK(t, c(w, 1, 0)))), P(t, c('fiestas', 1, -.6), .3));
    return LP.cam;
  },
  overlay(g, t, c) {
    const h = P(t, c('convive', 1, -.1), .3);
    card(g, W / 2, 600, 'Cómo es la convivencia aquí', { a: h, s: .85 + back(h) * .15, fs: 40 });
    ['fiestas', 'mascotas', 'visitas', 'limpieza'].forEach((w) => markScreen(g, C.conv[w], P(t, c(w, 1, -.05), .3)));
    muestra(g, 1);
  },
});
// 6 · tu compatibilidad (la caja real + anillos dibujados, sin datos de cuentas)
SC.push({
  id: 'compat', pre: .15, post: .5, scene: DH.s,
  sfx: [{ at: .05, k: 'whoosh', v: .5 }, { at: ['perfil', 1, -.1], k: 'pop' }, { at: ['compatibilidad', 1, -.1], k: 'ding', v: .7 }],
  update(t, c) {
    const T = 50 + t; camAt(DH.cam, PLAN.p, PLAN.l);
    DH.animate(T, { roof: 1, tu: P(t, .1, 1.3), free: P(t, c('compatibilidad', 1, 0), .4) });
    return DH.cam;
  },
  overlay(g, t, c) {
    const tc = c('porcentaje', 1, -.2);
    drawProfiles(g, t, { at: -1, a: P(t, tc - .1, .3), rings: { pct: [91, 84, 76], a: (i) => P(t, c('compatibilidad', 1, -.2) + i * .15, .3), k: (i) => eo(P(t, c('compatibilidad', 1, -.1) + i * .15, .9)) } });
    const la = P(t, c('perfil', 1, -.25), .35) * (1 - P(t, tc - .1, .25));
    lensW(g, PG, C.compat, 140, 620, 800, { a: la });
    const tp = toScreen(wpos(DH.ppl.tu.userData.head, 0, .4, 0), DH.cam);
    card(g, tp.x, tp.y - 40, 'Tú', { a: P(t, .6, .3), fs: 32, bg: '#C75B3C', fg: '#fff' });
    muestra(g, P(t, tc, .3), 'Ejemplo ilustrativo');
  },
});
// 7 · cierre
SC.push({
  id: 'cta', pre: .15, post: 1.6, scene: DH.s, merge: [['Vive', 'es', 'vive-conmigo.es']], noMark: true,
  sfx: [{ at: ['Vive', 1, 0], k: 'pop' }, { at: ['dato', 1, -.1], k: 'whoosh', v: .5 }],
  update(t, c) {
    const T = 60 + t, k = eio(P(t, 0, 2.2));
    camAt(DH.cam, mix3(PLAN.p, [9, 19, 12], k), mix3(PLAN.l, [2.4, -3.2, 2.5], k));
    DH.animate(T, { roof: 1, wave: eio(P(t, .3, .5)), tu: 1 });
    return DH.cam;
  },
  overlay(g, t, c) {
    const a = P(t, .3, .45); g.save(); g.globalAlpha = a; const y0 = 1030 + (1 - eo(a)) * 60;
    g.shadowColor = 'rgba(60,30,10,.22)'; g.shadowBlur = 40; g.shadowOffsetY = 12; g.fillStyle = 'rgba(255,253,249,.98)'; rr(g, 90, y0, W - 180, 580, 44); g.fill(); g.shadowColor = 'transparent';
    if (window.LOGO) g.drawImage(window.LOGO, W / 2 - 50, y0 + 34, 100, 100);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1F1B16'; g.font = '500 52px Fraunces'; g.fillText('Conoce a tus compis', W / 2, y0 + 200); g.fillStyle = '#C75B3C'; g.font = 'italic 400 52px Fraunces'; g.fillText('antes de mudarte.', W / 2, y0 + 262);
    const u = P(t, c('Vive', 1, -.05), .3); g.save(); g.translate(W / 2, y0 + 352); g.scale(.85 + back(u) * .15, .85 + back(u) * .15); g.globalAlpha = a * (.2 + .8 * u); g.fillStyle = '#1F1B16'; rr(g, -270, -46, 540, 92, 46); g.fill(); g.fillStyle = '#FAF7F2'; g.font = '600 46px Inter'; g.textBaseline = 'middle'; g.fillText('vive-conmigo.es', 0, 2); g.restore();
    const b = P(t, c('dato', 1, -.1), .35); g.globalAlpha = a * b; g.fillStyle = '#1F1B16'; g.font = '600 40px Inter'; g.fillText('¿Qué dato miras tú primero?', W / 2, y0 + 475); g.fillStyle = '#C75B3C'; g.font = 'italic 400 36px Fraunces'; g.fillText('Te leo en comentarios', W / 2, y0 + 530);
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
