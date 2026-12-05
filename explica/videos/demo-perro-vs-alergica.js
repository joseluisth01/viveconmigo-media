// Ejemplo de vídeo diario hecho SOLO con las escenas listas de lib.js (F.stage, F.versus, F.search, F.poll, F.cta).
// Rivalidad: dueño de perro vs alérgica.
const SCENES = [
  F.stage({
    id: 'hook', bg: 'rellano', voAt: .15, capY: 1540,
    title: { text: '¿Fuiste a ver un piso y…?', at: .05, w: 760 },
    cast: [
      { who: TU, x: 300, y: 1330, s: 1.15, enter: 'left', mood: 'smile', moods: [['esto', 'wow'], [['esto', 1, .5], 'sad']] },
    ],
    fx: [
      { k: 'dog', x: 780, y: 1340, s: 1.45, at: 'esto' },
      { k: 'sneeze', x: 330, y: 760, at: ['esto', 1, .45] },
      { k: 'shout', text: '¡GUAU!', x: 780, y: 820, fs: 110, at: ['esto', 1, .05], r: 10 },
    ],
  }),
  F.versus({
    id: 'bandos',
    left: { who: DANI, label: 'Con perro', sub: 'no vive sin él', icon: 'paw', at: 'perro' },
    right: { who: TU, label: 'Alérgica', sub: 'ni cerca', icon: 'nopaw', at: 'otros', mood: 'sad' },
    fx: [{ k: 'dog', x: 150, y: 1430, s: .55, at: 'perro' }],
  }),
  F.stage({
    id: 'tarde', bg: 'salon',
    cast: [
      { who: TU, x: 300, y: 1360, s: 1.1, mood: 'sad', moods: [['firmado', 'angry']] },
      { who: DANI, x: 820, y: 1300, s: 1.0, mood: 'grin', pose: 'wave' },
    ],
    fx: [
      { k: 'dog', x: 620, y: 1250, s: .8, at: .1 },
      { k: 'bill', x: 300, y: 560, at: 'enteras', title: 'Contrato', rows: [['Habitación', '350 €'], ['Duración', '1 año']], total: ['Firmado', '✓'], r: -4 },
      { k: 'sneeze', x: 330, y: 900, at: ['firmado', 1, .2] },
    ],
  }),
  F.search({
    id: 'buscar', city: 'Tu ciudad', typeFrom: 'Vive', typeTo: 'antes', cardsAt: 'mascotas', pctAt: 'cuánto',
    flats: [
      { name: 'Piso luminoso', price: '380 €', tags: ['Sin mascotas'], ppl: [[LUCIA, 91], [MARTA, 84]] },
      { name: 'Piso con terraza', price: '420 €', tags: ['Pet friendly'], ppl: [[DANI, 58], [SARA, 66]] },
      { name: 'Piso céntrico', price: '450 €', tags: ['Sin mascotas'], ppl: [[NOA, 87], [PABLO, 72]] },
    ],
  }),
  F.poll({
    id: 'encuesta', capY: 1600, question: '¿De qué equipo eres?', at: .1,
    a: { label: 'Team perro', icon: 'paw', at: 'Team' },
    b: { label: 'Piso sin mascotas', icon: 'nopaw', at: 'piso' },
    commentAt: 'Comenta',
  }),
  F.cta({
    id: 'cierre', merge: [['Vive', 'es', 'vive-conmigo.es']], capUntil: 'Busca',
    lines: [{ text: 'Busca a los tuyos.', at: 'Busca', italic: true }],
    urlAt: 'Vive',
  }),
];
VC.start(SCENES);
