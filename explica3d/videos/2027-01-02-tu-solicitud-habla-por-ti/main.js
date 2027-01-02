import { THREE, W, H, renderer, ctx, clamp, lerp, eio, eo, back, P, mat, mesh, box, cyl, sphere,
  person, pose, wpos, toScreen, rr, card, drawIcon, ring, profileCard, buildTimeline, cueFn, captions } from '../../engine.js';
import { loadImages, phone3d, cursor3d, tapWave, lens, lensW, mark } from '../../web.js';

// Explica la web: SOLICITAR LA HABITACIÓN (y la visita), con otro enfoque que el 22/12: «tu solicitud habla por ti».
// Al solicitar cuentas cuándo entrarías, cuánto tiempo y a qué te dedicas (campos reales de la solicitud) y llega con tu perfil
// de convivencia y tu % (/como-funciona: «Cada solicitud incluye el perfil completo del candidato y un % de compatibilidad»);
// quien publica acepta o rechaza, sin pagos (texto real de la ficha). Visita: propones horarios y te confirman uno.
// Móvil gigante en un estudio crema con arco terracota (capturas reales de un piso de muestra, sin sesión) ↔ maqueta nueva
// (tejado oliva, terraza con sombrilla). Lo que solo se ve con sesión (formulario, %, aceptar) va dibujado como ejemplo.
const TIMING = window.TIMING, GUION = window.GUION;
renderer.toneMappingExposure = 1.05;
await Promise.all(['500 30px Inter', '600 46px Inter', '700 60px Inter', '400 30px Inter', '500 56px Fraunces', 'italic 400 44px Fraunces', '600 70px Fraunces'].map((f) => document.fonts.load(f)));
const IMG = await loadImages('assets/web/2027-01-02/', ['movil-top', 'movil-accion', 'escritorio-piso']);
const TOP = IMG['movil-top'], ACC = IMG['movil-accion'], DESK = IMG['escritorio-piso'];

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

// ════════ estudio con el móvil gigante (pared crema, gran arco terracota, espejo redondo mostaza, estante oliva, puf) ════════
const ST = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xfaf1e4);
  const fl = mesh(new THREE.PlaneGeometry(40, 30), mat(0xe3cba8), 0, 0, 4, false); fl.rotation.x = -Math.PI / 2; s.add(fl);
  box(s, 30, 14, .2, 0xf6ead7, 0, 7, -3.6);
  box(s, 30, .7, .25, 0xfbf3ea, 0, .35, -3.45);
  // arco terracota detrás del móvil
  const arch = new THREE.Shape(); arch.moveTo(-2.1, 0); arch.lineTo(-2.1, 3.6); arch.absarc(0, 3.6, 2.1, Math.PI, 0, true); arch.lineTo(2.1, 0); arch.lineTo(-2.1, 0);
  const am = mesh(new THREE.ShapeGeometry(arch, 24), mat(0xe8a886), .25, .7, -3.48, false); s.add(am);
  // espejo redondo mostaza
  cyl(s, .75, .75, .08, 0xd4a24c, -3.6, 4.6, -3.45, 24).rotation.x = Math.PI / 2; cyl(s, .62, .62, .1, 0xdfeef2, -3.6, 4.6, -3.42, 24).rotation.x = Math.PI / 2;
  // estante oliva con libros y casita
  box(s, 2.2, .1, .5, 0x6b7a4f, 3.9, 3.6, -3.3); [[3.15, 0xc75b3c, .55], [3.35, 0x3d5a80, .62], [3.52, 0xd4a24c, .5]].forEach(([x, c, h]) => box(s, .16, h, .4, c, x, 3.65 + h / 2, -3.3));
  box(s, .5, .4, .35, 0xfbf6ee, 4.3, 3.85, -3.3); const rf = mesh(new THREE.ConeGeometry(.42, .32, 4), mat(0xc75b3c), 4.3, 4.2, -3.3); rf.rotation.y = Math.PI / 4; s.add(rf);
  // puf terracota y alfombra
  const puf = cyl(s, .6, .6, .55, 0xc75b3c, -3.4, .28, 1.1, 18); sphere(s, .12, 0xa9502f, -3.4, .57, 1.1, 0);
  cyl(s, 3.0, 3.0, .04, 0xf3e3c3, 0, .03, 1.6, 32, { cast: false }); cyl(s, 3.1, 3.1, .03, 0xd4a24c, 0, .015, 1.6, 32, { cast: false });
  const pl = [plant(s, 3.3, -1.6, 1.0, 0xd4a24c), plant(s, -5.0, -2.2, 1.25, 0x6b7a4f)];
  const ph = phone3d(s, { color: 0x2f2a25 }); ph.g.position.set(.25, 0, 2.3); const cur = cursor3d(ph, { size: .3 });
  lights(s, 6);
  const cam = new THREE.PerspectiveCamera(36, W / H, .1, 100);
  function state(t, o = {}) {
    pl.forEach((f) => f(t)); puf.rotation.y = t * .1;
    const p = o.phone ?? 1; ph.g.visible = p > .001; ph.g.position.y = lerp(-5, .03, p); ph.g.rotation.y = (1 - p) * .9 + Math.sin(t * .9) * .03 + (o.ry || 0);
    cur.at(0, 0, 0, 0);
  }
  return { s, cam, state, ph, cur };
})();
const WIDE = { p: [-.3, 2.3, 13.4], l: [-.3, 2.25, 0] }, PHONE = { p: [.25, 2.85, 10.0], l: [.25, 2.85, 0] };
const setCam = (a, b, k) => camAt(ST.cam, mix3(a.p, b.p, k), mix3(a.l, b.l, k));

