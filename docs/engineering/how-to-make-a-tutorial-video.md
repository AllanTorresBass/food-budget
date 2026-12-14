# Cómo hacer un video de tutorial (Food Budget)

Grabas la pantalla real, armás un video corto narrado en español y lo publicás en el hub de Tutoriales. Cada lección es una serie de stills, una voz, y subtítulos. La app reproduce el archivo desde `public/tutoriales/`.

Food Budget · Costear primero. Cobrar después.

## Antes de empezar

Necesitás:

- La app corriendo en local (`pnpm dev`)
- Python con Pillow
- Node
- `ffmpeg` (el instalado en macOS suele no traer filtro de texto; las palabras en el cuadro se dibujan con Pillow, no con `ffmpeg`)
- Fuentes `Arial.ttf` y `Arial Bold.ttf` en `/System/Library/Fonts/Supplemental/`

**Marca**

| Token | Valor |
| :---- | :---- |
| Verde primario (barra) | `#0d6a49` |
| Fondo claro | `#f4f7f4` / blanco `#FFFFFF` |
| Texto | `#111b15` / blanco en barras oscuras |
| Advertencia (amarillo manual) | `#d9930d` — solo si enseñas celdas manuales |
| Logo | Marca de texto **Food Budget** (o monograma FB). No uses logos de otras apps. |

**Catálogo vivo:** [`src/lib/tutoriales/catalog.ts`](../../src/lib/tutoriales/catalog.ts). El `slug` de la lección es el nombre del archivo (`recetas` → `public/tutoriales/recetas.mp4`). Los `scriptBeats` y `transcript` de esa lección son el guion base.

**Walk continuo:** `WALK_ORDER` aplana cada jornada (`JOURNEY_SEQUENCE` + `JOURNEY_MODULES`) y coloca `ejemplo` después de `caso`. Prev/siguiente en el player siguen ese orden (puente al final de cada cadena). Si agregás una lección nueva, metela en `JOURNEY_MODULES` (o en el punto de `WALK_ORDER` que corresponda) para que no quede huérfana.

| Lección (slug) | Qué puede hacer la grabación | Qué evitar |
| :---- | :---- | :---- |
| `la-app`, `inicio` | Mostrar Inicio vacío o con ejemplo. Abrir Tutoriales. | Inventar precios “de mercado”. |
| `fundamentos`, `insumos`, `recetas`, `precio` | Registrar datos de juguete o cargar **Ejemplo de panquecas**. | Números reales de un cliente sin permiso. |
| `rendimiento`, `procesos` | Una medición de merma de demo. | Aplicar merma dos veces (doble merma). |
| `ejemplo` | Cargar / restaurar ejemplo **solo** si avisás que reemplaza datos locales. | Cargar encima de un catálogo real sin backup. |
| `compras`, `ventas`, `mano-obra`, `gastos` | Formularios con datos ficticios. | Secretos, tasas bancarias reales, contraseñas. |
| `bebidas` | Botella en ml de demo. | Reaplicar merma en el trago. |
| `menu`, `auditoria`, `actividad` | Datos de demo suficientes. | Acusar “robo” ante una diferencia. |
| `caso` | Walkthrough proteína → precio. | Saltar la valoración de la hora del dueño. |

&nbsp;

## 1. Capturar la pantalla real

1. Abrí Food Budget en local (p. ej. `http://127.0.0.1:3001`). Preferí tema claro para el video didáctico.  
2. Recorré las pantallas en el orden de `scriptBeats` de la lección. Un still por paso, más una tarjeta de título y una de cierre (las dibujás después).  
3. Capturá el panel del navegador a tamaño natural. Un device size forzado + captura full-page suele tilear la imagen. Mejor un screenshot normal del viewport.  
4. Nombrá los archivos en orden: `01-open.png`, `02-form.png`. Guardalos **fuera del repo** hasta terminar el video (una carpeta temp alcanza).  
5. Revisá cada still. Menús abiertos en el paso que enseña ese menú. El texto que la narración menciona debe leerse. Señalá celdas **amarillas** (manual) vs **verdes** (calculadas) cuando el paso lo pida.

## 2. Escribir la narración

Una frase corta hablada por still. **Tuteo**, español de Venezuela/LatAm, tono de compañera de cocina — clara, no infantil. Misma voz que el producto: *“Descubre cuánto cuesta producir antes de decidir cuánto cobrar.”*

- Los hechos deben coincidir con la app y con `transcript` / `traps` del catálogo.  
- Decí “costo unitario”, “margen”, “canal” como en la UI.  
- Nunca inventes un número de costeo: medí, registrá, actualizá.  
- Si mostrás variables o claves, en voz decilas en palabras; en pantalla pueden verse en mayúsculas.

## 3. Hacer la voz

Usá una voz **en español**, tuteo, un poco más lenta.

**Pipeline del repo:** `node scripts/tutoriales/tts.mjs {slug}` usa **edge-tts** (`es-VE-PaolaNeural`, rate `-5%`, pitch `+3Hz`). Si Edge no responde, cae a `msedge-tts` y por último a **macOS `say -v Paulina`**. Forzá Mac con `TUTORIAL_TTS=mac`.

1. Voz preferida: `es-VE-PaolaNeural` (alternativa: `es-CO-SalomeNeural` vía `TUTORIAL_TTS_VOICE`).  
2. Pasá rate/pitch como `--rate=-5%` / `--pitch=+3Hz` (un solo argv); si no, argparse trata `-5%` como otra opción.  
3. Dependencias: `scripts/tutoriales/.tts-venv` (`uv venv` + `uv pip install edge-tts`) y `scripts/tutoriales/tts-vendor` para el fallback.  
4. Los MP3 quedan en `.tutoriales-build/{slug}/audio/` (scratch; no commitear).  
5. Escuchá una vez. Si una palabra falla, reescribí el beat en `scripts/tutoriales/narration/{slug}.json` y regenerá.

