import { THREE, W, H, renderer, ctx, clamp, lerp, eio, eo, back, P, mat, mesh, box, cyl, sphere,
  person, pose, wpos, toScreen, rr, card, drawIcon, ring, buildTimeline, cueFn, captions, profileCard } from '../../engine.js';
import { loadImages, laptop3d, cursor3d, tapWave, lens, mark } from '../../web.js';

// Explica la web: TU COMPATIBILIDAD, con el enfoque «no es solo un número: ves en qué encajáis, punto por punto».
// Portada real del 01/01/2027: bloque «Tu compatibilidad con este piso · 92 % match» con su desglose (Horarios y rutinas,
// Estilo de vida, Nivel de limpieza, Mascotas y visitas) y la tarjeta «Tus líneas rojas… te avisamos» + «Crear mi perfil de convivencia».
// Formato: MAQUETA nueva (tejado mostaza a dos aguas, puerta azul, cocina con fregadero, gato) + PORTÁTIL en un cuarto nuevo
// (pared crema con rayas oliva, lámpara colgante, cuadro) con la portada real en movimiento + BALANZA 3D («lo que te importa pesa más»).
// Capturas sin sesión; la línea «Perfiles verificados» de la portada va desenfocada (aún no existe). Los % del piso dibujado son ilustrativos.
const TIMING = window.TIMING, GUION = window.GUION;
renderer.toneMappingExposure = 1.05;
await Promise.all(['500 30px Inter', '600 46px Inter', '400 30px Inter', '500 56px Fraunces', 'italic 400 44px Fraunces', '600 56px Fraunces', '600 50px Fraunces'].map((f) => document.fonts.load(f)));
const IM = await loadImages('assets/web/2027-01-01/', ['escritorio-matching', 'movil-compat', 'movil-rojas']);
const DESK = IM['escritorio-matching'], MCOMP = IM['movil-compat'], MROJ = IM['movil-rojas'];
const BG = 0xf5efe1;
const camAt = (cam, p, l) => { cam.position.set(...p); cam.lookAt(...l); };
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const tapK = (t, at) => 1 - Math.abs(clamp((t - at) / .16, -1, 1));
const walkPose = (p, t, w, o = {}) => pose(p, { llx: Math.sin(t * 9) * .45 * w, rlx: -Math.sin(t * 9) * .45 * w, lax: -Math.sin(t * 9) * .3 * w, rax: Math.sin(t * 9) * .3 * w, bob: Math.abs(Math.sin(t * 9)) * .02 * w + Math.sin(t * 2) * .006 * (1 - w), ...o });
const wave = (t, ph = 0) => ({ rax: -2.5 + Math.sin(t * 9 + ph) * .1, raz: .45 + Math.sin(t * 9 + ph) * .28, rex: -.1 });
const pill = (g, a, txt, y = 1717) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = '600 25px Inter'; const w = g.measureText(txt).width + 44; g.fillStyle = 'rgba(31,27,22,.82)'; rr(g, W / 2 - w / 2, y - 25, w, 48, 24); g.fill(); g.fillStyle = '#FAF7F2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, y); g.restore(); };
function stamp(g, x, y, txt, a, rot = -.12, col = '#C75B3C', fs = 50) {
  if (a <= 0) return; g.save(); g.globalAlpha = clamp(a * 2); g.translate(x, y); g.rotate(rot); const s = lerp(1.6, 1, eo(a)); g.scale(s, s);
  g.font = `600 ${fs}px Fraunces`; const w = g.measureText(txt).width + 56;
  g.fillStyle = 'rgba(255,253,249,.95)'; rr(g, -w / 2, -fs * .84, w, fs * 1.68, 16); g.fill();
  g.strokeStyle = col; g.lineWidth = 6; rr(g, -w / 2, -fs * .84, w, fs * 1.68, 16); g.stroke();
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 4); g.restore();
}
function bubbleQ(g, x, y, a) { if (a <= 0) return; g.save(); g.globalAlpha = clamp(a * 2); g.translate(x, y); const s = back(a); g.scale(s, s); g.fillStyle = '#FFFDF9'; g.shadowColor = 'rgba(80,50,20,.25)'; g.shadowBlur = 20; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill(); g.beginPath(); g.moveTo(-14, 36); g.lineTo(0, 64); g.lineTo(14, 36); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = '#C75B3C'; g.font = '600 58px Fraunces'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, 4); g.restore(); }
// etiqueta con icono que sale de un punto de la maqueta
function tag(g, p, txt, icon, a, col = '#6B7A4F') {
  if (a <= 0) return; g.save(); g.globalAlpha = clamp(a * 1.6); g.translate(p.x, p.y); const s = .6 + back(a) * .4; g.scale(s, s);
  g.font = '600 32px Inter'; const w = g.measureText(txt).width + 94, h = 66;
  g.shadowColor = 'rgba(80,50,20,.28)'; g.shadowBlur = 22; g.shadowOffsetY = 8; g.fillStyle = '#FFFDF9'; rr(g, -w / 2, -h - 18, w, h, 33); g.fill(); g.shadowColor = 'transparent';
  g.beginPath(); g.moveTo(-12, -19); g.lineTo(0, 0); g.lineTo(12, -19); g.fill();
  g.fillStyle = col; g.beginPath(); g.arc(-w / 2 + 36, -h / 2 - 18, 22, 0, 7); g.fill(); drawIcon(g, icon, -w / 2 + 36, -h / 2 - 18, 26, '#fff');
  g.fillStyle = '#1F1B16'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(txt, -w / 2 + 70, -h / 2 - 17); g.restore();
}
// tarjeta con el desglose por áreas (dibujada, ilustrativa)
const AREAS = [['Horarios y rutinas', 94, 'Horarios'], ['Estilo de vida', 86, 'estilo'], ['Nivel de limpieza', 90, 'limpieza'], ['Mascotas y visitas', 68, 'mascotas']];
function bars(g, x, y, w, a, ks, total = 92) {
  if (a <= 0) return; g.save(); g.globalAlpha = clamp(a * 1.5); g.translate(0, (1 - eo(a)) * 40);
  const h = 118 + AREAS.length * 74;
  g.shadowColor = 'rgba(80,50,20,.22)'; g.shadowBlur = 34; g.shadowOffsetY = 10; g.fillStyle = '#FFFDF9'; rr(g, x, y, w, h, 34); g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = '#6B7A4F'; g.font = '600 76px Fraunces'; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillText(String(total), x + 40, y + 92);
  g.fillStyle = '#5b534b'; g.font = '500 32px Inter'; g.fillText('% con este piso', x + 140, y + 88);
  AREAS.forEach(([lbl, pct], i) => {
    const k = ks[i]; const yy = y + 150 + i * 74; g.globalAlpha = clamp(a * 1.5) * (.3 + .7 * clamp(k * 3));
    g.fillStyle = '#1F1B16'; g.font = '500 30px Inter'; g.textAlign = 'left'; g.fillText(lbl, x + 40, yy);
    g.font = '600 30px Inter'; g.textAlign = 'right'; g.fillText(Math.round(pct * eo(k)) + '%', x + w - 40, yy);
    g.fillStyle = '#EFE6D8'; rr(g, x + 40, yy + 14, w - 80, 14, 7); g.fill();
    g.fillStyle = pct >= 80 ? '#6B7A4F' : '#D4A24C'; rr(g, x + 40, yy + 14, Math.max(14, (w - 80) * pct / 100 * eo(k)), 14, 7); g.fill();
  });
  g.restore(); return h;
}

