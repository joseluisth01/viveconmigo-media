import { THREE, W, H, renderer, ctx, clamp, lerp, eio, eo, back, P, mat, mesh, box, cyl, sphere,
  person, pose, wpos, toScreen, rr, card, drawIcon, ring, buildTimeline, cueFn, captions, profileCard } from '../../engine.js';
import { loadImages, laptop3d, cursor3d, tapWave, lensW, mark } from '../../web.js';

// Explica la web: el TABLÓN de personas (/tablon). Quien busca habitación se presenta y quien tiene un hueco lo anuncia;
// en cada anuncio ves cómo convive, su piso y quién vive, y le escribes por el chat (sin dar tu teléfono) o con una pregunta rápida.
// Formato: GALERÍA 3D de "fotos" de habitaciones vacías (gancho) → PORTÁTIL con /tablon y un anuncio real de muestra en movimiento
// → MAQUETA del piso de quien tiene hueco. Capturas sin sesión; ciudades y barrios desenfocados en la captura; el chat va dibujado.
const TIMING = window.TIMING, GUION = window.GUION;
renderer.toneMappingExposure = 1.05;
await Promise.all(['500 30px Inter', '600 46px Inter', '400 30px Inter', '500 56px Fraunces', 'italic 400 44px Fraunces', '600 56px Fraunces'].map((f) => document.fonts.load(f)));
const IMG = await loadImages('assets/web/2026-12-28/', ['escritorio-tablon-todos', 'escritorio-tablon-hueco', 'escritorio-anuncio']);
const TODOS = IMG['escritorio-tablon-todos'], HUECO = IMG['escritorio-tablon-hueco'], AN = IMG['escritorio-anuncio'];
const BG = 0xf6ecdf;
const camAt = (cam, p, l) => { cam.position.set(...p); cam.lookAt(...l); };
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const tapK = (t, at) => 1 - Math.abs(clamp((t - at) / .16, -1, 1));
const walkPose = (p, t, w, o = {}) => pose(p, { llx: Math.sin(t * 9) * .45 * w, rlx: -Math.sin(t * 9) * .45 * w, lax: -Math.sin(t * 9) * .3 * w, rax: Math.sin(t * 9) * .3 * w, bob: Math.abs(Math.sin(t * 9)) * .02 * w + Math.sin(t * 2) * .006 * (1 - w), ...o });
const wave = (t) => ({ rax: -2.5 + Math.sin(t * 9) * .1, raz: .45 + Math.sin(t * 9) * .28, rex: -.1 });
const pill = (g, a, txt, y = 1717) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = '600 25px Inter'; const w = g.measureText(txt).width + 44; g.fillStyle = 'rgba(31,27,22,.82)'; rr(g, W / 2 - w / 2, y - 25, w, 48, 24); g.fill(); g.fillStyle = '#FAF7F2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, y); g.restore(); };
function stamp(g, x, y, txt, a, rot = -.12) {
  if (a <= 0) return; g.save(); g.globalAlpha = clamp(a * 2); g.translate(x, y); g.rotate(rot); const s = lerp(1.6, 1, eo(a)); g.scale(s, s);
  g.font = '600 50px Fraunces'; const w = g.measureText(txt).width + 60;
  g.fillStyle = 'rgba(255,253,249,.92)'; rr(g, -w / 2, -42, w, 84, 16); g.fill();
  g.strokeStyle = '#C75B3C'; g.lineWidth = 6; rr(g, -w / 2, -42, w, 84, 16); g.stroke();
  g.fillStyle = '#C75B3C'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 4); g.restore();
}

// reparto nuevo
const CLAUDIA = { skin: 0xf0c3a4, shirt: 0x6f9a8d, pants: 0x3a3f4b, hair: 'bun', hc: 0x4a2c1c };
const TU = { skin: 0xc98e6a, shirt: 0xd4a24c, pants: 0x2b3140, hair: 'buzz', hc: 0x1b1210 };

