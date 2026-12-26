import { THREE, W, H, renderer, ctx, clamp, lerp, eio, eo, back, P, mat, mesh, box, cyl, sphere, canvasTex,
  person, pose, wpos, toScreen, rr, card, drawIcon, ring, buildTimeline, cueFn, captions, profileCard } from '../../engine.js';
import { loadImages, laptop3d, cursor3d, tapWave, lensW, mark } from '../../web.js';

// Explica la web: CÓMO FUNCIONA EN 4 PASOS (/como-funciona «Encuentra tu gente en 4 pasos»):
// 1 cuenta + email + perfil de convivencia · 2 buscar y ver tu compatibilidad · 3 conocer a los compis · 4 escribir y pedir visita.
// Tablero 3D con un camino de 4 baldosas numeradas que lleva a la maqueta del piso ↔ portátil con capturas reales de escritorio
// en movimiento (/como-funciona, /buscar y la ficha de un piso de muestra). Lo que solo se ve con sesión (%, perfil) va dibujado.
const TIMING = window.TIMING, GUION = window.GUION;
renderer.toneMappingExposure = 1.05;
await Promise.all(['500 30px Inter', '600 46px Inter', '700 60px Inter', '400 30px Inter', '500 56px Fraunces', 'italic 400 44px Fraunces', '600 70px Fraunces'].map((f) => document.fonts.load(f)));
const IMG = await loadImages('assets/web/2026-12-26/', ['escritorio-como', 'escritorio-buscar', 'escritorio-piso']);
const COMO = IMG['escritorio-como'], BUS = IMG['escritorio-buscar'], PISO = IMG['escritorio-piso'];
const BG = 0xf6ecdf;
const camAt = (cam, p, l) => { cam.position.set(...p); cam.lookAt(...l); };
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const tapK = (t, at) => 1 - Math.abs(clamp((t - at) / .16, -1, 1));
const ctr = (r) => [r[0] + r[2] / 2, r[1] + r[3] / 2];
const note = (g, a, txt, y = 1700) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = '600 25px Inter'; const w = g.measureText(txt).width + 44; g.fillStyle = 'rgba(31,27,22,.82)'; rr(g, W / 2 - w / 2, y, w, 48, 24); g.fill(); g.fillStyle = '#FAF7F2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, y + 25); g.restore(); };
const pop1 = (g, x, y, txt, k, o = {}) => card(g, x, y, txt, { a: clamp(k * 1.5), s: .8 + back(k) * .2, ...o });
const wavePose = (t) => ({ rax: -2.6 + Math.sin(t * 9) * .3, raz: -.5 });
const COLS = ['#C75B3C', '#6B7A4F', '#D4A24C', '#3D5A80'], COLH = [0xc75b3c, 0x6b7a4f, 0xd4a24c, 0x3d5a80];

// reparto nuevo
const TU = { skin: 0xe8b896, shirt: 0x6b7a4f, pants: 0x30343f, hair: 'curly', hc: 0x3a2418 };
const CARLA = { skin: 0xf0c3a4, shirt: 0xd4a24c, pants: 0x3a3f4b, hair: 'long', hc: 0x8a3a1e };
const IKER = { skin: 0xe0ac8a, shirt: 0x3d5a80, pants: 0x23262e, hair: 'short', hc: 0x2a1a10, beard: true };
const YASMIN = { skin: 0x8d5a3b, shirt: 0xc75b3c, pants: 0x2b3140, hair: 'bun', hc: 0x1b1210 };

