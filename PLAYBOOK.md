# Vive Conmigo · Playbook de vídeos para redes

Instrucciones para la tarea programada que crea un vídeo vertical, lo sube a este repo
y lo programa en Metricool (Instagram Reel + TikTok) para el MISMO DÍA (desde el 18/11/2026).

## ⚠️ FORMATO OBLIGATORIO DESDE EL 11/12/2026: VÍDEOS 3D (`explica3d/`)
El 10/12 José aprobó el vídeo de lanzamiento en 3D (`videos/2026-12-10-lanzamiento-3d.mp4`) y pidió que **todos los
vídeos salgan con esa estética**: escenas 3D luminosas en los colores de la marca, el piso visto como maqueta, fichas de los
compañeros, % de compatibilidad, filtros… Son vídeos "más currados". Todo lo técnico está en **`explica3d/GUIA.md`**
(léela ENTERA y copia/adapta `explica3d/videos/2026-12-10-lanzamiento-3d/`): `node explica3d/render.js <slug> --probe …`,
`--cover` y render final a `videos/<slug>.mp4` (+ `-cover.jpg` + `.json` con coverOffsetMs).
- NUNCA estética oscura, de suspense o terror (la primera versión con noche, siluetas y fiesta no le gustó nada).
- Los vídeos tienen que explicar las funciones principales (conocer a los compis antes de entrar: edad, si estudian o
  trabajan, qué estudian, horarios, si fuman, mascotas; compatibilidad; filtros por personas; inquilino que sube su piso),
  aplicadas al tema del día. Nada de relleno (música, platos) como protagonista.
- Ya no se usan ni el motor 2D animado `explica/` (salvo sus scripts de voz y mezcla, que reutiliza `explica3d`) ni el de
  tarjetas de texto de la raíz.
De este PLAYBOOK siguen valiendo: Marca, REGLA DE ORO y banco de temas, Variedad (aplicada a escenas, encuadres, reparto y
música), Música (id en `"music"` del guion; `alegre` o `chill`), Publicación y Registro. La voz y la duración las marca la GUIA 3D
(voz `es-ES-ElviraNeural` o `es-ES-AlvaroNeural`, 25-35 s).

## Pendiente para cuando se apriete con las redes (José, 10/12)
- Fijar 3 publicaciones en Instagram que expliquen la cuenta de un vistazo: **Buscas piso** / **Tienes piso** (también inquilino) / **Convivencia**.
- Historias destacadas por tema con esos mismos nombres (idea sacada de @unipisos_official). No hacerlo hasta que José lo pida.

## Marca
- Producto: **Vive Conmigo** (vive-conmigo.es). Web de pisos compartidos donde ves los hábitos
  de la gente del piso y tu **% de compatibilidad** con cada uno *antes* de escribir.
- Diferencial extra: un **inquilino** puede publicar su piso para buscar compi **aunque no sea el dueño**.
- Público: estudiantes y jóvenes (18–30) que buscan habitación o compi. España, sin ciudad concreta
  (no mencionar Córdoba ni ninguna ciudad).
- Tono: cercano, con humor de piso compartido, tú a tú, frases cortas. Nada de promesas falsas,
  cifras inventadas ni testimonios inventados. Los perfiles que aparezcan llevan "Perfil de ejemplo"
  (el motor lo añade solo en la escena `profile`).
- Registro de humor: situaciones reconocibles (platos, fiestas, papel, horarios,
  tabaco, visitas, ruido, la nevera, el baño, la fianza). Sin estereotipos de grupos.

## (Motor ANTIGUO, ya no se usa) Estructura de un vídeo (18–28 s)
1. **Gancho** (escena `hook`, 2.4–3 s): primera frase que obliga a quedarse. Grande y corta.
2. **Desarrollo** (2–5 escenas): lista numerada, chat, expectativa vs realidad, tipos de compi…
3. **Giro hacia el producto** (escena `chips` o `profile` o `text`): qué resuelve Vive Conmigo.
4. **CTA** (escena `cta`, ~3.4 s): título corto + vive-conmigo.es. El `foot` puede pedir comentarios.