// reparto nuevo
const CARLA = { skin: 0xf0c3a4, shirt: 0x6f9a8d, pants: 0x3a3f4b, hair: 'bun', hc: 0x8a4a2a };
const YAGO = { skin: 0xc98f68, shirt: 0xe2b04a, pants: 0x2b3140, hair: 'buzz', hc: 0x1b1210, beard: true };
const INES = { skin: 0x8d5a3c, shirt: 0xc75b3c, pants: 0x34405a, hair: 'curly', hc: 0x151010 };
const TU = { skin: 0xe8b896, shirt: 0x3d5a80, pants: 0x5a4a3a, hair: 'long', hc: 0x5a3a22 };

// ════════ la maqueta: 3 cuartos a la izquierda, cuarto al fondo derecha, cocina y salón delante; tejado mostaza a dos aguas ════════
const DH = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(BG); s.fog = new THREE.Fog(BG, 38, 70);
  const ground = mesh(new THREE.PlaneGeometry(120, 120), mat(0xece2cc), 0, -.21, 0, false); ground.rotation.x = -Math.PI / 2; s.add(ground);
  box(s, 1.2, .03, 3.4, 0xf6ecda, 1.55, -.19, 5.9, { cast: false });
  const lawn = mesh(new THREE.PlaneGeometry(10, 3.2), mat(0xc3d39c), .2, -.2, 6.1, false); lawn.rotation.x = -Math.PI / 2; s.add(lawn);
  const house = new THREE.Group(); s.add(house);
  const wallC = 0xfffaf1, cut = 0xc75b3c, wh = 1.15;
  box(house, 5.0, .2, 8.4, 0xe4d6bf, 0, -.1, 0);
  box(house, 2.7, .02, 8.0, 0xcfa983, -1.0, .01, 0, { cast: false });
  box(house, 1.9, .02, 8.0, 0xf0e6d4, 1.35, .01, 0, { cast: false });
  const wall = (w, d, x, z) => { box(house, w, wh, d, wallC, x, wh / 2, z); box(house, w + .002, .03, d + .002, cut, x, wh + .015, z, { cast: false }); };
  wall(5.0, .14, 0, -4.13); wall(.14, 8.4, -2.43, 0); wall(.14, 8.4, 2.43, 0);
  wall(3.6, .14, -.7, 4.13); wall(.4, .14, 2.23, 4.13);
  wall(2.7, .1, -1.0, -1.35); wall(2.7, .1, -1.0, 1.35);
  [-2.75, 0, 2.75].forEach((z) => { wall(.1, .95, .38, z - .85); wall(.1, .95, .38, z + .85); });
  wall(1.3, .1, 1.77, -1.6);
  const door = new THREE.Group(); door.position.set(1.1, 0, 4.13); house.add(door); box(door, .9, 1.05, .06, 0x3d5a80, .45, .525, 0); sphere(door, .04, 0xd4a24c, .8, .55, .05, 0);
  const bed = (x, z, col, ry = 0) => { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; house.add(b); box(b, 1.0, .3, 1.7, 0xeee6da, 0, .15, 0); if (col) box(b, 1.02, .08, 1.3, col, 0, .33, .2); box(b, .7, .1, .3, 0xffffff, 0, .34, -.62); box(b, 1.0, .5, .08, 0x7a5a3e, 0, .25, -.86); return b; };
  bed(-1.8, -3.0, 0x6f9a8d); bed(-1.8, -.25, 0xd4a24c); bed(1.75, -3.1, 0xc75b3c); bed(-1.8, 2.5, null);
  const glow = (x, z, w, d) => { const m = mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: 0xffd9a8, transparent: true, opacity: 0, depthWrite: false }), x, .04, z, false); m.rotation.x = -Math.PI / 2; house.add(m); return m; };
  const freeGlow = glow(-1.0, 2.75, 2.6, 2.6);
  // despertador en el cuarto de Carla (horarios)
  box(house, .4, .45, .4, 0x8a6446, -.6, .225, -3.7); const alarm = cyl(house, .1, .1, .08, 0xc75b3c, -.6, .56, -3.7, 16); alarm.rotation.x = Math.PI / 2;
  // cuarto de Yago: estantería con discos; cuarto de Inés: escritorio con planta
  box(house, .12, .8, .9, 0xa07850, -.1, .4, .2); [0x3d5a80, 0xd4a24c, 0x9a6fb0].forEach((c, i) => box(house, .1, .22, .16, c, -.1, .3 + i * .22, .0 + i * .15));
  box(house, .7, .05, .4, 0xa07850, 1.0, .7, -3.75); box(house, .3, .2, .02, 0x2a2622, 1.0, .83, -3.85);
  // cocina: encimera con fregadero y platos
  const kit = new THREE.Group(); kit.position.set(2.15, 0, .2); house.add(kit);
  box(kit, .5, .85, 1.8, 0xfbf6ee, 0, .425, 0); box(kit, .54, .05, 1.84, 0x8a6446, 0, .87, 0);
  box(kit, .32, .04, .5, 0xb8c4cc, -.02, .9, -.3); cyl(kit, .1, .1, .04, 0xffffff, 0, .92, .35, 14); cyl(kit, .1, .1, .04, 0xeadfce, 0, .96, .35, 14);
  // salón: sofá lavanda, alfombra mostaza, mesita
  const sofa = new THREE.Group(); sofa.position.set(2.0, 0, 2.8); sofa.rotation.y = -Math.PI / 2; house.add(sofa);
  box(sofa, 1.5, .36, .7, 0x9a8fc0, 0, .18, 0); box(sofa, 1.5, .42, .16, 0x9a8fc0, 0, .5, -.28);
  box(house, 1.3, .015, 1.5, 0xe7c27a, 1.2, .02, 2.8, { cast: false });
  cyl(house, .3, .3, .35, 0xa07850, 1.0, .175, 2.8, 14);
  // gato en la alfombra
  const cat = new THREE.Group(); cat.position.set(1.15, 0, 1.75); cat.rotation.y = .6; house.add(cat); const catC = 0x8a8a8a;
  sphere(cat, .16, catC, 0, .17, 0, 1).scale.set(.85, .9, 1.25); const chd = sphere(cat, .11, catC, 0, .33, .16, 1);
  [-.06, .06].forEach((x) => cat.add(mesh(new THREE.ConeGeometry(.04, .08, 4), mat(catC), x, .44, .15)));
  const tail = cyl(cat, .025, .02, .32, catC, 0, .25, -.22, 6); tail.rotation.x = -.7;
  const plant = (x, z, sc = 1) => { const pot = new THREE.Group(); pot.position.set(x, 0, z); pot.scale.setScalar(sc); house.add(pot); cyl(pot, .16, .12, .3, 0x6f9a8d, 0, .15, 0, 8); for (let i = 0; i < 6; i++) { const lf = sphere(pot, .17, [0x5a8a4f, 0x6b8f4f][i % 2], Math.cos(i) * .1, .45 + (i % 3) * .12, Math.sin(i * 2) * .1, 0); lf.scale.set(.7, 1.2, .7); } return pot; };
  plant(2.1, 3.8, .8); plant(-.2, -2.0, .6); plant(.75, 1.5, .6);
  // tejado mostaza a dos aguas
  const roof = new THREE.Group(); roof.position.y = wh; house.add(roof);
  const sl = 0.52; [-1, 1].forEach((sd) => { const m = box(roof, 2.95, .14, 8.9, 0xd4a24c, sd * 1.27, .72, 0); m.rotation.z = -sd * sl; });
  box(roof, .2, .2, 8.95, 0xb5862f, 0, 1.4, 0);
  [[5.0, .14, 0, -4.13], [5.0, .14, 0, 4.13], [.14, 8.4, -2.43, 0], [.14, 8.4, 2.43, 0]].forEach(([w, d, x, z]) => box(roof, w, .34, d, 0xfffaf1, x, -.16, z));
  const gab = new THREE.Shape(); gab.moveTo(-2.5, 0); gab.lineTo(2.5, 0); gab.lineTo(0, 1.38); gab.closePath();
  [-4.18, 4.18].forEach((z) => { const gm = new THREE.Mesh(new THREE.ShapeGeometry(gab), mat(0xfffaf1, { side: THREE.DoubleSide })); gm.position.z = z; roof.add(gm); });
  const win = new THREE.Mesh(new THREE.CircleGeometry(.32, 20), mat(0xbfe0ee)); win.position.set(0, .55, 4.2); roof.add(win);
  const tree = (x, z, sc) => { const g = new THREE.Group(); g.position.set(x, -.2, z); g.scale.setScalar(sc); s.add(g); cyl(g, .12, .16, .8, 0x8a6446, 0, .4, 0, 7); sphere(g, .62, 0x87a865, 0, 1.15, 0, 0); sphere(g, .45, 0x6b8f4f, .25, 1.55, .1, 0); return g; };
  const trees = [tree(-3.9, 6.0, 1.0), tree(4.4, 6.2, 1.15), tree(4.3, -2.2, 1.2), tree(-4.2, -2.0, .95)];
  const mk = (o, x, z, ry) => { const p = person(o); p.position.set(x, 0, z); p.rotation.y = ry; house.add(p); return p; };
  const carla = mk(CARLA, -1.0, -2.3, .5), yago = mk(YAGO, -.9, .45, .8), ines = mk(INES, 1.3, -2.3, -.6);
  const tu = person(TU); s.add(tu);
  const phone = box(tu.userData.R.hand, .08, .14, .015, 0x1f1b16, 0, -.03, .06); phone.visible = false;
  const suit = new THREE.Group(); s.add(suit); box(suit, .36, .5, .2, 0xc75b3c, 0, .27, 0); box(suit, .2, .03, .03, 0x222, 0, .58, 0);
  s.add(new THREE.HemisphereLight(0xfffaf2, 0xd8c0a4, 1.45));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.5); sun.position.set(-6, 11, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -9, right: 10, top: 11, bottom: -9, near: 1, far: 45 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
  const cam = new THREE.PerspectiveCamera(38, W / H, .1, 200);
  const PEOPLE = [carla, yago, ines];
  function state(t, o = {}) {
    const st = (Math.sin(t * 1.6) + 1) / 2;
    const r = eio(o.roof || 0); roof.visible = r < .99; roof.position.set(r * 3, wh + r * 9, -r * 2); roof.rotation.set(-r * .6, 0, -r * .5);
    if (o.wave) { PEOPLE.forEach((p, i) => pose(p, wave(t, i))); carla.rotation.y = lerp(.5, 2.2, o.wave); yago.rotation.y = lerp(.8, 2.0, o.wave); ines.rotation.y = lerp(-.6, -2.4, o.wave); }
    else {
      pose(carla, { lax: -.2, rax: -.3 - st * .1, hx: .1, hy: Math.sin(t * .8) * .3 }); carla.rotation.y = .5;
      pose(yago, { rax: -.5 + Math.sin(t * 3) * .2, lax: -.5 - Math.sin(t * 3) * .2, rex: -.8, lex: -.8, hy: Math.sin(t * 2.6) * .25, bob: Math.abs(Math.sin(t * 5.2)) * .02 }); yago.rotation.y = .8;
      pose(ines, { rax: -1.2 + Math.sin(t * 3) * .15, rex: -.5, hy: Math.sin(t) * .15 }); ines.rotation.y = -.6;
    }
    freeGlow.material.opacity = (o.free ?? 0) * (.45 + .2 * Math.sin(t * 5));
    door.rotation.y = -eio(o.door || 0) * 1.4;
    tail.rotation.z = Math.sin(t * 3.2) * .4; chd.rotation.y = Math.sin(t * .9) * .3;
    alarm.rotation.z = (o.ring || 0) * Math.sin(t * 40) * .25;
    const v = o.tu; tu.visible = !!v; suit.visible = !!(v && v.suit !== false); phone.visible = !!(v && v.phone);
    if (v) { tu.position.set(v.x, 0, v.z); tu.rotation.y = v.ry; walkPose(tu, t, v.walk || 0, v.pose || {}); suit.position.set(v.x + .38 * Math.cos(v.ry), 0, v.z - .38 * Math.sin(v.ry)); suit.rotation.y = v.ry; }
    trees.forEach((tr, i) => { tr.rotation.z = Math.sin(t * 1.2 + i) * .03; });
  }
  return { s, cam, house, state, carla, yago, ines, PEOPLE, tu };
})();
const headP = (p) => toScreen(wpos(p.userData.head, 0, .1, 0), DH.cam);
const hp3 = (x, y, z) => toScreen(wpos(DH.house, x, y, z), DH.cam);

