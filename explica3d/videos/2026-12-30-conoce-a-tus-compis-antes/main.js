import { THREE, W, H, renderer, ctx, clamp, lerp, eio, eo, back, P, mat, mesh, box, cyl, sphere,
  person, pose, wpos, toScreen, rr, card, drawIcon, ring, buildTimeline, cueFn, captions, profileCard } from '../../engine.js';
import { loadImages, laptop3d, cursor3d, tapWave, lensW, mark } from '../../web.js';

// Explica la web: QUÉ ES VIVE CONMIGO. Pisos compartidos donde conoces a tus compañeros ANTES de entrar a vivir, no al revés.
// Formato: MAQUETA nueva (piso con tejado a dos aguas que sale volando, 3 compis en sus cuartos y un cuarto libre) + PORTÁTIL
// en un escritorio azul cielo con la portada real (30/12) y /buscar → ficha de un piso de muestra (capturas del 26/12) en movimiento.
// Capturas sin sesión; el buscador de la portada desenfocado (nombres de ciudad); el % y los perfiles van dibujados (ilustrativos).
const TIMING = window.TIMING, GUION = window.GUION;
renderer.toneMappingExposure = 1.05;
await Promise.all(['500 30px Inter', '600 46px Inter', '400 30px Inter', '500 56px Fraunces', 'italic 400 44px Fraunces', '600 56px Fraunces', '600 50px Fraunces'].map((f) => document.fonts.load(f)));
const I1 = await loadImages('assets/web/2026-12-30/', ['escritorio-portada']);
const I2 = await loadImages('assets/web/2026-12-26/', ['escritorio-buscar', 'escritorio-piso']);
const PORT = I1['escritorio-portada'], BUS = I2['escritorio-buscar'], PISO = I2['escritorio-piso'];
const BG = 0xf4eee2;
const camAt = (cam, p, l) => { cam.position.set(...p); cam.lookAt(...l); };
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const tapK = (t, at) => 1 - Math.abs(clamp((t - at) / .16, -1, 1));
const walkPose = (p, t, w, o = {}) => pose(p, { llx: Math.sin(t * 9) * .45 * w, rlx: -Math.sin(t * 9) * .45 * w, lax: -Math.sin(t * 9) * .3 * w, rax: Math.sin(t * 9) * .3 * w, bob: Math.abs(Math.sin(t * 9)) * .02 * w + Math.sin(t * 2) * .006 * (1 - w), ...o });
const wave = (t, ph = 0) => ({ rax: -2.5 + Math.sin(t * 9 + ph) * .1, raz: .45 + Math.sin(t * 9 + ph) * .28, rex: -.1 });
const pill = (g, a, txt, y = 1717) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = '600 25px Inter'; const w = g.measureText(txt).width + 44; g.fillStyle = 'rgba(31,27,22,.82)'; rr(g, W / 2 - w / 2, y - 25, w, 48, 24); g.fill(); g.fillStyle = '#FAF7F2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, y); g.restore(); };
function stamp(g, x, y, txt, a, rot = -.12, col = '#C75B3C', fs = 50) {
  if (a <= 0) return; g.save(); g.globalAlpha = clamp(a * 2); g.translate(x, y); g.rotate(rot); const s = lerp(1.6, 1, eo(a)); g.scale(s, s);
  g.font = `600 ${fs}px Fraunces`; const w = g.measureText(txt).width + 56;
  g.fillStyle = 'rgba(255,253,249,.94)'; rr(g, -w / 2, -fs * .84, w, fs * 1.68, 16); g.fill();
  g.strokeStyle = col; g.lineWidth = 6; rr(g, -w / 2, -fs * .84, w, fs * 1.68, 16); g.stroke();
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 4); g.restore();
}
// tarjeta-paso numerada (1 / 2) que puede cambiar de sitio
function stepCard(g, x, y, n, txt, a, col) {
  if (a <= 0) return; g.save(); g.globalAlpha = clamp(a * 1.5); g.translate(x, y); const s = .85 + back(a) * .15; g.scale(s, s);
  g.font = '600 40px Inter'; const w = g.measureText(txt).width + 150, h = 96;
  g.shadowColor = 'rgba(80,50,20,.25)'; g.shadowBlur = 30; g.shadowOffsetY = 10; g.fillStyle = 'rgba(255,253,249,.98)'; rr(g, -w / 2, -h / 2, w, h, 30); g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = col; g.beginPath(); g.arc(-w / 2 + 52, 0, 30, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.font = '600 36px Fraunces'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), -w / 2 + 52, 2);
  g.fillStyle = '#1F1B16'; g.font = '600 40px Inter'; g.textAlign = 'left'; g.fillText(txt, -w / 2 + 100, 2); g.restore();
}
function bubbleQ(g, x, y, a) { if (a <= 0) return; g.save(); g.globalAlpha = clamp(a * 2); g.translate(x, y); const s = back(a); g.scale(s, s); g.fillStyle = '#FFFDF9'; g.shadowColor = 'rgba(80,50,20,.25)'; g.shadowBlur = 20; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill(); g.beginPath(); g.moveTo(-14, 36); g.lineTo(0, 64); g.lineTo(14, 36); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = '#C75B3C'; g.font = '600 58px Fraunces'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, 4); g.restore(); }