// ════════ el tablero: salida → 4 baldosas numeradas → el piso (maqueta) ════════
const START = [0, 6.0], TILE = [[-1.6, 3.6], [1.5, 1.4], [-1.3, -.8], [1.3, -3.0]], HZ = -8.6;
const DOOR = [1.0, HZ + 3.2], INSIDE = [1.0, HZ + 1.6];
const numTex = (n, col) => canvasTex(256, 256, (g) => { g.fillStyle = col; g.font = '600 170px Fraunces'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 128, 140); });
const BD = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(BG); s.fog = new THREE.Fog(BG, 34, 70);
  const gr = mesh(new THREE.PlaneGeometry(140, 140), mat(0xefe2d1), 0, -.21, 0, false); gr.rotation.x = -Math.PI / 2; s.add(gr);
  // césped suave a los lados del camino
  [[-5.2, 0], [5.2, 0]].forEach(([x, z]) => { const m = mesh(new THREE.PlaneGeometry(4.4, 26), mat(0xd9dcb8), x, -.2, z - 2, false); m.rotation.x = -Math.PI / 2; s.add(m); });
  // salida
  cyl(s, 1.0, 1.05, .16, 0xe2d3bf, START[0], -.12, START[1], 32); cyl(s, .9, .9, .03, 0xf8f1e4, START[0], -.03, START[1], 32);
  // puntos del camino
  const pts = [START, ...TILE, DOOR];
  for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(d / .42);
    for (let j = 2; j < n - 1; j++) { const k = j / n; cyl(s, .1, .1, .04, 0xd9b48c, lerp(a[0], b[0], k), -.17, lerp(a[1], b[1], k), 10, { cast: false }); } }
  // baldosas
  const tiles = TILE.map(([x, z], i) => {
    const g = new THREE.Group(); g.position.set(x, -.2, z); s.add(g);
    cyl(g, .92, .96, .2, COLH[i], 0, .1, 0, 36);
    const top = cyl(g, .82, .82, .06, 0xfffaf2, 0, .22, 0, 36);
    const num = mesh(new THREE.PlaneGeometry(1.15, 1.15), new THREE.MeshBasicMaterial({ map: numTex(i + 1, COLS[i]), transparent: true, depthWrite: false }), 0, .31, 0, false); num.renderOrder = 3; num.rotation.x = -Math.PI / 2; g.add(num);
    return { g, top, num };
  });
  // árboles y arbustos
  const tree = (x, z, sc) => { const g = new THREE.Group(); g.position.set(x, -.2, z); g.scale.setScalar(sc); s.add(g); cyl(g, .12, .16, .8, 0x8a6446, 0, .4, 0, 7); sphere(g, .62, 0x7d9f5f, 0, 1.15, 0, 0); sphere(g, .45, 0x6b8f4f, .25, 1.55, .1, 0); return g; };
  const trees = [tree(-4.2, 5.0, 1.1), tree(4.0, 3.4, .95), tree(-4.6, -1.2, 1.25), tree(4.4, -4.4, 1.1), tree(-4.0, -6.6, .9), tree(4.6, 7.4, 1.0)];
  const bush = (x, z, c) => { const g = new THREE.Group(); g.position.set(x, -.2, z); s.add(g); sphere(g, .38, 0x6b8f4f, 0, .25, 0, 0); sphere(g, .09, c, .2, .5, .15, 0); sphere(g, .08, c, -.18, .45, .2, 0); sphere(g, .08, c, .05, .58, -.1, 0); };
  bush(-3.0, 2.2, 0xd4a24c); bush(3.0, -.4, 0xc75b3c); bush(-2.9, -3.6, 0xffffff); bush(3.2, 5.6, 0xd4a24c); bush(2.9, -6.0, 0xffffff);
  // el piso (maqueta): 3 dormitorios a la izquierda, cocina y salón a la derecha, puerta delante
  const house = new THREE.Group(); house.position.set(0, 0, HZ); s.add(house);
  const wc = 0xfdf6ec, cut = 0xc75b3c, wh = 1.1;
  box(house, 5.4, .2, 6.6, 0xe2d3bf, 0, -.1, 0);
  box(house, 2.6, .02, 6.4, 0xd6ae84, -1.3, .01, 0, { cast: false });
  box(house, 2.6, .02, 6.4, 0xebe0cc, 1.3, .01, 0, { cast: false });
  const wall = (w, d, x, z) => { box(house, w, wh, d, wc, x, wh / 2, z); box(house, w + .002, .03, d + .002, cut, x, wh + .015, z, { cast: false }); };
  wall(5.4, .14, 0, -3.2); wall(.14, 6.4, -2.63, 0); wall(.14, 6.4, 2.63, 0);
  wall(3.1, .14, -1.15, 3.2); wall(1.0, .14, 2.15, 3.2);
  wall(2.6, .1, -1.3, -1.07); wall(2.6, .1, -1.3, 1.07);
  [-2.13, 0, 2.13].forEach((z) => { wall(.1, .62, 0, z - .75); wall(.1, .62, 0, z + .75); });
  const door = new THREE.Group(); door.position.set(.45, 0, 3.2); house.add(door); box(door, 1.0, 1.05, .06, 0x6f9a8d, .5, .525, 0); sphere(door, .04, 0xd4a24c, .88, .55, .05, 0);
  const bed = (x, z, col) => { const b = new THREE.Group(); b.position.set(x, 0, z); house.add(b); box(b, .9, .28, 1.5, 0xe9e1d4, 0, .14, 0); box(b, .92, .08, 1.1, col, 0, .31, .18); box(b, .62, .1, .26, 0xffffff, 0, .32, -.55); box(b, .9, .48, .08, 0x8a6446, 0, .24, -.76); };
  bed(-2.0, -2.15, 0xd4a24c); bed(-2.0, .05, 0x3d5a80); bed(-2.0, 2.2, 0xc75b3c);
  // escritorio de Iker con portátil
  box(house, .5, .05, .9, 0xa07850, -.45, .7, -.1); box(house, .04, .7, .04, 0x6b4a32, -.45, .35, -.5); box(house, .04, .7, .04, 0x6b4a32, -.45, .35, .3);
  box(house, .3, .02, .4, 0x2a2a30, -.45, .74, -.1); const scr = box(house, .02, .26, .4, 0x2a2a30, -.3, .87, -.1); scr.rotation.z = .2;
  // caballete de Yasmin y estantería de Carla
  const eas = new THREE.Group(); eas.position.set(-.6, 0, 2.6); house.add(eas); box(eas, .5, .6, .04, 0xfffaf2, 0, .9, 0); box(eas, .4, .25, .045, 0x6f9a8d, 0, .95, .005); [[-.2, .12], [.2, .12], [0, -.15]].forEach(([x, z]) => { const l = box(eas, .03, 1.1, .03, 0x8a6446, x, .55, z); l.rotation.x = z > 0 ? -.12 : .2; });
  const sh = new THREE.Group(); sh.position.set(-.45, 0, -2.75); house.add(sh); box(sh, .5, .9, .3, 0x8a6446, 0, .45, 0); [0x6f9a8d, 0xc75b3c, 0xd4a24c].forEach((c, i) => box(sh, .08, .2, .22, c, -.12 + i * .1, .72, 0));
  // cocina (al fondo derecha) y salón
  box(house, 2.2, .8, .5, 0xf3ede2, 1.4, .4, -2.85); box(house, 2.22, .04, .52, 0x8a6446, 1.4, .82, -2.85); box(house, .55, 1.1, .55, 0xdfe6ec, 2.25, .55, -2.0);
  cyl(house, .45, .45, .05, 0xfbf6ee, 1.3, .64, -1.3, 20); cyl(house, .05, .05, .6, 0x8a6446, 1.3, .3, -1.3, 6);
  const sofa = new THREE.Group(); sofa.position.set(2.15, 0, 1.0); sofa.rotation.y = -Math.PI / 2; house.add(sofa);
  box(sofa, 1.6, .36, .66, 0x8aa07a, 0, .18, 0); box(sofa, 1.6, .42, .16, 0x8aa07a, 0, .52, -.26); box(sofa, .3, .3, .3, 0xd4a24c, .5, .5, .05);
  box(house, 1.3, .01, 1.4, 0xf0d9a8, 1.25, .02, 1.0, { cast: false }); box(house, .5, .22, .7, 0x8a6446, 1.1, .11, 1.0);
  const plant = (x, z, sc = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); house.add(g); cyl(g, .15, .11, .28, 0xc75b3c, 0, .14, 0, 8); for (let i = 0; i < 6; i++) { const lf = sphere(g, .16, 0x5a8a4f, Math.cos(i) * .1, .42 + (i % 3) * .11, Math.sin(i * 2) * .1, 0); lf.scale.set(.7, 1.2, .7); } return g; };
  const pls = [plant(.35, 2.7, .8), plant(2.3, 2.75, .7), plant(-2.3, -1.4, .55)];
  // tejado
  const roof = new THREE.Group(); house.add(roof); roof.position.y = wh;
  box(roof, 5.8, .14, 7.0, 0xa9502f, 0, .07, 0);
  const rc = mesh(new THREE.ConeGeometry(1, .9, 4), mat(0xc4623f), 0, .59, 0); rc.rotation.y = Math.PI / 4; rc.scale.set(5.8 / Math.SQRT2, 1, 7.0 / Math.SQRT2); rc.castShadow = true; roof.add(rc);
  box(roof, .5, .9, .5, 0xe2d3bf, 1.4, .8, -1.8); box(roof, .6, .08, .6, 0xa9502f, 1.4, 1.27, -1.8);
  // compis
  const carla = person(CARLA); carla.position.set(-1.0, 0, -2.2); carla.rotation.y = .4; house.add(carla);
  const iker = person(IKER); iker.position.set(-.95, 0, -.1); iker.rotation.y = Math.PI / 2; house.add(iker);
  const yasmin = person(YASMIN); yasmin.position.set(-1.1, 0, 2.3); yasmin.rotation.y = 1.9; house.add(yasmin);
  [carla, iker, yasmin].forEach((p) => p.scale.setScalar(.78));
  // Tú
  const tu = person(TU); s.add(tu);
  const tphone = box(tu.userData.R.hand, .08, .14, .015, 0x1f1b16, 0, -.03, .06);
  s.add(new THREE.HemisphereLight(0xfffaf2, 0xd8c0a4, 1.45));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.5); sun.position.set(-7, 14, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 14, bottom: -14, near: 1, far: 50 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
  const cam = new THREE.PerspectiveCamera(38, W / H, .1, 200);
  const PATH = [START, ...TILE, DOOR, INSIDE];
  // o: tiles (i)->0-1 aparición, on (i)->0-1 encendida, roof 0-1 (1 puesto), door 0-1, tu {n, k, phone, pose, wave}, wave (compis)
  function state(t, o = {}) {
    tiles.forEach((tl, i) => { const a = o.tiles ? o.tiles(i) : 1, on = o.on ? o.on(i) : 0; tl.g.visible = a > .001; tl.g.scale.setScalar(Math.max(.001, back(a))); tl.g.position.y = -.2 + eo(on) * .12 + Math.sin(t * 3 + i) * .015 * on;
      tl.top.material.color.setHex(on > .5 ? 0xfff0dc : 0xfffaf2); });
    trees.forEach((tr, i) => { tr.rotation.z = Math.sin(t * 1.2 + i) * .03; });
    pls.forEach((p, i) => { p.rotation.z = Math.sin(t * 1.5 + i) * .04; });
    const rf = o.roof ?? 1, op = eio(1 - rf); roof.position.set(op * 3, wh + op * 3.4, -op * 1.4); roof.rotation.set(-op * .5, op * .8, op * .4); roof.visible = op < .995; [carla, iker, yasmin].forEach((p) => { p.visible = op > .02; });
    door.rotation.y = -eio(o.door || 0) * 1.4;
    const w = o.wave || 0, st = (Math.sin(t * 1.6) + 1) / 2, wv = Math.sin(t * 9) * .3;
    pose(carla, { rax: lerp(-.2 + st * .1, -2.6 + wv, w), raz: lerp(-.1, -.5, w), lax: -.15, hy: Math.sin(t * .7) * .3 * (1 - w) }); carla.rotation.y = lerp(.4, .9, w);
    pose(iker, { rax: lerp(-1.0 + Math.sin(t * 6) * .15, -2.6 + wv, w), rex: lerp(-.7, -.2, w), raz: lerp(-.1, -.5, w), lax: -1.0 * (1 - w), lex: -.7 * (1 - w), hx: lerp(.3, -.1, w) }); iker.rotation.y = lerp(Math.PI / 2, 1.0, w);
    pose(yasmin, { rax: lerp(-1.5 + Math.sin(t * 3) * .2, -2.6 + wv, w), rex: lerp(-.3, -.2, w), raz: lerp(-.1, -.5, w), lax: -.3 }); yasmin.rotation.y = lerp(1.9, .8, w);
    // Tú: de PATH[n] a PATH[n+1] con un saltito (o andando si n >= 4)
    const u = o.tu; tu.visible = !!u;
    if (u) { const n = Math.min(u.n, PATH.length - 2), a = PATH[n], b = PATH[n + 1], k = eio(u.k), walk = n >= 4;
      tu.position.set(lerp(a[0], b[0], k), walk ? 0 : Math.sin(clamp(u.k) * Math.PI) * .75, lerp(a[1], b[1], k));
      if (u.k > 0 && u.k < 1) tu.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); else tu.rotation.y = u.ry ?? Math.PI;
      const mv = u.k > 0 && u.k < 1 ? 1 : 0, jm = !walk && mv ? Math.sin(u.k * Math.PI) : 0;
      tphone.visible = !!u.phone;
      pose(tu, u.wave ? wavePose(t) : u.phone ? { rax: -1.25, raz: -.2, rex: -.9, lax: -.3, hx: .35 } : (u.pose || {
        lax: walk ? -Math.sin(t * 9) * .3 * mv : -2.4 * jm, rax: walk ? Math.sin(t * 9) * .3 * mv : -2.4 * jm, laz: .3 * jm, raz: -.3 * jm,
        llx: walk ? Math.sin(t * 9) * .45 * mv : -.6 * jm, rlx: walk ? -Math.sin(t * 9) * .45 * mv : -.6 * jm, lkx: .9 * jm, rkx: .9 * jm,
        bob: walk ? Math.abs(Math.sin(t * 9)) * .02 * mv : Math.sin(t * 2.2) * .008, hy: u.hy ?? 0 })); }
  }
  return { s, cam, state, house, tiles, tu, ppl: { carla, iker, yasmin } };
})();
const tileW = (i, y = .6) => new THREE.Vector3(TILE[i][0], y, TILE[i][1]);
const OVER = { p: [0, 19.5, 12.5], l: [0, 0, -2.4] };
const NEAR = (i) => ({ p: [TILE[i][0] + 1.4, 4.6, TILE[i][1] + 6.2], l: [TILE[i][0] + .2, 1.6, TILE[i][1] - 1.6] });
const PLAN = { p: [3.3, 17.5, HZ + 5.8], l: [1.95, 0, HZ - .3] };

