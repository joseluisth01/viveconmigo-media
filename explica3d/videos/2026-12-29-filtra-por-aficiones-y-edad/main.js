import { THREE, W, H, renderer, ctx, clamp, lerp, eio, eo, back, P, mat, mesh, box, cyl, sphere,
  person, pose, wpos, toScreen, rr, card, drawIcon, profileCard, buildTimeline, cueFn, captions } from '../../engine.js';
import { loadImages, phone3d, cursor3d, tapWave, lens, mark } from '../../web.js';

// Explica la web: los FILTROS DE AFINIDAD de /buscar (bloque real «Afinidad con los compañeros · Busca por las personas, no por las
// paredes»): EDAD DE LOS COMPAÑEROS (20-26), INTERESES DE LOS COMPAÑEROS (Cine y series, Running) y OCUPACIÓN (Trabajador), con las
// etiquetas reales de filtros activos. Móvil gigante en un estudio verde salvia con capturas reales de móvil (sin sesión) ↔ barrio-maqueta
// de seis pisos con sus compañeros: los que no encajan se hunden y quedan los de «tu rollo».
const TIMING = window.TIMING, GUION = window.GUION;
renderer.toneMappingExposure = 1.05;
await Promise.all(['500 30px Inter', '600 46px Inter', '700 60px Inter', '400 30px Inter', '500 56px Fraunces', 'italic 400 44px Fraunces'].map((f) => document.fonts.load(f)));
const IMG = await loadImages('assets/web/2026-12-29/', ['movil-top', 'movil-afin-0', 'movil-afin-1', 'movil-afin-2', 'movil-afin-3', 'movil-afin-4']);
const TOP = IMG['movil-top'], AF = [0, 1, 2, 3, 4].map((i) => IMG['movil-afin-' + i]);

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
  Object.assign(sun.shadow.camera, { left: -z, right: z, top: z, bottom: -z, near: 1, far: 70 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; s.add(sun);
}
function plant(s, x, z, sc = 1, pot = 0xc75b3c) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); s.add(g); cyl(g, .3, .22, .5, pot, 0, .25, 0, 9); const lv = []; for (let i = 0; i < 9; i++) { const l = sphere(g, .28, [0x6b8f4f, 0x5a8a4f, 0x7d9f5f][i % 3], Math.cos(i * 2.1) * .26, .75 + (i % 4) * .24, Math.sin(i * 2.1) * .22, 0); l.scale.set(.75, 1.35, .75); lv.push(l); } return (t) => lv.forEach((l, i) => { l.rotation.z = Math.sin(t * 1.3 + i) * .07; }); }

