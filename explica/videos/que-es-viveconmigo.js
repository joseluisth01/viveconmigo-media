// Vídeo explicativo del 04/12/2026 (escenas dibujadas a mano con las piezas de lib.js)
const SCENES = [
{ id:'hook', voAt:.15, capY:1500, sfx:[['w','idea',-.1,'whoosh'],['w','de',0,'pop'],['w','con',0,'pop'],['w','quién',0,'pop']],
  draw(t, x) {
    const tO = x.w('idea') - .12, door = eio(P(t, tO, tO + .45));
    const cam = lerp(1, 1.12, eio(P(t, 0, 3.6)));
    let s = room('#F2EDE4', '#D7C3A6', { wall2:'#E6D8C2', fy:1250 });
    s += `<rect x="0" y="420" width="${W}" height="16" fill="#fff" opacity=".5"/>`;
    s += `<path d="M300,0 L300,170" stroke="${C.ink}" stroke-width="6"/><path d="M230,170 L370,170 L340,240 L260,240 Z" fill="${C.must}"/><ellipse cx="300" cy="250" rx="70" ry="16" fill="#FFF1C9" opacity=".8"/>`;
    // puerta
    s += `<rect x="540" y="520" width="380" height="740" rx="10" fill="#7E3A24"/>`;
    s += `<rect x="560" y="540" width="340" height="720" fill="#2A221C"/>`;
    // dentro: siluetas con ?
    const sil = (cx, at, i) => { const k = pop(t, at, .4); if (k <= 0) return ''; return `<g ${T(cx, 1262, .62 * k)}><path d="M-66,-10 L-66,-176 C-66,-214 -40,-224 0,-224 C40,-224 66,-214 66,-176 L66,-10 Z" fill="#4A4239"/><circle cy="-305" r="96" fill="#4A4239"/>
      <text y="-262" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="150" fill="${C.yel}">?</text></g>`; };
    s += `<rect x="560" y="540" width="340" height="720" fill="#FFE3A3" opacity="${(door * .25).toFixed(2)}"/>`;
    s += sil(640, x.w('de'), 0) + sil(820, x.w('quién'), 2) + sil(730, x.w('con'), 1);
    // hoja de la puerta (gira sobre la bisagra derecha)
    const sx = 1 - door * .82;
    s += `<g transform="translate(900,540) scale(${-sx.toFixed(3)},1)"><rect x="0" y="0" width="340" height="720" fill="${C.ter}"/>
      <rect x="40" y="50" width="260" height="250" rx="10" fill="none" stroke="${C.terD}" stroke-width="12"/><rect x="40" y="350" width="260" height="310" rx="10" fill="none" stroke="${C.terD}" stroke-width="12"/>
      <circle cx="290" cy="380" r="18" fill="${C.must}"/></g>`;
    s += `<g opacity="${(1 - door).toFixed(2)}"><circle cx="730" cy="470" r="50" fill="${C.must}"/><text x="730" y="488" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="46" fill="${C.ink}">3ºB</text></g>`;
    s += plant(130, 1170, .9);
    // tú, entrando con la maleta
    const wx = lerp(-260, 300, eo(P(t, 0, 1.25))), walking = t < 1.25;
    const mood = t > tO + .2 ? 'wow' : 'smile';
    s += person(with_(TU, { x: wx, y: 1300, s: 1.15, pose: 'case', walk: walking, mood, look: t > 1.3 ? 1 : 0 }), t);
    // interrogantes
    const qa = x.w('ni');
    for (let i = 0; i < 3; i++) { const k = pop(t, qa + i * .14, .45); if (k > 0) s += `<text ${T(wx - 90 + i * 90, 760 - i * 40 + Math.sin(t * 5 + i) * 12, k, (i - 1) * 14)} text-anchor="middle" font-family="Nunito" font-weight="900" font-size="120" fill="${C.ter}" stroke="#fff" stroke-width="10" paint-order="stroke">?</text>`; }
    // título arriba
    const tk = pop(t, .05, .5);
    s += `<g ${T(540, 250, tk)}><rect x="-400" y="-62" width="800" height="124" rx="62" fill="${C.ink}"/><text y="18" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="54" fill="#fff">¿Qué es <tspan fill="${C.yel}">Viveconmigo</tspan>?</text></g>`;
    return `<g transform="translate(540,900) scale(${cam.toFixed(4)}) translate(-540,-900)">${s}</g>`;
  } },

{ id:'problema', capY:1480, sfx:[['w','Que',-.2,'whoosh'],['w','O',-.2,'whoosh'],['w','fiesta',0,'pop'],['w','pagar',0,'pop']],
  draw(t, x) {
    const k1 = x.w('Que') - .2, k2 = x.w('O') - .2;
    const pan = eio(P(t, k1, k1 + .35)) + eio(P(t, k2, k2 + .35));
    const ox = -pan * W;
    // A: fuma dentro
    const A = (lt) => {
      let s = room('#E9DCC6', '#CDB79A', { wall2:'#DECCB1', fy:1230 });
      s += windowEl(90, 380, 300, 340);
      s += sofa(560, 1230, 560, C.olive);
      s += person(with_(PABLO, { x: 640, y: 1290, s: 1.15, pose: 'hold', prop: 'cig', mood: 'smile' }), lt);
      // humo que llena la sala
      let sm = '';
      const n = Math.min(26, Math.floor(lt * 9));
      for (let i = 0; i < n; i++) { const age = lt - i / 9, r = 40 + age * 70 + rnd(i) * 30; sm += `<circle cx="${760 - age * 120 * (rnd(i + 3) - .3) + Math.sin(age * 2 + i) * 40}" cy="${860 - age * 150 + rnd(i + 9) * 120}" r="${r}" fill="#D8D2C8" opacity="${cl(.55 - age * .12, 0, .55)}"/>`; }
      s += sm;
      s += person(with_(TU, { x: 210, y: 1340, s: 1.15, mood: 'cough', flip: true }), lt);
      const ck = pop(lt, .55, .3); if (ck > 0) s += `<text ${T(300, 760, ck, -10)} font-family="Nunito" font-weight="900" font-size="76" fill="${C.ink}" stroke="#fff" stroke-width="10" paint-order="stroke">¡cof!</text>`;
      return s;
    };
    // B: fiesta un martes a las 3
    const B = (lt) => {
      let s = `<defs><radialGradient id="disco" cx=".5" cy=".2" r=".9"><stop offset="0" stop-color="#5B3E7A"/><stop offset="1" stop-color="#1E1530"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#disco)"/><rect y="1230" width="${W}" height="${H - 1230}" fill="#2A2040"/>`;
      const cols = ['#FF6B9A', '#FFD45C', '#6BD3FF', '#9BFF8A', '#C78BFF'];
      for (let i = 0; i < 7; i++) { const a = lt * 70 + i * 52; s += `<path d="M540,330 L${540 + Math.cos(a * Math.PI / 180) * 1400},${330 + Math.abs(Math.sin(a * Math.PI / 180)) * 1700} L${540 + Math.cos((a + 9) * Math.PI / 180) * 1400},${330 + Math.abs(Math.sin((a + 9) * Math.PI / 180)) * 1700} Z" fill="${cols[i % 5]}" opacity=".18"/>`; }
      s += `<path d="M540,0 L540,250" stroke="#999" stroke-width="5"/><circle cx="540" cy="330" r="86" fill="#C9C9D6"/>`;
      for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (i * i + j * j < 12) s += `<rect x="${540 + i * 24 - 10}" y="${330 + j * 24 - 10}" width="20" height="20" fill="${(i + j + Math.floor(lt * 8)) % 3 ? '#fff' : '#8A8AA0'}" opacity=".8"/>`;
      // reloj 3:00 y calendario martes
      const spin = P(lt, 0, .8), hh = lerp(-720, 90, eo(spin)), mm = lerp(-2880, 0, eo(spin));
      s += `<g ${T(180, 560)}><circle r="104" fill="#fff"/><circle r="104" fill="none" stroke="${C.ink}" stroke-width="12"/>${[0,1,2,3,4,5,6,7,8,9,10,11].map(i => `<circle cx="${Math.cos(i * Math.PI / 6) * 80}" cy="${Math.sin(i * Math.PI / 6) * 80}" r="6" fill="${C.ink}"/>`).join('')}
        <path d="M0,0 L0,-58" stroke="${C.ink}" stroke-width="12" stroke-linecap="round" transform="rotate(${hh})"/><path d="M0,0 L0,-82" stroke="${C.ter}" stroke-width="8" stroke-linecap="round" transform="rotate(${mm})"/><circle r="10" fill="${C.ink}"/></g>`;
      s += `<g ${T(890, 560, 1, 6)}><rect x="-110" y="-120" width="220" height="230" rx="18" fill="#fff"/><rect x="-110" y="-120" width="220" height="70" rx="18" fill="${C.ter}"/><rect x="-110" y="-70" width="220" height="20" fill="${C.ter}"/>
        <text y="-72" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="40" fill="#fff">MARTES</text><text y="72" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="84" fill="${C.ink}">3:00</text></g>`;
      s += person(with_(ALVARO, { x: 420, y: 1290, s: 1, dance: true, hat: 'party', mood: 'grin' }), lt);
      s += person(with_(SARA, { x: 690, y: 1300, s: 1, dance: true, hat: 'party', mood: 'grin', seed: 2.3 }), lt);
      s += person(with_(DANI, { x: 880, y: 1330, s: .95, dance: true, pose: 'hold', prop: 'drink', mood: 'grin', seed: 4.1 }), lt);
      for (let i = 0; i < 6; i++) { const ph = (lt * .6 + i / 6) % 1; s += icon('note', 120 + rnd(i) * 840, 1150 - ph * 700, 1.1, Math.sin(lt * 6 + i) * 20).replace(C.ink, cols[i % 5]).replace(C.ink, cols[i % 5]).replace(C.ink, cols[i % 5]); }
      s += person(with_(TU, { x: 150, y: 1420, s: 1.05, hat: 'mask', mood: 'angry', shirt: C.sage, pants: '#7E8F72' }), lt);
      return s;
    };
    // C: la pareja vive sin pagar
    const Cc = (lt) => {
      let s = room('#F2EDE4', '#D7C3A6', { wall2:'#E8DCC9', fy:1230 });
      s += windowEl(700, 360, 280, 330);
      const wx = lerp(-200, 330, eo(P(lt, 0, .9)));
      s += person(with_(DANI, { x: wx - 120, y: 1300, s: 1, pose: 'hold', prop: 'box', walk: lt < .9, mood: 'grin' }), lt);
      s += person(with_(NOA, { x: wx + 60, y: 1310, s: 1, walk: lt < .9, mood: 'smile' }), lt);
      const hk = pop(lt, .8, .4); if (hk > 0) s += icon('heart', wx - 30, 760 + Math.sin(lt * 4) * 10, 1.6 * hk);
      // tarjeta de gastos
      const gk = pop(lt, x.w('viviendo') - x.w('O') + .1, .45);
      if (gk > 0) {
        let g = `<rect x="-210" y="-200" width="420" height="420" rx="34" fill="#fff"/><rect x="-210" y="-200" width="420" height="420" rx="34" fill="none" stroke="${C.line}" stroke-width="4"/>
          <text x="-170" y="-140" font-family="Nunito" font-weight="900" font-size="46" fill="${C.ink}">Viven 4</text><text x="-170" y="56" font-family="Nunito" font-weight="900" font-size="46" fill="${C.ter}">Pagan 3</text>`;
        for (let i = 0; i < 4; i++) g += avatar([TU, ALVARO, DANI, NOA][i], lt, -140 + i * 92, -72, .4);
        const pk = P(lt, x.w('pagar') - x.w('O'), x.w('pagar') - x.w('O') + .3);
        for (let i = 0; i < 4; i++) g += i < 3 ? avatar([TU, ALVARO, DANI][i], lt, -140 + i * 92, 122, .4) : `<g opacity="${pk}">${avatar(NOA, lt, 136, 122, .4)}<path d="M100,84 L172,156 M172,84 L100,156" stroke="${C.ter}" stroke-width="12" stroke-linecap="round"/></g>`;
        s += `<g ${T(800, 960, gk, 4)}>${g}</g>`;
      }
      return s;
    };
    const lt1 = Math.max(0, t - k1), lt2 = Math.max(0, t - k2);
    let s = `<g transform="translate(${ox},0)">`;
    if (pan < 1) s += `<g>${A(t)}</g>`;
    if (pan > 0 && pan < 2) s += `<g transform="translate(${W},0)"><svg width="${W}" height="${H}" overflow="hidden">${B(lt1)}</svg></g>`;
    if (pan > 1) s += `<g transform="translate(${2 * W},0)">${Cc(lt2)}</g>`;
    return s + '</g>';
  } },

{ id:'marca', capY:1500, sfx:[['w','Viveconmigo',-.2,'ding'],['w','gente',0,'pop'],['w','vive',0,'pop']],
  draw(t, x) {
    const tm = x.w('Viveconmigo') - .22, ta = x.w('Aquí') - .1;
    let s = `<defs><radialGradient id="tg" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#D9714F"/><stop offset="1" stop-color="${C.terD}"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#tg)"/>`;
    for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7 + t * .15; s += `<path d="M540,860 L${540 + Math.cos(a) * 1600},${860 + Math.sin(a) * 1600} L${540 + Math.cos(a + .12) * 1600},${860 + Math.sin(a + .12) * 1600} Z" fill="#fff" opacity=".05"/>`; }
    const fl = P(t, 0, .35); if (fl < 1) s += `<circle cx="540" cy="860" r="${fl * 1400}" fill="#fff" opacity="${(1 - fl) * .8}"/>`;
    const mv = eio(P(t, ta, ta + .5));
    const mk = pop(t, tm, .5);
    // edificio con ventanas que se llenan de gente
    const bk = eo(P(t, ta, ta + .55));
    if (bk > 0) {
      const by = lerp(1500, 0, bk);
      let b = `<rect x="230" y="380" width="620" height="900" rx="26" fill="${C.bg}"/><path d="M200,400 L540,230 L880,400 Z" fill="${C.ink}"/><rect x="230" y="1180" width="620" height="100" fill="${C.cream}"/><rect x="480" y="1150" width="120" height="130" rx="60" fill="${C.ter}"/>`;
      const who = [LUCIA, ALVARO, MARTA, DANI, SARA, NOA, PABLO, TU, with_(ALVARO, { hair: 'curly', hc: '#7A4A2A', skin: '#F1C7A5' })];
      const tg = x.w('gente');
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        const i = r * 3 + c, wx = 300 + c * 180, wy = 450 + r * 230;
        const k = pop(t, tg + i * .09, .4);
        b += `<rect x="${wx}" y="${wy}" width="140" height="170" rx="16" fill="${k > 0 ? '#FFE3A3' : '#3D4A5C'}"/>`;
        if (k > 0) b += `<svg x="${wx}" y="${wy}" width="140" height="170" overflow="hidden">${avatar(who[i], t, 70, 196 - 110 * k, .52)}</svg>`;
        b += `<rect x="${wx}" y="${wy}" width="140" height="170" rx="16" fill="none" stroke="${C.ink}" stroke-width="8"/>`;
      }
      s += `<g transform="translate(0,${by})">${b}</g>`;
    }
    if (mk > 0) {
      const mx = lerp(540, 150, mv), my = lerp(980, 1340, mv), ms = lerp(1.7, .62, mv) * mk;
      s += mascot(mx, my, ms, t, x.env(t));
      const wo = 1 - mv;
      if (wo > 0) s += `<g opacity="${wo}" ${T(540, 1150, mk)}><text text-anchor="middle" font-family="Fraunces" font-weight="500" font-size="130" fill="#fff" letter-spacing="-3">Vive<tspan font-style="italic" font-weight="400" fill="${C.yel}">conmigo</tspan></text></g>`;
    }
    return s;
  } },