// ════════ maqueta: piso de 4 habitaciones (3 compis + la libre), tejado oliva, terraza con sombrilla ════════
const PAU = { skin: 0xf0c3a4, shirt: 0xd4a24c, pants: 0x3a3f4b, hair: 'bun', hc: 0x3a2214 };
const OSC = { skin: 0xb07a55, shirt: 0x6b7a4f, pants: 0x23262e, hair: 'short', hc: 0x1b1210, beard: true };
const NUR = { skin: 0xe8b896, shirt: 0x3d5a80, pants: 0x30343f, hair: 'long', hc: 0x5a3320 };
const TU = { skin: 0xe3b08f, shirt: 0x6f9a8d, pants: 0x2b3140, hair: 'bob', hc: 0x8a4a28 };
const FL = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xf6eedd); s.fog = new THREE.Fog(0xf6eedd, 30, 60);
  const gr = mesh(new THREE.PlaneGeometry(120, 120), mat(0xdfe0bd), 0, -.21, 0, false); gr.rotation.x = -Math.PI / 2; s.add(gr);
  box(s, 1.0, .03, 2.6, 0xeadfca, 0, -.19, 4.3, { cast: false });
  const house = new THREE.Group(); s.add(house);
  const wc = 0xfdf8f0, cut = 0xc75b3c, wh = 1.1, HW = 2.7, HD = 2.9;
  box(house, HW * 2 + .2, .2, HD * 2 + .2, 0xe6d6c0, 0, -.1, 0);
  const floor = (w, d, x, z, c) => box(house, w, .02, d, c, x, .012, z, { cast: false });
  floor(1.95, 2.8, -1.7, -1.45, 0xe2c29c); floor(1.95, 2.8, -1.7, 1.45, 0xd6b38c); floor(1.95, 2.8, 1.7, 1.45, 0xe6c8a6); floor(1.95, 2.8, 1.7, -1.45, 0xd9b890);
  floor(1.4, HD * 2, 0, 0, 0xf2e6d2);
  const wall = (w, d, x, z) => { box(house, w, wh, d, wc, x, wh / 2, z); box(house, w + .002, .03, d + .002, cut, x, wh + .015, z, { cast: false }); };
  wall(HW * 2 + .2, .14, 0, -HD); wall(.14, HD * 2, -HW, 0); wall(.14, HD * 2, HW, 0);
  wall(2.3, .14, -1.65, HD); wall(2.3, .14, 1.65, HD);
  wall(2.0, .1, -1.7, 0); wall(2.0, .1, 1.7, 0);
  [-1.45, 1.45].forEach((z) => { [-.7, .7].forEach((x) => { wall(.1, .9, x, z - .95); wall(.1, .9, x, z + .95); }); });
  const bed = (x, z, col) => { const b = new THREE.Group(); b.position.set(x, 0, z); house.add(b); box(b, .95, .3, 1.5, 0xe9e1d4, 0, .15, 0); if (col) box(b, .97, .08, 1.05, col, 0, .33, .2); box(b, .65, .1, .28, 0xffffff, 0, .34, -.55); box(b, .95, .5, .08, 0x8a6446, 0, .25, -.78); };
  bed(-2.05, -1.9, 0xd4a24c); bed(-2.05, 1.0, 0x7d8f6a); bed(2.05, 1.0, 0x3d5a80); bed(2.05, -1.9, null);
  // escritorios con flexo, estantes, alfombras
  [[-1.35, -2.55], [-1.35, 2.55], [1.35, 2.55]].forEach(([x, z]) => { box(house, .9, .05, .45, 0xa07850, x, .7, z); [[-.4, -.18], [.4, -.18], [-.4, .18], [.4, .18]].forEach(([a, b]) => box(house, .04, .68, .04, 0x6b4a32, x + a, .34, z + b)); cyl(house, .03, .03, .3, 0x3a3631, x + .3, .88, z, 6); sphere(house, .07, 0xd4a24c, x + .3, 1.04, z, 0); });
  box(house, 1.0, .01, .8, 0xe8b9a0, -1.4, .025, -.9, { cast: false }); box(house, 1.0, .01, .8, 0xbfcfa8, 1.4, .025, 1.9, { cast: false });
  const glow = mesh(new THREE.PlaneGeometry(1.9, 2.7), new THREE.MeshBasicMaterial({ color: 0xffd9a8, transparent: true, opacity: 0, depthWrite: false }), 1.7, .04, -1.45, false);
  glow.rotation.x = -Math.PI / 2; house.add(glow);
  // pasillo-salón: sofá terracota, mesa baja, lámpara
  const sofa = new THREE.Group(); sofa.position.set(.38, 0, -.6); sofa.rotation.y = -Math.PI / 2; house.add(sofa);
  box(sofa, 1.3, .32, .5, 0xc75b3c, 0, .16, 0); box(sofa, 1.3, .38, .12, 0xc75b3c, 0, .46, -.2); box(sofa, .3, .22, .08, 0xf3e3c3, .3, .45, -.1);
  box(house, .45, .2, .6, 0x8a6446, -.25, .1, -.6);
  const pls = []; const plant2 = (x, z, sc = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); house.add(g); cyl(g, .15, .11, .28, 0xd4a24c, 0, .14, 0, 8); for (let i = 0; i < 6; i++) { const lf = sphere(g, .16, 0x5a8a4f, Math.cos(i) * .1, .42 + (i % 3) * .11, Math.sin(i * 2) * .1, 0); lf.scale.set(.7, 1.2, .7); } pls.push(g); };
  plant2(-.4, -2.5, .8); plant2(.45, 1.2, .7); plant2(-2.4, -.4, .6); plant2(2.4, 2.5, .6);
  // terraza delantera derecha: mesa, dos sillas y sombrilla mostaza
  box(s, 2.2, .06, 1.5, 0xcfb79a, 3.9, -.17, 3.9, { cast: false });
  cyl(s, .38, .38, .05, 0xfbf6ee, 3.9, .55, 3.9, 16); cyl(s, .04, .04, .55, 0x6b4a32, 3.9, .28, 3.9, 6);
  [3.3, 4.5].forEach((x) => { box(s, .35, .05, .35, 0x6b7a4f, x, .35, 3.9); box(s, .35, .4, .05, 0x6b7a4f, x, .55, x < 3.9 ? 3.72 : 4.08); });
  cyl(s, .025, .025, 1.6, 0x6b4a32, 3.9, .8, 3.9, 6); const umb = mesh(new THREE.ConeGeometry(.95, .4, 8), mat(0xd4a24c), 3.9, 1.7, 3.9); s.add(umb);
  [[-3.6, 2.6], [-3.8, -1.5], [3.6, -2.4], [-1.6, 3.9], [1.7, 4.2]].forEach(([x, z], i) => { const b = sphere(s, .42, [0x6b8f4f, 0x7d9f5f][i % 2], x, .15, z, 1); b.scale.set(1.2, .8, 1); });
  // tejado a dos aguas verde oliva
  const roof = new THREE.Group(); house.add(roof); roof.position.y = wh;
  [-1, 1].forEach((sd) => { const r = box(roof, HW + .4, .14, HD * 2 + .5, 0x7d8f5a, sd * (HW + .4) / 2 * .93, .55, 0); r.rotation.z = -sd * .42; });
  box(roof, .2, .2, HD * 2 + .55, 0x5f6e44, 0, 1.12, 0); box(roof, .35, .6, .35, 0xc75b3c, -1.3, 1.0, -1.4);
  const A = mkp(house, PAU), O = mkp(house, OSC), N = mkp(house, NUR), tu = mkp(s, TU);
  [A, O, N, tu].forEach((p) => p.scale.setScalar(.62));
  A.position.set(-1.45, 0, -1.2); O.position.set(-1.45, 0, 1.55); N.position.set(1.45, 0, 1.6);
  lights(s, 8, [-6, 13, 8]);
  const cam = new THREE.PerspectiveCamera(38, W / H, .1, 200);
  function state(t, o = {}) {
    const rf = o.roof ?? 1, op = eio(1 - rf); roof.position.set(-op * 2.8, wh + op * 3.6, -op * 1.2); roof.rotation.set(-op * .4, -op * .5, -op * .35); roof.visible = op < .995;
    pls.forEach((p, i) => { p.rotation.z = Math.sin(t * 1.5 + i) * .03; }); umb.rotation.y = t * .3;
    glow.material.opacity = (o.glow || 0) * (.45 + .2 * Math.sin(t * 5));
    const w = o.wave || 0, wv = Math.sin(t * 9) * .3, ow = o.owave || 0, op2 = o.ophone || 0;
    pose(A, { rax: lerp(-.3 + Math.sin(t * 2) * .1, -2.7 + wv, w), raz: lerp(-.12, -.5, w), lax: -.2, hy: Math.sin(t * .7) * .25 * (1 - w), bob: Math.sin(t * 2.3) * .01 }); A.rotation.y = lerp(.5, .2, w);
    const owv = Math.max(w, ow);
    pose(O, { lax: lerp(lerp(-.2, -1.1, op2), -2.7 - wv, owv), laz: lerp(.12, .5, owv), lex: lerp(-.9 * op2, -.2, owv), rax: lerp(-1.1 * op2 - .15, -.3, owv), rex: -.9 * op2 * (1 - owv), hx: op2 * .35 * (1 - owv), bob: Math.sin(t * 2) * .01 }); O.rotation.y = lerp(.6, .1, owv);
    pose(N, { rax: lerp(-.25, -2.7 + wv, w), raz: lerp(-.12, -.5, w), lax: lerp(-.25, -.2, w), hy: Math.sin(t * .9 + 1) * .25 * (1 - w), bob: Math.sin(t * 2.1) * .01 }); N.rotation.y = lerp(-.5, -.1, w);
    const T = o.tu; tu.visible = !!T;
    if (T) { tu.position.set(T.x, 0, T.z); tu.rotation.y = T.ry ?? Math.PI; const wk = T.walk || 0, tw = T.wave || 0, pp = T.phone || 0;
      pose(tu, { llx: Math.sin(t * 9) * .45 * wk, rlx: -Math.sin(t * 9) * .45 * wk, rax: lerp(lerp(-.15, -1.2, pp), -2.7 + wv, tw), rex: lerp(-.9 * pp, -.2, tw), raz: lerp(-.12, -.5, tw), lax: lerp(-.15, -1.0, pp), lex: -.9 * pp, hx: pp * .35, bob: Math.abs(Math.sin(t * 9)) * .02 * wk + Math.sin(t * 2) * .01 }); }
  }
  return { s, cam, state, house, A, O, N, tu };
})();
const head = (p, cam, up = 0) => toScreen(wpos(p.userData.head, 0, .3 + up, 0), cam);