// ════════ estudio verde salvia con el móvil gigante (ventana con persiana, lámpara de pie, puf mostaza) ════════
const TU = { skin: 0xd9a47e, shirt: 0xd4a24c, pants: 0x2b3140, hair: 'short', hc: 0x2a1a10 };
const ST = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xf3eee0);
  const fl = mesh(new THREE.PlaneGeometry(40, 30), mat(0xe8d6b8), 0, 0, 4, false); fl.rotation.x = -Math.PI / 2; s.add(fl);
  box(s, 30, 14, .2, 0xdce6cf, 0, 7, -3.6);
  box(s, 30, .7, .25, 0xfbf5e8, 0, .35, -3.45);
  // ventana rectangular con persiana
  box(s, 2.6, 2.4, .1, 0xfbf6ee, -3.2, 4.4, -3.42); box(s, 2.3, 2.1, .04, 0xcfe6f2, -3.2, 4.4, -3.36, { cast: false });
  for (let i = 0; i < 5; i++) box(s, 2.3, .07, .05, 0xf4ead8, -3.2, 5.35 - i * .14, -3.3, { cast: false });
  box(s, .07, 2.1, .06, 0xfbf6ee, -3.2, 4.4, -3.32, { cast: false });
  const cloud = sphere(s, .2, 0xffffff, -2.8, 4.0, -3.33, 1); cloud.scale.set(1.7, .65, .2);
  // cuadros
  box(s, 1.1, 1.4, .06, 0xc75b3c, 3.1, 5.0, -3.47); box(s, .9, 1.2, .02, 0xf6e7c9, 3.1, 5.0, -3.43, { cast: false }); sphere(s, .22, 0x6b7a4f, 3.1, 5.1, -3.41, 1).scale.set(1, 1, .1);
  box(s, .8, .8, .06, 0x6b7a4f, 4.2, 4.0, -3.47); box(s, .62, .62, .02, 0xd4a24c, 4.2, 4.0, -3.43, { cast: false });
  // alfombra redonda
  cyl(s, 3.2, 3.2, .04, 0xc75b3c, 0, .02, 1.4, 40, { cast: false }); cyl(s, 3.0, 3.0, .05, 0xf6e7c9, 0, .03, 1.4, 40, { cast: false });
  // lámpara de pie
  const lamp = new THREE.Group(); lamp.position.set(3.3, 0, -1.2); s.add(lamp); cyl(lamp, .35, .4, .08, 0x2a2622, 0, .04, 0, 14); cyl(lamp, .04, .04, 3.4, 0x2a2622, 0, 1.75, 0, 6); cyl(lamp, .3, .55, .6, 0xf6e7c9, 0, 3.5, 0, 16);
  // puf mostaza
  const puf = sphere(s, .8, 0xd4a24c, -3.1, .45, .6, 2); puf.scale.set(1.1, .6, 1.1);
  const pl = [plant(s, -4.6, -1.8, 1.2, 0x6b7a4f), plant(s, 4.4, .8, .9, 0xd4a24c)];
  const tu = mkp(s, TU); tu.position.set(1.95, .08, 1.5); tu.rotation.y = -.55;
  const ph = phone3d(s, { color: 0x2f3a33 }); ph.g.position.set(.25, 0, 2.3); const cur = cursor3d(ph, { size: .3 });
  lights(s, 6);
  const cam = new THREE.PerspectiveCamera(36, W / H, .1, 100);
  function state(t, o = {}) {
    pl.forEach((f) => f(t)); cloud.position.x = -2.8 + Math.sin(t * .4) * .2;
    const p = o.phone ?? 1; ph.g.visible = p > .001; ph.g.position.y = lerp(-5, .03, p); ph.g.rotation.y = (1 - p) * -.9 + Math.sin(t * .9) * .03;
    const tp = o.tap || 0, w = o.wave || 0, wv = Math.sin(t * 9) * .3;
    pose(tu, { lax: lerp(-1.25 - tp * .35, -2.7 + wv, w), laz: lerp(.25, .5, w), lex: lerp(-.6 + tp * .3, -.2, w), rax: -.2, hx: lerp(.15, -.15, w), hy: -.35 * (1 - w), bob: Math.sin(t * 2.2) * .012 });
    cur.at(0, 0, 0, 0);
  }
  return { s, cam, state, ph, cur, tu };
})();
const WIDE = { p: [.1, 2.3, 13.4], l: [.1, 2.25, 0] }, PHONE = { p: [.25, 2.85, 10.0], l: [.25, 2.85, 0] };
const setCam = (a, b, k) => camAt(ST.cam, mix3(a.p, b.p, k), mix3(a.l, b.l, k));
// encuadre de cerca a un punto de la pantalla (px CSS de la captura, con el scroll actual)
function phCam(x, y, d) { ST.ph.g.updateMatrixWorld(true); const [a, b] = ST.ph.local(x, y); const v = wpos(ST.ph.inner, a, b, 0); return { p: [v.x, v.y, v.z + d], l: [v.x, v.y, v.z] }; }

