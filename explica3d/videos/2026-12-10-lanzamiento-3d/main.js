import { THREE, W, H, renderer, ctx, clamp, lerp, eio, eo, back, P, rng, mat, mesh, box, cyl, sphere, canvasTex,
  person, pose, wpos, toScreen, rr, card, drawIcon, ring, buildTimeline, cueFn, captions, profileCard } from '../../engine.js';

const TIMING = window.TIMING, GUION = window.GUION;
const TAU = Math.PI * 2;
renderer.toneMappingExposure = 1.05;

const LUCIA = { skin: 0xe8b896, shirt: 0x6f9a8d, pants: 0x3a3f4b, hair: 'bun', hc: 0x4a2c1c };
const MARTA = { skin: 0xf0c3a4, shirt: 0xd4a24c, pants: 0x30343f, hair: 'bob', hc: 0xa4462a };
const DANI = { skin: 0x8d5a3b, shirt: 0x3d5a80, pants: 0x23262e, hair: 'curly', hc: 0x1b1210 };
const TU = { skin: 0xe3b08f, shirt: 0xc75b3c, pants: 0x2b3140, hair: 'long', hc: 0x5a3a22 };
const NOA = { skin: 0xf2c9a8, shirt: 0x9a6fb0, pants: 0x2b3140, hair: 'long', hc: 0xe0b866 };

function camAt(cam, p, l) { cam.position.set(p[0], p[1], p[2]); cam.lookAt(l[0], l[1], l[2]); }
const newCam = (fov = 40) => new THREE.PerspectiveCamera(fov, W / H, .1, 200);
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const BG = 0xf6ecdf;

function lights(s, size = 7) {
  s.add(new THREE.HemisphereLight(0xfffaf2, 0xd8c0a4, 1.45));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.5); sun.position.set(-6, 11, 5); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -size, right: size, top: size + 3, bottom: -size - 3, near: 1, far: 40 });
  sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
}

