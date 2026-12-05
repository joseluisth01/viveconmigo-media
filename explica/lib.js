// Vive Conmigo · librería de vídeos animados (personajes, fondos, efectos, escenas listas, subtítulos).
// Ver GUIA.md. Generado a partir de las piezas del vídeo del 04/12/2026.
// ───────────────────────── utilidades ─────────────────────────
const W = 1080, H = 1920;
const C = { bg:'#FAF7F2', bg2:'#F2EDE4', cream:'#EDE4D3', ink:'#1F1B16', soft:'#4A4239', line:'#DCD3C2',
  ter:'#C75B3C', terD:'#A8472C', olive:'#6B7A4F', rose:'#E8A598', sage:'#A8B89B', must:'#D4A24C', yel:'#FFD45C' };
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const P = (t, a, b) => cl((t - a) / (b - a));
const eo = (x) => 1 - Math.pow(1 - x, 3);
const eio = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const pop = (t, at, d = .42) => (t < at ? 0 : back(P(t, at, at + d)));
const lerp = (a, b, x) => a + (b - a) * x;
const T = (x, y, s = 1, r = 0) => `transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${(+s).toFixed(4)})"`;
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ───────────────────────── personajes ─────────────────────────
function blink(t, seed) { if (window.NO_BLINK) return 1;
  return blink0(t, seed); }
function blink0(t, seed) { const per = 3.1 + (seed % 3) * .45, ph = (t + seed * 1.37) % per; return ph < .11 ? .12 : 1; }

function hairBack(o) {
  if (o.hair === 'long') return `<path d="M-104,-318 C-118,-200 -110,-150 -78,-128 L78,-128 C110,-150 118,-200 104,-318 Z" fill="${o.hc}"/>`;
  if (o.hair === 'bob') return `<path d="M-108,-320 C-116,-240 -106,-212 -84,-200 L84,-200 C106,-212 116,-240 108,-320 Z" fill="${o.hc}"/>`;
  return '';
}
function hairFront(o) {
  const hc = o.hc;
  switch (o.hair) {
    case 'long': case 'bob':
      return `<path d="M-100,-300 C-104,-380 -40,-412 8,-408 C70,-404 106,-366 100,-296 C70,-340 20,-352 -24,-344 C-60,-336 -86,-322 -100,-300 Z" fill="${hc}"/>`;
    case 'bun':
      return `<circle cx="0" cy="-410" r="44" fill="${hc}"/><path d="M-98,-300 C-100,-376 -46,-404 0,-404 C46,-404 100,-376 98,-300 C80,-336 40,-350 0,-350 C-40,-350 -80,-336 -98,-300 Z" fill="${hc}"/>`;
    case 'curly': {
      let s = '';
      for (let i = 0; i < 11; i++) { const a = Math.PI * (1.02 + i * .096); s += `<circle cx="${(Math.cos(a) * 92).toFixed(1)}" cy="${(-305 + Math.sin(a) * 92).toFixed(1)}" r="34" fill="${hc}"/>`; }
      return s;
    }
    case 'buzz':
      return `<path d="M-94,-312 C-90,-380 -40,-402 0,-402 C40,-402 90,-380 94,-312 C70,-350 30,-362 0,-362 C-30,-362 -70,-350 -94,-312 Z" fill="${hc}"/>`;
    default: // short
      return `<path d="M-98,-298 C-104,-378 -44,-408 6,-406 C62,-404 104,-372 98,-300 C88,-330 62,-350 30,-352 C40,-336 30,-328 18,-330 C-10,-352 -60,-340 -98,-298 Z" fill="${hc}"/>`;
  }
}
function face(o, t) {
  const b = blink(t, o.seed || 0), lk = o.look || 0;
  const eyeY = -300;
  let mouth = '', brows = '';
  const m = o.mood || 'smile';
  if (m === 'smile') mouth = `<path d="M-26,-258 Q0,-224 26,-258 Z" fill="#7A2E22"/><path d="M-14,-246 Q0,-236 14,-246" stroke="#E8A598" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  else if (m === 'grin') mouth = `<path d="M-34,-262 Q0,-210 34,-262 Z" fill="#7A2E22"/><path d="M-30,-262 L30,-262 L26,-254 L-26,-254 Z" fill="#fff"/>`;
  else if (m === 'neutral') mouth = `<path d="M-16,-252 L16,-252" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>`;
  else if (m === 'sad' || m === 'angry') mouth = `<path d="M-20,-244 Q0,-262 20,-244" stroke="${C.ink}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  else if (m === 'wow') mouth = `<ellipse cx="0" cy="-252" rx="13" ry="17" fill="#7A2E22"/>`;
  else if (m === 'cough') mouth = `<ellipse cx="0" cy="-252" rx="${10 + Math.abs(Math.sin(t * 14)) * 6}" ry="${8 + Math.abs(Math.sin(t * 14)) * 10}" fill="#7A2E22"/>`;
  if (m === 'angry') brows = `<path d="M-54,-338 L-18,-326 M54,-338 L18,-326" stroke="${C.ink}" stroke-width="8" stroke-linecap="round"/>`;
  if (m === 'sad') brows = `<path d="M-50,-328 L-18,-338 M50,-328 L18,-338" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>`;
  const eye = (x) => `<g transform="translate(${x + lk * 10},${eyeY}) scale(1,${b})"><ellipse rx="11" ry="15" fill="${C.ink}"/><circle cx="4" cy="-6" r="4" fill="#fff"/></g>`;
  return `${brows}${eye(-34)}${eye(34)}<ellipse cx="-58" cy="-268" rx="16" ry="9" fill="${C.rose}" opacity=".7"/><ellipse cx="58" cy="-268" rx="16" ry="9" fill="${C.rose}" opacity=".7"/>${mouth}`;
}
function head(o, t) {
  const sk = o.skin || '#F1C7A5';
  let hat = '';
  if (o.hat === 'party') hat = `<g transform="translate(18,-392) rotate(14)"><path d="M-40,10 L0,-110 L40,10 Z" fill="${C.must}"/><path d="M-30,-14 L30,-14 M-18,-50 L18,-50" stroke="${C.ter}" stroke-width="10"/><circle cy="-112" r="14" fill="${C.rose}"/></g>`;
  if (o.hat === 'mask') hat = `<path d="M-96,-346 Q0,-372 96,-346 L94,-318 Q0,-344 -94,-318 Z" fill="${C.rose}"/>`;
  if (o.hat === 'cap') hat = `<path d="M-96,-318 C-96,-392 96,-392 96,-318 Z" fill="${o.capc || C.olive}"/><path d="M40,-322 L140,-316 Q150,-306 130,-302 L40,-306 Z" fill="${o.capc || C.olive}"/>`;
  return `${o.noBack ? '' : hairBack(o)}<circle cx="-92" cy="-296" r="17" fill="${sk}"/><circle cx="92" cy="-296" r="17" fill="${sk}"/>
    <circle cx="0" cy="-305" r="96" fill="${sk}"/><path d="M-60,-370 A96,96 0 0 1 40,-394" stroke="#fff" stroke-opacity=".35" stroke-width="10" fill="none" stroke-linecap="round"/>
    ${face(o, t)}${hairFront(o)}${hat}`;
}
// Cabeza sola (avatares)
function avatar(o, t, x, y, s) { return `<g ${T(x, y, s)}><g transform="translate(0,305)">${head(o, t)}</g></g>`; }

function prop(name, t) {
  switch (name) {
    case 'cig': {
      let smoke = '';
      for (let i = 0; i < 4; i++) { const ph = ((t * .7 + i / 4) % 1); smoke += `<circle cx="${44 + Math.sin(ph * 6 + i) * 14}" cy="${-14 - ph * 120}" r="${8 + ph * 22}" fill="#CFC6B8" opacity="${(1 - ph) * .75}"/>`; }
      return `<rect x="0" y="-8" width="46" height="12" rx="3" fill="#fff"/><rect x="40" y="-8" width="8" height="12" rx="2" fill="#E8743C"/>${smoke}`;
    }
    case 'book': return `<g transform="rotate(-8)"><rect x="-10" y="-56" width="72" height="92" rx="8" fill="${C.olive}"/><rect x="-4" y="-50" width="60" height="80" rx="5" fill="#8C9B6A"/><rect x="4" y="-38" width="40" height="8" rx="4" fill="${C.cream}"/></g>`;
    case 'drink': return `<path d="M-6,-60 L44,-60 L36,10 L2,10 Z" fill="${C.must}"/><rect x="-8" y="-66" width="54" height="12" rx="5" fill="#fff"/><path d="M30,-66 L48,-110" stroke="${C.ter}" stroke-width="7" stroke-linecap="round"/>`;
    case 'phone': return `<rect x="-6" y="-70" width="56" height="96" rx="12" fill="${C.ink}"/><rect x="0" y="-62" width="44" height="78" rx="7" fill="#9FC3E8"/>`;
    case 'box': return `<rect x="-80" y="-70" width="150" height="110" rx="10" fill="#C99A62"/><path d="M-80,-40 L70,-40" stroke="#A97C46" stroke-width="6"/><rect x="-14" y="-70" width="26" height="30" fill="#E8D3B0"/>`;
    default: return '';
  }
}
function suitcase() {
  return `<g><rect x="-6" y="-12" width="14" height="40" rx="5" fill="${C.ink}"/><rect x="-70" y="22" width="150" height="190" rx="22" fill="${C.olive}"/><rect x="-70" y="22" width="150" height="190" rx="22" fill="none" stroke="#4F5C3A" stroke-width="8"/>
    <path d="M-30,30 L-30,204 M40,30 L40,204" stroke="#4F5C3A" stroke-width="10"/><circle cx="-44" cy="222" r="12" fill="${C.ink}"/><circle cx="54" cy="222" r="12" fill="${C.ink}"/></g>`;
}