const note = (g, a, txt, y = 1770) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = '600 25px Inter'; const w = g.measureText(txt).width + 44; g.fillStyle = 'rgba(31,27,22,.82)'; rr(g, W / 2 - w / 2, y, w, 48, 24); g.fill(); g.fillStyle = '#FAF7F2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, y + 25); g.restore(); };
const pop1 = (g, x, y, txt, k, o = {}) => card(g, x, y, txt, { a: clamp(k * 1.5), s: .8 + back(k) * .2, ...o });
function bubble(g, p, k, txt = '?', col = '#FFFDF9', fg = '#C75B3C') {
  if (k <= 0) return; const s = .6 + back(k) * .4; g.save(); g.globalAlpha = clamp(k * 1.6); g.translate(p.x, p.y - 40); g.scale(s, s);
  g.shadowColor = 'rgba(60,35,15,.3)'; g.shadowBlur = 14; g.shadowOffsetY = 5; g.fillStyle = col; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill();
  g.beginPath(); g.moveTo(-10, 40); g.lineTo(0, 62); g.lineTo(10, 40); g.fill(); g.shadowColor = 'transparent';
  if (txt === 'ok') drawIcon(g, 'check', 0, 0, 48, fg); else { g.fillStyle = fg; g.font = '700 52px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 3); }
  g.restore();
}
// sobre (la solicitud) que vuela de a → b con arco
function envelope(g, a, b, k, { col = '#C75B3C', s = 1, vis = 1 } = {}) {
  if (vis <= 0) return; const q = eio(clamp(k)), x = lerp(a.x, b.x, q), y = lerp(a.y, b.y, q) - Math.sin(q * Math.PI) * 180, sc = s * (1 - .35 * q);
  g.save(); g.globalAlpha = clamp(vis); g.translate(x, y); g.rotate(Math.sin(q * Math.PI) * -.25); g.scale(sc, sc);
  g.shadowColor = 'rgba(60,35,15,.3)'; g.shadowBlur = 18; g.shadowOffsetY = 8; g.fillStyle = col; rr(g, -70, -46, 140, 92, 12); g.fill(); g.shadowColor = 'transparent';
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-62, -38); g.lineTo(0, 8); g.lineTo(62, -38); g.stroke();
  g.restore();
}