// ════════ 1 · galería de "fotos" de habitaciones vacías (cajas-diorama en la pared) ════════
const GAL = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xf7eedf);
  box(s, 30, 24, .2, 0xf7eedf, 0, 0, -.2, { cast: false });
  const frames = [
    { x: -.7, y: 1.7, c: 0xd4a24c, fl: 0xd9b48c, bed: 0xe9e1d4, ry: .12 },
    { x: .75, y: -.55, c: 0xc75b3c, fl: 0xe0c49e, bed: 0xece4d8, ry: -.12 },
    { x: -.5, y: -2.8, c: 0x6b7a4f, fl: 0xcfa680, bed: 0xe6ddcf, ry: .1 },
  ].map((d, i) => {
    const g = new THREE.Group(); g.position.set(d.x, d.y, 0); g.rotation.y = d.ry; s.add(g);
    const fw = 3.0, fh = 1.85, dp = .6;
    box(g, fw, fh, .1, d.c, 0, 0, 0);
    box(g, fw - .24, fh - .24, .02, 0xfbf3ea, 0, 0, .06, { cast: false });
    box(g, .12, fh, dp, d.c, -fw / 2 + .06, 0, dp / 2); box(g, .12, fh, dp, d.c, fw / 2 - .06, 0, dp / 2);
    box(g, fw, .12, dp, d.c, 0, fh / 2 - .06, dp / 2); box(g, fw, .12, dp, d.c, 0, -fh / 2 + .06, dp / 2);
    box(g, fw - .24, .04, dp - .05, d.fl, 0, -fh / 2 + .14, dp / 2, { cast: false });
    const y0 = -fh / 2 + .16;
    // cama vacía, sin sábanas de colores
    box(g, 1.0, .22, .42, d.bed, i === 1 ? .55 : -.55, y0 + .11, .3); box(g, .3, .06, .3, 0xffffff, i === 1 ? .95 : -.95, y0 + .25, .3); box(g, .06, .4, .42, 0x8a6446, i === 1 ? 1.08 : -1.08, y0 + .2, .3);
    // ventana
    const wx = i === 1 ? -.6 : .55;
    box(g, .8, .56, .02, 0xffffff, wx, .22, .07, { cast: false });
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(.7, .46), new THREE.MeshBasicMaterial({ color: 0xc4e2ef })); sky.position.set(wx, .22, .085); g.add(sky);
    box(g, .03, .46, .01, 0xffffff, wx, .22, .09, { cast: false }); box(g, .7, .03, .01, 0xffffff, wx, .22, .09, { cast: false });
    // detalle distinto en cada una
    if (i === 0) { const l = new THREE.Group(); l.position.set(.9, y0, .3); g.add(l); cyl(l, .015, .015, .7, 0x2a2622, 0, .35, 0, 6); cyl(l, .07, .12, .14, 0xfbe3b0, 0, .74, 0, 10); }
    if (i === 1) { box(g, .5, .9, .3, 0xc9a27a, -1.0, y0 + .45, .22); }
    if (i === 2) { const ch = new THREE.Group(); ch.position.set(.8, y0, .3); g.add(ch); box(ch, .3, .03, .3, 0x6b4a32, 0, .3, 0); box(ch, .3, .3, .03, 0x6b4a32, 0, .45, -.14); [[-.13, -.13], [.13, -.13], [-.13, .13], [.13, .13]].forEach(([a, b]) => box(ch, .03, .3, .03, 0x5b3d28, a, .15, b)); }
    return g;
  });
  s.add(new THREE.HemisphereLight(0xfffaf2, 0xe0c9ac, 1.5));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.2); sun.position.set(-4, 6, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
  const cam = new THREE.PerspectiveCamera(36, W / H, .1, 100);
  return { s, cam, frames };
})();

