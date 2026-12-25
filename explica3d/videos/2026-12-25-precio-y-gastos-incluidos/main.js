import { THREE, W, H, renderer, ctx, clamp, lerp, eio, eo, back, P, mat, mesh, box, cyl, sphere, canvasTex,
  person, pose, wpos, toScreen, rr, card, drawIcon, buildTimeline, cueFn, captions } from '../../engine.js';
import { loadImages, phone3d, cursor3d, tapWave, lens, lensW, mark } from '../../web.js';

// Explica la web: PRECIO POR HABITACIÓN Y GASTOS INCLUIDOS en la ficha de un piso (caja «395 € / mes · Gastos incluidos ·
// Fianza»), la descripción («El precio incluye los gastos (luz, agua, gas e internet)»), «Gastos comunes» en «Cómo es la
// convivencia aquí» y el filtro rápido «Gastos incluidos» + PRECIO MENSUAL de /buscar. Móvil gigante con capturas reales en
// movimiento ↔ maqueta 3D de un piso (2 dormitorios al fondo, cocina y salón delante) con facturas 3D que caen y se meten en el precio.
const TIMING = window.TIMING, GUION = window.GUION;
renderer.toneMappingExposure = 1.05;
await Promise.all(['500 30px Inter', '600 46px Inter', '700 60px Inter', '400 30px Inter', '500 56px Fraunces', 'italic 400 44px Fraunces', '600 70px Fraunces'].map((f) => document.fonts.load(f)));
const IMG = await loadImages('assets/web/2026-12-25/', ['movil-buscar', 'movil-buscar-gastos', 'movil-piso-top', 'movil-piso-precio', 'escritorio-buscar']);
const LISTA = IMG['movil-buscar'], LISTB = IMG['movil-buscar-gastos'], TOPI = IMG['movil-piso-top'], PREC = IMG['movil-piso-precio'], DESK = IMG['escritorio-buscar'];

const camAt = (cam, p, l) => { cam.position.set(...p); cam.lookAt(...l); };
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const tapK = (t, at) => 1 - Math.abs(clamp((t - at) / .16, -1, 1));
function mkp(parent, o) { // a la altura de los ojos: pelo más arriba, ojos grandes y sonrisa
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
// icono de sobre / factura (2D)
function env2d(g, x, y, s, col = '#C75B3C') { g.save(); g.translate(x, y); g.strokeStyle = col; g.lineWidth = s * .1; g.lineJoin = 'round'; const u = s / 2; rr(g, -u, -u * .65, s, u * 1.3, u * .15); g.stroke(); g.beginPath(); g.moveTo(-u, -u * .6); g.lineTo(0, u * .1); g.lineTo(u, -u * .6); g.stroke(); g.restore(); }

// ════════ estudio con el móvil gigante (pared verde menta, ventana alargada, cojín mostaza) ════════
const TU = { skin: 0xd9a47e, shirt: 0xd4a24c, pants: 0x2b3140, hair: 'buzz', hc: 0x2a1a10 };
const ST = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xf4ecdf);
  const fl = mesh(new THREE.PlaneGeometry(40, 30), mat(0xe9d6ba), 0, 0, 4, false); fl.rotation.x = -Math.PI / 2; s.add(fl);
  box(s, 30, 14, .2, 0xe6efe2, 0, 7, -3.6);
  box(s, 30, .9, .25, 0xf8f1e4, 0, .45, -3.45);
  // ventana alargada con cielo
  box(s, 2.0, 3.1, .12, 0xfbf6ee, 3.4, 4.2, -3.45); box(s, 1.7, 2.8, .1, 0xcfe6f2, 3.4, 4.2, -3.38); box(s, 1.7, .08, .12, 0xfbf6ee, 3.4, 4.2, -3.32); box(s, .08, 2.8, .12, 0xfbf6ee, 3.4, 4.2, -3.32);
  const cloud = sphere(s, .3, 0xffffff, 3.0, 4.9, -3.3, 1); cloud.scale.set(1.6, .7, .3);
  // cuadro y estante
  box(s, 1.5, 1.1, .08, 0xd4a24c, -3.2, 4.6, -3.45); box(s, 1.3, .9, .06, 0xf3e3c7, -3.2, 4.6, -3.4); const dsc = mesh(new THREE.CircleGeometry(.28, 24), mat(0xc75b3c), -3.35, 4.65, -3.36, false); s.add(dsc);
  box(s, 2.0, .1, .45, 0xa07850, -3.0, 2.7, -3.3); [0x6b7a4f, 0xc75b3c, 0x3d5a80].forEach((c, i) => box(s, .2, .5, .32, c, -3.6 + i * .26, 3.0, -3.3)); cyl(s, .18, .14, .3, 0xe9e1d4, -2.3, 2.9, -3.3, 10);
  // alfombra redonda
  cyl(s, 2.6, 2.7, .08, 0xf6e7c9, 0, .04, .9, 48); cyl(s, 2.71, 2.71, .04, 0xd4a24c, 0, .03, .9, 48);
  // puf
  const puf = cyl(s, .55, .6, .55, 0xc75b3c, -2.9, .28, 1.4, 16);
  const pl = [plant(s, 3.2, -2.0, 1.25, 0x6b7a4f), plant(s, -4.2, -2.2, .95, 0xd4a24c)];
  const tu = mkp(s, TU); tu.position.set(-1.75, .08, 1.3); tu.rotation.y = .55;
  const ph = phone3d(s); ph.g.position.set(.25, 0, 2.3); const cur = cursor3d(ph, { size: .3 });
  lights(s, 6);
  const cam = new THREE.PerspectiveCamera(36, W / H, .1, 100);
  function state(t, o = {}) {
    pl.forEach((f) => f(t)); cloud.position.x = 3.0 + Math.sin(t * .4) * .25;
    const p = o.phone ?? 1; ph.g.visible = p > .001; ph.g.position.y = lerp(-5, .03, p); ph.g.rotation.y = (1 - p) * .9 + Math.sin(t * .9) * .03;
    const tp = o.tap || 0, w = o.wave || 0, wv = Math.sin(t * 9) * .3;
    pose(tu, { rax: lerp(-1.25 - tp * .35, -2.7 + wv, w), raz: lerp(-.25, -.5, w), rex: lerp(-.6 + tp * .3, -.2, w), lax: -.2, hx: lerp(.15, -.15, w), hy: .35 * (1 - w), bob: Math.sin(t * 2.2) * .012 });
    cur.at(0, 0, 0, 0);
  }
  return { s, cam, state, ph, cur, tu };
})();
const WIDE = { p: [-.3, 2.3, 13.4], l: [-.3, 2.25, 0] }, PHONE = { p: [.25, 2.85, 10.0], l: [.25, 2.85, 0] };
const setCam = (a, b, k) => camAt(ST.cam, mix3(a.p, b.p, k), mix3(a.l, b.l, k));