{ id:'perfil', capY:1520, sfx:[['w','si',.25,'tap'],['w','levantas',.25,'tap'],['w','estudias',.2,'tap'],['w','mascota',.15,'tap'],['w','mascota',.3,'pop']],
  draw(t, x) {
    let s = `<rect width="${W}" height="${H}" fill="${C.bg2}"/>` + bubbles(t, 7, C.rose, 3) + bubbles(t, 5, C.sage, 9);
    const py = lerp(1900, 170, eo(P(t, 0, .55)));
    // teléfono
    let ph = `<rect x="-330" y="0" width="660" height="1220" rx="80" fill="${C.ink}"/><rect x="-306" y="24" width="612" height="1172" rx="60" fill="${C.bg}"/><rect x="-80" y="44" width="160" height="34" rx="17" fill="${C.ink}"/>`;
    const ak = pop(t, .35, .45);
    if (ak > 0) ph += `<circle cx="0" cy="200" r="${86 * ak}" fill="${C.cream}"/>` + `<svg x="-86" y="114" width="172" height="172" overflow="hidden"><g transform="translate(86,86)"><circle r="86" fill="${C.cream}"/>${avatar(TU, t, 0, 14 + (1 - ak) * 200, .58)}</g></svg>`;
    const hk = P(t, .5, .9);
    ph += `<g opacity="${hk}"><text y="350" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="62" fill="${C.ink}">Tu perfil</text><text y="408" text-anchor="middle" font-family="Fraunces" font-style="italic" font-size="50" fill="${C.ter}">de convivencia</text></g>`;
    const rows = [
      { at: x.w('si'), pick: x.w('fumas') + .25, ic: 'nocig', label: '¿Fumas?', opts: ['Sí', 'No'], sel: 1 },
      { at: x.w('qué'), pick: x.w('levantas') + .25, ic: 'sun', label: 'Me levanto', opts: ['Pronto', 'Tarde'], sel: 0 },
      { at: x.w('si', 2), pick: x.w('estudias') + .2, ic: 'book', label: 'Hago', opts: ['Estudio', 'Trabajo'], sel: 0 },
      { at: x.w('y'), pick: x.w('mascota') + .15, ic: 'paw', label: 'Mascota', opts: ['Sí', 'No'], sel: 0 },
    ];
    let tap = null;
    rows.forEach((r, i) => {
      const k = eo(P(t, r.at - .1, r.at + .3)); if (k <= 0) return;
      const ry = 500 + i * 170, on = t >= r.pick;
      let row = `<rect x="-276" y="-74" width="552" height="148" rx="36" fill="#fff"/><rect x="-276" y="-74" width="552" height="148" rx="36" fill="none" stroke="${on ? C.olive : C.line}" stroke-width="6"/>
        <circle cx="-200" cy="0" r="52" fill="${C.cream}"/>${icon(r.ic, -200, 0, 1)}
        <text x="-128" y="-16" font-family="Nunito" font-weight="900" font-size="42" fill="${C.ink}">${r.label}</text>`;
      let cx = -128; const pos = [];
      r.opts.forEach((o, j) => { const sel = on && j === r.sel, w = o.length * 21 + 46; pos.push([cx, w]); row += `<rect x="${cx}" y="8" width="${w}" height="54" rx="27" fill="${sel ? C.ink : C.bg2}"/><text x="${cx + w / 2}" y="45" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="32" fill="${sel ? '#fff' : C.soft}">${o}</text>`; cx += w + 14; });
      if (on) row += icon('check', 226, -30, .7 * pop(t, r.pick, .35));
      ph += `<g transform="translate(${lerp(500, 0, k)},${ry})" opacity="${k}">${row}</g>`;
      if (t > r.pick - .35 && t < r.pick + .35) { const [px, pw] = pos[r.sel]; tap = { x: px + pw / 2, y: ry + 35, k: P(t, r.pick, r.pick + .35) }; }
    });
    if (tap) ph += `<circle cx="${tap.x}" cy="${tap.y}" r="${30 + tap.k * 50}" fill="${C.ter}" opacity="${.45 * (1 - tap.k)}"/><g ${T(tap.x + 20, tap.y + 30, 1, -20)}><path d="M0,0 L0,90 Q0,120 30,120 L70,120 Q96,120 96,90 L96,40 Q96,20 76,20 L30,20 L30,-40 Q30,-60 15,-60 Q0,-60 0,-40 Z" fill="#F1C7A5" stroke="${C.ink}" stroke-width="6"/></g>`;
    s += `<g transform="translate(540,${py})">${ph}</g>`;
    // el perro aparece
    const dk = pop(t, x.w('mascota') + .3, .45);
    if (dk > 0) s += dog(880, 1430, .95 * dk, t);
    return s;
  } },

