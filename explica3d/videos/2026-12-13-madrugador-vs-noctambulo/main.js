import { THREE, W, H, renderer, ctx, clamp, lerp, eio, eo, back, P, rng, mat, mesh, box, cyl, sphere, canvasTex,
  person, pose, wpos, toScreen, rr, card, drawIcon, ring, buildTimeline, cueFn, captions, profileCard } from '../../engine.js';

// Rivalidad: madrugador vs noctámbulo (horarios y sueño). Piso-maqueta de día, por la mañana.
const TIMING = window.TIMING, GUION = window.GUION;
renderer.toneMappingExposure = 1.08;

const ALEX = { skin: 0xd9a47e, shirt: 0xd4a24c, pants: 0x3a3f4b, hair: 'buzz', hc: 0x2a1a10 };
const NURIA = { skin: 0xf0c3a4, shirt: 0x6f9a8d, pants: 0x30343f, hair: 'long', hc: 0x1b1210 };
const SOFIA = { skin: 0x8d5a3b, shirt: 0xc75b3c, pants: 0x2b3140, hair: 'curly', hc: 0x1b1210 };
const TU = { skin: 0xe3b08f, shirt: 0x3d5a80, pants: 0x2b3140, hair: 'bob', hc: 0x8a5a32 };

function camAt(cam, p, l) { cam.position.set(p[0], p[1], p[2]); cam.lookAt(l[0], l[1], l[2]); }
const newCam = (fov = 40) => new THREE.PerspectiveCamera(fov, W / H, .1, 200);
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const BG = 0xf7eedf;

function lights(s, size = 7) {
  s.add(new THREE.HemisphereLight(0xfffaf2, 0xd8c0a4, 1.5));
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.6); sun.position.set(6, 11, 4); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -size, right: size, top: size + 3, bottom: -size - 3, near: 1, far: 40 });
  sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
}