// ════════ maqueta del piso + facturas 3D + etiqueta de precio ════════
const tagTex = (big, sub, { bg = '#FFFDF9', fg = '#1F1B16', sc = '#6B7A4F', check = false, CW = 620 } = {}) => canvasTex(CW, 300, (g) => {
  g.font = '600 92px Fraunces'; const bw = g.measureText(big).width; g.font = '600 44px Inter'; const sw = sub ? g.measureText(sub).width + (check ? 56 : 0) : 0;
  const w = Math.max(bw, sw) + 90, h = sub ? 230 : 150, x = (CW - w) / 2;
  g.shadowColor = 'rgba(60,35,15,.35)'; g.shadowBlur = 16; g.shadowOffsetY = 6; g.fillStyle = bg; rr(g, x, 10, w, h, 40); g.fill();
  g.beginPath(); g.moveTo(CW / 2 - 18, 10 + h - 2); g.lineTo(CW / 2, 10 + h + 30); g.lineTo(CW / 2 + 18, 10 + h - 2); g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 92px Fraunces'; g.fillText(big, CW / 2, 10 + 78);
  if (sub) { g.font = '600 44px Inter'; g.fillStyle = sc; const sx = CW / 2 + (check ? 28 : 0); g.fillText(sub, sx, 10 + 172); if (check) drawIcon(g, 'check', sx - sw / 2 - 2, 10 + 172, 40, sc); }
});
const TAGS = {
  a: tagTex('300 €', '/ mes', { sc: '#8a7f74' }),
  b: tagTex('300 € + ¿?', 'luz, agua, internet…', { sc: '#C75B3C' }),
  c: tagTex('395 €', 'Gastos incluidos', { check: true }),
};
const labTex = (txt) => canvasTex(300, 110, (g) => { g.font = '700 50px Inter'; const w = g.measureText(txt).width + 50; g.fillStyle = '#C75B3C'; g.shadowColor = 'rgba(60,35,15,.3)'; g.shadowBlur = 10; g.shadowOffsetY = 4; rr(g, (300 - w) / 2, 14, w, 76, 38); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 150, 54); });
const FL = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xf7ecdd);
  const gr = mesh(new THREE.PlaneGeometry(120, 120), mat(0xeedfc8), 0, -.21, 0, false); gr.rotation.x = -Math.PI / 2; s.add(gr);
  const house = new THREE.Group(); s.add(house);
  const wc = 0xfbf6ee, cut = 0xc75b3c, wh = 1.1, HW = 2.3, HD = 3.3;
  box(house, HW * 2 + .2, .2, HD * 2 + .2, 0xe2d3bf, 0, -.1, 0);
  box(house, HW * 2, .02, 2.4, 0xd9b48c, 0, .01, -2.1, { cast: false }); // dormitorios (madera)
  box(house, 2.2, .02, 2.0, 0xf0e6d6, -1.2, .012, .1, { cast: false }); // cocina (baldosa)
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) box(house, .44, .021, .5, 0xe4d6c0, -2.08 + i * .44, .013, -.65 + j * .5, { cast: false });
  box(house, HW * 2, .02, 2.2, 0xe6cfae, 0, .011, 2.2, { cast: false }); // salón
  const wall = (w, d, x, z) => { box(house, w, wh, d, wc, x, wh / 2, z); box(house, w + .002, .03, d + .002, cut, x, wh + .015, z, { cast: false }); };
  wall(HW * 2 + .2, .14, 0, -HD); wall(.14, HD * 2, -HW, 0); wall(.14, HD * 2, HW, 0);
  wall(1.2, .14, -1.7, HD); wall(1.2, .14, 1.7, HD); // fachada con puerta
  wall(1.5, .1, -1.55, -.9); wall(1.5, .1, 1.55, -.9); wall(.1, 2.4, 0, -2.1); // dormitorios
  wall(.1, .7, -.1, .7); // tabique cocina-salón
  // dormitorio izq: cama mostaza, escritorio
  const bed = (x, z, col, rot = 0) => { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = rot; house.add(b); box(b, .95, .3, 1.6, 0xe9e1d4, 0, .15, 0); box(b, .97, .08, 1.15, col, 0, .33, .2); box(b, .65, .1, .28, 0xffffff, 0, .34, -.58); box(b, .95, .5, .08, 0x8a6446, 0, .25, -.82); return b; };
  bed(-1.6, -2.3, 0xd4a24c); bed(1.6, -2.3, 0x6f9a8d);
  box(house, .8, .05, .45, 0x8a6446, -.6, .72, -3.0); [[-.35, -.18], [.35, -.18], [-.35, .18], [.35, .18]].forEach(([a, b]) => box(house, .04, .7, .04, 0x6b4a32, -.6 + a, .35, -3.0 + b));
  box(house, .26, .18, .03, 0x2a2a30, -.6, .84, -3.15);
  box(house, .9, .01, .6, 0xe0b9a2, 1.4, .02, -1.3, { cast: false });
  // cocina: encimera en L, nevera, mesa
  box(house, .5, .8, 1.9, 0xf3ede2, -1.98, .4, .05); box(house, .52, .04, 1.92, 0x8a6446, -1.98, .82, .05);
  box(house, 1.3, .8, .5, 0xf3ede2, -1.4, .4, -.6); box(house, 1.32, .04, .52, 0x8a6446, -1.4, .82, -.6);
  box(house, .55, 1.0, .55, 0xdfe6ec, -.5, .5, -.58); box(house, .03, .3, .03, 0x9aa3ab, -.27, .7, -.3);
  cyl(house, .1, .1, .05, 0x2a2a30, -1.9, .86, -.2, 12); cyl(house, .1, .1, .05, 0x2a2a30, -1.9, .86, .3, 12);
  const pot = cyl(house, .09, .08, .12, 0xc75b3c, -1.9, .94, -.2, 10);
  cyl(house, .42, .42, .04, 0xfbf6ee, -1.0, .66, .55, 20); cyl(house, .05, .05, .64, 0x8a6446, -1.0, .32, .55, 6);
  // salón: sofá morado claro, alfombra, mesita, tele
  const sofa = new THREE.Group(); sofa.position.set(1.4, 0, 2.9); sofa.rotation.y = Math.PI; house.add(sofa);
  box(sofa, 1.7, .36, .66, 0x9a86b4, 0, .18, 0); box(sofa, 1.7, .42, .16, 0x9a86b4, 0, .52, -.26); box(sofa, .3, .3, .3, 0xd4a24c, -.55, .5, .05);
  box(house, 1.6, .01, 1.0, 0xc9d8c0, 1.3, .02, 2.0, { cast: false }); box(house, .7, .22, .4, 0x8a6446, 1.3, .11, 1.95);
  box(house, 1.2, .5, .3, 0xa07850, 1.4, .25, .45); box(house, .9, .5, .05, 0x2a2a30, 1.4, .75, .45);
  const pls = [], plant2 = (x, z, sc = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); house.add(g); cyl(g, .15, .11, .28, 0xc75b3c, 0, .14, 0, 8); for (let i = 0; i < 6; i++) { const lf = sphere(g, .16, 0x5a8a4f, Math.cos(i) * .1, .42 + (i % 3) * .11, Math.sin(i * 2) * .1, 0); lf.scale.set(.7, 1.2, .7); } pls.push(g); };
  plant2(2.0, 1.3); plant2(-.4, 2.9, .8); plant2(2.0, -3.0, .6); plant2(-2.0, 1.6, .7);
  // tejado
  const roof = new THREE.Group(); house.add(roof); roof.position.y = wh;
  box(roof, HW * 2 + .5, .14, HD * 2 + .5, 0xa9502f, 0, .07, 0);
  const rc = mesh(new THREE.ConeGeometry(1, .8, 4), mat(0xc4623f), 0, .54, 0); rc.rotation.y = Math.PI / 4; rc.scale.set((HW * 2 + .5) / Math.SQRT2, 1, (HD * 2 + .5) / Math.SQRT2); rc.castShadow = true; roof.add(rc);
  box(roof, .45, .8, .45, 0xe2d3bf, 1.0, .7, -1.6); box(roof, .55, .08, .55, 0xa9502f, 1.0, 1.12, -1.6);
  // compis
  const A = mkp(house, { skin: 0xf0c3a4, shirt: 0x3d5a80, pants: 0x30343f, hair: 'bob', hc: 0x8a3a1e }); A.scale.setScalar(.62); A.position.set(-1.0, 0, -1.9); A.rotation.y = .4;
  const B = mkp(house, { skin: 0x8d5a3b, shirt: 0x6b7a4f, pants: 0x23262e, hair: 'curly', hc: 0x1b1210 }); B.scale.setScalar(.62); B.position.set(.9, 0, -1.6); B.rotation.y = -.5;
  const C = mkp(house, { skin: 0xe8b896, shirt: 0xc75b3c, pants: 0x3a3f4b, hair: 'long', hc: 0xd8b060 }); C.scale.setScalar(.62); C.position.set(-1.45, 0, .1); C.rotation.y = -1.4;
  const tu = mkp(house, TU); tu.scale.setScalar(.6);
  const suit = new THREE.Group(); house.add(suit); box(suit, .3, .42, .17, 0x6f9a8d, 0, .23, 0); box(suit, .17, .03, .03, 0x222, 0, .48, 0);
  // facturas 3D (sobre + etiqueta)
  const ENV = ['Luz', 'Agua', 'Gas', 'Internet'].map((n, i) => {
    const g = new THREE.Group(); s.add(g);
    box(g, .9, .05, .6, 0xfffdf9, 0, 0, 0);
    const sh = new THREE.Shape(); sh.moveTo(-.45, .3); sh.lineTo(.45, .3); sh.lineTo(0, -.05); sh.closePath();
    const flap = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat(0xe9c98f)); flap.rotation.x = -Math.PI / 2; flap.position.y = .03; g.add(flap);
    const seal = cyl(g, .07, .07, .02, 0xc75b3c, 0, .035, .02, 12);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: labTex(n), transparent: true, depthTest: false, toneMapped: false })); sp.renderOrder = 6; sp.scale.set(1.1, .4, 1); sp.center.set(.5, 0); sp.position.y = .1; g.add(sp);
    return { g, sp, n };
  });
  const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: TAGS.a, transparent: true, depthTest: false, toneMapped: false })); tag.renderOrder = 7; tag.center.set(.5, 0); s.add(tag);
  lights(s, 7, [-6, 13, 7]);
  const cam = new THREE.PerspectiveCamera(38, W / H, .1, 200);
  // o: roof 0-1 (1 = puesto), tag 0-1, tagK 'a'|'b'|'c', tagPulse, env(i)->{k, mode}, tu 0-1, wave
  function state(t, o = {}) {
    const rf = o.roof ?? 1, op = eio(1 - rf); roof.position.set(op * 2.5, wh + op * 3.2, -op * 1.2); roof.rotation.set(-op * .5, op * .7, op * .4); roof.visible = op < .995;
    pls.forEach((p, i) => { p.rotation.z = Math.sin(t * 1.5 + i) * .03; });
    const w = o.wave || 0, wv = Math.sin(t * 9) * .3;
    pose(A, { rax: lerp(-.3 + Math.sin(t * 2) * .1, -2.7 + wv, w), raz: lerp(-.12, -.5, w), lax: -.2, hy: Math.sin(t * .7) * .3, bob: Math.sin(t * 2.3) * .01 });
    pose(B, { lax: lerp(-1.1, -2.7 - wv, w), laz: lerp(.2, .5, w), lex: lerp(-1.2, -.2, w), rax: -.9 * (1 - w), rex: -1.0 * (1 - w), hx: lerp(.4, -.1, w) });
    pose(C, { rax: lerp(-1.0 + Math.sin(t * 6) * .25, -2.7 + wv, w), rex: lerp(-.6, -.2, w), raz: lerp(-.1, -.5, w), lax: -.5, lex: -.6 }); C.rotation.y = lerp(-1.4, .4, w);
    pot.rotation.y = t;
    const tk = o.tu || 0; tu.visible = suit.visible = tk > .001;
    if (tk > 0) { const z = lerp(4.6, 2.0, eo(tk)), x = lerp(.0, .2, tk); tu.position.set(x, 0, z); tu.rotation.y = Math.PI * (tk > .98 ? .0 : 1) + (tk > .98 ? 0 : 0); tu.rotation.y = tk > .98 ? 0 : Math.PI; suit.position.set(x + .32, 0, z + .05);
      const wk = tk < .98 ? 1 : 0; pose(tu, { llx: Math.sin(t * 9) * .45 * wk, rlx: -Math.sin(t * 9) * .45 * wk, rax: lerp(-.15, -2.7 + wv, o.tuWave || 0), raz: lerp(-.12, -.5, o.tuWave || 0), bob: Math.abs(Math.sin(t * 9)) * .02 * wk }); }
    // etiqueta
    const ta = o.tag || 0; tag.visible = ta > .001; const tm = TAGS[o.tagK || 'a']; if (tag.material.map !== tm) { tag.material.map = tm; tag.material.needsUpdate = true; }
    const ts = back(clamp(ta)) * 2.6 * (1 + (o.tagPulse || 0) * .18); tag.scale.set(ts, ts * 300 / 620, 1); tag.position.set(0, (o.tagY ?? 2.4) + Math.sin(t * 2) * .06, o.tagZ ?? .2);
    ENV.forEach((e, i) => { const r = o.env ? o.env(i) : null; e.g.visible = !!r && r.vis > .001; if (!e.g.visible) return; e.g.position.set(...r.p); e.g.rotation.set(r.rx || 0, r.ry || 0, r.rz || 0); e.g.scale.setScalar(Math.max(.001, r.s ?? 1)); e.sp.material.opacity = r.lab ?? 1; });
  }
  return { s, cam, state, house, ENV, tag, wh, tu, people: [A, B, C] };
})();
const OV = { p: [0, 13.5, 9.6], l: [0, 0, -.4] };
const setF = (a, b, k) => camAt(FL.cam, mix3(a.p, b.p, k), mix3(a.l, b.l, k));
const roofH = (x, z) => 1.1 + .14 + .8 * (1 - Math.max(Math.abs(x) / 2.55, Math.abs(z) / 3.55)) + .06;
const ENV_LAND = [[-1.0, -1.9, .3], [1.0, -.6, -.4], [-.7, 1.3, .9], [.9, 2.2, -.2]].map(([x, z, r]) => [x, roofH(x, z), z, r]);

