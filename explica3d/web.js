// Enseñar la web real dentro de la escena 3D: capturas como textura sobre un móvil 3D con scroll, cursor y lupas.
// Capturas en assets/web/AAAA-MM-DD/ (móvil: 390 px CSS de ancho a 2x). Todas las coordenadas (x, y, scroll) van en px CSS de la captura.
import { THREE, W, H, clamp, lerp, eo, mat, wpos, toScreen, rr } from './engine.js';

export async function loadImages(base, names) { // → {nombre: HTMLImageElement}
  const o = {};
  await Promise.all(names.map((n) => new Promise((res, rej) => { const i = new Image(); i.onload = () => { o[n] = i; res(); }; i.onerror = () => rej(new Error('no carga ' + base + n)); i.src = base + n + '.jpg'; })));
  return o;
}
function rrShape(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; }

// Móvil 3D de pie (base en y=0). show(imgA, scroll, imgB, mezcla): imgB se funde encima de imgA con el mismo scroll.
export function phone3d(parent, { w = 2.0, h = 4.1, color = 0x2a2622 } = {}) {
  const g = new THREE.Group(); parent.add(g);
  const inner = new THREE.Group(); inner.position.y = h / 2; g.add(inner);
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(rrShape(w, h, .26), { depth: .16, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 3, curveSegments: 12 }), mat(color, { flatShading: false, roughness: .45 }));
  body.position.z = -.18; body.castShadow = body.receiveShadow = true; inner.add(body);
  const sw = w - .12, sh = h - .12, geo = new THREE.ShapeGeometry(rrShape(sw, sh, .2), 12);
  const ps = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < ps.count; i++) uv.setXY(i, ps.getX(i) / sw + .5, ps.getY(i) / sh + .5);
  const mk = (z) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, fog: false })); m.position.z = z; inner.add(m); return m; };
  const A = mk(.012), B = mk(.016); B.renderOrder = 2;
  const viewH = 390 * sh / sw; // px CSS visibles en vertical
  const texs = new Map();
  const texOf = (src) => { let t = texs.get(src); if (!t) { t = src.isTexture ? src : new THREE.Texture(src); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; texs.set(src, t); } return t; };
  const put = (m, src, scroll) => { const t = texOf(src), im = t.image, hc = im.height / (im.width / 390), s = clamp(scroll, 0, Math.max(0, hc - viewH)); t.repeat.set(1, viewH / hc); t.offset.set(0, 1 - (s + viewH) / hc); if (m.material.map !== t) { m.material.map = t; m.material.needsUpdate = true; } };
  let sc = 0;
  return { g, inner, viewH,
    show(a, scroll = 0, b = null, k = 0) { sc = scroll; put(A, a, scroll); B.visible = !!b && k > 0; if (B.visible) { put(B, b, scroll); B.material.opacity = k; } },
    local(x, y) { return [(x / 390 - .5) * sw, (.5 - (y - sc) / viewH) * sh]; },
    screen(cam, x, y, z = .02) { const [a, b] = this.local(x, y); return toScreen(wpos(inner, a, b, z), cam); },
  };
}
// Cursor 3D que pulsa sobre el móvil: at(x, y, pulsación 0-1, visible 0-1)
export function cursor3d(phone, { size = .34 } = {}) {
  const g = new THREE.Group(); phone.inner.add(g);
  const pts = [[0, 0], [0, -1], [.235, -.78], [.39, -1.13], [.55, -1.06], [.4, -.72], [.71, -.71]];
  const sh = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
  const top = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .12, bevelEnabled: false }), mat(0xc75b3c, { roughness: .5 }));
  const rim = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .1, bevelEnabled: true, bevelSize: .07, bevelThickness: .01, bevelSegments: 1 }), mat(0xffffff, { roughness: .6 }));
  rim.position.z = -.02; top.castShadow = rim.castShadow = true; g.add(top, rim); g.scale.setScalar(size); g.rotation.x = -.12;
  return { g, at(x, y, press = 0, vis = 1) { const [a, b] = phone.local(x, y); g.visible = vis > .01; g.position.set(a, b, lerp(.22, .06, press)); g.scale.setScalar(Math.max(.001, size * vis * (1 - press * .12))); } };
}
// Onda de pulsación (2D) sobre un punto de pantalla
export function tapWave(g, p, k) { if (k <= 0 || k >= 1) return; g.save(); g.globalAlpha = 1 - k; g.strokeStyle = '#C75B3C'; g.lineWidth = 8 * (1 - k) + 2; g.beginPath(); g.arc(p.x, p.y, 16 + 60 * eo(k), 0, 7); g.stroke(); g.restore(); }
// Lupa: recorte real de la captura [x,y,w,h] (px CSS) ampliado como tarjeta flotante. Devuelve la función css→pantalla.
export function lens(g, img, [sx, sy, sw, sh], x, y, w, { a = 1, r = 34, from = null } = {}) {
  const k = eo(a), h = w * sh / sw, f = img.width / 390;
  const X = from ? lerp(from.x - 40, x, k) : x, Y = from ? lerp(from.y, y, k) : y, S = from ? lerp(.3, 1, k) : lerp(.9, 1, k);
  if (a > 0) { g.save(); g.globalAlpha = clamp(a * 1.6); g.translate(X, Y); g.scale(S, S);
    g.shadowColor = 'rgba(80,50,20,.3)'; g.shadowBlur = 44; g.shadowOffsetY = 14; g.fillStyle = '#fff'; rr(g, 0, 0, w, h, r); g.fill(); g.shadowColor = 'transparent';
    g.save(); rr(g, 0, 0, w, h, r); g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(img, sx * f, sy * f, sw * f, sh * f, 0, 0, w, h); g.restore();
    g.strokeStyle = '#eadfce'; g.lineWidth = 3; rr(g, 0, 0, w, h, r); g.stroke(); g.restore(); }
  const q = w / sw; return (cx, cy) => ({ x: X + (cx - sx) * q * S, y: Y + (cy - sy) * q * S, s: q * S });
}
// Resaltado (anillo redondeado) de un elemento [x,y,w,h] dentro de una lupa
export function mark(g, at, [x, y, w, h], k, col = '#C75B3C') { if (k <= 0) return; const p = at(x, y), q = at(x + w, y + h), m = 7 + (1 - eo(k)) * 26; g.save(); g.globalAlpha = clamp(k * 2); g.strokeStyle = col; g.lineWidth = 7; const hh = q.y - p.y + m * 2; rr(g, p.x - m, p.y - m, q.x - p.x + m * 2, hh, Math.min(hh / 2, 50)); g.stroke(); g.restore(); }