// ════════ el piso (maqueta) ════════
const DH = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(BG);
  s.fog = new THREE.Fog(BG, 30, 60);
  const ground = mesh(new THREE.PlaneGeometry(120, 120), mat(0xf0e4d2), 0, -.21, 0, false); ground.rotation.x = -Math.PI / 2; s.add(ground);
  const house = new THREE.Group(); s.add(house);
  const wallC = 0xfbf6ee, cut = 0x6b7a4f, wh = 1.15;
  box(house, 5.0, .2, 8.4, 0xe2d3bf, 0, -.1, 0);
  box(house, 2.7, .02, 8.0, 0xd9b48a, -1.0, .01, 0, { cast: false });
  box(house, 1.9, .02, 8.0, 0xebdfca, 1.35, .01, 0, { cast: false });
  const wall = (w, d, x, z) => { box(house, w, wh, d, wallC, x, wh / 2, z); box(house, w + .002, .03, d + .002, cut, x, wh + .015, z, { cast: false }); };
  wall(5.0, .14, 0, -4.13); wall(.14, 8.4, -2.43, 0); wall(.14, 8.4, 2.43, 0); wall(5.0, .14, 0, 4.13);
  wall(2.7, .1, -1.0, -1.35); wall(2.7, .1, -1.0, 1.35);
  [-2.75, 0, 2.75].forEach((z) => { wall(.1, .95, .38, z - .85); wall(.1, .95, .38, z + .85); });
  wall(1.3, .1, 1.77, -1.6);
  box(house, 1.9, .02, 2.4, 0xd9c09c, 1.4, .02, -2.85, { cast: false });
  const bed = (x, z, col, len = 1.7) => { const b = new THREE.Group(); b.position.set(x, 0, z); house.add(b); box(b, 1.0, .3, len, 0xe9e1d4, 0, .15, 0); if (col) box(b, 1.02, .08, len * .76, col, 0, .33, len * .12); box(b, .7, .1, .3, 0xffffff, 0, .34, -len / 2 + .23); box(b, 1.0, .5, .08, 0x8a6446, 0, .25, -len / 2 - .01); return b; };
  // habitación 1 (Álex, madrugador): cama hecha, esterilla, mesilla con despertador, mancuernas
  bed(-1.85, -3.05, 0xd4a24c);
  box(house, .7, .015, 1.2, 0x6f9a8d, -.85, .02, -2.45, { cast: false });
  box(house, .4, .45, .4, 0x8a6446, -2.1, .225, -1.75);
  const alarm = cyl(house, .1, .1, .08, 0xc75b3c, -2.1, .56, -1.75, 16); alarm.rotation.x = Math.PI / 2;
  [-.13, .13].forEach((d) => sphere(house, .045, 0xd4a24c, -2.1 + d, .66, -1.75, 0));
  [[-.35, -3.75], [-.15, -3.75]].forEach(([x, z]) => { cyl(house, .05, .05, .2, 0x3a3f4b, x, .05, z, 8).rotation.z = Math.PI / 2; });
  // habitación 2 (Nuria, noctámbula): cama larga, mesilla con portátil y cascos, cortina abierta
  bed(-1.75, -.15, 0x9a6fb0, 2.0);
  const blanket = box(house, 1.04, .12, 1.25, 0x9a6fb0, -1.75, .52, .23);
  box(house, .4, .45, .4, 0x8a6446, -.95, .225, -1.0);
  box(house, .32, .02, .22, 0x2a2a30, -.95, .46, -1.0); const scr = box(house, .32, .2, .02, 0x2a2a30, -.95, .56, -1.1); scr.rotation.x = -.2;
  box(house, 1.0, .01, .8, 0xe0b9a2, -.8, .02, .7, { cast: false });
  // habitación 3 (Sofía): cama, escritorio, gato
  bed(-1.75, 2.75, 0x6f9a8d);
  box(house, 1.0, .06, .5, 0x8a6446, -.85, .74, 3.75); [[-.45, -.2], [.45, -.2], [-.45, .2], [.45, .2]].forEach(([a, b]) => box(house, .05, .72, .05, 0x6b4a32, -.85 + a, .36, 3.75 + b));
  box(house, .3, .2, .03, 0x2a2a30, -.85, .88, 3.9);
  const cat = new THREE.Group(); cat.position.set(-1.6, .38, 2.2); cat.rotation.y = 1.2; house.add(cat);
  const catC = 0x8a8a8a;
  sphere(cat, .15, catC, 0, .12, 0, 1).scale.set(1.2, .7, .9);
  const chd = sphere(cat, .1, catC, .16, .2, 0, 1);
  [-.05, .05].forEach((z) => cat.add(mesh(new THREE.ConeGeometry(.035, .07, 4), mat(catC), .17, .3, z)));
  const plant = (x, z, sc = 1) => { const pot = new THREE.Group(); pot.position.set(x, 0, z); pot.scale.setScalar(sc); house.add(pot); cyl(pot, .16, .12, .3, 0xc75b3c, 0, .15, 0, 8); for (let i = 0; i < 6; i++) { const lf = sphere(pot, .17, 0x5a8a4f, Math.cos(i) * .1, .45 + (i % 3) * .12, Math.sin(i * 2) * .1, 0); lf.scale.set(.7, 1.2, .7); } };
  plant(-2.15, -3.85, .7); plant(-.1, 1.05, .7); plant(2.15, 1.2, .8); plant(2.1, -3.85, .6); plant(-2.15, 3.85, .6);
  // cocina en el pasillo/salón: encimera con cafetera
  box(house, .55, .85, 1.5, 0xf3ead9, 2.08, .425, -.45); box(house, .6, .05, 1.55, 0x8a6446, 2.08, .875, -.45, { cast: false });
  box(house, .2, .26, .18, 0x3a3f4b, 2.1, 1.03, -.85); cyl(house, .05, .05, .08, 0xfbf6ee, 2.02, .94, -.7, 10);
  const steam = []; for (let i = 0; i < 3; i++) steam.push(sphere(house, .04, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }), 2.08, 1.25, -.85, 0, { cast: false }));
  // salón: sofá y alfombra
  const sofa = new THREE.Group(); sofa.position.set(2.0, 0, 2.3); sofa.rotation.y = -Math.PI / 2; house.add(sofa);
  box(sofa, 1.6, .38, .7, 0x7d8f6a, 0, .19, 0); box(sofa, 1.6, .45, .16, 0x7d8f6a, 0, .55, -.28);
  box(house, 1.3, .01, 1.6, 0xe6c9a8, 1.3, .02, 2.3, { cast: false });
  box(house, .5, .25, .8, 0x8a6446, 1.25, .125, 2.3);
  box(house, .9, .02, .5, 0x7a5a3a, 1.35, .03, 3.8, { cast: false });
  const roof = new THREE.Group(); house.add(roof);
  box(roof, 5.3, .18, 8.7, 0xc4623f, 0, wh + .12, 0);
  // gente
  const alex = person(ALEX); alex.position.set(-.85, 0, -2.45); alex.rotation.y = 1.1; house.add(alex);
  const nuria = person(NURIA); nuria.scale.setScalar(.9); nuria.rotation.x = -Math.PI / 2; nuria.position.set(-1.75, .56, .72); house.add(nuria);
  const sofia = person(SOFIA); sofia.position.set(-.85, 0, 3.25); sofia.rotation.y = 0; house.add(sofia);
  const chair = new THREE.Group(); chair.position.set(-.85, 0, 3.22); house.add(chair); box(chair, .45, .05, .45, 0x6b4a32, 0, .46, 0); box(chair, .45, .45, .05, 0x6b4a32, 0, .7, -.22); [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]].forEach(([a, b]) => box(chair, .04, .46, .04, 0x5b3d28, a, .23, b));
  const tu = person(TU); tu.rotation.y = Math.PI; house.add(tu);
  const suit = new THREE.Group(); house.add(suit); box(suit, .36, .5, .2, 0xd4a24c, 0, .27, 0); box(suit, .2, .03, .03, 0x222, 0, .58, 0);
  lights(s, 7);
  const cam = newCam(38);
  const ppl = { alex, nuria, sofia, tu };
  function animate(t, o = {}) {
    const wave = o.wave || 0, wv = Math.sin(t * 9) * .35;
    // Álex: saltos de tijera (madrugador a tope)
    const j = (Math.sin(t * 7) + 1) / 2, jk = (o.jump ?? 1) * (1 - wave);
    pose(alex, { laz: lerp(.15, lerp(.15, 2.7, j), jk), raz: lerp(lerp(-.15, -2.7, j), -.5, wave) * (wave ? 1 : 1), rax: lerp(0, -2.7 + wv, wave), bob: j * .07 * jk, hx: -.1 });
    if (!wave) pose(alex, { laz: lerp(.15, 2.7, j * jk), raz: -lerp(.15, 2.7, j * jk), bob: j * .07 * jk, hx: -.1 });
    // Nuria: dormida (respira)
    blanket.scale.y = 1 + Math.sin(t * 2) * .12;
    // Sofía: tecleando en el escritorio, o saluda
    pose(sofia, { sit: true, lax: -1.0, lex: -.7 + Math.sin(t * 9) * .08, rax: lerp(-1.0, -2.7 + wv, wave), raz: lerp(-.1, -.5, wave), rex: lerp(-.7 + Math.cos(t * 9) * .08, -.2, wave), hx: lerp(.25, -.2, wave) });
    sofia.userData.hip.position.y = .48; sofia.rotation.y = wave * 2.6;
    chd.rotation.y = Math.sin(t * .9) * .4;
    // vapor de la cafetera
    steam.forEach((st, i) => { const k = ((t * .6 + i / 3) % 1); st.position.set(2.08 + Math.sin(k * 6 + i) * .04, 1.2 + k * .45, -.85); st.scale.setScalar(.6 + k * 1.2); st.material.opacity = (1 - k) * .8; });
    tu.visible = suit.visible = !!o.tu;
    if (o.tu) { const k = o.tu; tu.position.set(1.35, 0, lerp(4.0, 3.15, eo(k))); suit.position.set(1.72, 0, tu.position.z); pose(tu, { bob: Math.abs(Math.sin(t * 9)) * .02 * (1 - k), llx: Math.sin(t * 9) * .4 * (1 - k), rlx: -Math.sin(t * 9) * .4 * (1 - k), rax: -.15, hy: k > .99 ? Math.sin(t) * .3 : 0, lax: lerp(0, -2.7 + wv, wave), laz: lerp(.12, .5, wave) }); }
  }
  return { s, cam, roof, house, animate, ppl, alarm };
})();
const PLAN = { p: [2.5, 23, 7.2], l: [1.15, 0, -.3] };
const HOOK0 = { p: [2.3, 4.9, -2.0], l: [-1.1, .45, -2.5] };
const HOOK1 = { p: [3.9, 8.4, -.9], l: [-1.2, .3, -1.7] };
const BAND = (t) => ({ p: [3.9 + t * .05, 8.4 + t * .05, -.9 + t * .06], l: [-1.2, .3, -1.7] });