const note = (g, a, txt, y = 1770) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = '600 25px Inter'; const w = g.measureText(txt).width + 44; g.fillStyle = 'rgba(31,27,22,.82)'; rr(g, W / 2 - w / 2, y, w, 48, 24); g.fill(); g.fillStyle = '#FAF7F2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, y + 25); g.restore(); };
const pop1 = (g, x, y, txt, k, o = {}) => card(g, x, y, txt, { a: clamp(k * 1.5), s: .8 + back(k) * .2, ...o });
const finger = (g, p, a, pr) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(31,27,22,.25)'; g.beginPath(); g.arc(p.x, p.y, 34 + pr * 12, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(p.x, p.y, 20, 0, 7); g.fill(); g.restore(); };

const SC = [];
// 1 · gancho: habitación barata… y llueven facturas sobre el piso
SC.push({
  id: 'hook', pre: .1, post: .3, scene: FL.s, markY: 1850,
  sfx: [{ at: .05, k: 'whoosh', v: .6 }, { at: .25, k: 'pop' }, { at: ['barata', 1, 0], k: 'ding', v: .5 }, ...[0, 1, 2, 3].map((i) => ({ at: ['facturas', 1, -.35 + i * .13], k: 'tap', v: .8 })), { at: ['facturas', 1, .35], k: 'pop' }],
  update(t, c) {
    const tf = c('facturas', 1, -.45);
    setF({ p: [6.5, 11, 13.5], l: [0, .6, -.2] }, { p: [2.2, 12.5, 12.0], l: [0, 1.0, -.2] }, eio(P(t, 0, 2.8)));
    FL.state(t, { roof: 1, tag: P(t, .15, .4), tagK: t < c('facturas', 1, .3) ? 'a' : 'b', tagPulse: tapK(t, c('facturas', 1, .3)) + tapK(t, c('barata', 1, 0)) * .6, tagY: 2.6,
      env: (i) => { const k = P(t, tf + i * .13, .45); if (k <= 0) return null; const [x, y, z, r] = ENV_LAND[i]; return { vis: 1, p: [x, lerp(9, y, eio(k)) + Math.abs(Math.sin(k * Math.PI)) * .2, z], ry: r + (1 - k) * 3, rz: (1 - k) * .8, s: 1.1 }; } });
    return FL.cam;
  },
  overlay(g, t, c) {
    pop1(g, 300, 760, '¡Barata!', P(t, c('barata', 1, -.1), .3) * (1 - P(t, c('facturas', 1, 0), .25)), { fs: 42, icon: 'check', ic: '#6B7A4F' });
    pop1(g, W / 2, 1480, '¿Cuánto pagas de verdad?', P(t, c('facturas', 1, .45), .3), { fs: 44, bg: '#C75B3C', fg: '#fff' });
  },
});
// 2 · la web: /buscar con el precio de cada habitación (captura real)
const PR1 = [282, 1166, 82, 54];
SC.push({
  id: 'web', noMark: true, pre: .12, post: .3, scene: ST.s,
  sfx: [{ at: .02, k: 'whoosh', v: .7 }, { at: ['pagas', 1, 0], k: 'tap' }, { at: ['mes', 1, -.05], k: 'pop' }],
  update(t, c) {
    const e = SC[1]._dur, tp = c('pagas', 1, -.1);
    setCam(WIDE, PHONE, eio(P(t, 0, .9)));
    ST.state(10 + t, { phone: eo(P(t, 0, .7)) });
    ST.ph.show(LISTA, lerp(0, 760, eio(P(t, .3, tp))));
    const cx = lerp(250, 324, eio(P(t, .6, tp - .4))), cy = lerp(1050, 1222, eio(P(t, .6, tp - .4)));
    ST.cur.at(cx, cy, tapK(t, tp + .1), P(t, .5, .25) * (1 - P(t, e - .3, .2)));
    return ST.cam;
  },
  overlay(g, t, c) {
    const at = (x, y) => ST.ph.screen(ST.cam, x, y), tm = c('mes', 1, -.1);
    mark(g, at, PR1, P(t, c('habitacion', 1, -.2), .3));
    tapWave(g, at(330, 1196), P(t, c('pagas', 1, 0), .45));
    pop1(g, 740, 1530, 'Precio de tu habitación', P(t, tm, .3), { fs: 36, icon: 'euro', sub: 'al mes' });
    note(g, P(t, .5, .3), 'Pisos de muestra · vive-conmigo.es');
  },
});
// 3 · la ficha del piso: 395 € / mes · Gastos incluidos · Fianza (captura real + lupa)
const BOXP = [20, 1588, 350, 146], PRM = [44, 1610, 190, 52], GIN = [44, 1662, 140, 24], FIA = [44, 1686, 118, 24];
SC.push({
  id: 'precio', noMark: true, pre: .1, post: .45, scene: ST.s,
  sfx: [{ at: .02, k: 'whoosh', v: .6 }, { at: ['incluidos', 1, -.1], k: 'tap' }, { at: ['incluidos', 1, .15], k: 'ding', v: .6 }, { at: ['fianza', 1, -.05], k: 'tap' }],
  update(t, c) {
    setCam(PHONE, { p: [.25, 2.55, 11.4], l: [.25, 2.2, 0] }, eio(P(t, 0, .8)));
    ST.state(20 + t, {});
    ST.ph.show(PREC, lerp(900, 1240, eio(P(t, 0, 1.0))), TOPI, 1 - P(t, 0, .25));
    return ST.cam;
  },
  overlay(g, t, c) {
    const a = P(t, .25, .35), L = lens(g, PREC, BOXP, 70, 1210, 940, { a, from: { x: 540, y: 1400 } });
    if (a > 0) { mark(g, L, PRM, P(t, .55, .3)); mark(g, L, GIN, P(t, c('incluidos', 1, -.15), .3), '#6B7A4F'); mark(g, L, FIA, P(t, c('fianza', 1, -.15), .3), '#D4A24C'); }
    pop1(g, 300, 620, 'Ficha del piso', P(t, .1, .3), { fs: 38, icon: 'key' });
    note(g, P(t, .3, .3), 'Piso de muestra · captura real de vive-conmigo.es');
  },
});
// 4 · las facturas se meten en el precio (maqueta) + lupa de la descripción real
const DESC = [16, 1412, 358, 96];
SC.push({
  id: 'facturas', pre: .12, post: .5, scene: FL.s,
  sfx: [{ at: .02, k: 'whoosh', v: .7 }, { at: ['descripcion', 1, 0], k: 'pop' }, { at: ['luz', 1, 0], k: 'pop' }, { at: ['agua', 1, 0], k: 'pop' }, { at: ['gas', 1, 0], k: 'pop' }, { at: ['internet', 1, 0], k: 'pop' }, { at: ['internet', 1, .4], k: 'ding', v: .7 }],
  words: ['luz', 'agua', 'gas', 'internet'],
  update(t, c) {
    const tin = c('internet', 1, .35);
    setF(OV, { p: [2.4, 10.5, 9.2], l: [0, 1.6, .2] }, eio(P(t, 0, 1.6)));
    FL.state(30 + t, { roof: 1 - P(t, .1, .9), tag: 1, tagK: t < tin ? 'b' : 'c', tagPulse: tapK(t, tin), tagY: 2.6, wave: eio(P(t, tin, .4)) * (1 - P(t, tin + 1.2, .4)),
      env: (i) => { const ti = c(this.words[i], 1, -.05), k = eio(P(t, ti, .45)); const [x, y, z, r] = ENV_LAND[i]; const lift = P(t, .2, .5); const hx = x, hy = lerp(y, 1.6 + i * .15, lift), hz = z;
        return { vis: 1 - P(t, ti + .4, .05), p: [lerp(hx, 0, k), lerp(hy, 3.0, k) + Math.sin(k * Math.PI) * .8, lerp(hz, .2, k)], ry: r + k * 4, rx: -k * .6, s: lerp(1.1, .25, k), lab: 1 }; } });
    return FL.cam;
  },
  overlay(g, t, c) {
    const a = P(t, c('descripcion', 1, -.15), .35), L = lens(g, TOPI, DESC, 60, 1330, 960, { a, from: { x: 540, y: 1500 } });
    if (a > 0) mark(g, L, [20, 1418, 340, 26], P(t, c('luz', 1, -.25), .35));
    note(g, P(t, .3, .3), 'Piso de muestra · lo escribe quien publica');
  },
});
// 5 · gastos comunes en «Cómo es la convivencia aquí» (captura real)
const ROWS = [20, 852, 350, 180], GCOM = [24, 944, 342, 82];
SC.push({
  id: 'comunes', noMark: true, pre: .12, post: .45, scene: ST.s,
  sfx: [{ at: .02, k: 'whoosh', v: .7 }, { at: ['convivencia', 1, 0], k: 'tap' }, { at: ['comunes', 1, -.1], k: 'pop' }, { at: ['comunes', 1, .25], k: 'pop' }],
  update(t, c) {
    const tc = c('convivencia', 1, -.2);
    setCam({ p: [-.15, 2.55, 11.0], l: [-.15, 2.6, 0] }, PHONE, eio(P(t, 0, .9)));
    ST.state(40 + t, {});
    const sc = lerp(1150, 520, eio(P(t, .05, tc + .2)));
    ST.ph.show(PREC, sc);
    ST.cur.at(lerp(300, 200, eio(P(t, .3, tc))), lerp(1300, 985, eio(P(t, .3, tc))), tapK(t, tc + .25), P(t, .25, .25) * (1 - P(t, c('reparten', 1, 0), .2)));
    return ST.cam;
  },
  overlay(g, t, c) {
    const at = (x, y) => ST.ph.screen(ST.cam, x, y), tc = c('convivencia', 1, -.2), tr = c('reparten', 1, -.15);
    mark(g, at, [20, 123, 330, 72], P(t, tc - .1, .3) * (1 - P(t, tr, .2)));
    tapWave(g, at(200, 985), P(t, tc + .25, .45));
    const a = P(t, tr, .35), L = lens(g, PREC, ROWS, 70, 1180, 940, { a, from: { x: 540, y: 1300 } });
    if (a > 0) mark(g, L, GCOM, P(t, tr + .3, .3));
    const k1 = P(t, c('comunes', 1, -.05), .3), k2 = P(t, c('comunes', 1, .25), .3);
    pop1(g, 330, 585, 'Cada uno lo suyo', k1, { fs: 34, icon: 'euro' }); pop1(g, 750, 585, 'Bote común', k2, { fs: 34, icon: 'euro', ic: '#6B7A4F' });
    note(g, P(t, .3, .3), 'Piso de muestra · captura real', 1770);
  },
});
// 6 · el filtro: Gastos incluidos + precio máximo (capturas reales móvil y escritorio)
const QG = [16, 450, 148, 46], PANEL = [32, 548, 300, 290], HMAX = [52, 598, 272, 92], GCHK = [52, 788, 272, 28];
SC.push({
  id: 'filtros', pre: .12, post: .45, scene: ST.s, noMark: true,
  sfx: [{ at: .02, k: 'whoosh', v: .6 }, { at: ['Buscar', 1, 0], k: 'pop' }, { at: ['Gastos', 1, .05], k: 'tap' }, { at: ['Gastos', 1, .3], k: 'ding', v: .6 }, { at: ['maximo', 1, -.1], k: 'tap' }],
  update(t, c) {
    const tg = c('Gastos', 1, .05), e = SC[5]._dur;
    setCam({ p: [-.15, 2.55, 11.0], l: [-.15, 2.6, 0] }, PHONE, eio(P(t, 0, 1.0)));
    ST.state(50 + t, { tap: tapK(t, tg) });
    const sw = P(t, tg + .05, .25), scr = lerp(lerp(560, 200, eio(P(t, 0, .9))), 1380, eio(P(t, tg + .6, e - tg - .7)));
    ST.ph.show(LISTA, scr, LISTB, sw);
    ST.cur.at(lerp(250, 92, eio(P(t, .5, tg - .6))), lerp(800, 474, eio(P(t, .5, tg - .6))), tapK(t, tg), P(t, .4, .25) * (1 - P(t, tg + .35, .2)));
    return ST.cam;
  },
  overlay(g, t, c) {
    const at = (x, y) => ST.ph.screen(ST.cam, x, y), tg = c('Gastos', 1, .05), tx = c('maximo', 1, -.3);
    const q = P(t, .15, .3) * (1 - P(t, c('Buscar', 1, -.1), .2)); pop1(g, W / 2, 1500, 'Todo en un precio', q, { fs: 42, icon: 'euro' });
    mark(g, at, QG, P(t, tg - .35, .3) * (1 - P(t, tx - .3, .2)));
    tapWave(g, at(92, 474), P(t, tg, .45));
    pop1(g, 740, 1500, 'Buscar piso', P(t, c('Buscar', 1, -.1), .3) * (1 - P(t, tg + .3, .2)), { fs: 38, icon: 'check', ic: '#6B7A4F' });
    const a = P(t, tx - .2, .35), L = lensW(g, DESK, PANEL, 220, 980, 640, { a, from: { x: 540, y: 1300 } });
    if (a > 0) { mark(g, L, GCHK, P(t, tx - .05, .3), '#6B7A4F'); mark(g, L, HMAX, P(t, tx + .15, .3)); }
    note(g, P(t, .3, .3), 'Pisos de muestra · capturas reales de vive-conmigo.es');
  },
});
// 7 · cierre: entras al piso, sin sustos
SC.push({
  id: 'cta', pre: .15, post: 1.5, scene: FL.s, merge: [['Vive', 'es', 'vive-conmigo.es']], noMark: true,
  sfx: [{ at: .02, k: 'whoosh', v: .5 }, { at: ['sustos', 1, 0], k: 'pop' }, { at: ['Vive', 1, 0], k: 'pop' }, { at: ['cuanto', 1, -.1], k: 'whoosh', v: .5 }],
  update(t) {
    const k = eio(P(t, 0, 2.6)), a = .35 + t * .08;
    camAt(FL.cam, [Math.sin(a) * lerp(10.5, 13, k), lerp(12.5, 14.5, k), Math.cos(a) * lerp(10.5, 13, k)], [0, lerp(.3, -2.4, k), lerp(.4, 1.2, k)]);
    FL.state(60 + t, { roof: 0, tag: 1 - P(t, .1, .4), tagK: 'c', tagY: 2.6, tu: P(t, .1, 1.6), tuWave: P(t, 1.8, .4), wave: P(t, 1.8, .4) });
    return FL.cam;
  },
  overlay(g, t, c) {
    const a = P(t, .35, .45); g.save(); g.globalAlpha = a; const y0 = 1080 + (1 - eo(a)) * 60;
    g.shadowColor = 'rgba(60,30,10,.22)'; g.shadowBlur = 40; g.shadowOffsetY = 12; g.fillStyle = 'rgba(255,253,249,.98)'; rr(g, 90, y0, W - 180, 560, 44); g.fill(); g.shadowColor = 'transparent';
    if (window.LOGO) g.drawImage(window.LOGO, W / 2 - 50, y0 + 34, 100, 100);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1F1B16'; g.font = '500 54px Fraunces'; g.fillText('Sin sustos', W / 2, y0 + 200); g.fillStyle = '#C75B3C'; g.font = 'italic 400 54px Fraunces'; g.fillText('a fin de mes.', W / 2, y0 + 264);
    const u = P(t, c('Vive', 1, -.05), .3); g.save(); g.translate(W / 2, y0 + 352); g.scale(.85 + back(u) * .15, .85 + back(u) * .15); g.globalAlpha = a * (.2 + .8 * u); g.fillStyle = '#1F1B16'; rr(g, -270, -46, 540, 92, 46); g.fill(); g.fillStyle = '#FAF7F2'; g.font = '600 46px Inter'; g.textBaseline = 'middle'; g.fillText('vive-conmigo.es', 0, 2); g.restore();
    const b = P(t, c('cuanto', 1, -.1), .35); g.globalAlpha = a * b; g.fillStyle = '#1F1B16'; g.font = '600 40px Inter'; g.fillText('¿Cuánto se te va en facturas?', W / 2, y0 + 466); g.fillStyle = '#C75B3C'; g.font = 'italic 400 36px Fraunces'; g.fillText('Te leo en comentarios', W / 2, y0 + 520);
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
