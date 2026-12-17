import { THREE, W, H, renderer, ctx, clamp, lerp, eio, eo, back, P, mat, mesh, box, cyl, sphere, canvasTex,
  person, pose, wpos, toScreen, rr, card, drawIcon, ring, buildTimeline, cueFn, captions } from '../../engine.js';
import { loadImages, phone3d, cursor3d, tapWave, lens, mark } from '../../web.js';

// Explica la web: el TABLÓN DE PERSONAS (/tablon). Tablón 3D en la pared + móvil gigante con capturas reales en movimiento.
const TIMING = window.TIMING, GUION = window.GUION;
renderer.toneMappingExposure = 1.05;
await Promise.all(['500 30px Inter', '600 46px Inter', '400 30px Inter', '500 24px Fraunces', 'italic 400 44px Fraunces'].map((f) => document.fonts.load(f)));
const IMG = await loadImages('assets/web/2026-12-17/movil-', ['tablon', 'tablon-buscan', 'tablon-hueco', 'filtro-1', 'filtro-2', 'filtro-3', 'anuncio']);

const TU = { skin: 0xd9a47e, shirt: 0xc75b3c, pants: 0x3a3f4b, hair: 'curly', hc: 0x3a2214 };
const CARLA = { skin: 0xf0c3a4, shirt: 0x7fb3a8, pants: 0x7fb3a8, hair: 'bun', hc: 0x7a3a22, shoes: 0xffffff };
const RUI = { skin: 0x8d5a3b, shirt: 0xd4a24c, pants: 0x2b3140, hair: 'buzz', hc: 0x1b1210, beard: true };

function camAt(cam, p, l) { cam.position.set(...p); cam.lookAt(...l); }
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const css = (n) => '#' + n.toString(16).padStart(6, '0');

// ════════ tarjetas del tablón (cara A: un piso; cara B: una persona) ════════
const ADS = [
  { n: 'Nora, 22', c: '#C75B3C', skin: 0xf0c3a4, hc: 0x2a1a10, hair: 'long', busca: true, r: [['grad', 'Estudia'], ['sun', 'Madruga']] },
  { n: 'Hugo, 26', c: '#3D5A80', skin: 0xe0ac8a, hc: 0x8a5a32, hair: 'short', busca: false, r: [['brief', 'Trabaja'], ['nocig', 'No fuma']] },
  { n: 'Aina, 24', c: '#D4A24C', skin: 0x8d5a3b, hc: 0x1b1210, hair: 'curly', busca: true, r: [['grad', 'Estudia'], ['paw', 'Con gato']] },
  { n: 'Teo, 23', c: '#6B7A4F', skin: 0xf2c9a8, hc: 0xc0843a, hair: 'curly', busca: false, r: [['grad', 'Estudia'], ['moon', 'Trasnocha']] },
  null,
  { n: 'Vera, 27', c: '#9A6FB0', skin: 0xe8b896, hc: 0xa4462a, hair: 'bob', busca: true, r: [['brief', 'Trabaja'], ['sun', 'Madruga']] },
  { n: 'Sami, 25', c: '#C4823F', skin: 0xb07a52, hc: 0x1b1210, hair: 'short', busca: true, r: [['brief', 'Trabaja'], ['nocig', 'No fuma']] },
  { n: 'Lola, 21', c: '#6F9A8D', skin: 0xf0c3a4, hc: 0xe0b866, hair: 'long', busca: false, r: [['grad', 'Estudia'], ['nocig', 'No fuma']] },
  { n: 'Iker, 28', c: '#3D5A80', skin: 0xe0ac8a, hc: 0x3a2618, hair: 'bob', busca: false, r: [['brief', 'Trabaja'], ['paw', 'Con perro']] },
];
const YO = { n: 'Tú', c: '#C75B3C', skin: TU.skin, hc: TU.hc, hair: 'curly', busca: true, yo: true, r: [['grad', 'Estudia'], ['sun', 'Madruga']] };
const CW = 420, CH = 480;
function bust(g, a) {
  g.save(); g.beginPath(); g.arc(210, 150, 92, 0, 7); g.fillStyle = a.c + '33'; g.fill(); g.clip();
  const hc = css(a.hc), sk = css(a.skin);
  if (a.hair === 'long') { g.fillStyle = hc; rr(g, 152, 92, 116, 150, 50); g.fill(); }
  if (a.hair === 'bob') { g.fillStyle = hc; rr(g, 150, 88, 120, 96, 44); g.fill(); }
  g.fillStyle = a.c; g.beginPath(); g.ellipse(210, 262, 84, 60, 0, 0, 7); g.fill();
  g.fillStyle = sk; g.fillRect(194, 178, 32, 36); g.beginPath(); g.ellipse(210, 146, 43, 49, 0, 0, 7); g.fill();
  g.fillStyle = hc; g.beginPath(); g.ellipse(210, 116, 48, 30, 0, Math.PI, 0); g.fill(); rr(g, 163, 106, 94, 18, 9); g.fill();
  if (a.hair === 'curly') for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(163 + i * 13.5, 112 - Math.sin(i / 7 * Math.PI) * 26, 18, 0, 7); g.fill(); }
  g.fillStyle = '#1F1B16'; [194, 226].forEach((x) => { g.beginPath(); g.arc(x, 148, 5, 0, 7); g.fill(); });
  g.strokeStyle = '#1F1B16'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.arc(210, 160, 14, .35, Math.PI - .35); g.stroke(); g.restore();
}
function faceB(a) {
  return canvasTex(CW, CH, (g) => {
    g.fillStyle = '#FFFDF9'; g.fillRect(0, 0, CW, CH); g.fillStyle = a.c; g.fillRect(0, 0, CW, 14); bust(g, a);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1F1B16'; g.font = '600 46px Inter'; g.fillText(a.n, 210, 284);
    const tx = a.busca ? 'BUSCA HABITACIÓN' : 'TIENE HUECO'; g.font = '600 27px Inter'; const w = g.measureText(tx).width + 36;
    g.fillStyle = a.busca ? '#FBE6DF' : '#E4EADB'; rr(g, 210 - w / 2, 316, w, 46, 23); g.fill(); g.fillStyle = a.busca ? '#A9442A' : '#4F6337'; g.fillText(tx, 210, 341);
    g.textAlign = 'left'; a.r.forEach(([ic, t], i) => { const x = 22 + i * 192; g.fillStyle = '#F0E6D6'; rr(g, x, 388, 184, 58, 29); g.fill(); drawIcon(g, ic, x + 30, 417, 30, '#C75B3C'); g.fillStyle = '#1F1B16'; g.font = '500 25px Inter'; g.fillText(t, x + 54, 419); });
  });
}
function faceA(i) { // anuncio «de paredes»: una habitación sin nadie
  const wc = ['#E9DCC8', '#DDE4D3', '#F0DCCB', '#E3E1EA'][i % 4], bc = ['#C75B3C', '#6F9A8D', '#D4A24C', '#3D5A80'][(i * 3) % 4];
  return canvasTex(CW, CH, (g) => {
    g.fillStyle = '#FFFDF9'; g.fillRect(0, 0, CW, CH); g.fillStyle = wc; g.fillRect(24, 24, 372, 290); g.fillStyle = '#CBA47A'; g.fillRect(24, 236, 372, 78);
    const f = i % 2; g.save(); if (f) { g.translate(420, 0); g.scale(-1, 1); }
    g.fillStyle = '#fff'; g.fillRect(60, 60, 96, 100); g.fillStyle = '#BFDDEB'; g.fillRect(68, 68, 80, 84); g.fillStyle = '#fff'; g.fillRect(104, 68, 6, 84);
    g.fillStyle = '#8A6446'; g.fillRect(190, 150, 180, 70); g.fillStyle = '#fff'; g.fillRect(190, 196, 180, 60); g.fillStyle = bc; g.fillRect(244, 196, 126, 60); g.fillStyle = '#6B4A32'; g.fillRect(190, 256, 12, 22); g.fillRect(358, 256, 12, 22); g.restore();
    g.fillStyle = '#1F1B16'; g.font = '600 42px Inter'; g.textAlign = 'center'; g.fillText(['Habitación', 'Piso 3 hab.', 'Habitación', 'Piso 4 hab.'][i % 4], 210, 376);
    g.fillStyle = '#E4D9C8'; rr(g, 70, 402, 280, 16, 8); g.fill(); rr(g, 110, 432, 200, 16, 8); g.fill();
  });
}