// ════════ el piso de quien tiene hueco (maqueta): su cuarto delante, estudio en medio, 2 habitaciones libres ════════
const DH = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(BG); s.fog = new THREE.Fog(BG, 32, 64);
  const ground = mesh(new THREE.PlaneGeometry(120, 120), mat(0xefe2d1), 0, -.21, 0, false); ground.rotation.x = -Math.PI / 2; s.add(ground);
  box(s, 8, .03, 2.4, 0xf3e7d4, .5, -.19, 5.6, { cast: false });
  const house = new THREE.Group(); s.add(house);
  const wallC = 0xfdf6ec, cut = 0xd4a24c, wh = 1.15;
  box(house, 5.0, .2, 8.4, 0xe2d3bf, 0, -.1, 0);
  box(house, 2.7, .02, 8.0, 0xe0bf98, -1.0, .01, 0, { cast: false });
  box(house, 1.9, .02, 8.0, 0xece0cc, 1.35, .01, 0, { cast: false });
  const wall = (w, d, x, z) => { box(house, w, wh, d, wallC, x, wh / 2, z); box(house, w + .002, .03, d + .002, cut, x, wh + .015, z, { cast: false }); };
  wall(5.0, .14, 0, -4.13); wall(.14, 8.4, -2.43, 0); wall(.14, 8.4, 2.43, 0);
  wall(3.6, .14, -.7, 4.13); wall(.4, .14, 2.23, 4.13);
  wall(2.7, .1, -1.0, -1.35); wall(2.7, .1, -1.0, 1.35);
  [-2.75, 0, 2.75].forEach((z) => { wall(.1, .95, .38, z - .85); wall(.1, .95, .38, z + .85); });
  wall(1.3, .1, 1.77, -1.6);
  const door = new THREE.Group(); door.position.set(1.1, 0, 4.13); house.add(door); box(door, .9, 1.05, .06, 0x6f9a8d, .45, .525, 0); sphere(door, .04, 0x6b4a32, .8, .55, .05, 0);
  const bed = (x, z, col) => { const b = new THREE.Group(); b.position.set(x, 0, z); house.add(b); box(b, 1.0, .3, 1.7, 0xe9e1d4, 0, .15, 0); if (col) box(b, 1.02, .08, 1.3, col, 0, .33, .2); box(b, .7, .1, .3, 0xffffff, 0, .34, -.62); box(b, 1.0, .5, .08, 0x8a6446, 0, .25, -.86); return b; };
  bed(-1.75, 2.55, 0x3d5a80); bed(-1.75, -2.95, null); bed(1.75, -3.1, null);
  const glow = (x, z, w, d) => { const m = mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: 0xffd9a8, transparent: true, opacity: 0, depthWrite: false }), x, .04, z, false); m.rotation.x = -Math.PI / 2; house.add(m); return m; };
  const glows = [glow(-1.0, -2.75, 2.6, 2.6), glow(1.4, -2.85, 1.85, 2.35)];
  // estudio en medio (mesa con portátil y estantería)
  box(house, 1.1, .06, .55, 0xa07850, -1.6, .74, -.1); [[-.5, -.22], [.5, -.22], [-.5, .22], [.5, .22]].forEach(([a, b]) => box(house, .05, .72, .05, 0x6b4a32, -1.6 + a, .36, -.1 + b));
  box(house, .4, .02, .28, 0xd9d3c9, -1.6, .78, -.1); box(house, .4, .26, .02, 0x2a2622, -1.6, .91, -.24);
  const shelf = new THREE.Group(); shelf.position.set(-.35, 0, -.9); house.add(shelf); box(shelf, .8, .9, .25, 0x8a6446, 0, .45, 0); [0x6f9a8d, 0xc75b3c, 0xd4a24c, 0x3d5a80].forEach((c, i) => box(shelf, .12, .26, .18, c, -.28 + i * .16, .75, .02));
  box(house, 1.2, .01, .8, 0xe8d3b2, -1.3, .02, .5, { cast: false });
  // salón: sofá verde, mesa redonda con dos sillas, alfombra
  const sofa = new THREE.Group(); sofa.position.set(2.0, 0, 2.6); sofa.rotation.y = -Math.PI / 2; house.add(sofa);
  box(sofa, 1.6, .36, .7, 0x6b7a4f, 0, .18, 0); box(sofa, 1.6, .42, .16, 0x6b7a4f, 0, .5, -.28);
  cyl(house, .75, .75, .015, 0xf0d9bf, 1.2, .02, 2.6, 24, { cast: false });
  const tb = new THREE.Group(); tb.position.set(1.1, 0, .4); house.add(tb); cyl(tb, .38, .38, .05, 0xc9a27a, 0, .72, 0, 18); cyl(tb, .04, .04, .7, 0x6b4a32, 0, .36, 0, 6);
  [[-.55, 0], [.55, 0]].forEach(([x]) => { box(tb, .3, .04, .3, 0x6b4a32, x, .44, 0); box(tb, .3, .32, .04, 0x6b4a32, x + Math.sign(x) * .14, .6, 0).rotation.y = Math.PI / 2; });
  const plant = (x, z, sc = 1) => { const pot = new THREE.Group(); pot.position.set(x, 0, z); pot.scale.setScalar(sc); house.add(pot); cyl(pot, .16, .12, .3, 0xd4a24c, 0, .15, 0, 8); for (let i = 0; i < 6; i++) { const lf = sphere(pot, .17, [0x5a8a4f, 0x6b8f4f][i % 2], Math.cos(i) * .1, .45 + (i % 3) * .12, Math.sin(i * 2) * .1, 0); lf.scale.set(.7, 1.2, .7); } return pot; };
  plant(-2.1, 3.7); plant(2.1, -.9, .8); plant(2.1, 3.7, .7); plant(-.2, 1.9, .6);
  const tree = (x, z, sc) => { const g = new THREE.Group(); g.position.set(x, -.2, z); g.scale.setScalar(sc); s.add(g); cyl(g, .12, .16, .8, 0x8a6446, 0, .4, 0, 7); sphere(g, .62, 0x7d9f5f, 0, 1.15, 0, 0); sphere(g, .45, 0x6b8f4f, .25, 1.55, .1, 0); return g; };
  const trees = [tree(-3.6, 6.0, 1.1), tree(4.4, 6.4, .9), tree(4.0, -2.0, 1.2), tree(-4.2, -3.0, 1.0)];
  const claudia = person(CLAUDIA); claudia.position.set(-1.0, 0, 2.3); claudia.rotation.y = .6; house.add(claudia);
  const book = box(claudia.userData.L.hand, .16, .2, .04, 0xc75b3c, 0, -.05, .06);
  const tu = person(TU); s.add(tu);
  const suit = new THREE.Group(); s.add(suit); box(suit, .36, .5, .2, 0xc75b3c, 0, .27, 0); box(suit, .2, .03, .03, 0x222, 0, .58, 0);
  s.add(new THREE.HemisphereLight(0xfffaf2, 0xd8c0a4, 1.45));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.5); sun.position.set(-6, 11, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -9, right: 10, top: 11, bottom: -9, near: 1, far: 45 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
  const cam = new THREE.PerspectiveCamera(38, W / H, .1, 200);
  function state(t, o = {}) {
    const st = (Math.sin(t * 1.6) + 1) / 2;
    if (o.wave) { pose(claudia, wave(t)); claudia.rotation.y = lerp(.6, 2.4, o.wave); book.visible = false; }
    else { pose(claudia, { lax: -1.0 - st * .1, lex: -.9, rax: -.1, hx: .3 + st * .05 }); claudia.rotation.y = .6; book.visible = true; }
    glows.forEach((m, i) => { m.material.opacity = (o.free?.[i] ?? 0) * (.45 + .2 * Math.sin(t * 5 + i)); });
    door.rotation.y = -eio(o.door || 0) * 1.4;
    const v = o.tu; tu.visible = !!v; suit.visible = !!v;
    if (v) { tu.position.set(v.x, 0, v.z); tu.rotation.y = v.ry; walkPose(tu, t, v.walk || 0, v.pose || {}); suit.position.set(v.x + .38 * Math.cos(v.ry), 0, v.z - .38 * Math.sin(v.ry)); suit.rotation.y = v.ry; }
    trees.forEach((tr, i) => { tr.rotation.z = Math.sin(t * 1.2 + i) * .03; });
  }
  return { s, cam, house, state, claudia, tu };
})();
const PLAN = { p: [2.6, 20.5, 6.6], l: [1.2, 0, -.2] };
const HERO = (t) => ({ p: [Math.sin(.6 - t * .04) * 11, 11.5, Math.cos(.6 - t * .04) * 11], l: [-.2, .2, -.3] });