{ id:'buscar', capY:1520, sfx:[['w','ciudad',.1,'pop'],['w','cada',-.1,'whoosh'],['w','encajas',0,'ding']],
  draw(t, x) {
    let s = `<rect width="${W}" height="${H}" fill="#E6DCCB"/>`;
    // mapa
    s += `<path d="M-50,900 C200,820 380,1100 620,980 S900,760 1150,860" stroke="#9FC3E8" stroke-width="70" fill="none"/>`;
    for (let i = 0; i < 9; i++) s += `<path d="M${-100 + i * 150},-50 L${-300 + i * 190},2000" stroke="#fff" stroke-width="${i % 3 ? 14 : 30}" opacity=".9"/>`;
    for (let i = 0; i < 12; i++) s += `<path d="M-50,${i * 180} L1150,${i * 180 + 160}" stroke="#fff" stroke-width="${i % 4 ? 14 : 28}" opacity=".9"/>`;
    s += `<ellipse cx="230" cy="420" rx="160" ry="110" fill="#B9C9A3"/><ellipse cx="850" cy="1450" rx="200" ry="130" fill="#B9C9A3"/>`;
    // pins
    const pk = x.w('ciudad');
    [[260, 760], [610, 640], [830, 1060], [420, 1180]].forEach((p, i) => { const k = pop(t, pk + i * .08, .4); if (k > 0) s += icon('pin', p[0], p[1] - (1 - Math.min(k, 1)) * 200, 1.4 * Math.min(k, 1.15)); });
    // buscador
    const typed = 'Madrid'.slice(0, Math.floor(cl((t - x.w('buscas')) / (x.w('ciudad') + .1 - x.w('buscas'))) * 6.99));
    s += `<g ${T(540, 250, pop(t, .05, .45))}><rect x="-440" y="-62" width="880" height="134" rx="67" fill="#000" opacity=".12"/><rect x="-440" y="-70" width="880" height="134" rx="67" fill="#fff"/>${icon('pin', -370, -6, .9)}
      <text x="-320" y="14" font-family="Nunito" font-weight="900" font-size="54" fill="${typed ? C.ink : '#A39A8D'}">${typed || 'Ciudad…'}${typed && Math.floor(t * 3) % 2 ? '|' : ''}</text>
      <rect x="150" y="-48" width="260" height="90" rx="45" fill="${C.ter}"/><text x="280" y="12" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="42" fill="#fff">Buscar</text></g>`;
    // tarjetas de pisos con la gente y su %
    const tc = x.w('cada') - .15, tp = x.w('cuánto');
    const flats = [
      { name: 'Piso en Malasaña', price: '520 €', ppl: [[LUCIA, 92], [ALVARO, 78]] },
      { name: 'Piso en Lavapiés', price: '430 €', ppl: [[MARTA, 85], [DANI, 64], [SARA, 71]] },
      { name: 'Piso en Chamberí', price: '560 €', ppl: [[NOA, 88], [PABLO, 59]] },
    ];
    flats.forEach((f, i) => {
      const k = eo(P(t, tc + i * .16, tc + i * .16 + .45)); if (k <= 0) return;
      const cy = 560 + i * 320;
      let c = `<rect x="-440" y="-120" width="880" height="256" rx="40" fill="#000" opacity=".14"/><rect x="-440" y="-130" width="880" height="256" rx="40" fill="#fff"/>
        <svg x="-420" y="-110" width="250" height="216"><rect width="250" height="216" fill="${['#EBD9C0', '#DCE6D3', '#F1D9CF'][i]}"/>${windowEl(130, 26, 90, 110)}<g transform="translate(0,20)">${sofa(100, 190, 150, [C.olive, C.ter, C.must][i])}</g>${plant(26, 160, .45)}</svg>
        <text x="-140" y="-56" font-family="Nunito" font-weight="900" font-size="44" fill="${C.ink}">${f.name}</text>
        <text x="-140" y="-6" font-family="Fraunces" font-size="40" fill="${C.soft}">${f.price}<tspan font-family="Inter" font-size="26"> /mes</tspan></text>`;
      f.ppl.forEach(([p, v], j) => {
        const ax = -90 + j * 140, ay = 72;
        c += `<circle cx="${ax}" cy="${ay}" r="46" fill="${C.cream}"/><svg x="${ax - 46}" y="${ay - 46}" width="92" height="92" overflow="hidden"><g transform="translate(46,46)">${avatar(p, t, 0, 8, .3)}</g></svg>`;
        const vk = eo(P(t, tp + j * .12 + i * .1, tp + j * .12 + i * .1 + .7));
        if (vk > 0) { const col = v >= 80 ? C.olive : v >= 65 ? C.must : C.ter; c += `<g ${T(ax + 44, ay - 30, pop(t, tp + j * .12 + i * .1, .35))}><rect x="-44" y="-26" width="96" height="52" rx="26" fill="${col}"/><text x="4" y="12" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="32" fill="#fff">${Math.round(v * vk)}%</text></g>`; }
      });
      s += `<g transform="translate(${lerp(1300, 540, k)},${cy})">${c}</g>`;
    });
    return s;
  } },

