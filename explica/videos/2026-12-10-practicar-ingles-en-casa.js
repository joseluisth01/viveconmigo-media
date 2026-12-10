// Caso concreto: practicar idiomas en casa (filtro real IDIOMAS DE LOS COMPAÑEROS: Inglés). Estructura F con match en vez de search.
const YO = with_(DANI, { shirt: '#E0A43A', hair: 'curly' });
const EMMA = with_(NOA, { shirt: '#5B7DB1', hair: 'bun' });
const SCENES = [
  F.stage({
    id: 'hook', bg: 'dormitorio', voAt: .1, capY: 1540, cam: [1, 1.07],
    title: { text: '¿Quieres soltarte con el inglés?', at: .05, w: 900 },
    cast: [
      { who: YO, x: 420, y: 1370, s: 1.2, pose: 'hold', prop: 'book', mood: 'smile', moods: [['inglés', 'wow'], ['academia', 'sad']] },
    ],
    fx: [
      { k: 'bubble', text: 'Hello… eh… ¿yes?', x: 560, y: 720, fs: 58, at: ['inglés', 1, .1], tail: -60 },
      { k: 'icon', icon: 'book', x: 820, y: 1000, s: 1.4, at: 'academia' },
      { k: 'cross', x: 820, y: 1000, at: ['academia', 1, .25] },
    ],
  }),
  F.stage({
    id: 'desayuno', bg: 'cocina', cam: [1.02, 1.08],
    cast: [
      { who: YO, x: 280, y: 1370, s: 1.05, mood: 'neutral', at: .05, moods: [['cada', 'smile'], ['desayunando', 'grin']], poses: [['desayunando', 'up']] },
      { who: EMMA, x: 800, y: 1380, s: 1.05, flip: true, pose: 'hold', prop: 'drink', mood: 'grin', at: 'gente', enter: 'right' },
    ],
    fx: [
      { k: 'bubble', text: 'Good morning!', x: 700, y: 640, fs: 58, at: 'hable', tail: 60 },
      { k: 'bubble', text: 'Morning! Coffee?', x: 380, y: 840, fs: 54, at: 'desayunando', tail: -80 },
      { k: 'chip', text: 'Inglés cada día', icon: 'check', x: 540, y: 460, at: 'cada', w: 440 },
    ],
  }),
  F.filters({
    id: 'filtros',
    groups: [
      { t: 'OCUPACIÓN', opts: ['Cualquiera', 'Estudiante', 'Trabajador'], sel: [0], at: .2, pick: 'buscar' },
      { t: 'IDIOMAS DE LOS COMPAÑEROS', opts: ['Español', 'Inglés', 'Francés', 'Alemán', 'Italiano', 'Portugués', 'Catalán'], sel: [1], at: 'idiomas', pick: ['inglés', 1], dark: true },
    ],
    count: { from: 12, to: 4, at: ['inglés', 1, .25] },
  }),
  F.match({
    id: 'match', capY: 1580, a: EMMA, aName: 'Emma', b: YO, pct: 90, at: 'porcentaje',
    aChip: { text: 'Perfil de ejemplo', at: .15 },
    chips: [{ text: 'Inglés', ic: 'check', at: 'quién' }, { text: 'Horarios', ic: 'sun', at: 'mudarte' }],
    together: 'compatibilidad',
  }),
  F.cta({
    id: 'cierre', merge: [['Vive', 'es', 'vive-conmigo.es']],
    lines: [{ text: '¿Qué idioma quieres practicar?', at: 'Qué', fs: 70 }, { text: '¡Comenta!', at: 'Comenta', italic: true }],
    urlAt: 'Vive',
  }),
];
VC.start(SCENES);