// reparto nuevo
const NEREA = { skin: 0xf2c9a8, shirt: 0x9a6fb0, pants: 0x34405a, hair: 'long', hc: 0x2a1a12 };
const BRUNO = { skin: 0xd9a07a, shirt: 0x3d5a80, pants: 0x5a4a3a, hair: 'curly', hc: 0x2b1d14, beard: true };
const AITANA = { skin: 0x8d5a3c, shirt: 0xd4a24c, pants: 0x2b3140, hair: 'bob', hc: 0x151010 };
const TU = { skin: 0xe8b896, shirt: 0xc75b3c, pants: 0x3a3f4b, hair: 'short', hc: 0x6b4226 };

// ════════ la maqueta: 3 cuartos a la izquierda, cuarto al fondo derecha, salón delante; tejado a dos aguas que sale volando ════════
const DH = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(BG); s.fog = new THREE.Fog(BG, 34, 66);
  const ground = mesh(new THREE.PlaneGeometry(120, 120), mat(0xe9e3cf), 0, -.21, 0, false); ground.rotation.x = -Math.PI / 2; s.add(ground);
  box(s, 1.2, .03, 3.4, 0xf1e6d2, 1.55, -.19, 5.9, { cast: false });
  const lawn = mesh(new THREE.PlaneGeometry(9, 3), mat(0xb9cf94), .2, -.2, 6.0, false); lawn.rotation.x = -Math.PI / 2; s.add(lawn);
  const house = new THREE.Group(); s.add(house);
  const wallC = 0xfffaf1, cut = 0x6b7a4f, wh = 1.15;
  box(house, 5.0, .2, 8.4, 0xe2d6c2, 0, -.1, 0);
  box(house, 2.7, .02, 8.0, 0xd9b48c, -1.0, .01, 0, { cast: false });
  box(house, 1.9, .02, 8.0, 0xeee4d2, 1.35, .01, 0, { cast: false });
  const wall = (w, d, x, z) => { box(house, w, wh, d, wallC, x, wh / 2, z); box(house, w + .002, .03, d + .002, cut, x, wh + .015, z, { cast: false }); };
  wall(5.0, .14, 0, -4.13); wall(.14, 8.4, -2.43, 0); wall(.14, 8.4, 2.43, 0);
  wall(3.6, .14, -.7, 4.13); wall(.4, .14, 2.23, 4.13);
  wall(2.7, .1, -1.0, -1.35); wall(2.7, .1, -1.0, 1.35);
  [-2.75, 0, 2.75].forEach((z) => { wall(.1, .95, .38, z - .85); wall(.1, .95, .38, z + .85); });
  wall(1.3, .1, 1.77, -1.6);
  const door = new THREE.Group(); door.position.set(1.1, 0, 4.13); house.add(door); box(door, .9, 1.05, .06, 0xd4a24c, .45, .525, 0); sphere(door, .04, 0x6b4a32, .8, .55, .05, 0);
  const bed = (x, z, col, ry = 0) => { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; house.add(b); box(b, 1.0, .3, 1.7, 0xeee6da, 0, .15, 0); if (col) box(b, 1.02, .08, 1.3, col, 0, .33, .2); box(b, .7, .1, .3, 0xffffff, 0, .34, -.62); box(b, 1.0, .5, .08, 0x8a6446, 0, .25, -.86); return b; };
  bed(-1.8, -3.0, 0x9a6fb0); bed(-1.8, -.25, 0x3d5a80); bed(1.75, -3.1, 0xd4a24c); bed(-1.8, 2.5, null);
  const glow = (x, z, w, d) => { const m = mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: 0xffd9a8, transparent: true, opacity: 0, depthWrite: false }), x, .04, z, false); m.rotation.x = -Math.PI / 2; house.add(m); return m; };
  const freeGlow = glow(-1.0, 2.75, 2.6, 2.6);
  // detalles de cada cuarto
  box(house, .7, .05, .4, 0xa07850, -.45, .7, -3.7); box(house, .3, .2, .02, 0x2a2622, -.45, .83, -3.8); // escritorio Nerea
  const guitar = new THREE.Group(); guitar.position.set(-.3, 0, -.6); guitar.rotation.z = .25; house.add(guitar); sphere(guitar, .16, 0xc9853c, 0, .2, 0, 1).scale.set(1, 1.2, .4); box(guitar, .05, .55, .03, 0x5b3d28, 0, .55, 0); // guitarra Bruno
  const easel = new THREE.Group(); easel.position.set(.95, 0, -3.6); house.add(easel); box(easel, .5, .4, .03, 0xfffaf0, 0, .75, 0); box(easel, .4, .3, .01, 0x6f9a8d, 0, .76, .02); box(easel, .03, .8, .03, 0x8a6446, -.18, .4, -.05); box(easel, .03, .8, .03, 0x8a6446, .18, .4, -.05); // caballete Aitana
  box(house, 1.1, .01, .8, 0xe8d3b2, -1.2, .02, 3.1, { cast: false });
  // salón: sofá mostaza, mesa alargada con 4 sillas, alfombra verde
  const sofa = new THREE.Group(); sofa.position.set(2.0, 0, 2.7); sofa.rotation.y = -Math.PI / 2; house.add(sofa);
  box(sofa, 1.6, .36, .7, 0xd4a24c, 0, .18, 0); box(sofa, 1.6, .42, .16, 0xd4a24c, 0, .5, -.28);
  box(house, 1.3, .015, 1.6, 0xb9cf94, 1.25, .02, 2.7, { cast: false });
  const tb = new THREE.Group(); tb.position.set(1.4, 0, .3); house.add(tb); box(tb, .7, .05, 1.2, 0xc9a27a, 0, .72, 0); [[-.3, -.5], [.3, -.5], [-.3, .5], [.3, .5]].forEach(([a, b]) => box(tb, .05, .7, .05, 0x6b4a32, a, .36, b));
  [[-.5, -.3], [-.5, .3], [.5, -.3], [.5, .3]].forEach(([x, z]) => box(tb, .26, .04, .26, 0x6f9a8d, x, .44, z));
  const plant = (x, z, sc = 1) => { const pot = new THREE.Group(); pot.position.set(x, 0, z); pot.scale.setScalar(sc); house.add(pot); cyl(pot, .16, .12, .3, 0xc75b3c, 0, .15, 0, 8); for (let i = 0; i < 6; i++) { const lf = sphere(pot, .17, [0x5a8a4f, 0x6b8f4f][i % 2], Math.cos(i) * .1, .45 + (i % 3) * .12, Math.sin(i * 2) * .1, 0); lf.scale.set(.7, 1.2, .7); } return pot; };
  plant(2.1, 3.75, .8); plant(2.1, -.9, .7); plant(-.2, -2.0, .6);
  // tejado a dos aguas (cumbrera a lo largo de z)
  const roof = new THREE.Group(); roof.position.y = wh; house.add(roof);
  const sl = 0.52; [-1, 1].forEach((sd) => { const m = box(roof, 2.95, .14, 8.9, 0xc75b3c, sd * 1.27, .72, 0); m.rotation.z = -sd * sl; });
  box(roof, .2, .2, 8.95, 0xa94a30, 0, 1.4, 0);
  [[5.0, .14, 0, -4.13], [5.0, .14, 0, 4.13], [.14, 8.4, -2.43, 0], [.14, 8.4, 2.43, 0]].forEach(([w, d, x, z]) => box(roof, w, .34, d, 0xfffaf1, x, -.16, z));
  const gab = new THREE.Shape(); gab.moveTo(-2.5, 0); gab.lineTo(2.5, 0); gab.lineTo(0, 1.38); gab.closePath();
  [-4.18, 4.18].forEach((z) => { const gm = new THREE.Mesh(new THREE.ShapeGeometry(gab), mat(0xfffaf1, { side: THREE.DoubleSide })); gm.position.z = z; roof.add(gm); });
  const tree = (x, z, sc) => { const g = new THREE.Group(); g.position.set(x, -.2, z); g.scale.setScalar(sc); s.add(g); cyl(g, .12, .16, .8, 0x8a6446, 0, .4, 0, 7); sphere(g, .62, 0x7d9f5f, 0, 1.15, 0, 0); sphere(g, .45, 0x6b8f4f, .25, 1.55, .1, 0); return g; };
  const trees = [tree(-3.8, 6.2, 1.0), tree(4.5, 5.8, 1.1), tree(4.2, -2.6, 1.2), tree(-4.3, -1.5, 1.0)];
  const mk = (o, x, z, ry) => { const p = person(o); p.position.set(x, 0, z); p.rotation.y = ry; house.add(p); return p; };
  const nerea = mk(NEREA, -1.0, -2.3, .5), bruno = mk(BRUNO, -.9, .45, .8), aitana = mk(AITANA, 1.3, -2.3, -.6);
  const book = box(nerea.userData.L.hand, .16, .2, .04, 0x6f9a8d, 0, -.05, .06);
  const tu = person(TU); s.add(tu);
  const suit = new THREE.Group(); s.add(suit); box(suit, .36, .5, .2, 0x6b7a4f, 0, .27, 0); box(suit, .2, .03, .03, 0x222, 0, .58, 0);
  s.add(new THREE.HemisphereLight(0xfffaf2, 0xd8c0a4, 1.45));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.5); sun.position.set(-6, 11, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -9, right: 10, top: 11, bottom: -9, near: 1, far: 45 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
  const cam = new THREE.PerspectiveCamera(38, W / H, .1, 200);
  const PEOPLE = [nerea, bruno, aitana];
  function state(t, o = {}) {
    const st = (Math.sin(t * 1.6) + 1) / 2;
    const r = eio(o.roof || 0); roof.visible = r < .99; roof.position.set(-r * 3, wh + .32 + r * 9, -r * 2); roof.rotation.set(-r * .6, 0, r * .5);
    if (o.wave) { PEOPLE.forEach((p, i) => { pose(p, wave(t, i)); }); nerea.rotation.y = lerp(.5, 2.2, o.wave); bruno.rotation.y = lerp(.8, 2.0, o.wave); aitana.rotation.y = lerp(-.6, -2.4 + Math.PI * 2 - Math.PI * 2, o.wave); book.visible = false; }
    else {
      pose(nerea, { lax: -1.0 - st * .1, lex: -.9, rax: -.1, hx: .3 + st * .05 }); nerea.rotation.y = .5; book.visible = true;
      pose(bruno, { rax: -.4 - st * .2, rex: -.6, lax: -.2, hy: Math.sin(t * 1.3) * .2 }); bruno.rotation.y = .8;
      pose(aitana, { rax: -1.2 + Math.sin(t * 3) * .15, rex: -.5, hy: Math.sin(t) * .15 }); aitana.rotation.y = -.6;
    }
    freeGlow.material.opacity = (o.free ?? 0) * (.45 + .2 * Math.sin(t * 5));
    door.rotation.y = -eio(o.door || 0) * 1.4;
    const v = o.tu; tu.visible = !!v; suit.visible = !!v;
    if (v) { tu.position.set(v.x, 0, v.z); tu.rotation.y = v.ry; walkPose(tu, t, v.walk || 0, v.pose || {}); suit.position.set(v.x + .38 * Math.cos(v.ry), 0, v.z - .38 * Math.sin(v.ry)); suit.rotation.y = v.ry; }
    trees.forEach((tr, i) => { tr.rotation.z = Math.sin(t * 1.2 + i) * .03; });
  }
  return { s, cam, house, state, nerea, bruno, aitana, PEOPLE, tu };
})();
const PLAN = { p: [3.4, 19.5, 7.6], l: [2.0, 0, -.4] };
const HERO = (t) => ({ p: [Math.sin(.6 - t * .04) * 11, 11.5, Math.cos(.6 - t * .04) * 11], l: [-.2, .2, -.3] });
const headP = (p) => toScreen(wpos(p.userData.head, 0, .1, 0), DH.cam);

