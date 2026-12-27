import { THREE, W, H, renderer, ctx, clamp, lerp, eio, eo, back, P, mat, mesh, box, cyl, sphere, canvasTex,
  person, pose, wpos, toScreen, rr, card, drawIcon, profileCard, buildTimeline, cueFn, captions } from '../../engine.js';
import { loadImages, phone3d, cursor3d, tapWave, lens, lensW, mark } from '../../web.js';

// Explica la web: LÍNEAS ROJAS Y PRIVACIDAD. Portada real: «Tus líneas rojas: Lo que no negocias. Si un piso las cruza, te avisamos»,
// «Crear mi perfil de convivencia · Tú decides qué se enseña de ti y qué se queda en privado», insignias «Chat sin dar tu teléfono» y
// «Ubicación aproximada, nunca tu portal»; FAQ real de /como-funciona «¿Qué pasa con mis datos?» («Tu perfil de convivencia solo lo ven
// dueños cuando solicitas su piso, y compañeros del piso al que entras»). Móvil gigante en un estudio color arena ↔ maqueta de un piso
// con valla y calle, donde los curiosos de fuera no ven tu ficha y el dueño y los compis sí.
const TIMING = window.TIMING, GUION = window.GUION;
renderer.toneMappingExposure = 1.05;
await Promise.all(['500 30px Inter', '600 46px Inter', '700 60px Inter', '400 30px Inter', '500 56px Fraunces', 'italic 400 44px Fraunces', '600 70px Fraunces'].map((f) => document.fonts.load(f)));
const IMG = await loadImages('assets/web/2026-12-27/', ['movil-top', 'movil-rojas', 'movil-faq', 'escritorio-top', 'escritorio-rojas', 'escritorio-faq']);
const TOP = IMG['movil-top'], ROJ = IMG['movil-rojas'], FAQ = IMG['movil-faq'], DTOP = IMG['escritorio-top'], DROJ = IMG['escritorio-rojas'];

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
// candado 2D
function lock2d(g, x, y, s, col = '#C75B3C', open = 0) { g.save(); g.translate(x, y); const u = s / 2; g.fillStyle = col; rr(g, -u * .8, -u * .1, u * 1.6, u * 1.1, u * .2); g.fill(); g.strokeStyle = col; g.lineWidth = s * .14; g.lineCap = 'round'; g.beginPath(); g.arc(0, -u * .1 - open * u * .35, u * .5, Math.PI, 0); g.lineTo(u * .5, -u * .1 - open * u * .35 + (open ? 0 : 0)); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, u * .4, u * .16, 0, 7); g.fill(); g.restore(); }