// ════════ barrio-maqueta: seis pisos con sus compañeros ════════
const XY = [[-2.35, -4.6], [2.35, -4.6], [-2.35, 0], [2.35, 0], [-2.35, 4.6], [2.35, 4.6]];
const OK = [2, 5]; // los pisos que encajan con los filtros
const PEO = [
  [[{ skin: 0xf0c3a4, shirt: 0x3d5a80, hair: 'buzz', hc: 0x3a2618 }, 'Gym'], [{ skin: 0xc68a64, shirt: 0xd98c4a, hair: 'long', hc: 0x1b1210 }, 'Fiesta']],
  [[{ skin: 0xe8b896, shirt: 0x9a86b4, hair: 'bob', hc: 0xa4462a }, 'Lectura'], [{ skin: 0x8d5a3b, shirt: 0xf2efe8, hair: 'curly', hc: 0x1b1210 }, 'Yoga'], [{ skin: 0xf2c9a8, shirt: 0x5e8c4a, hair: 'short', hc: 0xc0843a, beard: true }, 'Cocina']],
  [[{ skin: 0xeab89a, shirt: 0x6f9a8d, hair: 'bun', hc: 0x5a3220 }, 'Running'], [{ skin: 0xe0ac8a, shirt: 0xc75b3c, hair: 'short', hc: 0x3a2618 }, 'Cine']],
  [[{ skin: 0xb07a52, shirt: 0xd4a24c, hair: 'curly', hc: 0x2a1a10 }, 'Videojuegos'], [{ skin: 0xf0c3a4, shirt: 0x7da0c4, hair: 'long', hc: 0xe0b866 }, 'Fiesta']],
  [[{ skin: 0xe3b08f, shirt: 0x8a6f9a, hair: 'long', hc: 0x2a1a10 }, 'Música'], [{ skin: 0xd9a47e, shirt: 0x6b7a4f, hair: 'buzz', hc: 0x1b1210 }, 'Gym'], [{ skin: 0xf2c9a8, shirt: 0xc4823f, hair: 'bob', hc: 0x5a3220 }, 'Lectura']],
  [[{ skin: 0xc68a64, shirt: 0x3d5a80, hair: 'bob', hc: 0x1b1210 }, 'Cine'], [{ skin: 0xf0c3a4, shirt: 0xd98c4a, hair: 'short', hc: 0x8a5a32 }, 'Running'], [{ skin: 0x8d5a3b, shirt: 0x6f9a8d, hair: 'buzz', hc: 0x1b1210 }, 'Cine']],
];
const BR = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xf6ecdf); s.fog = new THREE.Fog(0xf6ecdf, 48, 90);
  const gr = mesh(new THREE.PlaneGeometry(140, 140), mat(0xdfe6c6), 0, -.21, 0, false); gr.rotation.x = -Math.PI / 2; s.add(gr);
  box(s, .7, .02, 22, 0xf3e7d4, 0, -.19, 0, { cast: false }); box(s, 12, .02, .6, 0xf3e7d4, 0, -.19, -2.3, { cast: false }); box(s, 12, .02, .6, 0xf3e7d4, 0, -.19, 2.3, { cast: false });
  const tree = (x, z, sc) => { const g = new THREE.Group(); g.position.set(x, -.2, z); g.scale.setScalar(sc); s.add(g); cyl(g, .12, .16, .8, 0x8a6446, 0, .4, 0, 7); sphere(g, .62, 0x7d9f5f, 0, 1.15, 0, 0); sphere(g, .45, 0x6b8f4f, .25, 1.55, .1, 0); return g; };
  const trees = [tree(-5.6, -2.3, 1.0), tree(5.6, 2.4, .9), tree(-5.5, 7.2, 1.1), tree(5.5, -7.0, 1), tree(0, -8.2, .8), tree(0, 8.0, .9)];
  const floors = [0xd6ae84, 0xdcc0a0, 0xcfa680, 0xd9b48c, 0xe0c49c, 0xcca27c], roofs = [0xc4623f, 0xd4a24c, 0x6b7a4f, 0xb85a3a, 0x7d8f6a, 0xc9704a], sofas = [0x8a6f9a, 0x7d8f6a, 0xd4a24c, 0x6f9a8d, 0xc4823f, 0x3d5a80];
  const flats = XY.map(([x, z], fi) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); s.add(g); const h = new THREE.Group(); h.scale.setScalar(.92); g.add(h);
    box(h, 4.4, .2, 4.2, 0xe2d3bf, 0, -.1, 0); box(h, 4.2, .02, 4.0, floors[fi], 0, .01, 0, { cast: false });
    const wl = (w, d2, xx, zz) => { box(h, w, .9, d2, 0xfbf6ee, xx, .45, zz); box(h, w + .002, .03, d2 + .002, 0xc75b3c, xx, .915, zz, { cast: false }); };
    wl(4.4, .12, 0, -2.1); wl(4.4, .12, 0, 2.1); wl(.12, 4.2, -2.2, 0); wl(.12, 4.2, 2.2, 0); wl(.1, 1.6, -.6, -1.3); wl(.1, 1.6, .9, 1.3);
    const so = new THREE.Group(); so.position.set(1.4, 0, -1.4); h.add(so); box(so, 1.3, .35, .6, sofas[fi], 0, .18, 0); box(so, 1.3, .4, .14, sofas[fi], 0, .5, -.25);
    box(h, .9, .28, 1.5, 0xe9e1d4, -1.5, .14, 1.2); box(h, .92, .07, 1.1, roofs[(fi + 2) % 6], -1.5, .3, 1.35); box(h, .6, .08, .26, 0xffffff, -1.5, .32, .6);
    if (fi % 3 === 0) cyl(h, .5, .5, .04, 0xd4a24c, 1.3, .02, 1.3, 16, { cast: false });
    if (fi % 3 === 1) { box(h, .9, .05, .6, 0x8a6446, 1.5, .55, 1.4); box(h, .26, .2, .03, 0x2a2a30, 1.7, .66, 1.5); }
    if (fi % 3 === 2) { box(h, 1.1, .55, .2, 0x2a2a30, 1.5, .55, 1.95); box(h, .9, .3, .4, 0x8a6446, 1.5, .15, 1.6); } // tele (cine)
    const pot = new THREE.Group(); pot.position.set(-1.8, 0, -1.7); h.add(pot); cyl(pot, .15, .11, .28, 0xc75b3c, 0, .14, 0, 8); sphere(pot, .22, 0x5a8a4f, 0, .45, 0, 0).scale.set(.8, 1.2, .8);
    const ppl = PEO[fi].map(([o, tag], i) => { const p = person({ pants: 0x2b3140, ...o }); p.position.set(-1 + i * 1.05, 0, .1 + (i % 2) * .5); p.rotation.y = .3 - i * .25; h.add(p); p.userData.tag = tag; return p; });
    const roof = new THREE.Group(); roof.position.y = .98; h.add(roof);
    box(roof, 4.75, .16, 4.55, roofs[fi], 0, 0, 0); for (let i = -2; i <= 2; i++) box(roof, 4.75, .03, .05, 0x8f4a2c, 0, .095, i * .9, { cast: false });
    box(roof, .4, .5, .4, 0xe2d3bf, 1.4, .3, -1.2); box(roof, .5, .08, .5, 0xa9502f, 1.4, .56, -1.2);
    return { g, h, ppl, roof };
  });
  // habitación libre en el piso 2 (al fondo a la derecha)
  const glow = mesh(new THREE.PlaneGeometry(1.4, 1.5), new THREE.MeshBasicMaterial({ color: 0xffd9a8, transparent: true, opacity: 0, depthWrite: false }), 1.45, .05, -1.35, false); glow.rotation.x = -Math.PI / 2; flats[2].h.add(glow);
  lights(s, 11, [-6, 14, 8]);
  const cam = new THREE.PerspectiveCamera(40, W / H, .1, 200);
  // o: roof(i) 0-1 levantado, sink(i) 0-1 se hunde, up(i) 0-1 sube, wave(i)
  function state(t, { roof = () => 1, sink = () => 0, up = () => 0, wave = () => 0, free = 0 } = {}) {
    flats.forEach((f, i) => {
      const r = roof(i), k = sink(i), u = up(i);
      f.roof.visible = r < .999; f.roof.position.y = .98 + eio(r) * 5; f.roof.position.x = eio(r) * 7 * (i % 2 ? 1 : -1); f.roof.rotation.z = eio(r) * .5 * (i % 2 ? 1 : -1); f.roof.rotation.x = eio(r) * .25;
      f.g.position.y = -eio(k) * 3.2 + eo(u) * .5; f.g.visible = k < .999; f.g.rotation.y = Math.sin(t * 1.1 + i) * .02 + k * .3;
      f.ppl.forEach((p, j) => { p.visible = r > .3; const wv = Math.max(wave(i), u); pose(p, { bob: Math.abs(Math.sin(t * 6 + j)) * .02 * wv, rax: lerp(-.1 + Math.sin(t * 1.5 + j) * .08, -2.6 + Math.sin(t * 9 + j) * .3, wv), raz: lerp(-.12, -.5, wv), hy: Math.sin(t * .8 + j * 2) * .3 }); });
    });
    trees.forEach((tr, i) => { tr.rotation.z = Math.sin(t * 1.2 + i) * .03; });
    glow.material.opacity = free * (.45 + .2 * Math.sin(t * 5));
  }
  return { s, cam, flats, state };
})();
const BCAM = { p: [0, 30, 15.5], l: [0, 0, -.2] };
const headOf = (p, cam, up = .45) => toScreen(wpos(p.userData.head, 0, up, 0), cam);
const roofTop = (i, cam) => toScreen(wpos(BR.flats[i].g, 0, 1.4, 0), cam);
const isMatch = (tag) => tag === 'Cine' || tag === 'Running';
// etiqueta pequeña de afición sobre cada compañero
function pill(g, p, txt, a, on = 0) {
  if (a <= 0) return; g.save(); g.globalAlpha = clamp(a * 1.5); g.translate(p.x, p.y); const s = .7 + back(a) * .3; g.scale(s, s);
  g.font = '600 24px Inter'; const w = g.measureText(txt).width + 34;
  g.shadowColor = 'rgba(80,50,20,.25)'; g.shadowBlur = 10; g.shadowOffsetY = 3; g.fillStyle = on ? '#6B7A4F' : '#FFFDF9'; rr(g, -w / 2, -21, w, 42, 21); g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = on ? '#fff' : '#1F1B16'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 1); g.restore();
}
function bubble(g, p, k) {
  if (k <= 0) return; const s = .6 + back(k) * .4; g.save(); g.globalAlpha = clamp(k * 1.6); g.translate(p.x, p.y - 30); g.scale(s, s);
  g.shadowColor = 'rgba(60,35,15,.3)'; g.shadowBlur = 14; g.shadowOffsetY = 5; g.fillStyle = '#FFFDF9'; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill();
  g.beginPath(); g.moveTo(-10, 34); g.lineTo(0, 56); g.lineTo(10, 34); g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = '#C75B3C'; g.font = '700 50px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, 3); g.restore();
}
const note = (g, a, txt, y = 1770) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = '600 25px Inter'; const w = g.measureText(txt).width + 44; g.fillStyle = 'rgba(31,27,22,.82)'; rr(g, W / 2 - w / 2, y, w, 48, 24); g.fill(); g.fillStyle = '#FAF7F2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, y + 25); g.restore(); };
const pop1 = (g, x, y, txt, k, o = {}) => card(g, x, y, txt, { a: clamp(k * 1.5), s: .8 + back(k) * .2, ...o });

