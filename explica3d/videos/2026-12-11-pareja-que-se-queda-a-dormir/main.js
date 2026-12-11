import { THREE, W, H, renderer, ctx, clamp, lerp, eio, eo, back, P, rng, mat, mesh, box, cyl, sphere, canvasTex,
  person, pose, wpos, toScreen, rr, card, drawIcon, ring, buildTimeline, cueFn, captions, profileCard } from '../../engine.js';

// Rivalidad: la pareja que se queda a dormir (visitas y parejas). Piso-maqueta de día.
const TIMING = window.TIMING, GUION = window.GUION;
renderer.toneMappingExposure = 1.05;

const HUGO = { skin: 0xd9a47e, shirt: 0x3d5a80, pants: 0x2b3140, hair: 'short', hc: 0x3a2618, beard: true };
const IRENE = { skin: 0xe8b896, shirt: 0xd4a24c, pants: 0x30343f, hair: 'bun', hc: 0xa4462a };
const CARLA = { skin: 0xf0c3a4, shirt: 0x9a6fb0, pants: 0x2b3140, hair: 'long', hc: 0x2a1a10 };
const LEO = { skin: 0xc98d6b, shirt: 0x6b7a4f, pants: 0x23262e, hair: 'buzz', hc: 0x1b1210 };
const TU = { skin: 0xe3b08f, shirt: 0x6f9a8d, pants: 0x2b3140, hair: 'curly', hc: 0x5a3a22 };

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
  box(house, 2.7, .02, 8.0, 0xdcb990, -1.0, .01, 0, { cast: false });
  box(house, 1.9, .02, 8.0, 0xe8dcc6, 1.35, .01, 0, { cast: false });
  const wall = (w, d, x, z) => { box(house, w, wh, d, wallC, x, wh / 2, z); box(house, w + .002, .03, d + .002, cut, x, wh + .015, z, { cast: false }); };
  wall(5.0, .14, 0, -4.13); wall(.14, 8.4, -2.43, 0); wall(.14, 8.4, 2.43, 0); wall(5.0, .14, 0, 4.13);
  wall(2.7, .1, -1.0, -1.35); wall(2.7, .1, -1.0, 1.35);
  [-2.75, 0, 2.75].forEach((z) => { wall(.1, .95, .38, z - .85); wall(.1, .95, .38, z + .85); });
  wall(1.3, .1, 1.77, -1.6);
  box(house, 1.9, .02, 2.4, 0xd9c09c, 1.4, .02, -2.85, { cast: false });
  const bed = (x, z, col, rot = 0) => { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = rot; house.add(b); box(b, 1.0, .3, 1.7, 0xe9e1d4, 0, .15, 0); if (col) box(b, 1.02, .08, 1.3, col, 0, .33, .2); box(b, .7, .1, .3, 0xffffff, 0, .34, -.62); box(b, 1.0, .5, .08, 0x8a6446, 0, .25, -.86); return b; };
  bed(-1.75, -2.95, 0xd4a24c); bed(-1.75, 2.55, 0xd98c6a); bed(1.75, -3.1, 0x6f9a8d);
  // habitación de Hugo: estantería y alfombra
  box(house, .35, .9, .9, 0x8a6446, -2.15, .45, -1.95); [.25, .55, .8].forEach((y, i) => box(house, .3, .12, .7, [0xc75b3c, 0x6f9a8d, 0xd4a24c][i], -2.12, y, -1.95));
  box(house, 1.1, .01, .8, 0xa9b8c9, -1.0, .02, -2.2, { cast: false });
  // habitación de Irene: escritorio
  box(house, 1.1, .06, .55, 0x8a6446, -1.6, .74, -.85); [[-.5, -.22], [.5, -.22], [-.5, .22], [.5, .22]].forEach(([a, b]) => box(house, .05, .72, .05, 0x6b4a32, -1.6 + a, .36, -.85 + b));
  box(house, .3, .04, .22, 0xc75b3c, -1.5, .79, -.8); box(house, .26, .2, .03, 0x2a2a30, -1.95, .88, -1.05);
  box(house, 1.0, .01, .9, 0xe0b9a2, -1.2, .02, .6, { cast: false });
  // habitación de Carla: mesilla con lámpara
  box(house, .4, .45, .4, 0x8a6446, -2.05, .225, 1.55);
  cyl(house, .05, .05, .22, 0xf3ead9, -2.05, .56, 1.55, 10); cyl(house, .14, .1, .14, 0xd4a24c, -2.05, .72, 1.55, 12);
  box(house, 1.1, .01, .8, 0xe6c9a8, -1.1, .02, 3.55, { cast: false });
  const plant = (x, z, sc = 1) => { const pot = new THREE.Group(); pot.position.set(x, 0, z); pot.scale.setScalar(sc); house.add(pot); cyl(pot, .16, .12, .3, 0xc75b3c, 0, .15, 0, 8); for (let i = 0; i < 6; i++) { const lf = sphere(pot, .17, 0x5a8a4f, Math.cos(i) * .1, .45 + (i % 3) * .12, Math.sin(i * 2) * .1, 0); lf.scale.set(.7, 1.2, .7); } };
  plant(-2.1, -.2, .8); plant(2.15, 1.0, .8); plant(2.1, -3.85, .6); plant(-.2, 3.85, .7);
  // salón: sofá, mesa baja, alfombrilla de entrada
  const sofa = new THREE.Group(); sofa.position.set(2.0, 0, 1.9); sofa.rotation.y = -Math.PI / 2; house.add(sofa);
  box(sofa, 1.6, .38, .7, 0xc4823f, 0, .19, 0); box(sofa, 1.6, .45, .16, 0xc4823f, 0, .55, -.28);
  box(house, 1.3, .01, 1.6, 0xe6c9a8, 1.3, .02, 1.9, { cast: false });
  box(house, .5, .25, .8, 0x8a6446, 1.25, .125, 1.9);
  box(house, .9, .02, .5, 0x7a5a3a, 1.35, .03, 3.8, { cast: false });
  const roof = new THREE.Group(); house.add(roof);
  box(roof, 5.3, .18, 8.7, 0xc4623f, 0, wh + .12, 0);
  // gente
  const hugo = person(HUGO); hugo.position.set(-1.0, 0, -2.4); hugo.rotation.y = .5; house.add(hugo);
  const guitar = new THREE.Group(); hugo.userData.torso.add(guitar); guitar.position.set(.02, .28, .2); guitar.rotation.z = -.9;
  sphere(guitar, .13, 0xb5763f, 0, 0, 0, 1).scale.set(1, 1.2, .4); box(guitar, .05, .42, .03, 0x6b4a32, 0, .3, 0);
  const irene = person(IRENE); irene.position.set(-1.6, 0, -.25); irene.rotation.y = Math.PI; house.add(irene);
  const chair = new THREE.Group(); chair.position.set(-1.6, 0, -.28); house.add(chair); box(chair, .45, .05, .45, 0x6b4a32, 0, .46, 0); box(chair, .45, .45, .05, 0x6b4a32, 0, .7, .22); [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]].forEach(([a, b]) => box(chair, .04, .46, .04, 0x5b3d28, a, .23, b));
  const carla = person(CARLA); house.add(carla);
  const leo = person(LEO); house.add(leo);
  box(leo.userData.torso, .3, .36, .14, 0xc75b3c, 0, .36, -.25);
  const tu = person(TU); tu.rotation.y = Math.PI; house.add(tu);
  const suit = new THREE.Group(); house.add(suit); box(suit, .36, .5, .2, 0x3d5a80, 0, .27, 0); box(suit, .2, .03, .03, 0x222, 0, .58, 0);
  lights(s, 7);
  const cam = newCam(38);
  const ppl = { hugo, irene, carla, leo, tu };
  const P1 = [1.3, 3.75], P2 = [.95, 2.75], P3 = [-.45, 2.75];
  const path = (k) => (k < .5 ? [lerp(P1[0], P2[0], eio(k / .5)), lerp(P1[1], P2[1], eio(k / .5))] : [lerp(P2[0], P3[0], eio((k - .5) / .5)), lerp(P2[1], P3[1], eio((k - .5) / .5))]);
  function animate(t, o = {}) {
    const wave = o.wave || 0, wv = Math.sin(t * 9) * .35;
    // Hugo toca la guitarra
    pose(hugo, { lax: -.9, laz: .3, lex: -1.2, rax: lerp(-.5 + Math.sin(t * 7) * .12, -2.7 + wv, wave), raz: lerp(-.2, -.5, wave), rex: lerp(-1.0, -.2, wave), hx: .15 + Math.sin(t * 2) * .05 });
    guitar.visible = wave < .5;
    hugo.rotation.y = .5 + wave * 1.6;
    // Irene estudia en el escritorio
    pose(irene, { sit: true, lax: -.9, lex: -.8 + Math.sin(t * 8) * .08, rax: lerp(-.9, -2.7 + wv, wave), raz: lerp(-.12, -.5, wave), rex: lerp(-.8, -.2, wave), hx: lerp(.35, -.2, wave) });
    irene.userData.hip.position.y = .48; irene.rotation.y = Math.PI + wave * 2.6;
    // Carla y Leo: entran (walk 0→1) o están sentados en la cama (sit)
    if (o.walk !== undefined) {
      const k = o.walk, k2 = clamp(k * 1.12 - .12);
      const a = path(k), b = path(k2);
      carla.position.set(a[0], 0, a[1] - .12); leo.position.set(b[0], 0, b[1] + .22);
      const ang = (p, q) => Math.atan2(q[0] - p[0], q[1] - p[1]);
      const da = path(Math.min(1, k + .02)), db = path(Math.min(1, k2 + .02));
      carla.rotation.y = k < .99 ? ang(a, da) : -Math.PI / 2 + .5; leo.rotation.y = k2 < .99 ? ang(b, db) : -Math.PI / 2 - .3;
      [[carla, k < .99], [leo, k2 < .99]].forEach(([p, w], j) => pose(p, { llx: Math.sin(t * 9 + j) * .45 * w, rlx: -Math.sin(t * 9 + j) * .45 * w, lax: -Math.sin(t * 9 + j) * .3 * w, rax: Math.sin(t * 9 + j) * .3 * w, bob: Math.abs(Math.sin(t * 9 + j)) * .02 * w }));
    } else {
      carla.position.set(-1.12, 0, 2.25); leo.position.set(-1.12, 0, 2.95);
      carla.rotation.y = Math.PI / 2 + .25; leo.rotation.y = Math.PI / 2 - .25;
      const talk = Math.sin(t * 5) * .12;
      pose(carla, { sit: true, lax: -.7, rax: lerp(-.7 + talk, -2.7 + wv, wave), raz: lerp(-.1, -.5, wave), rex: lerp(-.6, -.2, wave), hy: lerp(.35, 0, wave) });
      pose(leo, { sit: true, lax: lerp(-.7, -2.7 - wv, wave), laz: lerp(.1, .5, wave), rax: -.7 + talk, rex: -.6, hy: lerp(-.35, 0, wave) });
      carla.userData.hip.position.y = .46; leo.userData.hip.position.y = .46;
    }
    tu.visible = suit.visible = !!o.tu;
    if (o.tu) { const k = o.tu; tu.position.set(1.35, 0, lerp(4.0, 3.25, eo(k))); suit.position.set(1.72, 0, tu.position.z); pose(tu, { bob: Math.abs(Math.sin(t * 9)) * .02 * (1 - k), llx: Math.sin(t * 9) * .4 * (1 - k), rlx: -Math.sin(t * 9) * .4 * (1 - k), rax: -.15, hy: k > .99 ? Math.sin(t) * .3 : 0, lax: lerp(0, -2.7 + wv, wave), laz: lerp(.12, .5, wave) }); }
  }
  return { s, cam, roof, house, animate, ppl };
})();
const PLAN = { p: [2.5, 23, 7.2], l: [1.15, 0, -.3] };
const HERO = (t) => ({ p: [Math.sin(.9 - t * .04) * 11, 11.5, Math.cos(.9 - t * .04) * 11], l: [-.2, .2, .2] });
const CLOSE = { p: [2.6, 4.4, 5.2], l: [-.9, .55, 2.6] };