// o: {x,y,s,skin,hair,hc,shirt,pants,mood,pose,seed,flip,prop,hat,walk,still}
function person(o, t) {
  const s = o.s || 1, sk = o.skin || '#F1C7A5', shirt = o.shirt || C.ter, pants = o.pants || '#3B3A4A';
  const seed = o.seed || 0;
  const bob = o.still ? 0 : Math.sin(t * 2.6 + seed) * 5 + (o.dance ? Math.abs(Math.sin(t * 9 + seed)) * -26 : 0);
  const wk = o.walk ? Math.sin(t * 11 + seed) : 0;
  const hop = o.walk ? -Math.abs(Math.cos(t * 11 + seed)) * 10 : 0;
  // brazos
  const pose = o.pose || 'down';
  let L = [-84, -112], R = [84, -112];
  if (o.walk) { L = [-80 - wk * 14, -110]; R = [80 + wk * 14, -110]; }
  if (pose === 'wave') R = [126 + Math.sin(t * 12) * 18, -330 - Math.cos(t * 12) * 10];
  if (pose === 'up') { L = [-120 + Math.sin(t * 10) * 10, -340]; R = [120 - Math.sin(t * 10) * 10, -340]; }
  if (pose === 'hold') R = [96, -170];
  if (pose === 'hold2') { R = [96, -170]; L = [-96, -170]; }
  if (pose === 'case') R = [96, -96];
  if (pose === 'cover') L = [-24, -248];
  if (o.dance) { L = [-118 + Math.sin(t * 9 + seed) * 22, -300 - Math.cos(t * 9) * 40]; R = [118 - Math.sin(t * 9 + seed) * 22, -300 + Math.cos(t * 9) * 40]; }
  const arm = (sx, p) => { const d = `M${sx},-196 Q${(sx + p[0]) / 2 + (sx > 0 ? 18 : -18)},${(-196 + p[1]) / 2} ${p[0]},${p[1]}`; return `<path d="${d}" stroke="${shirt}" stroke-width="34" stroke-linecap="round" fill="none"/><path d="${d}" stroke="#000" stroke-opacity=".16" stroke-width="34" stroke-linecap="round" fill="none"/><circle cx="${p[0]}" cy="${p[1]}" r="19" fill="${sk}"/>`; };
  const legL = o.walk ? wk * 12 : 0;
  const legs = `<rect x="${-40 + legL}" y="-96" width="32" height="92" rx="14" fill="${pants}"/><rect x="${8 - legL}" y="-96" width="32" height="92" rx="14" fill="${pants}"/>
    <ellipse cx="${-26 + legL}" cy="-4" rx="28" ry="14" fill="${C.ink}"/><ellipse cx="${26 - legL}" cy="-4" rx="28" ry="14" fill="${C.ink}"/>`;
  let held = '';
  if (o.prop && (pose === 'hold' || pose === 'hold2')) held = `<g transform="translate(${R[0] + 8},${R[1] - 4})">${prop(o.prop, t)}</g>`;
  if (pose === 'case') held = `<g transform="translate(${R[0] + 14},${R[1] + 4})">${suitcase()}</g>`;
  if (o.prop2 && pose === 'hold2') held += `<g transform="translate(${L[0] - 60},${L[1] - 4})">${prop(o.prop2, t)}</g>`;
  const body = `<path d="M-66,-96 L-66,-176 C-66,-214 -40,-224 0,-224 C40,-224 66,-214 66,-176 L66,-96 Z" fill="${shirt}"/>
    <path d="M-66,-120 L66,-120 L66,-96 L-66,-96 Z" fill="#000" opacity=".08"/>
    <rect x="-18" y="-238" width="36" height="22" rx="8" fill="${sk}"/>`;
  const front = pose === 'cover' ? `${arm(-58, L)}` : '';
  return `<g ${T(o.x, o.y + hop, s)}${o.op != null ? ` opacity="${o.op}"` : ''}><g transform="scale(${o.flip ? -1 : 1},1)">
    <ellipse cx="0" cy="0" rx="78" ry="14" fill="#000" opacity=".12"/>
    ${legs}<g transform="translate(0,${bob.toFixed(1)})">${hairBack(o)}${pose === 'cover' ? '' : arm(-58, L)}${arm(58, R)}${body}${head(with_(o, { noBack: true }), t)}${front}${held}</g></g></g>`;
}

// mascota: la casa del logo con cara (y=base)
function mascot(x, y, s, t, talk = 0, o = {}) {
  const b = blink(t, 2.2), bob = Math.sin(t * 3) * 6, sq = 1 + talk * .2;
  const wave = o.wave ? `<path d="M150,-150 Q205,-190 ${220 + Math.sin(t * 12) * 18},${-250 - Math.cos(t * 12) * 12}" stroke="${C.terD}" stroke-width="22" fill="none" stroke-linecap="round"/>` : '';
  return `<g ${T(x, y, s)}><ellipse cx="0" cy="10" rx="150" ry="20" fill="#000" opacity=".14"/>
    <g transform="translate(0,${bob.toFixed(1)})">
    <ellipse cx="-62" cy="0" rx="34" ry="18" fill="${C.terD}"/><ellipse cx="62" cy="0" rx="34" ry="18" fill="${C.terD}"/>${wave}
    <path d="M-150,-8 L-150,-205 L0,-335 L150,-205 L150,-8 Z" fill="${C.bg}" stroke="${C.ter}" stroke-width="22" stroke-linejoin="round"/>
    <path d="M-120,-200 L0,-302 L60,-252" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".8"/>
    <g transform="translate(-48,-168) scale(1,${b})"><circle r="21" fill="${C.ter}"/><circle cx="6" cy="-7" r="6" fill="#fff"/></g>
    <g transform="translate(48,-168) scale(1,${b})"><circle r="21" fill="${C.ter}"/><circle cx="6" cy="-7" r="6" fill="#fff"/></g>
    <g transform="translate(0,-70) scale(1,${sq.toFixed(3)}) translate(0,70)">
      <path d="M-118,-6 C-56,-8 26,-44 40,-82 C52,-114 20,-130 0,-102 M118,-6 C56,-8 -26,-44 -40,-82 C-52,-114 -20,-130 0,-102" stroke="${C.ter}" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    </g></g></g>`;
}

// ───────────────────────── iconos ─────────────────────────
const ICON = {
  cig: `<rect x="-36" y="-8" width="58" height="16" rx="4" fill="#fff" stroke="${C.ink}" stroke-width="5"/><rect x="18" y="-8" width="14" height="16" fill="#E8743C"/><path d="M38,-14 q10,-12 0,-24" stroke="${C.ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  nocig: `<rect x="-36" y="-8" width="58" height="16" rx="4" fill="#fff" stroke="${C.ink}" stroke-width="5"/><rect x="18" y="-8" width="14" height="16" fill="#E8743C"/><circle r="44" fill="none" stroke="${C.ter}" stroke-width="8"/><path d="M-31,31 L31,-31" stroke="${C.ter}" stroke-width="8"/>`,
  sun: `<circle r="18" fill="${C.must}"/>${[0,1,2,3,4,5,6,7].map(i=>`<path d="M${(Math.cos(i*Math.PI/4)*26).toFixed(1)},${(Math.sin(i*Math.PI/4)*26).toFixed(1)} L${(Math.cos(i*Math.PI/4)*36).toFixed(1)},${(Math.sin(i*Math.PI/4)*36).toFixed(1)}" stroke="${C.must}" stroke-width="7" stroke-linecap="round"/>`).join('')}`,
  book: `<path d="M-34,-24 Q-17,-32 0,-22 Q17,-32 34,-24 L34,26 Q17,18 0,28 Q-17,18 -34,26 Z" fill="${C.olive}"/><path d="M0,-22 L0,28" stroke="#fff" stroke-width="4"/>`,
  paw: `<ellipse cx="0" cy="12" rx="20" ry="16" fill="${C.terD}"/><circle cx="-24" cy="-8" r="9" fill="${C.terD}"/><circle cx="-9" cy="-22" r="9" fill="${C.terD}"/><circle cx="9" cy="-22" r="9" fill="${C.terD}"/><circle cx="24" cy="-8" r="9" fill="${C.terD}"/>`,
  note: `<path d="M-8,20 L-8,-26 L26,-34 L26,12" stroke="${C.ink}" stroke-width="7" fill="none"/><ellipse cx="-18" cy="22" rx="13" ry="10" fill="${C.ink}"/><ellipse cx="16" cy="14" rx="13" ry="10" fill="${C.ink}"/>`,
  pin: `<path d="M0,40 C-30,0 -34,-12 -34,-24 A34,34 0 0 1 34,-24 C34,-12 30,0 0,40 Z" fill="${C.ter}"/><circle cy="-24" r="13" fill="#fff"/>`,
  check: `<circle r="30" fill="${C.olive}"/><path d="M-13,1 L-3,11 L15,-9" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  heart: `<path d="M0,26 C-40,0 -40,-34 -16,-34 C-6,-34 0,-26 0,-20 C0,-26 6,-34 16,-34 C40,-34 40,0 0,26 Z" fill="${C.ter}"/>`,
  nopaw: `<ellipse cx="0" cy="12" rx="20" ry="16" fill="${C.terD}"/><circle cx="-24" cy="-8" r="9" fill="${C.terD}"/><circle cx="-9" cy="-22" r="9" fill="${C.terD}"/><circle cx="9" cy="-22" r="9" fill="${C.terD}"/><circle cx="24" cy="-8" r="9" fill="${C.terD}"/><circle r="44" fill="none" stroke="${C.ink}" stroke-width="8"/><path d="M-31,31 L31,-31" stroke="${C.ink}" stroke-width="8"/>`,
  party: `<path d="M-30,34 L0,-40 L30,34 Z" fill="${C.must}"/><path d="M-20,10 L20,10 M-10,-14 L10,-14" stroke="${C.ter}" stroke-width="7"/><circle cy="-44" r="9" fill="${C.rose}"/>`,
  moon: `<path d="M10,-34 A36,36 0 1 0 30,22 A28,28 0 1 1 10,-34 Z" fill="#5B6B9A"/>`,
  broom: `<path d="M20,-40 L-6,18" stroke="#8A6B4E" stroke-width="8" stroke-linecap="round"/><path d="M-26,10 L14,28 L4,44 L-36,26 Z" fill="${C.must}"/>`,
  euro: `<circle r="34" fill="${C.must}"/><text y="14" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="42" fill="#7A5310">€</text>`,
  briefcase: `<rect x="-34" y="-20" width="68" height="48" rx="8" fill="#8A6B4E"/><rect x="-14" y="-32" width="28" height="14" rx="4" fill="none" stroke="#8A6B4E" stroke-width="6"/><path d="M-34,0 L34,0" stroke="#6E5440" stroke-width="5"/>`,
  key: `<circle cx="-40" cy="0" r="34" fill="none" stroke="${C.must}" stroke-width="18"/><path d="M-6,0 L80,0 M58,0 L58,26 M78,0 L78,20" stroke="${C.must}" stroke-width="18" stroke-linecap="round"/>`,
};
const icon = (k, x, y, s = 1, r = 0) => `<g ${T(x, y, s, r)}>${ICON[k]}</g>`;
const chip = (x, y, txt, o = {}) => {
  const w = o.w || (txt.length * (o.fs || 40) * .56 + 70), h = o.h || 84, fs = o.fs || 40;
  return `<g ${T(x, y, o.s == null ? 1 : o.s, o.r || 0)}><rect x="${-w / 2}" y="${-h / 2 + 8}" width="${w}" height="${h}" rx="${h / 2}" fill="#000" opacity=".12"/>
    <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${o.bg || '#fff'}" stroke="${o.stroke || 'none'}" stroke-width="4"/>
    <text x="${o.ix ? 18 : 0}" y="${fs * .36}" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="${fs}" fill="${o.fg || C.ink}">${txt}</text>${o.ix ? icon(o.ix, -w / 2 + 44, 0, .62) : ''}</g>`;
};