// ════════ el escritorio con el portátil (pared mostaza clara, reloj, estantería) ════════
const LP = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xf7ecd2);
  const fl = mesh(new THREE.PlaneGeometry(40, 30), mat(0xdcc6a2), 0, 0, 4, false); fl.rotation.x = -Math.PI / 2; s.add(fl);
  box(s, 26, 12, .2, 0xf6e6c4, 0, 6, -3.4); box(s, 26, .8, .06, 0xe3c68c, 0, .4, -3.27, { cast: false });
  // reloj redondo
  const clock = new THREE.Group(); clock.position.set(-3.3, 6.3, -3.25); s.add(clock);
  const cf = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .08, 32), mat(0xc75b3c)); cf.rotation.x = Math.PI / 2; clock.add(cf);
  const cface = new THREE.Mesh(new THREE.CircleGeometry(.52, 32), mat(0xfffaf0)); cface.position.z = .05; clock.add(cface);
  const hh = box(clock, .05, .3, .02, 0x2a2622, 0, .12, .07, { cast: false }), mh = box(clock, .035, .42, .02, 0x2a2622, 0, .18, .08, { cast: false });
  const hg = new THREE.Group(), mg = new THREE.Group(); hg.position.z = 0; clock.add(hg, mg); hg.add(hh); mg.add(mh);
  // estantería con libros y planta
  box(s, 3.0, .1, .5, 0x8a6446, 3.3, 5.0, -3.1);
  [0x6f9a8d, 0xc75b3c, 0xd4a24c, 0x3d5a80, 0x9a6fb0, 0x6b7a4f].forEach((c, i) => box(s, .2, .55 + (i % 3) * .08, .36, c, 2.2 + i * .24, 5.33 + (i % 3) * .04, -3.05));
  const sp = new THREE.Group(); sp.position.set(4.2, 5.05, -3.05); s.add(sp); cyl(sp, .2, .16, .3, 0xfbf3ea, 0, .15, 0, 10); for (let i = 0; i < 6; i++) { const lf = sphere(sp, .15, 0x5a8a4f, Math.cos(i * 2) * .14, .35 + (i % 2) * .1, Math.sin(i * 2) * .1, 0); lf.scale.set(.7, 1.2, .7); }
  // dos láminas
  box(s, 1.0, 1.3, .06, 0xffffff, 3.1, 7.2, -3.28); box(s, .8, 1.1, .02, 0xcfe0d4, 3.1, 7.2, -3.24); sphere(s, .22, 0xd4a24c, 3.1, 7.35, -3.22, 1).scale.set(1, 1, .2);
  // mesa
  box(s, 8, .16, 3.8, 0xf3e5cc, 0, 2.0, -.6); [[-3.7, -2.2], [3.7, -2.2], [-3.7, 1.0], [3.7, 1.0]].forEach(([x, z]) => box(s, .14, 2.0, .14, 0x8a6446, x, 1.0, z));
  const lp = laptop3d(s, { body: 0xdcd6cc }); lp.g.position.set(0, 2.08, -.4);
  const cur = cursor3d(lp, { size: .1 });
  const mug = new THREE.Group(); mug.position.set(-2.9, 2.08, .2); s.add(mug); cyl(mug, .2, .18, .4, 0x6f9a8d, 0, .2, 0, 14); const hd = new THREE.Mesh(new THREE.TorusGeometry(.11, .03, 6, 12), mat(0x6f9a8d)); hd.position.set(-.22, .22, 0); hd.rotation.y = Math.PI / 2; mug.add(hd);
  box(s, .9, .06, 1.2, 0xc75b3c, 2.9, 2.11, -.4); box(s, .82, .03, 1.1, 0xfffaf0, 2.9, 2.15, -.4); cyl(s, .025, .025, .9, 0x2a2622, 3.0, 2.2, -.4, 6).rotation.x = Math.PI / 2;
  const pot = new THREE.Group(); pot.position.set(-3.0, 2.08, -1.6); s.add(pot); cyl(pot, .26, .2, .4, 0xd4a24c, 0, .2, 0, 10); for (let i = 0; i < 7; i++) { const lf = sphere(pot, .2, [0x5a8a4f, 0x6b8f4f][i % 2], Math.cos(i * 2) * .18, .55 + (i % 3) * .14, Math.sin(i * 2) * .12, 0); lf.scale.set(.7, 1.3, .7); }
  s.add(new THREE.HemisphereLight(0xfffaf2, 0xe0c9ac, 1.5));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.2); sun.position.set(-5, 10, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 9, bottom: -5, near: 1, far: 40 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
  const cam = new THREE.PerspectiveCamera(36, W / H, .1, 100);
  function state(t) { cur.at(0, 0, 0, 0); mg.rotation.z = -t * .9; hg.rotation.z = -t * .08 - 1.2; }
  return { s, cam, lp, cur, state };
})();
const WIDE = { p: [4.4, 5.6, 8.6], l: [0, 3.3, -1.2] };
const SCREEN = () => LP.lp.scrCam(640, 400, 1330);
const ctr = (r) => [r[0] + r[2] / 2, r[1] + r[3] / 2];
function markScreen(g, [x, y, w, h], k, col = '#C75B3C') { if (k <= 0) return; const a = LP.lp.screen(LP.cam, x, y), b = LP.lp.screen(LP.cam, x + w, y + h), m = 8 + (1 - eo(k)) * 30; g.save(); g.globalAlpha = clamp(k * 2); g.strokeStyle = col; g.lineWidth = 8; const hh = b.y - a.y + m * 2; rr(g, a.x - m, a.y - m, b.x - a.x + m * 2, hh, Math.min(hh / 2, 40)); g.stroke(); g.restore(); }
// coords (px CSS de las capturas de escritorio, 1280 de ancho)
const T = { title: [32, 146, 480, 62], tabB: [125, 450, 139, 34], tabH: [272, 450, 110, 34], bB1: [121, 642, 160, 22], bB3: [945, 640, 160, 22], bH2: [533, 642, 120, 22],
  hB1: [121, 642, 120, 22], hB2: [533, 642, 120, 22], hB3: [945, 642, 120, 22], pub: [1053, 243, 195, 40] };