const SC = [];
// 1 · gancho: seis pisos con tejado y un «?» encima… vuelan los tejados y se ve cómo es la gente de cada uno
SC.push({
  id: 'hook', pre: .1, post: .3, scene: BR.s, markY: 1850,
  sfx: [{ at: .05, k: 'whoosh', v: .7 }, ...[0, 1, 2, 3, 4, 5].map((i) => ({ at: .15 + i * .09, k: 'pop', v: .55 })), { at: ['compis', 1, -.15], k: 'whoosh', v: .9 }, { at: ['compis', 1, .25], k: 'ding', v: .6 }],
  update(t, c) {
    const r0 = c('como', 1, -.15);
    BR.state(t, { roof: (i) => P(t, r0 + i * .05, .5) });
    const k = eio(P(t, 0, 2.4));
    camAt(BR.cam, mix3([3, 14, 13], BCAM.p, k), mix3([.5, 0, -1.5], BCAM.l, k));
    return BR.cam;
  },
  overlay(g, t, c) {
    const r0 = c('como', 1, -.15);
    BR.flats.forEach((f, i) => bubble(g, roofTop(i, BR.cam), P(t, .15 + i * .09, .3) * (1 - P(t, r0 + i * .06, .2))));
    BR.flats.forEach((f, i) => f.ppl.forEach((p, j) => pill(g, headOf(p, BR.cam), p.userData.tag, P(t, r0 + .3 + i * .05 + j * .04, .3))));
    pop1(g, W / 2, 1560, '¿Con quién encajas?', P(t, c('compis', 1, .2), .3), { fs: 46, bg: '#C75B3C', fg: '#fff' });
    note(g, P(t, r0 + .4, .3), 'Pisos y personas de ejemplo');
  },
});
// 2 · la web: /buscar en el móvil (captura real): filtros rápidos de precio… y «Ves quién vive antes de escribir»
const PRICE = [20, 582, 108, 36], VES = [18, 321, 232, 22];
SC.push({
  id: 'web', noMark: true, pre: .12, post: .35, scene: ST.s,
  sfx: [{ at: .02, k: 'whoosh', v: .7 }, { at: ['precio', 1, -.05], k: 'tap' }, { at: ['gente', 1, -.05], k: 'pop' }, { at: ['dentro', 1, 0], k: 'ding', v: .6 }],
  update(t, c) {
    const tp = c('precio', 1, -.05), tg = c('gente', 1, -.05);
    setCam(WIDE, PHONE, eio(P(t, 0, .9)));
    ST.state(10 + t, { phone: eo(P(t, 0, .7)), tap: tapK(t, tp) });
    ST.ph.show(TOP, lerp(0, 90, eio(P(t, .3, 2.5))));
    const cx = t < tg - .4 ? lerp(300, 74, eio(P(t, .4, tp - .5))) : lerp(74, 130, eio(P(t, tg - .4, .35))), cy = t < tg - .4 ? lerp(800, 600, eio(P(t, .4, tp - .5))) : lerp(600, 332, eio(P(t, tg - .4, .35)));
    ST.cur.at(cx, cy, tapK(t, tp) + tapK(t, tg), P(t, .4, .25) * (1 - P(t, c('dentro', 1, .3), .2)));
    return ST.cam;
  },
  overlay(g, t, c) {
    const at = (x, y) => ST.ph.screen(ST.cam, x, y), tp = c('precio', 1, -.05), tg = c('gente', 1, -.05);
    mark(g, at, PRICE, P(t, tp, .3) * (1 - P(t, tg - .1, .25) * .6), '#D4A24C'); tapWave(g, at(74, 600), P(t, tp, .45));
    pop1(g, 640, 1445, 'No solo el precio', P(t, tp + .1, .3) * (1 - P(t, tg, .25)), { fs: 36, icon: 'euro', ic: '#D4A24C' });
    mark(g, at, VES, P(t, tg, .3), '#C75B3C'); tapWave(g, at(130, 332), P(t, tg, .45));
    const a = P(t, c('dentro', 1, -.2), .35), L = lens(g, TOP, [10, 190, 370, 240], 70, 1150, 940, { a, from: { x: 540, y: 1300 } });
    if (a > 0) mark(g, L, VES, P(t, c('dentro', 1, .05), .3), '#C75B3C');
    note(g, P(t, .4, .3), 'Captura real de vive-conmigo.es');
  },
});
// 3 · pulsa «Filtros» y baja hasta «Afinidad con los compañeros» (captura real)
const FBTN = [320, 687], AFH = [43, 115, 304, 66], LEMA = [43, 183, 304, 28];
SC.push({
  id: 'afin', noMark: true, pre: .1, post: .4, scene: ST.s,
  sfx: [{ at: ['Buscar', 1, 0], k: 'pop', v: .6 }, { at: ['Filtros', 1, 0], k: 'tap' }, { at: ['Filtros', 1, .25], k: 'whoosh', v: .6 }, { at: ['Afinidad', 1, 0], k: 'pop' }, { at: ['companeros', 1, .1], k: 'ding', v: .6 }],
  update(t, c) {
    const tf = c('Filtros', 1, 0), cut = tf + .5;
    const k = eio(P(t, cut, .7));
    setCam(PHONE, phCam(195, 300, 7.2), k);
    ST.state(20 + t, { tap: tapK(t, tf) });
    if (t < cut) ST.ph.show(TOP, lerp(90, 250, eio(P(t, 0, tf - .2))) + eio(P(t, tf + .12, .38)) * 825);
    else ST.ph.show(AF[0], lerp(0, 70, eo(P(t, cut, .5))));
    const vis = P(t, .1, .25) * (1 - P(t, tf + .35, .15));
    ST.cur.at(lerp(220, FBTN[0], eio(P(t, .2, tf - .5))), lerp(980, FBTN[1], eio(P(t, .2, tf - .5))), tapK(t, tf), vis);
    return ST.cam;
  },
  overlay(g, t, c) {
    const at = (x, y) => ST.ph.screen(ST.cam, x, y), tf = c('Filtros', 1, 0), cut = tf + .5;
    if (t < cut) { mark(g, at, [271, 670, 99, 34], P(t, tf - .3, .3) * (1 - P(t, tf + .2, .15)), '#C75B3C'); tapWave(g, at(...FBTN), P(t, tf, .45)); }
    else {
      mark(g, at, AFH, P(t, c('Afinidad', 1, -.1), .3), '#E79A80');
      const a = P(t, c('companeros', 1, -.1), .35), L = lens(g, AF[0], [30, 105, 330, 115], 70, 1250, 940, { a, from: { x: 540, y: 1400 } });
      if (a > 0) mark(g, L, LEMA, P(t, c('companeros', 1, .15), .3), '#E79A80');
    }
    note(g, 1, 'Captura real de vive-conmigo.es');
  },
});
// 4 · los filtros de afinidad: edad 20-26, Cine y series, Running, Trabajador (una captura real por estado)
const SCR = 330, EMIN = [111, 534], CINE = [96, 821], RUN = [195, 742], TRAB = [284, 448];
const FILT = [['edad', '20 – 26 años', 'cake', EMIN, 1], ['cine', 'Cine y series', 'camera', CINE, 2], ['running', 'Running', 'sun', RUN, 3], ['trabajan', 'Trabajan', 'brief', TRAB, 4]];
SC.push({
  id: 'filtros', noMark: true, pre: .1, post: .5, scene: ST.s,
  sfx: [{ at: .02, k: 'whoosh', v: .5 }, ...FILT.flatMap(([w]) => [{ at: [w, 1, -.05], k: 'tap' }, { at: [w, 1, .12], k: 'pop', v: .8 }])],
  update(t, c) {
    const at = FILT.map(([w]) => c(w, 1, -.05));
    const sc = lerp(70, SCR, eio(P(t, 0, .7)));
    const n = at.filter((x) => t >= x).length;
    ST.ph.show(n ? AF[FILT[n - 1][4] - 1] : AF[0], sc, n ? AF[FILT[n - 1][4]] : null, n ? P(t, at[n - 1], .15) : 0);
    // cámara: sigue al filtro del que se habla
    let fy = 534; at.forEach((x, j) => { fy = lerp(fy, FILT[j][3][1], eio(P(t, x - .5, .45))); });
    const A = phCam(195, 300, 7.2), B = phCam(195, fy, 5.4), k = eio(P(t, 0, .9));
    ST.state(30 + t, { tap: Math.max(...at.map((x) => tapK(t, x))) });
    setCam(A, B, k);
    let cx = 250, cy = 700; at.forEach((x, j) => { const q = eio(P(t, x - .45, .35)); cx = lerp(cx, FILT[j][3][0], q); cy = lerp(cy, FILT[j][3][1], q); });
    ST.cur.at(cx, cy, Math.max(...at.map((x) => tapK(t, x))), P(t, .1, .25));
    return ST.cam;
  },
  overlay(g, t, c) {
    const at = (x, y) => ST.ph.screen(ST.cam, x, y);
    const tr = P(t, c('edad', 1, -.1), .3);
    if (tr > 0) { const yy = 1400 + (1 - eo(tr)) * 40; g.save(); g.globalAlpha = tr; g.shadowColor = 'rgba(80,50,20,.25)'; g.shadowBlur = 36; g.shadowOffsetY = 10; g.fillStyle = 'rgba(255,253,249,.97)'; rr(g, 70, yy, W - 140, 290, 40); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = '#8a7f74'; g.font = '600 24px Inter'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('TUS COMPIS', 112, yy + 40); g.restore(); }
    FILT.forEach(([w, txt, ic, xy], j) => {
      const x0 = c(w, 1, -.05); tapWave(g, at(...xy), P(t, x0, .45));
      const a = P(t, x0 + .1, .3), X = j % 2 ? 770 : 310, Y = 1515 + Math.floor(j / 2) * 105;
      card(g, X, Y, txt, { icon: ic, a, s: .7 + back(a) * .3, fs: 38, bg: '#1F1B16', fg: '#FAF7F2', ic: '#E79A80' });
    });
    note(g, 1, 'Captura real · Afinidad con los compañeros', 1760);
  },
});
// 5 · solo quedan los pisos con gente de tu rollo (maqueta + etiquetas reales de los filtros activos)
SC.push({
  id: 'pisos', pre: .12, post: .5, scene: BR.s,
  sfx: [{ at: .02, k: 'whoosh', v: .6 }, { at: ['quedan', 1, -.1], k: 'whoosh', v: .8 }, { at: ['quedan', 1, .3], k: 'pop' }, { at: ['rollo', 1, 0], k: 'ding', v: .7 }],
  update(t, c) {
    const q = c('quedan', 1, -.15), r = c('rollo', 1, -.1);
    BR.state(20 + t, { roof: () => 1, sink: (i) => (OK.includes(i) ? 0 : P(t, q + (i % 3) * .08, .8)), up: (i) => (OK.includes(i) ? P(t, r, .4) : 0) });
    const kk = eio(P(t, q + .2, 1.0)); camAt(BR.cam, mix3([BCAM.p[0] + 2, BCAM.p[1] + 2, BCAM.p[2] + 1], [BCAM.p[0], BCAM.p[1] - 2, BCAM.p[2] + 3.2], eio(P(t, 0, 2.5))), mix3(BCAM.l, [0, 0, 3.4], kk));
    return BR.cam;
  },
  overlay(g, t, c) {
    const q = c('quedan', 1, -.15), r = c('rollo', 1, -.1);
    BR.flats.forEach((f, i) => { if (OK.includes(i) || P(t, q, .3) < 1) f.ppl.forEach((p) => { const on = isMatch(p.userData.tag) ? P(t, r, .3) : 0; pill(g, headOf(p, BR.cam), p.userData.tag, (1 - (OK.includes(i) ? 0 : P(t, q, .3))) * P(t, .1, .3), on); }); });
    OK.forEach((i, j) => { const a = P(t, r + .1 + j * .12, .3), p = roofTop(i, BR.cam); pop1(g, p.x, p.y - 150, 'Encaja con tus filtros', a, { fs: 32, icon: 'check', bg: '#6B7A4F', fg: '#fff', ic: '#fff' }); });
    const a = P(t, .25, .35), L = lens(g, AF[4], [20, 1380, 340, 78], 90, 1450, 900, { a, from: { x: 540, y: 1600 } });
    note(g, P(t, .2, .3), a > .5 ? 'Tus filtros (captura real) · Pisos de ejemplo' : 'Pisos y personas de ejemplo');
  },
});
// 6 · entras en el piso: ves quién vive y decides si escribir
const ZP = BR.flats[2];
const FIC = [
  { p: 0, name: 'Irene, 24', color: '#6F9A8D', rows: [['brief', 'Trabaja: fisioterapeuta', 'ves'], ['sun', 'Sale a correr', 'vive'], ['camera', 'Cine y series', 'vive']] },
  { p: 1, name: 'Hugo, 25', color: '#C75B3C', rows: [['brief', 'Trabaja: programador', 'ves'], ['camera', 'Cine y series', 'vive'], ['clock', 'Horario de oficina', 'vive']] },
];
const FCAM = { p: [-1.15, 9.6, 7.2], l: [-1.0, 0, .2] };
SC.push({
  id: 'ficha', pre: .12, post: .5, scene: BR.s,
  sfx: [{ at: .02, k: 'whoosh', v: .7 }, { at: ['ves', 1, 0], k: 'pop' }, { at: ['vive', 1, 0], k: 'pop' }, { at: ['escribir', 1, -.05], k: 'tap' }, { at: ['escribir', 1, .2], k: 'ding', v: .6 }],
  update(t, c) {
    BR.state(30 + t, { roof: (i) => (i === 2 ? P(t, .05, .6) : 1), sink: (i) => (OK.includes(i) ? 0 : 1), up: (i) => (i === 2 ? 1 : 0) * 0, wave: (i) => (i === 2 ? P(t, c('ves', 1, -.1), .3) * (1 - P(t, c('vive', 1, .3), .3)) : 0), free: P(t, c('vive', 1, 0), .3) });
    const k = eio(P(t, 0, 1.4));
    camAt(BR.cam, mix3(BCAM.p, FCAM.p, k), mix3(BCAM.l, FCAM.l, k));
    return BR.cam;
  },
  overlay(g, t, c) {
    FIC.forEach((fc, i) => {
      const p = ZP.ppl[fc.p], hp = headOf(p, BR.cam, .2), ca = P(t, c('ves', 1, -.15 + i * .12), .35);
      if (ca <= 0) return;
      const x = 545, y = 690 + i * 390;
      g.save(); g.globalAlpha = ca; g.strokeStyle = fc.color; g.lineWidth = 4; g.setLineDash([2, 10]); g.lineCap = 'round'; g.beginPath(); g.moveTo(hp.x + 20, hp.y); g.lineTo(x - 8, y); g.stroke(); g.restore();
      g.fillStyle = fc.color; g.globalAlpha = ca; g.beginPath(); g.arc(hp.x + 14, hp.y, 9, 0, 7); g.fill(); g.globalAlpha = 1;
      const rows = fc.rows.map(([icon, text, w], j) => ({ icon, text, a: P(t, c(w, 1, -.1 + j * .12 + i * .06), .3) }));
      profileCard(g, x, y, { name: fc.name, color: fc.color, rows, a: ca, s: .9 + back(ca) * .1, w: 415 });
    });
    const fp = toScreen(wpos(ZP.h, 1.45, 1.0, -1.35), BR.cam), fa = P(t, c('vive', 1, .1), .3);
    pop1(g, fp.x, fp.y - 30, 'Libre', fa, { fs: 30, icon: 'key' });
    const e = P(t, c('escribir', 1, -.1), .3);
    pop1(g, W / 2, 1560, 'Escribir al piso', e, { fs: 42, icon: 'check', bg: '#C75B3C', fg: '#fff', ic: '#fff' });
    if (e > 0) tapWave(g, { x: W / 2, y: 1560 }, P(t, c('escribir', 1, .05), .45));
    note(g, P(t, .2, .3), e > .5 ? 'Para escribir, confirma tu email · Perfiles de ejemplo' : 'Perfiles de ejemplo');
  },
});
// 7 · cierre
SC.push({
  id: 'cta', pre: .15, post: 1.5, scene: BR.s, merge: [['Vive', 'es', 'vive-conmigo.es']], noMark: true,
  sfx: [{ at: ['Gratis', 1, 0], k: 'pop' }, { at: ['Vive', 1, 0], k: 'pop' }, { at: ['aficion', 1, -.1], k: 'whoosh', v: .5 }],
  update(t) {
    const k = eio(P(t, 0, 2.4));
    BR.state(40 + t, { roof: (i) => (OK.includes(i) ? 1 : 0), sink: (i) => (OK.includes(i) ? 0 : 1 - P(t, .3, 1.2)), wave: (i) => (OK.includes(i) ? P(t, .2, .5) : 0) });
    camAt(BR.cam, mix3(FCAM.p, [7, 15, 16], k), mix3(FCAM.l, [0, -3.2, 2.5], k));
    return BR.cam;
  },
  overlay(g, t, c) {
    const a = P(t, .3, .45); g.save(); g.globalAlpha = a; const y0 = 1050 + (1 - eo(a)) * 60;
    g.shadowColor = 'rgba(60,30,10,.22)'; g.shadowBlur = 40; g.shadowOffsetY = 12; g.fillStyle = 'rgba(255,253,249,.98)'; rr(g, 90, y0, W - 180, 570, 44); g.fill(); g.shadowColor = 'transparent';
    if (window.LOGO) g.drawImage(window.LOGO, W / 2 - 50, y0 + 34, 100, 100);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1F1B16'; g.font = '500 54px Fraunces'; g.fillText('Busca por las personas,', W / 2, y0 + 200); g.fillStyle = '#C75B3C'; g.font = 'italic 400 54px Fraunces'; g.fillText('no por las paredes.', W / 2, y0 + 264);
    const u = P(t, c('Vive', 1, -.05), .3); g.save(); g.translate(W / 2, y0 + 352); g.scale(.85 + back(u) * .15, .85 + back(u) * .15); g.globalAlpha = a * (.2 + .8 * u); g.fillStyle = '#1F1B16'; rr(g, -270, -46, 540, 92, 46); g.fill(); g.fillStyle = '#FAF7F2'; g.font = '600 46px Inter'; g.textBaseline = 'middle'; g.fillText('vive-conmigo.es', 0, 2); g.restore();
    const b = P(t, c('aficion', 1, -.1), .35); g.globalAlpha = a * b; g.fillStyle = '#1F1B16'; g.font = '600 38px Inter'; g.fillText('¿Qué afición tiene que tener tu compi?', W / 2, y0 + 470); g.fillStyle = '#C75B3C'; g.font = 'italic 400 36px Fraunces'; g.fillText('Te leo en comentarios', W / 2, y0 + 526);
    g.restore();
    const gr = P(t, c('Gratis', 1, -.05), .3); if (gr > 0) card(g, W / 2 + 290, 1060, 'Gratis', { a: gr, s: .7 + back(gr) * .3, fs: 36, bg: '#6B7A4F', fg: '#fff' });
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