// ════════ estudio con el móvil gigante (pared arena, ventana redonda, estantería con libros) ════════
const TU = { skin: 0xeab89a, shirt: 0x6f9a8d, pants: 0x2b3140, hair: 'bun', hc: 0x5a3220 };
const ST = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xf6eedf);
  const fl = mesh(new THREE.PlaneGeometry(40, 30), mat(0xe6d1b2), 0, 0, 4, false); fl.rotation.x = -Math.PI / 2; s.add(fl);
  box(s, 30, 14, .2, 0xf2e4c2, 0, 7, -3.6);
  box(s, 30, .9, .25, 0xfbf5e8, 0, .45, -3.45);
  // ventana redonda
  const wf = cyl(s, 1.15, 1.15, .14, 0xfbf6ee, 3.3, 4.3, -3.42, 32); wf.rotation.x = Math.PI / 2;
  const wg = cyl(s, .98, .98, .1, 0xcfe6f2, 3.3, 4.3, -3.36, 32); wg.rotation.x = Math.PI / 2;
  box(s, 1.96, .07, .12, 0xfbf6ee, 3.3, 4.3, -3.3); box(s, .07, 1.96, .12, 0xfbf6ee, 3.3, 4.3, -3.3);
  const cloud = sphere(s, .22, 0xffffff, 3.0, 4.6, -3.28, 1); cloud.scale.set(1.6, .7, .3);
  // estantería
  box(s, 2.2, .1, .45, 0x8a6446, -3.1, 3.1, -3.3); box(s, 2.2, .1, .45, 0x8a6446, -3.1, 2.1, -3.3);
  [0xc75b3c, 0x6b7a4f, 0xd4a24c, 0x3d5a80, 0x9a86b4].forEach((c, i) => box(s, .2, .55 - (i % 2) * .1, .32, c, -3.9 + i * .25, 3.4, -3.3));
  cyl(s, .22, .18, .35, 0xe9e1d4, -2.4, 2.33, -3.3, 10); sphere(s, .22, 0x5a8a4f, -2.4, 2.65, -3.3, 0);
  // alfombra rectangular
  box(s, 6.0, .06, 3.4, 0xf6e7c9, 0, .03, 1.2, { cast: false }); box(s, 6.1, .04, 3.5, 0xc75b3c, 0, .02, 1.2, { cast: false });
  const pl = [plant(s, 3.4, -2.0, 1.2, 0xd4a24c), plant(s, -4.3, -1.6, .9, 0x6b7a4f)];
  const tu = mkp(s, TU); tu.position.set(-1.8, .08, 1.3); tu.rotation.y = .55;
  const ph = phone3d(s, { color: 0x3a3631 }); ph.g.position.set(.25, 0, 2.3); const cur = cursor3d(ph, { size: .3 });
  lights(s, 6);
  const cam = new THREE.PerspectiveCamera(36, W / H, .1, 100);
  function state(t, o = {}) {
    pl.forEach((f) => f(t)); cloud.position.x = 3.0 + Math.sin(t * .4) * .2;
    const p = o.phone ?? 1; ph.g.visible = p > .001; ph.g.position.y = lerp(-5, .03, p); ph.g.rotation.y = (1 - p) * .9 + Math.sin(t * .9) * .03;
    const tp = o.tap || 0, w = o.wave || 0, wv = Math.sin(t * 9) * .3;
    pose(tu, { rax: lerp(-1.25 - tp * .35, -2.7 + wv, w), raz: lerp(-.25, -.5, w), rex: lerp(-.6 + tp * .3, -.2, w), lax: -.2, hx: lerp(.15, -.15, w), hy: .35 * (1 - w), bob: Math.sin(t * 2.2) * .012 });
    cur.at(0, 0, 0, 0);
  }
  return { s, cam, state, ph, cur, tu };
})();
const WIDE = { p: [-.3, 2.3, 13.4], l: [-.3, 2.25, 0] }, PHONE = { p: [.25, 2.85, 10.0], l: [.25, 2.85, 0] };
const setCam = (a, b, k) => camAt(ST.cam, mix3(a.p, b.p, k), mix3(a.l, b.l, k));