// ───────────────────────── fondos ─────────────────────────
function room(wall, floor, o = {}) {
  const fy = o.fy || 1240;
  let s = `<defs><linearGradient id="wg${o.id || ''}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${wall}"/><stop offset="1" stop-color="${o.wall2 || wall}"/></linearGradient></defs>
    <rect x="${o.x0 || 0}" y="0" width="${o.w || W}" height="${fy}" fill="url(#wg${o.id || ''})"/>
    <rect x="${o.x0 || 0}" y="${fy}" width="${o.w || W}" height="${H - fy}" fill="${floor}"/>
    <rect x="${o.x0 || 0}" y="${fy - 18}" width="${o.w || W}" height="22" fill="#000" opacity=".08"/>`;
  for (let i = 0; i < 9; i++) s += `<path d="M${(o.x0 || 0) + i * 135},${fy} L${(o.x0 || 0) + (i - 4) * 300 + 540},${H}" stroke="#000" stroke-opacity=".05" stroke-width="4"/>`;
  return s;
}
const windowEl = (x, y, w, h, sky = '#BFD8EA') => `<rect x="${x - 14}" y="${y - 14}" width="${w + 28}" height="${h + 28}" rx="14" fill="#fff"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${sky}"/>
  <circle cx="${x + w * .72}" cy="${y + h * .3}" r="${w * .12}" fill="#FFF1C9"/><path d="M${x + w / 2},${y} L${x + w / 2},${y + h} M${x},${y + h / 2} L${x + w},${y + h / 2}" stroke="#fff" stroke-width="12"/>`;
const plant = (x, y, s = 1) => `<g ${T(x, y, s)}><path d="M0,0 C-60,-60 -80,-150 -40,-200 C-10,-140 0,-80 0,0 M0,0 C40,-90 90,-140 120,-150 C100,-80 50,-30 0,0 M0,0 C0,-90 20,-180 60,-240 C70,-160 40,-80 0,0" fill="${C.olive}"/><path d="M-50,0 L50,0 L38,90 L-38,90 Z" fill="${C.ter}"/></g>`;
const sofa = (x, y, w = 520, col = C.olive) => `<g ${T(x, y)}><rect x="${-w / 2}" y="-200" width="${w}" height="140" rx="40" fill="${col}"/><rect x="${-w / 2 - 30}" y="-120" width="${w + 60}" height="110" rx="34" fill="${col}"/>
  <rect x="${-w / 2 + 20}" y="-150" width="${w / 2 - 30}" height="70" rx="26" fill="#fff" opacity=".18"/><rect x="${10}" y="-150" width="${w / 2 - 30}" height="70" rx="26" fill="#fff" opacity=".18"/>
  <rect x="${-w / 2 - 10}" y="-12" width="22" height="30" fill="${C.ink}"/><rect x="${w / 2 - 12}" y="-12" width="22" height="30" fill="${C.ink}"/></g>`;