## Objetivo: VISUALIZACIONES y REACCIÓN
Cada vídeo tiene que provocar algo: risa, "esto me pasó", ganas de etiquetar a un amigo o ganas de
opinar en comentarios.

### REGLA DE ORO (desde 10/11/2026): temas de CONVIVENCIA que enfrentan a la gente
José quiere vídeos de **rivalidad**: temas que dividen de verdad a quien comparte piso y que son
justo lo que Vive Conmigo hace visible *antes* de mudarte (hábitos del piso + % de compatibilidad).
Prioriza SIEMPRE los temas que **deciden si dos personas pueden convivir**, no las manías menores.
- **SOLO temas de peso (instrucción de José 20/11/2026: "tienen que ser cosas que de verdad importen"):**
  1. **Hábitos de convivencia**: limpieza (qué es "limpio", baño, platos, turnos), tabaco (fumar DENTRO del piso),
     fiestas en casa (fiestero vs tranquilo), alcohol, horarios y sueño (madrugador vs noctámbulo), ruido.
  2. **Perfil y estilo de vida**: estudia vs trabaja (horarios opuestos, exámenes vs vida laboral), que estudien
     lo mismo o no (misma carrera = apuntes y amigos en común vs desconectar), edad (estudiantes con mayores),
     chicos/chicas/mixto, teletrabajo y silencio.
  3. **Convivencia con terceros**: mascotas (perros, gatos, alergias), visitas y parejas que se quedan a dormir.
  4. **Dinero**: el que no paga a tiempo, reparto de gastos.
- **PROHIBIDOS como tema (ni de vídeo entero ni de gag central):** calefacción/temperatura/aire, comida y gustos
  (lechuga, dieta, cocinar, olores), balda de la nevera, etiquetar comida, toallas, cortinas, decoración y cualquier
  manía menor que no decida si dos personas pueden vivir juntas. Pregunta de control antes de elegir: "¿alguien
  rechazaría un piso por esto?" Si la respuesta no es un SÍ claro, no vale.