// ════════ el piso (maqueta) ════════
const DH = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(BG);
  s.fog = new THREE.Fog(BG, 30, 60);
  const ground = mesh(new THREE.PlaneGeometry(120, 120), mat(0xefe2d1), 0, -.21, 0, false); ground.rotation.x = -Math.PI / 2; s.add(ground);
  const house = new THREE.Group(); s.add(house);
  const wallC = 0xfbf6ee, cut = 0xc75b3c, wh = 1.15;
  box(house, 5.0, .2, 8.4, 0xe2d3bf, 0, -.1, 0);
  box(house, 2.7, .02, 8.0, 0xd6ae84, -1.0, .01, 0, { cast: false });
  box(house, 1.9, .02, 8.0, 0xe3d4bd, 1.35, .01, 0, { cast: false });
  const wall = (w, d, x, z) => { box(house, w, wh, d, wallC, x, wh / 2, z); box(house, w + .002, .03, d + .002, cut, x, wh + .015, z, { cast: false }); };
  wall(5.0, .14, 0, -4.13); wall(.14, 8.4, -2.43, 0); wall(.14, 8.4, 2.43, 0); wall(5.0, .14, 0, 4.13);
  wall(2.7, .1, -1.0, -1.35); wall(2.7, .1, -1.0, 1.35);
  [-2.75, 0, 2.75].forEach((z) => { wall(.1, .95, .38, z - .85); wall(.1, .95, .38, z + .85); });
  // habitación libre (derecha, al fondo)
  wall(1.3, .1, 1.77, -1.6);
  box(house, 1.9, .02, 2.4, 0xd6ae84, 1.4, .02, -2.85, { cast: false });
  const bed = (x, z, col, rot = 0) => { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = rot; house.add(b); box(b, 1.0, .3, 1.7, 0xe9e1d4, 0, .15, 0); if (col) box(b, 1.02, .08, 1.3, col, 0, .33, .2); box(b, .7, .1, .3, 0xffffff, 0, .34, -.62); box(b, 1.0, .5, .08, 0x8a6446, 0, .25, -.86); return b; };
  bed(-1.75, -2.95, 0x6f9a8d); bed(-1.75, 2.55, 0x3d5a80); bed(1.75, -3.1, null);
  // habitación libre: suelo brillante y cartel
  const freeGlow = mesh(new THREE.PlaneGeometry(1.85, 2.35), new THREE.MeshBasicMaterial({ color: 0xffd9a8, transparent: true, opacity: 0, depthWrite: false }), 1.4, .04, -2.85, false);
  freeGlow.rotation.x = -Math.PI / 2; house.add(freeGlow);
  box(house, .4, .45, .4, 0x8a6446, -.95, .225, -3.6);
  const alarm = cyl(house, .09, .09, .07, 0xc75b3c, -.95, .55, -3.6, 16); alarm.rotation.x = Math.PI / 2;
  box(house, 1.2, .01, .8, 0xe0b9a2, -1.3, .02, -1.95, { cast: false });
  box(house, 1.1, .06, .55, 0x8a6446, -1.6, .74, -.85); [[-.5, -.22], [.5, -.22], [-.5, .22], [.5, .22]].forEach(([a, b]) => box(house, .05, .72, .05, 0x6b4a32, -1.6 + a, .36, -.85 + b));
  box(house, .3, .04, .22, 0xd4a24c, -1.5, .79, -.8); box(house, .26, .2, .03, 0x2a2a30, -1.95, .88, -1.05);
  const plant = (x, z, sc = 1) => { const pot = new THREE.Group(); pot.position.set(x, 0, z); pot.scale.setScalar(sc); house.add(pot); cyl(pot, .16, .12, .3, 0xc75b3c, 0, .15, 0, 8); for (let i = 0; i < 6; i++) { const lf = sphere(pot, .17, 0x5a8a4f, Math.cos(i) * .1, .45 + (i % 3) * .12, Math.sin(i * 2) * .1, 0); lf.scale.set(.7, 1.2, .7); } };
  plant(-2.1, .95); plant(-.2, -1.1, .7); plant(2.15, 1.0, .8); plant(2.1, -3.85, .6);
  box(house, 1.1, .01, .8, 0xa9b8c9, -1.2, .02, 3.45, { cast: false });
  cyl(house, .1, .08, .05, 0x6f9a8d, -.4, .03, 3.7, 12);
  const sofa = new THREE.Group(); sofa.position.set(2.0, 0, 2.5); sofa.rotation.y = -Math.PI / 2; house.add(sofa);
  box(sofa, 1.6, .38, .7, 0x7d8f6a, 0, .19, 0); box(sofa, 1.6, .45, .16, 0x7d8f6a, 0, .55, -.28);
  box(house, 1.3, .01, 1.6, 0xe6c9a8, 1.3, .02, 2.5, { cast: false });
  box(house, .9, .02, .5, 0x7a5a3a, 1.35, .03, 3.8, { cast: false });
  // tejado
  const roof = new THREE.Group(); house.add(roof);
  box(roof, 5.3, .18, 8.7, 0xc4623f, 0, wh + .12, 0);
  for (let i = -4; i <= 4; i++) box(roof, 5.3, .03, .05, 0xa9502f, 0, wh + .225, i * .95);
  // gente
  const lucia = person(LUCIA); lucia.position.set(-1.0, 0, -2.4); lucia.rotation.y = .5; house.add(lucia);
  const marta = person(MARTA); marta.position.set(-1.6, 0, -.25); marta.rotation.y = Math.PI; house.add(marta);
  const chair = new THREE.Group(); chair.position.set(-1.6, 0, -.28); house.add(chair); box(chair, .45, .05, .45, 0x6b4a32, 0, .46, 0); box(chair, .45, .45, .05, 0x6b4a32, 0, .7, .22); [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]].forEach(([a, b]) => box(chair, .04, .46, .04, 0x5b3d28, a, .23, b));
  const dani = person(DANI); dani.position.set(-1.0, 0, 3.4); dani.rotation.y = .3; house.add(dani);
  const phone = box(dani.userData.R.hand, .08, .14, .015, 0x1f1b16, 0, -.03, .06); phone.visible = false;
  const cat = new THREE.Group(); cat.position.set(-.5, 0, 2.95); cat.rotation.y = -2.2; house.add(cat);
  const catC = 0xd98c4a;
  sphere(cat, .16, catC, 0, .17, 0, 1).scale.set(.85, .9, 1.25);
  const chd = sphere(cat, .11, catC, 0, .33, .16, 1);
  [-.06, .06].forEach((x) => cat.add(mesh(new THREE.ConeGeometry(.04, .08, 4), mat(catC), x, .44, .15)));
  const tail = cyl(cat, .025, .02, .32, catC, 0, .25, -.22, 6); tail.rotation.x = -.7;
  const tu = person(TU); tu.position.set(1.35, 0, 3.7); tu.rotation.y = Math.PI; house.add(tu);
  const suit = new THREE.Group(); house.add(suit); box(suit, .36, .5, .2, 0xc75b3c, 0, .27, 0); box(suit, .2, .03, .03, 0x222, 0, .58, 0);
  const noa = person(NOA); house.add(noa);
  const suit2 = new THREE.Group(); house.add(suit2); box(suit2, .36, .5, .2, 0x6f9a8d, 0, .27, 0); box(suit2, .2, .03, .03, 0x222, 0, .58, 0);
  lights(s, 7);
  const cam = newCam(38);
  const ppl = { lucia, marta, dani, tu, noa };
  // estado común (cada escena lo ajusta)
  function animate(t, o = {}) {
    const wave = o.wave || 0;
    const st = (Math.sin(t * 1.6) + 1) / 2;
    const wv = Math.sin(t * 9) * .35;
    pose(lucia, { lax: lerp(-2.9 + st * .2, -.2, wave), laz: .25, rax: lerp(-2.9 + st * .2, -2.7 + wv, wave), raz: lerp(-.25, -.5, wave), lex: -.2, rex: -.2, hx: -.15 });
    pose(marta, { sit: true, lax: -.9, lex: -.8, rax: lerp(-.9, -2.7 + wv, wave), raz: lerp(-.12, -.5, wave), rex: lerp(-.8, -.2, wave), hx: lerp(.35, -.2, wave) });
    marta.userData.hip.position.y = .48;
    marta.rotation.y = Math.PI + wave * 2.6;
    const ph = o.phone || 0;
    phone.visible = ph > .01;
    pose(dani, { tx: lerp(.25, 0, Math.max(wave, ph)), rax: ph ? lerp(-.9, -1.2, ph) : lerp(-.9 + Math.sin(t * 3) * .25, -2.7 + wv, wave), rex: ph ? -1.3 * ph : -.3, raz: lerp(-.1, -.5, wave * (1 - ph)), hy: lerp(-.3, 0, Math.max(wave, ph)), hx: ph ? .45 : lerp(.3, -.2, wave) });
    dani.rotation.y = lerp(.3, 2.6, wave * (1 - ph)) + ph * .2;
    tail.rotation.z = Math.sin(t * 3.2) * .4; chd.rotation.y = Math.sin(t * .9) * .3;
    // Tú con maleta en la entrada
    tu.visible = suit.visible = !!o.tu;
    if (o.tu) { const k = o.tu; tu.position.set(1.35, 0, lerp(5.6, 3.5, eo(k))); suit.position.set(1.72, 0, tu.position.z); pose(tu, { bob: Math.abs(Math.sin(t * 9)) * .02 * (1 - k), llx: Math.sin(t * 9) * .4 * (1 - k), rlx: -Math.sin(t * 9) * .4 * (1 - k), rax: -.15, hy: k > .99 ? Math.sin(t) * .3 : 0 }); }
    noa.visible = suit2.visible = !!o.noa;
    if (o.noa) { // entra y va a la habitación libre
      const k = o.noa, p1 = [1.0, 4.8], p2 = [.8, -1.0], p3 = [1.25, -2.6];
      const pp = k < .7 ? [lerp(p1[0], p2[0], eio(k / .7)), lerp(p1[1], p2[1], eio(k / .7))] : [lerp(p2[0], p3[0], eio((k - .7) / .3)), lerp(p2[1], p3[1], eio((k - .7) / .3))];
      noa.position.set(pp[0], 0, pp[1]); noa.rotation.y = Math.PI; suit2.position.set(pp[0] + .36, 0, pp[1] + .1);
      const walk = k < .99 ? 1 : 0;
      pose(noa, { llx: Math.sin(t * 9) * .45 * walk, rlx: -Math.sin(t * 9) * .45 * walk, lax: -Math.sin(t * 9) * .3 * walk, rax: -.15, bob: Math.abs(Math.sin(t * 9)) * .02 * walk });
    }
    freeGlow.material.opacity = (o.free || 0) * (.45 + .2 * Math.sin(t * 5));
  }
  return { s, cam, roof, house, animate, ppl };
})();
// encuadre "plano de planta": habitaciones a la izquierda, fichas a la derecha
const PLAN = { p: [3.6, 20.5, 6.4], l: [2.15, 0, -.4] };
const HERO = (t) => ({ p: [Math.sin(.6 - t * .04) * 11, 11.5, Math.cos(.6 - t * .04) * 11], l: [-.2, .2, -.3] });