const A = { head: [125, 170, 520, 90], conv: [129, 844, 170, 32], trab: [129, 888, 95, 32], fuma: [232, 888, 102, 32], madr: [343, 888, 105, 32], piso: [129, 732, 630, 88],
  esc: [849, 250, 310, 52], tel: [849, 308, 310, 20], gastos: [849, 388, 310, 38] };
const S_TAB = 380, S_CONV = 300;

const SC = [];
// 1 · gancho: tres "fotos" de habitaciones vacías en la pared, con sello «Vacía»
SC.push({
  id: 'hook', pre: .1, post: .4, scene: GAL.s,
  sfx: [{ at: .05, k: 'whoosh', v: .5 }, { at: ['fotos', 1, -.05], k: 'pop' }, { at: ['habitaciones', 1, 0], k: 'pop' }, { at: ['vacías', 1, 0], k: 'pop' }, { at: ['vacías', 1, .5], k: 'ding', v: .6 }],
  update(t, c) {
    const k = eio(P(t, 0, 3.4));
    camAt(GAL.cam, mix3([2.6, 1.2, 10.5], [-1.4, -.2, 13.2], k), mix3([.2, .2, 0], [0, -.5, 0], k));
    GAL.frames.forEach((f, i) => { f.position.z = Math.sin(t * 1.3 + i) * .05; f.rotation.z = Math.sin(t * 1.1 + i * 2) * .015; });
    return GAL.cam;
  },
  overlay(g, t, c) {
    ['fotos', 'habitaciones', 'vacías'].forEach((w, i) => { const f = GAL.frames[i]; const p = toScreen(wpos(f, .7, i === 2 ? .45 : -.35, .6), GAL.cam); stamp(g, p.x, p.y, 'Vacía', P(t, c(w, 1, -.05), .25), [-.12, .1, -.08][i]); });
    const q = P(t, c('vacías', 1, .45), .3); card(g, W / 2, 1560, '¿Y quién vive ahí?', { a: q, s: .8 + back(q) * .2, fs: 52, bg: '#C75B3C', fg: '#fff' });
  },
});
// 2 · el tablón real en el portátil: «Gente que busca gente», pulsa «Buscan habitación» y «Tienen hueco»
SC.push({
  id: 'tablon', markY: 1850, pre: .15, post: .4, scene: LP.s,
  sfx: [{ at: .05, k: 'whoosh', v: .6 }, { at: ['personas', 1, -.05], k: 'pop' }, { at: ['busca', 1, 0], k: 'tap' }, { at: ['hueco', 1, 0], k: 'tap' }, { at: ['hueco', 1, .3], k: 'ding', v: .5 }],
  update(t, c) {
    LP.state(t); const k1 = eio(P(t, 0, 1.1)), k2 = eio(P(t, c('quien', 1, -.4), .8));
    const S = SCREEN(), Z = LP.lp.scrCam(640, 280, 1180);
    camAt(LP.cam, mix3(mix3(WIDE.p, S.p, k1), Z.p, k2), mix3(mix3(WIDE.l, S.l, k1), Z.l, k2));
    const tb = c('busca', 1, 0), th = c('hueco', 1, 0);
    LP.lp.show(TODOS, lerp(0, S_TAB, eio(P(t, c('quien', 1, -.4), .8))), HUECO, P(t, th + .05, .25));
    const [bx, by] = ctr(T.tabB), [hx, hy] = ctr(T.tabH);
    const m1 = eio(P(t, tb - .7, .55)), m2 = eio(P(t, th - .6, .45));
    LP.cur.at(lerp(lerp(760, bx + 20, m1), hx + 20, m2), lerp(lerp(300, by + 8, m1), hy + 8, m2), Math.max(tapK(t, tb), tapK(t, th)), P(t, .6, .3));
    return LP.cam;
  },
  overlay(g, t, c) {
    markScreen(g, T.title, P(t, c('personas', 1, -.15), .3) * (1 - P(t, c('quien', 1, -.3), .3)));
    const tb = c('busca', 1, 0), th = c('hueco', 1, 0);
    tapWave(g, LP.lp.screen(LP.cam, ...ctr(T.tabB)), P(t, tb, .45)); tapWave(g, LP.lp.screen(LP.cam, ...ctr(T.tabH)), P(t, th, .45));
    const kb = P(t, tb + .05, .3) * (1 - P(t, th - .1, .25));
    markScreen(g, T.bB1, kb); markScreen(g, T.bB3, kb);
    const kh = P(t, th + .15, .3); [T.hB1, T.hB2, T.hB3].forEach((r) => markScreen(g, r, kh, '#6B7A4F'));
    const a1 = P(t, tb + .1, .3) * (1 - P(t, th - .1, .2)), a2 = P(t, th + .2, .3);
    card(g, W / 2, 1360, 'Buscan habitación', { icon: 'key', a: a1, s: .8 + back(a1) * .2, fs: 40 });
    card(g, W / 2, 1360, 'Tienen un hueco en su piso', { icon: 'key', a: a2, s: .8 + back(a2) * .2, fs: 40, bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
    pill(g, P(t, .4, .3), 'Anuncios de muestra');
  },
});
// 3 · un anuncio real de muestra: «Cómo convive» (Trabaja · No fuma · Madruga)
SC.push({
  id: 'ficha', markY: 1850, pre: .1, post: .45, scene: LP.s,
  sfx: [{ at: .05, k: 'whoosh', v: .4 }, { at: ['anuncio', 1, 0], k: 'pop' }, { at: ['convive', 1, -.05], k: 'tap' }, { at: ['trabaja', 1, -.05], k: 'pop', v: .8 }, { at: ['fuma', 1, -.05], k: 'pop', v: .8 }, { at: ['madruga', 1, -.05], k: 'pop', v: .8 }],
  update(t, c) {
    LP.state(10 + t); const Z = LP.lp.scrCam(640, 280, 1180), F = LP.lp.scrCam(420, 560, 860), k = eio(P(t, 0, 1.1));
    camAt(LP.cam, mix3(Z.p, F.p, k), mix3(Z.l, F.l, k));
    LP.lp.show(AN, lerp(0, S_CONV, eio(P(t, 0, 1.0))));
    const ws = ['convive', 'trabaja', 'fuma', 'madruga'].map((w) => c(w, 1, -.05)), rs = [A.conv, A.trab, A.fuma, A.madr];
    let x = 600, y = 700; ws.forEach((tw, i) => { const m = eio(P(t, tw - .35, .3)); const [cx, cy] = ctr(rs[i]); x = lerp(x, cx + 12, m); y = lerp(y, cy + 10, m); });
    LP.cur.at(x, y, Math.max(...ws.map((tw) => tapK(t, tw))), P(t, .3, .3));
    return LP.cam;
  },
  overlay(g, t, c) {
    const h = P(t, c('anuncio', 1, -.1), .35); if (h > 0) lensW(g, AN, A.head, 90, 1210, 900, { a: h, from: LP.lp.screen(LP.cam, 380, 220) });
    markScreen(g, A.conv, P(t, c('convive', 1, -.15), .3) * (1 - P(t, c('trabaja', 1, -.2), .3)));
    [['trabaja', A.trab], ['fuma', A.fuma], ['madruga', A.madr]].forEach(([w, r]) => markScreen(g, r, P(t, c(w, 1, -.12), .3)));
    pill(g, P(t, .3, .3), 'Anuncio de muestra');
  },
});
// 4 · su piso y quién vive: maqueta, enlace real «Su piso en Vive Conmigo» y su ficha
SC.push({
  id: 'hueco', markY: 1850, pre: .15, post: .5, scene: DH.s,
  sfx: [{ at: .05, k: 'whoosh', v: .6 }, { at: ['hueco', 1, 0], k: 'pop' }, { at: ['piso', 1, -.05], k: 'pop' }, { at: ['vive', 1, -.05], k: 'pop' }, { at: ['él', 1, 0], k: 'tap' }],
  update(t, c) {
    const k = eio(P(t, 0, 1.6)), h = HERO(t);
    camAt(DH.cam, mix3(h.p, PLAN.p, k), mix3(h.l, PLAN.l, k));
    const f = P(t, c('hueco', 1, -.1), .3);
    DH.state(30 + t, { free: [f, f] });
    return DH.cam;
  },
  overlay(g, t, c) {
    const f = P(t, c('hueco', 1, -.05), .3);
    [[-1.0, -2.75], [1.4, -2.85]].forEach(([x, z], i) => { const p = toScreen(wpos(DH.house, x, 1.4, z), DH.cam); card(g, p.x, p.y, 'Libre', { icon: 'key', a: P(t, c('hueco', 1, -.05 + i * .15), .3), s: .8 + back(f) * .2, fs: 34 }); });
    const l = P(t, c('piso', 1, -.15), .35); if (l > 0) { const at = lensW(g, AN, A.piso, 70, 1440, 940, { a: l }); mark(g, at, [237, 786, 310, 20], P(t, c('vive', 1, -.05), .3), '#6B7A4F'); }
    const hp = toScreen(wpos(DH.claudia.userData.head, 0, .1, 0), DH.cam), ca = P(t, c('vive', 1, -.2), .35);
    if (ca > 0) {
      const x = 560, y = Math.max(hp.y, 1180);
      g.save(); g.globalAlpha = ca; g.strokeStyle = '#6F9A8D'; g.lineWidth = 4; g.setLineDash([2, 10]); g.lineCap = 'round'; g.beginPath(); g.moveTo(hp.x + 30, hp.y); g.lineTo(x - 8, y); g.stroke(); g.restore();
      const rows = [['brief', 'Trabaja: profesora', 'vive'], ['nocig', 'No fuma', 'en'], ['sun', 'Madruga', 'él']].map(([icon, text, w]) => ({ icon, text, a: P(t, c(w, 1, -.05), .3) }));
      profileCard(g, x, y, { name: 'Claudia, 28', color: '#6F9A8D', rows, a: ca, s: .9 + back(ca) * .1, w: 440 });
    }
    pill(g, P(t, .3, .3), 'Anuncio de muestra');
  },
});
// 5 · escribir: «Escribir a Claudia», sin dar tu teléfono, pregunta rápida «¿Qué gastos hay al mes?» (chat dibujado)
SC.push({
  id: 'chat', markY: 1850, pre: .15, post: .55, scene: LP.s,
  sfx: [{ at: .05, k: 'whoosh', v: .5 }, { at: ['escribes', 1, 0], k: 'tap' }, { at: ['teléfono', 1, -.05], k: 'pop' }, { at: ['pregunta', 1, 0], k: 'tap' }, { at: ['rápida', 1, .2], k: 'ding', v: .6 }],
  update(t, c) {
    LP.state(20 + t); const F = LP.lp.scrCam(420, 560, 860), R = LP.lp.scrCam(1004, 330, 640), k = eio(P(t, 0, 1.0));
    camAt(LP.cam, mix3(F.p, R.p, k), mix3(F.l, R.l, k));
    LP.lp.show(AN, lerp(S_CONV, 0, eio(P(t, 0, .9))));
    const te = c('escribes', 1, 0), tp = c('pregunta', 1, 0), [ex, ey] = ctr(A.esc), [gx, gy] = ctr(A.gastos);
    const m1 = eio(P(t, te - .6, .5)), m2 = eio(P(t, tp - .6, .5));
    LP.cur.at(lerp(lerp(1150, ex + 40, m1), gx - 40, m2), lerp(lerp(560, ey + 10, m1), gy + 8, m2), Math.max(tapK(t, te), tapK(t, tp)), P(t, .4, .3));
    return LP.cam;
  },
  overlay(g, t, c) {
    const te = c('escribes', 1, 0), tp = c('pregunta', 1, 0);
    markScreen(g, A.esc, P(t, te - .3, .3) * (1 - P(t, tp - .4, .3)));
    tapWave(g, LP.lp.screen(LP.cam, ...ctr(A.esc)), P(t, te, .45));
    markScreen(g, A.tel, P(t, c('teléfono', 1, -.2), .3) * (1 - P(t, tp - .3, .3)), '#6B7A4F');
    const s = P(t, c('teléfono', 1, 0), .3); card(g, W / 2, 1250, 'Sin dar tu teléfono', { icon: 'check', a: s * (1 - P(t, tp + .1, .3)), s: .8 + back(s) * .2, fs: 40, bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
    markScreen(g, A.gastos, P(t, tp - .2, .3));
    tapWave(g, LP.lp.screen(LP.cam, ...ctr(A.gastos)), P(t, tp, .45));
    // burbuja de chat dibujada
    const b = P(t, tp + .25, .35);
    if (b > 0) {
      g.save(); g.globalAlpha = clamp(b * 2); const y0 = 1220 + (1 - eo(b)) * 50;
      g.shadowColor = 'rgba(60,30,10,.22)'; g.shadowBlur = 36; g.shadowOffsetY = 10; g.fillStyle = 'rgba(255,253,249,.98)'; rr(g, 110, y0, W - 220, 330, 38); g.fill(); g.shadowColor = 'transparent';
      g.fillStyle = '#6F9A8D'; g.beginPath(); g.arc(180, y0 + 64, 30, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '600 30px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('C', 180, y0 + 66);
      g.textAlign = 'left'; g.fillStyle = '#1F1B16'; g.font = '600 34px Inter'; g.fillText('Chat con Claudia', 228, y0 + 66);
      g.font = '500 36px Inter'; const msg = '¿Qué gastos hay al mes?', mw = g.measureText(msg).width + 64;
      g.fillStyle = '#C75B3C'; rr(g, W - 150 - mw, y0 + 140, mw, 84, 42); g.fill(); g.fillStyle = '#fff'; g.fillText(msg, W - 150 - mw + 32, y0 + 184);
      g.fillStyle = '#8a7f74'; g.font = '500 24px Inter'; g.textAlign = 'right'; g.fillText('Enviado', W - 160, y0 + 262);
      g.restore();
    }
    pill(g, P(t, .3, .3), b > 0 ? 'Chat: ejemplo ilustrativo' : 'Anuncio de muestra');
  },
});
// 6 · cierre: botón real «Publicar mi anuncio», Tú entra con la maleta a una habitación libre y Claudia saluda
SC.push({
  id: 'cta', pre: .15, post: 1.7, scene: DH.s, merge: [['Vive', 'es', 'vive-conmigo.es']], noMark: true,
  sfx: [{ at: .2, k: 'whoosh', v: .5 }, { at: ['publica', 1, 0], k: 'tap' }, { at: ['gratis', 1, 0], k: 'pop' }, { at: ['Vive', 1, 0], k: 'pop' }, { at: ['tuyo', 1, -.1], k: 'ding', v: .6 }],
  update(t, c) {
    const T2 = 50 + t, k = eio(P(t, 0, 2.6));
    camAt(DH.cam, mix3([6.5, 11, 13], [Math.sin(t * .3) * 1.5 + 6.5, 17.5, 11.5], k), mix3([1.0, .2, 1.0], [.6, -2.2, -1.6], k));
    const n = P(t, .5, 3.0), p1 = [1.55, 5.2], p2 = [.85, -1.0], p3 = [1.3, -2.6];
    const pp = n < .7 ? [lerp(p1[0], p2[0], eio(n / .7)), lerp(p1[1], p2[1], eio(n / .7))] : [lerp(p2[0], p3[0], eio((n - .7) / .3)), lerp(p2[1], p3[1], eio((n - .7) / .3))];
    DH.state(T2, { free: [1, 1 - P(t, 3.4, .5)], door: P(t, .1, .5), wave: eio(P(t, .6, .5)), tu: { x: pp[0], z: pp[1], ry: Math.PI, walk: n > 0 && n < .99 ? 1 : 0 } });
    return DH.cam;
  },
  overlay(g, t, c) {
    const pb = P(t, c('publica', 1, -.2), .35);
    if (pb > 0) { const at = lensW(g, TODOS, [1043, 236, 215, 54], W / 2 - 290, 560, 580, { a: pb * (1 - P(t, c('Vive', 1, -.3), .3)), r: 40 }); const p = at(1150, 263); tapWave(g, p, P(t, c('publica', 1, .05), .45)); }
    const e = P(t, c('gratis', 1, -.05), .3); card(g, W / 2, 790, 'Gratis · que te escriban a ti', { icon: 'check', a: e * (1 - P(t, c('Vive', 1, -.3), .3)), s: .8 + back(e) * .2, fs: 36, bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
    const a = P(t, c('Vive', 1, -.4), .45); g.save(); g.globalAlpha = a; const y0 = 1080 + (1 - eo(a)) * 60;
    g.shadowColor = 'rgba(60,30,10,.22)'; g.shadowBlur = 40; g.shadowOffsetY = 12; g.fillStyle = 'rgba(255,253,249,.98)'; rr(g, 90, y0, W - 180, 540, 44); g.fill(); g.shadowColor = 'transparent';
    if (window.LOGO) g.drawImage(window.LOGO, W / 2 - 50, y0 + 30, 100, 100);
    const u = P(t, c('Vive', 1, -.05), .3); g.save(); g.translate(W / 2, y0 + 196); g.scale(.85 + back(u) * .15, .85 + back(u) * .15); g.globalAlpha = a * (.2 + .8 * u); g.fillStyle = '#1F1B16'; rr(g, -270, -48, 540, 96, 48); g.fill(); g.fillStyle = '#FAF7F2'; g.font = '600 46px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('vive-conmigo.es', 0, 2); g.restore();
    const b = P(t, c('pondrías', 1, -.1), .35); g.globalAlpha = a * b; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1F1B16'; g.font = '500 56px Fraunces'; g.fillText('¿Qué pondrías tú', W / 2, y0 + 334); g.fillText('en tu anuncio?', W / 2, y0 + 402); g.fillStyle = '#C75B3C'; g.font = 'italic 400 44px Fraunces'; g.fillText('Te leo en comentarios', W / 2, y0 + 476); g.restore();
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