- **Estructura de rivalidad:** pon a dos bandos frente a frente ("fumador vs no fumador", "dueño de perro vs
  alérgico", "limpio vs 'yo no veo suciedad'", "madrugador vs noctámbulo") con A o B / ¿quién tiene razón? /
  "Comenta A o B". Siempre respetuoso: se discute el hábito, nunca se ridiculiza a una persona o grupo.
- **Enlace con la web SIEMPRE:** el cierre conecta con el producto: en Vive Conmigo ves si los del piso fuman,
  tienen mascotas, cuánto limpian, sus horarios… y tu % de compatibilidad antes de escribir. El CTA lo dice
  claro ("Que no te lo cuenten al llegar: míralo antes en vive-conmigo.es") y pide comentar el bando.
- Mezcla en cada bloque de ~6 vídeos: **~4 de rivalidad/convivencia (los temas de peso)**, ~1 de
  humor/identificación y ~1 útil/producto. Tema de peso distinto en cada vídeo (no repetir tema en los últimos 6).

### VIRALIDAD (obligatorio en cada vídeo; objetivo: llegar al máximo de gente)
Instagram y TikTok reparten un vídeo a más gente cuando la gente **lo ve entero, lo repite, lo comparte, lo guarda y comenta**.
Diseña cada vídeo para eso:
1. **Gancho en el primer segundo**: la pantalla 0-1 s ya muestra el conflicto o la pregunta polémica en texto grande
   (sin intro, sin logo al principio). Debe entenderse sin sonido.
2. **Corto y denso**: 12-22 s como norma; cada escena 1.5-3 s; cero tiempos muertos. Menos escenas pero con una sola idea.
3. **Bucle / rewatch**: el final enlaza con el principio (la última frase vuelve a abrir la pregunta del gancho) o deja un
   dato/giro que invita a verlo otra vez. Evita cerrar con un CTA largo: el CTA a la web va en los últimos ~2.5 s.
4. **Provoca bando**: pregunta cerrada y fácil de contestar en comentarios ("A o B", "¿tú de cuál eres?", "Escribe 1 o 2").
   Cuanto más fácil responder, más comentarios. Toma un bando claro en el texto del vídeo (opinión con la que muchos
   discreparán), siempre sobre hábitos y con respeto.
5. **Compartible**: incluye una frase tipo "Mándaselo a tu compi", "Etiqueta a quien hace esto" o "Guárdalo para cuando busques piso".
6. **Texto del post**: primera línea = el gancho con palabras que la gente busca (compartir piso, compañero de piso, buscar habitación,
   fumar, mascotas, limpieza…); 1 pregunta; "Link en el perfil."; 4-6 hashtags mezclando grandes (#pisocompartido #compartirpiso)
   y de nicho del tema (#mascotas #fumadores #limpieza…).
7. **Portada** legible y con la pregunta polémica en 3-6 palabras (la gente decide por la portada del perfil).
8. **Consistencia reconocible**: mantén el mismo tipo de vídeo "A o B de convivencia" como serie recurrente
   ("Convivencia A o B nº X") alternando con otros formatos, para que el algoritmo y la gente asocien la cuenta con ese contenido.
9. **Qué ha funcionado**: antes de decidir tema/formato consulta getAnalyticsDataByMetrics y repite lo que más vistas, comentarios,
   compartidos y guardados haya dado (más peso, sin copiar el mismo vídeo).
10. Nada de promesas ni cifras inventadas, ni atacar a grupos: la polémica sana de hábitos viral y no pone en riesgo la cuenta.

### Banco de temas de debate (rotar, no repetir; los de peso primero)
- Fumador vs no fumador: ¿fumar en el balcón cuenta como fumar en casa? ¿es de mala persona no querer vivir con fumadores?
- Mascotas: ¿perro o gato en el piso? ¿y si uno es alérgico? ¿quién lo cuida y quién limpia los pelos?
- Limpieza: ¿cada cuánto se limpia el baño? ¿qué es "limpio" para ti? ¿turnos o "el que lo ve, lo limpia"?
- Platos sucios: ¿cuántas horas son aceptables? ¿Quién limpia las zonas comunes si uno es más maniático?
- Teletrabajo vs estudiante: silencio en horario laboral, llamadas, el que está en casa todo el día.
- Estudia vs trabaja: horarios opuestos, época de exámenes vs vida laboral; ¿vivir con alguien de tu misma carrera?
- Fiestero vs tranquilo: ¿cuántas fiestas al mes son aceptables en un piso compartido?
- Madrugador vs noctámbulo: ruido por la mañana y por la noche, aspiradora, música, llegar a las 4.
- Fiesta: ¿cuántas veces al mes se puede invitar gente? ¿y si el otro tiene examen o trabaja temprano?
- Alcohol y fiesta en casa vs piso tranquilo.
- La pareja que se queda a dormir casi todos los días: ¿debe pagar?
- La habitación grande: ¿paga lo mismo o más?
- ¿Dividir la luz a partes iguales si uno trabaja desde casa todo el día?
- Fumar en el balcón: ¿cuenta como fumar en casa?
- Compartir piso con 30+ años: ¿normal hoy en día o fracaso? (precio del alquiler)
- Mixto o solo chicos / solo chicas: ¿preferencia o problema? (sin estereotipos, cada uno elige)
- ¿Estudiantes con trabajadores: buena o mala idea?
- Fiestas en casa entre semana: ¿cuántas son demasiadas?
- Mascotas en piso compartido: ¿sí o no?
- Hacer la compra común o cada uno lo suyo.
- El compi que nunca está: ¿el mejor compi del mundo?
- ¿Es de mala persona no querer vivir con alguien que fuma?
- Visitas que se quedan una semana. Música sin cascos. La nevera "comunal".
- Caseros que piden 2-3 meses de fianza + mes por adelantado (sin dar cifras inventadas como datos).
Añade temas nuevos al banco cuando se te ocurran.

### Casos concretos (idea de José, 05/12/2026): UN vídeo = UN perfil / UN filtro de la web
Vídeos "individualizados": a quién va dirigido y cómo lo encuentra en Vive Conmigo con el filtro REAL de /buscar
(estructura F de `explica/GUIA.md`, escena `F.filters`). Ideas (cada una es un vídeo distinto; no repetir en 6 vídeos):
- Piso con gente de **tu misma carrera** (COMPAÑEROS QUE ESTUDIAN: Medicina, Derecho, Ingeniería… / "Mismos estudios que yo").
- Vivir **solo con gente que trabaja** (OCUPACIÓN: Trabajador): horarios, silencio entre semana, sin fiestas un martes.
- Piso **solo de estudiantes** (OCUPACIÓN: Estudiante).
- Piso **solo chicas** / **solo chicos** (CON QUIÉN SE COMPARTE).
- Fumadores: piso donde **se puede fumar dentro** / solo fuera / solo vapear (FUMAR EN EL PISO) — y su contrario, **no fumadores**.
- Ir **con tu perro**: pisos pet-friendly (MASCOTAS: Solo pet-friendly).
- Compañeros **de tu edad** (EDAD DE LOS COMPAÑEROS).
- **Practicar idiomas** / Erasmus: compañeros que hablan inglés, francés… (IDIOMAS DE LOS COMPAÑEROS).
- **Estancia corta** (prácticas, Erasmus, un cuatrimestre): ESTANCIA MÍNIMA 1 mes / 3 meses.
- Compañeros **con tus aficiones**: gym, running, videojuegos, cine y series, salir de fiesta… (INTERESES DE LOS COMPAÑEROS).
- **Gastos incluidos** para no pelearte por las facturas (GASTOS).
- Ordenar por **"Más compatibles"**.
- **Publicar tu habitación** para buscar compi aunque no seas el dueño.
Reparto por bloque de ~6 vídeos: ~3 rivalidad, ~2 caso concreto, ~1 humor o producto.

## Variedad (obligatoria)
Antes de escribir el spec, lee las últimas 6 líneas del LOG y cambia a la vez:
- **Formato** (no repetir el del vídeo anterior; no más de 2 veces en los últimos 6).
- **Tipo de escena principal** (`item`, `chat`, `versus`, `poll`, `quote`, `checklist`, `profile`, `text`).
- **Color del gancho** (tema distinto al del vídeo anterior) y **duración** (alternar cortos de 10-15 s
  con otros de 20-28 s; los cortos con una sola idea suelen retener mejor).
- **Estilo de gancho**: pregunta directa, "POV:", "Opinión impopular:", "Nadie habla de…",
  "Cosas que…", "Si tu compi hace esto…", "A o B", "Esto me pasó…". Nunca el mismo dos veces seguidas.
- El CTA no siempre igual: variar título y `foot`.

## Formatos (ideas de enfoque; con el motor nuevo se cuentan con escenas animadas, ver GUIA)
- **Opinión impopular** (`quote` + `poll` o `text`) — de debate.
- **A o B** (`poll`) — de debate, pide comentar A o B.
- **Checklist** antes de alquilar / lo que tiene que tener tu compi ideal (`checklist`).
- **Red flags / señales** (escenas `item` numeradas + barra de progreso).
- **Chat** (escena `chat`): conversación de visita de piso o de grupo de WhatsApp del piso.
- **Expectativa vs realidad** (`versus`).
- **Tipos de compañero** ("¿cuál eres tú?") con `item` y pregunta final en comentarios.
- **Lo que preguntas vs lo que deberías preguntar** al ver un piso (`versus` o `item`).
- **Consejos útiles** (3 preguntas antes de alquilar, cómo repartir gastos, normas del piso…) con `item`.
- **Este o este** ("¿con quién vivirías, A o B?") con `versus` + CTA a comentar.
- **POV** ("POV: llevas 3 semanas en el piso nuevo…") con `text` + `chat`.
- **Inquilino que busca compi** (publica tu habitación aunque no seas el dueño) con `text` + `chips`.
- **Cómo funciona el % de compatibilidad** (`profile`).

## (Motor ANTIGUO, ya no se usa) Spec JSON (motor `engine.html`)
Temas de color: `cream`, `ink`, `terra`, `olive`, `sand`, `rust`. Alternar fondos claros y oscuros.
En cualquier texto, `*palabra*` = cursiva en color de acento.
- `hook` / `text`: `{ lines:[{t, size?, accent?, it?, sans?, soft?, pop?, wait?}], flags?, label?, step?, gap? }`
- `item`: `{ title, sub?, size? }` — se numeran solos y llevan barra de progreso.
- `chat`: `{ label?, msgs:[{from:"me"|"them", t, wait?}] }` — máx. 4 mensajes, frases cortas.
- `versus`: `{ title, left:{label, items[]}, right:{label, items[]} }` — 2–3 items por lado.
- `profile`: `{ title, name, tag, pct, rows:[{good:true|false, k, v}] }`
- `chips`: `{ label?, title, chips[], foot? }` — 3–6 chips.
- `poll`: `{ label?, title, options:[A, B], foot? }` — opción A y B grandes + "Comenta A o B".
- `quote`: `{ label? (por defecto "Opinión impopular"), title, sub? }` — frase polémica grande.
- `checklist`: `{ label?, title, rows:[{t, ok?:false}] }` — 3-5 filas con ✓ o ✗.
- `cta`: `{ title, foot? }`

### Música (OBLIGATORIA, dentro del vídeo)
José no quiere la música de Metricool. Cada vídeo lleva en el spec `"music": "<id>"` de
`assets/music/catalog.json`: biblioteca propia de canciones **CC0 (dominio público, sin derechos ni
atribución)** sacadas de Free Music Archive (Loyalty Freak Music, HoliznaCC0, Monplaisir). Son clips de 40 s
ya normalizados; `render.js` los mezcla con fundido de entrada y salida.
- Elige por `mood` según el vídeo: `alegre` (humor ligero, consejos), `disco` (listas rápidas, red flags,
  energía), `chill` (POV, chat, vídeos con mucho texto), `tension` (debate, opinión impopular, polémica).
- No repitas ninguna canción usada en los últimos 6 vídeos del LOG (columna Música) y rota entre todas.
- Opcional: `"musicVolume": 0.8` si la canción tapa demasiado; `"musicStart": 5` para empezar más tarde.
- Si José dice que una canción no le gusta, quítala de `catalog.json` (y borra el mp3).
- Para ampliar la biblioteca: SOLO pistas con licencia CC0 verificada en la página del álbum de FMA.

### Voz en off (OBLIGATORIA desde 12/11/2026): voz de hombre, EXPRESIVA y COMERCIAL
José quiere voz en off en todos los vídeos con la voz de hombre **es-ES-AlvaroNeural**, expresiva y, sobre todo,
**COMERCIAL**: la voz NO lee lo que pone en pantalla. La pantalla lleva el debate (los bandos, la pregunta);
la voz **vende la web**: explica qué es Vive Conmigo y por qué te soluciona ese problema. Tono de anuncio cercano, no de locutor serio.
- **Guion de la voz (siempre esta estructura, ~45-60 palabras en total):**
  1. *Gancho* (escena 1): una pregunta sobre el problema del tema, con energía ("¿Y si tu nuevo compi tiene perro… y tú eres alérgico?").
  2. *El dolor* (escena 2): por qué pasa ("Normalmente te enteras tarde: cuando ya te has mudado." / "Nadie lo habla antes de mudarse.").
  3. *Qué es Vive Conmigo* (escenas 3-4): "Con Vive Conmigo lo sabes antes. Es la web de pisos compartidos donde conoces a la gente
     del piso antes de mudarte: si fuman, si tienen mascotas, cómo limpian, sus horarios… y tu porcentaje de compatibilidad con cada uno."
     Varía las palabras y el orden cada día (no siempre la misma frase) y, de vez en cuando, cuenta el otro diferencial:
     "Y si ya vives en un piso, publica tu habitación para buscar compi aunque no seas el dueño."
  4. *CTA* (última escena): "Encuentra con quién encajas en vive conmigo punto es" (o "Busca tu habitación en…", "Entra en…") +
     la pregunta del bando corta ("¿Equipo perro o alérgico? ¡Comenta!").
  Nada de promesas falsas ni cifras ("gratis", "miles de pisos"…) que no estén confirmadas. La web se dice "vive conmigo punto es".
- En la raíz del spec: `"voice": {"voice": "es-ES-AlvaroNeural", "rate": "+18%"}` (opcional `gain` de la voz, por defecto 1.6,
  y `music` = volumen de la música bajo la voz, por defecto 0.45).
- En cada escena: `"vo": [ {"t": "frase", "pitch": "+10Hz", "rate": "+22%", "pause": 0.15}, ... ]` (o un texto simple).
  La voz empieza a `voAt` s del inicio de la escena (0.15 por defecto). Si no cabe, `render.js` **alarga la escena sola**
  (verás "escena N: x -> y s por la voz"); el vídeo no debe pasar de ~24 s: si se alarga más, recorta el guion.
- Expresividad (Edge no tiene estilos de emoción, se consigue así): frases cortas, cada una con su tono; preguntas y gancho más agudos
  y rápidos (`pitch` +8 a +12Hz, `rate` +20%), la explicación de la web viva (`rate` +20-24%), remates algo más graves (`pitch` -2 a -5Hz).
  Signos ¡! ¿? y puntos suspensivos; pausas de 0.12-0.2 s entre frases.
- `tools/tts.py` instala edge-tts si falta y usa el CA del proxy. Ejecuta node con `LANG=C.UTF-8`. Si la voz falla, renderiza
  sin `vo`, publica igualmente y dilo en el resumen.
- Comprueba el audio: volumedetect mean_volume > -35 dB y que el `.json` del vídeo tenga `"voice"`. En el LOG: `Voz: alvaro`.

### Portada (OBLIGATORIA) — con el motor nuevo: `cover_ms` del guion + `node explica/render.js <slug> --cover` (ver GUIA)
(Lo de abajo es del motor antiguo.)
`cover: { kicker, title, theme, size? }` en la raíz del spec. Es lo que se ve en el perfil, así que
tiene que leerse de un vistazo: kicker corto (POV, Red flags, Opinión impopular, A o B, Checklist…),
título de 4-9 palabras con una palabra en `*cursiva*`, tema de color distinto al de la portada anterior.
`render.js` la genera como `-cover.jpg` (también se puede sacar sola con `--cover`). MÍRALA antes de publicar.
Cada escena lleva `dur` (s). Reglas de duración: item 2.3, chat ~1 s por mensaje + 1, versus 4,
profile 4.4, chips 4, cta 3.4. Las frases deben caber en ~3 líneas (máx. ~40 caracteres por línea a 104 px).

Render: `node render.js specs/AAAA-MM-DD-slug.json videos/AAAA-MM-DD-slug.mp4`
(genera también `-cover.jpg`). Comprobar SIEMPRE con `--probe` (3–4 instantes) y mirar las
imágenes antes de renderizar: que no se corte ningún texto y que nada quede fuera de la zona segura.

## Publicación (desde el 11/11/2026)
Instagram va por **Buffer** (diario, sin límite mensual) y TikTok por **Metricool** (plan gratis: máx. 20
publicaciones publicadas al mes; se aprovechan TODAS). Hora: el MISMO DÍA de la ejecución, a la mejor hora entre 17:00 y 21:00.

### Hora
- getBestTimeToPostByNetwork (Metricool, brandId 7884043, tz Europe/Madrid) para tiktok e instagram del día
  siguiente; normaliza cada red por su máximo, suma y elige la mejor hora entre 17:00 y 21:00 (hora de Madrid).
- **Buffer usa UTC**: convierte la hora de Madrid a UTC con zoneinfo (invierno UTC+1, verano UTC+2), p. ej.
  `python3 -c "from datetime import datetime;from zoneinfo import ZoneInfo as Z;print(datetime(2026,11,12,18,0,tzinfo=Z('Europe/Madrid')).astimezone(Z('UTC')).strftime('%Y-%m-%dT%H:%M:%S.000Z'))"`.

### Instagram → Buffer (acción de GitHub `buffer-post`)
La clave de Buffer solo está en el secreto `BUFFER_API_KEY` del repo; nunca la pidas ni la escribas.
```
gh workflow run buffer-post.yml -R joseluisth01/viveconmigo-media -f cmd=post -f service=instagram \
  -f text="<texto>" -f due="<UTC ...Z>" -f video="<URL jsDelivr del mp4>" -f thumb_ms=<coverOffsetMs>
```
`coverOffsetMs` está en `videos/<archivo>.json` (la portada diseñada va en los últimos 0,3 s del vídeo).
Espera a que termine (`gh run list -R ... -w buffer-post -L 1`, `gh run watch <id> --exit-status`) y lee el
resultado con `gh run view <id> --log | grep RESULT_JSON`. Debe ser `PostActionSuccess` con el id del post.
El script solo publica en canales cuyo nombre contenga "viveconmigo" (nunca en los de BreathForce).
Para borrar un post: `-f cmd=delete -f post_id=<id>`. Para cambiar la hora: borrar y crear de nuevo.
Si la acción falla, NO reintentes más de una vez; avisa a José con el error.

### TikTok → Metricool (mientras quede cupo)
- Lee `metricool_usage.json`. Si el mes de publicación ya tiene 20, NO programes TikTok y dilo en el resumen.
- Comprueba con getBrandSettings que tiktokData = "viveconmigoapp".
- createScheduledPost SOLO con provider tiktok, autoPublish true, media = URL jsDelivr del mp4,
  videoThumbnailUrl = URL jsDelivr del -cover.jpg, tiktokData {title (frase corta del gancho, obligatorio),
  privacyOption PUBLIC_TO_EVERYONE, comentarios/dúo/pegar permitidos, commercialContentOwnBrand false,
  autoAddMusic false}. Sin música desde Metricool (ya va en el vídeo).
- Si se programa bien, suma 1 en `metricool_usage.json` para ese mes. Si Metricool rechaza por el límite, pon
  el contador a 20 y no insistas.
- **NUNCA** uses updateScheduledPost sobre una publicación a la que José le haya puesto música a mano.

### Texto del post (igual en las dos redes)
1-2 frases con pregunta o reto para comentarios + "Link en el perfil." + 4-6 hashtags
(#pisocompartido #compañerosdepiso #buscopiso #estudiantes #universidad + uno del tema).
Comprueba antes con curl que el mp4 y el -cover.jpg de jsDelivr (con el SHA del commit) devuelven 200.
**Límite de jsDelivr: 50 MB por paquete (el árbol entero del repo en ese commit).** Si devuelve 403 «Package size exceeded»,
quita del árbol (`git rm`) los .mp4 de `videos/` ya publicados hace más de una semana (siguen en el historial y sus
enlaces fijados a su commit siguen funcionando), haz commit + push y usa el SHA nuevo. Comprueba el tamaño con
`git ls-tree -r -l HEAD | awk '{s+=$4} END {print s/1048576}'` (que quede por debajo de ~45).

## Registro
Añadir una línea a `LOG.md` por vídeo: fecha de publicación · formato · gancho · hora · URL.
Leer `LOG.md` antes de empezar para no repetir formato ni tema de los últimos 6 vídeos.


### IMPORTANTE: cómo lanzar Instagram/Buffer desde la nube
`gh workflow run` da 403 en sesiones de la nube. Usa la cola: crea `queue/AAAA-MM-DD-slug.json` con
`{"service":"instagram","text":"...","due":"<UTC con Z>","video":"<url jsDelivr>","thumb_ms":<coverOffsetMs>}`,
haz commit + push a main (el vídeo ya debe estar subido y servido por jsDelivr). Eso lanza `buffer-post`; el resultado (RESULT_JSON)
se lee con `gh api repos/joseluisth01/viveconmigo-media/actions/runs/<id>/logs`.
