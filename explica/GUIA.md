# Vídeos animados de Vive Conmigo (motor `explica/`)

Desde el 06/12/2026 **todos los vídeos diarios se hacen con este motor**: personajes ilustrados, la mascota (la casita del logo),
fondos de piso, efectos, subtítulos karaoke palabra a palabra, voz en off, música y efectos de sonido.
José no quiere más vídeos de tarjetas de texto (el `engine.html` de la raíz queda solo como archivo).
Referencia de calidad: `videos/que-es-viveconmigo.*` (el que le encantó, 04/12), `videos/demo-perro-vs-alergica.*`
(rivalidad hecha solo con escenas listas) y `videos/demo-misma-carrera.*` (caso concreto con el filtro de carrera).

## Cómo se hace uno (desde la raíz del repo)

1. Escribe `explica/videos/<slug>.json` (guion y voz) y `explica/videos/<slug>.js` (escenas). `<slug>` = `AAAA-MM-DD-tema`.
2. `LANG=C.UTF-8 node explica/render.js <slug> --probe t1,t2,t3,t4,t5,t6`. La primera vez genera la voz (tarda ~20 s).
   Imprime la duración y cuándo empieza cada escena. **Si salen AVISOS (palabra que no está en la voz), arréglalos.**
   MIRA la hoja `explica/out/<slug>-sheet.jpg` con Read (un fotograma por escena, en el momento con más cosas en pantalla).
3. `node explica/render.js <slug> --cover` y mira `explica/out/<slug>-cover.jpg`: debe ser una portada clara
   (gancho legible, personajes y lo gracioso ya en pantalla, nada a medio aparecer). Ajusta `cover_ms` en el guion.
4. `node explica/render.js <slug>` → `videos/<slug>.mp4`, `videos/<slug>-cover.jpg` y `videos/<slug>.json` (con coverOffsetMs).
   Unos 45 s de render para un vídeo de 25 s. Comprueba el audio (ebur128 ≈ -14 LUFS) y mira 3-4 fotogramas del mp4 final.

## Guion (`<slug>.json`)

```json
{ "voice": "es-ES-AlvaroNeural", "rate": "+10%", "music": "<id de assets/music/catalog.json>", "cover_ms": 2600,
  "scenes": [
    {"id": "hook", "vo": [{"t": "Vas a ver un piso compartido…", "pause": 0.15}, {"t": "y te recibe esto.", "rate": "+4%"}]},
    ... ] }
```
- Un `id` por escena (el mismo que en el .js). Cada escena dura lo que su voz + 0,3 s antes + 0,45 s después.
- Frases cortas; `rate` entre +4 % y +16 %; `pause` (s) tras la frase. Puntos suspensivos, ¿? y ¡! dan expresividad.
- Duración total del vídeo diario: **22–32 s** (5–7 escenas). Voz: ~55–75 palabras.
- Escribe los números como se dicen ("noventa y dos por ciento") y usa `merge` en la escena para que el subtítulo diga "92%".
- "Vive Conmigo punto es" → `merge: [['Vive', 'es', 'vive-conmigo.es']]`.

## Escenas (`<slug>.js`)

```js
const SCENES = [ F.stage({...}), F.versus({...}), F.search({...}), F.poll({...}), F.cta({...}) ];
VC.start(SCENES);
```
**Momentos ("cues")**: todo lo que aparece se ata a la voz: `'palabra'` (1ª vez que se dice en ESA escena), `['palabra', 2]`
(2ª vez), `['palabra', 1, .4]` (0,4 s después) o un número de segundos desde el inicio de la escena. Mayúsculas/tildes da igual.
Campos comunes a todas: `id`, `capY` (altura de los subtítulos, 1480–1600), `voAt`, `pad`, `merge`, `capUntil` (cortar subtítulos
desde esa palabra), `noCaps`.