const bubbles = (t, n, col, seed = 0) => { let s = ''; for (let i = 0; i < n; i++) { const r = 60 + rnd(i + seed) * 140, x = rnd(i * 3 + seed) * W, y = rnd(i * 7 + seed) * 1500 + 100 + Math.sin(t * .8 + i) * 30; s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" opacity=".35"/>`; } return s; };

// ───────────────────────── reparto ─────────────────────────
const TU = { skin:'#F1C7A5', hair:'long', hc:'#5A3524', shirt:C.ter, pants:'#3B3A4A', seed:1 };
const LUCIA = { skin:'#E6B08A', hair:'bun', hc:'#2B1D16', shirt:'#7FA89C', pants:'#5E7F76', seed:2 };
const ALVARO = { skin:'#D99D74', hair:'short', hc:'#2E211A', shirt:C.must, pants:'#3B3A4A', seed:3 };
const MARTA = { skin:'#F3CDB0', hair:'bob', hc:'#B5652E', shirt:C.olive, pants:'#2F2A26', seed:4 };
const DANI = { skin:'#8D5A3B', hair:'curly', hc:'#1C1410', shirt:'#5B7DB1', pants:'#2F2A26', seed:5 };
const SARA = { skin:'#C98F68', hair:'long', hc:'#1F1611', shirt:C.rose, pants:'#3B3A4A', seed:6 };
const NOA = { skin:'#F0C4A0', hair:'bob', hc:'#E0B25A', shirt:C.terD, pants:'#3B3A4A', seed:7 };
const PABLO = { skin:'#E3A985', hair:'buzz', hc:'#3A2A20', shirt:'#8A8074', pants:'#2F2A26', seed:8 };
const with_ = (a, b) => Object.assign({}, a, b);


function dog(x, y, s, t) {
  const wag = Math.sin(t * 16) * 18;
  return `<g ${T(x, y, s)}><ellipse cx="0" cy="0" rx="110" ry="14" fill="#000" opacity=".12"/>
    <path d="M70,-120 Q${120 + wag},${-170 - wag / 2} ${110 + wag},-200" stroke="#B9824E" stroke-width="20" fill="none" stroke-linecap="round"/>
    <rect x="-90" y="-170" width="180" height="110" rx="55" fill="#C9935C"/>
    <rect x="-70" y="-80" width="30" height="80" rx="14" fill="#B9824E"/><rect x="40" y="-80" width="30" height="80" rx="14" fill="#B9824E"/>
    <g transform="translate(-90,-200)"><circle r="70" fill="#C9935C"/><ellipse cx="-52" cy="-30" rx="26" ry="50" fill="#8E5E34" transform="rotate(20 -52 -30)"/><ellipse cx="52" cy="-30" rx="26" ry="50" fill="#8E5E34" transform="rotate(-20 52 -30)"/>
    <circle cx="-24" cy="-10" r="10" fill="${C.ink}"/><circle cx="24" cy="-10" r="10" fill="${C.ink}"/><ellipse cx="0" cy="22" rx="22" ry="16" fill="${C.ink}"/><path d="M0,38 Q0,60 14,62" stroke="${C.ter}" stroke-width="10" fill="none" stroke-linecap="round"/></g></g>`;
}


// ═════════════════════════ FONDOS LISTOS ═════════════════════════
// BG[nombre](t) devuelve el SVG de un fondo completo 1080x1920. El suelo está en y≈1240.
const BG = {
  salon: (t) => room('#E9DCC6', '#CDB79A', { wall2: '#DECCB1', fy: 1240, id: 'sa' }) + windowEl(90, 380, 300, 340) + sofa(600, 1240, 520, C.olive) + plant(980, 1240, .8),
  dormitorio: (t) => room('#DCE3EE', '#C9B79C', { wall2: '#CBD4E2', fy: 1240, id: 'do' }) + windowEl(700, 360, 260, 300, '#2E3A5C') + `<circle cx="770" cy="430" r="34" fill="#FFF1C9"/>`
    + `<g transform="translate(330,1240)"><rect x="-260" y="-150" width="520" height="150" rx="24" fill="#F4F1EA"/><rect x="-260" y="-80" width="520" height="80" rx="14" fill="${C.rose}"/><rect x="-280" y="-300" width="40" height="300" rx="16" fill="#8A6B4E"/><rect x="-230" y="-200" width="160" height="70" rx="30" fill="#fff"/></g>`,
  noche: (t) => `<rect width="${W}" height="${H}" fill="#1E2438"/><rect y="1240" width="${W}" height="${H - 1240}" fill="#2A2F45"/>` + windowEl(120, 330, 300, 340, '#0F1426') + `<circle cx="330" cy="420" r="40" fill="#FFF1C9"/>`
    + [0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${150 + rnd(i) * 250}" cy="${360 + rnd(i + 9) * 280}" r="3" fill="#fff" opacity="${.4 + .6 * Math.abs(Math.sin(t * 2 + i))}"/>`).join(''),
  fiesta: (t) => {
    let s = `<defs><radialGradient id="disco" cx=".5" cy=".2" r=".9"><stop offset="0" stop-color="#5B3E7A"/><stop offset="1" stop-color="#1E1530"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#disco)"/><rect y="1240" width="${W}" height="${H - 1240}" fill="#2A2040"/>`;
    const cols = ['#FF6B9A', '#FFD45C', '#6BD3FF', '#9BFF8A', '#C78BFF'];
    for (let i = 0; i < 7; i++) { const a = t * 70 + i * 52; s += `<path d="M540,330 L${540 + Math.cos(a * Math.PI / 180) * 1400},${330 + Math.abs(Math.sin(a * Math.PI / 180)) * 1700} L${540 + Math.cos((a + 9) * Math.PI / 180) * 1400},${330 + Math.abs(Math.sin((a + 9) * Math.PI / 180)) * 1700} Z" fill="${cols[i % 5]}" opacity=".18"/>`; }
    s += `<path d="M540,0 L540,250" stroke="#999" stroke-width="5"/><circle cx="540" cy="330" r="86" fill="#C9C9D6"/>`;
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (i * i + j * j < 12) s += `<rect x="${540 + i * 24 - 10}" y="${330 + j * 24 - 10}" width="20" height="20" fill="${(i + j + Math.floor(t * 8)) % 3 ? '#fff' : '#8A8AA0'}" opacity=".8"/>`;
    return s;
  },
  rellano: (t) => room('#F2EDE4', '#D7C3A6', { wall2: '#E6D8C2', fy: 1250, id: 're' }) + `<path d="M300,0 L300,170" stroke="${C.ink}" stroke-width="6"/><path d="M230,170 L370,170 L340,240 L260,240 Z" fill="${C.must}"/>`
    + `<rect x="540" y="520" width="380" height="740" rx="10" fill="#7E3A24"/><rect x="560" y="540" width="340" height="720" fill="${C.ter}"/><rect x="600" y="590" width="260" height="250" rx="10" fill="none" stroke="${C.terD}" stroke-width="12"/><rect x="600" y="890" width="260" height="310" rx="10" fill="none" stroke="${C.terD}" stroke-width="12"/><circle cx="850" cy="920" r="18" fill="${C.must}"/>` + plant(130, 1180, .9),
  bano: (t) => {
    let s = `<rect width="${W}" height="1240" fill="#DCEBEA"/><rect y="1240" width="${W}" height="${H - 1240}" fill="#B9C9C6"/>`;
    for (let i = 0; i < 12; i++) s += `<path d="M${i * 100},0 L${i * 100},1240" stroke="#fff" stroke-width="4" opacity=".7"/>`;
    for (let j = 0; j < 13; j++) s += `<path d="M0,${j * 100} L${W},${j * 100}" stroke="#fff" stroke-width="4" opacity=".7"/>`;
    s += `<rect x="640" y="380" width="260" height="320" rx="130" fill="#EAF4F6" stroke="#fff" stroke-width="16"/><rect x="640" y="880" width="260" height="60" rx="20" fill="#fff"/><path d="M700,940 L720,1240 L820,1240 L840,940" fill="#fff"/><path d="M770,830 L770,880" stroke="#9AA" stroke-width="12"/>`;
    s += `<g transform="translate(220,1240)"><rect x="-90" y="-210" width="180" height="140" rx="20" fill="#fff"/><path d="M-110,-70 Q0,30 110,-70 Z" fill="#fff"/><rect x="-50" y="-70" width="100" height="70" fill="#fff"/></g>`;
    return s;
  },
  cocina: (t) => room('#F3E6CF', '#CDB79A', { wall2: '#E9D8BA', fy: 1240, id: 'co' }) + `<rect x="0" y="900" width="${W}" height="340" fill="#B98A5B"/><rect x="0" y="880" width="${W}" height="30" fill="#E9E2D6"/>`
    + `<rect x="80" y="380" width="300" height="200" rx="14" fill="#C99A62"/><rect x="420" y="380" width="300" height="200" rx="14" fill="#C99A62"/><rect x="560" y="830" width="260" height="60" rx="10" fill="#9AA3A8"/><path d="M690,830 L690,770 Q690,740 720,740" stroke="#9AA3A8" stroke-width="16" fill="none"/>`
    + `<rect x="760" y="300" width="250" height="580" rx="20" fill="#F4F1EA"/><path d="M780,560 L990,560" stroke="${C.line}" stroke-width="6"/>`,
  color: (t, col = C.bg2, b1 = C.rose, b2 = C.sage) => `<rect width="${W}" height="${H}" fill="${col}"/>` + bubbles(t, 6, b1, 3) + bubbles(t, 4, b2, 9),
  marca: (t) => {
    let s = `<defs><radialGradient id="tgx" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#D9714F"/><stop offset="1" stop-color="${C.terD}"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#tgx)"/>`;
    for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7 + t * .15; s += `<path d="M540,860 L${540 + Math.cos(a) * 1600},${860 + Math.sin(a) * 1600} L${540 + Math.cos(a + .12) * 1600},${860 + Math.sin(a + .12) * 1600} Z" fill="#fff" opacity=".05"/>`; }
    return s;
  },
};

// ═════════════════════════ EFECTOS (fx) ═════════════════════════
// Cada efecto: FX[k](t, o, k01) donde k01 es la aparición (0→1 con rebote) y o sus opciones.
const FX = {
  smoke: (t, o, k, lt) => { let s = ''; const n = Math.min(30, Math.floor(lt * 10)); for (let i = 0; i < n; i++) { const age = lt - i / 10, r = 40 + age * 70 + rnd(i) * 30; s += `<circle cx="${o.x - age * 110 * (rnd(i + 3) - .3) + Math.sin(age * 2 + i) * 40}" cy="${o.y - age * 150 + rnd(i + 9) * 100}" r="${r}" fill="#D8D2C8" opacity="${cl(.55 - age * .12, 0, .55)}"/>`; } return s; },
  party: (t, o, k, lt) => { const cols = ['#FF6B9A', '#FFD45C', '#6BD3FF', '#9BFF8A', '#C78BFF']; let s = ''; for (let i = 0; i < 6; i++) { const a = t * 80 + i * 60; s += `<path d="M${o.x || 540},${o.y || 300} L${(o.x || 540) + Math.cos(a * Math.PI / 180) * 1500},${(o.y || 300) + Math.abs(Math.sin(a * Math.PI / 180)) * 1700} L${(o.x || 540) + Math.cos((a + 8) * Math.PI / 180) * 1500},${(o.y || 300) + Math.abs(Math.sin((a + 8) * Math.PI / 180)) * 1700} Z" fill="${cols[i % 5]}" opacity="${.16 * Math.min(1, k)}"/>`; } for (let i = 0; i < 6; i++) { const ph = (t * .6 + i / 6) % 1; s += icon('note', 120 + rnd(i) * 840, 1150 - ph * 700, 1.1 * Math.min(1, k), Math.sin(t * 6 + i) * 20).split(C.ink).join(cols[i % 5]); } return s; },
  notes: (t, o, k) => { let s = ''; for (let i = 0; i < 5; i++) { const ph = (t * .8 + i / 5) % 1; s += icon('note', o.x - 100 + rnd(i) * 200, o.y - ph * 320, 1 * Math.min(1, k), Math.sin(t * 8 + i) * 25); } return s; },
  zzz: (t, o, k) => { let s = ''; for (let i = 0; i < 3; i++) { const ph = (t * .5 + i / 3) % 1; s += `<text x="${o.x + ph * 90}" y="${o.y - ph * 220}" font-family="Nunito" font-weight="900" font-size="${50 + i * 22}" fill="${o.col || '#fff'}" opacity="${(1 - ph) * Math.min(1, k)}">Z</text>`; } return s; },
  clock: (t, o, k, lt) => { const [h, m] = (o.time || '3:00').split(':').map(Number); const sp = P(lt, 0, .8), hh = lerp(-720, (h % 12) * 30 + m * .5, eo(sp)), mm = lerp(-2880, m * 6, eo(sp)); return `<g ${T(o.x, o.y, (o.s || 1) * k)}><circle r="104" fill="#fff"/><circle r="104" fill="none" stroke="${C.ink}" stroke-width="12"/>${[0,1,2,3,4,5,6,7,8,9,10,11].map(i => `<circle cx="${Math.cos(i * Math.PI / 6) * 80}" cy="${Math.sin(i * Math.PI / 6) * 80}" r="6" fill="${C.ink}"/>`).join('')}<path d="M0,0 L0,-58" stroke="${C.ink}" stroke-width="12" stroke-linecap="round" transform="rotate(${hh})"/><path d="M0,0 L0,-82" stroke="${C.ter}" stroke-width="8" stroke-linecap="round" transform="rotate(${mm})"/><circle r="10" fill="${C.ink}"/></g>`; },
  alarm: (t, o, k) => { const sh = Math.sin(t * 50) * 6; return `<g ${T(o.x + sh, o.y, (o.s || 1) * k, Math.sin(t * 40) * 8)}><circle cx="-60" cy="-80" r="34" fill="${C.ter}"/><circle cx="60" cy="-80" r="34" fill="${C.ter}"/><circle r="100" fill="#fff" stroke="${C.ter}" stroke-width="16"/><path d="M0,0 L0,-55 M0,0 L40,18" stroke="${C.ink}" stroke-width="10" stroke-linecap="round"/></g><text ${T(o.x + 130, o.y - 120, k, -12)} font-family="Nunito" font-weight="900" font-size="64" fill="${C.ter}" stroke="#fff" stroke-width="10" paint-order="stroke">¡RIIING!</text>`; },
  bubble: (t, o, k) => { const fs = o.fs || 54, w = o.w || Math.max(220, o.text.length * fs * .56 + 80), h = fs * 1.9; return `<g ${T(o.x, o.y, k, o.r || 0)}><path d="M${-w / 2},${-h / 2} L${w / 2},${-h / 2} Q${w / 2 + 30},${-h / 2} ${w / 2 + 30},0 Q${w / 2 + 30},${h / 2} ${w / 2},${h / 2} L${(o.tail || 0) + 40},${h / 2} L${(o.tail || 0) - 10},${h / 2 + 50} L${(o.tail || 0) - 10},${h / 2} L${-w / 2},${h / 2} Q${-w / 2 - 30},${h / 2} ${-w / 2 - 30},0 Q${-w / 2 - 30},${-h / 2} ${-w / 2},${-h / 2} Z" fill="${o.bg || '#fff'}" stroke="${C.ink}" stroke-width="6"/><text y="${fs * .36}" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="${fs}" fill="${o.fg || C.ink}">${o.text}</text></g>`; },
  shout: (t, o, k) => `<text ${T(o.x, o.y, k, o.r || -8)} text-anchor="middle" font-family="Nunito" font-weight="900" font-size="${o.fs || 80}" fill="${o.col || C.ter}" stroke="#fff" stroke-width="12" paint-order="stroke">${o.text}</text>`,
  icon: (t, o, k) => icon(o.icon, o.x, o.y + Math.sin(t * 3) * 6, (o.s || 1) * k, o.r || 0),
  badge: (t, o, k) => `<g ${T(o.x, o.y, k)}><circle r="${o.r || 70}" fill="#fff"/><circle r="${o.r || 70}" fill="none" stroke="${o.ring || C.line}" stroke-width="6"/>${icon(o.icon, 0, 0, (o.r || 70) / 55)}</g>`,
  hearts: (t, o, k, lt) => { let s = ''; for (let i = 0; i < 7; i++) { const ph = P(lt, i * .05, 1.4); s += icon('heart', o.x + Math.sin(i * 1.7) * 120 * ph, o.y - ph * 260 - i * 18, (.7 + rnd(i) * .6) * Math.min(1, k)).replace('<path', `<path opacity="${(1 - ph * .7).toFixed(2)}"`); } return s; },
  money: (t, o, k, lt) => { let s = ''; for (let i = 0; i < 8; i++) { const ph = (lt * .7 + rnd(i)) % 1; s += `<g ${T(o.x - 220 + rnd(i * 3) * 440, o.y - 500 + ph * 700, Math.min(1, k), lt * 120 + i * 40)}><circle r="40" fill="${C.must}" stroke="#B8862F" stroke-width="7"/><text y="16" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="46" fill="#8A5E15">€</text></g>`; } return s; },
  bill: (t, o, k) => `<g ${T(o.x, o.y, k, o.r || 5)}><rect x="-190" y="-220" width="380" height="440" rx="26" fill="#fff" stroke="${C.line}" stroke-width="5"/><text x="-150" y="-150" font-family="Nunito" font-weight="900" font-size="44" fill="${C.ink}">${o.title || 'Gastos'}</text>${(o.rows || []).map((r, i) => `<text x="-150" y="${-70 + i * 70}" font-family="Inter" font-size="36" fill="${C.soft}">${r[0]}</text><text x="150" y="${-70 + i * 70}" text-anchor="end" font-family="Nunito" font-weight="900" font-size="38" fill="${C.ink}">${r[1]}</text>`).join('')}${o.total ? `<path d="M-150,${-90 + (o.rows || []).length * 70} L150,${-90 + (o.rows || []).length * 70}" stroke="${C.line}" stroke-width="4"/><text x="-150" y="${-30 + (o.rows || []).length * 70}" font-family="Nunito" font-weight="900" font-size="40" fill="${C.ter}">${o.total[0]}</text><text x="150" y="${-30 + (o.rows || []).length * 70}" text-anchor="end" font-family="Nunito" font-weight="900" font-size="44" fill="${C.ter}">${o.total[1]}</text>` : ''}</g>`,
  dishes: (t, o, k) => { let s = `<g ${T(o.x, o.y, (o.s || 1) * k)}>`; for (let i = 0; i < 6; i++) s += `<ellipse cx="${(i % 2) * 14 - 7}" cy="${-i * 26}" rx="110" ry="24" fill="${i % 2 ? '#fff' : '#EDE4D3'}" stroke="#B8AE9C" stroke-width="5"/>`; s += `<path d="M60,-170 L120,-260 M-40,-170 L-80,-250" stroke="#9AA3A8" stroke-width="10" stroke-linecap="round"/>`; for (let i = 0; i < 3; i++) s += `<path d="M${-60 + i * 60},-200 q-20,-30 0,-60 q20,-30 0,-60" stroke="#8BA35A" stroke-width="7" fill="none" opacity="${.5 + .5 * Math.sin(t * 4 + i)}"/>`; for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2; s += `<circle cx="${Math.cos(a) * 120}" cy="${-240 + Math.sin(a * 1.3) * 60}" r="7" fill="${C.ink}"/>`; } return s + '</g>'; },
  dirt: (t, o, k) => { let s = ''; for (let i = 0; i < 9; i++) s += `<ellipse cx="${o.x - 260 + rnd(i) * 520}" cy="${o.y - 40 + rnd(i + 4) * 120}" rx="${30 + rnd(i + 2) * 40}" ry="${12 + rnd(i + 7) * 12}" fill="#8A7458" opacity="${.5 * Math.min(1, k)}"/>`; for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2; s += `<circle cx="${o.x + Math.cos(a) * 200}" cy="${o.y - 120 + Math.sin(a * 1.4) * 60}" r="7" fill="${C.ink}" opacity="${Math.min(1, k)}"/>`; } return s; },
  dog: (t, o, k) => dog(o.x, o.y, (o.s || 1) * k, t),
  cat: (t, o, k) => { const tl = Math.sin(t * 4) * 16; return `<g ${T(o.x, o.y, (o.s || 1) * k)}><ellipse rx="90" ry="12" fill="#000" opacity=".12"/><path d="M60,-60 Q${130 + tl},-90 ${110 + tl},-180" stroke="#7A7A7A" stroke-width="18" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-70" rx="80" ry="70" fill="#8E8E8E"/><g transform="translate(-50,-160)"><circle r="58" fill="#8E8E8E"/><path d="M-50,-20 L-44,-80 L-10,-50 Z M50,-20 L44,-80 L10,-50 Z" fill="#8E8E8E"/><ellipse cx="-20" cy="-4" rx="8" ry="12" fill="#C9D86A"/><ellipse cx="20" cy="-4" rx="8" ry="12" fill="#C9D86A"/><path d="M-6,18 L6,18 L0,26 Z" fill="${C.rose}"/></g></g>`; },
  sneeze: (t, o, k) => `<text ${T(o.x, o.y, k, -10)} text-anchor="middle" font-family="Nunito" font-weight="900" font-size="80" fill="${C.ter}" stroke="#fff" stroke-width="12" paint-order="stroke">¡ACHÍS!</text>`,
  chip: (t, o, k) => chip(o.x, o.y, o.text, { s: k, ix: o.icon, bg: o.bg, fg: o.fg, w: o.w, fs: o.fs, stroke: o.stroke }),
  sign: (t, o, k) => `<g ${T(o.x || 540, o.y || 250, k, o.r || 0)}><rect x="${-(o.w || 800) / 2}" y="-62" width="${o.w || 800}" height="124" rx="62" fill="${o.bg || C.ink}"/><text y="18" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="${o.fs || 54}" fill="${o.fg || '#fff'}">${o.text}</text></g>`,
  key: (t, o, k) => icon('key', o.x, o.y, (o.s || 1.6) * k, Math.sin(t * 8) * 14),
  confetti: (t, o, k, lt) => { let s = ''; for (let i = 0; i < 40; i++) { const ph = (lt * .5 + rnd(i)) % 1.2, x = rnd(i * 5) * W, y = -40 + ph * 1500; s += `<rect x="${x}" y="${y}" width="18" height="30" rx="4" fill="${[C.ter, C.must, C.sage, C.rose, '#6BD3FF'][i % 5]}" transform="rotate(${lt * 200 + i * 37} ${x + 9} ${y + 15})"/>`; } return s; },
  cross: (t, o, k) => `<g ${T(o.x, o.y, (o.s || 1) * k)}><circle r="90" fill="none" stroke="${C.ter}" stroke-width="18"/><path d="M-62,62 L62,-62" stroke="${C.ter}" stroke-width="18" stroke-linecap="round"/></g>`,
  check: (t, o, k) => icon('check', o.x, o.y, (o.s || 1.4) * k),
};