// ════════ el cuarto del portátil (pared crema con rayas oliva, lámpara colgante, cuadro con casita) ════════
const LP = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xf4ecda);
  const fl = mesh(new THREE.PlaneGeometry(40, 30), mat(0xcfb38c), 0, 0, 4, false); fl.rotation.x = -Math.PI / 2; s.add(fl);
  box(s, 26, 12, .2, 0xf6eedc, 0, 6, -3.4);
  for (let i = -12; i <= 12; i++) box(s, .28, 12, .04, 0xe3e5c6, i * .9, 6, -3.28, { cast: false });
  // cuadro con casita
  box(s, 1.9, 1.5, .08, 0xa07850, -3.0, 6.3, -3.24); box(s, 1.7, 1.3, .02, 0xfff7e8, -3.0, 6.3, -3.19);
  box(s, .8, .5, .02, 0x6f9a8d, -3.0, 6.0, -3.17); const rf = new THREE.Mesh(new THREE.ShapeGeometry((() => { const g = new THREE.Shape(); g.moveTo(-.5, 0); g.lineTo(.5, 0); g.lineTo(0, .4); g.closePath(); return g; })()), mat(0xc75b3c)); rf.position.set(-3.0, 6.25, -3.16); s.add(rf);
  // lámpara colgante
  cyl(s, .02, .02, 3.0, 0x2a2622, 1.6, 9.2, -.8, 6); const shade = new THREE.Mesh(new THREE.ConeGeometry(.55, .5, 18, 1, true), mat(0xd4a24c, { side: THREE.DoubleSide })); shade.position.set(1.6, 7.5, -.8); s.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.14, 12, 8), new THREE.MeshBasicMaterial({ color: 0xfff2c8 })); bulb.position.set(1.6, 7.3, -.8); s.add(bulb);
  // estantería baja con libros
  box(s, 2.6, .1, .5, 0xa07850, 3.4, 5.0, -3.1);
  [0xc75b3c, 0x6f9a8d, 0xd4a24c, 0x9a8fc0, 0x3d5a80].forEach((c, i) => box(s, .2, .5 + (i % 2) * .12, .34, c, 2.5 + i * .24, 5.3 + (i % 2) * .06, -3.05));
  // mesa
  box(s, 8, .16, 3.8, 0xf3e3c6, 0, 2.0, -.6); [[-3.7, -2.2], [3.7, -2.2], [-3.7, 1.0], [3.7, 1.0]].forEach(([x, z]) => box(s, .14, 2.0, .14, 0x8a6446, x, 1.0, z));
  const lp = laptop3d(s, { body: 0xcfd4d8 }); lp.g.position.set(0, 2.08, -.4);
  const cur = cursor3d(lp, { size: .1 });
  const cac = new THREE.Group(); cac.position.set(2.8, 2.08, -.2); s.add(cac); cyl(cac, .22, .18, .34, 0xc75b3c, 0, .17, 0, 10); const cb = cyl(cac, .14, .14, .6, 0x6b8f4f, 0, .6, 0, 8); sphere(cac, .14, 0x6b8f4f, 0, .9, 0, 0); cyl(cac, .07, .07, .3, 0x6b8f4f, .18, .6, 0, 6).rotation.z = -.8;
  const nb = new THREE.Group(); nb.position.set(-2.6, 2.09, .2); nb.rotation.y = .3; s.add(nb); box(nb, .9, .06, 1.2, 0x6f9a8d, 0, 0, 0); box(nb, .06, .02, 1.0, 0xc75b3c, .38, .04, 0);
  s.add(new THREE.HemisphereLight(0xfffaf2, 0xe0c9ac, 1.5));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.2); sun.position.set(-5, 10, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 9, bottom: -5, near: 1, far: 40 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
  const cam = new THREE.PerspectiveCamera(36, W / H, .1, 100);
  function state(t) { cur.at(0, 0, 0, 0); shade.rotation.z = Math.sin(t * 1.3) * .04; }
  return { s, cam, lp, cur, state };
})();
const WIDE = { p: [4.4, 5.6, 8.8], l: [0, 3.3, -1.2] };
const ctr = (r) => [r[0] + r[2] / 2, r[1] + r[3] / 2];
function markScreen(g, [x, y, w, h], k, col = '#C75B3C') { if (k <= 0) return; const a = LP.lp.screen(LP.cam, x, y), b = LP.lp.screen(LP.cam, x + w, y + h), m = 8 + (1 - eo(k)) * 30; g.save(); g.globalAlpha = clamp(k * 2); g.strokeStyle = col; g.lineWidth = 8; const hh = b.y - a.y + m * 2; rr(g, a.x - m, a.y - m, b.x - a.x + m * 2, hh, Math.min(hh / 2, 40)); g.stroke(); g.restore(); }
const DK = { card: [703, 138, 545, 412], pct: [735, 198, 481, 79], b: [[735, 334, 481, 36], [735, 384, 481, 36], [735, 434, 481, 36], [735, 484, 481, 36]] };
const MC = { card: [20, 23, 350, 383], pct: [44, 75, 302, 66], b: [[44, 197, 302, 36], [44, 247, 302, 36], [44, 297, 302, 36], [44, 347, 302, 36]] };
const MR = { rojas: [21, 15, 349, 160], crear: [20, 212, 285, 52], decides: [20, 284, 350, 40], txt: [46, 75, 300, 95] };