&nbsp;

## 4. Dibujar cada cuadro

Cada cuadro es **1920×1080**. Pillow lo dibuja. La imagen se queda quieta el tiempo del audio de esa línea, más ~0,75 s, y **mínimo 4,4 s**.

1. Lienzo blanco (o `#f4f7f4`) y una barra superior de **10 px** en `#0d6a49`.  
2. En título y cierre: centrar la marca **Food Budget**, un titular corto en negrita, y una línea de apoyo. El cierre puede sumar una o dos líneas (*Costear primero. Cobrar después.*).  
3. En un paso: escalar el screenshot a **1080 px** de ancho, alto máximo **860**. Centrarlo a **40 px** del borde superior. Borde gris claro.  
4. Desde **y = 940**, barra negra. A la izquierda un cuadrado redondeado verde con el número de paso en blanco; a la derecha el caption corto del paso en blanco.  
5. Si el caption no cabe, reducí el tipo hasta que entre. Tipografía Inter o Arial. Titulares cortos.

## 5. Armar el video

Cada cuadro + su MP3 → clip; luego concatená. Fade in 0,2 s y fade out 0,25 s. Rellená el audio para igualar la duración del cuadro.

```sh
ffmpeg -y -loop 1 -framerate 30 -t DURATION -i frame.png -i line.mp3 \
  -vf "fade=t=in:st=0:d=0.2,fade=t=out:st=FADE_OUT:d=0.25,format=yuv420p" \
  -af "apad=whole_dur=DURATION" -t DURATION \
  -c:v libx264 -pix_fmt yuv420p -c:a aac -b:a 160k \
  -movflags +faststart step.mp4
```

&nbsp;

Lista de clips y concat con copy:

```sh
ffmpeg -y -f concat -safe 0 -i list.txt -c copy -movflags +faststart tutorial.mp4
```

&nbsp;

Guardá el archivo terminado en:

- `public/tutoriales/{slug}.mp4` — la app lo reproduce  
- Opcional: copia de trabajo junto a notas en `docs/engineering/` **no** es obligatoria; preferí no versionar MP4 enormes dos veces

Tamaño: preferí un MP4 razonable (&lt; ~15 MB por lección corta). Si el repo se hincha, hosteá en YouTube/Vimeo unlisted y poné esa URL en `videoUrl` en su lugar.

## 6. Agregar subtítulos

Los subtítulos siguen la voz. La barra negra del cuadro es solo la etiqueta del paso. La pista es un `.vtt` aparte.

1. Detectá silencios:

```sh
ffmpeg -i public/tutoriales/{slug}.mp4 \
  -af silencedetect=noise=-35dB:d=0.35 -f null -
```

&nbsp;

2. Un silencio &gt; ~0,9 s suele ser el corte entre pasos.  
3. Un cue por oración hablada. Empezá cuando empieza la frase y mantenelo hasta la siguiente.  
4. Cortá líneas ~46 caracteres. Colocá cada cue en `line:78%` para que quede encima de la barra del paso.  
5. Guardá `public/tutoriales/{slug}.vtt`.

```
WEBVTT

00:00:00.000 --> 00:00:02.270 line:78% align:middle size:80%
Así registrás tu primer insumo.
```

&nbsp;

El reproductor (`VideoPlayer`) carga el `.vtt` junto al MP4 y activa subtítulos cuando hay metadata. Estilos de cue: clase `.tutorial-player::cue` en `src/app/globals.css`.

## 7. Publicarlo en Tutoriales

1. En [`src/lib/tutoriales/catalog.ts`](../../src/lib/tutoriales/catalog.ts), en la lección con ese `slug`, seteá:

```ts
videoUrl: "/tutoriales/recetas.mp4",
```

2. Ajustá `durationMin` al largo real (redondeado hacia arriba a minutos).  
3. Revisá que `transcript`, `checklist` y `traps` sigan alineados con lo que se ve y se oye.  
4. Abrí `/tutoriales/{slug}` en la app. Confirmá título, duración, subtítulos, barra de secuencia, prev/siguiente (dock móvil / header desktop) y que “Practicar en …” lleva a la pantalla correcta.  
5. Borrá la carpeta temp (frames, audio, `node_modules` del TTS). Commit: MP4 + VTT + cambio de catálogo + esta guía si cambió. Sin secretos ni datos de clientes.

**Alternativa remota:** si `videoUrl` es un enlace de YouTube o Vimeo, el player embebe ese video (sin `.vtt` local). Preferí MP4 local cuando querés subtítulos y offline en el mismo repo.

## Checklist

| Check | Listo cuando |
| :---- | :---- |
| Pantalla | Cada still es la app real, en orden, con el paso visible. |
| Efectos | No cargaste el ejemplo sobre datos reales sin avisar. No inventaste costos. No aplicaste doble merma. |
| Voz | Español, tuteo, un poco lenta. Sin contraseñas ni tasas reales. |
| Imagen | 1920×1080, barra verde `#0d6a49`, barra negra de paso, marca solo en título y cierre. |
| Subtítulos | Coinciden con la voz, van encima de la barra, se ven al reproducir. |
| App | `videoUrl` apunta a `/tutoriales/{slug}.mp4` (o URL remota). El hub deja de mostrar “Guía escrita”. |

&nbsp;

**Food Budget.** Costear primero. Cobrar después.
