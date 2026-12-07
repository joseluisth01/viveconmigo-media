// Rivalidad (estructura C): estudiante vs trabajador en el mismo piso (horarios opuestos).
const EST = with_(NOA, { shirt: '#8FB996', pants: '#3E5C76', hair: 'bun' });
const TRA = with_(DANI, { shirt: '#2F4858', pants: '#6B5B4B', hair: 'short' });
const SCENES = [
  F.versus({
    id: 'hook', voAt: .1, capY: 1580,
    left: { who: EST, label: 'Estudiante', sub: 'apuntes hasta tarde', icon: 'book', prop: 'book', at: .05, bg: '#DCE6D3' },
    right: { who: TRA, label: 'Trabajador', sub: 'en pie a las 7', icon: 'briefcase', at: 'trabajador', bg: '#F3E1C2' },
    fx: [
      { k: 'sign', text: '¿En el mismo piso?', y: 260, w: 760, at: .05, until: 'buena' },
      { k: 'sign', text: '¿Buena idea o desastre?', y: 260, w: 860, at: 'buena', bg: '#C8553D' },
    ],
  }),
  F.stage({
    id: 'noche', bg: 'noche', cam: [1, 1.08],
    cast: [
      { who: EST, x: 330, y: 1370, s: 1.1, pose: 'hold', prop: 'book', mood: 'grin', moods: [['mañana', 'neutral']] },
      { who: TRA, x: 800, y: 1380, s: 1.05, flip: true, hat: 'mask', mood: 'sad', at: 'tres', enter: 'right', moods: [['mañana', 'angry']] },
    ],
    fx: [
      { k: 'clock', x: 540, y: 560, time: '3:00', at: 'tres' },
      { k: 'zzz', x: 860, y: 860, col: '#fff', at: 'tres' },
      { k: 'bubble', text: '¡Que madrugo!', x: 760, y: 880, at: 'mañana', tail: 40, r: 4 },
    ],
  }),
  F.stage({
    id: 'manana', bg: 'dormitorio', cam: [1.02, 1.08],
    cast: [
      { who: EST, x: 300, y: 1380, s: 1.05, hat: 'mask', mood: 'neutral', moods: [['siete', 'angry'], ['nadie', 'sad']] },
      { who: TRA, x: 790, y: 1370, s: 1.05, flip: true, pose: 'hold', prop: 'drink', mood: 'grin', at: 'otro', enter: 'right' },
    ],
    fx: [
      { k: 'alarm', x: 330, y: 760, at: 'siete' },
      { k: 'bubble', text: '¡Buenos días!', x: 760, y: 820, at: ['siete', 1, .4], tail: 30 },
      { k: 'sign', text: 'Nadie te lo cuenta', y: 300, w: 700, at: 'nadie' },
    ],
  }),
  F.phone({
    id: 'perfil', title: 'Dani', sub: 'Perfil de ejemplo', who: TRA,
    rows: [
      { ic: 'briefcase', label: 'Ocupación', opts: ['Estudia', 'Trabaja'], sel: 1, at: 'estudia', pick: 'trabaja' },
      { ic: 'sun', label: 'Horario', opts: ['Mañana', 'Noche'], sel: 0, at: 'horarios', pick: ['horarios', 1, .45] },
      { ic: 'heart', label: 'Contigo', opts: ['92%'], sel: 0, at: 'porcentaje', pick: 'compatibilidad' },
    ],
  }),
  F.poll({
    id: 'encuesta', capY: 1600, question: '¿Con quién vivirías?', at: .1,
    a: { label: 'Estudiantes', icon: 'book', at: 'estudiantes' },
    b: { label: 'Gente que trabaja', icon: 'briefcase', at: 'trabaja' },
    commentAt: 'Comenta',
  }),
  F.cta({
    id: 'cierre', merge: [['Vive', 'es', 'vive-conmigo.es']], capUntil: 'Mira',
    lines: [{ text: 'Mira con quién vives', at: 'Mira', fs: 78 }, { text: 'antes de mudarte.', at: 'antes', italic: true }],
    urlAt: 'Vive',
  }),
];
VC.start(SCENES);
