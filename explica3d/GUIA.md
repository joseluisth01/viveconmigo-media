# Vídeos 3D de Vive Conmigo (motor `explica3d/`)

Desde el 11/12/2026 **todos los vídeos diarios se hacen con este motor**. Es la estética que José aprobó el 10/12:
escenas 3D low-poly en tonos claros de la marca (crema, terracota, verde oliva, mostaza), un piso visto como maqueta
desde arriba, personajes sencillos, fichas y tarjetas limpias encima, subtítulos palabra a palabra en tinta con la
palabra que suena en terracota, voz en off y música alegre.
**Referencia obligatoria:** `videos/2026-12-10-lanzamiento-3d/` (guion.json + main.js) y su resultado
`../videos/2026-12-10-lanzamiento-3d.mp4`. Léelo entero antes de escribir uno nuevo: casi todo se hace copiándolo y adaptándolo.

## Lo que José NO quiere (10/12)
- Nada de aspecto de suspense, terror o noche: ni escenas oscuras, ni siluetas negras, ni luces de discoteca, ni humo.
  Siempre de día, luminoso, alegre (el `livingRoom` nocturno del primer intento se descartó).
- Nada de relleno (música alta, platos, fiestas) como tema principal. El vídeo tiene que explicar lo que hace la web.

## Lo que hay que contar (temas principales)
1. Conoces a tus compis **antes de entrar a vivir**: en cada piso ves quién vive, su edad, si **estudia o trabaja**,
   **qué estudia**, sus horarios, si fuma, si tiene mascota…
2. Tu **% de compatibilidad** con cada uno al rellenar tu perfil de convivencia.
3. **Filtros por personas**: pisos con gente que estudia lo mismo que tú, solo con gente que trabaja, idiomas, edad…
   (solo filtros que existen de verdad: lista en `explica/GUIA.md`, sección "Filtros REALES").
4. **Un inquilino puede subir su piso o habitación** para buscar compi sin ser el propietario.
5. Es **gratis**, en vive-conmigo.es. Cierre: «Busca por las personas, no por las paredes.»
Los vídeos diarios cogen UN tema de convivencia (los de PLAYBOOK) y lo resuelven con estas funciones (sobre todo 1-3),
o son un caso concreto (un perfil + un filtro). Cada 4-5 días, uno centrado en el punto 4.

## Cómo se hace (desde la raíz del repo, con `LANG=C.UTF-8`)
1. Crea `explica3d/videos/<slug>/guion.json` y `explica3d/videos/<slug>/main.js` (copia los de la referencia).
   `<slug>` = `AAAA-MM-DD-tema`.
2. `node explica3d/render.js <slug> --probe t1,t2,...` (8-12 instantes, uno o dos por escena en el momento con más cosas).
   La primera vez genera la voz (~20 s). Imprime la duración y las escenas. **MIRA la hoja** `explica3d/out/<slug>-sheet.jpg`
   con Read: que nada se corte, que las fichas no tapen los subtítulos, que el piso entre en el encuadre, que no haya
   cámaras atravesando personajes. Corrige y repite hasta que esté bien.
3. `node explica3d/render.js <slug> --cover` y mira la portada (`cover_ms` del guion: el momento con más información).
4. `node explica3d/render.js <slug>` → `videos/<slug>.mp4`, `-cover.jpg` y `.json` (coverOffsetMs). Tarda ~5-6 min para
   30 s. `--only <escena>` repite solo una escena. Mira 3-4 fotogramas del mp4 final (`ffmpeg -ss t -i … -frames:v 1`).

## guion.json
```json
{ "voice": "es-ES-ElviraNeural", "rate": "+10%", "music": "<id de assets/music/catalog.json>", "cover_ms": 9500,
  "scenes": [ {"id": "hook", "vo": [{"t": "¿Y si pudieras conocer a tus compañeros de piso antes de entrar a vivir?"}]}, … ] }
```
- Voz: `es-ES-ElviraNeural` (la del vídeo aprobado) o `es-ES-AlvaroNeural`; `rate` +8 a +12 %. Frases claras y cercanas.
- 5-7 escenas, **25-35 s**, 70-90 palabras. Música `alegre` o `chill` (nunca `tension`), sin repetir las de los últimos 6 vídeos.
- "vive-conmigo.es" se dice "Vive Conmigo punto es" y en la escena va `merge: [['Vive', 'es', 'vive-conmigo.es']]`.