const SC = [];
// 1 · gancho: entra la pareja
SC.push({
  id: 'hook', pre: .1, post: .35, scene: DH.s,
  sfx: [{ at: .05, k: 'whoosh', v: .7 }, { at: ['pareja', 1, 0], k: 'pop' }, ...[0, 1, 2, 3].map((i) => ({ at: ['cuatro', 1, .05 + i * .13], k: 'tap', v: .8 })), { at: ['semana', 1, 0], k: 'ding', v: .5 }],
  update(t, c) {
    DH.roof.visible = false;
    const k = eio(P(t, .3, 2.9)), h = HERO(t);
    camAt(DH.cam, mix3([3.4, 4.6, 7.4], h.p, k), mix3([.2, .5, 2.7], h.l, k));
    DH.animate(t, { walk: P(t, 0, 2.6) });
    return DH.cam;
  },
  overlay(g, t, c) {
    const lp = toScreen(wpos(DH.ppl.leo.userData.head, 0, .45, 0), DH.cam);
    const pa = P(t, c('pareja', 1, -.1), .3);
    card(g, lp.x + 40, lp.y - 30, 'Su pareja', { icon: 'heart', a: pa * (1 - P(t, c('cuatro', 1, -.2), .25)), s: .8 + back(pa) * .2, fs: 34 });
    // semana con 4 noches
    const sa = P(t, c('cuatro', 1, -.35), .3);
    if (sa <= 0) return;
    g.save(); g.globalAlpha = sa; g.translate(0, (1 - eo(sa)) * 40);
    const x = 110, y = 1330, w = 820, hh = 230;
    g.shadowColor = 'rgba(80,50,20,.22)'; g.shadowBlur = 30; g.shadowOffsetY = 10; g.fillStyle = '#FFFDF9'; rr(g, x, y, w, hh, 32); g.fill(); g.shadowColor = 'transparent';
    g.fillStyle = '#8a7f74'; g.font = '600 24px Inter'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText('NOCHES QUE SE QUEDA ESTA SEMANA', x + 36, y + 42);
    const days = ['L', 'M', 'X', 'J', 'V', 'S', 'D'], on = [0, 2, 4, 5];
    days.forEach((d, i) => {
      const cx = x + 80 + i * 110, cy = y + 140, j = on.indexOf(i);
      const k = j >= 0 ? P(t, c('cuatro', 1, .05 + j * .13), .25) : 0;
      g.fillStyle = k > .5 ? '#C75B3C' : '#F3EBDF'; g.beginPath(); g.arc(cx, cy, 44 * (j >= 0 ? .85 + back(k) * .15 : 1), 0, 7); g.fill();
      if (k > .5) drawIcon(g, 'moon', cx, cy - 2, 40, '#fff');
      else { g.fillStyle = '#1F1B16'; g.font = '600 30px Inter'; g.textAlign = 'center'; g.fillText(d, cx, cy + 2); g.textAlign = 'left'; }
    });
    g.restore();
  },
});
// 2 · bandos
function versus(g, t, c) {
  const a1 = P(t, c('normal', 1, -.2), .3), a2 = P(t, c('otros', 1, -.1), .3);
  const panel = (x, a, col, icon, l1, l2, lab) => {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a; g.translate(x + 200, 1360); g.scale(.85 + back(a) * .15, .85 + back(a) * .15);
    g.shadowColor = 'rgba(80,50,20,.25)'; g.shadowBlur = 30; g.shadowOffsetY = 10; g.fillStyle = col; rr(g, -200, -150, 400, 300, 34); g.fill(); g.shadowColor = 'transparent';
    g.fillStyle = 'rgba(255,255,255,.22)'; rr(g, -170, -125, 120, 40, 20); g.fill();
    g.fillStyle = '#fff'; g.font = '700 24px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(lab, -110, -104);
    g.fillStyle = '#fff'; g.beginPath(); g.arc(120, -100, 34, 0, 7); g.fill(); drawIcon(g, icon, 120, -100, 38, col);
    g.fillStyle = '#fff'; g.font = '600 42px Inter'; g.fillText(l1, 0, 0); g.font = '600 42px Inter'; g.fillText(l2, 0, 58);
    g.restore();
  };
  panel(110, a1, '#6B7A4F', 'heart', 'Es su casa,', 'que venga', 'BANDO A');
  panel(530, a2, '#C75B3C', 'euro', 'Uno más', 'que no paga', 'BANDO B');
  const v = Math.min(a1, a2);
  if (v > 0) { g.save(); g.globalAlpha = v; g.translate(520, 1360); g.scale(.7 + back(v) * .3, .7 + back(v) * .3); g.fillStyle = '#1F1B16'; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill(); g.fillStyle = '#FAF7F2'; g.font = '700 34px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('VS', 0, 2); g.restore(); }
}
SC.push({
  id: 'bandos', pre: .2, post: .5, scene: DH.s,
  sfx: [{ at: ['normal', 1, -.2], k: 'pop' }, { at: ['otros', 1, -.1], k: 'pop' }, { at: ['más', 1, 0], k: 'tap' }, { at: ['paga', 1, 0], k: 'ding', v: .5 }],
  update(t, c) {
    const T = 6 + t; DH.roof.visible = false;
    const k = t * .05;
    camAt(DH.cam, [CLOSE.p[0] - k * 1.2, CLOSE.p[1] + k * .6, CLOSE.p[2] + k * .4], CLOSE.l);
    DH.animate(T, {});
    return DH.cam;
  },
  overlay(g, t, c) {
    versus(g, t, c);
    const lp = toScreen(wpos(DH.ppl.leo.userData.head, 0, .45, 0), DH.cam);
    const m = P(t, c('más', 1, -.1), .3);
    if (m > 0) { g.save(); g.globalAlpha = m; g.translate(lp.x, Math.max(lp.y - 40, 560)); g.scale(.6 + back(m) * .4, .6 + back(m) * .4); g.fillStyle = '#C75B3C'; g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 18; g.beginPath(); g.arc(0, 0, 50, 0, 7); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = '#fff'; g.font = '700 44px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('+1', 0, 2); g.restore(); }
  },
});
// 3 · fichas
const PROF = [
  { p: 'hugo', name: 'Hugo, 26', color: '#3D5A80', rows: [['brief', 'Trabaja: enfermero', 'trabaja'], ['key', 'Visitas: los findes', 'visitas'], ['heart', 'Pareja a dormir: a veces', 'pareja']] },
  { p: 'irene', name: 'Irene, 22', color: '#D4A24C', rows: [['grad', 'Estudia Magisterio', 'estudia'], ['key', 'Visitas: casi nunca', 'visitas'], ['heart', 'Pareja a dormir: no', 'pareja']] },
  { p: 'carla', name: 'Carla, 25', color: '#9A6FB0', rows: [['brief', 'Trabaja: diseñadora', 'trabaja'], ['key', 'Visitas: a menudo', 'visitas'], ['heart', 'Pareja a dormir: a menudo', 'pareja', true]] },
];
const PCT = [81, 93, 58];
function drawProfiles(g, t, { cue = null, rings = null, sortK = 0 } = {}) {
  const SLOT = [650, 945, 1240];
  const base = PROF.map((pr, i) => { const hp = toScreen(wpos(DH.ppl[pr.p].userData.head, 0, .1, 0), DH.cam); return { hp, y: SLOT[i] }; });
  const slots = base.map((b) => b.y).sort((a, b) => a - b);
  const rank = PCT.map((p, i) => i).sort((a, b) => PCT[b] - PCT[a]);
  PROF.forEach((pr, i) => {
    const { hp } = base[i];
    const ca = cue ? P(t, cue('quién', 1, -.2 + i * .12), .35) : 1;
    if (ca <= 0) return;
    const x = 500, y = lerp(base[i].y, slots[rank.indexOf(i)], eio(sortK));
    const la = ca * (1 - sortK);
    if (la > 0) {
      g.save(); g.globalAlpha = la; g.strokeStyle = pr.color; g.lineWidth = 4; g.setLineDash([2, 10]); g.lineCap = 'round';
      g.beginPath(); g.moveTo(hp.x + 30, hp.y); g.lineTo(x - 8, y); g.stroke(); g.restore();
      g.fillStyle = pr.color; g.globalAlpha = la; g.beginPath(); g.arc(hp.x + 22, hp.y, 9, 0, 7); g.fill(); g.globalAlpha = 1;
    }
    const rows = pr.rows.map(([icon, text, w, hi]) => ({ icon, text, a: cue ? P(t, cue(w, 1, -.15 + i * .1), .3) : 1, bg: hi ? '#FBE3D8' : undefined }));
    const ch = profileCard(g, x, y, { name: pr.name, color: pr.color, rows, a: ca, s: .9 + back(ca) * .1, w: 450 });
    if (rings) { const ra = rings.a(i); if (ra > 0) ring(g, x + 380, y - ch / 2 + 44, PCT[i], { a: ra, s: .7 + back(ra) * .3, r: 40, k: rings.k(i) }); }
  });
}
SC.push({
  id: 'fichas', pre: .2, post: .45, scene: DH.s,
  sfx: [{ at: ['mudarte', 1, -.1], k: 'whoosh', v: .5 }, { at: ['quién', 1, -.2], k: 'pop' }, { at: ['estudia', 1, -.1], k: 'tap' }, { at: ['visitas', 1, -.1], k: 'tap' }, { at: ['pareja', 1, -.1], k: 'tap' }],
  update(t, c) {
    const T = 14 + t, k = eio(P(t, 0, 1.8));
    camAt(DH.cam, mix3([CLOSE.p[0] - .6, CLOSE.p[1] + .3, CLOSE.p[2] + .2], PLAN.p, k), mix3(CLOSE.l, PLAN.l, k));
    DH.roof.visible = false;
    DH.animate(T, { tu: P(t, c('mudarte', 1, -.5), 1.2) });
    return DH.cam;
  },
  overlay(g, t, c) {
    drawProfiles(g, t, { cue: c });
    const ta = P(t, c('mudarte', 1, -.1), .3) * (1 - P(t, c('quién', 1, -.4), .3));
    const tp = toScreen(wpos(DH.ppl.tu.userData.head, 0, .4, 0), DH.cam);
    card(g, tp.x, tp.y - 40, 'Tú, el día de la mudanza', { a: ta, fs: 30, bg: '#C75B3C', fg: '#fff' });
  },
});
// 4 · compatibilidad + ordenar
SC.push({
  id: 'match', pre: .15, post: .7, scene: DH.s,
  sfx: [{ at: ['compatibilidad', 1, -.1], k: 'ding', v: .7 }, { at: ['ordenas', 1, -.1], k: 'tap' }, { at: ['ordenas', 1, .25], k: 'whoosh', v: .5 }, { at: ['compatibles', 1, 0], k: 'ding', v: .5 }],
  update(t, c) {
    const T = 26 + t;
    camAt(DH.cam, [PLAN.p[0] - t * .05, PLAN.p[1], PLAN.p[2]], PLAN.l);
    DH.animate(T, { tu: 1 });
    return DH.cam;
  },
  overlay(g, t, c) {
    const sk = P(t, c('ordenas', 1, .2), .7);
    drawProfiles(g, t, { sortK: sk, rings: { a: (i) => P(t, c('compatibilidad', 1, -.15 + i * .15), .3), k: (i) => eo(P(t, c('compatibilidad', 1, i * .15), .9)) } });
    // selector de orden (como en /buscar)
    const oa = P(t, c('ordenas', 1, -.35), .3);
    if (oa > 0) {
      g.save(); g.globalAlpha = oa; g.translate(0, (1 - eo(oa)) * -20);
      const x = 300, y = 1540, w = 600;
      g.shadowColor = 'rgba(80,50,20,.2)'; g.shadowBlur = 24; g.shadowOffsetY = 8; g.fillStyle = '#FFFDF9'; rr(g, x, y, w, 96, 48); g.fill(); g.shadowColor = 'transparent';
      g.fillStyle = '#8a7f74'; g.font = '600 22px Inter'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText('ORDENAR', x + 34, y + 48);
      const on = P(t, c('ordenas', 1, .05), .2);
      g.fillStyle = on > .5 ? '#1F1B16' : '#F3EBDF'; rr(g, x + 170, y + 18, 400, 60, 30); g.fill();
      g.fillStyle = on > .5 ? '#FAF7F2' : '#1F1B16'; g.font = '600 28px Inter'; g.textAlign = 'center'; g.fillText('Más compatibles', x + 370, y + 49);
      if (on > 0 && on < 1) { g.fillStyle = 'rgba(31,27,22,.25)'; g.beginPath(); g.arc(x + 370, y + 48, 30 + on * 16, 0, 7); g.fill(); }
      g.restore();
    }
    const tp = toScreen(wpos(DH.ppl.tu.userData.head, 0, .4, 0), DH.cam);
    card(g, tp.x, tp.y - 40, 'Tú', { a: P(t, 0, .3) * (1 - P(t, c('ordenas', 1, -.4), .3)), fs: 32, bg: '#C75B3C', fg: '#fff' });
  },
});
// 5 · cierre
SC.push({
  id: 'cta', pre: .2, post: 1.6, scene: DH.s, merge: [['Vive', 'es', 'vive-conmigo.es']], noMark: true,
  sfx: [{ at: ['Vive', 1, 0], k: 'pop' }, { at: ['Pareja', 1, -.1], k: 'whoosh', v: .5 }, { at: ['Comenta', 1, 0], k: 'ding', v: .6 }],
  update(t, c) {
    const T = 34 + t, k = eio(P(t, 0, 2.2));
    camAt(DH.cam, mix3(PLAN.p, [9, 19, 12], k), mix3(PLAN.l, [2.4, -3.2, 2.5], k));
    DH.roof.visible = false;
    DH.animate(T, { wave: eio(P(t, .3, .5)), tu: 1 });
    return DH.cam;
  },
  overlay(g, t, c) {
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
    // pregunta para comentarios
    const q = P(t, c('Pareja', 1, -.15), .3);
    if (q > 0) {
      g.save(); g.globalAlpha = q; g.translate(W / 2, 760); g.scale(.8 + back(q) * .2, .8 + back(q) * .2);
      g.shadowColor = 'rgba(80,50,20,.25)'; g.shadowBlur = 30; g.shadowOffsetY = 10; g.fillStyle = '#FFFDF9'; rr(g, -420, -110, 840, 220, 36); g.fill(); g.shadowColor = 'transparent';
      g.fillStyle = '#1F1B16'; g.font = '600 46px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('¿Pareja a dormir?', 0, -42);
      const cm = P(t, c('Comenta', 1, -.1), .25);
      [['Sí', '#6B7A4F', -110], ['No', '#C75B3C', 110]].forEach(([s, col, dx]) => { g.fillStyle = col; rr(g, dx - 90, 10, 180, 70, 35); g.fill(); g.fillStyle = '#fff'; g.font = '700 38px Inter'; g.fillText(s, dx, 46); });
      if (cm > 0) { g.globalAlpha = q * cm; g.fillStyle = '#D4A24C'; rr(g, 230, -150, 190, 60, 30); g.fill(); g.fillStyle = '#1F1B16'; g.font = '700 28px Inter'; g.fillText('Comenta', 325, -119); }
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