// ════════ la sala: pared con tablón + móvil gigante ════════
const R = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xf8efe2);
  const fl = mesh(new THREE.PlaneGeometry(40, 30), mat(0xe9d3b4), 0, 0, 5, false); fl.rotation.x = -Math.PI / 2; s.add(fl);
  for (let i = -8; i <= 8; i++) box(s, .02, .004, 22, 0xdcc19c, i * .9, .003, 4, { cast: false });
  const Z = -3.2;
  box(s, 24, 12, .2, 0xf7ebda, 0, 6, Z - .1); box(s, 24, .95, .06, 0xc9d0b4, 0, .475, Z + .03, { cast: false }); box(s, 24, .07, .1, 0xfffaf2, 0, .98, Z + .05, { cast: false });
  // sol en la pared
  const sunM = new THREE.MeshBasicMaterial({ color: 0xfff6dc, transparent: true, opacity: .55, depthWrite: false });
  [[-3.2, 3.6], [3.3, 4.4]].forEach(([x, y]) => [-.42, .42].forEach((d) => { const q = mesh(new THREE.PlaneGeometry(.7, 2.2), sunM, x + d, y, Z + .015, false); q.rotation.z = -.25; s.add(q); }));
  // tablón
  const bd = new THREE.Group(); bd.position.set(0, 3.12, Z + .06); s.add(bd);
  box(bd, 3.5, 3.95, .08, 0xd9b184, 0, 0, 0); [[0, 2.0, 3.66, .12], [0, -2.0, 3.66, .12]].forEach(([x, y, w, h]) => box(bd, w, h, .14, 0xc75b3c, x, y, .02)); [-1.78, 1.78].forEach((x) => box(bd, .12, 4.1, .14, 0xc75b3c, x, 0, .02));
  const cw = 1.0, chh = cw * CH / CW;
  const slot = (i) => [(i % 3 - 1) * 1.13, (1 - Math.floor(i / 3)) * 1.26, .1];
  const mk = (a, i) => {
    const g = new THREE.Group(), m = (t) => new THREE.MeshStandardMaterial({ map: t, roughness: .9, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .12 });
    const A = mesh(new THREE.PlaneGeometry(cw, chh), m(faceA(i)), 0, 0, .012), B = mesh(new THREE.PlaneGeometry(cw, chh), m(faceB(a)), 0, 0, -.012); B.rotation.y = Math.PI;
    g.add(A, B); box(g, cw, chh, .02, 0xfffdf9, 0, 0, 0); bd.add(g); const pin = sphere(bd, .055, [0x6b7a4f, 0xd4a24c, 0x3d5a80][i % 3], 0, 0, 0, 1);
    const p = slot(i); g.position.set(...p); pin.position.set(p[0], p[1] + .5, p[2] + .06); return { g, p, pin };
  };
  const cards = ADS.map((a, i) => a && mk(a, i)).map((x, i) => x && { ...x, i }).filter(Boolean);
  const yo = mk(YO, 4); yo.g.children[0].visible = false; yo.g.children[2].visible = true;
  const dash = mesh(new THREE.PlaneGeometry(cw, chh), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, map: canvasTex(CW, CH, (g) => { g.strokeStyle = '#FFFDF9'; g.lineWidth = 9; g.setLineDash([26, 20]); rr(g, 12, 12, CW - 24, CH - 24, 26); g.stroke(); g.fillStyle = '#FFFDF9'; g.textAlign = 'center'; g.font = '600 46px Inter'; g.fillText('¿Y tú?', 210, 256); }) }), 0, 0, .05, false); bd.add(dash);
  // plantas y banco
  const plant = (x, z, sc) => { const p = new THREE.Group(); p.position.set(x, 0, z); p.scale.setScalar(sc); s.add(p); cyl(p, .24, .18, .42, 0xc75b3c, 0, .21, 0, 9); const lv = []; for (let i = 0; i < 9; i++) { const l = sphere(p, .22, [0x6b8f4f, 0x5a8a4f, 0x7d9f5f][i % 3], Math.cos(i * 2.1) * .2, .6 + (i % 4) * .19, Math.sin(i * 2.1) * .18, 0); l.scale.set(.75, 1.35, .75); lv.push(l); } return (t) => { p.rotation.z = Math.sin(t * 1.1 + x) * .02; }; };
  const pl = [plant(-2.35, -2.5, 1.15), plant(2.4, -2.6, 1.3)];
  const rug = cyl(s, 2.6, 2.6, .02, 0xf0dcc4, 0, .012, 1.3, 40, { cast: false }); cyl(s, 2.35, 2.35, .02, 0xe6b89c, 0, .016, 1.3, 40, { cast: false });
  // móvil y cursor
  const ph = phone3d(s); ph.g.position.set(0, .03, 1.2); const cur = cursor3d(ph);
  // gente
  const mkp = (o) => { // a la altura de los ojos: pelo más arriba, ojos grandes y sonrisa
    const p = person(o), hd = p.userData.head, ch = hd.children; s.add(p);
    ch[3].position.y += .062; ch[3].position.z -= .045; ch.slice(4).forEach((m) => { if (o.hair === 'curly' && m.position.z > -.02) { m.position.y += .085; m.position.z -= .045; } });
    [1, 2].forEach((i) => { ch[i].scale.set(1.35, 1.6, 1.1); ch[i].position.set(i === 1 ? -.058 : .058, .012, .15); });
    if (!o.beard) { const sm = mesh(new THREE.TorusGeometry(.045, .009, 5, 10, Math.PI * .8), mat(0x7a3524), 0, -.05, .148, false); sm.rotation.z = Math.PI * 1.1; hd.add(sm); } else ch.at(-1).scale.set(1, .8, 1.1);
    return p;
  };
  const tu = mkp(TU), carla = mkp(CARLA), rui = mkp(RUI);
  const suit = new THREE.Group(); s.add(suit); box(suit, .4, .56, .22, 0x6b7a4f, 0, .31, 0); box(suit, .22, .03, .03, 0x3a3f4b, 0, .66, 0);
  const key = new THREE.Group(); rui.userData.R.hand.add(key); const kr = mesh(new THREE.TorusGeometry(.08, .022, 6, 14), mat(0xe0a83a), 0, -.1, .04); key.add(kr); box(key, .03, .2, .03, 0xe0a83a, 0, -.27, .04); box(key, .07, .03, .03, 0xe0a83a, .04, -.35, .04);
  const mph = [tu, carla].map((p) => { const b = box(p.userData.R.hand, .1, .18, .02, 0x2a2622, 0, -.03, .07); return b; });
  s.add(new THREE.HemisphereLight(0xfffaf2, 0xe0c9ac, 1.5));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.3); sun.position.set(-5, 10, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 8, bottom: -6, near: 1, far: 40 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
  const cam = new THREE.PerspectiveCamera(36, W / H, .1, 100);
  const walkPose = (p, t, w, o = {}) => pose(p, { llx: Math.sin(t * 9) * .45 * w, rlx: -Math.sin(t * 9) * .45 * w, lax: -Math.sin(t * 9) * .3 * w, rax: Math.sin(t * 9) * .3 * w, bob: Math.abs(Math.sin(t * 9)) * .02 * w + Math.sin(t * 2) * .006 * (1 - w), ...o });
  // o: flip(i) 0-1, yo 0-1, phone 0-1 (sube del suelo), ry giro del móvil
  function state(t, { flip = () => 1, yo: y = 0, phone = 0, ry = 0, hop = -1 } = {}) {
    cards.forEach((c) => { const k = flip(c.i), b = back(k); c.g.rotation.y = Math.PI * b; c.g.position.z = c.p[2] + Math.sin(Math.PI * clamp(k)) * .55; c.g.rotation.z = Math.sin(t * 1.3 + c.i * 2) * .018 + (c.i % 2 ? .02 : -.02); c.g.scale.setScalar(1 + .07 * hopK(t, hop, c.i)); });
    const k = eio(y); yo.g.visible = y > 0; yo.pin.visible = y > .97; yo.g.rotation.y = Math.PI; yo.g.position.set(lerp(-.6, 0, k), lerp(-2.0, 0, k), lerp(3.2, .1, k)); yo.g.rotation.z = (1 - k) * .5; yo.g.scale.setScalar(1 + .1 * hopK(t, hop, 4)); dash.visible = y < .97; dash.material.opacity = .9 - .25 * Math.sin(t * 4);
    ph.g.visible = phone > .001; ph.g.position.y = lerp(-4.6, .03, phone); ph.g.rotation.y = ry + Math.sin(t * .9) * .05;
    cur.at(0, 0, 0, 0); pl.forEach((f) => f(t));
    mph.forEach((m) => { m.visible = false; }); key.visible = false; suit.visible = false;
  }
  return { s, cam, state, ph, cur, tu, carla, rui, suit, key, mph, walkPose, bd, yo, slot };
})();
const BOARD = { p: [0, 3.3, 8.1], l: [0, 3.3, -3.2] };
const PHONE = { p: [0, 2.55, 10.55], l: [0, 2.62, 1.2] };
const put = (p, x, z, ry, sc = .8) => { p.position.set(x, 0, z); p.rotation.y = ry; p.scale.setScalar(sc); p.visible = true; };
const hopK = (t, h, i) => (h < 0 ? 0 : Math.max(0, Math.sin(t * 2.6 - (i % 3) * .7 - Math.floor(i / 3) * .9)) ** 6);
const SIDE = [-1.36, 1.36];
const muestra = (g, a) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = '600 25px Inter'; const tx = 'Anuncios de muestra', w = g.measureText(tx).width + 44; g.fillStyle = 'rgba(31,27,22,.82)'; rr(g, W / 2 - w / 2, 1692, w, 48, 24); g.fill(); g.fillStyle = '#FAF7F2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(tx, W / 2, 1717); g.restore(); };
const wave = (t) => ({ rax: -2.5 + Math.sin(t * 9) * .1, raz: .45 + Math.sin(t * 9) * .28, rex: -.1 });
const tapK = (t, at) => 1 - Math.abs(clamp((t - at) / .16, -1, 1));

