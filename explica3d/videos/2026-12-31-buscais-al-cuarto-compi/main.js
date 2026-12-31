import { THREE, W, H, renderer, ctx, clamp, lerp, eio, eo, back, P, mat, mesh, box, cyl, sphere, canvasTex,
  person, pose, wpos, toScreen, rr, card, drawIcon, ring, profileCard, buildTimeline, cueFn, captions } from '../../engine.js';
import { loadImages, phone3d, cursor3d, tapWave, lens, lensW, mark } from '../../web.js';

// Explica la web: SI VIVES EN EL PISO, PUBLICAS TÚ LA HABITACIÓN (sin ser el propietario), con otro enfoque que el 24/12:
// «¿Y si ya vivimos dos o tres y buscamos a uno más?» (FAQ real de /busco-companero-de-piso: «indicas cuántas personas vivís y,
// si tus compañeros se crean una cuenta, los añades al piso para que la compatibilidad se calcule con todos»).
// Móvil gigante en un estudio terracota claro con la página real en movimiento ↔ maqueta nueva de un piso de 4 habitaciones
// (3 compis + la libre) con tejado a dos aguas que sale volando. Lo que solo se ve con sesión (los %) va dibujado como ejemplo.
const TIMING = window.TIMING, GUION = window.GUION;
renderer.toneMappingExposure = 1.05;
await Promise.all(['500 30px Inter', '600 46px Inter', '700 60px Inter', '400 30px Inter', '500 56px Fraunces', 'italic 400 44px Fraunces', '600 70px Fraunces'].map((f) => document.fonts.load(f)));
const IMG = await loadImages('assets/web/2026-12-31/', ['movil-busco', 'movil-faq', 'escritorio-busco']);
const MOB = IMG['movil-busco'], FAQ = IMG['movil-faq'], DESK = IMG['escritorio-busco'];

const camAt = (cam, p, l) => { cam.position.set(...p); cam.lookAt(...l); };
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const tapK = (t, at) => 1 - Math.abs(clamp((t - at) / .16, -1, 1));
function mkp(parent, o) {
  const p = person(o), hd = p.userData.head, ch = hd.children; parent.add(p);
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

// ════════ estudio con el móvil gigante (pared terracota claro, cuadro con casita, lámpara de pie, taburete oliva) ════════
const ST = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xf7e9df);
  const fl = mesh(new THREE.PlaneGeometry(40, 30), mat(0xe9d6bd), 0, 0, 4, false); fl.rotation.x = -Math.PI / 2; s.add(fl);
  box(s, 30, 14, .2, 0xf2d5c4, 0, 7, -3.6);
  box(s, 30, .9, .25, 0xfbf3ea, 0, .45, -3.45);
  // cuadro con una casita
  box(s, 2.0, 1.6, .1, 0xfbf6ee, -3.1, 4.4, -3.45); box(s, 1.7, 1.3, .1, 0xcfe6f2, -3.1, 4.4, -3.4);
  box(s, .8, .55, .06, 0xfbf6ee, -3.1, 4.05, -3.33); const rf = mesh(new THREE.ConeGeometry(.62, .45, 4), mat(0xc75b3c), -3.1, 4.55, -3.33); rf.rotation.y = Math.PI / 4; rf.scale.z = .15; s.add(rf);
  box(s, .18, .3, .07, 0xd4a24c, -3.1, 3.93, -3.3);
  // lámpara de pie
  cyl(s, .04, .04, 3.6, 0x3a3631, 3.6, 1.8, -2.4, 8); cyl(s, .35, .35, .06, 0x3a3631, 3.6, .03, -2.4, 16);
  const sh = cyl(s, .35, .6, .6, 0xd4a24c, 3.6, 3.7, -2.4, 16);
  // taburete
  cyl(s, .45, .45, .12, 0x6b7a4f, -3.6, .75, 1.2, 16); [[-.25, -.25], [.25, -.25], [-.25, .25], [.25, .25]].forEach(([a, b]) => cyl(s, .04, .04, .72, 0x8a6446, -3.6 + a, .36, 1.2 + b, 6));
  box(s, .5, .07, .35, 0xc75b3c, -3.6, .85, 1.2); box(s, .45, .06, .32, 0x3d5a80, -3.6, .92, 1.2);
  // alfombra redonda
  cyl(s, 3.2, 3.2, .04, 0xf6e7c9, 0, .03, 1.3, 32, { cast: false }); cyl(s, 3.3, 3.3, .03, 0x6b7a4f, 0, .015, 1.3, 32, { cast: false });
  const pl = [plant(s, 3.0, -1.8, 1.0, 0x6b7a4f), plant(s, -4.6, -2.2, 1.2, 0xd4a24c)];
  const ph = phone3d(s, { color: 0x3a3631 }); ph.g.position.set(.25, 0, 2.3); const cur = cursor3d(ph, { size: .3 });
  lights(s, 6);
  const cam = new THREE.PerspectiveCamera(36, W / H, .1, 100);
  function state(t, o = {}) {
    pl.forEach((f) => f(t)); sh.rotation.y = t * .2;
    const p = o.phone ?? 1; ph.g.visible = p > .001; ph.g.position.y = lerp(-5, .03, p); ph.g.rotation.y = (1 - p) * .9 + Math.sin(t * .9) * .03;
    cur.at(0, 0, 0, 0);
  }
  return { s, cam, state, ph, cur };
})();
const WIDE = { p: [-.3, 2.3, 13.4], l: [-.3, 2.25, 0] }, PHONE = { p: [.25, 2.85, 10.0], l: [.25, 2.85, 0] };
const setCam = (a, b, k) => camAt(ST.cam, mix3(a.p, b.p, k), mix3(a.l, b.l, k));