### Escenas listas (F.*)
- **`F.stage({bg, cast, fx, fxBack, title, cam})`** — escena libre con fondo, personajes y efectos. Es la de las historias.
  - `bg`: `salon`, `dormitorio`, `noche`, `fiesta`, `rellano` (puerta del piso), `bano`, `cocina`, `color` (+`bgColor`), `marca` (terracota).
  - `cast`: `[{who: LUCIA, x, y (pies, ~1300-1440), s (~1-1.2), flip, pose, prop, hat, mood, at, enter, moods, poses, dance, walkTo, until}]`
    - `enter`: `pop` (por defecto si hay `at`), `left`, `right` (entra andando), `drop` (cae desde arriba).
    - `mood`: `smile`, `grin`, `neutral`, `sad`, `angry`, `wow`, `cough`. `moods: [[cue, 'angry'], ...]` lo cambia con la voz.
    - `pose`: `down`, `wave`, `up` (celebra), `hold` (algo en la mano: `prop`), `hold2` (+`prop2`), `case` (maleta).
    - `prop`: `cig`, `book`, `drink`, `phone`, `box`. `hat`: `party`, `mask` (antifaz de dormir), `cap`. `dance: cue` baila desde ahí.
  - `fx`: `[{k, at, until, ...}]`: `smoke {x,y}` (humo desde un cigarro), `party` (luces de fiesta + notas), `notes {x,y}`,
    `zzz {x,y,col}`, `clock {x,y,time:'3:00'}`, `alarm {x,y}` (despertador con ¡RIIING!), `bubble {text,x,y,fs,tail}` (bocadillo),
    `shout {text,x,y,fs,col,r}` (onomatopeya grande), `sneeze`, `icon {icon,x,y,s}`, `badge {icon,x,y,r}`, `hearts {x,y}`,
    `money {x,y}` (lluvia de euros), `bill {x,y,title,rows:[[a,b]],total:[a,b]}` (ticket/contrato), `dishes {x,y,s}` (platos sucios con moscas),
    `dirt {x,y}` (suciedad), `dog {x,y,s}`, `cat {x,y,s}`, `chip {text,icon,x,y}`, `sign {text,x,y,w}` (cartel negro),
    `key`, `confetti`, `cross {x,y}` (prohibido), `check {x,y}`.
  - `title: {text, at, w}` cartel negro arriba (gancho). `cam: [1, 1.06]` zoom lento.
- **`F.versus({left, right, fx})`** — pantalla partida A vs B. `left/right: {who, label, sub, icon, prop, pose, hat, mood, bg, at}`.
- **`F.phone({title, sub, who, rows})`** — el perfil de convivencia en el móvil.
  `rows: [{ic, label, opts:['Sí','No'], sel:1, at, pick}]` (máx. 4; `pick` = cuando el dedo elige).
- **`F.filters({title, sub, groups, count})`** — los filtros de "Buscar piso" en el móvil: el dedo marca chips y baja el número de pisos.
  `groups: [{t:'COMPAÑEROS QUE ESTUDIAN', opts:[...], sel:[1], at, pick, dark}]` (máx. 3 grupos; `dark: true` para los de
  "Afinidad con los compañeros"), `count: {from: 9, to: 3, at}`. **Solo filtros y opciones que existen de verdad (lista de abajo).**
- **`F.search({city, typeFrom, typeTo, cardsAt, pctAt, flats})`** — buscador + tarjetas de pisos con la gente que vive y su %.
  `flats: [{name, price, tags:['Sin mascotas'], ppl:[[LUCIA, 91], [MARTA, 84]]}]` (máx. 3). No pongas nunca nombres de ciudad.
- **`F.match({a, aName, b, pct, at, aChip, chips, together})`** — anillo de compatibilidad entre dos personas;
  `chips` (máx. 2) = lo que tienen en común, se unen a los dos cuando se dice `together`.
- **`F.brand({mascotAt, buildingAt, facesAt})`** — la mascota aparece y se convierte en un edificio con gente en las ventanas.
- **`F.poll({question, a:{label,icon,at}, b:{...}, commentAt, comment})`** — "¿De qué bando eres?" con dos botones (para comentarios).
- **`F.cta({lines:[{text, at, italic}], gratis, urlAt})`** — cierre con la mascota saludando, frases y "vive-conmigo.es".

### Filtros REALES de vive-conmigo.es/buscar (no inventes otros)
- PRECIO MENSUAL (€): mín–máx · Hasta 300€ · Hasta 500€ · Hasta 700€ · +500€
- GASTOS: Gastos incluidos en el precio
- HABITACIONES DISPONIBLES: 1 · 2 · 3+   ·   TAMAÑO DEL PISO (HABITACIONES TOTALES): 2 hab · 3 hab · 4 hab · 5+
- ESTANCIA MÍNIMA: 1 mes · 3 meses · 6 meses · 1 año
- CON QUIÉN SE COMPARTE: Me da igual · Chicas (incluye mixtos) · Solo chicas · Chicos (incluye mixtos) · Solo chicos
- FUMAR EN EL PISO: Cualquiera · No fumadores · Solo fuera · Permitido dentro · Solo vapear
- MASCOTAS: Solo pet-friendly
- SERVICIOS Y EXTRAS: WiFi, Balcón, Terraza, Jardín, Aire acondicionado, Calefacción, Lavadora, Lavavajillas, Secadora, Amueblado, Ascensor,
  Parking, Trastero, Piscina, Gimnasio, Portero, TV en común, Fibra óptica