// Portátil 3D abierto (base en y=0, pantalla mirando a +z). Misma API que phone3d: show(imgA, scroll, imgB, mezcla), local, screen.
// cssW = ancho CSS de la captura (1280 en escritorio). scrCam(x, y, span) da un encuadre {p, l} mirando de frente a un punto de la pantalla
// (x, y en px CSS de la VENTANA visible, no de la página) con `span` px CSS de ancho visibles (para lienzo 9:16 y fov 36).
export function laptop3d(parent, { w = 3.9, h = 2.44, cssW = 1280, body = 0xd9d3c9, bezel = 0x2a2622, lean = -.16 } = {}) {
  const g = new THREE.Group(); parent.add(g);
  const bmat = mat(body, { flatShading: false, roughness: .5 });
  const base = new THREE.Mesh(new THREE.ExtrudeGeometry(rrShape(w + .3, 2.7, .12), { depth: .09, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2 }), bmat);
  base.rotation.x = -Math.PI / 2; base.position.y = .0; base.castShadow = base.receiveShadow = true; g.add(base);
  const kb = new THREE.Mesh(new THREE.PlaneGeometry(w - .5, 1.05), mat(0x3a3631)); kb.rotation.x = -Math.PI / 2; kb.position.set(0, .115, -.35); g.add(kb);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 13; c++) { const k = new THREE.Mesh(new THREE.BoxGeometry(.21, .02, .19), mat(0xf4efe7)); k.position.set(-1.45 + c * .242, .125, -.75 + r * .25); g.add(k); }
  const tp = new THREE.Mesh(new THREE.PlaneGeometry(1.15, .62), mat(0xcbc4b8)); tp.rotation.x = -Math.PI / 2; tp.position.set(0, .114, .78); g.add(tp);
  const hinge = new THREE.Group(); hinge.position.set(0, .1, -1.3); hinge.rotation.x = lean; g.add(hinge);
  const inner = new THREE.Group(); inner.position.set(0, (h + .3) / 2 + .02, 0); hinge.add(inner);
  const lid = new THREE.Mesh(new THREE.ExtrudeGeometry(rrShape(w + .2, h + .3, .14), { depth: .06, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2 }), bmat);
  lid.position.z = -.1; lid.castShadow = true; inner.add(lid);
  const bz = new THREE.Mesh(new THREE.ShapeGeometry(rrShape(w + .14, h + .22, .1), 8), mat(bezel)); bz.position.z = -.012; inner.add(bz);
  const sw = w, sh = h, geo = new THREE.PlaneGeometry(sw, sh);
  const mk = (z) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, fog: false })); m.position.z = z; inner.add(m); return m; };
  const A = mk(.002), B = mk(.006); B.renderOrder = 2;
  const viewH = cssW * sh / sw;
  const texs = new Map();
  const texOf = (src) => { let t = texs.get(src); if (!t) { t = src.isTexture ? src : new THREE.Texture(src); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; texs.set(src, t); } return t; };
  const put = (m, src, scroll) => { const t = texOf(src), im = t.image, hc = im.height / (im.width / cssW), s = clamp(scroll, 0, Math.max(0, hc - viewH)); t.repeat.set(1, viewH / hc); t.offset.set(0, 1 - (s + viewH) / hc); if (m.material.map !== t) { m.material.map = t; m.material.needsUpdate = true; } return s; };
  let sc = 0;
  const loc = (x, y) => [(x / cssW - .5) * sw, (.5 - y / viewH) * sh];
  return { g, inner, viewH, cssW,
    show(a, scroll = 0, b = null, k = 0) { sc = put(A, a, scroll); B.visible = !!b && k > 0; if (B.visible) { put(B, b, scroll); B.material.opacity = k; } return sc; },
    local(x, y) { return loc(x, y - sc); },
    screen(cam, x, y, z = .01) { const [a, b] = this.local(x, y); return toScreen(wpos(inner, a, b, z), cam); },
    scrCam(x, y, span, fov = 36) {
      g.updateMatrixWorld(true); const [a, b] = loc(x, y), d = (span / cssW * sw) * (H / W) / 2 / Math.tan(fov * Math.PI / 360);
      const l = inner.localToWorld(new THREE.Vector3(a, b, 0)), p = inner.localToWorld(new THREE.Vector3(a, b, d));
      return { p: [p.x, p.y, p.z], l: [l.x, l.y, l.z] };
    },
  };
}
// Lupa para capturas de escritorio (cssW distinto de 390). rect y la función devuelta, en px CSS de esa captura.
export function lensW(g, img, [sx, sy, sw, sh], x, y, w, o = {}) {
  const k = 390 / (o.cssW || 1280), at = lens(g, img, [sx * k, sy * k, sw * k, sh * k], x, y, w, o);
  return (cx, cy) => at(cx * k, cy * k);
}
