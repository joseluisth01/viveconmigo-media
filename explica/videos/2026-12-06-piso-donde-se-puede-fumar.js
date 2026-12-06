// Caso concreto (estructura F): fumador que busca piso donde se puede fumar dentro (filtro real FUMAR EN EL PISO: Permitido dentro).
const FUM = with_(ALVARO, { shirt: '#4F7CAC', hair: 'curly', hc: '#3A2A20' });
const NOFUM = with_(MARTA, { shirt: '#B9A4DE' });
const COMPI = with_(PABLO, { shirt: C.ter });
const SCENES = [
  F.stage({
    id: 'hook', bg: 'rellano', voAt: .1, capY: 1540, cam: [1, 1.08],
    title: { text: '¿Fumas y bajas a la calle?', at: .05, w: 820 },
    cast: [
      { who: FUM, x: 470, y: 1360, s: 1.2, enter: 'right', pose: 'hold', prop: 'cig', mood: 'smile', moods: [['calle', 'sad']] },
    ],
    fx: [
      { k: 'badge', icon: 'nocig', x: 850, y: 820, at: 'Fumas', r: 80 },
      { k: 'clock', x: 190, y: 840, time: '23:30', at: 'cigarro' },
      { k: 'bubble', text: '¿Otra vez abajo?', x: 470, y: 560, at: 'calle', tail: 0 },
    ],
  }),
  F.stage({
    id: 'dolor', bg: 'salon', cam: [1.02, 1.08],
    cast: [
      { who: FUM, x: 300, y: 1370, s: 1.05, pose: 'hold', prop: 'cig', mood: 'grin', moods: [['tosiendo', 'neutral'], ['rollo', 'sad']] },
      { who: NOFUM, x: 800, y: 1380, s: 1.05, flip: true, mood: 'neutral', moods: [['tosiendo', 'cough'], ['rollo', 'angry']] },
    ],
    fx: [
      { k: 'smoke', x: 560, y: 860, at: .05 },
      { k: 'shout', text: '¡COF COF!', x: 790, y: 640, fs: 100, at: 'tosiendo', r: -8 },
      { k: 'sign', text: 'Mal rollo', x: 540, y: 330, at: 'rollo', w: 520 },
    ],
  }),
  F.filters({
    id: 'filtros',
    groups: [
      { t: 'FUMAR EN EL PISO', opts: ['Cualquiera', 'No fumadores', 'Solo fuera', 'Permitido dentro', 'Solo vapear'], sel: [3], at: 'buscar', pick: 'permitido' },
    ],
    count: { from: 12, to: 4, at: ['permitido', 1, .3] },
  }),
  F.search({
    id: 'resultados', city: 'Tu ciudad', typeFrom: 0, typeTo: .35, cardsAt: 'pisos', pctAt: 'porcentaje',
    flats: [
      { name: 'Piso con balcón', price: '360 €', tags: ['Fumadores'], ppl: [[COMPI, 90], [with_(SARA, { shirt: C.olive }), 83]] },
      { name: 'Piso de estudiantes', price: '320 €', tags: ['Fumadores', 'Pet friendly'], ppl: [[DANI, 86], [NOA, 71]] },
      { name: 'Ático luminoso', price: '410 €', tags: ['Fumadores'], ppl: [[with_(LUCIA, { shirt: '#E6A57E' }), 78]] },
    ],
  }),
  F.versus({
    id: 'bandos',
    left: { who: FUM, label: 'Permitido dentro', fs: 50, sub: 'fumas en casa', icon: 'cig', prop: 'cig', at: .05 },
    right: { who: NOFUM, label: 'No fumadores', fs: 54, sub: 'cero humo', icon: 'nocig', mood: 'grin', at: 'fumadores' },
    fx: [{ k: 'hearts', x: 540, y: 1200, at: 'suyos' }],
  }),
  F.cta({
    id: 'cierre', merge: [['Vive', 'es', 'vive-conmigo.es']],
    lines: [{ text: '¿Dentro, balcón o nada?', at: 'Dentro', fs: 78 }, { text: '¡Comenta!', at: 'Comenta', italic: true }],
    urlAt: 'Vive',
  }),
];
VC.start(SCENES);