// ════════ el escritorio con el portátil (pared melocotón, corcho con 4 notas numeradas) ════════
const noteTex = (n, col) => canvasTex(200, 200, (g) => { g.fillStyle = col; g.fillRect(0, 0, 200, 200); g.fillStyle = 'rgba(31,27,22,.85)'; g.font = '600 120px Fraunces'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 100, 112); });
const LP = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xf8efe2);
  const fl = mesh(new THREE.PlaneGeometry(40, 30), mat(0xd9c2a2), 0, 0, 4, false); fl.rotation.x = -Math.PI / 2; s.add(fl);
  box(s, 26, 12, .2, 0xf6e0d2, 0, 6, -3.4); box(s, 26, 1.0, .06, 0xead2bf, 0, .5, -3.27, { cast: false });
  // corcho con 4 notas
  box(s, 3.2, 2.0, .1, 0xc9a173, -2.6, 5.4, -3.25); box(s, 3.36, 2.16, .06, 0x8a6446, -2.6, 5.4, -3.3);
  const notes = ['#F6D77A', '#F3B8A0', '#C9DDB2', '#BFD6EA'].map((c, i) => { const m = mesh(new THREE.PlaneGeometry(.62, .62), new THREE.MeshBasicMaterial({ map: noteTex(i + 1, c) }), -3.65 + i * .72, 5.4 + (i % 2 ? -.25 : .25), -3.18, false); m.rotation.z = (i % 2 ? .08 : -.06); s.add(m); sphere(s, .05, COLH[i], m.position.x, m.position.y + .26, -3.13, 0); return m; });
  // ventana rectangular alta con cielo y nube
  box(s, 2.2, 2.8, .12, 0xfbf6ee, 3.3, 5.6, -3.27); const sky = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.5), new THREE.MeshBasicMaterial({ color: 0xbfe0ee })); sky.position.set(3.3, 5.6, -3.2); s.add(sky);
  box(s, .08, 2.5, .1, 0xfbf6ee, 3.3, 5.6, -3.16); box(s, 1.9, .08, .1, 0xfbf6ee, 3.3, 5.6, -3.16);
  const cloud = new THREE.Group(); cloud.position.set(3.0, 6.2, -3.18); s.add(cloud); [[-.3, 0, .22], [0, .1, .28], [.3, 0, .2]].forEach(([x, y, r]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 16), new THREE.MeshBasicMaterial({ color: 0xffffff })); m.position.set(x, y, 0); cloud.add(m); });
  // mesa
  box(s, 8, .16, 3.8, 0xf1e6d2, 0, 2.0, -.6); [[-3.7, -2.2], [3.7, -2.2], [-3.7, 1.0], [3.7, 1.0]].forEach(([x, z]) => box(s, .14, 2.0, .14, 0x8a6446, x, 1.0, z));
  const lp = laptop3d(s, { body: 0xe3ddd3 }); lp.g.position.set(0, 2.08, -.4);
  const cur = cursor3d(lp, { size: .1 });
  // flexo, taza, planta colgante… y llaves
  const lamp = new THREE.Group(); lamp.position.set(-3.0, 2.08, -1.4); s.add(lamp); cyl(lamp, .3, .34, .08, 0x6b7a4f, 0, .04, 0, 14); const arm1 = cyl(lamp, .04, .04, 1.1, 0x6b7a4f, .15, .55, 0, 6); arm1.rotation.z = -.3; const sh = cyl(lamp, .08, .3, .32, 0x6b7a4f, .5, 1.05, 0, 12); sh.rotation.z = -1.0;
  const mug = new THREE.Group(); mug.position.set(2.9, 2.08, .2); s.add(mug); cyl(mug, .2, .18, .4, 0xc75b3c, 0, .2, 0, 14); const hd = new THREE.Mesh(new THREE.TorusGeometry(.11, .03, 6, 12), mat(0xc75b3c)); hd.position.set(.22, .22, 0); mug.add(hd);
  const keys = new THREE.Group(); keys.position.set(-2.6, 2.1, .5); s.add(keys); const kr = new THREE.Mesh(new THREE.TorusGeometry(.12, .025, 6, 14), mat(0xd4a24c)); kr.rotation.x = -Math.PI / 2; keys.add(kr); box(keys, .1, .02, .35, 0xd4a24c, .15, 0, .2); box(keys, .26, .03, .16, 0x6f9a8d, .1, 0, -.18);
  const pot = new THREE.Group(); pot.position.set(3.1, 2.08, -1.5); s.add(pot); cyl(pot, .26, .2, .4, 0xfffaf2, 0, .2, 0, 10); const lv = []; for (let i = 0; i < 7; i++) { const l = sphere(pot, .2, [0x6b8f4f, 0x5a8a4f][i % 2], Math.cos(i * 1.7) * .2, .55 + (i % 3) * .15, Math.sin(i * 1.7) * .15, 0); l.scale.set(.7, 1.3, .7); lv.push(l); }
  s.add(new THREE.HemisphereLight(0xfffaf2, 0xe0c9ac, 1.5));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.2); sun.position.set(-5, 10, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 9, bottom: -5, near: 1, far: 40 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
  const cam = new THREE.PerspectiveCamera(36, W / H, .1, 100);
  function state(t) { cur.at(0, 0, 0, 0); cloud.position.x = 3.0 + Math.sin(t * .3) * .15; lv.forEach((l, i) => { l.rotation.z = Math.sin(t * 1.3 + i) * .06; }); notes.forEach((m, i) => { m.rotation.z = (i % 2 ? .08 : -.06) + Math.sin(t * 2 + i) * .015; }); }
  return { s, cam, lp, cur, state };
})();
const WIDE = { p: [4.4, 5.6, 8.6], l: [0, 3.3, -1.2] };
function markScreen(g, [x, y, w, h], k, col = '#C75B3C') { if (k <= 0) return; const a = LP.lp.screen(LP.cam, x, y), b = LP.lp.screen(LP.cam, x + w, y + h), m = 8 + (1 - eo(k)) * 30; g.save(); g.globalAlpha = clamp(k * 2); g.strokeStyle = col; g.lineWidth = 8; const hh = b.y - a.y + m * 2; rr(g, a.x - m, a.y - m, b.x - a.x + m * 2, hh, Math.min(hh / 2, 40)); g.stroke(); g.restore(); }
// coords.json (px CSS de cada página)
const CO = { conquien: [604, 378, 178, 21], paso: (i) => [96 + i * 278, 861, 254, 315], num: (i) => [121 + i * 278, 885, 48, 48] };
const BU = { banner: [374, 580, 876, 120], encajas: [486, 603, 640, 19], crear: [396, 645, 133, 40], img: (i) => [374 + i * 298, 726, 276, 208] };
const PI = { solicitar: [897, 932, 322, 52], visita: [897, 1022, 322, 42], preguntar: [897, 1072, 157, 42] };