// z z z flotando sobre Nuria
function zzz(g, t, a = 1) {
  if (a <= 0) return;
  const hp = toScreen(wpos(DH.ppl.nuria.userData.head, 0, 0, .25), DH.cam);
  for (let i = 0; i < 3; i++) {
    const k = (t * .7 + i / 3) % 1;
    g.save(); g.globalAlpha = a * Math.sin(k * Math.PI); g.fillStyle = '#3D5A80'; g.font = `700 ${34 + k * 30}px Fraunces`; g.textAlign = 'center';
    g.fillText('z', hp.x + 20 + k * 60 + Math.sin(k * 7) * 10, hp.y - 30 - k * 120); g.restore();
  }
}

const SC = [];
// 1 · gancho: Álex saltando a las 7, Nuria dormida (se acostó a las 3)
SC.push({
  id: 'hook', pre: .1, post: .35, scene: DH.s,
  sfx: [{ at: .05, k: 'ding', v: .6 }, { at: .25, k: 'ding', v: .6 }, { at: .45, k: 'ding', v: .6 }, { at: ['siete', 1, -.1], k: 'pop' }, { at: ['compi', 1, -.1], k: 'whoosh', v: .6 }, { at: ['tres', 1, -.05], k: 'pop' }],
  update(t, c) {
    DH.roof.visible = false;
    const k = eio(P(t, c('compi', 1, -.5), 1.3));
    camAt(DH.cam, mix3(HOOK0.p, HOOK1.p, k), mix3(HOOK0.l, HOOK1.l, k));
    DH.animate(t, {});
    DH.alarm.rotation.z = Math.sin(t * 60) * .25 * (1 - P(t, .7, .2));
    return DH.cam;
  },
  overlay(g, t, c) {
    const ap = toScreen(wpos(DH.ppl.alex.userData.head, 0, .45, 0), DH.cam);
    const a1 = P(t, c('siete', 1, -.15), .25);
    card(g, ap.x, Math.max(ap.y - 30, 560), '7:00 · ¡En pie!', { icon: 'sun', a: a1, s: .8 + back(a1) * .2, fs: 40, ic: '#D4A24C' });
    zzz(g, t, P(t, c('compi', 1, -.2), .3));
    const np = toScreen(wpos(DH.ppl.nuria.userData.head, 0, 0, .3), DH.cam);
    const a2 = P(t, c('tres', 1, -.15), .25);
    card(g, np.x + 60, np.y + 160, 'Se acostó a las 3:00', { icon: 'moon', a: a2, s: .8 + back(a2) * .2, fs: 40, ic: '#3D5A80' });
  },
});
// 2 · bandos
function versus(g, t, c) {
  const a1 = P(t, c('Uno', 1, -.1), .3), a2 = P(t, c('otro', 1, -.15), .3);
  const panel = (x, a, col, icon, l1, l2, lab) => {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a; g.translate(x + 200, 1400); g.scale(.85 + back(a) * .15, .85 + back(a) * .15);
    g.shadowColor = 'rgba(80,50,20,.25)'; g.shadowBlur = 30; g.shadowOffsetY = 10; g.fillStyle = col; rr(g, -200, -150, 400, 300, 34); g.fill(); g.shadowColor = 'transparent';
    g.fillStyle = 'rgba(255,255,255,.25)'; rr(g, -170, -125, 210, 40, 20); g.fill();
    g.fillStyle = '#fff'; g.font = '700 22px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(lab, -65, -104);
    g.fillStyle = '#fff'; g.beginPath(); g.arc(130, -100, 34, 0, 7); g.fill(); drawIcon(g, icon, 130, -100, 38, col);
    g.fillStyle = '#fff'; g.font = '600 44px Inter'; g.fillText(l1, 0, 5); g.fillText(l2, 0, 63);
    g.restore();
  };
  panel(110, a1, '#D4A24C', 'sun', 'En pie', 'a las 7', 'MADRUGADOR');
  panel(530, a2, '#3D5A80', 'moon', 'A dormir', 'a las 3', 'NOCTÁMBULO');
  const v = Math.min(a1, a2);
  if (v > 0) { g.save(); g.globalAlpha = v; g.translate(520, 1400); g.scale(.7 + back(v) * .3, .7 + back(v) * .3); g.fillStyle = '#1F1B16'; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill(); g.fillStyle = '#FAF7F2'; g.font = '700 34px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('VS', 0, 2); g.restore(); }
}
SC.push({
  id: 'bandos', pre: .15, post: .45, scene: DH.s,
  sfx: [{ at: ['Uno', 1, -.1], k: 'pop' }, { at: ['cafetera', 1, 0], k: 'tap' }, { at: ['otro', 1, -.15], k: 'pop' }, { at: ['dos', 1, -.05], k: 'whoosh', v: .5 }, { at: ['dormir', 1, 0], k: 'ding', v: .5 }],
  update(t, c) {
    const T = 5 + t; DH.roof.visible = false;
    const b = BAND(t); camAt(DH.cam, b.p, b.l);
    DH.animate(T, {});
    return DH.cam;
  },
  overlay(g, t, c) {
    versus(g, t, c);
    const cp = toScreen(wpos(DH.ppl.alex.userData.head, 0, .45, 0), DH.cam);
    const ca = P(t, c('cafetera', 1, -.1), .3) * (1 - P(t, c('dos', 1, -.3), .3));
    card(g, cp.x, Math.max(cp.y - 30, 600), 'Ducha a las 7:00', { icon: 'clock', a: ca, s: .8 + back(ca) * .2, fs: 34 });
    const np = toScreen(wpos(DH.ppl.nuria.userData.head, 0, 0, .3), DH.cam);
    const na = P(t, c('vida', 1, -.1), .3) * (1 - P(t, c('dos', 1, -.3), .3));
    card(g, np.x + 40, np.y + 150, 'Música a la 1:00', { icon: 'music', a: na, s: .8 + back(na) * .2, fs: 34 });
    zzz(g, 5 + t, 1 - P(t, c('otro', 1, .2), .3));
    // los dos sin dormir: ojeras = caritas cansadas
    const d = P(t, c('dos', 1, -.1), .3);
    if (d > 0) {
      [DH.ppl.alex, DH.ppl.nuria].forEach((p) => {
        const hp = toScreen(wpos(p.userData.head, 0, 0, 0), DH.cam);
        g.save(); g.globalAlpha = d; g.translate(clamp(hp.x, 160, W - 160), Math.max(hp.y - 110, 560)); g.scale(.7 + back(d) * .3, .7 + back(d) * .3);
        g.fillStyle = '#FFFDF9'; g.shadowColor = 'rgba(80,50,20,.25)'; g.shadowBlur = 16; rr(g, -120, -36, 240, 72, 36); g.fill(); g.shadowColor = 'transparent';
        g.fillStyle = '#C75B3C'; g.font = '700 32px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Sin dormir', 0, 2); g.restore();
      });
    }
  },
});
// 3 · fichas
const PROF = [
  { p: 'alex', name: 'Álex, 27', color: '#D4A24C', rows: [['brief', 'Trabaja: fisioterapeuta', 'estudia'], ['sun', 'Se levanta a las 7:00', 'levanta'], ['moon', 'Se acuesta a las 23:00', 'acuesta'], ['nocig', 'No fuma', 'fuma']] },
  { p: 'nuria', name: 'Nuria, 22', color: '#3D5A80', rows: [['grad', 'Estudia Bellas Artes', 'estudia'], ['sun', 'Se levanta a las 11:00', 'levanta'], ['moon', 'Se acuesta a las 3:00', 'acuesta', true], ['nocig', 'No fuma', 'fuma']] },
  { p: 'sofia', name: 'Sofía, 24', color: '#C75B3C', rows: [['grad', 'Estudia Arquitectura', 'estudia'], ['sun', 'Se levanta a las 8:00', 'levanta'], ['moon', 'Se acuesta a las 0:00', 'acuesta'], ['cig', 'Fuma en el balcón', 'fuma']] },
];
const PCT = [94, 52, 83];
const SLOT = [650, 965, 1280];
function drawProfiles(g, t, { cue = null, rings = null, hi = 0, best = 0 } = {}) {
  PROF.forEach((pr, i) => {
    const hp = toScreen(wpos(DH.ppl[pr.p].userData.head, 0, .1, 0), DH.cam);
    const ca = cue ? P(t, cue('quién', 1, -.2 + i * .12), .35) : 1;
    if (ca <= 0) return;
    const x = 500, y = SLOT[i];
    g.save(); g.globalAlpha = ca; g.strokeStyle = pr.color; g.lineWidth = 4; g.setLineDash([2, 10]); g.lineCap = 'round';
    g.beginPath(); g.moveTo(hp.x + 30, hp.y); g.lineTo(x - 8, y); g.stroke(); g.restore();
    g.fillStyle = pr.color; g.globalAlpha = ca; g.beginPath(); g.arc(hp.x + 22, hp.y, 9, 0, 7); g.fill(); g.globalAlpha = 1;
    const rows = pr.rows.map(([icon, text, w, h]) => ({ icon, text, a: cue ? P(t, cue(w, 1, -.15 + i * .1), .3) : 1, bg: (h && hi) ? '#FBE3D8' : undefined }));
    if (i === 0 && best > 0) rows.push({ icon: 'check', text: 'Mismo horario que tú', a: best, bg: '#E3EBD6' });
    const ch = profileCard(g, x, y, { name: pr.name, color: pr.color, rows, a: ca, s: .9 + back(ca) * .1, w: 470 });
    if (rings) { const ra = rings.a(i); if (ra > 0) ring(g, x + 400, y - ch / 2 + 44, PCT[i], { a: ra, s: .7 + back(ra) * .3, r: 40, k: rings.k(i) }); }
  });
}
SC.push({
  id: 'fichas', pre: .15, post: .45, scene: DH.s,
  sfx: [{ at: ['antes', 1, -.1], k: 'whoosh', v: .5 }, { at: ['quién', 1, -.2], k: 'pop' }, { at: ['estudia', 1, -.1], k: 'tap' }, { at: ['levanta', 1, -.1], k: 'tap' }, { at: ['acuesta', 1, -.1], k: 'tap' }, { at: ['fuma', 1, -.1], k: 'tap' }],
  update(t, c) {
    const T = 12 + t, k = eio(P(t, 0, 1.8));
    const b = BAND(4.5); camAt(DH.cam, mix3(b.p, PLAN.p, k), mix3(b.l, PLAN.l, k));
    DH.roof.visible = false;
    DH.animate(T, {});
    return DH.cam;
  },
  overlay(g, t, c) { drawProfiles(g, t, { cue: c, hi: P(t, c('acuesta', 1, .3), .2) }); },
});
// 4 · tu perfil + compatibilidad
SC.push({
  id: 'match', pre: .15, post: .8, scene: DH.s,
  sfx: [{ at: ['horarios', 1, -.1], k: 'pop' }, { at: ['porcentaje', 1, -.1], k: 'ding', v: .7 }, { at: ['uno', 1, .3], k: 'ding', v: .5 }],
  update(t, c) {
    const T = 22 + t;
    camAt(DH.cam, [PLAN.p[0] - t * .05, PLAN.p[1], PLAN.p[2]], PLAN.l);
    DH.animate(T, { tu: P(t, 0, 1.1) });
    return DH.cam;
  },
  overlay(g, t, c) {
    drawProfiles(g, t, { hi: 1, best: P(t, c('uno', 1, .2), .35), rings: { a: (i) => P(t, c('porcentaje', 1, -.15 + i * .15), .3), k: (i) => eo(P(t, c('porcentaje', 1, i * .15), .9)) } });
    // tu perfil de convivencia
    const pa = P(t, c('horarios', 1, -.2), .3);
    if (pa > 0) {
      g.save(); g.globalAlpha = pa; g.translate(0, (1 - eo(pa)) * 30);
      const x = 120, y = 1470, w = 760, h = 150;
      g.shadowColor = 'rgba(80,50,20,.22)'; g.shadowBlur = 28; g.shadowOffsetY = 8; g.fillStyle = '#FFFDF9'; rr(g, x, y, w, h, 30); g.fill(); g.shadowColor = 'transparent';
      g.fillStyle = '#C75B3C'; g.beginPath(); g.arc(x + 58, y + 75, 34, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 28px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Tú', x + 58, y + 77);
      g.textAlign = 'left'; g.fillStyle = '#8a7f74'; g.font = '600 22px Inter'; g.fillText('TU PERFIL DE CONVIVENCIA', x + 115, y + 45);
      const chips = [['sun', 'En pie a las 7'], ['moon', 'A dormir a las 23']];
      let cx = x + 115;
      chips.forEach(([ic, tx], k) => {
        const ka = P(t, c('horarios', 1, .05 + k * .2), .25);
        g.globalAlpha = pa * ka; g.font = '600 27px Inter'; const tw = g.measureText(tx).width + 80;
        g.fillStyle = '#F3EBDF'; rr(g, cx, y + 72, tw, 56, 28); g.fill(); drawIcon(g, ic, cx + 32, y + 100, 30, ic === 'sun' ? '#D4A24C' : '#3D5A80');
        g.fillStyle = '#1F1B16'; g.fillText(tx, cx + 58, y + 101); cx += tw + 14;
      });
      g.restore();
    }
  },
});
// 5 · cierre
SC.push({
  id: 'cta', pre: .2, post: 1.6, scene: DH.s, merge: [['Vive', 'es', 'vive-conmigo.es']], noMark: true,
  sfx: [{ at: ['Vive', 1, 0], k: 'pop' }, { at: ['Madrugador', 1, -.1], k: 'whoosh', v: .5 }, { at: ['Comenta', 1, 0], k: 'ding', v: .6 }],
  update(t, c) {
    const T = 30 + t, k = eio(P(t, 0, 2.2));
    camAt(DH.cam, mix3([PLAN.p[0] - .2, PLAN.p[1], PLAN.p[2]], [9, 19, 12], k), mix3(PLAN.l, [2.4, -3.2, 2.5], k));
    DH.roof.visible = false;
    DH.animate(T, { wave: eio(P(t, .3, .5)), tu: 1 });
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
    const q = P(t, c('Madrugador', 1, -.15), .3);
    if (q > 0) {
      g.save(); g.globalAlpha = q; g.translate(W / 2, 760); g.scale(.8 + back(q) * .2, .8 + back(q) * .2);
      g.shadowColor = 'rgba(80,50,20,.25)'; g.shadowBlur = 30; g.shadowOffsetY = 10; g.fillStyle = '#FFFDF9'; rr(g, -430, -115, 860, 230, 36); g.fill(); g.shadowColor = 'transparent';
      g.fillStyle = '#1F1B16'; g.font = '600 46px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('¿De qué bando eres?', 0, -45);
      [['Madrugador', 'sun', '#D4A24C', -200], ['Noctámbulo', 'moon', '#3D5A80', 200]].forEach(([s, ic, col, dx]) => {
        g.fillStyle = col; rr(g, dx - 185, 10, 370, 76, 38); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(dx - 135, 48, 26, 0, 7); g.fill(); drawIcon(g, ic, dx - 135, 48, 30, col);
        g.fillStyle = '#fff'; g.font = '700 34px Inter'; g.fillText(s, dx + 25, 50);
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