// ════════ el escritorio con el portátil (pared azul cielo, ventana con sol, estantería) ════════
const LP = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xe6f0f2);
  const fl = mesh(new THREE.PlaneGeometry(40, 30), mat(0xd9c3a0), 0, 0, 4, false); fl.rotation.x = -Math.PI / 2; s.add(fl);
  box(s, 26, 12, .2, 0xe3eef0, 0, 6, -3.4); box(s, 26, .8, .06, 0xc9dbe0, 0, .4, -3.27, { cast: false });
  // ventana con cielo y sol
  box(s, 2.6, 2.0, .08, 0xffffff, -3.0, 6.4, -3.28); const sky = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.7), new THREE.MeshBasicMaterial({ color: 0xbfe0ee })); sky.position.set(-3.0, 6.4, -3.22); s.add(sky);
  const sunD = new THREE.Mesh(new THREE.CircleGeometry(.28, 24), new THREE.MeshBasicMaterial({ color: 0xffe08a })); sunD.position.set(-2.4, 6.85, -3.21); s.add(sunD);
  box(s, .06, 1.7, .04, 0xffffff, -3.0, 6.4, -3.2); box(s, 2.3, .06, .04, 0xffffff, -3.0, 6.4, -3.2);
  // estantería
  box(s, 3.0, .1, .5, 0xa07850, 3.2, 5.3, -3.1);
  [0xc75b3c, 0xd4a24c, 0x6f9a8d, 0x9a6fb0, 0x3d5a80].forEach((c, i) => box(s, .2, .55 + (i % 2) * .1, .36, c, 2.2 + i * .25, 5.63 + (i % 2) * .05, -3.05));
  const sp = new THREE.Group(); sp.position.set(4.1, 5.35, -3.05); s.add(sp); cyl(sp, .2, .16, .3, 0xc75b3c, 0, .15, 0, 10); for (let i = 0; i < 6; i++) { const lf = sphere(sp, .15, 0x5a8a4f, Math.cos(i * 2) * .14, .35 + (i % 2) * .1, Math.sin(i * 2) * .1, 0); lf.scale.set(.7, 1.2, .7); }
  // casita de cartón en la estantería (guiño a la maqueta)
  const hs = new THREE.Group(); hs.position.set(3.4, 6.5, -3.1); s.add(hs); box(hs, .6, .45, .4, 0xfffaf1, 0, 0, 0); const r1 = box(hs, .42, .05, .48, 0xc75b3c, -.15, .3, 0); r1.rotation.z = .6; const r2 = box(hs, .42, .05, .48, 0xc75b3c, .15, .3, 0); r2.rotation.z = -.6;
  // mesa
  box(s, 8, .16, 3.8, 0xf6ead6, 0, 2.0, -.6); [[-3.7, -2.2], [3.7, -2.2], [-3.7, 1.0], [3.7, 1.0]].forEach(([x, z]) => box(s, .14, 2.0, .14, 0xa07850, x, 1.0, z));
  const lp = laptop3d(s, { body: 0xd6d9dc }); lp.g.position.set(0, 2.08, -.4);
  const cur = cursor3d(lp, { size: .1 });
  // llaves y taza
  const mug = new THREE.Group(); mug.position.set(2.9, 2.08, .1); s.add(mug); cyl(mug, .2, .18, .4, 0xd4a24c, 0, .2, 0, 14);
  const keys = new THREE.Group(); keys.position.set(-2.6, 2.1, .3); s.add(keys); const kr = new THREE.Mesh(new THREE.TorusGeometry(.12, .025, 6, 14), mat(0xc9a227)); kr.rotation.x = Math.PI / 2; keys.add(kr); box(keys, .35, .02, .07, 0xc9a227, .25, 0, 0); box(keys, .14, .03, .14, 0x6f9a8d, -.05, 0, .2);
  const pot = new THREE.Group(); pot.position.set(-3.1, 2.08, -1.6); s.add(pot); cyl(pot, .26, .2, .4, 0x6f9a8d, 0, .2, 0, 10); for (let i = 0; i < 7; i++) { const lf = sphere(pot, .2, [0x5a8a4f, 0x6b8f4f][i % 2], Math.cos(i * 2) * .18, .55 + (i % 3) * .14, Math.sin(i * 2) * .12, 0); lf.scale.set(.7, 1.3, .7); }
  s.add(new THREE.HemisphereLight(0xfffaf2, 0xe0c9ac, 1.5));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.2); sun.position.set(-5, 10, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 9, bottom: -5, near: 1, far: 40 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
  const cam = new THREE.PerspectiveCamera(36, W / H, .1, 100);
  function state(t) { cur.at(0, 0, 0, 0); sunD.scale.setScalar(1 + Math.sin(t * 2) * .05); }
  return { s, cam, lp, cur, state };
})();
const WIDE = { p: [-4.2, 5.8, 8.8], l: [0, 3.3, -1.2] };
const SCREEN = () => LP.lp.scrCam(640, 400, 1330);
const ctr = (r) => [r[0] + r[2] / 2, r[1] + r[3] / 2];
function markScreen(g, [x, y, w, h], k, col = '#C75B3C') { if (k <= 0) return; const a = LP.lp.screen(LP.cam, x, y), b = LP.lp.screen(LP.cam, x + w, y + h), m = 8 + (1 - eo(k)) * 30; g.save(); g.globalAlpha = clamp(k * 2); g.strokeStyle = col; g.lineWidth = 8; const hh = b.y - a.y + m * 2; rr(g, a.x - m, a.y - m, b.x - a.x + m * 2, hh, Math.min(hh / 2, 40)); g.stroke(); g.restore(); }
// coords (px CSS, capturas de escritorio de 1280 de ancho)
const PO = { tuyos: [556, 322, 464, 104], sub: [320, 452, 640, 92], antes: [207, 663, 217, 20], gratis: [909, 663, 164, 20], ej: [128, 800, 1024, 160], ejLbl: [1040, 754, 112, 20] };
const BU = { card4: [374, 1150, 276, 208] };
const PI = { tab: [32, 778, 136, 32], comp: [73, 1761, 706, 98], cards: [72, 1986, 706, 540] };
const S_BUS = 560, S_PISO = 1720;