// ════════ maqueta: piso de 4 habitaciones (3 compis + la libre), pasillo-salón en medio, tejado a dos aguas ════════
const ANA = { skin: 0xf0c3a4, shirt: 0x6f9a8d, pants: 0x3a3f4b, hair: 'bob', hc: 0x2a1a10 };
const LEO = { skin: 0x8d5a3b, shirt: 0xd4a24c, pants: 0x23262e, hair: 'buzz', hc: 0x1b1210 };
const MAR = { skin: 0xe8b896, shirt: 0x9a86b4, pants: 0x30343f, hair: 'long', hc: 0xa4462a };
const TU = { skin: 0xe3b08f, shirt: 0xc75b3c, pants: 0x2b3140, hair: 'curly', hc: 0x4a2c1c };
const FL = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xf7ecdd); s.fog = new THREE.Fog(0xf7ecdd, 30, 60);
  const gr = mesh(new THREE.PlaneGeometry(120, 120), mat(0xe6dcc0), 0, -.21, 0, false); gr.rotation.x = -Math.PI / 2; s.add(gr);
  box(s, 1.0, .03, 2.6, 0xe9dcc6, 0, -.19, 4.3, { cast: false }); // caminito a la puerta
  const house = new THREE.Group(); s.add(house);
  const wc = 0xfbf6ee, cut = 0xd4a24c, wh = 1.1, HW = 2.7, HD = 2.9;
  box(house, HW * 2 + .2, .2, HD * 2 + .2, 0xe2d3bf, 0, -.1, 0);
  const floor = (w, d, x, z, c) => box(house, w, .02, d, c, x, .012, z, { cast: false });
  floor(1.95, 2.8, -1.7, -1.45, 0xd9b48c); floor(1.95, 2.8, -1.7, 1.45, 0xdcc0a0); floor(1.95, 2.8, 1.7, 1.45, 0xcfa680); floor(1.95, 2.8, 1.7, -1.45, 0xe0bf98);
  floor(1.4, HD * 2, 0, 0, 0xf0e2cc);
  const wall = (w, d, x, z) => { box(house, w, wh, d, wc, x, wh / 2, z); box(house, w + .002, .03, d + .002, cut, x, wh + .015, z, { cast: false }); };
  wall(HW * 2 + .2, .14, 0, -HD); wall(.14, HD * 2, -HW, 0); wall(.14, HD * 2, HW, 0);
  wall(2.3, .14, -1.65, HD); wall(2.3, .14, 1.65, HD); // puerta en medio
  wall(2.0, .1, -1.7, 0); wall(2.0, .1, 1.7, 0);
  [-1.45, 1.45].forEach((z) => { [-.7, .7].forEach((x) => { wall(.1, .9, x, z - .95); wall(.1, .9, x, z + .95); }); });
  const bed = (x, z, col, rot = 0) => { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = rot; house.add(b); box(b, .95, .3, 1.5, 0xe9e1d4, 0, .15, 0); if (col) box(b, .97, .08, 1.05, col, 0, .33, .2); box(b, .65, .1, .28, 0xffffff, 0, .34, -.55); box(b, .95, .5, .08, 0x6b4a32, 0, .25, -.78); };
  bed(-2.05, -1.9, 0x6f9a8d); bed(-2.05, 1.0, 0xd4a24c); bed(2.05, 1.0, 0x9a86b4); bed(2.05, -1.9, null);
  // escritorios, estantería, alfombras
  box(house, .9, .05, .45, 0x8a6446, -1.35, .7, -2.55); box(house, .26, .2, .03, 0x2a2a30, -1.35, .84, -2.7);
  box(house, .9, .05, .45, 0x8a6446, -1.35, .7, 2.55); box(house, .9, .05, .45, 0x8a6446, 1.35, .7, 2.55);
  [[-1.35, -2.55], [-1.35, 2.55], [1.35, 2.55]].forEach(([x, z]) => [[-.4, -.18], [.4, -.18], [-.4, .18], [.4, .18]].forEach(([a, b]) => box(house, .04, .68, .04, 0x6b4a32, x + a, .34, z + b)));
  box(house, 1.0, .01, .8, 0xa9b8c9, -1.4, .025, -.9, { cast: false }); box(house, 1.0, .01, .8, 0xe0b9a2, 1.4, .025, 1.9, { cast: false });
  // habitación libre: brillo y cajas de mudanza
  const glow = mesh(new THREE.PlaneGeometry(1.9, 2.7), new THREE.MeshBasicMaterial({ color: 0xffd9a8, transparent: true, opacity: 0, depthWrite: false }), 1.7, .04, -1.45, false);
  glow.rotation.x = -Math.PI / 2; house.add(glow);
  const boxes = [[1.3, -.6, .42], [1.55, -.55, .3], [1.38, -.6, .3]].map(([x, z, sz], i) => { const b = box(house, sz, sz * .8, sz, 0xc9a273, x + (i === 2 ? 0 : 0), sz * .4 + (i === 2 ? .34 : 0), z + (i === 1 ? -.45 : 0)); return b; });
  // pasillo-salón: sofá verde, mesa baja, planta
  const sofa = new THREE.Group(); sofa.position.set(.35, 0, .3); sofa.rotation.y = -Math.PI / 2; house.add(sofa);
  box(sofa, 1.3, .32, .5, 0x7d8f6a, 0, .16, 0); box(sofa, 1.3, .38, .12, 0x7d8f6a, 0, .46, -.2);
  box(house, .45, .2, .7, 0xa07850, -.25, .1, .3);
  const pls = []; const plant2 = (x, z, sc = 1, par = house) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); par.add(g); cyl(g, .15, .11, .28, 0xc75b3c, 0, .14, 0, 8); for (let i = 0; i < 6; i++) { const lf = sphere(g, .16, 0x5a8a4f, Math.cos(i) * .1, .42 + (i % 3) * .11, Math.sin(i * 2) * .1, 0); lf.scale.set(.7, 1.2, .7); } pls.push(g); };
  plant2(-.4, -2.5, .8); plant2(.45, 2.4, .7); plant2(-2.4, -.4, .6); plant2(2.4, 2.5, .6);
  // jardín
  [[-3.6, 2.6], [3.7, 2.2], [-3.8, -1.5], [3.6, -2.4], [-1.6, 3.9], [1.7, 3.9]].forEach(([x, z], i) => { const b = sphere(s, .42, [0x6b8f4f, 0x7d9f5f][i % 2], x, .15, z, 1); b.scale.set(1.2, .8, 1); });
  // tejado a dos aguas
  const roof = new THREE.Group(); house.add(roof); roof.position.y = wh;
  [-1, 1].forEach((sd) => { const r = box(roof, HW + .4, .14, HD * 2 + .5, 0xc4623f, sd * (HW + .4) / 2 * .93, .55, 0); r.rotation.z = -sd * .42; });
  box(roof, .2, .2, HD * 2 + .55, 0xa9502f, 0, 1.12, 0);
  // gente
  const A = mkp(house, ANA), L = mkp(house, LEO), M = mkp(house, MAR), tu = mkp(s, TU);
  [A, L, M, tu].forEach((p) => p.scale.setScalar(.62));
  A.position.set(-1.45, 0, -1.2); L.position.set(-1.45, 0, 1.5); M.position.set(1.45, 0, 1.6);
  const suit = new THREE.Group(); s.add(suit); box(suit, .24, .32, .13, 0x3d5a80, 0, .17, 0); box(suit, .13, .02, .02, 0x222, 0, .36, 0);
  lights(s, 8, [-6, 13, 8]);
  const cam = new THREE.PerspectiveCamera(38, W / H, .1, 200);
  // o: roof 0-1, wave, glow, boxes(salto), tu {x,z,ry,walk,wave,phone}
  function state(t, o = {}) {
    const rf = o.roof ?? 1, op = eio(1 - rf); roof.position.set(op * 2.8, wh + op * 3.6, -op * 1.2); roof.rotation.set(-op * .4, op * .5, op * .35); roof.visible = op < .995;
    pls.forEach((p, i) => { p.rotation.z = Math.sin(t * 1.5 + i) * .03; });
    glow.material.opacity = (o.glow || 0) * (.45 + .2 * Math.sin(t * 5));
    const bj = o.boxes || 0; boxes.forEach((b, i) => { b.position.y = (i === 2 ? .46 : b.geometry.parameters.height / 2) + Math.max(0, Math.sin(t * 7 + i * 1.3)) * .12 * bj; b.rotation.y = Math.sin(t * 3 + i) * .1 * bj; });
    const w = o.wave || 0, wv = Math.sin(t * 9) * .3;
    pose(A, { rax: lerp(-.3 + Math.sin(t * 2) * .1, -2.7 + wv, w), raz: lerp(-.12, -.5, w), lax: -.2, hy: Math.sin(t * .7) * .25 * (1 - w), bob: Math.sin(t * 2.3) * .01 }); A.rotation.y = lerp(.5, .2, w);
    pose(L, { lax: lerp(-1.1, -2.7 - wv, w), laz: lerp(.2, .5, w), lex: lerp(-1.1, -.2, w), rax: -.9 * (1 - w), rex: -1.0 * (1 - w), hx: lerp(.35, -.1, w) }); L.rotation.y = lerp(.4, .1, w);
    pose(M, { rax: lerp(-.25, -2.7 + wv, w), raz: lerp(-.12, -.5, w), lax: lerp(-.25, -.2, w), hy: Math.sin(t * .9 + 1) * .25 * (1 - w), bob: Math.sin(t * 2.1) * .01 }); M.rotation.y = lerp(-.5, -.1, w);
    const T = o.tu; tu.visible = suit.visible = !!T;
    if (T) { tu.position.set(T.x, 0, T.z); tu.rotation.y = T.ry ?? Math.PI; suit.position.set(T.x + .26, 0, T.z + .05); const wk = T.walk || 0, tw = T.wave || 0, pp = T.phone || 0;
      pose(tu, { llx: Math.sin(t * 9) * .45 * wk, rlx: -Math.sin(t * 9) * .45 * wk, rax: lerp(lerp(-.15, -1.2, pp), -2.7 + wv, tw), rex: lerp(-.9 * pp, -.2, tw), raz: lerp(-.12, -.5, tw), lax: lerp(-.15, -1.0, pp), lex: -.9 * pp, hx: pp * .35, bob: Math.abs(Math.sin(t * 9)) * .02 * wk + Math.sin(t * 2) * .01 }); }
  }
  return { s, cam, state, house, A, L, M, tu };
})();
const head = (p, cam, up = 0) => toScreen(wpos(p.userData.head, 0, .3 + up, 0), cam);
const freeAt = (cam, y = 1.2) => toScreen(wpos(FL.house, 1.7, y, -1.45), cam);
const TOPV = { p: [0, 13.0, 9.5], l: [0, 0, .3] };