const SC = [];
// 1 · gancho: «Hola, ¿sigue disponible?» vuela gris al piso… y los de dentro no saben quién eres
SC.push({
  id: 'hook', pre: .1, post: .3, scene: FL.s,
  sfx: [{ at: .05, k: 'whoosh', v: .6 }, { at: ['piso', 1, 0], k: 'whoosh', v: .5 }, { at: ['nada', 1, -.05], k: 'pop' }, { at: ['nada', 1, .12], k: 'pop' }, { at: ['nada', 1, .29], k: 'pop' }, { at: ['ti', 1, 0], k: 'ding', v: .6 }],
  update(t, c) {
    const k = eio(P(t, 0, 2.6));
    camAt(FL.cam, mix3([-2.2, 9.5, 13.5], [-.6, 11.0, 10.6], k), mix3([-.2, .3, .6], [0, 0, .9], k));
    FL.state(t, { roof: 1 - P(t, c('nada', 1, -.5), .45), tu: { x: .1, z: 4.9, ry: Math.PI, phone: 1 } });
    return FL.cam;
  },
  overlay(g, t, c) {
    const tp = c('piso', 1, -.1), tn = c('nada', 1, -.1), me = head(FL.tu, FL.cam);
    pop1(g, me.x + 60, me.y - 150, 'Hola, ¿sigue disponible?', P(t, .15, .3) * (1 - P(t, tp + .3, .2)), { fs: 38, bg: '#ECE6DC' });
    const dst = toScreen(wpos(FL.house, 0, 1.2, 0), FL.cam);
    envelope(g, { x: me.x, y: me.y - 120 }, dst, P(t, tp, .9), { col: '#A9A39A', vis: P(t, tp, .1) * (1 - P(t, tp + .85, .15)) });
    [FL.A, FL.O, FL.N].forEach((p, i) => bubble(g, head(p, FL.cam), P(t, tn + i * .17, .3), '?', '#FFFDF9', '#1F1B16'));
    pop1(g, W / 2, 580, '¿Y tú quién eres?', P(t, c('ti', 1, -.05), .3), { fs: 46, bg: '#C75B3C', fg: '#fff' });
  },
});
// 2 · la web: ficha real de un piso de muestra (scroll) → pulsa «Solicitar la habitación»
const SOL = [49, 558, 292, 52], VIS = [49, 666, 292, 42], SINP = [49, 618, 292, 36];
SC.push({
  id: 'web', noMark: true, pre: .12, post: .3, scene: ST.s,
  sfx: [{ at: .02, k: 'whoosh', v: .7 }, { at: ['ficha', 1, 0], k: 'pop' }, { at: ['pulsa', 1, .1], k: 'whoosh', v: .4 }, { at: ['solicitar', 1, .05], k: 'tap' }, { at: ['habitacion', 1, .1], k: 'ding', v: .6 }],
  update(t, c) {
    const tf = c('ficha', 1, -.1), tpu = c('pulsa', 1, -.1), ts = c('solicitar', 1, .05);
    setCam(WIDE, PHONE, eio(P(t, 0, .9)));
    ST.state(10 + t, { phone: eo(P(t, 0, .7)) });
    const sw = P(t, tpu - .1, .35);
    ST.ph.show(ACC, 300, TOP, 1 - sw); if (sw < .01) ST.ph.show(TOP, lerp(0, 330, eio(P(t, .2, tf + .5))));
    ST.cur.at(lerp(330, 195, eio(P(t, tpu, ts - tpu - .1))), lerp(820, 584, eio(P(t, tpu, ts - tpu - .1))), tapK(t, ts), P(t, tpu, .25) * (1 - P(t, ts + .8, .2)));
    return ST.cam;
  },
  overlay(g, t, c) {
    const at = (x, y) => ST.ph.screen(ST.cam, x, y), ts = c('solicitar', 1, .05), tf = c('ficha', 1, -.1), tpu = c('pulsa', 1, -.1);
    if (t > tpu + .2) { tapWave(g, at(195, 584), P(t, ts, .45)); mark(g, at, SOL, P(t, ts, .3), '#C75B3C'); }
    else if (t < tpu - .2) mark(g, at, [20, 643, 350, 37], P(t, tf, .3), '#6B7A4F');
    note(g, P(t, .4, .3), 'Captura real · Piso de muestra');
  },
});
// 3 · lo que cuentas en la solicitud (dibujado): entrada, estancia, a qué te dedicas
SC.push({
  id: 'form', noMark: true, pre: .1, post: .35, scene: ST.s,
  sfx: [{ at: .02, k: 'whoosh', v: .5 }, { at: ['cuando', 1, 0], k: 'pop' }, { at: ['tiempo', 1, 0], k: 'pop' }, { at: ['dedicas', 1, -.1], k: 'pop' }, { at: ['dedicas', 1, .4], k: 'ding', v: .5 }],
  update(t) {
    const k = eio(P(t, 0, .8));
    camAt(ST.cam, mix3(PHONE.p, [-1.0, 3.0, 12.6], k), mix3(PHONE.l, [-.45, 2.6, 0], k));
    ST.state(20 + t, { ry: k * .35 });
    ST.ph.show(ACC, 300);
    return ST.cam;
  },
  overlay(g, t, c) {
    const tc = c('cuando', 1, -.1), tt = c('tiempo', 1, -.1), td = c('dedicas', 1, -.2);
    const a = P(t, .1, .35);
    const rows = [{ icon: 'key', text: 'Entrada: 1 de febrero', a: P(t, tc, .35) }, { icon: 'clock', text: 'Me quedaría: 6 meses', a: P(t, tt, .35) }, { icon: 'grad', text: 'Estudio Enfermería', a: P(t, td, .35) }, { icon: 'heart', text: '«Madrugo y cocino mucho»', a: P(t, td + .55, .35) }];
    profileCard(g, 120, 1120, { name: 'Tu solicitud', color: '#C75B3C', rows, a, s: 1.12 + back(a) * .12, w: 600 });
    note(g, P(t, .3, .3), 'Ejemplo ilustrativo');
  },
});
// 4 · la solicitud llega con tu perfil de convivencia y tu compatibilidad (maqueta + sobre terracota + anillos)
SC.push({
  id: 'perfil', pre: .12, post: .4, scene: FL.s,
  sfx: [{ at: .02, k: 'whoosh', v: .6 }, { at: ['llega', 1, 0], k: 'whoosh', v: .5 }, { at: ['perfil', 1, 0], k: 'pop' }, { at: ['compatibilidad', 1, 0], k: 'ding', v: .5 }, { at: ['compatibilidad', 1, .2], k: 'ding', v: .4 }, { at: ['compatibilidad', 1, .4], k: 'ding', v: .6 }],
  update(t) {
    const a = -.3 + t * .05;
    camAt(FL.cam, [Math.sin(a) * 10.5 - .6, 16.5, Math.cos(a) * 10.5 + 1.5], [-.3, 0, .6]);
    FL.state(30 + t, { roof: 0, glow: .5, ophone: P(t, 1.2, .3), tu: { x: .1, z: 4.4, ry: Math.PI, phone: 1 } });
    return FL.cam;
  },
  overlay(g, t, c) {
    const tl = c('llega', 1, -.1), tp = c('perfil', 1, -.1), tc = c('compatibilidad', 1, -.1);
    const me = head(FL.tu, FL.cam), os = head(FL.O, FL.cam);
    envelope(g, { x: me.x, y: me.y - 60 }, { x: os.x, y: os.y - 40 }, P(t, tl, .9), { vis: P(t, 0, .1) * (1 - P(t, tp + .1, .2)) });
    const ca = P(t, tp, .35), rows = [{ icon: 'sun', text: 'Madruga', a: P(t, tp + .15, .3) }, { icon: 'nocig', text: 'No fuma', a: P(t, tp + .3, .3) }, { icon: 'check', text: 'Muy ordenada', a: P(t, tp + .45, .3) }];
    profileCard(g, 440, 1270, { name: 'Tu perfil de convivencia', color: '#6F9A8D', rows, a: ca, s: .98 + back(ca) * .1, w: 500 });
    [FL.A, FL.O, FL.N].forEach((p, i) => { const hp = head(p, FL.cam, .2), k = P(t, tc + i * .17, .3); ring(g, hp.x, hp.y - 50, [88, 91, 84][i], { a: k, s: .7 + back(k) * .3, r: 44, k: eo(P(t, tc + i * .17, .8)) }); });
    note(g, P(t, .3, .3), 'Ejemplo ilustrativo');
  },
});
// 5 · quien publica acepta o rechaza; sin pagos (lupa real de la ficha)
const LREC = [880, 920, 360, 196];
SC.push({
  id: 'decide', pre: .12, post: .45, scene: FL.s,
  sfx: [{ at: .02, k: 'whoosh', v: .5 }, { at: ['publica', 1, 0], k: 'pop' }, { at: ['acepta', 1, 0], k: 'tap' }, { at: ['rechaza', 1, .3], k: 'ding', v: .7 }, { at: ['pagos', 1, -.1], k: 'pop' }],
  update(t) {
    const k = eio(P(t, 0, 3));
    camAt(FL.cam, mix3([-4.6, 6.6, 7.2], [-4.0, 6.0, 6.2], k), [-1.45, .6, 1.55]);
    FL.state(40 + t, { roof: 0, ophone: 1 - P(t, 2.0, .3), owave: P(t, 2.0, .4) });
    return FL.cam;
  },
  overlay(g, t, c) {
    const tp = c('publica', 1, -.1), ta = c('acepta', 1, -.05), tr = c('rechaza', 1, .25), tg = c('pagos', 1, -.25);
    const os = head(FL.O, FL.cam);
    pop1(g, os.x, os.y - 110, 'Publica el piso', P(t, tp, .3), { fs: 32, icon: 'key' });
    const ba = P(t, tp + .2, .3) * (1 - P(t, tg - .1, .25));
    if (ba > 0) {
      const press = tapK(t, ta + .35);
      g.save(); g.globalAlpha = clamp(ba * 1.5);
      g.shadowColor = 'rgba(60,35,15,.25)'; g.shadowBlur = 30; g.shadowOffsetY = 10; g.fillStyle = '#FFFDF9'; rr(g, 160, 1120, 760, 250, 36); g.fill(); g.shadowColor = 'transparent';
      g.fillStyle = '#1F1B16'; g.font = '600 34px Inter'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('Nueva solicitud · 91 %', 200, 1172);
      const s1 = 1 - press * .08; g.save(); g.translate(360, 1290); g.scale(s1, s1); g.fillStyle = '#6B7A4F'; rr(g, -160, -42, 320, 84, 42); g.fill(); g.fillStyle = '#fff'; g.font = '600 34px Inter'; g.textAlign = 'center'; g.fillText('Aceptar', 0, 2); g.restore();
      g.strokeStyle = '#1F1B16'; g.lineWidth = 3; rr(g, 560, 1248, 320, 84, 42); g.stroke(); g.fillStyle = '#1F1B16'; g.textAlign = 'center'; g.fillText('Rechazar', 720, 1292);
      g.restore();
      tapWave(g, { x: 360, y: 1290 }, P(t, ta + .35, .45));
      pop1(g, W / 2, 1460, 'Solicitud aceptada', P(t, tr, .3), { fs: 40, icon: 'check', bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
    }
    const la = P(t, tg, .35), L = lensW(g, DESK, LREC, 130, 1050, 820, { a: la, from: { x: 540, y: 1400 } });
    if (la > 0) mark(g, L, [890, 985, 336, 32], P(t, tg + .25, .3), '#6B7A4F');
    note(g, P(t, .3, .3), la > .5 ? 'Captura real · Piso de muestra' : 'Ejemplo ilustrativo');
  },
});
// 6 · visita: pulsa «Solicitar visita», propón horarios y te confirman uno
SC.push({
  id: 'visita', noMark: true, pre: .12, post: .4, scene: ST.s,
  sfx: [{ at: .02, k: 'whoosh', v: .6 }, { at: ['visita', 1, .05], k: 'tap' }, { at: ['propon', 1, 0], k: 'pop' }, { at: ['horarios', 1, -.05], k: 'pop' }, { at: ['horarios', 1, .15], k: 'pop' }, { at: ['confirman', 1, .1], k: 'ding', v: .7 }],
  update(t, c) {
    const tv = c('visita', 1, .05), k = eio(P(t, 0, .8));
    camAt(ST.cam, mix3([.25, 2.9, 12.5], [.25, 2.85, 10.2], k), [.25, 2.85, 0]);
    ST.state(50 + t, { phone: 1 });
    ST.ph.show(ACC, lerp(380, 300, eio(P(t, 0, 1))));
    ST.cur.at(lerp(320, 195, eio(P(t, .3, tv - .4))), lerp(820, 687, eio(P(t, .3, tv - .4))), tapK(t, tv), P(t, .3, .25) * (1 - P(t, tv + .6, .2)));
    return ST.cam;
  },
  overlay(g, t, c) {
    const at = (x, y) => ST.ph.screen(ST.cam, x, y), tv = c('visita', 1, .05), tp = c('propon', 1, -.1), th = c('horarios', 1, -.1), tc = c('confirman', 1, 0);
    tapWave(g, at(195, 687), P(t, tv, .45)); mark(g, at, VIS, P(t, tv, .3) * (1 - P(t, tp, .2)), '#C75B3C');
    const slots = [['Viernes 18:00', 290, 1150], ['Sábado 11:00', 540, 1290], ['Domingo 17:00', 790, 1150]];
    slots.forEach(([tx, x, y], i) => { const k = P(t, (i === 0 ? tp : th) + (i === 2 ? .2 : 0), .3), ok = i === 1 ? P(t, tc, .3) : 0, dim = i !== 1 ? P(t, tc, .3) : 0;
      if (k > 0) pop1(g, x, y, tx, k, { fs: 36, icon: ok > .5 ? 'check' : 'clock', bg: ok > .5 ? '#6B7A4F' : dim > .5 ? '#E4DDD2' : 'rgba(250,247,242,.99)', fg: ok > .5 ? '#fff' : dim > .5 ? '#8a8178' : '#1F1B16', ic: ok > .5 ? '#fff' : '#C75B3C' }); });
    pop1(g, W / 2, 1420, 'Visita confirmada', P(t, tc + .15, .3), { fs: 40, bg: '#C75B3C', fg: '#fff' });
    note(g, P(t, .3, .3), t < tp ? 'Captura real · Piso de muestra' : 'Horarios de ejemplo');
  },
});
// 7 · cierre: entra en el piso y le saludan
SC.push({
  id: 'cta', pre: .15, post: 1.5, scene: FL.s, merge: [['Vive', 'es', 'vive-conmigo.es']], noMark: true,
  sfx: [{ at: .02, k: 'whoosh', v: .5 }, { at: ['email', 1, 0], k: 'pop' }, { at: ['Vive', 1, 0], k: 'pop' }, { at: ['contarias', 1, -.1], k: 'whoosh', v: .5 }],
  update(t) {
    const k = eio(P(t, 0, 2.6)), a = -.2 + t * .06;
    camAt(FL.cam, [Math.sin(a) * lerp(9, 12, k), lerp(11, 14, k), Math.cos(a) * lerp(9, 12, k)], [0, lerp(.3, -3.2, k), lerp(.2, 1.4, k)]);
    const w = P(t, .1, 2.2), p1 = [.1, 4.4], p2 = [.1, -1.45], p3 = [1.4, -1.45];
    const pp = w < .6 ? mix3(p1, p2, eio(w / .6)) : mix3(p2, p3, eio((w - .6) / .4));
    FL.state(60 + t, { roof: 0, wave: P(t, 1.9, .4), glow: 1 - P(t, 2, .5), tu: { x: pp[0], z: pp[1], ry: Math.PI, walk: w < .98 ? 1 : 0, wave: P(t, 2.2, .4) } });
    return FL.cam;
  },
  overlay(g, t, c) {
    const a = P(t, .35, .45); g.save(); g.globalAlpha = a; const y0 = 1080 + (1 - eo(a)) * 60;
    g.shadowColor = 'rgba(60,30,10,.22)'; g.shadowBlur = 40; g.shadowOffsetY = 12; g.fillStyle = 'rgba(255,253,249,.98)'; rr(g, 90, y0, W - 180, 560, 44); g.fill(); g.shadowColor = 'transparent';
    if (window.LOGO) g.drawImage(window.LOGO, W / 2 - 50, y0 + 34, 100, 100);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1F1B16'; g.font = '500 54px Fraunces'; g.fillText('Que tu solicitud', W / 2, y0 + 200); g.fillStyle = '#C75B3C'; g.font = 'italic 400 54px Fraunces'; g.fillText('hable por ti.', W / 2, y0 + 264);
    const u = P(t, c('Vive', 1, -.05), .3); g.save(); g.translate(W / 2, y0 + 352); g.scale(.85 + back(u) * .15, .85 + back(u) * .15); g.globalAlpha = a * (.2 + .8 * u); g.fillStyle = '#1F1B16'; rr(g, -270, -46, 540, 92, 46); g.fill(); g.fillStyle = '#FAF7F2'; g.font = '600 46px Inter'; g.textBaseline = 'middle'; g.fillText('vive-conmigo.es', 0, 2); g.restore();
    const b = P(t, c('contarias', 1, -.2), .35); g.globalAlpha = a * b; g.fillStyle = '#1F1B16'; g.font = '600 38px Inter'; g.fillText('¿Qué contarías de ti', W / 2, y0 + 450); g.fillText('en tu solicitud?', W / 2, y0 + 500);
    g.restore();
    const em = P(t, c('email', 1, -.05), .3); if (em > 0) card(g, W / 2, 1000, 'Confirma tu email', { a: em, s: .7 + back(em) * .3, fs: 34, icon: 'check', bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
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