{ id:'match', capY:1530, merge:[['noventa', 'ciento', '92%']], sfx:[['w','noventa',0,'whoosh'],['w','ciento',.25,'ding'],['w','Enfermera',0,'pop'],['w','madruga',0,'pop'],['w','fuma',0,'pop'],['w','tú',0,'ding']],
  draw(t, x) {
    const GY = 400;
    let s = `<rect width="${W}" height="${H}" fill="${C.bg}"/><circle cx="540" cy="${GY}" r="300" fill="${C.cream}"/>` + bubbles(t, 4, C.sage, 21);
    // gauge
    const g0 = x.w('noventa'), gv = eo(P(t, g0, g0 + 1.1)) * .92, R = 185, a = gv * 2 * Math.PI;
    const ex = 540 + Math.sin(a) * R, ey = GY - Math.cos(a) * R;
    s += `<circle cx="540" cy="${GY}" r="${R}" fill="none" stroke="#fff" stroke-width="44"/>`;
    if (gv > 0) s += `<path d="M540,${GY - R} A${R},${R} 0 ${gv > .5 ? 1 : 0} 1 ${ex.toFixed(1)},${ey.toFixed(1)}" fill="none" stroke="${C.olive}" stroke-width="44" stroke-linecap="round"/>`;
    s += `<text x="540" y="${GY + 50}" text-anchor="middle" font-family="Fraunces" font-weight="500" font-size="160" fill="${C.olive}">${Math.round(gv * 100)}<tspan font-family="Nunito" font-weight="900" font-size="66">%</tspan></text>`;
    s += `<text x="540" y="${GY + 112}" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="38" fill="${C.soft}" opacity="${P(t, g0, g0 + .4)}">con Lucía</text>`;
    // personajes
    const tc = x.w('Como'), tt = x.w('tú');
    const happy = t > tc;
    const lk = Math.min(1, pop(t, 0, .45));
    s += person(with_(LUCIA, { x: 250, y: 1440, s: 1.05 * lk, mood: happy ? 'grin' : 'smile', pose: t > tt ? 'wave' : 'down' }), t);
    s += person(with_(TU, { x: 830, y: 1440, s: 1.05 * lk, mood: happy ? 'grin' : 'smile', flip: true, pose: t > tt ? 'up' : 'down' }), t);
    // chips
    const ek = pop(t, x.w('Enfermera'), .4);
    if (ek > 0) s += chip(250, 860, 'Enfermera', { s: ek, fs: 38, bg: '#7FA89C', fg: '#fff', w: 270, h: 76 });
    const m1 = pop(t, x.w('madruga'), .4), m2 = pop(t, x.w('fuma'), .4);
    const ck = P(t, tc, tc + .35), on = ck > 0;
    if (m1 > 0) s += chip(540, 690, 'Madruga', { s: m1, ix: 'sun', w: 320, bg: on ? '#EEF1E6' : '#fff', stroke: on ? C.olive : 'none' });
    if (m2 > 0) s += chip(540, 790, 'No fuma', { s: m2, ix: 'nocig', w: 320, bg: on ? '#EEF1E6' : '#fff', stroke: on ? C.olive : 'none' });
    // al decir "como tú": las dos cosas en común se unen a las dos personas
    if (on) {
      [690, 790].forEach((y, i) => {
        const L = `M380,${y} Q${300 - i * 30},${y + 40} 260,920`, Rr = `M700,${y} Q${780 + i * 30},${y + 40} 820,920`;
        s += `<path d="${L}" stroke="${C.olive}" stroke-width="7" fill="none" stroke-dasharray="14 12" opacity="${ck}"/><path d="${Rr}" stroke="${C.olive}" stroke-width="7" fill="none" stroke-dasharray="14 12" opacity="${ck}"/>`;
        s += icon('check', 380, y, .8 * pop(t, tc + .15 + i * .08, .3)) + icon('check', 700, y, .8 * pop(t, tc + .2 + i * .08, .3));
      });
    }
    const hk = pop(t, tt, .5);
    if (hk > 0) for (let i = 0; i < 7; i++) { const ph = P(t, tt + i * .05, tt + 1.4); s += icon('heart', 540 + Math.sin(i * 1.7) * 120 * ph, 1300 - ph * 260 - i * 18, (.7 + rnd(i) * .6) * hk, 0).replace('<path', `<path opacity="${(1 - ph * .7).toFixed(2)}"`); }
    return s;
  } },