const note = (g, a, txt, y = 1770) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = '600 25px Inter'; const w = g.measureText(txt).width + 44; g.fillStyle = 'rgba(31,27,22,.82)'; rr(g, W / 2 - w / 2, y, w, 48, 24); g.fill(); g.fillStyle = '#FAF7F2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, y + 25); g.restore(); };
const pop1 = (g, x, y, txt, k, o = {}) => card(g, x, y, txt, { a: clamp(k * 1.5), s: .8 + back(k) * .2, ...o });
// burbuja redonda sobre la cabeza con un número, "?" o ✓
function bubble(g, p, k, txt = '?', col = '#FFFDF9', fg = '#C75B3C') {
  if (k <= 0) return; const s = .6 + back(k) * .4; g.save(); g.globalAlpha = clamp(k * 1.6); g.translate(p.x, p.y - 40); g.scale(s, s);
  g.shadowColor = 'rgba(60,35,15,.3)'; g.shadowBlur = 14; g.shadowOffsetY = 5; g.fillStyle = col; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill();
  g.beginPath(); g.moveTo(-10, 40); g.lineTo(0, 62); g.lineTo(10, 40); g.fill(); g.shadowColor = 'transparent';
  if (txt === 'ok') drawIcon(g, 'check', 0, 0, 48, fg); else { g.fillStyle = fg; g.font = '700 52px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 3); }
  g.restore();
}
const PEOPLE = [
  { k: 'A', name: 'Ana, 23', color: '#6F9A8D', rows: [['grad', 'Estudia Arquitectura'], ['sun', 'Madruga']] },
  { k: 'L', name: 'Leo, 26', color: '#D4A24C', rows: [['brief', 'Trabaja: enfermero'], ['nocig', 'No fuma']] },
  { k: 'M', name: 'Mar, 24', color: '#9A86B4', rows: [['grad', 'Estudia Turismo'], ['paw', 'Tiene un gato']] },
];

const SC = [];
// 1 · gancho: tres compis (1, 2, 3)… y una habitación libre con cajas (¿4?)
SC.push({
  id: 'hook', pre: .1, post: .3, scene: FL.s,
  sfx: [{ at: .05, k: 'whoosh', v: .6 }, { at: ['tres', 1, -.05], k: 'pop' }, { at: ['tres', 1, .12], k: 'pop' }, { at: ['tres', 1, .29], k: 'pop' }, { at: ['cuarto', 1, 0], k: 'ding', v: .7 }],
  update(t, c) {
    camAt(FL.cam, mix3([2.6, 10.5, 12.8], [1.0, 11.5, 9.8], eio(P(t, 0, 2.6))), mix3([.4, .2, -.3], [0, 0, .3], eio(P(t, 0, 2.6))));
    FL.state(t, { roof: 1 - P(t, 0, .45), wave: P(t, c('tres', 1, -.1), .4) * (1 - P(t, c('cuarto', 1, -.2), .4)), glow: P(t, c('cuarto', 1, -.15), .3), boxes: 1 });
    return FL.cam;
  },
  overlay(g, t, c) {
    const tt = c('tres', 1, -.05);
    [FL.A, FL.L, FL.M].forEach((p, i) => bubble(g, head(p, FL.cam), P(t, tt + i * .17, .3), String(i + 1), '#FFFDF9', '#1F1B16'));
    const k = P(t, c('cuarto', 1, -.1), .3), f = freeAt(FL.cam, 1.3);
    bubble(g, f, k, '4?', '#C75B3C', '#fff');
    pop1(g, W / 2, 1530, 'Buscamos al cuarto compi', P(t, c('cuarto', 1, .15), .3), { fs: 44, bg: '#C75B3C', fg: '#fff' });
  },
});
// 2 · la web: «Publica la habitación libre, seas o no el propietario» (captura real), pulsa «Publicar mi habitación gratis»
const CTA = [20, 539, 350, 52], H1 = [20, 175, 350, 200], OWNER = [20, 673, 350, 16];
SC.push({
  id: 'web', noMark: true, pre: .12, post: .35, scene: ST.s,
  sfx: [{ at: .02, k: 'whoosh', v: .7 }, { at: ['publicas', 1, 0], k: 'tap' }, { at: ['habitacion', 1, 0], k: 'pop' }, { at: ['propietario', 1, 0], k: 'ding', v: .6 }],
  update(t, c) {
    const tp = c('publicas', 1, 0);
    setCam(WIDE, PHONE, eio(P(t, 0, .9)));
    ST.state(10 + t, { phone: eo(P(t, 0, .7)) });
    ST.ph.show(MOB, lerp(0, 60, eio(P(t, .2, 2))));
    ST.cur.at(lerp(320, 200, eio(P(t, .4, tp - .5))), lerp(760, 565, eio(P(t, .4, tp - .5))), tapK(t, tp), P(t, .4, .25) * (1 - P(t, tp + .6, .2)));
    return ST.cam;
  },
  overlay(g, t, c) {
    const at = (x, y) => ST.ph.screen(ST.cam, x, y), tp = c('publicas', 1, 0);
    tapWave(g, at(200, 565), P(t, tp, .45));
    mark(g, at, CTA, P(t, tp, .3) * (1 - P(t, c('propietario', 1, -.4), .2)), '#C75B3C');
    const a = P(t, c('propietario', 1, -.35), .35), L = lens(g, MOB, [10, 255, 370, 130], 60, 1210, 960, { a, from: { x: 540, y: 1400 } });
    if (a > 0) mark(g, L, [70, 300, 260, 70], P(t, c('propietario', 1, 0), .3), '#6B7A4F');
    note(g, P(t, .4, .3), 'Captura real de vive-conmigo.es');
  },
});
// 3 · pasos: 01 perfil de convivencia, 02 zona, precio y fotos (scroll real)
SC.push({
  id: 'pasos', noMark: true, pre: .1, post: .35, scene: ST.s,
  sfx: [{ at: .02, k: 'whoosh', v: .5 }, { at: ['perfil', 1, 0], k: 'tap' }, { at: ['zona', 1, 0], k: 'pop' }, { at: ['precio', 1, 0], k: 'pop' }, { at: ['fotos', 1, 0], k: 'pop' }],
  update(t, c) {
    const tp = c('perfil', 1, -.1), tz = c('zona', 1, -.2);
    camAt(ST.cam, [.25, 2.85, 10.6 - t * .12], [.25, 2.85, 0]);
    ST.state(20 + t);
    ST.ph.show(MOB, lerp(lerp(60, 990, eio(P(t, 0, tp))), 1250, eio(P(t, tz - .5, .6))));
    const cy = t < tz - .5 ? 1088 : 1346;
    ST.cur.at(lerp(300, 200, eio(P(t, .2, tp - .3))), cy, tapK(t, tp) + tapK(t, tz), P(t, .2, .25) * (1 - P(t, c('normas', 1, .4), .2)));
    return ST.cam;
  },
  overlay(g, t, c) {
    const at = (x, y) => ST.ph.screen(ST.cam, x, y), tp = c('perfil', 1, -.1), tz = c('zona', 1, -.2);
    mark(g, at, [49, 1060, 292, 140], P(t, tp, .3) * (1 - P(t, tz - .5, .2)), '#C75B3C');
    mark(g, at, [49, 1320, 292, 140], P(t, tz, .3), '#6B7A4F');
    tapWave(g, at(200, 1088), P(t, tp, .45)); tapWave(g, at(200, 1346), P(t, tz, .45));
    [['Zona', 'key', 'zona', 250, 1500], ['Precio', 'euro', 'precio', 540, 1500], ['Fotos', 'camera', 'fotos', 830, 1500], ['Normas de la casa', 'check', 'normas', 540, 1610]].forEach(([tx, ic, w, x, y]) => pop1(g, x, y, tx, P(t, c(w, 1, -.1), .3), { fs: 38, icon: ic }));
    note(g, P(t, .3, .3), 'Captura real · «En tres pasos»');
  },
});
// 4 · indicas cuántos vivís y añades a tus compis al piso (maqueta + fichas)
SC.push({
  id: 'todos', pre: .12, post: .45, scene: FL.s,
  sfx: [{ at: .02, k: 'whoosh', v: .7 }, { at: ['cuantos', 1, 0], k: 'pop' }, { at: ['cuenta', 1, -.1], k: 'pop' }, { at: ['cuenta', 1, .1], k: 'pop' }, { at: ['cuenta', 1, .3], k: 'pop' }, { at: ['anades', 1, 0], k: 'tap' }, { at: ['piso', 1, 0], k: 'ding', v: .7 }, { at: ['todos', 1, 0], k: 'pop' }],
  update(t, c) {
    const a = -.25 + t * .05;
    camAt(FL.cam, [Math.sin(a) * 10.5 + 1.4, 17.5, Math.cos(a) * 10.5], [1.1, 0, -.2]);
    FL.state(30 + t, { roof: 0, glow: .6, wave: P(t, c('piso', 1, -.1), .4) });
    return FL.cam;
  },
  overlay(g, t, c) {
    const tq = c('cuantos', 1, -.1), tc = c('cuenta', 1, -.2), ta = c('anades', 1, -.1), tpz = c('piso', 1, -.1);
    pop1(g, 300, 600, 'Vivimos: 3', P(t, tq, .3), { fs: 42, icon: 'key' });
    const ys = [740, 1030, 1320];
    PEOPLE.forEach((pr, i) => {
      const hp = head(FL[pr.k], FL.cam), ca = P(t, tc + i * .18, .35); if (ca <= 0) return;
      const x = 560, y = ys[i], join = P(t, ta + i * .1, .3);
      g.save(); g.globalAlpha = ca; g.strokeStyle = pr.color; g.lineWidth = 4; g.setLineDash([2, 10]); g.lineCap = 'round'; g.beginPath(); g.moveTo(hp.x, hp.y); g.lineTo(x - 6, y); g.stroke(); g.restore();
      const rows = pr.rows.map(([icon, text]) => ({ icon, text, a: P(t, tc + .2 + i * .18, .35) }));
      const ch = profileCard(g, x, y, { name: pr.name, color: pr.color, rows, a: ca, s: .85 + back(ca) * .1, w: 440 });
      if (join > 0) { g.save(); g.globalAlpha = clamp(join * 1.5); g.fillStyle = '#6B7A4F'; g.beginPath(); g.arc(x + 440 * .95 - 30, y - ch * .95 / 2 + 36, 26, 0, 7); g.fill(); drawIcon(g, 'check', x + 440 * .95 - 30, y - ch * .95 / 2 + 36, 30, '#fff'); g.restore(); }
    });
    pop1(g, W / 2, 1560, t < c('todos', 1, -.15) ? 'Añadidos al piso' : 'Compatibilidad con todos', P(t, tpz, .3), { fs: 40, icon: 'check', bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
    note(g, P(t, .3, .3), 'Perfiles de ejemplo');
  },
});
// 5 · quien busca ve cuánto encaja con todos antes de escribir (anillos dibujados + lupa real de la FAQ)
SC.push({
  id: 'match', pre: .12, post: .5, scene: FL.s,
  sfx: [{ at: .02, k: 'whoosh', v: .6 }, { at: ['vea', 1, 0], k: 'pop' }, { at: ['encaja', 1, 0], k: 'ding', v: .5 }, { at: ['vosotros', 1, 0], k: 'ding', v: .7 }, { at: ['escribiros', 1, 0], k: 'whoosh', v: .5 }, { at: ['disponible', 1, 0], k: 'tap' }, { at: ['candidatos', 1, 0], k: 'ding', v: .6 }],
  update(t, c) {
    const k = eio(P(t, 0, 3.5));
    camAt(FL.cam, mix3([-2.5, 11.5, 11.0], [-1.5, 12.5, 10.0], k), [0, 0, 1.0]);
    FL.state(40 + t, { roof: 0, glow: .5, tu: { x: 0, z: lerp(5.6, 3.7, eo(P(t, 0, 1.2))), ry: Math.PI, walk: t < 1.2 ? 1 : 0, phone: P(t, 1.1, .3) } });
    return FL.cam;
  },
  overlay(g, t, c) {
    const te = c('encaja', 1, -.1), tt = c('vosotros', 1, -.1);
    const pt = head(FL.tu, FL.cam);
    pop1(g, pt.x, pt.y - 90, 'Busca habitación', P(t, c('vea', 1, -.1), .3) * (1 - P(t, c('sigue', 1, -.3), .2)), { fs: 30, icon: 'key' });
    [FL.A, FL.L, FL.M].forEach((p, i) => { const hp = head(p, FL.cam, .2); ring(g, hp.x, hp.y - 50, [91, 84, 88][i], { a: P(t, te + i * .15, .3), s: .7 + back(P(t, te + i * .15, .3)) * .3, r: 46, k: eo(P(t, te + i * .15, .8)) }); });
    pop1(g, W / 2, 1050, 'Encaja con los tres', P(t, tt, .3) * (1 - P(t, c('sigue', 1, -.3), .2)), { fs: 40, icon: 'check', bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
    const a = P(t, c('escribiros', 1, -.2), .35) * (1 - P(t, c('sigue', 1, -.35), .25)), L = lens(g, FAQ, [20, 160, 350, 360], 140, 1150, 800, { a, from: { x: 540, y: 1400 } });
    if (a > 0) mark(g, L, [41, 232, 308, 100], P(t, c('escribiros', 1, .2), .3), '#6B7A4F');
    const sd = P(t, c('sigue', 1, -.1), .3), cd = P(t, c('candidatos', 1, -.1), .3);
    if (sd > 0) { pop1(g, 290, 1180, '¿Sigue disponible?', sd, { fs: 34, bg: '#F3EBDF' }); const x = P(t, c('disponible', 1, 0), .25); if (x > 0) { g.save(); g.strokeStyle = '#C75B3C'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(130, 1180); g.lineTo(lerp(130, 450, x), 1180); g.stroke(); g.restore(); } }
    pop1(g, 770, 1250, 'Candidatos de verdad', cd, { fs: 34, icon: 'check', ic: '#6B7A4F' });
    note(g, P(t, .3, .3), a > .5 ? 'Captura real · % de ejemplo' : 'Ejemplo ilustrativo');
  },
});
// 6 · cierre: entra en la habitación libre y le saludan
SC.push({
  id: 'cta', pre: .15, post: 1.5, scene: FL.s, merge: [['Vive', 'es', 'vive-conmigo.es']], noMark: true,
  sfx: [{ at: .02, k: 'whoosh', v: .5 }, { at: ['gratis', 1, 0], k: 'pop' }, { at: ['Vive', 1, 0], k: 'pop' }, { at: ['proximo', 1, -.1], k: 'whoosh', v: .5 }],
  update(t) {
    const k = eio(P(t, 0, 2.6)), a = .2 + t * .06;
    camAt(FL.cam, [Math.sin(a) * lerp(9, 12, k), lerp(11, 14, k), Math.cos(a) * lerp(9, 12, k)], [0, lerp(.3, -3.2, k), lerp(.2, 1.4, k)]);
    const w = P(t, .1, 2.2), p1 = [0, 3.7], p2 = [.1, -1.45], p3 = [1.4, -1.45];
    const pp = w < .6 ? mix3(p1, p2, eio(w / .6)) : mix3(p2, p3, eio((w - .6) / .4));
    FL.state(60 + t, { roof: 0, wave: P(t, 1.9, .4), glow: 1 - P(t, 2, .5), tu: { x: pp[0], z: pp[1], ry: w < .6 ? Math.PI : Math.PI / 2 + (w > .98 ? Math.PI : 0) * 0, walk: w < .98 ? 1 : 0, wave: P(t, 2.2, .4) } });
    return FL.cam;
  },
  overlay(g, t, c) {
    const a = P(t, .35, .45); g.save(); g.globalAlpha = a; const y0 = 1080 + (1 - eo(a)) * 60;
    g.shadowColor = 'rgba(60,30,10,.22)'; g.shadowBlur = 40; g.shadowOffsetY = 12; g.fillStyle = 'rgba(255,253,249,.98)'; rr(g, 90, y0, W - 180, 560, 44); g.fill(); g.shadowColor = 'transparent';
    if (window.LOGO) g.drawImage(window.LOGO, W / 2 - 50, y0 + 34, 100, 100);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1F1B16'; g.font = '500 54px Fraunces'; g.fillText('Publica tu habitación,', W / 2, y0 + 200); g.fillStyle = '#C75B3C'; g.font = 'italic 400 54px Fraunces'; g.fillText('seas o no el propietario.', W / 2, y0 + 264);
    const u = P(t, c('Vive', 1, -.05), .3); g.save(); g.translate(W / 2, y0 + 352); g.scale(.85 + back(u) * .15, .85 + back(u) * .15); g.globalAlpha = a * (.2 + .8 * u); g.fillStyle = '#1F1B16'; rr(g, -270, -46, 540, 92, 46); g.fill(); g.fillStyle = '#FAF7F2'; g.font = '600 46px Inter'; g.textBaseline = 'middle'; g.fillText('vive-conmigo.es', 0, 2); g.restore();
    const b = P(t, c('proximo', 1, -.2), .35); g.globalAlpha = a * b; g.fillStyle = '#1F1B16'; g.font = '600 38px Inter'; g.fillText('¿Qué tiene que tener vuestro', W / 2, y0 + 450); g.fillText('próximo compi?', W / 2, y0 + 500);
    g.restore();
    const gr = P(t, c('gratis', 1, -.05), .3); if (gr > 0) card(g, W / 2 + 290, 1090, 'Gratis', { a: gr, s: .7 + back(gr) * .3, fs: 36, bg: '#6B7A4F', fg: '#fff' });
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
