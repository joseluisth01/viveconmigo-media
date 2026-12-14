import { THREE, W, H, renderer, ctx, clamp, lerp, eio, eo, back, P, rng, mat, mesh, box, cyl, sphere, canvasTex,
  person, pose, wpos, toScreen, rr, card, drawIcon, ring, buildTimeline, cueFn, captions, profileCard } from '../../engine.js';

// Producto: un inquilino sube la habitación que deja libre su compi para buscar a alguien (sin ser el dueño).
const TIMING = window.TIMING, GUION = window.GUION;
renderer.toneMappingExposure = 1.07;

const LEO = { skin: 0xe0ac8a, shirt: 0x6f9a8d, pants: 0x3a3f4b, hair: 'short', hc: 0x3a2618, beard: true };
const TU = { skin: 0xd9a47e, shirt: 0xd4a24c, pants: 0x2b3140, hair: 'bun', hc: 0x2a1a10 };
const CARLA = { skin: 0xf0c3a4, shirt: 0x9a6fb0, pants: 0x30343f, hair: 'bob', hc: 0xa4462a };
const IVAN = { skin: 0x8d5a3b, shirt: 0x3d5a80, pants: 0x23262e, hair: 'curly', hc: 0x1b1210 };
const BEA = { skin: 0xf2c9a8, shirt: 0xc75b3c, pants: 0x2b3140, hair: 'long', hc: 0x8a5a32 };

function camAt(cam, p, l) { cam.position.set(p[0], p[1], p[2]); cam.lookAt(l[0], l[1], l[2]); }
const newCam = (fov = 40) => new THREE.PerspectiveCamera(fov, W / H, .1, 200);
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const BG = 0xf8efe2;

function lights(s, size = 7) {
  s.add(new THREE.HemisphereLight(0xfffaf2, 0xd8c0a4, 1.5));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.5); sun.position.set(-5, 12, 6); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -size, right: size, top: size + 3, bottom: -size - 3, near: 1, far: 40 });
  sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
}