// ═════════════════════════ FACTORÍAS DE ESCENA ═════════════════════════
// Un "cue" (momento) puede ser: un número (segundos desde el inicio de la escena), 'palabra' (1ª vez que la voz la dice),
// ['palabra', n] (n-ésima vez) o ['palabra', n, desfase]. Las palabras se buscan sin distinguir mayúsculas ni tildes.
// Todas las factorías devuelven {id, draw, sfx, ...}; cualquier campo extra (capY, voAt, pad, merge, capUntil) pasa tal cual.
const F = {};
function base(o, draw, sfx = []) { return Object.assign({ capY: 1520 }, o, { draw, sfx: (o.sfx || []).concat(sfx) }); }
function castDraw(c, t, x) {
  // c: {who, x, y, s, flip, pose, prop, hat, mood, at, enter:'pop'|'left'|'right'|'drop', moods:[[cue,mood]], poses:[[cue,pose]], dance:cue, walkTo:[cue,x], until:cue}
  const at = c.at != null ? x.at(c.at) : 0;
  if (t < at) return '';
  if (c.until != null && t > x.at(c.until)) return '';
  const lt = t - at;
  let px = c.x, py = c.y || 1380, s = c.s || 1.05, op = 1;
  const en = c.enter || (c.at != null ? 'pop' : 'none');
  if (en === 'pop') s *= Math.min(1.08, pop(t, at, .45));
  if (en === 'left') px = lerp(-250, c.x, eo(P(lt, 0, .7)));
  if (en === 'right') px = lerp(W + 250, c.x, eo(P(lt, 0, .7)));
  if (en === 'drop') py = lerp(-300, py, Math.pow(P(lt, 0, .45), 2));
  const walking = (en === 'left' || en === 'right') && lt < .7;
  let mood = c.mood || 'smile', pose = c.pose || 'down', dance = false;
  (c.moods || []).forEach(([q, m]) => { if (t >= x.at(q)) mood = m; });
  (c.poses || []).forEach(([q, p]) => { if (t >= x.at(q)) pose = p; });
  if (c.dance != null && t >= x.at(c.dance)) dance = true;
  if (c.walkTo) { const q = x.at(c.walkTo[0]); px = lerp(px, c.walkTo[1], eo(P(t, q, q + .7))); }
  return person(with_(c.who, { x: px, y: py, s, flip: c.flip, pose, prop: c.prop, prop2: c.prop2, hat: c.hat, mood, dance, walk: walking || (c.walkTo && t > x.at(c.walkTo[0]) && t < x.at(c.walkTo[0]) + .7), still: en === 'drop' && lt < .45, look: c.look || 0, op }), t);
}
function fxDraw(f, t, x) {
  const at = f.at != null ? x.at(f.at) : 0;
  if (t < at) return '';
  if (f.until != null && t > x.at(f.until)) return '';
  const k = f.k === 'smoke' || f.k === 'confetti' || f.k === 'money' || f.k === 'hearts' || f.k === 'party' ? Math.min(1, P(t, at, at + .3)) : pop(t, at, .42);
  return FX[f.k] ? FX[f.k](t, f, k, t - at) : '';
}
function autoSfx(o) {
  const s = [];
  (o.cast || []).forEach((c) => { if (c.at != null) s.push({ at: c.at, k: 'pop' }); });
  (o.fx || []).forEach((f) => { if (f.at != null && f.k !== 'smoke') s.push({ at: f.at, k: f.k === 'alarm' ? 'ding' : 'pop' }); });
  return s;
}

// Escena libre: fondo + reparto + efectos, todo sincronizado con la voz.
// F.stage({id, bg:'salon'|'dormitorio'|'noche'|'fiesta'|'rellano'|'bano'|'cocina'|'color'|'marca', bgColor, cast:[...], fx:[...], fxBack:[...], title:{text, at}, cam:[desde, hasta]})
F.stage = (o) => base(o, (t, x) => {
  const bg = BG[o.bg || 'salon'];
  let s = o.bg === 'color' ? bg(t, o.bgColor) : bg(t);
  (o.fxBack || []).forEach((f) => { s += fxDraw(f, t, x); });
  (o.cast || []).slice().sort((a, b) => (a.y || 1380) - (b.y || 1380)).forEach((c) => { s += castDraw(c, t, x); });
  (o.fx || []).forEach((f) => { s += fxDraw(f, t, x); });
  if (o.title) s += FX.sign(t, o.title, pop(t, x.at(o.title.at || .05), .45));
  const cam = o.cam || [1, 1.06];
  const z = lerp(cam[0], cam[1], eio(P(t, 0, x.dur)));
  return `<g transform="translate(540,900) scale(${z.toFixed(4)}) translate(-540,-900)">${s}</g>`;
}, autoSfx(o));

// Dos bandos frente a frente (pantalla partida). left/right: {who, label, icon, prop, pose, hat, bg, mood, at}
F.versus = (o) => base(o, (t, x) => {
  const L = o.left, R = o.right;
  const aL = x.at(L.at != null ? L.at : .1), aR = x.at(R.at != null ? R.at : .5);
  const kL = eo(P(t, aL - .1, aL + .3)), kR = eo(P(t, aR - .1, aR + .3));
  let s = `<rect width="${W}" height="${H}" fill="${C.bg}"/>`;
  s += `<rect x="${lerp(-540, 0, kL)}" y="0" width="540" height="${H}" fill="${L.bg || '#F6DCD3'}"/><rect x="${lerp(1080, 540, kR)}" y="0" width="540" height="${H}" fill="${R.bg || '#DCE6D3'}"/>`;
  const side = (S, cx, k, at, flip) => {
    if (k <= 0) return '';
    let g = '';
    g += `<g ${T(cx, 470, pop(t, at, .45))}><circle r="92" fill="#fff"/>${icon(S.icon || 'heart', 0, 0, 1.45)}</g>`;
    g += `<text ${T(cx, 680, pop(t, at + .08, .45))} text-anchor="middle" font-family="Nunito" font-weight="900" font-size="${S.fs || 62}" fill="${C.ink}">${S.label}</text>`;
    if (S.sub) g += `<text ${T(cx, 745, pop(t, at + .12, .45))} text-anchor="middle" font-family="Inter" font-weight="600" font-size="34" fill="${C.soft}">${S.sub}</text>`;
    g += person(with_(S.who, { x: cx, y: 1400, s: 1.0 * Math.min(1.05, pop(t, at, .45)), flip, pose: S.pose || (S.prop ? 'hold' : 'down'), prop: S.prop, hat: S.hat, mood: S.mood || 'grin', dance: S.dance }), t);
    return g;
  };
  s += side(L, 270, kL, aL, false) + side(R, 810, kR, aR, true);
  const vk = pop(t, Math.max(aL, aR) + .15, .45);
  if (vk > 0) s += `<g ${T(540, 900, vk, -8)}><circle r="88" fill="${C.ink}"/><text y="30" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="86" fill="${C.yel}">VS</text></g>`;
  (o.fx || []).forEach((f) => { s += fxDraw(f, t, x); });
  return s;
}, [{ at: (o.left || {}).at != null ? o.left.at : .1, k: 'whoosh' }, { at: (o.right || {}).at != null ? o.right.at : .5, k: 'whoosh' }]);