- Bloque **"Afinidad con los compañeros"** ("Busca por las personas, no por las paredes."):
  COINCIDENCIAS RÁPIDAS: Mismos estudios que yo (si tienes perfil) · COMPAÑEROS QUE ESTUDIAN: Ingeniería, Medicina, Derecho, Diseño,
  Arquitectura, Empresariales · OCUPACIÓN: Cualquiera · Estudiante · Trabajador · EDAD DE LOS COMPAÑEROS: desde–hasta ·
  IDIOMAS DE LOS COMPAÑEROS: Español, Inglés, Francés, Alemán, Italiano, Portugués, Catalán · INTERESES DE LOS COMPAÑEROS: Gym / fitness,
  Running, Yoga / pilates, Cocina, Lectura, Cine y series, Música, Viajes, Videojuegos, Arte / creatividad, Naturaleza, Fotografía,
  Mascotas, Tecnología, Salir de fiesta, Meditación
- ORDENAR: Destacados primero · Precio: más barato · Precio: más caro · Más recientes · Más compatibles
Si dudas de si algo existe, mira https://vive-conmigo.es/buscar con curl antes de usarlo.

### Reparto (`with_(LUCIA, {...})` para cambiar algo)
`TU` (protagonista, pelo largo castaño, camiseta terracota), `LUCIA` (moño, sanitaria), `ALVARO` (pelo corto, mostaza),
`MARTA` (media melena pelirroja), `DANI` (rizos, piel oscura, azul), `SARA` (pelo largo negro, rosa), `NOA` (rubia), `PABLO` (rapado, gris).
Cambia ropa/pelo con `with_(...)` (`shirt`, `pants`, `hair`: long/bob/bun/curly/buzz/short, `hc`, `skin`) para que no salgan siempre iguales.

### Iconos (`icon(nombre, x, y, escala)`)
`cig`, `nocig`, `sun`, `moon`, `book`, `briefcase`, `paw`, `nopaw`, `note`, `party`, `pin`, `check`, `heart`, `key`, `broom`, `euro`.

### Escenas propias
Si ninguna escena lista encaja, escribe una: `{id, sfx:[{at, k:'pop'|'whoosh'|'ding'|'tap'}], draw(t, x) { return '<svg…>' }}` usando
`BG.*`, `person(o, t)`, `avatar(o, t, x, y, s)`, `mascot(x, y, s, t, x.env(t))`, `FX.*`, `chip()`, `icon()`, `room()`, `sofa()`,
`windowEl()`, `plant()`, `dog()`, y `pop(t, x.at(cue))`, `P()`, `eo()`, `lerp()`. Mira `videos/que-es-viveconmigo.js`.

## Reglas
- Lienzo 1080×1920. Nada importante por encima de y=200 ni por debajo de y=1680. Los subtítulos van en 1480–1600.
  A la derecha (x>950, y 900–1650) están los botones de TikTok: ahí nada importante.
- Gancho en el primer segundo y medio (visual + voz). Algo se mueve SIEMPRE: personajes entrando, efectos, zoom.
- Cada vídeo distinto: cambia fondo, reparto (y su ropa), estructura de escenas, música y color respecto al anterior.
- Estructuras para rotar (no la misma dos días seguidos):
  A) historia (`stage`) → bandos (`versus`) → "te enteras tarde" (`stage`) → producto (`search` o `phone`) → `poll` → `cta`
  B) POV (`stage` con `title`) → escalada (`stage`) → `match` → `poll` → `cta`
  C) `versus` de entrada → un `stage` por bando → `phone` → `poll` → `cta`
  D) "Tipos de compi": 3 `stage` muy rápidos (uno por tipo) → `poll` ("¿cuál eres?") → `cta`
  E) Útil/producto: `brand` → `phone` → `search` → `match` → `cta`
  F) **Caso concreto** (un perfil, un filtro): para quién es (`stage` con `title`) → por qué mola (`stage`) → `filters` marcando ESE filtro
     → `search` con los pisos que salen → `cta` con pregunta. Ejemplo: `videos/demo-misma-carrera.*`.
- La voz no lee la pantalla: vende la web (ver PLAYBOOK, sección "Voz en off"). La pantalla cuenta la historia.
- Nada de ciudades, cifras inventadas, testimonios ni datos falsos. Los % de compatibilidad son ilustrativos (personajes de ejemplo).