// ════════ el piso (maqueta) ════════
const DH = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(BG);
  s.fog = new THREE.Fog(BG, 30, 60);
  const ground = mesh(new THREE.PlaneGeometry(120, 120), mat(0xf0e4d2), 0, -.21, 0, false); ground.rotation.x = -Math.PI / 2; s.add(ground);
  const house = new THREE.Group(); s.add(house);
  const wallC = 0xfbf6ee, cut = 0xd4a24c, wh = 1.15;
  box(house, 5.0, .2, 8.4, 0xe2d3bf, 0, -.1, 0);
  box(house, 2.7, .02, 8.0, 0xdcb990, -1.0, .01, 0, { cast: false });
  box(house, 1.9, .02, 8.0, 0xeadcc6, 1.35, .01, 0, { cast: false });
  const wall = (w, d, x, z) => { box(house, w, wh, d, wallC, x, wh / 2, z); box(house, w + .002, .03, d + .002, cut, x, wh + .015, z, { cast: false }); };
  wall(5.0, .14, 0, -4.13); wall(.14, 8.4, -2.43, 0); wall(.14, 8.4, 2.43, 0); wall(5.0, .14, 0, 4.13);
  wall(2.7, .1, -1.0, -1.35); wall(2.7, .1, -1.0, 1.35);
  [-2.75, 0, 2.75].forEach((z) => { wall(.1, .95, .38, z - .85); wall(.1, .95, .38, z + .85); });
  wall(1.3, .1, 1.77, -1.6);
  box(house, 1.9, .02, 2.4, 0xd6b48c, 1.4, .02, -2.85, { cast: false });
  const bed = (x, z, col, len = 1.7) => { const b = new THREE.Group(); b.position.set(x, 0, z); house.add(b); box(b, 1.0, .3, len, 0xe9e1d4, 0, .15, 0); if (col) box(b, 1.02, .08, len * .76, col, 0, .33, len * .12); box(b, .7, .1, .3, 0xffffff, 0, .34, -len / 2 + .23); box(b, 1.0, .5, .08, 0x8a6446, 0, .25, -len / 2 - .01); return b; };
  const plant = (x, z, sc = 1) => { const pot = new THREE.Group(); pot.position.set(x, 0, z); pot.scale.setScalar(sc); house.add(pot); cyl(pot, .16, .12, .3, 0xc75b3c, 0, .15, 0, 8); for (let i = 0; i < 6; i++) { const lf = sphere(pot, .17, 0x5a8a4f, Math.cos(i) * .1, .45 + (i % 3) * .12, Math.sin(i * 2) * .1, 0); lf.scale.set(.7, 1.2, .7); } };
  // habitación 1 (Carla): cama, alfombra, perro
  bed(-1.8, -3.1, 0x9a6fb0);
  box(house, 1.1, .01, .8, 0xe6c9a8, -1.0, .02, -2.2, { cast: false });
  box(house, .5, .9, .35, 0xf3ead9, -.3, .45, -3.85);
  const dog = new THREE.Group(); dog.position.set(-.55, 0, -2.0); dog.rotation.y = -2.3; house.add(dog);
  const dC = 0xb07a4a;
  sphere(dog, .17, dC, 0, .25, 0, 1).scale.set(.85, .85, 1.45);
  const dhd = new THREE.Group(); dhd.position.set(0, .42, .25); dog.add(dhd);
  sphere(dhd, .12, dC, 0, 0, 0, 1); sphere(dhd, .06, 0xe9d2b4, 0, -.03, .11, 0); sphere(dhd, .025, 0x1a1410, 0, -.01, .17, 0);
  [-.09, .09].forEach((x) => { const e = sphere(dhd, .055, 0x7a5230, x, .02, -.02, 0); e.scale.set(.5, 1.3, .9); });
  [[-.09, .15], [.09, .15], [-.09, -.15], [.09, -.15]].forEach(([x, z]) => cyl(dog, .035, .035, .2, dC, x, .1, z, 6));
  const dtail = new THREE.Group(); dtail.position.set(0, .32, -.25); dog.add(dtail); const tl = cyl(dtail, .025, .02, .2, dC, 0, .09, 0, 6);
  // habitación 2 (Iván): cama, escritorio con portátil
  bed(-1.8, -.2, 0x3d5a80);
  box(house, 1.0, .06, .5, 0x8a6446, -.85, .74, .85); [[-.45, -.2], [.45, -.2], [-.45, .2], [.45, .2]].forEach(([a, b]) => box(house, .05, .72, .05, 0x6b4a32, -.85 + a, .36, .85 + b));
  box(house, .34, .02, .24, 0x2a2a30, -.85, .78, .85); const scr = box(house, .34, .22, .02, 0x2a2a30, -.85, .9, .99); scr.rotation.x = .2;
  const chair = new THREE.Group(); chair.position.set(-.85, 0, .3); house.add(chair); box(chair, .45, .05, .45, 0x6b4a32, 0, .46, 0); box(chair, .45, .45, .05, 0x6b4a32, 0, .7, -.22); [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]].forEach(([a, b]) => box(chair, .04, .46, .04, 0x5b3d28, a, .23, b));
  // habitación 3 (la tuya): cama, armario, alfombra
  bed(-1.8, 2.7, 0xd4a24c);
  box(house, .5, 1.0, .9, 0xf3ead9, -.65, .5, 3.6); box(house, .02, .9, .02, 0xc75b3c, -.39, .55, 3.6);
  box(house, 1.0, .01, .8, 0xa9b8c9, -.9, .02, 2.1, { cast: false });
  plant(-2.15, -3.85, .7); plant(-.1, -1.05, .65); plant(-2.15, 3.9, .6); plant(2.15, 1.25, .85);
  // habitación libre (la de Leo): somier vacío + cajas de mudanza
  bed(1.75, -3.15, null);
  const freeGlow = mesh(new THREE.PlaneGeometry(1.85, 2.35), new THREE.MeshBasicMaterial({ color: 0xffd9a8, transparent: true, opacity: 0, depthWrite: false }), 1.4, .04, -2.85, false);
  freeGlow.rotation.x = -Math.PI / 2; house.add(freeGlow);
  const boxes = new THREE.Group(); house.add(boxes);
  [[1.0, -2.3, 0], [1.0, -2.3, .36], [1.4, -2.05, 0]].forEach(([x, z, y]) => { box(boxes, .4, .34, .34, 0xc9a173, x, y + .17, z); box(boxes, .41, .02, .08, 0xe9d8b0, x, y + .345, z); });
  // salón: sofá, mesa baja, alfombra
  const sofa = new THREE.Group(); sofa.position.set(2.05, 0, 2.3); sofa.rotation.y = -Math.PI / 2; house.add(sofa);
  box(sofa, 1.6, .38, .7, 0xc4823f, 0, .19, 0); box(sofa, 1.6, .45, .16, 0xc4823f, 0, .55, -.28);
  box(house, 1.3, .01, 1.6, 0xe6c9a8, 1.3, .02, 2.3, { cast: false });
  box(house, .5, .25, .8, 0x8a6446, 1.2, .125, 2.3); cyl(house, .07, .06, .1, 0xfbf6ee, 1.15, .3, 2.1, 10);
  box(house, .9, .02, .5, 0x7a5a3a, 1.35, .03, 3.8, { cast: false });
  const roof = new THREE.Group(); house.add(roof);
  box(roof, 5.3, .18, 8.7, 0xc4623f, 0, wh + .12, 0);
  // gente
  const carla = person(CARLA); carla.position.set(-1.1, 0, -2.3); carla.rotation.y = .9; house.add(carla);
  const ivan = person(IVAN); ivan.position.set(-.85, 0, .32); ivan.rotation.y = 0; house.add(ivan);
  const tu = person(TU); tu.position.set(2.0, 0, 2.3); tu.rotation.y = -Math.PI / 2; house.add(tu);
  const phone = box(tu.userData.R.hand, .08, .14, .015, 0x1f1b16, 0, -.03, .06);
  const leo = person(LEO); house.add(leo);
  const lbox = box(leo, .42, .34, .34, 0xc9a173, 0, 1.05, .34); box(lbox, .43, .02, .08, 0xe9d8b0, 0, .17, 0);
  const bea = person(BEA); house.add(bea);
  const suit = new THREE.Group(); house.add(suit); box(suit, .36, .5, .2, 0x6f9a8d, 0, .27, 0); box(suit, .2, .03, .03, 0x222, 0, .58, 0);
  lights(s, 7);
  const cam = newCam(38);
  const ppl = { carla, ivan, tu, leo, bea };
  const path = (k, pts) => { // recorrido por tramos
    const n = pts.length - 1, f = clamp(k) * n, i = Math.min(Math.floor(f), n - 1), u = eio(f - i);
    return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)];
  };
  function animate(t, o = {}) {
    const wave = o.wave || 0, wv = Math.sin(t * 9) * .35;
    // Carla con el perro
    pose(carla, { hx: .35, lax: lerp(-.3 + Math.sin(t * 2) * .1, -.2, wave), rax: lerp(-.3, -2.7 + wv, wave), raz: lerp(-.12, -.5, wave), bob: Math.abs(Math.sin(t * 2)) * .01 });
    carla.rotation.y = lerp(.9, 2.2, wave);
    dtail.rotation.z = Math.sin(t * 14) * .6; dhd.rotation.y = Math.sin(t * 1.3) * .35;
    // Iván tecleando
    pose(ivan, { sit: true, lax: -1.0, lex: -.7 + Math.sin(t * 9) * .08, rax: -1.0, rex: -.7 + Math.cos(t * 9) * .08, hx: .25 });
    ivan.userData.hip.position.y = .48;
    // Tú en el sofá (con el móvil o saludando)
    const ph = o.phone ?? 0;
    phone.visible = ph > .01;
    const worry = o.worry || 0;
    pose(tu, { sit: true, lax: lerp(-.6, -2.7 + wv, wave), laz: lerp(.12, .5, wave), lex: -.3, rax: ph ? lerp(-.6, -1.2, ph) : -.6, rex: ph ? -1.3 * ph : -.3, hx: ph ? .45 * ph : lerp(0, -.15, wave), hz: Math.sin(t * 2.2) * .12 * worry, hy: worry ? Math.sin(t * 1.1) * .2 * worry : 0 });
    tu.userData.hip.position.y = .48;
    // Leo se va con una caja
    leo.visible = o.leo != null;
    if (o.leo != null) {
      const k = o.leo, pp = path(k, [[1.3, -2.55], [.85, -1.0], [.85, 1.2], [.95, 5.2]]);
      leo.position.set(pp[0], 0, pp[1]); leo.rotation.y = k > .02 ? 0 : 0;
      const walk = k > .001 && k < .999 ? 1 : 0;
      pose(leo, { lax: -1.25, rax: -1.25, lex: -.5, rex: -.5, laz: .25, raz: -.25, llx: Math.sin(t * 9) * .45 * walk, rlx: -Math.sin(t * 9) * .45 * walk, bob: Math.abs(Math.sin(t * 9)) * .02 * walk, hy: walk ? 0 : Math.sin(t * 1.5) * .3 });
    }
    boxes.visible = !o.noBoxes;
    // Bea llega con la maleta y entra en la habitación libre
    bea.visible = suit.visible = o.bea != null;
    if (o.bea != null) {
      const k = o.bea, pp = path(k, [[1.0, 5.0], [.8, 1.0], [.8, -1.0], [1.25, -2.55]]);
      bea.position.set(pp[0], 0, pp[1]); bea.rotation.y = Math.PI; suit.position.set(pp[0] + .36, 0, pp[1] + .1);
      const walk = k < .999 ? 1 : 0;
      pose(bea, { llx: Math.sin(t * 9) * .45 * walk, rlx: -Math.sin(t * 9) * .45 * walk, lax: lerp(-Math.sin(t * 9) * .3 * walk, -2.7 + wv, wave * (1 - walk)), laz: lerp(.12, .5, wave * (1 - walk)), rax: -.15, bob: Math.abs(Math.sin(t * 9)) * .02 * walk });
      if (!walk) bea.rotation.y = lerp(Math.PI, Math.PI * .6, eo(clamp(wave * 2)));
    }
    freeGlow.material.opacity = (o.free || 0) * (.45 + .2 * Math.sin(t * 5));
  }
  return { s, cam, roof, house, animate, ppl };
})();
const PLAN = { p: [2.5, 23, 7.2], l: [1.15, 0, -.3] };
const HOOK0 = { p: [3.3, 3.0, .6], l: [1.1, .8, -2.2] };
const HOOK1 = { p: [5.2, 9.8, 5.6], l: [.9, .3, -.6] };
const DOLOR = (t) => ({ p: [5.2 + t * .1, 9.8 + t * .25, 5.6 + t * .2], l: [.9, .3, -.4] });
const MOV0 = { p: [-.3, 3.5, 4.8], l: [1.75, .95, 2.1] };
const MOV1 = { p: [.15, 3.0, 4.35], l: [1.75, .95, 2.1] };