// Teléfono con el perfil de convivencia. rows: [{ic:'nocig'|'sun'|'book'|'paw'|'note'|'heart'..., label, opts:['Sí','No'], sel:1, at, pick}]
F.phone = (o) => base(o, (t, x) => {
  let s = BG.color(t, o.bgColor || C.bg2);
  const py = lerp(1900, 170, eo(P(t, 0, .55)));
  let ph = `<rect x="-330" y="0" width="660" height="1220" rx="80" fill="${C.ink}"/><rect x="-306" y="24" width="612" height="1172" rx="60" fill="${C.bg}"/><rect x="-80" y="44" width="160" height="34" rx="17" fill="${C.ink}"/>`;
  const ak = pop(t, .3, .45);
  if (ak > 0) ph += `<svg x="-86" y="114" width="172" height="172" overflow="hidden"><g transform="translate(86,86)"><circle r="86" fill="${C.cream}"/>${avatar(o.who || TU, t, 0, 14 + (1 - Math.min(1, ak)) * 200, .58)}</g></svg>`;
  ph += `<g opacity="${P(t, .45, .85)}"><text y="350" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="62" fill="${C.ink}">${o.title || 'Tu perfil'}</text><text y="408" text-anchor="middle" font-family="Fraunces" font-style="italic" font-size="50" fill="${C.ter}">${o.sub || 'de convivencia'}</text></g>`;
  let tap = null;
  (o.rows || []).forEach((r, i) => {
    const at = x.at(r.at != null ? r.at : .8 + i * .5), pick = r.pick != null ? x.at(r.pick) : at + .45;
    const k = eo(P(t, at - .1, at + .3)); if (k <= 0) return;
    const ry = 500 + i * 170, on = t >= pick;
    let row = `<rect x="-276" y="-74" width="552" height="148" rx="36" fill="#fff"/><rect x="-276" y="-74" width="552" height="148" rx="36" fill="none" stroke="${on ? C.olive : C.line}" stroke-width="6"/><circle cx="-200" cy="0" r="52" fill="${C.cream}"/>${icon(r.ic, -200, 0, 1)}<text x="-128" y="-16" font-family="Nunito" font-weight="900" font-size="42" fill="${C.ink}">${r.label}</text>`;
    let cx = -128; const pos = [];
    r.opts.forEach((op, j) => { const sel = on && j === r.sel, w = op.length * 21 + 46; pos.push([cx, w]); row += `<rect x="${cx}" y="8" width="${w}" height="54" rx="27" fill="${sel ? C.ink : C.bg2}"/><text x="${cx + w / 2}" y="45" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="32" fill="${sel ? '#fff' : C.soft}">${op}</text>`; cx += w + 14; });
    if (on) row += icon('check', 226, -30, .7 * pop(t, pick, .35));
    ph += `<g transform="translate(${lerp(500, 0, k)},${ry})" opacity="${k}">${row}</g>`;
    if (t > pick - .35 && t < pick + .35) { const [px, pw] = pos[r.sel]; tap = { x: px + pw / 2, y: ry + 35, k: P(t, pick, pick + .35) }; }
  });
  if (tap) ph += `<circle cx="${tap.x}" cy="${tap.y}" r="${30 + tap.k * 50}" fill="${C.ter}" opacity="${.45 * (1 - tap.k)}"/><g ${T(tap.x + 20, tap.y + 30, 1, -20)}><path d="M0,0 L0,90 Q0,120 30,120 L70,120 Q96,120 96,90 L96,40 Q96,20 76,20 L30,20 L30,-40 Q30,-60 15,-60 Q0,-60 0,-40 Z" fill="#F1C7A5" stroke="${C.ink}" stroke-width="6"/></g>`;
  s += `<g transform="translate(540,${py})">${ph}</g>`;
  (o.fx || []).forEach((f) => { s += fxDraw(f, t, x); });
  return s;
}, (o.rows || []).map((r, i) => ({ at: r.pick != null ? r.pick : (r.at != null ? r.at : .8 + i * .5), off: r.pick != null ? 0 : .45, k: 'tap' })));

// Filtros REALES de la página "Buscar piso" en el móvil: se marcan chips y baja el número de pisos.
// {title, sub, groups:[{t:'COMPAÑEROS QUE ESTUDIAN', opts:[...], sel:[índices], at, pick, dark}], count:{from:9, to:3, at}}
// Usa SOLO filtros que existen en la web (lista en GUIA.md).
F.filters = (o) => base(o, (t, x) => {
  let s = BG.color(t, o.bgColor || '#EDE4D3', C.sage, C.rose);
  const py = lerp(1900, 150, eo(P(t, 0, .5)));
  let ph = `<rect x="-350" y="0" width="700" height="1260" rx="84" fill="${C.ink}"/><rect x="-326" y="24" width="652" height="1212" rx="64" fill="${C.bg}"/><rect x="-80" y="44" width="160" height="34" rx="17" fill="${C.ink}"/>`;
  ph += `<text x="-280" y="170" font-family="Nunito" font-weight="900" font-size="60" fill="${C.ink}">${o.title || 'Filtros'}</text>`;
  if (o.sub !== '') ph += `<text x="-280" y="225" font-family="Fraunces" font-style="italic" font-size="31" fill="${C.ter}">${o.sub || 'Busca por las personas, no por las paredes.'}</text>`;
  let gy = 300, tap = null;
  (o.groups || []).forEach((g, gi) => {
    const at = x.at(g.at != null ? g.at : .5 + gi * .6), pick = g.pick != null ? x.at(g.pick) : at + .5;
    const k = eo(P(t, at - .1, at + .3));
    const fs = 36, maxW = 570;
    // reparte los chips en filas
    let cx = 0, cy = 0; const pos = [];
    g.opts.forEach((op) => { const w = op.length * 20 + 50; if (cx + w > maxW) { cx = 0; cy += 76; } pos.push([cx, cy, w]); cx += w + 12; });
    const h = 70 + cy + 66;
    if (k > 0) {
      let gg = `<rect x="-300" y="-16" width="600" height="${h + 14}" rx="28" fill="${g.dark ? C.ink : '#fff'}"/><text x="-276" y="32" font-family="Inter" font-weight="600" font-size="25" letter-spacing="2.5" fill="${g.dark ? '#CFC6B8' : C.soft}">${g.t}</text>`;
      g.opts.forEach((op, j) => {
        const sel = (g.sel || []).includes(j) && t >= pick, [px, pyy, w] = pos[j];
        const bx = -276 + px, by = 56 + pyy;
        const fill = sel ? (g.dark ? C.rose : C.ink) : (g.dark ? 'none' : C.bg2), st = g.dark ? (sel ? C.rose : C.soft) : (sel ? C.ink : C.line), fc = sel ? (g.dark ? C.ink : '#fff') : (g.dark ? C.bg : C.ink);
        const sk = sel ? Math.min(1.12, pop(t, pick, .3)) : 1;
        gg += `<g ${T(bx + w / 2, by + 30, sk)}><rect x="${-w / 2}" y="-30" width="${w}" height="60" rx="30" fill="${fill}" stroke="${st}" stroke-width="3"/><text y="12" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="${fs}" fill="${fc}">${op}</text></g>`;
        if ((g.sel || []).includes(j) && t > pick - .35 && t < pick + .35) tap = { x: bx + w / 2, y: gy + by + 30, k: P(t, pick, pick + .35) };
      });
      ph += `<g transform="translate(${lerp(500, 0, k)},${gy})" opacity="${k}">${gg}</g>`;
    }
    gy += h + 34;
  });
  if (tap) ph += `<circle cx="${tap.x}" cy="${tap.y}" r="${30 + tap.k * 50}" fill="${C.ter}" opacity="${.45 * (1 - tap.k)}"/><g ${T(tap.x + 20, tap.y + 30, 1, -20)}><path d="M0,0 L0,90 Q0,120 30,120 L70,120 Q96,120 96,90 L96,40 Q96,20 76,20 L30,20 L30,-40 Q30,-60 15,-60 Q0,-60 0,-40 Z" fill="#F1C7A5" stroke="${C.ink}" stroke-width="6"/></g>`;
  if (o.count) {
    const ca = x.at(o.count.at != null ? o.count.at : 2), v = Math.round(lerp(o.count.from || 9, o.count.to || 3, eo(P(t, ca, ca + .6))));
    const bk = t >= ca ? Math.min(1.1, pop(t, ca, .35)) : 1;
    ph += `<g ${T(0, 1130, bk)}><rect x="-280" y="-52" width="560" height="104" rx="52" fill="${C.ter}"/><text y="16" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="46" fill="#fff">Ver ${v} ${v === 1 ? 'piso' : 'pisos'}</text></g>`;
  }
  s += `<g transform="translate(540,${py})">${ph}</g>`;
  (o.fx || []).forEach((f) => { s += fxDraw(f, t, x); });
  return s;
}, (o.groups || []).map((g, gi) => ({ at: g.pick != null ? g.pick : (g.at != null ? g.at : .5 + gi * .6), off: g.pick != null ? 0 : .5, k: 'tap' })).concat(o.count ? [{ at: o.count.at, k: 'ding' }] : []));