// ════════ maqueta: piso con jardín delantero, valla y acera con curiosos ════════
const tagTex = (big, sub, { bg = '#FFFDF9', fg = '#1F1B16', sc = '#C75B3C', CW = 760 } = {}) => canvasTex(CW, 300, (g) => {
  g.font = '600 70px Fraunces'; const bw = g.measureText(big).width; g.font = '600 44px Inter'; const sw = sub ? g.measureText(sub).width : 0;
  const w = Math.min(CW - 20, Math.max(bw, sw) + 90), h = sub ? 220 : 140, x = (CW - w) / 2;
  g.shadowColor = 'rgba(60,35,15,.35)'; g.shadowBlur = 16; g.shadowOffsetY = 6; g.fillStyle = bg; rr(g, x, 10, w, h, 40); g.fill();
  g.beginPath(); g.moveTo(CW / 2 - 18, 10 + h - 2); g.lineTo(CW / 2, 10 + h + 30); g.lineTo(CW / 2 + 18, 10 + h - 2); g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 70px Fraunces'; g.fillText(big, CW / 2, 10 + 72);
  if (sub) { g.font = '600 44px Inter'; g.fillStyle = sc; g.fillText(sub, CW / 2, 10 + 164); }
});
const TAGS = { a: tagTex('Piso 88 %', 'Cruza tu línea roja', { sc: '#C75B3C' }), b: tagTex('Te avisamos', 'por bien que encaje', { sc: '#6B7A4F' }) };
const FL = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xf7ecdd);
  const gr = mesh(new THREE.PlaneGeometry(120, 120), mat(0xdfe6c6), 0, -.21, 0, false); gr.rotation.x = -Math.PI / 2; s.add(gr);
  box(s, 40, .04, 2.2, 0xe9dcc6, 0, -.19, 6.3, { cast: false }); // acera
  const house = new THREE.Group(); s.add(house);
  const wc = 0xfbf6ee, cut = 0x6b7a4f, wh = 1.1, HW = 2.4, HD = 2.6;
  box(house, HW * 2 + .2, .2, HD * 2 + .2, 0xe2d3bf, 0, -.1, 0);
  box(house, HW * 2, .02, 2.2, 0xd9b48c, 0, .01, -1.4, { cast: false });
  box(house, HW * 2, .02, 2.9, 0xf0e2cc, 0, .011, 1.1, { cast: false });
  const wall = (w, d, x, z) => { box(house, w, wh, d, wc, x, wh / 2, z); box(house, w + .002, .03, d + .002, cut, x, wh + .015, z, { cast: false }); };
  wall(HW * 2 + .2, .14, 0, -HD); wall(.14, HD * 2, -HW, 0); wall(.14, HD * 2, HW, 0);
  wall(1.7, .14, -1.55, HD); wall(1.7, .14, 1.55, HD);
  wall(1.6, .1, -1.6, -.3); wall(1.6, .1, 1.6, -.3); wall(.1, 2.2, 0, -1.45);
  const bed = (x, z, col) => { const b = new THREE.Group(); b.position.set(x, 0, z); house.add(b); box(b, .95, .3, 1.5, 0xe9e1d4, 0, .15, 0); box(b, .97, .08, 1.05, col, 0, .33, .2); box(b, .65, .1, .28, 0xffffff, 0, .34, -.55); box(b, .95, .5, .08, 0x6b4a32, 0, .25, -.78); };
  bed(-1.6, -1.6, 0xc75b3c); bed(1.6, -1.6, 0x3d5a80);
  // salón-comedor: mesa redonda, sillas, sofá mostaza, estantería
  cyl(house, .55, .55, .05, 0xa07850, -.9, .62, 1.0, 20); cyl(house, .06, .06, .6, 0x6b4a32, -.9, .3, 1.0, 6);
  [[-1.6, 1.0], [-.2, 1.0], [-.9, .3], [-.9, 1.7]].forEach(([x, z]) => box(house, .32, .42, .32, 0xd9cbb5, x, .21, z));
  const sofa = new THREE.Group(); sofa.position.set(1.5, 0, 1.8); house.add(sofa); sofa.rotation.y = -Math.PI / 2;
  box(sofa, 1.6, .36, .66, 0xd4a24c, 0, .18, 0); box(sofa, 1.6, .42, .16, 0xd4a24c, 0, .52, -.26); box(sofa, .3, .3, .3, 0x6f9a8d, .45, .5, .05);
  box(house, .9, .01, 1.3, 0xc9d8c0, 1.0, .02, 1.6, { cast: false });
  const pls = []; const plant2 = (x, z, sc = 1, par = house) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); par.add(g); cyl(g, .15, .11, .28, 0xc75b3c, 0, .14, 0, 8); for (let i = 0; i < 6; i++) { const lf = sphere(g, .16, 0x5a8a4f, Math.cos(i) * .1, .42 + (i % 3) * .11, Math.sin(i * 2) * .1, 0); lf.scale.set(.7, 1.2, .7); } pls.push(g); };
  plant2(2.0, .2); plant2(-2.0, 2.2, .8); plant2(-.4, -2.3, .6);
  // jardín: valla baja con puerta, arbustos, buzón
  for (let i = -12; i <= 12; i++) { if (Math.abs(i) <= 1) continue; box(s, .1, .5, .1, 0xfbf6ee, i * .25, .05, 5.0); }
  box(s, 2.8, .07, .06, 0xfbf6ee, -1.75, .2, 5.0); box(s, 2.8, .07, .06, 0xfbf6ee, 1.75, .2, 5.0);
  [[-2.7, 3.8], [2.7, 3.7], [-3.4, 1.0], [3.4, -1.2]].forEach(([x, z], i) => { const b = sphere(s, .45, [0x6b8f4f, 0x7d9f5f][i % 2], x, .2, z, 1); b.scale.set(1.2, .8, 1); });
  box(s, .7, .03, 2.3, 0xe9dcc6, 0, -.17, 3.8, { cast: false }); // caminito
  // tejado plano con borde
  const roof = new THREE.Group(); house.add(roof); roof.position.y = wh;
  box(roof, HW * 2 + .5, .16, HD * 2 + .5, 0x6b7a4f, 0, .08, 0); box(roof, HW * 2 + .1, .1, HD * 2 + .1, 0xdcd2bf, 0, .19, 0);
  plant2(-1.6, -1.6, .9, roof); plant2(1.7, 1.5, .7, roof); box(roof, 1.0, .5, .8, 0xe2d3bf, .6, .45, -1.2);
  // personas: dueño (gafas no: chaqueta oliva y barba), dos compis, tú y tres curiosos en la acera
  const OWN = mkp(house, { skin: 0xd9a47e, shirt: 0x6b7a4f, pants: 0x30343f, hair: 'short', hc: 0x8a8a8a, beard: true }); OWN.scale.setScalar(.62); OWN.position.set(-.9, 0, 2.0);
  const A = mkp(house, { skin: 0x8d5a3b, shirt: 0xc75b3c, pants: 0x23262e, hair: 'curly', hc: 0x1b1210 }); A.scale.setScalar(.62); A.position.set(-1.4, 0, -1.0); A.rotation.y = .5;
  const B = mkp(house, { skin: 0xf0c3a4, shirt: 0x9a86b4, pants: 0x3a3f4b, hair: 'long', hc: 0x2a1a10 }); B.scale.setScalar(.62); B.position.set(1.3, 0, -.9); B.rotation.y = -.5;
  const tu = mkp(s, TU); tu.scale.setScalar(.62);
  const STR = [{ skin: 0xe8b896, shirt: 0x3d5a80, hair: 'buzz', hc: 0x3a2618 }, { skin: 0xc68a64, shirt: 0xd4a24c, hair: 'bob', hc: 0x1b1210 }, { skin: 0xf2c9a8, shirt: 0xa9502f, hair: 'short', hc: 0x8a3a1e }]
    .map((o, i) => { const p = mkp(s, { ...o, pants: 0x2b3140 }); p.scale.setScalar(.62); p.position.set([-1.5, .8, 1.9][i], 0, 6.3); return p; });
  const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: TAGS.a, transparent: true, depthTest: false, toneMapped: false })); tag.renderOrder = 7; tag.center.set(.5, 0); s.add(tag);
  lights(s, 8, [-6, 13, 8]);
  const cam = new THREE.PerspectiveCamera(38, W / H, .1, 200);
  // o: roof 0-1, tu {x,z,ry,walk,wave}, peek 0-1 (curiosos se asoman), wave (los de dentro), tag, tagK
  function state(t, o = {}) {
    const rf = o.roof ?? 1, op = eio(1 - rf); roof.position.set(-op * 2.5, wh + op * 3.4, -op * 1.5); roof.rotation.set(-op * .5, -op * .6, -op * .3); roof.visible = op < .995;
    pls.forEach((p, i) => { p.rotation.z = Math.sin(t * 1.5 + i) * .03; });
    const w = o.wave || 0, wv = Math.sin(t * 9) * .3;
    pose(OWN, { rax: lerp(-.2, -2.7 + wv, w), raz: lerp(-.12, -.5, w), lax: -.15, hy: Math.sin(t * .6) * .2 }); OWN.rotation.y = lerp(.4, 0, w);
    pose(A, { lax: lerp(-1.1, -2.7 - wv, w), laz: lerp(.2, .5, w), lex: lerp(-1.1, -.2, w), rax: -.9 * (1 - w), rex: -1.0 * (1 - w), hx: lerp(.35, -.1, w) }); A.rotation.y = lerp(.5, .1, w);
    pose(B, { rax: lerp(-.3 + Math.sin(t * 2) * .1, -2.7 + wv, w), raz: lerp(-.12, -.5, w), lax: -.2, bob: Math.sin(t * 2.3) * .01 }); B.rotation.y = lerp(-.5, -.1, w);
    const pk = o.peek || 0;
    STR.forEach((p, i) => { p.visible = (o.strangers ?? 1) > .01; p.position.z = lerp(7.2, 5.55, eo(clamp(pk * 1.3 - i * .15))); p.rotation.y = Math.PI * (1 - clamp(pk * 3)) ; pose(p, { hx: .25 * pk, tx: .15 * pk, rax: -.3 * pk, lax: -.3 * pk, hy: Math.sin(t * 1.3 + i) * .25 }); });
    const T = o.tu; tu.visible = !!T;
    if (T) { tu.position.set(T.x, 0, T.z); tu.rotation.y = T.ry ?? 0; const wk = T.walk || 0, tw = T.wave || 0;
      pose(tu, { llx: Math.sin(t * 9) * .45 * wk, rlx: -Math.sin(t * 9) * .45 * wk, rax: lerp(lerp(-.15, -1.2, T.phone || 0), -2.7 + wv, tw), rex: lerp(-.9 * (T.phone || 0), -.2, tw), raz: lerp(-.12, -.5, tw), lax: lerp(-.15, -1.0, T.phone || 0), lex: -.9 * (T.phone || 0), hx: (T.phone || 0) * .35, bob: Math.abs(Math.sin(t * 9)) * .02 * wk + Math.sin(t * 2) * .01 }); }
    const ta = o.tag || 0; tag.visible = ta > .001; const tm = TAGS[o.tagK || 'a']; if (tag.material.map !== tm) { tag.material.map = tm; tag.material.needsUpdate = true; }
    const ts = back(clamp(ta)) * (o.tagS ?? 3.2) * (1 + (o.tagPulse || 0) * .15); tag.scale.set(ts, ts * 300 / 760, 1); tag.position.set(0, (o.tagY ?? 2.6) + Math.sin(t * 2) * .06, .0);
  }
  return { s, cam, state, house, tu, STR, OWN, A, B };
})();
const head = (p, cam, up = .0) => toScreen(wpos(p.userData.head, 0, .3 + up, 0), cam);