const SC = [];
// 1 · gancho: la maqueta con el tejado puesto; «1 · Firmas el piso» y «2 · Descubres con quién vives»
SC.push({
  id: 'hook', markY: 1850, pre: .1, post: .35, scene: DH.s,
  sfx: [{ at: .05, k: 'whoosh', v: .5 }, { at: ['firmas', 1, 0], k: 'tap' }, { at: ['firmas', 1, .3], k: 'pop' }, { at: ['descubres', 1, 0], k: 'pop' }, { at: ['quién', 1, 0], k: 'pop', v: .8 }, { at: ['vives', 1, .2], k: 'ding', v: .6 }],
  update(t, c) {
    const k = eio(P(t, 0, 3.2));
    camAt(DH.cam, mix3([8.5, 8.0, 19.5], [6.0, 12.0, 17.0], k), mix3([.4, .3, .5], [0, -.6, -.8], k));
    const w = P(t, 0, 1.4);
    DH.state(t, { tu: { x: 1.55, z: lerp(8.2, 6.0, eio(w)), ry: Math.PI, walk: w < 1 ? 1 : 0 } });
    return DH.cam;
  },
  overlay(g, t, c) {
    const f = c('firmas', 1, -.05), d = c('descubres', 1, -.05);
    stepCard(g, W / 2, 1390, 1, 'Firmas el piso', P(t, f, .3), '#6B7A4F');
    stamp(g, W / 2 + 250, 1345, 'Firmado', P(t, f + .3, .25), -.18, '#6B7A4F', 34);
    stepCard(g, W / 2, 1515, 2, 'Descubres con quién vives', P(t, d, .3), '#C75B3C');
    [[-1.0, -2.75], [-1.0, 0], [1.4, -2.85]].forEach(([x, z], i) => { const p = toScreen(wpos(DH.house, x, 3.0, z), DH.cam); bubbleQ(g, p.x, p.y, P(t, c('quién', 1, -.1 + i * .12), .3)); });
    const q = P(t, c('vives', 1, .1), .3); card(g, W / 2, 1635, '¿Y si fuera al revés?', { a: q, s: .8 + back(q) * .2, fs: 50, bg: '#C75B3C', fg: '#fff' });
  },
});
// 2 · la portada real en el portátil: «No busques solo un piso. Busca a los tuyos» + las tarjetas cambian de orden
SC.push({
  id: 'web', markY: 1850, pre: .15, post: .4, scene: LP.s,
  sfx: [{ at: .05, k: 'whoosh', v: .6 }, { at: ['vuelta', 1, 0], k: 'whoosh', v: .5 }, { at: ['compartidos', 1, 0], k: 'pop' }, { at: ['conoces', 1, 0], k: 'pop' }, { at: ['antes', 1, 0], k: 'tap' }, { at: ['vivir', 1, .2], k: 'ding', v: .5 }],
  update(t, c) {
    LP.state(t); const k1 = eio(P(t, 0, 1.1)), k2 = eio(P(t, c('conoces', 1, -.3), .8));
    const S = SCREEN(), Z = LP.lp.scrCam(640, 500, 1120);
    camAt(LP.cam, mix3(mix3(WIDE.p, S.p, k1), Z.p, k2), mix3(mix3(WIDE.l, S.l, k1), Z.l, k2));
    LP.lp.show(PORT, lerp(0, 120, eio(P(t, c('conoces', 1, -.3), .8))));
    const ta = c('antes', 1, 0), [ax, ay] = ctr(PO.antes);
    const m = eio(P(t, ta - .7, .55));
    LP.cur.at(lerp(900, ax + 30, m), lerp(560, ay + 8, m), tapK(t, ta), P(t, c('conoces', 1, 0), .3));
    return LP.cam;
  },
  overlay(g, t, c) {
    markScreen(g, PO.tuyos, P(t, c('compartidos', 1, -.15), .3) * (1 - P(t, c('conoces', 1, -.1), .3)));
    markScreen(g, PO.sub, P(t, c('conoces', 1, .1), .3) * (1 - P(t, c('antes', 1, -.2), .3)));
    const ta = c('antes', 1, 0); markScreen(g, PO.antes, P(t, ta - .1, .3), '#6B7A4F'); tapWave(g, LP.lp.screen(LP.cam, ...ctr(PO.antes)), P(t, ta, .45));
    // las dos tarjetas del gancho: entran en el orden antiguo y se cambian de sitio con «vuelta»
    const a = P(t, .15, .3), sw = eio(P(t, c('vuelta', 1, -.1), .7)), y1 = 1430, y2 = 1560;
    const arc = Math.sin(sw * Math.PI) * 120;
    stepCard(g, W / 2 - arc, lerp(y1, y2, sw), sw > .5 ? 2 : 1, 'Firmas el piso', a, '#6B7A4F');
    stepCard(g, W / 2 + arc, lerp(y2, y1, sw), sw > .5 ? 1 : 2, sw > .5 ? 'Conoces a tus compis' : 'Descubres con quién vives', a, '#C75B3C');
    pill(g, P(t, .5, .3), 'vive-conmigo.es · la portada', 1690);
  },
});
// 3 · la maqueta sin tejado: quién vive, con sus fichas (edad, estudia o trabaja, hábitos, gustos)
SC.push({
  id: 'gente', pre: .1, post: .5, scene: DH.s,
  sfx: [{ at: .05, k: 'whoosh', v: .6 }, { at: ['ves', 1, 0], k: 'whoosh', v: .6 }, { at: ['vive', 1, 0], k: 'pop' }, { at: ['edad', 1, 0], k: 'pop', v: .8 }, { at: ['estudia', 1, 0], k: 'pop', v: .8 }, { at: ['trabaja', 1, 0], k: 'pop', v: .8 }, { at: ['hábitos', 1, 0], k: 'pop', v: .8 }, { at: ['gustos', 1, 0], k: 'pop', v: .8 }],
  update(t, c) {
    const k = eio(P(t, .2, 1.8)), h = HERO(t);
    camAt(DH.cam, mix3([6.0, 12.0, 17.0], PLAN.p, k), mix3([0, -.6, -.8], PLAN.l, k));
    DH.state(10 + t, { roof: P(t, c('ves', 1, -.2), .9) });
    return DH.cam;
  },
  overlay(g, t, c) {
    const v = c('vive', 1, -.1);
    const D = [
      { p: DH.nerea, name: 'Nerea', col: '#9A6FB0', y: 700, rows: [['cake', '22 años', 'edad'], ['grad', 'Estudia Magisterio', 'estudia'], ['sun', 'Madruga', 'hábitos']] },
      { p: DH.bruno, name: 'Bruno', col: '#3D5A80', y: 960, rows: [['cake', '26 años', 'edad'], ['brief', 'Trabaja de cocinero', 'trabaja'], ['nocig', 'No fuma', 'hábitos']] },
      { p: DH.aitana, name: 'Aitana', col: '#D4A24C', y: 1220, rows: [['cake', '29 años', 'edad'], ['brief', 'Teletrabaja', 'trabaja'], ['camera', 'Le encanta pintar', 'gustos']] },
    ];
    D.forEach((d, i) => {
      const ca = P(t, v + i * .12, .35); if (ca <= 0) return;
      const hp = headP(d.p), x = 560;
      g.save(); g.globalAlpha = ca; g.strokeStyle = d.col; g.lineWidth = 4; g.setLineDash([2, 10]); g.lineCap = 'round'; g.beginPath(); g.moveTo(hp.x, hp.y); g.lineTo(x - 6, d.y); g.stroke(); g.restore();
      g.save(); g.fillStyle = d.col; g.globalAlpha = ca; g.beginPath(); g.arc(hp.x, hp.y, 9, 0, 7); g.fill(); g.restore();
      const rows = d.rows.map(([icon, text, w]) => ({ icon, text, a: P(t, c(w, 1, -.05 + i * .08), .3) }));
      profileCard(g, x, d.y, { name: d.name, color: d.col, rows, a: ca, s: .9 + back(ca) * .1, w: 390 });
    });
    pill(g, P(t, .4, .3), 'Perfiles de ejemplo');
  },
});
// 4 · tu perfil de convivencia → anillos de % encima de cada compi + lupa real del «Ejemplo ilustrativo» de la portada
SC.push({
  id: 'encaje', pre: .15, post: .5, scene: DH.s,
  sfx: [{ at: ['perfil', 1, 0], k: 'pop' }, { at: ['convivencia', 1, .1], k: 'tap' }, { at: ['encajas', 1, 0], k: 'pop' }, { at: ['encajas', 1, .2], k: 'pop', v: .8 }, { at: ['encajas', 1, .4], k: 'pop', v: .8 }, { at: ['ellos', 1, .1], k: 'ding', v: .6 }],
  update(t, c) {
    const k = eio(P(t, 0, 3.5));
    camAt(DH.cam, mix3(PLAN.p, [-3.5, 13.5, 8.5], k), mix3(PLAN.l, [-.4, 0, -1.6], k));
    DH.state(20 + t, { roof: 1 });
    return DH.cam;
  },
  overlay(g, t, c) {
    const pa = P(t, c('perfil', 1, -.15), .35), pf = 1 - P(t, c('encajas', 1, -.2), .3);
    const rows = [['clock', 'Horarios', 'perfil'], ['nocig', 'Tabaco', 'de'], ['paw', 'Mascotas', 'convivencia']].map(([icon, text, w]) => ({ icon, text, a: P(t, c(w, 1, 0), .3) }));
    profileCard(g, W / 2 - 220, 1250, { name: 'Tu perfil', color: '#C75B3C', rows: rows.map((r) => ({ ...r, ic: '#6B7A4F' })), a: pa * pf, s: .9 + back(pa) * .1, w: 440 });
    const te = c('encajas', 1, -.1);
    [[DH.nerea, 91], [DH.bruno, 76], [DH.aitana, 84]].forEach(([p, pct], i) => { const hp = headP(p), ra = P(t, te + i * .18, .3); if (ra > 0) ring(g, hp.x, hp.y - 90, pct, { a: ra, s: .7 + back(ra) * .3, r: 66, k: eo(P(t, te + i * .18, .9)) }); });
    const l = P(t, c('ellos', 1, -.25), .35);
    if (l > 0) { const at = lensW(g, PORT, [116, 744, 1048, 226], 70, 1240, 940, { a: l }); mark(g, at, PO.ejLbl, P(t, c('ellos', 1, .15), .3), '#6B7A4F'); }
    pill(g, P(t, .3, .3), l > 0 ? 'En la portada · ejemplo ilustrativo' : '% ilustrativo');
  },
});
// 5 · en la web: /buscar → abre un piso de muestra → «Conoce a tus posibles compañeros»
SC.push({
  id: 'piso', markY: 1850, pre: .15, post: .5, scene: LP.s,
  sfx: [{ at: .05, k: 'whoosh', v: .5 }, { at: ['buscar', 1, 0], k: 'pop' }, { at: ['abre', 1, .1], k: 'tap' }, { at: ['posibles', 1, 0], k: 'whoosh', v: .4 }, { at: ['compañeros', 1, 0], k: 'pop' }, { at: ['escribir', 1, .1], k: 'ding', v: .5 }],
  update(t, c) {
    LP.state(30 + t);
    const ta = c('abre', 1, .1), tp = c('posibles', 1, -.4);
    const S = SCREEN(), Z = LP.lp.scrCam(425, 470, 940), k1 = eio(P(t, 0, .9)), k2 = eio(P(t, tp + .2, .9));
    camAt(LP.cam, mix3(mix3(WIDE.p, S.p, k1), Z.p, k2), mix3(mix3(WIDE.l, S.l, k1), Z.l, k2));
    const sw = P(t, ta + .15, .3);
    if (sw < 1) LP.lp.show(BUS, lerp(0, S_BUS, eio(P(t, c('buscar', 1, -.2), .9))), PISO, sw);
    else LP.lp.show(PISO, lerp(0, S_PISO, eio(P(t, tp, 1.0))));
    const [cx, cy] = ctr(BU.card4), m = eio(P(t, ta - .7, .55));
    if (sw < 1) LP.cur.at(lerp(900, cx, m), lerp(S_BUS + 250, cy, m), tapK(t, ta), P(t, .5, .3) * (1 - sw));
    return LP.cam;
  },
  overlay(g, t, c) {
    const ta = c('abre', 1, .1), sw = P(t, ta + .15, .3);
    if (sw < 1) { markScreen(g, BU.card4, P(t, ta - .4, .3) * (1 - sw)); tapWave(g, LP.lp.screen(LP.cam, ...ctr(BU.card4)), P(t, ta, .45)); }
    else { markScreen(g, PI.comp, P(t, c('compañeros', 1, -.15), .3)); markScreen(g, PI.cards, P(t, c('escribir', 1, -.25), .3), '#6B7A4F'); }
    const e = P(t, c('escribir', 1, -.1), .3); card(g, W / 2, 1520, 'Ves quién vive antes de escribir', { icon: 'check', a: e, s: .8 + back(e) * .2, fs: 38, bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
    pill(g, P(t, .3, .3), sw < 1 ? 'Pisos de muestra' : 'Piso de muestra', 1690);
  },
});
// 6 · cierre: Tú entra con la maleta en el cuarto libre y los tres compis saludan; panel final
SC.push({
  id: 'cta', pre: .15, post: 1.7, scene: DH.s, merge: [['Vive', 'es', 'vive-conmigo.es']], noMark: true,
  sfx: [{ at: .2, k: 'whoosh', v: .5 }, { at: ['gratis', 1, 0], k: 'pop' }, { at: ['Vive', 1, 0], k: 'pop' }, { at: ['entrar', 1, -.1], k: 'ding', v: .6 }],
  update(t, c) {
    const k = eio(P(t, 0, 2.6));
    camAt(DH.cam, mix3([6.5, 11, 13], [Math.sin(t * .3) * 1.5 + 5.5, 17.5, 11.5], k), mix3([1.0, .2, 1.0], [.2, -2.2, -1.2], k));
    const n = P(t, .4, 3.0), p1 = [1.55, 5.6], p2 = [.9, 2.75], p3 = [-1.2, 2.75];
    const pp = n < .55 ? [lerp(p1[0], p2[0], eio(n / .55)), lerp(p1[1], p2[1], eio(n / .55))] : [lerp(p2[0], p3[0], eio((n - .55) / .45)), lerp(p2[1], p3[1], eio((n - .55) / .45))];
    const ry = n < .55 ? Math.PI + .25 : -Math.PI / 2;
    DH.state(40 + t, { roof: 1, free: 1 - P(t, 3.2, .5), door: P(t, .1, .5), wave: eio(P(t, .8, .5)), tu: { x: pp[0], z: pp[1], ry, walk: n > 0 && n < .99 ? 1 : 0 } });
    return DH.cam;
  },
  overlay(g, t, c) {
    const e = P(t, c('gratis', 1, -.05), .3); card(g, W / 2, 820, 'Gratis y sin comisiones', { icon: 'check', a: e, s: .8 + back(e) * .2, fs: 38, bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
    const a = P(t, c('Vive', 1, -.4), .45); g.save(); g.globalAlpha = a; const y0 = 1060 + (1 - eo(a)) * 60;
    g.shadowColor = 'rgba(60,30,10,.22)'; g.shadowBlur = 40; g.shadowOffsetY = 12; g.fillStyle = 'rgba(255,253,249,.98)'; rr(g, 90, y0, W - 180, 560, 44); g.fill(); g.shadowColor = 'transparent';
    if (window.LOGO) g.drawImage(window.LOGO, W / 2 - 50, y0 + 30, 100, 100);
    const u = P(t, c('Vive', 1, -.05), .3); g.save(); g.translate(W / 2, y0 + 196); g.scale(.85 + back(u) * .15, .85 + back(u) * .15); g.globalAlpha = a * (.2 + .8 * u); g.fillStyle = '#1F1B16'; rr(g, -270, -48, 540, 96, 48); g.fill(); g.fillStyle = '#FAF7F2'; g.font = '600 46px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('vive-conmigo.es', 0, 2); g.restore();
    const b = P(t, c('gustaría', 1, -.1), .35); g.globalAlpha = a * b; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1F1B16'; g.font = '500 52px Fraunces'; g.fillText('¿Qué te gustaría saber', W / 2, y0 + 330); g.fillText('de tus compis antes de entrar?', W / 2, y0 + 396); g.fillStyle = '#C75B3C'; g.font = 'italic 400 44px Fraunces'; g.fillText('Te leo en comentarios', W / 2, y0 + 480); g.restore();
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

window.render = (T0) => {
  let i = TL.list.findIndex((x) => T0 >= x.start && T0 < x.start + x.dur); if (i < 0) i = TL.list.length - 1;
  const sc = TL.list[i], S = SC[i], t = T0 - sc.start, c = cueFn(sc);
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
window.frame = (T0, q = .92) => { window.render(T0); return document.getElementById('out').toDataURL('image/jpeg', q); };
window.READY = true;