// Buscador + tarjetas de pisos con la gente que vive y su % contigo.
// {city:'Madrid', typeFrom, typeTo, cardsAt, pctAt, flats:[{name, price, ppl:[[who, pct], ...]}]}
F.search = (o) => base(o, (t, x) => {
  let s = `<rect width="${W}" height="${H}" fill="#E6DCCB"/><path d="M-50,900 C200,820 380,1100 620,980 S900,760 1150,860" stroke="#9FC3E8" stroke-width="70" fill="none"/>`;
  for (let i = 0; i < 9; i++) s += `<path d="M${-100 + i * 150},-50 L${-300 + i * 190},2000" stroke="#fff" stroke-width="${i % 3 ? 14 : 30}" opacity=".9"/>`;
  for (let i = 0; i < 12; i++) s += `<path d="M-50,${i * 180} L1150,${i * 180 + 160}" stroke="#fff" stroke-width="${i % 4 ? 14 : 28}" opacity=".9"/>`;
  s += `<ellipse cx="230" cy="420" rx="160" ry="110" fill="#B9C9A3"/><ellipse cx="850" cy="1450" rx="200" ry="130" fill="#B9C9A3"/>`;
  const tf = x.at(o.typeFrom != null ? o.typeFrom : .2), tt = x.at(o.typeTo != null ? o.typeTo : 1);
  [[260, 760], [610, 640], [830, 1060], [420, 1180]].forEach((p, i) => { const k = pop(t, tt + i * .08, .4); if (k > 0) s += icon('pin', p[0], p[1] - (1 - Math.min(k, 1)) * 200, 1.4 * Math.min(k, 1.15)); });
  const city = o.city || 'Tu ciudad';
  const typed = city.slice(0, Math.floor(cl((t - tf) / Math.max(.2, tt + .1 - tf)) * (city.length + .99)));
  s += `<g ${T(540, 250, pop(t, .05, .45))}><rect x="-440" y="-62" width="880" height="134" rx="67" fill="#000" opacity=".12"/><rect x="-440" y="-70" width="880" height="134" rx="67" fill="#fff"/>${icon('pin', -370, -6, .9)}<text x="-320" y="14" font-family="Nunito" font-weight="900" font-size="54" fill="${typed ? C.ink : '#A39A8D'}">${typed || 'Ciudad…'}</text><rect x="150" y="-48" width="260" height="90" rx="45" fill="${C.ter}"/><text x="280" y="12" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="42" fill="#fff">Buscar</text></g>`;
  const tc = x.at(o.cardsAt != null ? o.cardsAt : tt + .3), tp = x.at(o.pctAt != null ? o.pctAt : tc + .6);
  (o.flats || []).forEach((f, i) => {
    const k = eo(P(t, tc + i * .16, tc + i * .16 + .45)); if (k <= 0) return;
    const cy = 560 + i * 320;
    let c = `<rect x="-440" y="-120" width="880" height="256" rx="40" fill="#000" opacity=".14"/><rect x="-440" y="-130" width="880" height="256" rx="40" fill="#fff"/><svg x="-420" y="-110" width="250" height="216"><rect width="250" height="216" fill="${['#EBD9C0', '#DCE6D3', '#F1D9CF'][i % 3]}"/>${windowEl(130, 26, 90, 110)}<g transform="translate(0,20)">${sofa(100, 190, 150, [C.olive, C.ter, C.must][i % 3])}</g>${plant(26, 160, .45)}</svg><text x="-140" y="-56" font-family="Nunito" font-weight="900" font-size="44" fill="${C.ink}">${f.name}</text><text x="-140" y="-6" font-family="Fraunces" font-size="40" fill="${C.soft}">${f.price}<tspan font-family="Inter" font-size="26"> /mes</tspan></text>`;
    (f.tags || []).slice(0, 2).forEach((tg, j) => { c += `<rect x="${130 + j * 140}" y="-40" width="130" height="44" rx="22" fill="${C.bg2}"/><text x="${195 + j * 140}" y="-10" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="24" fill="${C.soft}">${tg}</text>`; });
    f.ppl.forEach(([p, v], j) => {
      const ax = -90 + j * 140, ay = 72;
      c += `<circle cx="${ax}" cy="${ay}" r="46" fill="${C.cream}"/><svg x="${ax - 46}" y="${ay - 46}" width="92" height="92" overflow="hidden"><g transform="translate(46,46)">${avatar(p, t, 0, 8, .3)}</g></svg>`;
      const a0 = tp + j * .12 + i * .1, vk = eo(P(t, a0, a0 + .7));
      if (vk > 0) { const col = v >= 80 ? C.olive : v >= 65 ? C.must : C.ter; c += `<g ${T(ax + 44, ay - 30, pop(t, a0, .35))}><rect x="-44" y="-26" width="96" height="52" rx="26" fill="${col}"/><text x="4" y="12" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="32" fill="#fff">${Math.round(v * vk)}%</text></g>`; }
    });
    s += `<g transform="translate(${lerp(1300, 540, k)},${cy})">${c}</g>`;
  });
  return s;
}, [{ at: o.typeTo != null ? o.typeTo : 1, k: 'pop' }, { at: o.cardsAt != null ? o.cardsAt : 1.3, k: 'whoosh' }, { at: o.pctAt != null ? o.pctAt : 1.9, k: 'ding' }]);

// Compatibilidad entre dos personas. {a: LUCIA, aName:'Lucía', b: TU, pct: 92, at(gauge), aChip:{text, at, bg}, chips:[{text, ic, at}], together: cue}
F.match = (o) => base(o, (t, x) => {
  const GY = 400;
  let s = `<rect width="${W}" height="${H}" fill="${C.bg}"/><circle cx="540" cy="${GY}" r="300" fill="${C.cream}"/>` + bubbles(t, 4, C.sage, 21);
  const g0 = x.at(o.at != null ? o.at : .2), pct = (o.pct || 90) / 100, gv = eo(P(t, g0, g0 + 1.1)) * pct, R = 185, a = gv * 2 * Math.PI;
  const ex = 540 + Math.sin(a) * R, ey = GY - Math.cos(a) * R, col = (o.pct || 90) >= 80 ? C.olive : (o.pct || 90) >= 65 ? C.must : C.ter;
  s += `<circle cx="540" cy="${GY}" r="${R}" fill="none" stroke="#fff" stroke-width="44"/>`;
  if (gv > 0) s += `<path d="M540,${GY - R} A${R},${R} 0 ${gv > .5 ? 1 : 0} 1 ${ex.toFixed(1)},${ey.toFixed(1)}" fill="none" stroke="${col}" stroke-width="44" stroke-linecap="round"/>`;
  s += `<text x="540" y="${GY + 50}" text-anchor="middle" font-family="Fraunces" font-weight="500" font-size="160" fill="${col}">${Math.round(gv * 100)}<tspan font-family="Nunito" font-weight="900" font-size="66">%</tspan></text>`;
  if (o.aName) s += `<text x="540" y="${GY + 112}" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="38" fill="${C.soft}" opacity="${P(t, g0, g0 + .4)}">con ${o.aName}</text>`;
  const tc = o.together != null ? x.at(o.together) : 1e9, happy = t > tc;
  const lk = Math.min(1, pop(t, 0, .45));
  s += person(with_(o.a || LUCIA, { x: 250, y: 1440, s: 1.05 * lk, mood: happy ? 'grin' : 'smile', pose: t > tc + .5 ? 'wave' : 'down' }), t);
  s += person(with_(o.b || TU, { x: 830, y: 1440, s: 1.05 * lk, mood: happy ? 'grin' : 'smile', flip: true, pose: t > tc + .5 ? 'up' : 'down' }), t);
  if (o.aChip) { const ek = pop(t, x.at(o.aChip.at), .4); if (ek > 0) s += chip(250, 860, o.aChip.text, { s: ek, fs: 38, bg: o.aChip.bg || '#7FA89C', fg: '#fff', w: Math.max(240, o.aChip.text.length * 24 + 60), h: 76 }); }
  const ck = P(t, tc, tc + .35), on = ck > 0;
  (o.chips || []).slice(0, 2).forEach((c, i) => {
    const y = 690 + i * 100, m = pop(t, x.at(c.at), .4);
    if (m > 0) s += chip(540, y, c.text, { s: m, ix: c.ic, w: 320, bg: on ? '#EEF1E6' : '#fff', stroke: on ? C.olive : 'none' });
    if (on) {
      s += `<path d="M380,${y} Q${300 - i * 30},${y + 40} 260,920" stroke="${C.olive}" stroke-width="7" fill="none" stroke-dasharray="14 12" opacity="${ck}"/><path d="M700,${y} Q${780 + i * 30},${y + 40} 820,920" stroke="${C.olive}" stroke-width="7" fill="none" stroke-dasharray="14 12" opacity="${ck}"/>`;
      s += icon('check', 380, y, .8 * pop(t, tc + .15 + i * .08, .3)) + icon('check', 700, y, .8 * pop(t, tc + .2 + i * .08, .3));
    }
  });
  if (o.together != null && t > tc + .3) s += FX.hearts(t, { x: 540, y: 1300 }, pop(t, tc + .3, .5), t - tc - .3);
  return s;
}, [{ at: o.at != null ? o.at : .2, k: 'whoosh' }].concat((o.chips || []).map((c) => ({ at: c.at, k: 'pop' }))).concat(o.together != null ? [{ at: o.together, k: 'ding' }] : []));

// Marca: la mascota aparece y se convierte en un edificio con gente en las ventanas.
// {mascotAt: cue, buildingAt: cue, facesAt: cue}
F.brand = (o) => base(o, (t, x) => {
  const tm = x.at(o.mascotAt != null ? o.mascotAt : .15), ta = o.buildingAt != null ? x.at(o.buildingAt) : 1e9;
  let s = BG.marca(t);
  const fl = P(t, 0, .35); if (fl < 1) s += `<circle cx="540" cy="860" r="${fl * 1400}" fill="#fff" opacity="${(1 - fl) * .8}"/>`;
  const mv = eio(P(t, ta, ta + .5)), mk = pop(t, tm, .5), bk = eo(P(t, ta, ta + .55));
  if (bk > 0) {
    let b = `<rect x="230" y="380" width="620" height="900" rx="26" fill="${C.bg}"/><path d="M200,400 L540,230 L880,400 Z" fill="${C.ink}"/><rect x="230" y="1180" width="620" height="100" fill="${C.cream}"/><rect x="480" y="1150" width="120" height="130" rx="60" fill="${C.ter}"/>`;
    const who = [LUCIA, ALVARO, MARTA, DANI, SARA, NOA, PABLO, TU, with_(ALVARO, { hair: 'curly', hc: '#7A4A2A', skin: '#F1C7A5' })];
    const tg = x.at(o.facesAt != null ? o.facesAt : ta + .5);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const i = r * 3 + c, wx = 300 + c * 180, wy = 450 + r * 230, k = pop(t, tg + i * .09, .4);
      b += `<rect x="${wx}" y="${wy}" width="140" height="170" rx="16" fill="${k > 0 ? '#FFE3A3' : '#3D4A5C'}"/>`;
      if (k > 0) b += `<svg x="${wx}" y="${wy}" width="140" height="170" overflow="hidden">${avatar(who[i], t, 70, 196 - 110 * k, .52)}</svg>`;
      b += `<rect x="${wx}" y="${wy}" width="140" height="170" rx="16" fill="none" stroke="${C.ink}" stroke-width="8"/>`;
    }
    s += `<g transform="translate(0,${lerp(1500, 0, bk)})">${b}</g>`;
  }
  if (mk > 0) {
    s += mascot(lerp(540, 150, mv), lerp(980, 1340, mv), lerp(1.7, .62, mv) * mk, t, x.env(t));
    if (mv < 1) s += `<g opacity="${1 - mv}" ${T(540, 1150, mk)}><text text-anchor="middle" font-family="Fraunces" font-weight="500" font-size="130" fill="#fff" letter-spacing="-3">Vive<tspan font-style="italic" font-weight="400" fill="${C.yel}">conmigo</tspan></text></g>`;
  }
  return s;
}, [{ at: o.mascotAt != null ? o.mascotAt : .15, k: 'ding' }]);