const SC = [];
// 1 · gancho
SC.push({
  id: 'hook', pre: .15, post: .35, scene: DH.s,
  sfx: [{ at: ['conocer', 1, -.1], k: 'whoosh', v: .8 }, { at: ['compañeros', 1, .1], k: 'pop' }],
  update(t, c) {
    DH.roof.visible = false;
    const k = eio(P(t, 0, 3.4));
    const h = HERO(t);
    camAt(DH.cam, mix3([.9, 4.2, .9], h.p, k), mix3([-1.0, .9, -2.4], h.l, k));
    DH.animate(t, { wave: eio(P(t, c('compañeros', 1, -.1), .4)) * (1 - eio(P(t, c('vivir', 1, .1), .5))) });
    return DH.cam;
  },
});
// 2 · perfiles
const PROF = [
  { p: 'lucia', name: 'Lucía, 22', color: '#6F9A8D', rows: [['grad', 'Estudia Enfermería', 'estudia'], ['sun', 'Madruga: en pie a las 7', 'horarios'], ['nocig', 'No fuma', 'fuma']] },
  { p: 'marta', name: 'Marta, 24', color: '#D4A24C', rows: [['grad', 'Estudia Derecho', 'estudia'], ['moon', 'Estudia hasta tarde', 'horarios'], ['nocig', 'No fuma', 'fuma']] },
  { p: 'dani', name: 'Dani, 27', color: '#3D5A80', rows: [['brief', 'Trabaja: diseñador', 'trabaja'], ['clock', 'Horario de oficina', 'horarios'], ['paw', 'Tiene gato', 'mascota']] },
];
function drawProfiles(g, t, c, sc, { a = 1, rings = null } = {}) {
  PROF.forEach((pr, i) => {
    const hp = toScreen(wpos(DH.ppl[pr.p].userData.head, 0, .1, 0), DH.cam);
    const ca = sc ? P(t, sc.c('edad', 1, -.25 + i * .12), .35) : 1;
    if (ca * a <= 0) return;
    const x = 575, y = Math.max(hp.y, 560);
    // línea de la cabeza a la ficha
    g.save(); g.globalAlpha = ca * a; g.strokeStyle = pr.color; g.lineWidth = 4; g.setLineDash([2, 10]); g.lineCap = 'round';
    g.beginPath(); g.moveTo(hp.x + 30, hp.y); g.lineTo(x - 8, y); g.stroke(); g.restore();
    g.fillStyle = pr.color; g.globalAlpha = ca * a; g.beginPath(); g.arc(hp.x + 22, hp.y, 9, 0, 7); g.fill(); g.globalAlpha = 1;
    const rows = pr.rows.map(([icon, text, w]) => ({ icon, text, a: sc ? P(t, sc.c(w, 1, -.1 + i * .08), .3) : 1 }));
    const ch = profileCard(g, x, Math.max(y, 560), { name: pr.name, color: pr.color, rows, a: ca * a, s: .9 + back(ca) * .1, w: 470 });
    if (rings) { const ra = rings.a(i); if (ra > 0) ring(g, x + 455, y - ch / 2 + 8, rings.pct[i], { a: ra, s: .7 + back(ra) * .3, r: 42, k: rings.k(i) }); }
  });
}
SC.push({
  id: 'perfiles', pre: .2, post: .45, scene: DH.s,
  sfx: [{ at: ['edad', 1, -.25], k: 'pop' }, { at: ['estudia', 1, -.1], k: 'tap' }, { at: ['horarios', 1, -.1], k: 'tap' }, { at: ['fuma', 1, -.1], k: 'tap' }, { at: ['mascota', 1, -.1], k: 'tap' }],
  update(t, c) {
    const T = SC[0]._dur + t; const k = eio(P(t, 0, 1.6));
    const h = HERO(T); camAt(DH.cam, mix3(h.p, PLAN.p, k), mix3(h.l, PLAN.l, k));
    DH.roof.visible = false;
    DH.animate(T, {});
    return DH.cam;
  },
  overlay(g, t, c) { drawProfiles(g, t, c, { c }); },
});
// 3 · compatibilidad
SC.push({
  id: 'match', pre: .15, post: .5, scene: DH.s,
  sfx: [{ at: ['cuánto', 1, -.1], k: 'ding', v: .7 }, { at: ['perfil', 1, 0], k: 'pop' }],
  update(t, c) {
    const T = SC[0]._dur + SC[1]._dur + t;
    camAt(DH.cam, PLAN.p, PLAN.l);
    DH.animate(T, { tu: P(t, c('perfil', 1, -.4), 1.1) });
    return DH.cam;
  },
  overlay(g, t, c) {
    drawProfiles(g, t, c, null, { rings: { pct: [94, 86, 71], a: (i) => P(t, c('cuánto', 1, -.15 + i * .15), .3), k: (i) => eo(P(t, c('cuánto', 1, i * .15), .9)) } });
    const tp = toScreen(wpos(DH.ppl.tu.userData.head, 0, .4, 0), DH.cam);
    card(g, tp.x, tp.y - 40, 'Tú', { a: P(t, c('perfil', 1, .3), .3), fs: 32, bg: '#C75B3C', fg: '#fff' });
  },
});
// 4 · filtros: tres pisos, se queda el que encaja
const FL = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(BG);
  const ground = mesh(new THREE.PlaneGeometry(120, 120), mat(0xefe2d1), 0, -.21, 0, false); ground.rotation.x = -Math.PI / 2; s.add(ground);
  const defs = [
    { z: -4.6, ppl: [[MARTA, 's'], [{ ...LUCIA, shirt: 0x7da0c4 }, 's'], [{ ...DANI, shirt: 0xc75b3c, hair: 'buzz' }, 's']], tag: 'Derecho' },
    { z: 0, ppl: [[{ ...DANI, shirt: 0x5e8c4a }, 's'], [{ ...MARTA, hair: 'long', hc: 0x2a1a10 }, 's'], [{ ...LUCIA, shirt: 0xd4a24c }, 's']], tag: 'Medicina' },
    { z: 4.6, ppl: [[{ ...DANI, hair: 'short', skin: 0xe0ac8a, hc: 0x3a2618 }, 'w'], [{ ...MARTA, shirt: 0x6f9a8d }, 'w'], [{ ...TU, shirt: 0x3d5a80, hair: 'bob' }, 'w']], tag: 'Trabajan' },
  ];
  const flats = defs.map((d, fi) => {
    const g = new THREE.Group(); g.position.z = d.z; g.scale.setScalar(.88); s.add(g);
    box(g, 4.4, .2, 4.2, 0xe2d3bf, 0, -.1, 0); box(g, 4.2, .02, 4.0, [0xd6ae84, 0xdcc0a0, 0xcfa680][fi], 0, .01, 0, { cast: false });
    const wl = (w, d2, x, z) => { box(g, w, .9, d2, 0xfbf6ee, x, .45, z); box(g, w + .002, .03, d2 + .002, 0xc75b3c, x, .915, z, { cast: false }); };
    wl(4.4, .12, 0, -2.1); wl(4.4, .12, 0, 2.1); wl(.12, 4.2, -2.2, 0); wl(.12, 4.2, 2.2, 0); wl(.1, 1.6, -.6, -1.3); wl(.1, 1.6, .9, 1.3);
    const sofaG = new THREE.Group(); sofaG.position.set(1.4, 0, -1.4); g.add(sofaG); box(sofaG, 1.3, .35, .6, [0x7d8f6a, 0x8a6f9a, 0xc4823f][fi], 0, .18, 0); box(sofaG, 1.3, .4, .14, [0x7d8f6a, 0x8a6f9a, 0xc4823f][fi], 0, .5, -.25);
    box(g, .9, .28, 1.5, 0xe9e1d4, -1.5, .14, 1.2); box(g, .92, .07, 1.1, [0x3d5a80, 0xc75b3c, 0x6f9a8d][fi], -1.5, .3, 1.35);
    const ppl = d.ppl.map(([o, kind], i) => { const p = person(o); p.position.set(-1 + i * 1.05, 0, .1 + (i % 2) * .5); p.rotation.y = .3 - i * .25; g.add(p); p.userData.kind = kind; return p; });
    return { g, ppl, tag: d.tag };
  });
  lights(s, 9);
  return { s, flats, cam: newCam(40) };
})();
const FILTER_CAM = { p: [2.0, 36, 8.0], l: [.2, 0, -4.4] };
SC.push({
  id: 'filtros', pre: .3, post: .55, scene: FL.s,
  sfx: [{ at: ['mismo', 1, -.15], k: 'tap' }, { at: ['mismo', 1, .2], k: 'ding', v: .5 }, { at: ['trabaja', 1, -.25], k: 'tap' }, { at: ['trabaja', 1, .1], k: 'ding', v: .5 }],
  update(t, c) {
    const z = 1 - eo(P(t, 0, 1.2));
    camAt(FL.cam, [FILTER_CAM.p[0], FILTER_CAM.p[1] + z * 3, FILTER_CAM.p[2] + z * 2], FILTER_CAM.l);
    const sel1 = P(t, c('mismo', 1, .05), .35), sel2 = P(t, c('trabaja', 1, -.05), .35);
    FL.flats.forEach((f, i) => {
      const on = i === 0 ? sel1 * (1 - sel2) : i === 2 ? sel2 : 0;
      f.g.position.y = eo(on) * .6; f.g.rotation.y = Math.sin(t * 1.2 + i) * .02;
      f.ppl.forEach((p, j) => pose(p, { bob: Math.abs(Math.sin(t * 6 + j)) * .02 * on, rax: lerp(-.1, -2.6 + Math.sin(t * 9 + j) * .3, on), raz: lerp(-.12, -.5, on) }));
    });
    return FL.cam;
  },
  overlay(g, t, c) {
    const sel1 = P(t, c('mismo', 1, .05), .35), sel2 = P(t, c('trabaja', 1, -.05), .35);
    // atenuar los pisos que no encajan
    FL.flats.forEach((f, i) => {
      const dim = (sel1 * (1 - sel2) * (i !== 0) + sel2 * (i !== 2));
      const pts = [[-2.3, -2.2], [2.3, -2.2], [-2.3, 2.2], [2.3, 2.2]].map(([x, z]) => toScreen(wpos(f.g, x, .5, z), FL.cam));
      const x0 = Math.min(...pts.map((p) => p.x)) - 10, x1 = Math.max(...pts.map((p) => p.x)) + 10, y0 = Math.min(...pts.map((p) => p.y)) - 70, y1 = Math.max(...pts.map((p) => p.y)) + 10;
      // iconos estudia/trabaja sobre cada persona
      f.ppl.forEach((p) => {
        const hp = toScreen(wpos(p.userData.head, 0, .45, 0), FL.cam);
        g.save(); g.globalAlpha = P(t, .2, .3); g.fillStyle = '#FFFDF9'; g.shadowColor = 'rgba(80,50,20,.25)'; g.shadowBlur = 10; g.beginPath(); g.arc(hp.x, hp.y, 24, 0, 7); g.fill(); g.shadowColor = 'transparent';
        drawIcon(g, p.userData.kind === 's' ? 'grad' : 'brief', hp.x, hp.y, 28, p.userData.kind === 's' ? '#C75B3C' : '#3D5A80'); g.restore();
      });
      if (dim > 0) {
        const all = [];
        for (const [x, z] of [[-2.3, -2.2], [2.3, -2.2], [-2.3, 2.2], [2.3, 2.2]]) for (const yy of [-.2, 2.1]) all.push(toScreen(wpos(f.g, x, yy, z), FL.cam));
        all.sort((a, b) => a.x - b.x || a.y - b.y);
        const cr = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
        const lo = [], up = [];
        for (const p of all) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
        for (const p of all.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
        const hull = lo.slice(0, -1).concat(up.slice(0, -1));
        g.fillStyle = `rgba(246,236,223,${.75 * dim})`; g.beginPath(); hull.forEach((p, k) => (k ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.closePath(); g.fill();
      }
      const on = i === 0 ? sel1 * (1 - sel2) : i === 2 ? sel2 : 0;
      if (on > 0) card(g, (x0 + x1) / 2, y0 + 30, i === 0 ? 'Estudian Derecho, como tú' : 'Todos trabajan', { icon: 'check', a: on, s: .8 + back(on) * .2, fs: 32, bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
    });
    // panel de filtros (como en /buscar)
    const pa = P(t, .1, .35);
    g.save(); g.globalAlpha = pa; g.translate(0, (1 - eo(pa)) * -30);
    const x = 80, y = 470, w = W - 160;
    g.shadowColor = 'rgba(80,50,20,.2)'; g.shadowBlur = 30; g.shadowOffsetY = 8; g.fillStyle = '#FFFDF9'; rr(g, x, y, w, 250, 30); g.fill(); g.shadowColor = 'transparent';
    g.fillStyle = '#8a7f74'; g.font = '600 22px Inter'; g.textBaseline = 'middle';
    const groups = [{ t: 'COMPAÑEROS QUE ESTUDIAN', o: ['Medicina', 'Derecho', 'Ingeniería'], sel: 1, k: sel1 * (1 - sel2) }, { t: 'OCUPACIÓN', o: ['Estudiante', 'Trabajador'], sel: 1, k: sel2 }];
    groups.forEach((gr, gi) => {
      const yy = y + 50 + gi * 115; g.fillStyle = '#8a7f74'; g.font = '600 22px Inter'; g.fillText(gr.t, x + 34, yy);
      let cx = x + 34;
      gr.o.forEach((o, oi) => {
        g.font = '500 28px Inter'; const ow = g.measureText(o).width + 44; const on = oi === gr.sel ? gr.k : 0;
        g.fillStyle = on > .5 ? '#1F1B16' : '#F3EBDF'; rr(g, cx, yy + 22, ow, 54, 27); g.fill();
        g.fillStyle = on > .5 ? '#FAF7F2' : '#1F1B16'; g.fillText(o, cx + 22, yy + 50); cx += ow + 14;
      });
    });
    // dedo
    const tap = (k0, gi, oi) => { };
    g.restore();
    const fingerAt = t < c('trabaja', 1, -.6) ? [x + 34 + 190 + 80, y + 50 + 50, c('mismo', 1, -.15)] : [x + 34 + 220 + 90, y + 165 + 50, c('trabaja', 1, -.25)];
    const fa = clamp(P(t, fingerAt[2] - .4, .25)) * (1 - P(t, fingerAt[2] + .5, .25));
    if (fa > 0) { const press = 1 - Math.abs(clamp((t - fingerAt[2]) / .15, -1, 1)); g.save(); g.globalAlpha = fa; g.fillStyle = 'rgba(31,27,22,.25)'; g.beginPath(); g.arc(fingerAt[0], fingerAt[1], 34 + press * 12, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(fingerAt[0], fingerAt[1], 20, 0, 7); g.fill(); g.restore(); }
  },
});
// 5 · inquilino que publica
SC.push({
  id: 'inquilino', pre: .25, post: .6, scene: DH.s,
  sfx: [{ at: ['libre', 1, -.1], k: 'pop' }, { at: ['Súbela', 1, .1], k: 'tap' }, { at: ['Súbela', 1, .4], k: 'ding', v: .6 }, { at: ['compi', 1, 0], k: 'whoosh', v: .5 }],
  update(t, c) {
    const T = 40 + t;
    const k = eio(P(t, 0, 1.2));
    camAt(DH.cam, mix3(PLAN.p, [3.6, 9.5, 3.6], k), mix3(PLAN.l, [1.3, 0, -2.0], k));
    DH.roof.visible = false;
    DH.animate(T, { free: P(t, c('libre', 1, -.2), .3), noa: P(t, c('compi', 1, .1), 2.2) });
    return DH.cam;
  },
  overlay(g, t, c) {
    // móvil de Dani publicando
    const a = P(t, c('Vives', 1, .2), .35);
    if (a > 0) {
      g.save(); g.globalAlpha = a; g.translate(W - 330, 1000 + (1 - eo(a)) * 80);
      g.shadowColor = 'rgba(40,25,10,.3)'; g.shadowBlur = 40; g.shadowOffsetY = 14;
      g.fillStyle = '#1F1B16'; rr(g, -10, -10, 300, 520, 44); g.fill(); g.shadowColor = 'transparent';
      g.fillStyle = '#FFFDF9'; rr(g, 4, 4, 272, 492, 34); g.fill();
      g.fillStyle = '#1F1B16'; g.font = '600 26px Inter'; g.textBaseline = 'middle'; g.fillText('Publicar habitación', 26, 50);
      const opt = (y, txt, on) => { g.fillStyle = on ? '#FBEDE6' : '#F3EBDF'; rr(g, 22, y, 236, 62, 16); g.fill(); g.strokeStyle = on ? '#C75B3C' : 'transparent'; g.lineWidth = 3; rr(g, 22, y, 236, 62, 16); g.stroke(); g.fillStyle = '#1F1B16'; g.font = '500 21px Inter'; g.fillText(txt, 70, y + 32); g.fillStyle = on ? '#C75B3C' : '#d4c7b5'; g.beginPath(); g.arc(46, y + 31, 11, 0, 7); g.fill(); };
      g.fillStyle = '#8a7f74'; g.font = '600 17px Inter'; g.fillText('¿QUIÉN PUBLICA?', 26, 100);
      opt(118, 'Soy el propietario', false); opt(192, 'Vivo aquí (inquilino)', true);
      g.fillStyle = '#8a7f74'; g.font = '600 17px Inter'; g.fillText('HABITACIONES LIBRES', 26, 290);
      g.fillStyle = '#F3EBDF'; rr(g, 22, 306, 236, 56, 16); g.fill(); g.fillStyle = '#1F1B16'; g.font = '500 22px Inter'; g.fillText('1 habitación · 320 €', 40, 335);
      const pub = P(t, c('Súbela', 1, .1), .2);
      g.fillStyle = pub > .5 ? '#6B7A4F' : '#C75B3C'; rr(g, 22, 400, 236, 66, 33); g.fill();
      g.fillStyle = '#fff'; g.font = '600 24px Inter'; g.textAlign = 'center'; g.fillText(pub > .5 ? 'Publicada' : 'Publicar', 140, 434);
      if (pub > 0 && pub < 1) { g.fillStyle = 'rgba(31,27,22,.25)'; g.beginPath(); g.arc(140, 434, 30 + pub * 14, 0, 7); g.fill(); }
      g.restore();
    }
    // cartel sobre la habitación libre
    const fa = P(t, c('libre', 1, -.15), .3);
    const fp = toScreen(wpos(DH.house, 1.4, 1.5, -2.85), DH.cam);
    card(g, fp.x, fp.y, 'Habitación libre', { icon: 'key', a: fa, s: .8 + back(fa) * .2, fs: 32, sub: P(t, c('Súbela', 1, .4), .3) > .5 ? 'Publicada por un inquilino' : undefined });
  },
});
// 6 · cierre
SC.push({
  id: 'cta', pre: .2, post: 1.6, scene: DH.s, merge: [['Vive', 'es', 'vive-conmigo.es']], noMark: true,
  sfx: [{ at: ['Vive', 1, 0], k: 'pop' }, { at: ['Busca', 1, -.1], k: 'whoosh', v: .5 }],
  update(t, c) {
    const T = 40 + SC[4]._dur + t, k = eio(P(t, 0, 2.2));
    camAt(DH.cam, mix3([3.6, 9.5, 3.6], [9, 19, 12], k), mix3([1.3, 0, -2.0], [2.4, -3.2, 2.5], k));
    DH.roof.visible = false;
    DH.animate(T, { wave: eio(P(t, .3, .5)), noa: 1, free: 0 });
    return DH.cam;
  },
  overlay(g, t, c) {
    const a = P(t, .35, .45);
    g.save(); g.globalAlpha = a;
    const y0 = 1010 + (1 - eo(a)) * 60;
    g.shadowColor = 'rgba(60,30,10,.22)'; g.shadowBlur = 40; g.shadowOffsetY = 12;
    g.fillStyle = 'rgba(255,253,249,.98)'; rr(g, 90, y0, W - 180, 520, 44); g.fill(); g.shadowColor = 'transparent';
    if (window.LOGO) g.drawImage(window.LOGO, W / 2 - 55, y0 + 40, 110, 110);
    const b = P(t, c('Busca', 1, -.05), .35);
    g.globalAlpha = a * (.25 + .75 * b);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1F1B16'; g.font = '500 64px Fraunces';
    g.fillText('Busca por las personas,', W / 2, y0 + 245);
    g.fillStyle = '#C75B3C'; g.font = 'italic 400 64px Fraunces'; g.fillText('no por las paredes.', W / 2, y0 + 320);
    g.globalAlpha = a;
    const u = P(t, c('Vive', 1, -.05), .3);
    g.save(); g.translate(W / 2, y0 + 420); g.scale(.85 + back(u) * .15, .85 + back(u) * .15); g.globalAlpha = a * u;
    g.fillStyle = '#1F1B16'; rr(g, -250, -46, 500, 92, 46); g.fill();
    g.fillStyle = '#FAF7F2'; g.font = '600 44px Inter'; g.textBaseline = 'middle'; g.fillText('vive-conmigo.es', 0, 2);
    g.restore(); g.restore();
    const gr = P(t, c('gratis', 1, -.05), .3);
    if (gr > 0) card(g, W / 2 + 300, 1040, 'Gratis', { a: gr, s: .7 + back(gr) * .3, fs: 36, bg: '#6B7A4F', fg: '#fff' });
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
  const tg = ctx.createLinearGradient(0, 140, 0, 520); tg.addColorStop(0, 'rgba(250,244,236,.85)'); tg.addColorStop(1, 'rgba(250,244,236,0)'); ctx.fillStyle = tg; ctx.fillRect(0, 140, W, 380);
  if (S.overlay) S.overlay.call(S, ctx, t, c);
  // corte suave entre escenas
  const fin = 1 - P(t, 0, .18); if (i > 0 && fin > 0 && S.scene !== SC[i - 1].scene) { ctx.fillStyle = `rgba(250,244,236,${fin})`; ctx.fillRect(0, 0, W, H); }
  captions(ctx, sc, t, { y: 330, fs: 62, light: true });
  if (!S.noMark) { ctx.save(); ctx.font = '600 28px Inter'; ctx.letterSpacing = '3px'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(31,27,22,.35)'; ctx.fillText('@VIVECONMIGOAPP', W / 2, 1660); ctx.restore(); }
};
window.frame = (T, q = .92) => { window.render(T); return document.getElementById('out').toDataURL('image/jpeg', q); };
window.READY = true;