{ id:'grupos', capY:1560, sfx:[['w','fuman',0,'pop'],['w','fuman',2,0,'pop'],['w','estudiantes',0,'pop'],['w','estudiantes',2,0,'pop'],['w','fiesteros',0,'pop'],['w','fiesteros',2,0,'ding']],
  draw(t, x) {
    let s = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7E6D3"/><stop offset="1" stop-color="${C.bg}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sky)"/>`;
    s += `<circle cx="850" cy="260" r="90" fill="#FFE3A3"/><rect y="1180" width="${W}" height="${H - 1180}" fill="${C.sage}"/><path d="M0,1180 C300,1150 700,1210 1080,1170 L1080,1200 L0,1210 Z" fill="#94A887"/>`;
    const party = t > x.w('fiesteros', 2);
    const houses = [
      { x: 190, ic: 'cig', at: x.w('fuman'), col: '#E6D8C2' },
      { x: 540, ic: 'book', at: x.w('estudiantes'), col: '#E6D8C2' },
      { x: 890, ic: 'note', at: x.w('fiesteros'), col: '#E6D8C2' },
    ];
    houses.forEach((h, i) => {
      const shake = i === 2 && party ? Math.sin(t * 30) * 4 : 0;
      const sc = i === 2 && party ? 1 + Math.abs(Math.sin(t * 9)) * .05 : 1;
      let g = `<path d="M-130,0 L-130,-230 L0,-350 L130,-230 L130,0 Z" fill="${C.bg}" stroke="${C.ter}" stroke-width="18" stroke-linejoin="round"/>
        <rect x="-36" y="-110" width="72" height="110" rx="36" fill="${C.terD}"/>
        <rect x="-96" y="-210" width="64" height="70" rx="10" fill="${t > h.at ? '#FFE3A3' : '#3D4A5C'}"/><rect x="32" y="-210" width="64" height="70" rx="10" fill="${t > h.at ? '#FFE3A3' : '#3D4A5C'}"/>`;
      if (i === 2 && party) { const cols = ['#FF6B9A', '#6BD3FF', '#C78BFF']; g = g.replace(/#FFE3A3/g, cols[Math.floor(t * 8) % 3]); }
      s += `<g ${T(h.x + shake, 1220, sc * 1.15)}>${g}</g>`;
      const bk = pop(t, h.at, .45);
      if (bk > 0) s += `<g ${T(h.x, 690, bk * 1.1)}><circle r="62" fill="#fff"/><circle r="62" fill="none" stroke="${C.line}" stroke-width="5"/>${icon(h.ic, 0, 0, 1.15)}</g>`;
    });
    // la gente aterriza delante de su casa
    const ppl = [
      [with_(PABLO, { pose: 'hold', prop: 'cig' }), 110, x.w('fuman')], [with_(SARA, { pose: 'hold', prop: 'cig', flip: true }), 260, x.w('fuman', 2)],
      [with_(MARTA, { pose: 'hold', prop: 'book' }), 470, x.w('estudiantes')], [with_(ALVARO, { pose: 'hold', prop: 'book', flip: true }), 610, x.w('estudiantes', 2)],
      [with_(DANI, { hat: 'party', dance: true }), 820, x.w('fiesteros')], [with_(NOA, { hat: 'party', dance: true }), 970, x.w('fiesteros', 2)],
    ];
    ppl.forEach(([p, px, at], i) => {
      const k = P(t, at - .05, at + .35); if (k <= 0) return;
      const fy = lerp(-300, 1440, Math.pow(k, 2)), land = k >= 1;
      const dance = p.dance && party;
      s += person(with_(p, { x: px, y: land ? 1440 : fy, s: .7, mood: 'grin', dance, still: !land }), t);
    });
    if (party) for (let i = 0; i < 5; i++) { const ph = (t * .9 + i / 5) % 1; s += icon('note', 780 + rnd(i) * 230, 900 - ph * 320, 1.1, Math.sin(t * 8 + i) * 25); }
    return s;
  } },

{ id:'chat', capY:1560, sfx:[['w','Hablas',0,'pop'],['w','con',0.55,'pop'],['w','Y',-.1,'whoosh'],['w','mudas',0,'ding']],
  draw(t, x) {
    const tY = x.w('Y') - .15, sw = eio(P(t, tY, tY + .4));
    let s = '';
    if (sw < 1) {
      let c = `<rect width="${W}" height="${H}" fill="${C.bg2}"/>` + bubbles(t, 6, C.rose, 31);
      c += `<rect x="70" y="160" width="940" height="190" rx="50" fill="#fff"/>` + `<circle cx="180" cy="255" r="58" fill="${C.cream}"/><svg x="122" y="197" width="116" height="116" overflow="hidden"><g transform="translate(58,58)">${avatar(LUCIA, t, 0, 10, .38)}</g></svg>`
        + `<circle cx="270" cy="255" r="58" fill="${C.cream}" stroke="#fff" stroke-width="8"/><svg x="212" y="197" width="116" height="116" overflow="hidden"><g transform="translate(58,58)">${avatar(MARTA, t, 0, 10, .38)}</g></svg>`
        + `<text x="360" y="245" font-family="Nunito" font-weight="900" font-size="50" fill="${C.ink}">Piso en Malasaña</text><text x="360" y="300" font-family="Inter" font-size="34" fill="${C.olive}">Lucía y Marta · 92% contigo</text>`;
      const b1 = pop(t, .3, .4), ty = t > .95 && t < 1.45, b2 = pop(t, 1.45, .4);
      if (b1 > 0) c += `<g ${T(600, 640, b1 * 1.15)}><path d="M-360,-80 L330,-80 Q370,-80 370,-40 L370,60 Q370,90 400,110 Q340,110 320,100 L-360,100 Q-400,100 -400,60 L-400,-40 Q-400,-80 -360,-80 Z" fill="${C.ter}"/><text x="-15" y="30" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="50" fill="#fff">¡Hola! ¿Sigue libre?</text></g>`;
      if (ty) c += `<g ${T(280, 920, 1.2)}><rect x="-150" y="-60" width="300" height="120" rx="60" fill="#fff"/>${[0, 1, 2].map(i => `<circle cx="${-60 + i * 60}" cy="${Math.sin(t * 12 - i) * 10}" r="16" fill="${C.soft}"/>`).join('')}</g>`;
      if (b2 > 0) c += `<g ${T(480, 980, b2 * 1.12)}><path d="M-330,-110 L360,-110 Q400,-110 400,-70 L400,90 Q400,130 360,130 L-310,130 Q-330,150 -390,150 Q-370,130 -370,90 L-370,-70 Q-370,-110 -330,-110 Z" fill="#fff"/><text x="15" y="-12" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="48" fill="${C.ink}">¡Sí! Ven el jueves</text><text x="15" y="60" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="48" fill="${C.ink}">y te lo enseñamos</text></g>`
        + `<circle cx="70" cy="1170" r="46" fill="${C.cream}"/><svg x="24" y="1124" width="92" height="92" overflow="hidden"><g transform="translate(46,46)">${avatar(LUCIA, t, 0, 8, .3)}</g></svg>`;
      s += `<g opacity="${1 - sw}" transform="translate(540,960) scale(${1 + sw * .3}) translate(-540,-960)">${c}</g>`;
    }
    if (sw > 0) {
      const lt = t - tY;
      let r = room('#F2EDE4', '#D7C3A6', { wall2:'#E8DCC9', fy:1230, id:'b' });
      r += plant(960, 1230, .9) + plant(110, 1230, .75);
      // guirnalda
      r += `<path d="M0,170 Q540,330 1080,170" stroke="${C.ink}" stroke-width="5" fill="none"/>`;
      for (let i = 0; i < 9; i++) { const gx = 60 + i * 120, gy = 170 + Math.sin(i / 8 * Math.PI) * 150 * .5 + 8; r += `<path d="M${gx - 34},${gy} L${gx + 34},${gy} L${gx},${gy + 70} Z" fill="${[C.ter, C.must, C.sage, C.rose][i % 4]}"/>`; }
      r += `<text ${T(540, 560, pop(lt, .1, .5))} text-anchor="middle" font-family="Fraunces" font-style="italic" font-size="130" fill="${C.ter}">¡Bienvenida!</text>`;
      r += person(with_(LUCIA, { x: 280, y: 1380, s: 1.12, pose: 'wave', mood: 'grin' }), t);
      r += person(with_(MARTA, { x: 520, y: 1400, s: 1.12, pose: 'up', mood: 'grin' }), t);
      r += person(with_(TU, { x: lerp(1250, 790, eo(P(lt, .1, .8))), y: 1430, s: 1.15, pose: 'case', walk: lt < .8, mood: 'grin', flip: true }), t);
      const kk = pop(lt, .25, .5); if (kk > 0 && lt < 1.3) r += icon('key', 540, 760, 1.8 * kk * (1 - P(lt, 1, 1.3)), Math.sin(lt * 8) * 14);
      for (let i = 0; i < 40; i++) { const ph = (lt * .5 + rnd(i)) % 1.2; r += `<rect x="${rnd(i * 5) * W}" y="${-40 + ph * 1500}" width="18" height="30" rx="4" fill="${[C.ter, C.must, C.sage, C.rose, '#6BD3FF'][i % 5]}" transform="rotate(${lt * 200 + i * 37} ${rnd(i * 5) * W + 9} ${-40 + ph * 1500 + 15})"/>`; }
      s += `<g opacity="${sw}">${r}</g>`;
    }
    return s;
  } },

{ id:'cta', capY:1560, capUntil:'No', pad:1.5, sfx:[['w','Viveconmigo',0,'ding'],['w','gratis',0,'pop'],['w','Busca',0,'whoosh']],
  draw(t, x) {
    let s = `<defs><radialGradient id="tg2" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#D9714F"/><stop offset="1" stop-color="${C.terD}"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#tg2)"/>`;
    for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7 - t * .12; s += `<path d="M540,700 L${540 + Math.cos(a) * 1600},${700 + Math.sin(a) * 1600} L${540 + Math.cos(a + .12) * 1600},${700 + Math.sin(a + .12) * 1600} Z" fill="#fff" opacity=".05"/>`; }
    const tn = x.w('No') - .1, up = eio(P(t, tn, tn + .5));
    const mk = pop(t, 0, .5);
    s += mascot(540, lerp(900, 640, up), lerp(1.7, 1.15, up) * mk, t, x.env(t), { wave: true });
    s += `<g opacity="${1 - up}" ${T(540, 1100, mk)}><text text-anchor="middle" font-family="Fraunces" font-weight="500" font-size="130" fill="#fff" letter-spacing="-3">Vive<tspan font-style="italic" font-weight="400" fill="${C.yel}">conmigo</tspan></text></g>`;
    const gk = pop(t, x.w('gratis'), .45);
    if (gk > 0) s += `<g ${T(lerp(820, 830, up), lerp(380, 250, up), gk * lerp(1, .8, up), 12)}><circle r="120" fill="${C.yel}"/><circle r="104" fill="none" stroke="${C.ink}" stroke-width="5" stroke-dasharray="10 9"/><text y="22" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="58" fill="${C.ink}">GRATIS</text></g>`;
    const l1 = pop(t, tn + .05, .45), l2 = pop(t, x.w('Busca'), .5);
    if (l1 > 0) s += `<text ${T(540, 900, l1)} text-anchor="middle" font-family="Fraunces" font-weight="500" font-size="88" fill="#fff" letter-spacing="-2">No busques solo un piso.</text>`;
    if (l2 > 0) s += `<text ${T(540, 1050, l2)} text-anchor="middle" font-family="Fraunces" font-style="italic" font-weight="400" font-size="122" fill="${C.yel}" letter-spacing="-2">Busca a los tuyos.</text>`;
    const uk = pop(t, x.w('tuyos') + .25, .45);
    if (uk > 0) s += `<g ${T(540, 1290, uk)}><rect x="-330" y="-70" width="660" height="140" rx="70" fill="${C.ink}"/><text y="22" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="62" fill="#fff">vive-conmigo.es</text></g>`;
    return s;
  } },
];
VC.start(SCENES);