// Encuesta para comentarios: "¿De qué bando eres?" con dos botones grandes. {question, a:{label, icon}, b:{label, icon}, at}
F.poll = (o) => base(o, (t, x) => {
  let s = BG.color(t, o.bgColor || C.bg2);
  const at = x.at(o.at != null ? o.at : .1), qk = pop(t, at, .45);
  s += `<text ${T(540, 420, qk)} text-anchor="middle" font-family="Fraunces" font-weight="500" font-size="${o.qfs || 92}" fill="${C.ink}" letter-spacing="-2">${o.question || '¿Y tú, de qué bando eres?'}</text>`;
  const btn = (S, y, k, col) => k <= 0 ? '' : `<g ${T(540, y, k)}><rect x="-420" y="-110" width="840" height="220" rx="60" fill="#000" opacity=".12" transform="translate(0,12)"/><rect x="-420" y="-110" width="840" height="220" rx="60" fill="${col}"/><circle cx="-300" cy="0" r="72" fill="#fff"/>${icon(S.icon || 'heart', -300, 0, 1.15)}<text x="-190" y="${S.label.length > 14 ? 18 : 24}" font-family="Nunito" font-weight="900" font-size="${S.label.length > 14 ? 56 : 70}" fill="#fff">${S.label}</text></g>`;
  const aA = o.a.at != null ? x.at(o.a.at) : at + .35, aB = o.b.at != null ? x.at(o.b.at) : at + .6;
  s += btn(o.a, 720, pop(t, aA, .45), C.ter) + btn(o.b, 990, pop(t, aB, .45), C.olive);
  const ck = pop(t, o.commentAt != null ? x.at(o.commentAt) : aB + .5, .45);
  if (ck > 0) s += `<g ${T(540, 1230, ck)}><path d="M-70,-50 L70,-50 Q100,-50 100,-20 L100,30 Q100,60 70,60 L-10,60 L-50,95 L-45,60 L-70,60 Q-100,60 -100,30 L-100,-20 Q-100,-50 -70,-50 Z" fill="${C.ink}"/><circle cx="-40" cy="5" r="10" fill="#fff"/><circle cx="0" cy="5" r="10" fill="#fff"/><circle cx="40" cy="5" r="10" fill="#fff"/></g><text ${T(540, 1370, ck)} text-anchor="middle" font-family="Nunito" font-weight="900" font-size="56" fill="${C.ink}">${o.comment || '¡Comenta tu bando!'}</text>`;
  return s;
}, [{ at: o.at != null ? o.at : .1, k: 'pop' }]);

// Cierre con la mascota. {lines:[{text, at, italic}], gratis: cue|null, urlAt: cue, wave:true}
F.cta = (o) => base(Object.assign({ pad: 1.4, capY: 1560 }, o), (t, x) => {
  let s = BG.marca(t);
  const lines = o.lines || [];
  const up0 = lines.length ? x.at(lines[0].at) - .1 : 1e9, up = eio(P(t, up0, up0 + .5));
  const mk = pop(t, 0, .5);
  s += mascot(540, lerp(900, 640, up), lerp(1.7, 1.15, up) * mk, t, x.env(t), { wave: true });
  if (up < 1) s += `<g opacity="${1 - up}" ${T(540, 1100, mk)}><text text-anchor="middle" font-family="Fraunces" font-weight="500" font-size="130" fill="#fff" letter-spacing="-3">Vive<tspan font-style="italic" font-weight="400" fill="${C.yel}">conmigo</tspan></text></g>`;
  if (o.gratis != null) { const gk = pop(t, x.at(o.gratis), .45); if (gk > 0) s += `<g ${T(lerp(820, 830, up), lerp(380, 250, up), gk * lerp(1, .8, up), 12)}><circle r="120" fill="${C.yel}"/><circle r="104" fill="none" stroke="${C.ink}" stroke-width="5" stroke-dasharray="10 9"/><text y="22" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="58" fill="${C.ink}">GRATIS</text></g>`; }
  lines.forEach((l, i) => { const k = pop(t, x.at(l.at), .45); if (k > 0) s += `<text ${T(540, 900 + i * 150, k)} text-anchor="middle" font-family="Fraunces" ${l.italic ? 'font-style="italic" font-weight="400"' : 'font-weight="500"'} font-size="${l.fs || (l.italic ? 116 : 86)}" fill="${l.italic ? C.yel : '#fff'}" letter-spacing="-2">${l.text}</text>`; });
  const uk = pop(t, o.urlAt != null ? x.at(o.urlAt) : 1e9, .45);
  if (uk > 0) s += `<g ${T(540, 1290, uk)}><rect x="-330" y="-70" width="660" height="140" rx="70" fill="${C.ink}"/><text y="22" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="62" fill="#fff">vive-conmigo.es</text></g>`;
  return s;
}, [{ at: 0, k: 'ding' }].concat(o.urlAt != null ? [{ at: o.urlAt, k: 'pop' }] : []));

// ═════════════════════════ LÍNEA DE TIEMPO, SUBTÍTULOS Y RENDER ═════════════════════════
const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ%]/g, '');
const VC = {
  start(SCENES) {
    const TIM = window.TIMING || {};
    let acc = 0;
    window.MISSING = [];
    SCENES.forEach((sc) => {
      const tm = TIM[sc.id] || { dur: 2, words: [], env: [] };
      if (!TIM[sc.id]) window.MISSING.push('sin voz para la escena ' + sc.id);
      sc.voAt = sc.voAt != null ? sc.voAt : .3;
      sc.dur = +(sc.voAt + tm.dur + (sc.pad != null ? sc.pad : .45)).toFixed(3);
      sc.start = acc; acc += sc.dur;
      sc.words = tm.words.map((w) => ({ w: w.w, t: w.t + sc.voAt, d: w.d }));
      sc.env = tm.env || [];
      const find = (word, n = 1) => {
        let c = 0; for (const x of sc.words) if (x.w === word && ++c === n) return x.t;
        c = 0; const nw = norm(word); for (const x of sc.words) if (norm(x.w) === nw && ++c === n) return x.t;
        window.MISSING.push(`palabra "${word}" (${n}) no está en la voz de ${sc.id}`); return 0;
      };
      sc.ctx = {
        dur: sc.dur,
        w: find,
        at: (c, off = 0) => {
          if (c == null) return off;
          if (typeof c === 'number') return c + off;
          if (typeof c === 'string') return find(c) + off;
          if (Array.isArray(c)) return find(c[0], c[1] || 1) + (c[2] || 0) + off;
          if (typeof c === 'object') return find(c.w, c.n || 1) + (c.off || 0) + off;
          return off;
        },
        env: (t) => { const i = Math.floor((t - sc.voAt) * 30); return i >= 0 && i < sc.env.length ? sc.env[i] : 0; },
      };
    });
    window.DURATION = acc;
    window.SCENE_TIMES = SCENES.map((sc) => ({ id: sc.id, start: +sc.start.toFixed(2), end: +(sc.start + sc.dur).toFixed(2) }));
    window.VO = SCENES.map((sc) => ({ id: sc.id, at: +(sc.start + sc.voAt).toFixed(3) }));
    window.SFX = [];
    SCENES.forEach((sc, i) => {
      if (i > 0) window.SFX.push({ t: sc.start, k: 'whoosh', v: .5 });
      (sc.sfx || []).forEach((e) => {
        if (Array.isArray(e)) { // formato antiguo ['w', palabra, (n,) desfase, tipo]
          let word = e[1], n = 1, off, k;
          if (e.length === 5) { n = e[2]; off = e[3]; k = e[4]; } else { off = e[2]; k = e[3]; }
          window.SFX.push({ t: +(sc.start + sc.ctx.w(word, n) + off).toFixed(3), k });
        } else window.SFX.push({ t: +(sc.start + sc.ctx.at(e.at, e.off || 0)).toFixed(3), k: e.k, v: e.v });
      });
    });
    // subtítulos: grupos de hasta 3 palabras / 15 letras, cortando en pausas y al empezar frase
    const buildCaps = (sc) => {
      let ws = sc.words.slice();
      (sc.merge || []).forEach(([a, b, txt]) => {
        const i = ws.findIndex((w) => norm(w.w) === norm(a)), j = ws.findIndex((w, k) => k >= i && norm(w.w) === norm(b));
        if (i >= 0 && j >= i) ws.splice(i, j - i + 1, { w: txt, t: ws[i].t, d: ws[j].t + ws[j].d - ws[i].t });
      });
      const until = sc.capUntil ? sc.ctx.at(sc.capUntil) : 1e9;
      ws = ws.filter((w) => w.t < until - .01);
      const groups = []; let g = [];
      ws.forEach((w, i) => {
        const prev = ws[i - 1], gap = prev ? w.t - (prev.t + prev.d) : 0;
        const len = g.reduce((a, x) => a + x.w.length + 1, 0) + w.w.length;
        const cap = (z) => /^[A-ZÁÉÍÓÚÑ¿¡]/.test(z || '');
        const sentence = cap(w.w) && i > 0 && !cap(ws[i - 1].w);
        if (g.length && (g.length >= 3 || len > 15 || gap > .25 || sentence)) { groups.push(g); g = []; }
        g.push(w);
      });
      if (g.length) groups.push(g);
      return groups.map((gr, i) => ({ words: gr, a: gr[0].t, b: groups[i + 1] ? Math.min(groups[i + 1][0].t, gr[gr.length - 1].t + gr[gr.length - 1].d + .5) : gr[gr.length - 1].t + gr[gr.length - 1].d + .45 }));
    };
    SCENES.forEach((sc) => { sc.caps = sc.noCaps ? [] : buildCaps(sc); });

    const stage = document.getElementById('stage'), cap = document.getElementById('cap');
    const drawScene = (sc, lt) => sc.draw(lt, sc.ctx);
    window.render = (t) => {
      let i = SCENES.findIndex((sc) => t < sc.start + sc.dur); if (i < 0) i = SCENES.length - 1;
      const sc = SCENES[i], lt = t - sc.start;
      let svg = '';
      const tr = .3;
      if (i > 0 && lt < tr) {
        const pv = SCENES[i - 1], k = eio(lt / tr);
        svg += `<g>${drawScene(pv, pv.dur - .001 + lt)}</g>`;
        svg += `<g opacity="${k.toFixed(3)}" transform="translate(540,960) scale(${(1.08 - .08 * k).toFixed(4)}) translate(-540,-960)">${drawScene(sc, lt)}</g>`;
      } else svg = drawScene(sc, lt);
      stage.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${svg}</svg>`;
      const g = sc.caps.find((c) => lt >= c.a - .02 && lt < c.b);
      if (!g) { cap.innerHTML = ''; return; }
      cap.style.top = (sc.capY || 1500) + 'px';
      cap.innerHTML = g.words.map((w) => {
        const on = lt >= w.t - .03, cur = on && lt < w.t + Math.max(w.d, .18) + .05;
        const k = cur ? back(P(lt, w.t - .03, w.t + .17)) : 1, gin = back(P(lt, g.a - .02, g.a + .16));
        return `<span class="${cur ? 'on' : ''}" style="transform:scale(${((cur ? .85 + .25 * Math.min(k, 1.15) : 1) * (.7 + .3 * Math.min(gin, 1.1))).toFixed(3)})">${w.w}</span>`;
      }).join(' ');
    };
  },
};