const note = (g, a, txt, y = 1770) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = '600 25px Inter'; const w = g.measureText(txt).width + 44; g.fillStyle = 'rgba(31,27,22,.82)'; rr(g, W / 2 - w / 2, y, w, 48, 24); g.fill(); g.fillStyle = '#FAF7F2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, y + 25); g.restore(); };
const pop1 = (g, x, y, txt, k, o = {}) => card(g, x, y, txt, { a: clamp(k * 1.5), s: .8 + back(k) * .2, ...o });
// burbuja sobre la cabeza ("?" o "✕" o "✓")
function bubble(g, p, k, kind = 'q') {
  if (k <= 0) return; const s = .6 + back(k) * .4; g.save(); g.globalAlpha = clamp(k * 1.6); g.translate(p.x, p.y - 40); g.scale(s, s);
  const col = kind === 'x' ? '#C75B3C' : kind === 'ok' ? '#6B7A4F' : '#FFFDF9';
  g.shadowColor = 'rgba(60,35,15,.3)'; g.shadowBlur = 14; g.shadowOffsetY = 5; g.fillStyle = col; g.beginPath(); g.arc(0, 0, 44, 0, 7); g.fill();
  g.beginPath(); g.moveTo(-10, 38); g.lineTo(0, 60); g.lineTo(10, 38); g.fill(); g.shadowColor = 'transparent';
  if (kind === 'q') { g.fillStyle = '#C75B3C'; g.font = '700 54px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, 3); }
  else if (kind === 'ok') drawIcon(g, 'check', 0, 0, 46, '#fff');
  else if (kind === 'lock') lock2d(g, 0, -2, 46);
  else { g.strokeStyle = '#fff'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(-14, -14); g.lineTo(14, 14); g.moveTo(14, -14); g.lineTo(-14, 14); g.stroke(); }
  g.restore();
}
// ficha "Tu perfil" con candado
function myCard(g, x, y, t, c, a, s = 1, rowsK = 1) {
  if (a <= 0) return;
  const rows = [{ icon: 'clock', text: 'Horarios' }, { icon: 'nocig', text: 'Si fumas' }, { icon: 'grad', text: 'Qué estudias' }, { icon: 'paw', text: 'Mascotas' }].map((r, i) => ({ ...r, a: clamp(rowsK * 4 - i) }));
  const h = profileCard(g, x, y, { name: 'Tu perfil', color: '#6F9A8D', rows, a, s, w: 360 });
  g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s); lock2d(g, 360 - 46, -h / 2 + 44, 40, '#C75B3C'); g.restore();
}