const SC = [];
// 1 · gancho: Leo se va con una caja; su habitación se queda libre
SC.push({
  id: 'hook', pre: .1, post: .35, scene: DH.s,
  sfx: [{ at: .05, k: 'whoosh', v: .6 }, { at: ['compi', 1, -.05], k: 'pop' }, { at: ['buscar', 1, -.1], k: 'ding', v: .6 }, { at: ['alguien', 1, 0], k: 'pop' }],
  update(t, c) {
    DH.roof.visible = false;
    const k = eio(P(t, c('ahora', 1, -.4), 1.6));
    camAt(DH.cam, mix3(HOOK0.p, HOOK1.p, k), mix3(HOOK0.l, HOOK1.l, k));
    DH.animate(t, { leo: P(t, c('deja', 1, -.2), 3.6) * .62, free: P(t, c('buscar', 1, -.2), .3), phone: 0 });
    return DH.cam;
  },
  overlay(g, t, c) {
    const lp = toScreen(wpos(DH.ppl.leo.userData.head, 0, .5, 0), DH.cam);
    const a1 = P(t, c('compi', 1, -.15), .25) * (1 - P(t, c('buscar', 1, -.3), .3));
    card(g, lp.x, Math.max(lp.y - 40, 600), 'Leo se muda', { icon: 'key', a: a1, s: .8 + back(a1) * .2, fs: 44, sub: 'Deja el piso este mes' });
    const fp = toScreen(wpos(DH.house, 1.4, 1.4, -2.85), DH.cam);
    const a2 = P(t, c('buscar', 1, -.15), .25);
    card(g, fp.x, Math.max(fp.y - 20, 620), 'Habitación libre', { icon: 'key', a: a2, s: .8 + back(a2) * .2, fs: 42 });
    const a3 = P(t, c('alguien', 1, -.1), .25);
    if (a3 > 0) {
      g.save(); g.globalAlpha = a3; g.translate(W / 2, 1420); g.scale(.8 + back(a3) * .2, .8 + back(a3) * .2);
      g.shadowColor = 'rgba(80,50,20,.25)'; g.shadowBlur = 30; g.shadowOffsetY = 10; g.fillStyle = '#C75B3C'; rr(g, -330, -62, 660, 124, 62); g.fill(); g.shadowColor = 'transparent';
      g.fillStyle = '#fff'; g.font = '700 54px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('¿Y ahora quién entra?', 0, 3); g.restore();
    }
  },
});
// 2 · el dolor: no eres el dueño y no quieres a cualquiera
const QS = [['cig', '¿Fumará dentro?'], ['music', '¿Hará fiestas?'], ['euro', '¿Pagará a tiempo?']];
SC.push({
  id: 'dolor', pre: .15, post: .4, scene: DH.s,
  sfx: [{ at: ['dueño', 1, -.1], k: 'pop' }, { at: ['cualquiera', 1, -.25], k: 'tap' }, { at: ['cualquiera', 1, 0], k: 'tap' }, { at: ['cualquiera', 1, .25], k: 'tap' }],
  update(t, c) {
    const T = 5 + t; DH.roof.visible = false;
    const d = DOLOR(t); camAt(DH.cam, d.p, d.l);
    DH.animate(T, { free: 1, noBoxes: true, worry: P(t, c('cualquiera', 1, -.4), .4) });
    return DH.cam;
  },
  overlay(g, t, c) {
    const tp = toScreen(wpos(DH.ppl.tu.userData.head, 0, .45, 0), DH.cam);
    const a1 = P(t, c('dueño', 1, -.15), .25);
    card(g, tp.x, Math.max(tp.y - 30, 600), 'Tú: inquilina', { icon: 'key', a: a1, s: .8 + back(a1) * .2, fs: 40, sub: 'No eres la dueña del piso' });
    const fp = toScreen(wpos(DH.house, 1.4, 1.4, -2.85), DH.cam);
    QS.forEach(([ic, tx], i) => {
      const a = P(t, c('cualquiera', 1, -.3 + i * .25), .25);
      const bob = Math.sin(t * 2.5 + i * 1.7) * 8;
      card(g, W / 2 + [-120, 120, -60][i], 690 + i * 125 + bob, tx, { icon: ic, a, s: .8 + back(a) * .2, fs: 38 });
    });
  },
});
// 3 · el móvil: publicar como inquilino
SC.push({
  id: 'movil', pre: .2, post: .5, scene: DH.s,
  sfx: [{ at: ['Vive', 1, -.1], k: 'whoosh', v: .6 }, { at: ['vives', 1, -.05], k: 'tap' }, { at: ['precio', 1, -.05], k: 'tap' }, { at: ['publicas', 1, 0], k: 'tap' }, { at: ['publicas', 1, .3], k: 'ding', v: .7 }],
  update(t, c) {
    const T = 10 + t; DH.roof.visible = false;
    const k = eio(P(t, 0, 4.5));
    camAt(DH.cam, mix3(MOV0.p, MOV1.p, k), mix3(MOV0.l, MOV1.l, k));
    DH.animate(T, { free: 1, noBoxes: true, phone: P(t, 0, .4) });
    return DH.cam;
  },
  overlay(g, t, c) {
    const a = P(t, c('Vive', 1, -.2), .35);
    if (a <= 0) return;
    const sel = P(t, c('vives', 1, -.05), .2), pr = P(t, c('precio', 1, -.05), .25), pub = P(t, c('publicas', 1, 0), .2);
    g.save(); g.globalAlpha = a; g.translate(80, 640 + (1 - eo(a)) * 90);
    const pw = 460, ph = 900;
    g.shadowColor = 'rgba(40,25,10,.3)'; g.shadowBlur = 50; g.shadowOffsetY = 16;
    g.fillStyle = '#1F1B16'; rr(g, -14, -14, pw + 28, ph + 28, 60); g.fill(); g.shadowColor = 'transparent';
    g.fillStyle = '#FFFDF9'; rr(g, 0, 0, pw, ph, 48); g.fill();
    g.fillStyle = '#1F1B16'; rr(g, pw / 2 - 60, 14, 120, 26, 13); g.fill();
    if (window.LOGO) g.drawImage(window.LOGO, 30, 62, 54, 54);
    g.textBaseline = 'middle'; g.textAlign = 'left';
    g.fillStyle = '#1F1B16'; g.font = '600 34px Inter'; g.fillText('Publicar habitación', 98, 90);
    g.fillStyle = '#8a7f74'; g.font = '600 21px Inter'; g.fillText('¿QUIÉN PUBLICA?', 34, 165);
    const opt = (y, txt, on) => { g.fillStyle = on > .5 ? '#FBEDE6' : '#F3EBDF'; rr(g, 30, y, pw - 60, 80, 20); g.fill(); if (on > 0) { g.save(); g.globalAlpha = a * on; g.strokeStyle = '#C75B3C'; g.lineWidth = 4; rr(g, 30, y, pw - 60, 80, 20); g.stroke(); g.restore(); } g.fillStyle = '#1F1B16'; g.font = '500 28px Inter'; g.fillText(txt, 92, y + 41); g.fillStyle = on > .5 ? '#C75B3C' : '#d4c7b5'; g.beginPath(); g.arc(62, y + 40, 14, 0, 7); g.fill(); };
    opt(190, 'Soy el propietario', 0); opt(285, 'Vivo aquí (inquilino)', sel);
    g.fillStyle = '#8a7f74'; g.font = '600 21px Inter'; g.fillText('HABITACIÓN LIBRE', 34, 420);
    g.fillStyle = '#F3EBDF'; rr(g, 30, 445, pw - 60, 80, 20); g.fill();
    drawIcon(g, 'key', 72, 485, 30, '#C75B3C'); g.fillStyle = '#1F1B16'; g.font = '500 28px Inter'; g.fillText('La de Leo · 12 m²', 102, 486);
    g.fillStyle = '#8a7f74'; g.font = '600 21px Inter'; g.fillText('PRECIO AL MES', 34, 565);
    g.fillStyle = pr > .5 ? '#FBEDE6' : '#F3EBDF'; rr(g, 30, 590, pw - 60, 80, 20); g.fill();
    if (pr > 0) { g.save(); g.globalAlpha = a * pr; g.strokeStyle = '#C75B3C'; g.lineWidth = 4; rr(g, 30, 590, pw - 60, 80, 20); g.stroke(); g.restore(); }
    drawIcon(g, 'euro', 72, 630, 30, '#C75B3C'); g.fillStyle = '#1F1B16'; g.font = '600 32px Inter'; g.globalAlpha = a * (.35 + .65 * pr); g.fillText(pr > .3 ? '330 € al mes' : '— €', 102, 631); g.globalAlpha = a;
    g.fillStyle = pub > .5 ? '#6B7A4F' : '#C75B3C'; rr(g, 30, 730, pw - 60, 96, 48); g.fill();
    g.fillStyle = '#fff'; g.font = '700 34px Inter'; g.textAlign = 'center'; g.fillText(pub > .5 ? 'Publicada' : 'Publicar', pw / 2 + (pub > .5 ? 22 : 0), 779);
    if (pub > .5) drawIcon(g, 'check', pw / 2 - 100, 779, 34, '#fff');
    // dedo
    const taps = [[pw / 2, 325, c('vives', 1, -.05)], [pw / 2, 630, c('precio', 1, -.05)], [pw / 2, 778, c('publicas', 1, 0)]];
    taps.forEach(([x, y, at]) => {
      const fa = P(t, at - .35, .2) * (1 - P(t, at + .3, .2));
      if (fa <= 0) return;
      const press = 1 - Math.abs(clamp((t - at) / .15, -1, 1));
      g.globalAlpha = a * fa; g.fillStyle = 'rgba(31,27,22,.22)'; g.beginPath(); g.arc(x, y, 38 + press * 14, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.arc(x, y, 22, 0, 7); g.fill();
    });
    g.restore();
    const ok = P(t, c('publicas', 1, .25), .3);
    if (ok > 0) card(g, 310, 1595, 'Sin ser el propietario', { icon: 'check', a: ok, s: .8 + back(ok) * .2, fs: 36, bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
  },
});
// 4 · fichas de los que vivís
const PROF = [
  { p: 'carla', name: 'Carla, 23', color: '#9A6FB0', rows: [['grad', 'Estudia Enfermería', 'estudiáis'], ['sun', 'Turnos de mañana', 'horarios'], ['nocig', 'No fuma', 'fumáis'], ['paw', 'Tiene un perro', 'mascota']] },
  { p: 'ivan', name: 'Iván, 27', color: '#3D5A80', rows: [['brief', 'Trabaja: programador', 'estudiáis'], ['clock', 'Teletrabaja de 9 a 17', 'horarios'], ['cig', 'Fuma en el balcón', 'fumáis'], ['heart', 'Le encantan los perros', 'mascota']] },
  { p: 'tu', name: 'Tú, 24', color: '#D4A24C', rows: [['grad', 'Estudia Magisterio', 'estudiáis'], ['moon', 'En casa por las tardes', 'horarios'], ['nocig', 'No fuma', 'fumáis'], ['heart', 'Le encantan los perros', 'mascota']] },
];
const SLOT = [660, 975, 1290];
function drawProfiles(g, t, { cue = null, a = 1 } = {}) {
  PROF.forEach((pr, i) => {
    const hp = toScreen(wpos(DH.ppl[pr.p].userData.head, 0, .1, 0), DH.cam);
    const ca = (cue ? P(t, cue('fichas', 1, -.2 + i * .14), .35) : 1) * a;
    if (ca <= 0) return;
    const x = 520, y = SLOT[i];
    g.save(); g.globalAlpha = ca; g.strokeStyle = pr.color; g.lineWidth = 4; g.setLineDash([2, 10]); g.lineCap = 'round';
    g.beginPath(); g.moveTo(hp.x + 26, hp.y); g.lineTo(x - 8, y); g.stroke(); g.restore();
    g.fillStyle = pr.color; g.globalAlpha = ca; g.beginPath(); g.arc(hp.x + 20, hp.y, 9, 0, 7); g.fill(); g.globalAlpha = 1;
    const rows = pr.rows.map(([icon, text, w]) => ({ icon, text, a: cue ? P(t, cue(w, 1, -.15 + i * .1), .3) : 1 }));
    profileCard(g, x, y, { name: pr.name, color: pr.color, rows, a: ca, s: .9 + back(ca) * .1, w: 450 });
  });
}
SC.push({
  id: 'fichas', pre: .15, post: .45, scene: DH.s,
  sfx: [{ at: ['anuncio', 1, -.1], k: 'whoosh', v: .5 }, { at: ['fichas', 1, -.2], k: 'pop' }, { at: ['edad', 1, -.1], k: 'tap' }, { at: ['estudiáis', 1, -.1], k: 'tap' }, { at: ['horarios', 1, -.1], k: 'tap' }, { at: ['fumáis', 1, -.1], k: 'tap' }, { at: ['mascota', 1, -.1], k: 'tap' }],
  update(t, c) {
    const T = 20 + t, k = eio(P(t, 0, 1.8));
    camAt(DH.cam, mix3(MOV1.p, PLAN.p, k), mix3(MOV1.l, PLAN.l, k));
    DH.roof.visible = false;
    DH.animate(T, { free: 1, noBoxes: true, phone: 1 - P(t, .3, .5) });
    return DH.cam;
  },
  overlay(g, t, c) {
    // anuncio en la habitación libre
    const fp = toScreen(wpos(DH.house, 1.4, 1.3, -2.85), DH.cam);
    const aa = P(t, c('anuncio', 1, -.15), .3) * (1 - P(t, c('fichas', 1, -.35), .3));
    card(g, fp.x, Math.max(fp.y, 640), 'Habitación libre · 330 €', { icon: 'key', a: aa, s: .8 + back(aa) * .2, fs: 36, sub: 'Publicada por una inquilina' });
    drawProfiles(g, t, { cue: c });
  },
});
// 5 · compatibilidad: Bea llega y encaja
SC.push({
  id: 'match', pre: .15, post: .8, scene: DH.s,
  sfx: [{ at: ['busca', 1, -.1], k: 'whoosh', v: .5 }, { at: ['compatibilidad', 1, -.1], k: 'ding', v: .7 }, { at: ['escriben', 1, -.1], k: 'pop' }, { at: ['encajan', 1, 0], k: 'ding', v: .6 }],
  update(t, c) {
    const T = 30 + t, k = eio(P(t, .2, 2.0));
    camAt(DH.cam, mix3(PLAN.p, [4.8, 9.6, 3.2], k), mix3(PLAN.l, [.9, 0, -1.3], k));
    DH.roof.visible = false;
    DH.animate(T, { free: 1 - P(t, c('encajan', 1, 0), .5), noBoxes: true, phone: 0, bea: P(t, c('busca', 1, -.3), 3.0), wave: eio(P(t, c('encajan', 1, -.1), .5)) });
    return DH.cam;
  },
  overlay(g, t, c) {
    drawProfiles(g, t, { a: 1 - P(t, .1, .35) });
    const bp = toScreen(wpos(DH.ppl.bea.userData.head, 0, .55, 0), DH.cam);
    const ra = P(t, c('compatibilidad', 1, -.15), .3);
    if (ra > 0) {
      ring(g, clamp(bp.x, 200, 860), Math.max(bp.y - 70, 640), 91, { a: ra, s: .7 + back(ra) * .3, r: 70, k: eo(P(t, c('compatibilidad', 1, 0), 1.0)) });
      const la = P(t, c('vosotros', 1, -.1), .25);
      card(g, clamp(bp.x, 200, 860), Math.max(bp.y - 70, 640) + 140, 'Bea, 23 · con vosotros', { a: la, s: .85 + back(la) * .15, fs: 32 });
    }
    // mensaje que llega
    const ma = P(t, c('escriben', 1, -.15), .3);
    if (ma > 0) {
      g.save(); g.globalAlpha = ma; g.translate(120, 1360 + (1 - eo(ma)) * 40);
      g.shadowColor = 'rgba(80,50,20,.25)'; g.shadowBlur = 30; g.shadowOffsetY = 10; g.fillStyle = '#FFFDF9'; rr(g, 0, 0, 760, 180, 34); g.fill(); g.shadowColor = 'transparent';
      g.fillStyle = '#C75B3C'; g.beginPath(); g.arc(70, 90, 40, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 34px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('B', 70, 92);
      g.textAlign = 'left'; g.fillStyle = '#8a7f74'; g.font = '600 22px Inter'; g.fillText('NUEVO MENSAJE · BEA', 135, 52);
      g.fillStyle = '#1F1B16'; g.font = '500 32px Inter'; g.fillText('¡Hola! Me encanta vuestro piso.', 135, 100); g.fillText('¿Sigue libre la habitación?', 135, 142);
      g.restore();
    }
    const ea = P(t, c('encajan', 1, -.05), .3);
    if (ea > 0) card(g, W / 2 + 120, 1270, 'Encaja con vosotros', { icon: 'check', a: ea, s: .8 + back(ea) * .2, fs: 36, bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
  },
});
// 6 · cierre
SC.push({
  id: 'cta', pre: .2, post: 1.6, scene: DH.s, merge: [['Vive', 'es', 'vive-conmigo.es']], noMark: true,
  sfx: [{ at: ['Vive', 1, 0], k: 'pop' }, { at: ['tocado', 1, -.2], k: 'whoosh', v: .5 }, { at: ['Comenta', 1, 0], k: 'ding', v: .6 }],
  update(t, c) {
    const T = 40 + t, k = eio(P(t, 0, 2.2));
    camAt(DH.cam, mix3([4.8, 9.6, 3.2], [9, 19, 12], k), mix3([.9, 0, -1.3], [2.4, -3.2, 2.5], k));
    DH.roof.visible = false;
    DH.animate(T, { wave: eio(P(t, .3, .5)), noBoxes: true, phone: 0, bea: 1 });
    return DH.cam;
  },
  overlay(g, t, c) {
    const cb = g.createLinearGradient(0, 160, 0, 520); cb.addColorStop(0, 'rgba(250,244,236,.9)'); cb.addColorStop(.7, 'rgba(250,244,236,.8)'); cb.addColorStop(1, 'rgba(250,244,236,0)');
    g.fillStyle = cb; g.globalAlpha = P(t, .2, .6); g.fillRect(0, 160, W, 360); g.globalAlpha = 1;
    const a = P(t, .35, .45);
    g.save(); g.globalAlpha = a;
    const y0 = 1010 + (1 - eo(a)) * 60;
    g.shadowColor = 'rgba(60,30,10,.22)'; g.shadowBlur = 40; g.shadowOffsetY = 12;
    g.fillStyle = 'rgba(255,253,249,.98)'; rr(g, 90, y0, W - 180, 520, 44); g.fill(); g.shadowColor = 'transparent';
    if (window.LOGO) g.drawImage(window.LOGO, W / 2 - 55, y0 + 40, 110, 110);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1F1B16'; g.font = '500 64px Fraunces';
    g.fillText('Busca por las personas,', W / 2, y0 + 245);
    g.fillStyle = '#C75B3C'; g.font = 'italic 400 64px Fraunces'; g.fillText('no por las paredes.', W / 2, y0 + 320);
    const u = P(t, c('Vive', 1, -.05), .3);
    g.save(); g.translate(W / 2, y0 + 420); g.scale(.85 + back(u) * .15, .85 + back(u) * .15); g.globalAlpha = a * u;
    g.fillStyle = '#1F1B16'; rr(g, -250, -46, 500, 92, 46); g.fill();
    g.fillStyle = '#FAF7F2'; g.font = '600 44px Inter'; g.textBaseline = 'middle'; g.fillText('vive-conmigo.es', 0, 2);
    g.restore(); g.restore();
    const gr = P(t, c('gratis', 1, -.05), .3);
    if (gr > 0) card(g, W / 2 + 300, 1040, 'Gratis', { a: gr, s: .7 + back(gr) * .3, fs: 36, bg: '#6B7A4F', fg: '#fff' });
    const q = P(t, c('tocado', 1, -.25), .3);
    if (q > 0) {
      g.save(); g.globalAlpha = q; g.translate(W / 2, 770); g.scale(.8 + back(q) * .2, .8 + back(q) * .2);
      g.shadowColor = 'rgba(80,50,20,.25)'; g.shadowBlur = 30; g.shadowOffsetY = 10; g.fillStyle = '#FFFDF9'; rr(g, -430, -115, 860, 230, 36); g.fill(); g.shadowColor = 'transparent';
      g.fillStyle = '#1F1B16'; g.font = '600 44px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('¿Te ha tocado buscar compi?', 0, -45);
      [['Sí, y fue un lío', '#C75B3C', -200], ['Todavía no', '#6B7A4F', 200]].forEach(([s, col, dx]) => {
        g.fillStyle = col; rr(g, dx - 185, 10, 370, 76, 38); g.fill();
        g.fillStyle = '#fff'; g.font = '700 32px Inter'; g.fillText(s, dx, 50);
      });
      const cm = P(t, c('Comenta', 1, -.1), .25);
      if (cm > 0) { g.globalAlpha = q * cm; g.fillStyle = '#C75B3C'; rr(g, 230, -160, 200, 60, 30); g.fill(); g.fillStyle = '#fff'; g.font = '700 28px Inter'; g.fillText('Comenta', 330, -129); }
      g.restore();
    }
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
  const fin = 1 - P(t, 0, .18); if (i > 0 && fin > 0 && S.scene !== SC[i - 1].scene) { ctx.fillStyle = `rgba(250,244,236,${fin})`; ctx.fillRect(0, 0, W, H); }
  captions(ctx, sc, t, { y: 330, fs: 62, light: true });
  if (!S.noMark) { ctx.save(); ctx.font = '600 28px Inter'; ctx.letterSpacing = '3px'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(31,27,22,.35)'; ctx.fillText('@VIVECONMIGOAPP', W / 2, 1660); ctx.restore(); }
};
window.frame = (T, q = .92) => { window.render(T); return document.getElementById('out').toDataURL('image/jpeg', q); };
window.READY = true;