// ════════ la balanza: lo que más te importa pesa más ════════
const BL = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xf2eedd);
  const fl = mesh(new THREE.PlaneGeometry(60, 40), mat(0xe9dcc2), 0, 0, 0, false); fl.rotation.x = -Math.PI / 2; s.add(fl);
  box(s, 40, 16, .2, 0xe4e9d0, 0, 8, -5);
  cyl(s, 3.4, 3.6, .25, 0xf8eedc, 0, .125, 0, 40);
  const bal = new THREE.Group(); s.add(bal);
  cyl(bal, .9, 1.1, .3, 0xc75b3c, 0, .4, 0, 20); cyl(bal, .13, .13, 3.0, 0x8a6446, 0, 1.9, 0, 10);
  const piv = new THREE.Group(); piv.position.set(0, 3.4, 0); bal.add(piv); sphere(bal, .2, 0xd4a24c, 0, 3.4, 0, 1);
  box(piv, 4.7, .14, .22, 0xd4a24c, 0, 0, 0);
  const pans = [-1, 1].map((sd) => {
    const g = new THREE.Group(); s.add(g);
    [[.5, 0], [-.5, 0]].forEach(([x]) => { const st = cyl(g, .015, .015, 1.55, 0x5b4a3a, x * .9, .78, 0, 4); st.rotation.z = x * .33; });
    cyl(g, 1.0, .8, .12, 0xfbf6ee, 0, 0, 0, 24); return { g, sd };
  });
  const blk = (w, col) => { const b = new THREE.Group(); s.add(b); box(b, w, w, w, col, 0, w / 2, 0); return b; };
  const B = { hor: blk(.95, 0xc75b3c), lim: blk(.8, 0x6b7a4f), die: blk(.42, 0x9a8fc0) };
  // casita del piso que cruza la línea roja (a la derecha)
  const hs = new THREE.Group(); hs.position.set(6.2, 0, .5); s.add(hs);
  box(hs, 1.8, 1.3, 1.6, 0xfffaf1, 0, .65, 0); const rA = box(hs, 1.2, .1, 1.8, 0x6f9a8d, -.45, 1.55, 0); rA.rotation.z = .65; const rB = box(hs, 1.2, .1, 1.8, 0x6f9a8d, .45, 1.55, 0); rB.rotation.z = -.65;
  box(hs, .4, .7, .04, 0x3d5a80, 0, .35, .81); box(hs, .35, .3, .04, 0xbfe0ee, -.5, .85, .81); box(hs, .35, .3, .04, 0xbfe0ee, .5, .85, .81);
  const chim = box(hs, .2, .5, .2, 0xc75b3c, .45, 1.9, -.3);
  const puff = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 8), new THREE.MeshLambertMaterial({ color: 0xe8e2d6, transparent: true })); hs.add(m); return m; });
  const redLine = box(s, .16, .03, 4.2, 0xd2452f, 4.4, .03, .5, { cast: false });
  const tu = person(TU); tu.position.set(-3.6, 0, .9); tu.rotation.y = .5; s.add(tu);
  s.add(new THREE.HemisphereLight(0xfffaf2, 0xdcc6a8, 1.5));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.4); sun.position.set(-6, 12, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -6, near: 1, far: 45 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
  const cam = new THREE.PerspectiveCamera(36, W / H, .1, 120);
  function state(t, { drop1 = 0, drop2 = 0, point = 0, red = 0, warn = 0 } = {}) {
    const tilt = lerp(-.14, .24, eo(drop1) * .65 + eo(drop2) * .35) + Math.sin(t * 2.2) * .012;
    piv.rotation.z = tilt;
    const ends = pans.map(({ g, sd }) => { const e = wpos(piv, sd * 2.2, 0, 0); g.position.set(e.x, e.y - 1.55, e.z); return g.position; });
    const top = (p) => p.y + .06;
    const L = ends[0], R = ends[1];
    B.die.position.set(R.x, top(R), R.z);
    const fall = (b, k, dx, y0) => { const f = eio(k); b.position.set(L.x + dx, lerp(y0, top(L), f * f), L.z); b.visible = k > 0; b.rotation.y = (1 - f) * 1.2; };
    fall(B.hor, drop1, -.35, 9); fall(B.lim, drop2, .45, 9);
    pose(tu, { rax: lerp(-.1, -2.3, point), raz: lerp(-.1, -.3, point), rex: -.1, hy: Math.sin(t) * .2, bob: Math.sin(t * 2) * .006 });
    redLine.visible = false;
    hs.position.x = lerp(9.5, 5.6, eio(red)); hs.rotation.y = Math.sin(t * 6) * .05 * warn;
    puff.forEach((m, i) => { const k = ((t * .5 + i / 3) % 1); m.position.set(.45 + k * .3, 2.3 + k * 1.2, -.3); m.scale.setScalar(.6 + k * 1.2); m.material.opacity = (1 - k) * .9 * red; });
    chim.visible = true;
  }
  return { s, cam, state, B, hs, tu, pans };
})();
const bp = (o, y = 0) => toScreen(wpos(o, 0, y, 0), BL.cam);

