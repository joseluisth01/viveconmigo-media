// Caso concreto (estructura F con final feliz): buscar piso yendo con tu perro (filtro real MASCOTAS: Solo pet-friendly + INTERESES: Mascotas).
const YO = with_(TU, { shirt: '#5B8C6E', hair: 'bob', hc: '#2E2520' });
const NO = with_(PABLO, { shirt: '#8A8F98' });
const AMIGA = with_(SARA, { shirt: C.must });
const COMPI2 = with_(DANI, { shirt: '#D98B6A' });
const SCENES = [
  F.stage({
    id: 'hook', bg: 'rellano', voAt: .1, capY: 1540, cam: [1, 1.07],
    title: { text: '¿Buscas piso con tu perro?', at: .05, w: 860 },
    cast: [
      { who: YO, x: 380, y: 1360, s: 1.2, enter: 'left', pose: 'case', mood: 'smile', moods: [['pack', 'grin']] },
    ],
    fx: [
      { k: 'dog', x: 780, y: 1360, s: 1.35, at: .35 },
      { k: 'shout', text: '¡GUAU!', x: 730, y: 840, fs: 110, at: 'perro', r: 10 },
      { k: 'icon', icon: 'paw', x: 200, y: 760, s: 1.2, at: 'pack' },
    ],
  }),
  F.stage({
    id: 'portazo', bg: 'cocina', cam: [1.02, 1.08],
    cast: [
      { who: YO, x: 290, y: 1370, s: 1.05, mood: 'smile', moods: [['siempre', 'neutral'], ['hablar', 'sad']] },
      { who: NO, x: 800, y: 1380, s: 1.05, flip: true, mood: 'neutral', at: 'habitación', moods: [['perro', 'angry']] },
    ],
    fx: [
      { k: 'dog', x: 470, y: 1420, s: .75, at: .05 },
      { k: 'bubble', text: '¿Con perro? ¡Ni hablar!', x: 560, y: 640, fs: 52, at: 'perro', tail: 60 },
      { k: 'cross', x: 470, y: 1180, at: 'hablar' },
    ],
  }),
  F.filters({
    id: 'filtros',
    groups: [
      { t: 'MASCOTAS', opts: ['Solo pet-friendly'], sel: [0], at: 'buscar', pick: 'pet' },
      { t: 'INTERESES DE LOS COMPAÑEROS', opts: ['Gym / fitness', 'Running', 'Mascotas', 'Naturaleza', 'Música', 'Viajes'], sel: [2], at: 'intereses', pick: 'mascotas', dark: true },
    ],
    count: { from: 14, to: 5, at: ['pet', 1, .3] },
  }),
  F.search({
    id: 'resultados', city: 'Tu ciudad', typeFrom: 0, typeTo: .3, cardsAt: 'pisos', pctAt: 'bienvenido',
    flats: [
      { name: 'Piso con terraza', price: '370 €', tags: ['Pet friendly'], ppl: [[AMIGA, 92], [COMPI2, 84]] },
      { name: 'Cerca del parque', price: '340 €', tags: ['Pet friendly', 'Mascotas'], ppl: [[with_(NOA, { shirt: '#7FA89C' }), 87]] },
      { name: 'Piso luminoso', price: '395 €', tags: ['Pet friendly'], ppl: [[with_(ALVARO, { shirt: '#5B7DB1' }), 79], [MARTA, 73]] },
    ],
  }),
  F.stage({
    id: 'compis', bg: 'salon', cam: [1.03, 1.09],
    cast: [
      { who: YO, x: 270, y: 1370, s: 1.05, mood: 'grin', poses: [['compatibilidad', 'up']] },
      { who: AMIGA, x: 810, y: 1380, s: 1.05, flip: true, mood: 'grin', at: 'gente', pose: 'wave' },
    ],
    fx: [
      { k: 'dog', x: 540, y: 1430, s: .85, at: .05 },
      { k: 'chip', text: 'Le encantan los perros', icon: 'paw', x: 640, y: 700, at: 'allí', w: 560 },
      { k: 'chip', text: '92% compatible', icon: 'heart', x: 440, y: 840, at: 'compatibilidad', w: 420 },
      { k: 'hearts', x: 540, y: 1330, at: ['compatibilidad', 1, .3] },
    ],
  }),
  F.cta({
    id: 'cierre', merge: [['Vive', 'es', 'vive-conmigo.es']],
    lines: [{ text: '¿Cómo se llama el tuyo?', at: 'Cómo', fs: 76 }, { text: '¡Comenta!', at: 'Comenta', italic: true }],
    urlAt: 'Vive',
  }),
];
VC.start(SCENES);
