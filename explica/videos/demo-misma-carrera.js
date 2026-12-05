// Ejemplo de vídeo "caso concreto": cómo buscar piso con gente de tu misma carrera (filtro real "Compañeros que estudian").
const MED = with_(LUCIA, { shirt: '#7FA89C' });
const SCENES = [
  F.stage({
    id: 'hook', bg: 'dormitorio', voAt: .15,
    title: { text: '¿Piso con gente de tu carrera?', at: .05, w: 860 },
    cast: [{ who: with_(TU, { shirt: C.olive }), x: 540, y: 1360, s: 1.2, pose: 'hold', prop: 'book', mood: 'smile', moods: [['mismo', 'grin']] }],
    fx: [
      { k: 'chip', text: 'Medicina', icon: 'book', x: 330, y: 760, at: 'Medicina', w: 330 },
      { k: 'icon', icon: 'heart', x: 780, y: 760, s: 1.3, at: 'mismo' },
    ],
  }),
  F.stage({
    id: 'ventaja', bg: 'noche', cam: [1.02, 1.08],
    cast: [
      { who: with_(TU, { shirt: C.olive }), x: 260, y: 1360, s: 1.05, pose: 'hold', prop: 'book', mood: 'smile', at: .05 },
      { who: MED, x: 540, y: 1380, s: 1.05, pose: 'hold', prop: 'book', mood: 'grin', at: 'mismos' },
      { who: with_(ALVARO, { shirt: '#5B7DB1' }), x: 820, y: 1360, s: 1.05, pose: 'hold', prop: 'book', flip: true, mood: 'smile', at: ['mismos', 2], moods: [['repasar', 'grin']] },
    ],
    fx: [
      { k: 'clock', x: 820, y: 560, time: '0:00', at: 'doce' },
      { k: 'bubble', text: '¿Repasamos?', x: 360, y: 720, at: 'repasar', tail: 60 },
    ],
  }),
  F.filters({
    id: 'filtros',
    groups: [
      { t: 'OCUPACIÓN', opts: ['Cualquiera', 'Estudiante', 'Trabajador'], sel: [1], at: .2, pick: 'buscar' },
      { t: 'COMPAÑEROS QUE ESTUDIAN', opts: ['Ingeniería', 'Medicina', 'Derecho', 'Diseño', 'Arquitectura', 'Empresariales'], sel: [1], at: 'marca', pick: 'Medicina', dark: true },
    ],
    count: { from: 9, to: 3, at: ['Medicina', 1, .25] },
  }),
  F.search({
    id: 'resultados', city: 'Tu ciudad', typeFrom: 0, typeTo: .3, cardsAt: 'pisos', pctAt: 'porcentaje',
    flats: [
      { name: 'Cerca de la facultad', price: '340 €', tags: ['Medicina'], ppl: [[MED, 93], [with_(ALVARO, { shirt: '#5B7DB1' }), 81]] },
      { name: 'Piso de estudiantes', price: '310 €', tags: ['Medicina', 'No fumadores'], ppl: [[NOA, 88], [DANI, 76]] },
      { name: 'Ático con terraza', price: '395 €', tags: ['Medicina'], ppl: [[SARA, 84]] },
    ],
  }),
  F.cta({
    id: 'cierre', merge: [['Vive', 'es', 'vive-conmigo.es']],
    lines: [{ text: '¿Tú qué estudias?', at: 'qué' }, { text: '¡Comenta!', at: 'Comenta', italic: true }],
    urlAt: 'Vive',
  }),
];
VC.start(SCENES);