const SC = [];
// 1 · gancho: la maqueta con tejado; «92 %» gigante encima … «¿pero en qué?»
SC.push({
  id: 'hook', markY: 1850, pre: .1, post: .35, scene: DH.s,
  sfx: [{ at: .05, k: 'whoosh', v: .5 }, { at: ['encaja', 1, -.1], k: 'pop' }, { at: ['encaja', 1, .3], k: 'ding', v: .6 }, { at: ['qué', 1, -.1], k: 'pop' }, { at: ['qué', 1, .1], k: 'pop', v: .8 }, { at: ['qué', 1, .25], k: 'pop', v: .8 }],
  update(t, c) {
    const k = eio(P(t, 0, 3.0));
    camAt(DH.cam, mix3([-9.5, 9.0, 24.0], [-6.5, 15.5, 21.0], k), mix3([.4, 1.6, .5], [0, 1.0, -.6], k));
    DH.state(t, { tu: { x: 1.55, z: 6.4, ry: Math.PI + Math.sin(t * 1.5) * .3, walk: 0, suit: true, pose: { hx: -.25 } } });
    return DH.cam;
  },
  overlay(g, t, c) {
    const e = c('encaja', 1, -.15), r = P(t, e, .35), p = { x: W / 2, y: 720 };
    ring(g, p.x, p.y, 92, { a: r, s: (.7 + back(r) * .3) * 1.6, r: 90, k: eo(P(t, e, 1.0)) });
    const q = c('qué', 1, -.15);
    [[-250, 40], [250, -20], [190, 190]].forEach(([dx, dy], i) => bubbleQ(g, p.x + dx, p.y + dy, P(t, q + i * .12, .3)));
    const a = P(t, q + .1, .3); card(g, W / 2, 1560, '¿Pero en qué?', { a, s: .8 + back(a) * .2, fs: 56, bg: '#C75B3C', fg: '#fff' });
  },
});
// 2 · la portada real en el portátil: «Tu compatibilidad con este piso» → el número y el desglose, punto por punto
SC.push({
  id: 'web', markY: 1850, pre: .15, post: .4, scene: LP.s,
  sfx: [{ at: .05, k: 'whoosh', v: .6 }, { at: ['número', 1, -.05], k: 'tap' }, { at: ['número', 1, .15], k: 'pop' }, { at: ['encajáis', 1, 0], k: 'whoosh', v: .4 }, { at: ['punto', 1, 0], k: 'pop', v: .8 }, { at: ['por', 1, 0], k: 'pop', v: .8 }, { at: ['punto', 2, 0], k: 'pop', v: .8 }, { at: ['punto', 2, .25], k: 'ding', v: .5 }],
  update(t, c) {
    LP.state(t);
    const k1 = eio(P(t, 0, 1.2)), k2 = eio(P(t, c('número', 1, -.6), .8)), k3 = eio(P(t, c('encajáis', 1, -.2), .8));
    const S = LP.lp.scrCam(640, 400, 1330), Z = LP.lp.scrCam(975, 300, 760), Z2 = LP.lp.scrCam(975, 360, 640);
    camAt(LP.cam, mix3(mix3(mix3(WIDE.p, S.p, k1), Z.p, k2), Z2.p, k3), mix3(mix3(mix3(WIDE.l, S.l, k1), Z.l, k2), Z2.l, k3));
    const sc = LP.lp.show(DESK, lerp(0, 60, eio(P(t, .2, 1.4))));
    const tn = c('número', 1, -.05), [px, py] = ctr(DK.pct), m = eio(P(t, tn - .7, .55));
    const tb = c('encajáis', 1, 0), [bx, by] = ctr(DK.b[3]), m2 = eio(P(t, tb, .9));
    LP.cur.at(lerp(lerp(560, px - 120, m), bx + 150, m2), lerp(lerp(500, py, m), by, m2), tapK(t, tn), P(t, .4, .3));
    return LP.cam;
  },
  overlay(g, t, c) {
    const tn = c('número', 1, -.05);
    markScreen(g, DK.pct, P(t, tn - .1, .3) * (1 - P(t, c('encajáis', 1, -.1), .3)));
    tapWave(g, LP.lp.screen(LP.cam, ...ctr(DK.pct)), P(t, tn, .45));
    const cues = [c('punto', 1, -.1), c('por', 1, -.1), c('punto', 2, -.1), c('punto', 2, .15)];
    DK.b.forEach((r, i) => markScreen(g, r, P(t, cues[i], .25) * (1 - P(t, cues[i] + .55, .25)), i === 3 ? '#D4A24C' : '#6B7A4F'));
    const a = P(t, c('encajáis', 1, -.1), .3); card(g, W / 2, 1560, 'No solo un número', { icon: 'check', a, s: .8 + back(a) * .2, fs: 44, bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
    pill(g, P(t, .5, .3), 'vive-conmigo.es · la portada', 1660);
  },
});
// 3 · la maqueta sin tejado: cada área sale de su sitio (despertador, salón, cocina, gato) y se rellena su barra
SC.push({
  id: 'desglose', pre: .12, post: .5, scene: DH.s,
  sfx: [{ at: .05, k: 'whoosh', v: .6 }, { at: ['Horarios', 1, 0], k: 'pop' }, { at: ['estilo', 1, 0], k: 'pop' }, { at: ['limpieza', 1, 0], k: 'pop' }, { at: ['mascotas', 1, 0], k: 'pop' }, { at: ['visitas', 1, .2], k: 'ding', v: .5 }],
  update(t, c) {
    const k = eio(P(t, 0, 1.4));
    camAt(DH.cam, mix3([-6.5, 15.5, 21.0], [.4, 23.5, 12.5], k), mix3([0, 1.0, -.6], [.2, 0, -.9], k));
    DH.state(10 + t, { roof: P(t, 0, .9), ring: P(t, c('Horarios', 1, -.1), .2) * (1 - P(t, c('Horarios', 1, .8), .2)) });
    return DH.cam;
  },
  overlay(g, t, c) {
    const cs = [c('Horarios', 1, -.1), c('estilo', 1, -.1), c('limpieza', 1, -.1), c('mascotas', 1, -.1)];
    const pts = [hp3(-.6, .9, -3.7), hp3(-.1, 1.1, .2), hp3(2.15, 1.1, .2), hp3(1.15, .6, 1.75)];
    const T = [['Horarios', 'clock', '#C75B3C'], ['Estilo de vida', 'heart', '#9A6FB0'], ['Limpieza', 'check', '#6B7A4F'], ['Mascotas y visitas', 'paw', '#D4A24C']];
    pts.forEach((p, i) => tag(g, p, T[i][0], T[i][1], P(t, cs[i], .3), T[i][2]));
    const a = P(t, cs[0] - .2, .35);
    bars(g, 110, 1240, W - 220, a, cs.map((x) => P(t, x, .7)));
    pill(g, P(t, .3, .3), 'Ejemplo ilustrativo', 1700);
  },
});
// 4 · tu perfil de convivencia: Tú en el jardín con el móvil; botón real «Crear mi perfil de convivencia» y preguntas rápidas → afinar
SC.push({
  id: 'perfil', pre: .12, post: .45, scene: DH.s,
  sfx: [{ at: ['perfil', 1, 0], k: 'tap' }, { at: ['preguntas', 1, 0], k: 'pop', v: .8 }, { at: ['rápidas', 1, 0], k: 'pop', v: .8 }, { at: ['empezar', 1, 0], k: 'pop', v: .8 }, { at: ['afinar', 1, -.1], k: 'whoosh', v: .4 }, { at: ['afinar', 1, .1], k: 'pop', v: .8 }, { at: ['afinar', 1, .3], k: 'ding', v: .5 }],
  update(t, c) {
    const k = eio(P(t, 0, 1.3));
    camAt(DH.cam, mix3([.4, 23.5, 12.5], [4.6, 3.4, 11.8], k), mix3([.2, 0, -.9], [1.0, 1.6, 6.0], k));
    DH.state(20 + t, { roof: 1, tu: { x: 1.55, z: 6.5, ry: .35, walk: 0, suit: false, phone: true, pose: { rax: -1.1, rex: -1.2, hx: .35, hy: Math.sin(t * 1.2) * .08 } } });
    return DH.cam;
  },
  overlay(g, t, c) {
    const tp = c('perfil', 1, -.2), l = P(t, tp - .15, .35) * (1 - P(t, c('preguntas', 1, -.3), .3));
    if (l > 0) { const at = lens(g, MROJ, [10, 195, 370, 135], 110, 560, 860, { a: l }); mark(g, at, MR.crear, P(t, tp + .15, .3)); }
    const rows = [['clock', '¿A qué hora te levantas?', 'preguntas'], ['nocig', '¿Fumas?', 'rápidas'], ['paw', '¿Tienes mascota?', 'empezar'],
      ['check', 'Turnos de limpieza', 'afinar', 0], ['moon', 'Ruido y sueño ligero', 'afinar', .15], ['heart', 'Visitas y pareja', 'afinar', .3]]
      .map(([icon, text, w, d = 0], i) => ({ icon, text, a: P(t, c(w, 1, -.1 + d), .3), bg: i > 2 ? '#EEF0E2' : undefined, ic: i > 2 ? '#6B7A4F' : '#C75B3C' }));
    const a = P(t, c('preguntas', 1, -.3), .35);
    profileCard(g, 110, 1340, { name: 'Tu perfil de convivencia', color: '#3D5A80', rows, a, s: .9 + back(a) * .1, w: 620 });
    const af = P(t, c('afinar', 1, -.1), .3); card(g, 830, 1560, 'Para afinar', { a: af, s: .8 + back(af) * .2, fs: 32, bg: '#6B7A4F', fg: '#fff' });
    const rp = P(t, c('preguntas', 1, 0), .3) * (1 - af); card(g, 830, 1150, 'Rápido', { a: rp, s: .8 + back(rp) * .2, fs: 32, bg: '#C75B3C', fg: '#fff' });
  },
});
// 5 · la balanza: lo que marcas como importante pesa más; y la línea roja: el piso que la cruza → te avisamos (texto real de la portada)
SC.push({
  id: 'importa', markY: 1850, pre: .15, post: .5, scene: BL.s,
  sfx: [{ at: .05, k: 'whoosh', v: .6 }, { at: ['importa', 1, .25], k: 'tap' }, { at: ['más', 1, .05], k: 'tap' }, { at: ['rojas', 1, 0], k: 'whoosh', v: .5 }, { at: ['cruza', 1, 0], k: 'pop' }, { at: ['avisamos', 1, -.05], k: 'ding', v: .7 }],
  update(t, c) {
    const ti = c('importa', 1, -.05), tm = c('más', 1, -.15), tr = c('rojas', 1, -.3);
    const d1 = P(t, ti - .2, .45), d2 = P(t, tm - .15, .45), red = P(t, tr, .8), warn = P(t, c('cruza', 1, 0), .3);
    BL.state(t, { drop1: d1, drop2: d2, point: eio(P(t, ti - .5, .4)) * (1 - P(t, tr, .4)), red, warn });
    const k0 = eio(P(t, 0, 1.0)), k1 = eio(P(t, tr - .1, 1.0));
    camAt(BL.cam, mix3(mix3([-2.5, 6.5, 19.0], [0, 7.6, 23.5], k0), [5.2, 5.6, 16.0], k1), mix3(mix3([-.5, 3.0, 0], [0, 1.0, 0], k0), [5.0, .6, .3], k1));
    return BL.cam;
  },
  overlay(g, t, c) {
    const ti = c('importa', 1, -.05), tm = c('más', 1, -.15), tr = c('rojas', 1, -.3), out = 1 - P(t, tr, .3);
    const lbl = (o, txt, a, col, y) => { if (a <= 0) return; const p = bp(o, y); card(g, p.x, p.y - 40, txt, { a: a * out, s: .8 + back(a) * .2, fs: 30, bg: col, fg: '#fff' }); };
    lbl(BL.B.die, 'Dieta', P(t, .3, .3), '#9A8FC0', .5);
    lbl(BL.B.hor, 'Horarios', P(t, ti + .2, .3), '#C75B3C', 2.4);
    lbl(BL.B.lim, 'Limpieza', P(t, tm + .25, .3), '#6B7A4F', .9);
    const im = P(t, tm + .3, .3) * out; card(g, W / 2, 1330, 'Lo que más te importa, pesa más', { a: im, s: .8 + back(im) * .2, fs: 38 });
    // línea roja
    const ra = P(t, tr + .3, .3), hsP = bp(BL.hs, 2.6);
    card(g, W / 2 - 160, 620 + 80, 'Línea roja: nada de fumar dentro', { a: ra * (1 - P(t, c('cruza', 1, -.1), .2)), s: .8 + back(ra) * .2, fs: 32, bg: '#D2452F', fg: '#fff' });
    const cz = P(t, c('cruza', 1, -.05), .3); if (cz > 0) ring(g, hsP.x, hsP.y - 40, 88, { a: cz, s: .8 + back(cz) * .2, r: 56 });
    stamp(g, hsP.x - 120, hsP.y + 120, 'Cruza tu línea roja', P(t, c('cruza', 1, .15), .25), -.1, '#D2452F', 40);
    const l = P(t, c('cruza', 1, -.3), .35);
    if (l > 0) { const at = lens(g, MROJ, MR.rojas, 100, 1150, 880, { a: l }); mark(g, at, MR.txt, P(t, c('avisamos', 1, -.2), .3)); }
    const av = P(t, c('avisamos', 1, -.05), .3); card(g, W / 2, 1610, 'Te avisamos', { icon: 'check', a: av, s: .8 + back(av) * .2, fs: 40, bg: '#C75B3C', fg: '#fff', ic: '#fff' });
    pill(g, P(t, tr + .3, .3) * (1 - av), 'En la portada de vive-conmigo.es', 1690);
  },
});
// 6 · cierre: Tú entra con la maleta y los tres compis saludan; panel final con la pregunta
SC.push({
  id: 'cta', pre: .15, post: 1.7, scene: DH.s, merge: [['Vive', 'es', 'vive-conmigo.es']], noMark: true,
  sfx: [{ at: .2, k: 'whoosh', v: .5 }, { at: ['perfil', 1, 0], k: 'pop' }, { at: ['Vive', 1, 0], k: 'pop' }, { at: ['compi', 1, -.1], k: 'ding', v: .6 }],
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
    const e = P(t, c('perfil', 1, -.05), .3); card(g, W / 2, 820, 'Haz tu perfil · Gratis', { icon: 'check', a: e, s: .8 + back(e) * .2, fs: 40, bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
    const a = P(t, c('Vive', 1, -.4), .45); g.save(); g.globalAlpha = a; const y0 = 1060 + (1 - eo(a)) * 60;
    g.shadowColor = 'rgba(60,30,10,.22)'; g.shadowBlur = 40; g.shadowOffsetY = 12; g.fillStyle = 'rgba(255,253,249,.98)'; rr(g, 90, y0, W - 180, 560, 44); g.fill(); g.shadowColor = 'transparent';
    if (window.LOGO) g.drawImage(window.LOGO, W / 2 - 50, y0 + 30, 100, 100);
    const u = P(t, c('Vive', 1, -.05), .3); g.save(); g.translate(W / 2, y0 + 196); g.scale(.85 + back(u) * .15, .85 + back(u) * .15); g.globalAlpha = a * (.2 + .8 * u); g.fillStyle = '#1F1B16'; rr(g, -270, -48, 540, 96, 48); g.fill(); g.fillStyle = '#FAF7F2'; g.font = '600 46px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('vive-conmigo.es', 0, 2); g.restore();
    const b = P(t, c('Qué', 1, -.1), .35); g.globalAlpha = a * b; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1F1B16'; g.font = '500 54px Fraunces'; g.fillText('¿Qué es lo que más', W / 2, y0 + 330); g.fillText('te importa en un compi?', W / 2, y0 + 398); g.fillStyle = '#C75B3C'; g.font = 'italic 400 44px Fraunces'; g.fillText('Te leo en comentarios', W / 2, y0 + 482); g.restore();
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
