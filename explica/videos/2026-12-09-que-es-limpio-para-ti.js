// Rivalidad (estructura B): limpieza — "limpio a diario" vs "yo no veo suciedad".
const YO = with_(TU, { shirt: '#3E7CB1', pants: '#2E2A28', hair: 'bun', hc: '#5A3A22' });
const DESC = with_(ALVARO, { shirt: '#C8553D', pants: '#4B5D3A', hair: 'curly', hc: '#2E2520' });
const BUENA = with_(MARTA, { shirt: '#8FB996', pants: '#3E5C76' });
const SCENES = [
  F.stage({
    id: 'hook', bg: 'bano', voAt: .1, capY: 1560, cam: [1.02, 1.1],
    title: { text: '¿Esto es un baño limpio?', at: .05, w: 860 },
    cast: [
      { who: YO, x: 330, y: 1380, s: 1.15, mood: 'wow', moods: [['baño', 'cough'], ['compi', 'angry']] },
      { who: DESC, x: 800, y: 1390, s: 1.1, flip: true, at: 'compi', enter: 'right', mood: 'grin', poses: [[['compi', 1, .5], 'wave']] },
    ],
    fxBack: [{ k: 'dirt', x: 540, y: 1330, at: .05 }],
    fx: [
      { k: 'dirt', x: 560, y: 520, at: 'baño' },
      { k: 'shout', text: '¡PUAJ!', x: 300, y: 720, fs: 110, at: ['baño', 1, .2], r: -10 },
      { k: 'bubble', text: '¡Está limpísimo!', fs: 46, x: 660, y: 830, at: ['compi', 1, .45], tail: 60, r: 3 },
    ],
  }),
  F.stage({
    id: 'cocina', bg: 'cocina', cam: [1, 1.07],
    cast: [
      { who: YO, x: 290, y: 1390, s: 1.1, mood: 'grin', moods: [['suciedad', 'angry'], ['enteras', 'sad']] },
      { who: DESC, x: 800, y: 1390, s: 1.08, flip: true, at: 'otro', enter: 'right', mood: 'smile', pose: 'hold', prop: 'phone' },
    ],
    fx: [
      { k: 'icon', icon: 'broom', x: 300, y: 700, s: 1.6, at: 'limpia' },
      { k: 'check', x: 420, y: 620, at: 'día' },
      { k: 'dishes', x: 640, y: 860, s: .9, at: 'suciedad' },
      { k: 'dirt', x: 640, y: 1330, at: 'suciedad' },
      { k: 'sign', text: 'Te enteras al mudarte', y: 290, w: 780, at: 'enteras', bg: '#C8553D' },
    ],
  }),
  F.match({
    id: 'match', capY: 1580, a: BUENA, aName: 'Marta', b: YO, pct: 91, at: 'porcentaje',
    aChip: { text: 'Perfil de ejemplo', at: .15 },
    chips: [{ text: 'Limpieza', ic: 'broom', at: 'limpia' }, { text: 'Horarios', ic: 'sun', at: 'horarios' }],
    together: 'compatibilidad',
  }),
  F.poll({
    id: 'encuesta', capY: 1600, question: '¿Qué es limpio para ti?', qfs: 84, at: .1, bgColor: '#DCEBEA',
    a: { label: 'Limpiar a diario', icon: 'broom', at: 'cada' },
    b: { label: 'Ya lo hago el finde', icon: 'sun', at: 'finde' },
    commentAt: 'Comenta', comment: '¡Comenta tu equipo!',
  }),
  F.cta({
    id: 'cierre', merge: [['Vive', 'es', 'vive-conmigo.es']], capUntil: 'Antes',
    lines: [{ text: 'Antes de mudarte,', at: 'Antes', fs: 78 }, { text: 'mira con quién.', at: 'mira', italic: true }],
    urlAt: 'Vive',
  }),
];
VC.start(SCENES);