const SC = [];
// 1 · gancho: Tú en la salida, «¿Por dónde empiezo?» y aparecen las 4 baldosas que llevan al piso
SC.push({
  id: 'hook', pre: .1, post: .3, scene: BD.s, markY: 1850,
  sfx: [{ at: .1, k: 'pop' }, ...[0, 1, 2, 3].map((i) => ({ at: ['cuatro', 1, -.05 + i * .16], k: 'pop', v: .9 })), { at: ['pasos', 1, .2], k: 'ding', v: .6 }],
  update(t, c) {
    const k = eio(P(t, c('empezar', 1, -.2), c('cuatro', 1, .2) - c('empezar', 1, -.2)));
    camAt(BD.cam, mix3([1.3, 2.9, 10.4], OVER.p, k), mix3([0, 1.1, 5.4], OVER.l, k));
    BD.state(t, { tiles: (i) => P(t, c('cuatro', 1, -.1 + i * .16), .35), tu: { n: 0, k: 0, ry: Math.PI + .3, hy: Math.sin(t * 2) * .4 } });
    return BD.cam;
  },
  overlay(g, t, c) {
    const hp = toScreen(wpos(BD.tu.userData.head, 0, .55, 0), BD.cam), a = P(t, .08, .3) * (1 - P(t, c('cuatro', 1, -.2), .25));
    pop1(g, hp.x, Math.max(560, hp.y - 60), '¿Por dónde empiezo?', a, { fs: 50, bg: '#C75B3C', fg: '#fff' });
    const LB = ['Tu perfil', 'Busca', 'Tus compis', 'Visita'];
    TILE.forEach((_, i) => { const p = toScreen(tileW(i, .2), BD.cam), k = P(t, c('pasos', 1, -.1 + i * .1), .3); pop1(g, p.x, p.y - 105, LB[i], k, { fs: 32, icon: ['heart', 'key', 'grad', 'clock'][i], ic: COLS[i] }); });
    const hc = toScreen(wpos(BD.house, 0, 2.4, 0), BD.cam); pop1(g, hc.x, hc.y, 'Tu piso', P(t, c('pasos', 1, .3), .3), { fs: 34, icon: 'key' });
  },
});
// 2 · la web: /como-funciona en el portátil (captura real) → «con quién vas a vivir» → «Encuentra tu gente en 4 pasos»
SC.push({
  id: 'web', markY: 1850, pre: .12, post: .9, scene: LP.s,
  sfx: [{ at: .03, k: 'whoosh', v: .6 }, { at: ['quien', 1, -.05], k: 'tap' }, { at: ['vivir', 1, .15], k: 'whoosh', v: .4 }, ...[0, 1, 2, 3].map((i) => ({ at: ['vivir', 1, .75 + i * .14], k: 'pop', v: .7 }))],
  update(t, c) {
    LP.state(t); const k1 = eio(P(t, 0, 1.0)), tv = c('vivir', 1, .1), k2 = eio(P(t, tv, .8));
    const S = LP.lp.scrCam(640, 330, 1180), S2 = LP.lp.scrCam(640, 420, 1330);
    camAt(LP.cam, mix3(mix3(WIDE.p, S.p, k1), S2.p, k2), mix3(mix3(WIDE.l, S.l, k1), S2.l, k2));
    LP.lp.show(COMO, lerp(40, 600, eio(P(t, tv, .9))));
    const [qx, qy] = ctr(CO.conquien), tq = c('quien', 1, -.1);
    LP.cur.at(lerp(900, qx + 40, eio(P(t, .3, tq - .3))), lerp(560, qy + 14, eio(P(t, .3, tq - .3))), tapK(t, tq), P(t, .3, .25) * (1 - P(t, tv, .2)));
    return LP.cam;
  },
  overlay(g, t, c) {
    const tq = c('quien', 1, -.15), tv = c('vivir', 1, .1);
    markScreen(g, CO.conquien, P(t, tq, .3) * (1 - P(t, tv, .2)));
    [0, 1, 2, 3].forEach((i) => markScreen(g, CO.num(i), P(t, tv + .75 + i * .14, .3), COLS[i]));
    note(g, P(t, .3, .3), 'Captura real de vive-conmigo.es');
  },
});
// 3 · paso 1: Tú salta a la baldosa 1 · cuenta → email → perfil de convivencia (lupa real del paso 1 + ficha dibujada)
SC.push({
  id: 'paso1', pre: .12, post: .45, scene: BD.s,
  sfx: [{ at: .02, k: 'whoosh', v: .6 }, { at: ['uno', 1, -.1], k: 'whoosh', v: .5 }, { at: ['uno', 1, .3], k: 'pop' }, { at: ['cuenta', 1, 0], k: 'pop' }, { at: ['email', 1, .05], k: 'ding', v: .6 }, { at: ['perfil', 1, 0], k: 'pop' }, ...[0, 1, 2].map((i) => ({ at: ['convivencia', 1, -.1 + i * .18], k: 'tap', v: .8 }))],
  update(t, c) {
    const tj = c('uno', 1, -.1);
    camAt(BD.cam, mix3(OVER.p, NEAR(0).p, eio(P(t, 0, 1.0))), mix3(OVER.l, NEAR(0).l, eio(P(t, 0, 1.0))));
    BD.state(20 + t, { on: (i) => i === 0 ? P(t, tj + .4, .2) : 0, tu: { n: 0, k: P(t, tj, .5), ry: Math.PI, phone: t > c('cuenta', 1, -.2) } });
    return BD.cam;
  },
  overlay(g, t, c) {
    const a = P(t, c('cuenta', 1, -.3), .35), at = lensW(g, COMO, [84, 849, 278, 339], 60, 560, 420, { a, from: toScreen(tileW(0), BD.cam) });
    if (a > 0) mark(g, at, [121, 949, 204, 56], P(t, c('perfil', 1, -.1), .3));
    pop1(g, 755, 620, 'Crea tu cuenta', P(t, c('cuenta', 1, -.1), .3), { fs: 34, icon: 'key', ic: '#C75B3C' });
    pop1(g, 755, 730, 'Confirma tu email', P(t, c('email', 1, -.1), .3), { fs: 34, icon: 'check', bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
    const pa = P(t, c('perfil', 1, -.15), .35), tc = c('convivencia', 1, -.1);
    const rows = [['sun', 'Horarios'], ['nocig', 'Hábitos'], ['grad', 'Qué estudias']].map(([icon, text], i) => ({ icon, text, a: P(t, tc + i * .18, .3) }));
    profileCard(g, 520, 960, { name: 'Tu perfil', color: '#6B7A4F', rows, a: pa, s: .9 + back(pa) * .1, w: 480 });
    note(g, P(t, .3, .3), 'Captura real de vive-conmigo.es/como-funciona');
  },
});
// 4 · paso 2: /buscar en el portátil (captura real) → «¿Con quién encajas?» → anillos de % dibujados sobre los pisos
SC.push({
  id: 'paso2', markY: 1850, pre: .12, post: .55, scene: LP.s,
  sfx: [{ at: .03, k: 'whoosh', v: .6 }, { at: ['busca', 1, .1], k: 'tap' }, { at: ['encajas', 1, -.05], k: 'pop' }, ...[0, 1, 2].map((i) => ({ at: ['viven', 1, -.15 + i * .18], k: 'ding', v: .55 }))],
  update(t, c) {
    LP.state(30 + t); const S = LP.lp.scrCam(640, 400, 1330), S2 = LP.lp.scrCam(810, 470, 1060), k = eio(P(t, c('encajas', 1, -.2), 1.0));
    camAt(LP.cam, mix3(S.p, S2.p, k), mix3(S.l, S2.l, k));
    LP.lp.show(BUS, lerp(0, 240, eio(P(t, .1, c('busca', 1, .4)))));
    const [bx, by] = ctr(BU.crear), tb = c('encajas', 1, -.05);
    LP.cur.at(lerp(820, bx + 10, eio(P(t, .3, tb - .3))), lerp(420, by + 10, eio(P(t, .3, tb - .3))), tapK(t, tb), P(t, .25, .25) * (1 - P(t, c('viven', 1, -.2), .2)));
    return LP.cam;
  },
  overlay(g, t, c) {
    const tb = c('encajas', 1, -.2), tv = c('viven', 1, -.2);
    markScreen(g, BU.encajas, P(t, tb, .3) * (1 - P(t, tv, .25)));
    tapWave(g, LP.lp.screen(LP.cam, ...ctr(BU.crear)), P(t, tb + .15, .45));
    [91, 74, 58].forEach((pct, i) => { const [x, y] = ctr(BU.img(i)), p = LP.lp.screen(LP.cam, x, y), ra = P(t, tv + i * .18, .3); if (ra > 0) ring(g, p.x, p.y, pct, { a: ra, s: .7 + back(ra) * .3, r: 70, k: eo(P(t, tv + i * .18, .9)) }); });
    note(g, P(t, .3, .3), P(t, tv, .2) > .5 ? 'Pisos de muestra · % de ejemplo ilustrativo' : 'Pisos de muestra · captura real de vive-conmigo.es');
  },
});
// 5 · paso 3: Tú salta a la baldosa 3, sale volando el tejado del piso y se rellenan las fichas de los compis
const PROF = [
  { p: 'carla', name: 'Carla, 23', color: '#D4A24C', rows: [['grad', 'Estudia Psicología', 'estudian'], ['sun', 'Madruga', 'horarios']] },
  { p: 'iker', name: 'Iker, 27', color: '#3D5A80', rows: [['brief', 'Trabaja: programador', 'trabajan'], ['clock', 'Teletrabaja', 'horarios']] },
  { p: 'yasmin', name: 'Yasmin, 21', color: '#C75B3C', rows: [['grad', 'Estudia Bellas Artes', 'estudian'], ['moon', 'Pinta por la noche', 'horarios']] },
];
SC.push({
  id: 'paso3', pre: .12, post: .55, scene: BD.s,
  sfx: [{ at: .02, k: 'whoosh', v: .6 }, { at: ['tres', 1, .2], k: 'pop' }, { at: ['compis', 1, -.2], k: 'whoosh', v: .7 }, ...[0, 1, 2].map((i) => ({ at: ['edad', 1, -.2 + i * .12], k: 'pop', v: .8 })), { at: ['estudian', 1, 0], k: 'tap' }, { at: ['trabajan', 1, 0], k: 'tap' }, { at: ['horarios', 1, 0], k: 'tap' }],
  update(t, c) {
    const tj = c('tres', 1, -.15), tr = c('compis', 1, -.3);
    const A = NEAR(2), k = eio(P(t, tj + .35, tr - tj));
    camAt(BD.cam, mix3(mix3(NEAR(0).p, A.p, eio(P(t, 0, .6))), PLAN.p, k), mix3(mix3(NEAR(0).l, A.l, eio(P(t, 0, .6))), PLAN.l, k));
    const hop = P(t, tj - .5, .9); // de la 1 a la 3 en dos saltos
    BD.state(40 + t, { on: (i) => i === 0 ? 1 : i === 1 ? P(t, tj - .05, .2) : i === 2 ? P(t, tj + .4, .2) : 0, roof: 1 - P(t, tr, .8), tu: hop < .5 ? { n: 1, k: hop * 2 } : { n: 2, k: (hop - .5) * 2 } });
    return BD.cam;
  },
  overlay(g, t, c) {
    PROF.forEach((pr, i) => {
      const hp = toScreen(wpos(BD.ppl[pr.p].userData.head, 0, .1, 0), BD.cam), ca = P(t, c('edad', 1, -.25 + i * .12), .35);
      if (ca <= 0) return; const x = 560, y = Math.max(hp.y, 600);
      g.save(); g.globalAlpha = ca; g.strokeStyle = pr.color; g.lineWidth = 4; g.setLineDash([2, 10]); g.lineCap = 'round'; g.beginPath(); g.moveTo(hp.x + 30, hp.y); g.lineTo(x - 8, y); g.stroke(); g.restore();
      g.fillStyle = pr.color; g.globalAlpha = ca; g.beginPath(); g.arc(hp.x + 22, hp.y, 9, 0, 7); g.fill(); g.globalAlpha = 1;
      const rows = pr.rows.map(([icon, text, w]) => ({ icon, text, a: P(t, c(w, 1, -.1 + i * .06), .3) }));
      profileCard(g, x, y, { name: pr.name, color: pr.color, rows, a: ca, s: .9 + back(ca) * .1, w: 470 });
    });
    note(g, P(t, c('edad', 1, -.2), .3), 'Perfiles de ejemplo');
  },
});
// 6 · paso 4: la ficha real de un piso de muestra → Preguntar → Solicitar visita
SC.push({
  id: 'paso4', markY: 1850, pre: .12, post: .5, scene: LP.s,
  sfx: [{ at: .03, k: 'whoosh', v: .6 }, { at: ['escribe', 1, .1], k: 'tap' }, { at: ['publica', 1, .1], k: 'pop', v: .7 }, { at: ['visita', 1, .05], k: 'tap' }, { at: ['visita', 1, .35], k: 'ding', v: .7 }],
  update(t, c) {
    LP.state(50 + t);
    const S = LP.lp.scrCam(640, 400, 1330), B = LP.lp.scrCam(1058, 560, 700), k = eio(P(t, .2, 1.2));
    camAt(LP.cam, mix3(S.p, B.p, k), mix3(S.l, B.l, k));
    LP.lp.show(PISO, lerp(0, 470, eio(P(t, .1, 1.2))));
    const te = c('escribe', 1, .1), tv = c('visita', 1, .05), [px, py] = ctr(PI.preguntar), [vx, vy] = ctr(PI.visita);
    const k1 = eio(P(t, .5, te - .6)), k2 = eio(P(t, te + .3, tv - te - .4));
    LP.cur.at(lerp(lerp(700, px, k1), vx + 70, k2), lerp(lerp(800, py + 4, k1), vy + 4, k2), tapK(t, te) + tapK(t, tv), P(t, .4, .25));
    return LP.cam;
  },
  overlay(g, t, c) {
    const te = c('escribe', 1, .1), tv = c('visita', 1, .05);
    markScreen(g, PI.preguntar, P(t, te - .3, .3) * (1 - P(t, tv - .3, .2)));
    markScreen(g, PI.visita, P(t, tv - .3, .3), '#D4A24C');
    tapWave(g, LP.lp.screen(LP.cam, ...ctr(PI.preguntar)), P(t, te, .45));
    tapWave(g, LP.lp.screen(LP.cam, ...ctr(PI.visita)), P(t, tv, .45));
    pop1(g, 330, 1420, 'Preguntar', P(t, c('publica', 1, -.1), .3), { fs: 38, icon: 'heart' });
    pop1(g, 740, 1420, 'Solicitar visita', P(t, tv + .1, .3), { fs: 38, icon: 'clock', bg: '#D4A24C', fg: '#fff', ic: '#fff' });
    pop1(g, W / 2, 1540, 'Todo desde la web', P(t, c('web', 1, -.15), .3), { fs: 36, icon: 'check', bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
    note(g, P(t, .3, .3), 'Piso de muestra · captura real de vive-conmigo.es');
  },
});
// 7 · cierre: baldosa 4 → Tú entra en el piso, los compis saludan, panel final
SC.push({
  id: 'cta', pre: .15, post: 1.6, scene: BD.s, merge: [['Vive', 'es', 'vive-conmigo.es']], noMark: true,
  sfx: [{ at: .1, k: 'pop' }, { at: .75, k: 'whoosh', v: .4 }, { at: ['gratis', 1, -.05], k: 'pop' }, { at: ['Vive', 1, 0], k: 'pop' }, { at: ['primero', 1, -.1], k: 'ding', v: .6 }],
  update(t, c) {
    const k = eio(P(t, 0, 2.6)), a = .2 + t * .05;
    camAt(BD.cam, mix3([3.2, 11.5, HZ + 9.0], [Math.sin(a) * 6 + 1.0, 13.5, HZ + 8.5 + Math.cos(a) * 2], k), mix3([.9, .4, HZ + 1.6], [.4, -1.2, HZ - .6], k));
    const s1 = P(t, 0, .45), s2 = P(t, .55, .9), s3 = P(t, 1.5, .9);
    const tu = s1 < 1 ? { n: 3, k: s1 } : s2 < 1 ? { n: 4, k: s2 } : { n: 5, k: s3, ry: Math.PI, wave: s3 >= 1 };
    BD.state(60 + t, { on: () => 1, roof: 0, door: P(t, .4, .5), wave: P(t, 1.6, .4), tu });
    return BD.cam;
  },
  overlay(g, t, c) {
    const a = P(t, .35, .45); g.save(); g.globalAlpha = a; const y0 = 1060 + (1 - eo(a)) * 60;
    g.shadowColor = 'rgba(60,30,10,.22)'; g.shadowBlur = 40; g.shadowOffsetY = 12; g.fillStyle = 'rgba(255,253,249,.98)'; rr(g, 90, y0, W - 180, 560, 44); g.fill(); g.shadowColor = 'transparent';
    if (window.LOGO) g.drawImage(window.LOGO, W / 2 - 50, y0 + 30, 100, 100);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1F1B16'; g.font = '500 54px Fraunces'; g.fillText('Cuatro pasos', W / 2, y0 + 196); g.fillStyle = '#C75B3C'; g.font = 'italic 400 54px Fraunces'; g.fillText('y conoces a tu gente.', W / 2, y0 + 258);
    const u = P(t, c('Vive', 1, -.05), .3); g.save(); g.translate(W / 2, y0 + 350); g.scale(.85 + back(u) * .15, .85 + back(u) * .15); g.globalAlpha = a * (.2 + .8 * u); g.fillStyle = '#1F1B16'; rr(g, -270, -46, 540, 92, 46); g.fill(); g.fillStyle = '#FAF7F2'; g.font = '600 46px Inter'; g.textBaseline = 'middle'; g.fillText('vive-conmigo.es', 0, 2); g.restore();
    const b = P(t, c('primero', 1, -.1), .35); g.globalAlpha = a * b; g.fillStyle = '#1F1B16'; g.font = '600 38px Inter'; g.fillText('¿Qué es lo primero que miras', W / 2, y0 + 458); g.fillText('de tus compis?', W / 2, y0 + 504); g.fillStyle = '#C75B3C'; g.font = 'italic 400 34px Fraunces'; g.fillText('Te leo en comentarios', W / 2, y0 + 546);
    g.restore();
    const gr = P(t, c('gratis', 1, -.05), .3); if (gr > 0) card(g, W / 2 + 290, 1070, 'Empieza gratis', { a: gr * a, s: .7 + back(gr) * .3, fs: 34, bg: '#6B7A4F', fg: '#fff' });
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