## main.js (escenas)
Cada escena: `{ id, pre, post, scene, sfx:[{at, k, v}], update(t, c){… return camara}, overlay(g, t, c){…}, noMark? }`.
`c('palabra', n, desfase)` = segundo en que se dice esa palabra en la escena (para sincronizar todo con la voz).
`sfx`: `pop`, `tap`, `ding`, `whoosh`. Todo debe ser función pura de `t` (se renderiza en cualquier orden).
Piezas de la referencia que se reutilizan:
- **`DH`**: el piso-maqueta (3 habitaciones a la izquierda, pasillo/salón a la derecha, habitación libre al fondo derecha),
  con Lucía, Marta, Dani, Tú y Noa; `DH.animate(t, {wave, tu, noa, free})`. Cambia ropa, pelo, nombres y muebles
  (`person({skin, shirt, pants, hair:'short'|'long'|'bun'|'bob'|'curly'|'buzz', hc, beard})`) para que no salga siempre igual.
- **Encuadres**: `HERO(t)` (vista general orbitando), `PLAN` (planta: habitaciones a la izquierda, fichas a la derecha).
- **`profileCard`** (engine.js): ficha de compañero con filas que aparecen con la voz (icono + texto).
  Iconos: `grad` (estudia), `brief` (trabaja), `sun`, `moon`, `clock`, `nocig`, `cig`, `paw`, `heart`, `key`, `euro`,
  `camera`, `ruler`, `music`, `check`, `cake`.
- **`ring`**: % de compatibilidad. **`card`**: etiqueta/tarjeta (con `sub`). **`FL`**: tres pisos pequeños + panel de filtros
  como en /buscar, atenuando los que no encajan. **Móvil** de la escena `inquilino` (publicar habitación como inquilino).
- Panel final de la escena `cta` (logo, «Busca por las personas, no por las paredes.», vive-conmigo.es, «Gratis»).
Si hace falta un sitio nuevo (cocina, baño, salón por dentro), constrúyelo con `box/cyl/sphere` en la misma paleta clara
y con `lights(s)`; mira el `livingRoom('day')` de la primera versión en el historial de git si quieres una base.

## Reglas de pantalla
- Lienzo 1080×1920. Subtítulos en y≈330 (no pongas nada importante de y 200 a 460). Nada importante por debajo de y=1680
  ni a la derecha de x=950 entre y 900-1650 (botones de TikTok).
- Gancho visual + pregunta en el primer segundo y medio. Siempre hay algo moviéndose (cámara, personajes, tarjetas).
- Nada de ciudades, cifras inventadas ni testimonios. Nombres, edades, % y precios son de los personajes (ilustrativos).
- Sin emojis en pantalla. Marca de agua `@VIVECONMIGOAPP` en y=1660 (se quita en la escena final con `noMark: true`).

## Enseñar la web real (`explica3d/web.js`, desde el 17/12/2026)
Ejemplo completo: `videos/2026-12-17-tablon-de-personas/` (tablón 3D en la pared + móvil gigante con /tablon en movimiento).
- Capturas en `assets/web/AAAA-MM-DD/` (móvil 390 px a 2x, recortadas a ~2200 px CSS; `coords.json` con las posiciones). Una captura
  por estado (antes/después de pulsar un filtro). Antes de capturar: rechazar cookies, ocultar contadores, zonas y anuncios con ciudad.
- `loadImages(base, nombres)` (con `await`), `phone3d(escena)` → `.show(imgA, scrollCSS, imgB, mezcla)`, `.screen(cam, x, y)`;
  `cursor3d(movil).at(x, y, pulsación, visible)`; `tapWave`, `lens` (lupa: recorte real ampliado) y `mark` (anillo). Todo en px CSS.
- Esperar a las fuentes (`document.fonts.load`) antes de crear texturas con texto. Personajes a la altura de los ojos: usar `mkp` del ejemplo
  (pelo más alto, ojos y sonrisa); para saludar hacia fuera, `raz` positivo.
- El 17/12 la web ya no muestra las etiquetas «muestra»: el vídeo pone «Anuncios de muestra» encima.