const SC = [];
// 1 · gancho: los anuncios de pisos se dan la vuelta y aparecen personas
SC.push({
  id: 'hook', pre: .1, post: .45, scene: R.s,
  sfx: [{ at: ['piso', 1, -.05], k: 'pop' }, { at: ['buscaras', 1, 0], k: 'whoosh', v: .8 }, { at: ['gente', 1, .05], k: 'ding', v: .6 }],
  update(t, c) {
    const f0 = c('buscaras', 1, 0);
    R.state(t, { flip: (i) => P(t, f0 + (i % 3) * .09 + Math.floor(i / 3) * .12, .55) });
    const k = eio(P(t, 0, 2.2)); camAt(R.cam, mix3([.5, 3.6, 3.0], BOARD.p, k), mix3([-.35, 3.75, -3.2], BOARD.l, k));
    put(R.tu, -.95, -1.2, Math.PI - .35, .78); put(R.carla, 1.05, -1.1, Math.PI + .35, .78); R.rui.visible = false;
    const g = eio(P(t, f0 + .5, .5));
    R.walkPose(R.tu, t, 0, { hx: -.25, rax: lerp(-2.2, -2.5, g), raz: .25, hy: Math.sin(t * 2) * .2 }); R.walkPose(R.carla, t, 0, { hx: -.25, lax: -2.6 * g, laz: -.4 * g, rax: -2.6 * g, raz: .4 * g, bob: Math.abs(Math.sin(t * 10)) * .05 * g });
    return R.cam;
  },
});
// 2 · el tablón en la web
SC.push({
  id: 'tablon', markY: 1850, pre: .1, post: .4, scene: R.s,
  sfx: [{ at: .05, k: 'whoosh', v: .7 }, { at: ['habitación', 1, -.2], k: 'tap' }, { at: ['habitación', 1, 0], k: 'pop' }, { at: ['hueco', 1, -.25], k: 'tap' }, { at: ['hueco', 1, 0], k: 'pop' }],
  update(t, c) {
    const T = SC[0]._dur + t, k = eio(P(t, 0, 1.0)), tb = c('habitación', 1, -.2), th = c('hueco', 1, -.25);
    R.state(T, { phone: back(P(t, .1, .9)), ry: lerp(.9, -.1, eo(P(t, .1, 1.3))) });
    camAt(R.cam, mix3(BOARD.p, PHONE.p, k), mix3(BOARD.l, PHONE.l, k));
    const sc = lerp(0, 560, eio(P(t, c('personas', 1, -.35), .95)));
    if (t < th) R.ph.show(IMG.tablon, sc, IMG['tablon-buscan'], P(t, tb, .18)); else R.ph.show(IMG['tablon-buscan'], sc, IMG['tablon-hueco'], P(t, th, .18));
    const m = eio(P(t, tb + .35, th - tb - .5)); const pr = Math.max(tapK(t, tb), tapK(t, th));
    R.cur.at(lerp(lerp(330, 205, eio(P(t, tb - .7, .55))), 110, m), lerp(lerp(1080, 786, eio(P(t, tb - .7, .55))), 827, m), pr, P(t, tb - .8, .25));
    const a = eo(P(t, c('buscan', 1, -.55), .7)), b = eo(P(t, c('tienen', 1, -.5), .7));
    put(R.tu, lerp(-.95, SIDE[0], clamp(a * 2)), lerp(-1.2, 2.0, a), lerp(a > .02 ? -.2 : Math.PI - .35, .25, eo(P(t, c('buscan', 1, 0), .4))), .75); R.walkPose(R.tu, T, a > .02 && a < .98 ? 1 : 0, a >= .98 ? wave(T) : {}); R.suit.visible = true; R.suit.scale.setScalar(.72); R.suit.position.set(R.tu.position.x - .05, 0, R.tu.position.z + .35); R.suit.visible = a > .02;
    put(R.rui, lerp(3.4, SIDE[1], b), 2.0, lerp(-Math.PI / 2, -.25, eo(P(t, c('tienen', 1, .1), .4))), .72); R.key.visible = true; R.walkPose(R.rui, T, b < .98 ? 1 : 0, b >= .98 ? { rax: -2.2 + Math.sin(T * 5) * .12, raz: .5, rex: -.3 } : {}); put(R.carla, 1.05, -1.1, Math.PI + .35, .78); R.walkPose(R.carla, T, 0, { hx: -.25 });
    return R.cam;
  },
  overlay(g, t, c) {
    const tb = c('habitación', 1, -.2), th = c('hueco', 1, -.25);
    tapWave(g, R.ph.screen(R.cam, 183, 783), P(t, tb, .45)); tapWave(g, R.ph.screen(R.cam, 96, 824), P(t, th, .45));
    const a = P(t, c('habitación', 1, -.05), .3), b = P(t, c('hueco', 1, -.05), .3);
    card(g, 240, 1275, 'Busca habitación', { a, s: .8 + back(a) * .2, fs: 32, bg: '#C75B3C', fg: '#fff' });
    card(g, 830, 1275, 'Tiene hueco', { icon: 'key', a: b, s: .8 + back(b) * .2, fs: 32, bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
    muestra(g, P(t, c('personas', 1, 0), .3));
  },
});
// 3 · la ficha de un anuncio: cómo convive
const CH4 = { estudia: [45, 1009, 95, 32], fuma: [148, 1009, 102, 32], madruga: [45, 1049, 105, 32], orden: [158, 1049, 161, 32] };
SC.push({
  id: 'ficha', markY: 1850, pre: .1, post: .4, scene: R.s,
  sfx: [{ at: .05, k: 'tap' }, { at: ['vive', 1, -.1], k: 'whoosh', v: .5 }, { at: ['estudia', 1, -.05], k: 'pop' }, { at: ['fuma', 1, -.05], k: 'pop' }, { at: ['madruga', 1, -.05], k: 'pop' }, { at: ['orden', 1, -.05], k: 'ding', v: .6 }],
  update(t, c) {
    const T = 20 + t; R.state(T, { phone: 1, ry: lerp(-.1, .12, eio(P(t, 0, 2.5))) });
    camAt(R.cam, PHONE.p, PHONE.l);
    R.ph.show(IMG['tablon-hueco'], 560, IMG.anuncio, 1);
    R.ph.show(IMG.anuncio, lerp(0, 470, eio(P(t, c('anuncio', 1, -.1), 1.4))));
    R.rui.visible = false; R.tu.visible = false; put(R.carla, lerp(-3.2, SIDE[0], eo(P(t, 0, .8))), 2.0, .3, .74); R.walkPose(R.carla, T, t < .7 ? 1 : 0, t >= .7 ? (t < c('estudia') ? wave(T) : { rax: -1.5, raz: -.9, hy: .5 }) : {});
    return R.cam;
  },
  overlay(g, t, c) {
    const a = P(t, c('vive', 1, -.15), .45), src = R.ph.screen(R.cam, 45, 1000);
    const at = lens(g, IMG.anuncio, [30, 957, 330, 136], 95, 690, 890, { a, from: src });
    [['estudia', 'estudia'], ['fuma', 'fuma'], ['madruga', 'madruga'], ['orden', 'orden']].forEach(([w, k]) => mark(g, at, CH4[k], P(t, c(w, 1, -.08), .28)));
    muestra(g, 1);
  },
});
// 4 · filtros del tablón: cada desplegable sale del móvil y cambia
const SEL = [{ y: 907, w: 'presupuesto', a: 'tablon', b: 'filtro-1', ic: 'euro' }, { y: 1054, w: 'tabaco', a: 'filtro-1', b: 'filtro-2', ic: 'nocig' }, { y: 1103, w: 'aficiones', a: 'filtro-2', b: 'filtro-3', ic: 'heart' }];
SC.push({
  id: 'filtros', markY: 1850, pre: .25, post: .6, scene: R.s,
  sfx: SEL.flatMap((s) => [{ at: [s.w, 1, -.05], k: 'tap' }, { at: [s.w, 1, .2], k: 'pop', v: .8 }]),
  update(t, c) {
    const T = 30 + t; R.state(T, { phone: 1, ry: lerp(.12, -.16, eio(P(t, 0, 2.6))) }); camAt(R.cam, PHONE.p, PHONE.l);
    const at = SEL.map((s) => c(s.w, 1, .05)), n = at.filter((x) => t >= x).length, i = Math.max(0, n - 1), sc = lerp(400, 800, eo(P(t, 0, .8))) + 330 * eio(P(t, at[2] + .5, .9));
    R.ph.show(IMG[SEL[i].a], sc, IMG[SEL[i].b], n ? P(t, at[i], .18) : 0);
    let x = 300, y = 1250; SEL.forEach((s, j) => { const k = eio(P(t, at[j] - .42, .36)); x = lerp(x, 320, k); y = lerp(y, s.y + 16, k); });
    R.cur.at(x, y, Math.max(...at.map((q) => tapK(t, q))), P(t, .1, .25) * (1 - P(t, at[2] + .4, .25)));
    R.rui.visible = false; put(R.tu, SIDE[0], 2.0, .45, .72); R.mph[0].visible = true; R.walkPose(R.tu, T, 0, { rax: -1.15, rex: -1.1, hx: .3 }); put(R.carla, SIDE[1], 2.0, -.3, .74); const j = eo(P(t, at[2] + .3, .3)); R.walkPose(R.carla, T, 0, j > .1 ? wave(T) : {});
    return R.cam;
  },
  overlay(g, t, c) {
    SEL.forEach((s, j) => { const t0 = c(s.w, 1, .05), p = R.ph.screen(R.cam, 320, s.y + 14); tapWave(g, p, P(t, t0, .45)); });
    SEL.forEach((s, j) => {
      const t0 = c(s.w, 1, .12), a = P(t, t0, .35); if (a <= 0) return; const p = R.ph.screen(R.cam, 60, s.y), y = 985 + j * 148;
      const X = lerp(p.x, 170, eo(a)), Y = lerp(p.y, y, eo(a)), S = .6 + .4 * back(a);
      g.save(); g.globalAlpha = clamp(a * 2); g.translate(X, Y); g.scale(S, S); g.shadowColor = 'rgba(80,50,20,.3)'; g.shadowBlur = 34; g.shadowOffsetY = 12; g.fillStyle = '#FFFDF9'; rr(g, 0, 0, 740, 124, 62); g.fill(); g.shadowColor = 'transparent';
      g.fillStyle = '#FBE6DF'; g.beginPath(); g.arc(62, 62, 42, 0, 7); g.fill(); drawIcon(g, s.ic, 62, 62, 46, '#C75B3C');
      const im = IMG[s.b]; g.imageSmoothingQuality = 'high'; g.drawImage(im, 56 * 2, (s.y + 2) * 2, 262 * 2, 33 * 2, 112, 25, 596, 75);
      g.restore();
    });
    muestra(g, 1);
  },
});
// 5 · cuánto encajáis + chat (pantalla dibujada: solo se ve con sesión iniciada)
const chatC = document.createElement('canvas'); chatC.width = 780; chatC.height = 1660; const chatG = chatC.getContext('2d'); const chatT = new THREE.CanvasTexture(chatC);
function drawChat(t, m) {
  const g = chatG; g.setTransform(2, 0, 0, 2, 0, 0); g.fillStyle = '#FAF7F2'; g.fillRect(0, 0, 390, 830); g.fillStyle = '#fff'; g.fillRect(0, 0, 390, 96); g.fillStyle = '#e6dccd'; g.fillRect(0, 96, 390, 1.5);
  g.fillStyle = '#A8B99A'; g.beginPath(); g.arc(52, 54, 24, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '500 24px Fraunces'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('C', 52, 55); g.textAlign = 'left'; g.fillStyle = '#1F1B16'; g.font = '600 20px Inter'; g.fillText('Carla, 23', 90, 45); g.fillStyle = '#7a7066'; g.font = '400 14px Inter'; g.fillText('Busca habitación', 90, 68);
  let y = 130; const B = [[1, ['¡Hola! Me ha gustado', 'tu anuncio.'], m[0]], [1, ['¿Cuándo te vendría', 'bien entrar?'], m[1]], [0, ['¡Hola! En enero.', '¿Hablamos?'], m[2]]];
  B.forEach(([me, ls, k]) => { const h = 28 + ls.length * 27, w = 252, x = me ? 390 - 22 - w : 22; if (k > 0) { g.save(); g.globalAlpha = clamp(k * 2); g.translate(x + (me ? w : 0), y + h); g.scale(.7 + .3 * back(k), .7 + .3 * back(k)); g.translate(-(x + (me ? w : 0)), -(y + h)); g.fillStyle = me ? '#C75B3C' : '#fff'; rr(g, x, y, w, h, 22); g.fill(); if (!me) { g.strokeStyle = '#e6dccd'; g.lineWidth = 1.5; g.stroke(); } g.fillStyle = me ? '#fff' : '#1F1B16'; g.font = '500 21px Inter'; ls.forEach((l, i) => g.fillText(l, x + 20, y + 29 + i * 27)); g.restore(); } y += h + 16; });
  if (m[1] > .9 && m[2] <= 0) { g.fillStyle = '#fff'; rr(g, 22, y - 98, 84, 44, 22); g.fill(); for (let i = 0; i < 3; i++) { g.fillStyle = '#b9ac9c'; g.beginPath(); g.arc(46 + i * 18, y - 76 + Math.sin(t * 12 + i) * 4, 5, 0, 7); g.fill(); } }
  g.fillStyle = '#fff'; rr(g, 18, 752, 354, 52, 26); g.fill(); g.strokeStyle = '#e0d4c2'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#9a8f83'; g.font = '400 17px Inter'; g.fillText('Escribe un mensaje…', 42, 779); chatT.needsUpdate = true;
}
SC.push({
  id: 'chat', markY: 1850, pre: .2, post: .55, scene: R.s,
  sfx: [{ at: ['cuánto', 1, -.05], k: 'ding', v: .7 }, { at: ['escribes', 1, -.15], k: 'tap' }, { at: ['chat', 1, -.1], k: 'pop' }, { at: ['teléfono', 1, -.1], k: 'pop' }],
  update(t, c) {
    const T = 40 + t, tw = c('escribes', 1, -.1), h = eio(P(t, 0, .7)) * (1 - eio(P(t, tw - 1.15, .7)));
    R.state(T, { phone: 1 - eio(P(t, .0, .6)) * (1 - eio(P(t, tw - 1.1, .75))), ry: lerp(-.16, .1, P(t, 0, 5)) });
    camAt(R.cam, mix3(PHONE.p, [0, 1.75, 7.0], h), mix3(PHONE.l, [0, 1.45, 1.2], h));
    drawChat(t, [P(t, tw + .25, .3), P(t, c('chat', 1, 0), .3), P(t, c('teléfono', 1, .05), .3)]);
    if (t < .6) R.ph.show(IMG['filtro-3'], 1130); else R.ph.show(IMG.anuncio, 660, chatT, P(t, tw + .05, .2));
    R.cur.at(lerp(330, 235, eio(P(t, tw - .5, .4))), lerp(1250, 1425, eio(P(t, tw - .5, .4))) , tapK(t, tw), P(t, tw - .6, .2) * (1 - P(t, tw + .2, .15)));
    put(R.tu, lerp(SIDE[0], -.62, h), 2.0, lerp(.45, .75, h), .74); put(R.carla, lerp(SIDE[1], .62, h), 2.0, lerp(-.3, -.75, h), .74); R.rui.visible = false;
    R.mph[0].visible = R.mph[1].visible = t > tw; const on = P(t, tw, .3);
    R.walkPose(R.tu, T, 0, on > 0 ? { rax: -1.15 * on, rex: -1.1 * on, hx: .3 * on } : { hy: .2, rax: -.5 - Math.sin(T * 3) * .2, rex: -.6 }); R.walkPose(R.carla, T, 0, on > 0 ? { rax: -1.15 * on, rex: -1.1 * on, hx: .3 * on } : { hy: -.2, ...(h > .6 ? wave(T) : {}) });
    return R.cam;
  },
  overlay(g, t, c) {
    const tw = c('escribes', 1, -.1), out = 1 - P(t, tw - 1.15, .25), p0 = P(t, c('perfil', 1, -.1), .3) * out, r = P(t, c('cuánto', 1, -.08), .35) * out;
    card(g, W / 2, 560, 'Tu perfil de convivencia', { icon: 'check', a: p0, s: .85 + back(p0) * .15, fs: 36, bg: '#FFFDF9' });
    if (r > 0) { g.save(); g.globalAlpha = r; g.strokeStyle = '#5E8C4A'; g.lineWidth = 7; g.setLineDash([4, 18]); g.lineCap = 'round'; g.lineDashOffset = -t * 60; const a = toScreen(wpos(R.tu.userData.head, 0, .3, 0), R.cam), b = toScreen(wpos(R.carla.userData.head, 0, .3, 0), R.cam); g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(W / 2, a.y - 190, b.x, b.y); g.stroke(); g.restore(); ring(g, W / 2, 790, 91, { a: r, s: .6 + back(r) * .4, r: 88, k: eo(P(t, c('cuánto', 1, 0), .9)) }); }
    tapWave(g, R.ph.screen(R.cam, 210, 1416), P(t, tw, .45));
    const n = P(t, c('teléfono', 1, -.12), .3); card(g, W / 2, 1480, 'Sin dar tu teléfono', { icon: 'check', a: n, s: .8 + back(n) * .2, fs: 42, bg: '#6B7A4F', fg: '#fff', ic: '#fff' });
  },
});
// 6 · publica tu anuncio: botón real de la web → tu tarjeta se clava en el tablón
SC.push({
  id: 'publica', markY: 1850, pre: .15, post: .5, scene: R.s,
  sfx: [{ at: ['Publica', 1, -.05], k: 'tap' }, { at: ['anuncio', 1, -.15], k: 'whoosh', v: .7 }, { at: ['gratis', 1, .1], k: 'ding', v: .7 }],
  update(t, c) {
    const T = 50 + t, tp = c('Publica', 1, 0), k = eio(P(t, tp + .2, .8));
    R.state(T, { phone: 1 - eio(P(t, tp + .2, .65)), ry: lerp(.1, -.05, P(t, 0, 2)), yo: P(t, tp + .35, 1.0) });
    camAt(R.cam, mix3(PHONE.p, BOARD.p, k), mix3(PHONE.l, BOARD.l, k));
    R.ph.show(IMG.tablon, 60); R.cur.at(lerp(330, 170, eio(P(t, tp - .9, .6))), lerp(780, 408, eio(P(t, tp - .9, .6))), tapK(t, tp), P(t, .15, .25));
    put(R.tu, lerp(SIDE[0], -.95, k), lerp(2.0, -1.2, k), lerp(.45, Math.PI - .4, k), .76); R.walkPose(R.tu, T, k > 0 && k < 1 ? 1 : 0, k >= 1 ? { rax: -2.6, lax: -2.6, laz: -.4, raz: .4, bob: Math.abs(Math.sin(T * 10)) * .05 } : {});
    put(R.carla, lerp(SIDE[1], 1.1, k), lerp(2.0, -1.1, k), lerp(-.3, Math.PI + .4, k), .76); R.walkPose(R.carla, T, k > 0 && k < 1 ? 1 : 0, { hx: -.2 * k }); R.rui.visible = false;
    return R.cam;
  },
  overlay(g, t, c) {
    const tp = c('Publica', 1, 0); tapWave(g, R.ph.screen(R.cam, 170, 408), P(t, tp, .45));
    const m = P(t, .35, .3) * (1 - P(t, tp + .15, .15)); if (m > 0) mark(g, (x, y) => R.ph.screen(R.cam, x, y), [20, 383, 195, 40], m);
    const a = P(t, c('gratis', 1, .1), .3); if (a > 0) { const p = toScreen(wpos(R.bd, 0, -.85, .2), R.cam); card(g, p.x, p.y, 'Tu anuncio, publicado', { icon: 'check', a, s: .8 + back(a) * .2, fs: 38, bg: '#6B7A4F', fg: '#fff', ic: '#fff' }); }
  },
});
// 7 · cierre
SC.push({
  id: 'cta', pre: .15, post: 1.5, scene: R.s, merge: [['Vive', 'es', 'vive-conmigo.es']], noMark: true,
  sfx: [{ at: ['Vive', 1, 0], k: 'pop' }, { at: ['primero', 1, -.1], k: 'pop' }],
  update(t, c) {
    const T = 60 + t, k = eio(P(t, 0, 1.6)); R.state(T, { yo: 1, hop: 1 });
    camAt(R.cam, mix3(BOARD.p, [Math.sin(t * .7) * .5, 3.2, 7.75], k), mix3(BOARD.l, [0, 3.17, -3.2], k));
    const w = P(t, .05, .8); R.rui.visible = false; put(R.tu, lerp(-.95, -3.6, w), -1.2, lerp(Math.PI - .4, Math.PI * 1.5, eo(w * 3)), .76); put(R.carla, lerp(1.1, 3.8, w), -1.1, lerp(Math.PI + .4, Math.PI / 2, eo(w * 3)), .76); R.walkPose(R.tu, T, 1); R.walkPose(R.carla, T, 1);
    return R.cam;
  },
  overlay(g, t, c) {
    const a = P(t, .3, .45); g.save(); g.globalAlpha = a; const y0 = 1170 + (1 - eo(a)) * 60;
    g.shadowColor = 'rgba(60,30,10,.22)'; g.shadowBlur = 40; g.shadowOffsetY = 12; g.fillStyle = 'rgba(255,253,249,.98)'; rr(g, 90, y0, W - 180, 500, 44); g.fill(); g.shadowColor = 'transparent';
    if (window.LOGO) g.drawImage(window.LOGO, W / 2 - 50, y0 + 30, 100, 100);
    const u = P(t, c('Vive', 1, -.05), .3); g.save(); g.translate(W / 2, y0 + 196); g.scale(.85 + back(u) * .15, .85 + back(u) * .15); g.globalAlpha = a * (.2 + .8 * u); g.fillStyle = '#1F1B16'; rr(g, -270, -48, 540, 96, 48); g.fill(); g.fillStyle = '#FAF7F2'; g.font = '600 46px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('vive-conmigo.es', 0, 2); g.restore();
    const b = P(t, c('primero', 1, -.1), .35); g.globalAlpha = a * b; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1F1B16'; g.font = '500 56px Fraunces'; g.fillText('¿Qué es lo primero que', W / 2, y0 + 332); g.fillText('miras de tus compis?', W / 2, y0 + 398); g.fillStyle = '#C75B3C'; g.font = 'italic 400 44px Fraunces'; g.fillText('Te leo en comentarios', W / 2, y0 + 460); g.restore();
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
  captions(ctx, sc, t, { y: 330, fs: 62, light: true });
  if (!S.noMark) { ctx.save(); ctx.font = '600 28px Inter'; ctx.letterSpacing = '3px'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(31,27,22,.4)'; ctx.fillText('@VIVECONMIGOAPP', W / 2, S.markY || 1668); ctx.restore(); }
};
window.frame = (T, q = .92) => { window.render(T); return document.getElementById('out').toDataURL('image/jpeg', q); };
window.READY = true;