const SC = [];
// 1 · gancho: tu vida en tarjetas… y desconocidos asomándose a la valla
SC.push({
  id: 'hook', pre: .1, post: .3, scene: FL.s, markY: 1850,
  sfx: [{ at: .05, k: 'whoosh', v: .6 }, { at: .2, k: 'pop' }, { at: ['vida', 1, 0], k: 'pop' }, { at: ['vida', 1, .2], k: 'pop' }, { at: ['vida', 1, .4], k: 'pop' }, { at: ['desconocidos', 1, 0], k: 'tap', v: .8 }, { at: ['desconocidos', 1, .25], k: 'tap', v: .8 }, { at: ['piso', 1, 0], k: 'ding', v: .5 }],
  update(t, c) {
    camAt(FL.cam, mix3([3.5, 7.5, 17.5], [1.2, 9.0, 16.0], eio(P(t, 0, 3))), [0, .6, 3.4]);
    FL.state(t, { roof: 1, peek: eio(P(t, c('desconocidos', 1, -.35), .9)), tu: { x: 0, z: 4.2, ry: 0, phone: 1 } });
    return FL.cam;
  },
  overlay(g, t, c) {
    const p = head(FL.tu, FL.cam), tv = c('vida', 1, -.1);
    [['Horarios', 'clock', 270, 610], ['¿Fumas?', 'nocig', 800, 590], ['Qué estudias', 'grad', 300, 770], ['Tu edad', 'cake', 790, 760]].forEach(([tx, ic, x, y], i) => {
      const k = P(t, (i < 2 ? .2 : tv) + i * .12, .3); pop1(g, lerp(p.x, x, eo(k)), lerp(p.y, y, eo(k)), tx, k, { fs: 36, icon: ic });
    });
    FL.STR.forEach((s, i) => bubble(g, head(s, FL.cam), P(t, c('desconocidos', 1, .1 + i * .15), .3), 'q'));
    pop1(g, W / 2, 1520, '¿Tu vida, a cualquiera?', P(t, c('piso', 1, -.2), .3), { fs: 44, bg: '#C75B3C', fg: '#fff' });
  },
});
// 2 · la web: «Crear mi perfil de convivencia · Tú decides qué se enseña de ti» (captura real)
const BTN = [20, 592, 285, 52], DEC = [20, 664, 350, 40];
SC.push({
  id: 'web', noMark: true, pre: .12, post: .35, scene: ST.s,
  sfx: [{ at: .02, k: 'whoosh', v: .7 }, { at: ['decides', 1, -.05], k: 'tap' }, { at: ['ensena', 1, 0], k: 'pop' }, { at: ['privado', 1, 0], k: 'ding', v: .6 }],
  update(t, c) {
    const td = c('decides', 1, -.05), e = SC[1]._dur;
    setCam(WIDE, PHONE, eio(P(t, 0, .9)));
    ST.state(10 + t, { phone: eo(P(t, 0, .7)) });
    ST.ph.show(ROJ, lerp(150, 230, eio(P(t, .2, td))));
    ST.cur.at(lerp(300, 162, eio(P(t, .5, td - .1))), lerp(820, 618, eio(P(t, .5, td - .1))), tapK(t, td), P(t, .45, .25) * (1 - P(t, td + .5, .2)));
    return ST.cam;
  },
  overlay(g, t, c) {
    const at = (x, y) => ST.ph.screen(ST.cam, x, y), td = c('decides', 1, -.05);
    tapWave(g, at(162, 618), P(t, td, .45));
    mark(g, at, [45, 419, 300, 28], P(t, .5, .3) * (1 - P(t, td, .2)), '#C75B3C');
    const a = P(t, c('ensena', 1, -.25), .35), L = lens(g, ROJ, [10, 580, 370, 140], 60, 1240, 960, { a, from: { x: 540, y: 1400 } });
    if (a > 0) mark(g, L, DEC, P(t, c('ensena', 1, 0), .3), '#6B7A4F');
    const k = P(t, c('privado', 1, -.1), .3); if (k > 0) { g.save(); g.globalAlpha = clamp(k * 1.5); lock2d(g, 930, 1210, 70 * (.8 + back(k) * .2), '#C75B3C'); g.restore(); }
    note(g, P(t, .4, .3), 'Captura real de vive-conmigo.es');
  },
});
// 3 · quién ve tu perfil: el dueño del piso que solicitas y tus compis al entrar; los de fuera, no (maqueta + FAQ real)
const ANS = [41, 907, 308, 91];
SC.push({
  id: 'perfil', pre: .12, post: .45, scene: FL.s,
  sfx: [{ at: .02, k: 'whoosh', v: .7 }, { at: ['perfil', 1, 0], k: 'pop' }, { at: ['duenos', 1, 0], k: 'ding', v: .6 }, { at: ['solicitas', 1, 0], k: 'whoosh', v: .5 }, { at: ['compis', 1, 0], k: 'ding', v: .6 }, { at: ['entrar', 1, .1], k: 'tap' }],
  update(t, c) {
    camAt(FL.cam, mix3([0, 12.5, 12.5], [-1.2, 11.5, 11.0], eio(P(t, 0, 4))), [0, .2, 2.2]);
    FL.state(20 + t, { roof: 1 - P(t, .2, .9), peek: 1, wave: P(t, c('compis', 1, -.1), .35), tu: { x: .9, z: 4.1, ry: -.3, phone: 1 } });
    return FL.cam;
  },
  overlay(g, t, c) {
    const tdu = c('duenos', 1, -.1), tco = c('compis', 1, -.1);
    const pt = head(FL.tu, FL.cam), po = head(FL.OWN, FL.cam);
    const fly = eio(P(t, c('solicitas', 1, -.1), .7));
    myCard(g, lerp(pt.x - 180, 560, fly), lerp(pt.y - 150, 760, fly), t, c, P(t, c('perfil', 1, -.15), .3), lerp(.9, .8, fly), P(t, c('perfil', 1, 0), .9));
    bubble(g, po, P(t, tdu, .3), 'ok'); pop1(g, po.x - 40, po.y - 150, 'Dueño del piso', P(t, tdu + .05, .3), { fs: 30, icon: 'key' });
    [FL.A, FL.B].forEach((p, i) => bubble(g, head(p, FL.cam), P(t, tco + i * .12, .3), 'ok'));
    FL.STR.forEach((s, i) => bubble(g, head(s, FL.cam), P(t, .3 + i * .1, .3), 'x'));
    const a = P(t, c('entrar', 1, -.3), .35), L = lens(g, FAQ, [20, 846, 350, 172], 70, 1210, 940, { a, from: { x: 540, y: 1400 } });
    if (a > 0) mark(g, L, ANS, P(t, c('entrar', 1, 0), .3), '#6B7A4F');
    note(g, P(t, .3, .3), a > .5 ? 'Captura real · «¿Qué pasa con mis datos?»' : 'Perfiles de ejemplo');
  },
});
// 4 · chat sin teléfono + ubicación aproximada (insignias reales de la portada, móvil y escritorio)
const B_CHAT = [112, 602, 165, 20], B_UBI = [65, 630, 259, 20];
SC.push({
  id: 'chat', noMark: true, pre: .12, post: .4, scene: ST.s,
  sfx: [{ at: .02, k: 'whoosh', v: .6 }, { at: ['chat', 1, 0], k: 'tap' }, { at: ['telefono', 1, 0], k: 'pop' }, { at: ['ubicacion', 1, 0], k: 'tap' }, { at: ['portal', 1, 0], k: 'ding', v: .6 }],
  update(t, c) {
    const tc = c('chat', 1, -.1), tu = c('ubicacion', 1, -.1);
    setCam({ p: [-.15, 2.55, 11.0], l: [-.15, 2.6, 0] }, PHONE, eio(P(t, 0, .9)));
    ST.state(30 + t, { tap: tapK(t, tc) });
    ST.ph.show(TOP, lerp(0, 300, eio(P(t, 0, tc))));
    const cx = t < tu ? lerp(300, 200, eio(P(t, .3, tc - .2))) : lerp(200, 190, eio(P(t, tu - .4, .4))), cy = t < tu - .4 ? lerp(900, 612, eio(P(t, .3, tc - .2))) : lerp(612, 640, eio(P(t, tu - .4, .4)));
    ST.cur.at(cx, cy, tapK(t, tc) + tapK(t, tu), P(t, .3, .25) * (1 - P(t, tu + .5, .2)));
    return ST.cam;
  },
  overlay(g, t, c) {
    const at = (x, y) => ST.ph.screen(ST.cam, x, y), tc = c('chat', 1, -.1), tu = c('ubicacion', 1, -.1);
    mark(g, at, B_CHAT, P(t, tc, .3), '#C75B3C'); mark(g, at, B_UBI, P(t, tu, .3), '#6B7A4F');
    tapWave(g, at(200, 612), P(t, tc, .45)); tapWave(g, at(190, 640), P(t, tu, .45));
    pop1(g, 300, 640, 'Sin dar tu teléfono', P(t, c('telefono', 1, -.1), .3), { fs: 34, icon: 'check', ic: '#6B7A4F' });
    pop1(g, 760, 760, 'Zona aproximada', P(t, c('aproximada', 1, -.1), .3), { fs: 34, icon: 'key' });
    const a = P(t, c('portal', 1, -.25), .35), L = lensW(g, DTOP, [615, 648, 290, 50], 140, 1400, 800, { a, from: { x: 540, y: 1500 } });
    if (a > 0) mark(g, L, [630, 663, 259, 20], P(t, c('portal', 1, 0), .3), '#6B7A4F');
    note(g, P(t, .3, .3), 'Capturas reales de vive-conmigo.es');
  },
});
// 5 · líneas rojas: el piso que cruza la tuya lleva aviso (maqueta + lupa real)
SC.push({
  id: 'rojas', pre: .12, post: .5, scene: FL.s,
  sfx: [{ at: .02, k: 'whoosh', v: .7 }, { at: ['lineas', 1, 0], k: 'pop' }, { at: ['rojas', 1, .1], k: 'pop' }, { at: ['cruza', 1, 0], k: 'tap' }, { at: ['avisamos', 1, 0], k: 'ding', v: .7 }],
  update(t, c) {
    const a = .9 - t * .08;
    camAt(FL.cam, [Math.sin(a) * 14, 12.5, Math.cos(a) * 14 + 2], [0, 1.2, 1.2]);
    const tc = c('cruza', 1, -.1), ta = c('avisamos', 1, -.05);
    FL.state(40 + t, { roof: 1, strangers: 0, tag: P(t, tc, .35), tagK: t < ta ? 'a' : 'b', tagPulse: tapK(t, ta), tagY: 1.45, tagS: 5.2, tu: { x: 1.2, z: 4.3, ry: Math.PI * .1, phone: 1 } });
    return FL.cam;
  },
  overlay(g, t, c) {
    const tl = c('lineas', 1, -.1);
    [['Sin fumar dentro', 'nocig', 320, 1000], ['Sin fiestas', 'music', 760, 1090]].forEach(([tx, ic, x, y], i) => pop1(g, x, y, tx, P(t, tl + i * .2, .3) * (1 - P(t, c('cruza', 1, -.2), .25) * .0), { fs: 32, icon: ic, bg: '#FFF1EC', ic: '#C75B3C' }));
    const a = P(t, c('avisamos', 1, .1), .35), L = lens(g, ROJ, [20, 392, 350, 168], 70, 1240, 940, { a, from: { x: 540, y: 1400 } });
    if (a > 0) mark(g, L, [45, 457, 300, 73], P(t, c('avisamos', 1, .3), .3), '#C75B3C');
    note(g, P(t, .3, .3), a > .5 ? 'Captura real · Ejemplo ilustrativo' : 'Ejemplo ilustrativo');
  },
});
// 6 · cierre: entras en el piso, te saludan
SC.push({
  id: 'cta', pre: .15, post: 1.5, scene: FL.s, merge: [['Vive', 'es', 'vive-conmigo.es']], noMark: true,
  sfx: [{ at: .02, k: 'whoosh', v: .5 }, { at: ['perfil', 1, 0], k: 'pop' }, { at: ['Vive', 1, 0], k: 'pop' }, { at: ['dato', 1, -.1], k: 'whoosh', v: .5 }],
  update(t) {
    const k = eio(P(t, 0, 2.6)), a = -.3 + t * .07;
    camAt(FL.cam, [Math.sin(a) * lerp(11, 13.5, k), lerp(11, 13.5, k), Math.cos(a) * lerp(11, 13.5, k)], [0, lerp(.3, -2.6, k), lerp(1.5, 2.4, k)]);
    const w = P(t, .1, 1.8);
    FL.state(60 + t, { roof: 0, strangers: 0, wave: P(t, 1.7, .4), tu: { x: 0, z: lerp(4.8, 2.6, eo(w)), ry: Math.PI, walk: w < .98 ? 1 : 0, wave: P(t, 1.9, .4) } });
    return FL.cam;
  },
  overlay(g, t, c) {
    const a = P(t, .35, .45); g.save(); g.globalAlpha = a; const y0 = 1080 + (1 - eo(a)) * 60;
    g.shadowColor = 'rgba(60,30,10,.22)'; g.shadowBlur = 40; g.shadowOffsetY = 12; g.fillStyle = 'rgba(255,253,249,.98)'; rr(g, 90, y0, W - 180, 560, 44); g.fill(); g.shadowColor = 'transparent';
    if (window.LOGO) g.drawImage(window.LOGO, W / 2 - 50, y0 + 34, 100, 100);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1F1B16'; g.font = '500 54px Fraunces'; g.fillText('Tú decides', W / 2, y0 + 200); g.fillStyle = '#C75B3C'; g.font = 'italic 400 54px Fraunces'; g.fillText('qué se enseña de ti.', W / 2, y0 + 264);
    const u = P(t, c('Vive', 1, -.05), .3); g.save(); g.translate(W / 2, y0 + 352); g.scale(.85 + back(u) * .15, .85 + back(u) * .15); g.globalAlpha = a * (.2 + .8 * u); g.fillStyle = '#1F1B16'; rr(g, -270, -46, 540, 92, 46); g.fill(); g.fillStyle = '#FAF7F2'; g.font = '600 46px Inter'; g.textBaseline = 'middle'; g.fillText('vive-conmigo.es', 0, 2); g.restore();
    const b = P(t, c('dato', 1, -.1), .35); g.globalAlpha = a * b; g.fillStyle = '#1F1B16'; g.font = '600 40px Inter'; g.fillText('¿Qué dato tuyo no enseñarías?', W / 2, y0 + 466); g.fillStyle = '#C75B3C'; g.font = 'italic 400 36px Fraunces'; g.fillText('Te leo en comentarios', W / 2, y0 + 520);
    g.restore();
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
