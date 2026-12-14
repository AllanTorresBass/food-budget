import { tutorialLessonSchema, type TutorialLesson } from "@/types/tutoriales";

function lesson(input: TutorialLesson): TutorialLesson {
  return tutorialLessonSchema.parse(input);
}

export const TUTORIAL_LESSONS: TutorialLesson[] = [
  lesson({
    slug: "la-app",
    kind: "journey",
    group: "intro",
    title: "Qué es Food Budget",
    durationMin: 1,
    videoUrl: "/tutoriales/la-app.mp4",
    relatedHref: "/tutoriales/fundamentos",
    relatedLabel: "Empezar Fundamentos",
    keywords: "intro para que cuando porque costear",
    paraQue:
      "Para saber cuánto te cuesta producir un plato o un producto antes de decidir cuánto cobrar. No es una caja registradora: es tu cuaderno de costos.",
    cuando:
      "Úsala cuando armes carta, subas precios, compres insumos, o cuando el margen “se ve bien” pero tú trabajas gratis.",
    porQue:
      "En Venezuela el costo de reposición cambia. Si no mides, cobras a ojo y el negocio come de tu bolsillo. Costear primero, cobrar después.",
    posterTone: "intro",
    chapters: [
      { title: "Para qué existe", seconds: 0 },
      { title: "Cuándo abrirla", seconds: 70 },
      { title: "Por qué ahora", seconds: 140 },
    ],
    transcript: [
      "Hola. Food Budget es una herramienta para costear comida de verdad: lo que compras, lo que se pierde, lo que va en la receta y lo que puedes pedir sin fundirte.",
      "No inventamos números. Tú mides, registras y actualizas. La app calcula el costo por gramo, por porción y un precio orientativo con margen y canal.",
      "Ábrela el día que armes un plato nuevo, el día que te llegue una factura más cara, o cuando alguien te pregunte “¿y si lo subimos a…?”. Ahí tienes datos, no ocurrencias.",
      "Todo lo que registres queda en este navegador hasta que conectemos la nube. Es educativa y gerencial: no sustituye a un contador.",
    ],
    checklist: [
      "Lee Para qué, Cuándo y Por qué en este hub.",
      "Elige Fundamentos si tu catálogo está vacío.",
      "O carga el ejemplo de panquecas para ver un caso resuelto.",
    ],
    traps: [
      "No uses la app para “inventar” un precio de mercado. Primero el costo, después el precio.",
      "Las celdas amarillas las escribes tú; las verdes las calcula el sistema. No las mezcles.",
    ],
    scriptBeats: [
      "Pantalla Inicio vacía. Narrar el título: costear antes de cobrar.",
      "Mostrar nav agrupada: Fundamentos → Operación → Análisis → Aprender.",
      "Abrir Tutoriales y señalar las tres tarjetas Para qué / Cuándo / Por qué.",
    ],
  }),
  lesson({
    slug: "fundamentos",
    kind: "journey",
    group: "fundamentos",
    title: "Del insumo al precio",
    durationMin: 1,
    videoUrl: "/tutoriales/fundamentos.mp4",
    relatedHref: "/insumos",
    relatedLabel: "Practicar en Insumos",
    keywords: "jornada fundamentos loop excel receta precio",
    paraQue:
      "Para completar el ciclo mínimo: registrar lo que compras, armar la ficha y obtener un precio con margen real.",
    cuando:
      "La primera semana, o cada vez que el catálogo esté vacío. Es tu recorrido de cuatro pasos.",
    porQue:
      "Sin este loop no hay operación que valga: compras, menú y auditoría se apoyan en un costo por porción honesto.",
    posterTone: "fundamentos",
    chapters: [
      { title: "Insumos", seconds: 0 },
      { title: "Merma (si aplica)", seconds: 120 },
      { title: "Receta", seconds: 210 },
      { title: "Precio", seconds: 330 },
    ],
    transcript: [
      "Este es el mismo flujo del Excel: MIS_INSUMOS, RENDIMIENTO, MI_RECETA y MI_PRECIO.",
      "Empiezas por el empaque completo: precio pagado y gramos, mililitros o unidades. La app te da el costo por unidad base.",
      "La merma es opcional. Solo mídela si el insumo no se usa entero. Si no hay desperdicio, pasa a la receta.",
      "En la receta escribes lo que usas, no lo que compraste. El costo por porción sale solo. Luego el precio: costo directo dividido entre uno menos margen menos fee del canal.",
    ],
    checklist: [
      "Registra al menos un insumo con empaque real.",
      "Mide merma solo si no usas el insumo completo.",
      "Arma una receta eligiendo insumos del catálogo.",
      "Guarda un escenario de precio con canal y margen.",
    ],
    traps: [
      "Saltar la receta e inventar un precio “de la competencia”.",
      "Aplicar merma en el insumo y otra vez en la receta (doble merma).",
    ],
    scriptBeats: [
      "Inicio → Tu recorrido. Completar Insumos con harina 1 kg.",
      "Saltar Rendimiento si no hay merma; explicar el badge Opcional.",
      "Receta de 6 porciones. Precio con canal mostrador.",
    ],
  }),
  lesson({
    slug: "operacion",
    kind: "journey",
    group: "operacion",
    title: "Comprar, stockear y vender",
    durationMin: 1,
    videoUrl: "/tutoriales/operacion.mp4",
    relatedHref: "/compras",
    relatedLabel: "Practicar en Compras",
    keywords: "jornada operacion compras inventario ventas mano obra gastos",
    paraQue:
      "Para que el costo deje de ser un cálculo de escritorio y refleje facturas, existencias, tu hora de trabajo y lo que realmente vendes.",
    cuando:
      "Cuando ya tienes fichas y empiezas a comprar, producir y cobrar de forma continua.",
    porQue:
      "Una receta desactualizada miente. La compra, el inventario y la venta son el rastro de por qué cambió el costo.",
    posterTone: "operacion",
    chapters: [
      { title: "Compras y tasa", seconds: 0 },
      { title: "Inventario y COGS", seconds: 90 },
      { title: "Tu hora y gastos", seconds: 200 },
      { title: "Ventas", seconds: 300 },
    ],
    transcript: [
      "Operar es registrar la vida real: la factura, la moneda, la tasa, lo que entra al stock y lo que sale cuando vendes.",
      "Cada compra debería justificar el nuevo costo del insumo. El inventario te dice qué tienes y cuánto te costó vender.",
      "Valora tu hora productiva —aunque seas el dueño— y anota alquiler o servicios una sola vez en Gastos, no dentro de cada plato.",
      "Las ventas guardan unidades y contribución: precio neto menos costo variable de ese momento.",
    ],
    checklist: [
      "Registra una compra con moneda y tasa.",
      "Revisa existencias en Inventario.",
      "Carga al menos una tarifa de mano de obra.",
      "Anota un gasto indirecto del periodo.",
      "Registra una venta de una receta costeada.",
    ],
    traps: [
      "Poner el alquiler otra vez en el precio del plato.",
      "Tratar al dueño como mano de obra a costo cero.",
    ],
    scriptBeats: [
      "Compras: factura en USD y tasa a VES.",
      "Inventario: stock y puente de costo de ventas.",
      "Mano de obra + Gastos + una venta.",
    ],
  }),
  lesson({
    slug: "analisis",
    kind: "journey",
    group: "analisis",
    title: "Menú y teórico vs real",
    durationMin: 1,
    videoUrl: "/tutoriales/analisis.mp4",
    relatedHref: "/menu",
    relatedLabel: "Practicar en Menú",
    keywords: "jornada analisis menu auditoria actividad",
    paraQue:
      "Para decidir qué plato proteger, cuál retocar y cuál sacar, y para explicar diferencias entre lo que debería haberse usado y lo que se usó.",
    cuando:
      "Cuando ya hay ventas del mismo periodo y quieres mirar el menú con datos, no con gusto personal.",
    porQue:
      "Sin análisis, un plato “rico” puede estar regalado. Y una diferencia de inventario no es automáticamente un robo.",
    posterTone: "analisis",
    chapters: [
      { title: "Ingeniería de menú", seconds: 0 },
      { title: "Teórico vs real", seconds: 140 },
      { title: "Actividad", seconds: 250 },
    ],
    transcript: [
      "El menú cruza popularidad y contribución: estrella, caballo, puzzle y perro. Cada cuadrante pide una acción distinta.",
      "La auditoría compara teórico (ventas × ficha) con real (conteo). Anota causa y dueño del seguimiento.",
      "Actividad es tu bitácora: qué cambió, cuándo, en qué pantalla y por qué. Sirve para no pelearte con un número huérfano.",
    ],
    checklist: [
      "Mira el menú solo si hay recetas y ventas.",
      "Registra una varianza con causa, no solo con kilos.",
      "Filtra Actividad por entidad cuando algo “no cuadra”.",
    ],
    traps: [
      "Clasificar el menú con una o dos ventas: no alcanza.",
      "Llamar “robo” a un error de ficha o de porción.",
    ],
    scriptBeats: [
      "Menú con varias ventas. Leer acciones de cada cuadrante.",
      "Auditoría de un insumo crítico.",
      "Actividad: exportar CSV.",
    ],
  }),
  lesson({
    slug: "caso",
    kind: "journey",
    group: "caso",
    title: "Caso: proteína → precio",
    durationMin: 1,
    videoUrl: "/tutoriales/caso.mp4",
    relatedHref: "/caso",
    relatedLabel: "Abrir el caso guiado",
    keywords: "jornada caso hamburguesa proteina ficha",
    paraQue:
      "Para recorrer un plato de verdad: pesar la proteína, armar la ficha, valorar tu hora y poner precio con canal.",
    cuando:
      "Cuando ya entendiste Fundamentos y quieres un walkthrough de un plato, no de un postre de ejemplo.",
    porQue:
      "La carne (o el insumo caro) es donde más se esconde la merma. Si no la mides, el margen es teatro.",
    posterTone: "caso",
    chapters: [
      { title: "Rendimiento de la proteína", seconds: 0 },
      { title: "Ficha del plato", seconds: 90 },
      { title: "Hora productiva", seconds: 180 },
      { title: "Canal y margen", seconds: 260 },
    ],
    transcript: [
      "El caso guiado sigue cuatro estaciones: rendimiento, receta, mano de obra y precio.",
      "Pesa bruto versus aprovechable una sola vez. Ese costo usable viaja a la ficha; no lo vuelvas a recortar en la receta.",
      "Incluye al menos la tarifa del dueño. El badge de rentable no aplica si trabajas gratis.",
      "En precio, el fee de la plataforma va en el denominador junto al margen. No es un markup ×3.",
    ],
    checklist: [
      "Abre Caso guiado y completa los cuatro checks.",
      "Aplica el costo usable una sola vez.",
      "Guarda tarifa de mano de obra y un escenario de canal.",
    ],
    traps: [
      "Doble merma en la proteína.",
      "Olvidar el fee del delivery en el precio.",
    ],
    scriptBeats: [
      "Pantalla /caso con los cuatro pasos.",
      "Rendimiento de proteína. Receta hamburguesa.",
      "Mano de obra y Precio con plataforma.",
    ],
  }),
  lesson({
    slug: "especialidades",
    kind: "journey",
    group: "especialidades",
    title: "Bebidas y procesos",
    durationMin: 1,
    videoUrl: "/tutoriales/especialidades.mp4",
    relatedHref: "/bebidas",
    relatedLabel: "Practicar en Bebidas",
    keywords: "jornada bebidas procesos jigger merma etapas",
    paraQue:
      "Para costear un trago por mililitro y una transformación de varias etapas sin contar la merma dos veces.",
    cuando:
      "Cuando trabajas botellas (ml) o un insumo que limpia, cocina y se porciona en cadena.",
    porQue:
      "El jigger y el proceso multi-etapa son donde más se duplica el desperdicio si copias el hábito de la receta seca.",
    posterTone: "especialidades",
    chapters: [
      { title: "Fraccionar ml", seconds: 0 },
      { title: "Proceso en cadena", seconds: 140 },
    ],
    transcript: [
      "En Bebidas eliges un insumo en ml y fraccionas: jigger, shot o copa. La botella ya tiene su costo; aquí no vuelves a aplicar merma.",
      "En Procesos encadenas etapas. El costo de compra se divide una sola vez entre el usable de la última etapa.",
    ],
    checklist: [
      "Registra una botella en ml y calcula un jigger.",
      "Modela un proceso de al menos dos etapas y aplica el costo una vez.",
    ],
    traps: [
      "Reaplicar merma en el trago.",
      "Registrar cada etapa como un rendimiento aparte que vuelve a dividir el mismo costo.",
    ],
    scriptBeats: [
      "Insumo ron 750 ml. Pantalla Bebidas: jigger.",
      "Procesos: limpieza → cocción. Aplicar una vez.",
    ],
  }),
  lesson({
    slug: "inicio",
    kind: "module",
    group: "aprender",
    title: "Inicio y siguiente paso",
    durationMin: 1,
    videoUrl: "/tutoriales/inicio.mp4",
    relatedHref: "/",
    relatedLabel: "Ir a Inicio",
    keywords: "dashboard alertas recorrido",
    paraQue: "Para ver qué está al día, qué pide atención y cuál es el siguiente paso del recorrido.",
    cuando: "Cada vez que abras la app. Es tu tablero, no un formulario más.",
    porQue: "Si no miras las alertas, un costo viejo se queda quieto y el precio miente.",
    posterTone: "aprender",
    chapters: [
      { title: "Vacío vs con datos", seconds: 0 },
      { title: "Alertas", seconds: 80 },
    ],
    transcript: [
      "Si no hay insumos ni recetas, Inicio te invita a cargar el ejemplo o a registrar el primer insumo.",
      "Con datos ves el recorrido, el food cost y la lista “Requiere atención”: recetas huérfanas, precios viejos, dueño sin tarifa.",
    ],
    checklist: [
      "Pon el nombre del negocio y la moneda de control.",
      "Sigue el botón Siguiente del recorrido.",
    ],
    traps: ["Ignorar las alertas de costo desactualizado."],
    scriptBeats: ["Inicio vacío. Cargar ejemplo. Mostrar alertas de mano de obra."],
  }),
  lesson({
    slug: "insumos",
    kind: "module",
    group: "fundamentos",
    title: "Insumos: costo por unidad",
    durationMin: 1,
    videoUrl: "/tutoriales/insumos.mp4",
    relatedHref: "/insumos",
    relatedLabel: "Practicar en Insumos",
    keywords: "empaque gramo ml unidad",
    paraQue: "Para pasar del precio del paquete al costo de cada gramo, mililitro o unidad.",
    cuando: "Siempre primero. Sin catálogo no hay receta ni compra.",
    porQue: "Si el empaque está mal (1 kg escrito como 1), el costo por gramo se dispara.",
    posterTone: "fundamentos",
    chapters: [
      { title: "Empaque completo", seconds: 0 },
      { title: "Unidad base", seconds: 90 },
    ],
    transcript: [
      "Escribe el empaque como lo compras: 1.000 g, no “un kilo a ojo”. Precio pagado entre cantidad da el costo unitario.",
      "1 kg = 1.000 g y 1 L = 1.000 ml. Si pagaste $2 por 1.000 g y ves $2 por gramo, revisa la cantidad.",
    ],
    checklist: [
      "Registra el insumo que más usas, con unidad correcta.",
      "Confirma que el costo unitario verde tenga sentido.",
    ],
    traps: ["Escribir 1 en vez de 1.000. Mezclar g y ml en el mismo insumo."],
    scriptBeats: ["Formulario harina 1000 g $2. Señalizar celda amarilla vs verde."],
  }),
  lesson({
    slug: "rendimiento",
    kind: "module",
    group: "fundamentos",
    title: "Rendimiento y merma",
    durationMin: 1,
    videoUrl: "/tutoriales/rendimiento.mp4",
    relatedHref: "/rendimiento",
    relatedLabel: "Practicar en Rendimiento",
    keywords: "merma bruto aprovechable",
    paraQue: "Para costear lo que sí usas cuando hay limpieza, pelado o cocción.",
    cuando: "Solo si el insumo no se usa completo. Si usas el paquete entero, este paso es opcional.",
    porQue: "La merma mal aplicada duplica el costo y te saca del mercado.",
    posterTone: "fundamentos",
    chapters: [
      { title: "Bruto vs usable", seconds: 0 },
      { title: "Una sola vez", seconds: 100 },
    ],
    transcript: [
      "Pesas bruto y aprovechable. El costo usable = lo que pagaste ÷ lo que queda.",
      "Si activas “usar costo aprovechable” en el insumo, no descuentes esa merma otra vez en la receta.",
    ],
    checklist: [
      "Mide una etapa con báscula, no de memoria.",
      "Aplica el costo usable una sola vez.",
    ],
    traps: ["Doble merma: en el insumo y otra vez en la ficha."],
    scriptBeats: ["Medición de proteína. Banner de doble merma. Toggle en el insumo."],
  }),
  lesson({
    slug: "recetas",
    kind: "module",
    group: "fundamentos",
    title: "Recetas y fichas",
    durationMin: 1,
    videoUrl: "/tutoriales/recetas.mp4",
    relatedHref: "/recetas",
    relatedLabel: "Practicar en Recetas",
    keywords: "ficha porcion cantidad usada",
    paraQue: "Para armar el costo total y por porción con insumos del catálogo, sin texto libre.",
    cuando: "Cuando ya tienes insumos. Cada plato o producto que vendas necesita ficha.",
    porQue: "La cantidad usada (300 g) no es la comprada (1 kg). Ahí se rompe el Excel a mano.",
    posterTone: "fundamentos",
    chapters: [
      { title: "Elegir del catálogo", seconds: 0 },
      { title: "Cantidad usada", seconds: 80 },
    ],
    transcript: [
      "Elige insumos de la lista. No escribas nombres a mano: si el insumo no está, regístralo primero.",
      "Errores frecuentes: 0,3 en vez de 300 g, mezclar unidades, olvidar las porciones.",
    ],
    checklist: [
      "Crea una receta con al menos un insumo y porciones > 0.",
      "Revisa el costo por porción calculado.",
    ],
    traps: ["0,3 vs 300 g. Insumos eliminados que dejan la ficha huérfana."],
    scriptBeats: ["Agregar líneas. Mostrar error de 0,3. Costo verde por porción."],
  }),
  lesson({
    slug: "precio",
    kind: "module",
    group: "fundamentos",
    title: "Precio, margen y canal",
    durationMin: 1,
    videoUrl: "/tutoriales/precio.mp4",
    relatedHref: "/precio",
    relatedLabel: "Practicar en Precio",
    keywords: "margen canal fee denominador",
    paraQue: "Para proponer un precio orientativo que cubra costo directo, margen y comisión del canal.",
    cuando: "Cuando la receta ya tiene costo por porción. Antes de publicar en una plataforma.",
    porQue: "Un markup ×3 ignora el fee. El fee y el margen van juntos en el denominador.",
    posterTone: "fundamentos",
    chapters: [
      { title: "La fórmula", seconds: 0 },
      { title: "Canal", seconds: 110 },
    ],
    transcript: [
      "Precio = costo directo ÷ (1 − margen − cargo del canal). Si la suma llega a 100%, no hay precio posible.",
      "Empaque y otros directos entran al costo. El margen no es utilidad neta: faltan gastos fijos y tu sueldo si no los metiste.",
    ],
    checklist: [
      "Elige receta, margen y canal.",
      "Comprueba que margen + fee sea menor a 100%.",
    ],
    traps: ["Meter el fee como un extra después, no en el denominador.", "Confundir contribución con utilidad."],
    scriptBeats: ["Comparar mostrador vs plataforma. Banner de preguntas antes de aceptar."],
  }),
  lesson({
    slug: "compras",
    kind: "module",
    group: "operacion",
    title: "Compras y tasa",
    durationMin: 1,
    videoUrl: "/tutoriales/compras.mp4",
    relatedHref: "/compras",
    relatedLabel: "Practicar en Compras",
    keywords: "factura moneda tasa proveedor",
    paraQue: "Para dejar rastro de lo que pagaste y actualizar el costo del insumo con la factura real.",
    cuando: "Cada vez que llega mercadería. No esperes a “fin de mes”.",
    porQue: "Sin tasa y fuente no puedes justificar un costo en VES el día que te auditen el número.",
    posterTone: "operacion",
    chapters: [
      { title: "Factura", seconds: 0 },
      { title: "Moneda y tasa", seconds: 90 },
    ],
    transcript: [
      "Registra proveedor, moneda original, tasa y de dónde salió esa tasa. El costo unitario del catálogo se actualiza.",
      "Necesitas al menos un insumo en el catálogo antes de cargar la factura.",
    ],
    checklist: ["Carga una factura con al menos una línea y tasa documentada."],
    traps: ["Olvidar la tasa y mezclar USD con VES como si fueran la misma unidad."],
    scriptBeats: ["Formulario de compra. Chip hacia inventario."],
  }),
  lesson({
    slug: "inventario",
    kind: "module",
    group: "operacion",
    title: "Inventario y costo de ventas",
    durationMin: 1,
    videoUrl: "/tutoriales/inventario.mp4",
    relatedHref: "/inventario",
    relatedLabel: "Practicar en Inventario",
    keywords: "stock cogs movimientos",
    paraQue: "Para ver qué tienes, cuánto vale y cuánto te costó vender según la ficha.",
    cuando: "Después de compras y cuando registres ventas. Es el puente entre comprar y vender.",
    porQue: "Si el stock solo crece, las ventas no están descontando. El COGS se queda corto.",
    posterTone: "operacion",
    chapters: [
      { title: "Existencias", seconds: 0 },
      { title: "Movimientos", seconds: 90 },
    ],
    transcript: [
      "Las compras suman. Las ventas deberían descontar el consumo de la ficha técnica.",
      "Un negativo es una alerta: vendiste más de lo que registraste, o la ficha no cuadra.",
    ],
    checklist: ["Revisa stock después de una compra.", "Mira el historial de movimientos."],
    traps: ["Ajustar stock “a ojo” sin movimiento. Ignorar negativos."],
    scriptBeats: ["Tabla de stock. Vista movimientos. Puente COGS."],
  }),
  lesson({
    slug: "mano-obra",
    kind: "module",
    group: "operacion",
    title: "Mano de obra productiva",
    durationMin: 1,
    videoUrl: "/tutoriales/mano-obra.mp4",
    relatedHref: "/mano-obra",
    relatedLabel: "Practicar en Mano de obra",
    keywords: "hora dueño tarifa",
    paraQue: "Para convertir lo que necesitas ganar en un costo por hora que sí trabajas produciendo.",
    cuando: "Antes de decir que un plato “deja”. Sobre todo si tú cocinas.",
    porQue: "El dueño gratis infla el margen. El badge de rentable no aplica.",
    posterTone: "operacion",
    chapters: [
      { title: "Horas productivas", seconds: 0 },
      { title: "Tarifa del dueño", seconds: 80 },
    ],
    transcript: [
      "No es el salario formal: es lo que necesitas que la hora de producción cubra.",
      "Incluye al menos tu tarifa. Luego puedes usarla en el precio por porción.",
    ],
    checklist: ["Guarda una tarifa con horas productivas reales, no las 24 del reloj."],
    traps: ["Usar horas de calendario en vez de horas de fogón."],
    scriptBeats: ["Formulario de tarifa. Banner del dueño."],
  }),
  lesson({
    slug: "gastos",
    kind: "module",
    group: "operacion",
    title: "Gastos indirectos",
    durationMin: 1,
    videoUrl: "/tutoriales/gastos.mp4",
    relatedHref: "/gastos",
    relatedLabel: "Practicar en Gastos",
    keywords: "alquiler servicios indirectos",
    paraQue: "Para reunir alquiler, luz y software en un solo lugar por periodo.",
    cuando: "Cada mes o cada periodo que quieras cubrir. No en cada receta.",
    porQue: "Si los metes otra vez en Precio, pagas el alquiler dos veces en el costeo.",
    posterTone: "operacion",
    chapters: [{ title: "Una vez, no en la ficha", seconds: 0 }],
    transcript: [
      "Registra el gasto, el monto y qué cubre. Son indirectos: no van línea a línea en la receta.",
      "El precio orientativo cubre costo directo; los fijos se miran aparte para ver si el margen aguanta.",
    ],
    checklist: ["Añade alquiler o un servicio del periodo."],
    traps: ["Duplicar el gasto dentro de Precio u “otros directos”."],
    scriptBeats: ["Alta de alquiler. Banner de no duplicar."],
  }),
  lesson({
    slug: "bebidas",
    kind: "module",
    group: "especialidades",
    title: "Bebidas: jigger y copa",
    durationMin: 1,
    videoUrl: "/tutoriales/bebidas.mp4",
    relatedHref: "/bebidas",
    relatedLabel: "Practicar en Bebidas",
    keywords: "ml jigger shot copa",
    paraQue: "Para pasar del costo de la botella al costo de un servicio medido.",
    cuando: "Cuando el insumo está en ml. Ron, vino, jarabe.",
    porQue: "Servir “a ojo” es merma invisible. El jigger la vuelve número.",
    posterTone: "especialidades",
    chapters: [{ title: "Fraccionar, no remarcar", seconds: 0 }],
    transcript: [
      "Elige la botella y el pour. El costo por ml ya vino del catálogo.",
      "No reaplicas merma: la botella se pagó completa. Aquí solo partes.",
    ],
    checklist: ["Calcula un jigger y un shot de la misma botella."],
    traps: ["Reaplicar merma en el trago."],
    scriptBeats: ["Botella 750 ml. Comparar jigger vs copa."],
  }),
  lesson({
    slug: "procesos",
    kind: "module",
    group: "especialidades",
    title: "Procesos multi-etapa",
    durationMin: 1,
    videoUrl: "/tutoriales/procesos.mp4",
    relatedHref: "/procesos",
    relatedLabel: "Practicar en Procesos",
    keywords: "transformacion etapas coccion",
    paraQue: "Para encadenar limpieza, cocción y porcionado con un solo costo de compra.",
    cuando: "Cuando un insumo cambia de forma varias veces antes de la receta.",
    porQue: "Cada etapa como rendimiento aparte vuelve a dividir el mismo bolívar.",
    posterTone: "especialidades",
    chapters: [{ title: "Cadena y usable final", seconds: 0 }],
    transcript: [
      "La salida de una etapa es la entrada de la siguiente. El costo usable = compra ÷ última salida.",
      "Aplícalo al insumo una sola vez, igual que en Rendimiento.",
    ],
    checklist: ["Completa dos etapas y aplica el costo al insumo."],
    traps: ["Doble merma por etapa."],
    scriptBeats: ["Dos etapas. Banner. Aplicar al insumo."],
  }),
  lesson({
    slug: "ventas",
    kind: "module",
    group: "operacion",
    title: "Ventas y contribución",
    durationMin: 1,
    videoUrl: "/tutoriales/ventas.mp4",
    relatedHref: "/ventas",
    relatedLabel: "Practicar en Ventas",
    keywords: "contribucion unidades canal",
    paraQue: "Para registrar unidades vendidas y ver qué deja cada producto después de su costo variable.",
    cuando: "Al cierre del servicio o del día, con la receta ya costeada.",
    porQue: "Sin ventas no hay menú que clasificar ni teórico de auditoría.",
    posterTone: "operacion",
    chapters: [
      { title: "Contribución", seconds: 0 },
      { title: "Mismo periodo", seconds: 90 },
    ],
    transcript: [
      "Contribución = precio neto − costo variable del momento. No es utilidad neta.",
      "Compara productos y canales del mismo periodo. Mezclar meses miente.",
    ],
    checklist: ["Registra una venta de una receta con costo por porción."],
    traps: ["Vender sin ficha. Comparar canales de meses distintos."],
    scriptBeats: ["Formulario de venta. Historial por canal."],
  }),
  lesson({
    slug: "menu",
    kind: "module",
    group: "analisis",
    title: "Ingeniería de menú",
    durationMin: 1,
    videoUrl: "/tutoriales/menu.mp4",
    relatedHref: "/menu",
    relatedLabel: "Practicar en Menú",
    keywords: "estrella caballo puzzle perro",
    paraQue: "Para cruzar popularidad y contribución y decidir qué proteger, subir o retirar.",
    cuando: "Cuando hay varias recetas con ventas del mismo criterio.",
    porQue: "El plato más pedido no siempre es el que deja. El menú te lo muestra.",
    posterTone: "analisis",
    chapters: [{ title: "Cuatro cuadrantes", seconds: 0 }],
    transcript: [
      "Estrella: alta venta y alta contribución. Caballo: se vende pero deja poco. Puzzle: deja, pero no se ve. Perro: ni se vende ni deja.",
      "Con pocas ventas la clasificación engaña. Espera a tener volumen.",
    ],
    checklist: ["Abre Menú solo con recetas y ventas. Lee la acción de cada cuadrante."],
    traps: ["Decidir con dos tickets. Usar periodos distintos entre platos."],
    scriptBeats: ["Tabla de menú. Leer acciones."],
  }),
  lesson({
    slug: "auditoria",
    kind: "module",
    group: "analisis",
    title: "Auditoría teórico vs real",
    durationMin: 1,
    videoUrl: "/tutoriales/auditoria.mp4",
    relatedHref: "/auditoria",
    relatedLabel: "Practicar en Auditoría",
    keywords: "varianza teorico real",
    paraQue: "Para explicar kilos de más o de menos: ficha, porción, merma o conteo.",
    cuando: "Tras un conteo o cuando un insumo crítico “se desaparece”.",
    porQue: "Una diferencia no es un veredicto. Primero el dato, después la causa, después el proceso.",
    posterTone: "analisis",
    chapters: [
      { title: "Teórico", seconds: 0 },
      { title: "Causa", seconds: 90 },
    ],
    transcript: [
      "Teórico = ventas × ficha. Real = lo que contaste. El valor de la diferencia usa el costo unitario.",
      "Causas frecuentes: porciones mayores, ficha vieja, mermas no anotadas, cortesías, error de conteo.",
    ],
    checklist: ["Registra una varianza con causa y, si puedes, un responsable."],
    traps: ["Saltar de la diferencia a acusar. No anotar la causa."],
    scriptBeats: ["Formulario. Banner de causas. Lista de auditorías."],
  }),
  lesson({
    slug: "actividad",
    kind: "module",
    group: "analisis",
    title: "Actividad: qué cambió",
    durationMin: 1,
    videoUrl: "/tutoriales/actividad.mp4",
    relatedHref: "/actividad",
    relatedLabel: "Practicar en Actividad",
    keywords: "historial eventos trazabilidad",
    paraQue: "Para ver quién cambió un costo, cuándo, en qué pantalla y de qué a qué.",
    cuando: "Cuando un número “ya no es el de ayer” y necesitas el rastro.",
    porQue: "Sin bitácora, el costeo se vuelve una pelea de memorias.",
    posterTone: "analisis",
    chapters: [{ title: "Filtro y exportar", seconds: 0 }],
    transcript: [
      "Cada alta, edición o borrado deja un evento con antes y después.",
      "Filtra por entidad y exporta CSV si lo vas a revisar fuera.",
    ],
    checklist: ["Cambia un insumo y confírmalo en Actividad."],
    traps: ["Borrar datos para “empezar limpio” sin exportar."],
    scriptBeats: ["Filtro por Insumos. Botón CSV."],
  }),
  lesson({
    slug: "ejemplo",
    kind: "module",
    group: "aprender",
    title: "Ejemplo de panquecas",
    durationMin: 1,
    videoUrl: "/tutoriales/ejemplo.mp4",
    relatedHref: "/ejemplo",
    relatedLabel: "Abrir el ejemplo",
    keywords: "panquecas caso resuelto",
    paraQue: "Para ver un caso ficticio resuelto del manual: insumos, receta y precio ya armados.",
    cuando: "Si quieres recorrer la app con números de juguete antes de usar los tuyos.",
    porQue: "Tocar celdas amarillas y ver verdes cambiar enseña más que un PDF.",
    posterTone: "aprender",
    chapters: [{ title: "Cargar y experimentar", seconds: 0 }],
    transcript: [
      "Harina, leche, huevo y azúcar. Uso de 300 g, 250 ml, 2 huevos y 30 g de azúcar para unas 6 porciones.",
      "Cargar el ejemplo reemplaza tus datos locales. Confirma si ya tenías catálogo.",
    ],
    checklist: ["Carga el ejemplo y cambia un precio de empaque. Mira el costo de la receta."],
    traps: ["Cargar el ejemplo encima de datos reales sin exportar."],
    scriptBeats: ["Botón cargar. Amarillo vs verde. Precio de las panquecas."],
  }),
];

export const JOURNEY_SEQUENCE: readonly string[] = [
  "la-app",
  "fundamentos",
  "operacion",
  "analisis",
  "caso",
  "especialidades",
];

export const MODULE_GROUPS: { group: TutorialLesson["group"]; title: string; slugs: readonly string[] }[] = [
  { group: "fundamentos", title: "Fundamentos", slugs: ["insumos", "rendimiento", "recetas", "precio"] },
  {
    group: "operacion",
    title: "Operación",
    slugs: ["compras", "inventario", "mano-obra", "gastos", "ventas"],
  },
  { group: "analisis", title: "Análisis", slugs: ["menu", "auditoria", "actividad"] },
  { group: "especialidades", title: "Especialidades", slugs: ["bebidas", "procesos"] },
  { group: "aprender", title: "Aprender haciendo", slugs: ["inicio", "ejemplo"] },
];

export const JOURNEY_MODULES: Record<string, readonly string[]> = {
  "la-app": ["inicio"],
  fundamentos: ["insumos", "rendimiento", "recetas", "precio"],
  operacion: ["compras", "inventario", "mano-obra", "gastos", "ventas"],
  analisis: ["menu", "auditoria", "actividad"],
  caso: [],
  especialidades: ["bebidas", "procesos"],
};

/** Continuous playlist: each journey intro + its modules; `ejemplo` follows `caso`. */
export const WALK_ORDER: readonly string[] = JOURNEY_SEQUENCE.flatMap((journeySlug) => {
  const modules = JOURNEY_MODULES[journeySlug] ?? [];
  const chunk = [journeySlug, ...modules];
  if (journeySlug === "caso") return [...chunk, "ejemplo"];
  return chunk;
});

const JOURNEY_LABELS: Record<string, string> = {
  "la-app": "Intro",
  fundamentos: "Fundamentos",
  operacion: "Operación",
  analisis: "Análisis",
  caso: "Caso guiado",
  especialidades: "Especialidades",
  aprender: "Aprender haciendo",
};

const bySlug = new Map(TUTORIAL_LESSONS.map((l) => [l.slug, l]));

export function getLessonBySlug(slug: string): TutorialLesson | undefined {
  return bySlug.get(slug);
}

export function getLessonByHref(href: string): TutorialLesson | undefined {
  const path = href.split("?")[0] ?? href;
  return (
    TUTORIAL_LESSONS.find((l) => l.kind === "module" && l.relatedHref === path) ??
    TUTORIAL_LESSONS.find((l) => l.relatedHref === path)
  );
}

export function lessonsOfKind(kind: TutorialLesson["kind"]): TutorialLesson[] {
  return TUTORIAL_LESSONS.filter((l) => l.kind === kind);
}

/** Parent journey slug for TOC / sequence label (ejemplo → caso). */
export function parentJourneySlug(slug: string): string | undefined {
  if (JOURNEY_SEQUENCE.includes(slug)) return slug;
  if (slug === "ejemplo") return "caso";
  const group = Object.entries(JOURNEY_MODULES).find(([, slugs]) => slugs.includes(slug));
  return group?.[0];
}

export interface WalkPosition {
  index: number;
  total: number;
  journeySlug: string;
  journeyLabel: string;
  label: string;
}

export function walkPosition(slug: string): WalkPosition | undefined {
  const index = WALK_ORDER.indexOf(slug);
  if (index < 0) return undefined;
  const journeySlug = parentJourneySlug(slug) ?? slug;
  const journeyLabel = JOURNEY_LABELS[journeySlug] ?? journeySlug;
  const total = WALK_ORDER.length;
  return {
    index,
    total,
    journeySlug,
    journeyLabel,
    label: `Lección ${index + 1} de ${total} · ${journeyLabel}`,
  };
}

export interface JourneyOutlineItem {
  slug: string;
  kind: TutorialLesson["kind"];
}

/** Journey intro + sibling modules (and ejemplo under caso) for the TOC. */
export function journeyOutline(slug: string): JourneyOutlineItem[] {
  const journeySlug = parentJourneySlug(slug);
  if (!journeySlug) return [];
  const modules = JOURNEY_MODULES[journeySlug] ?? [];
  const items: JourneyOutlineItem[] = [
    { slug: journeySlug, kind: "journey" },
    ...modules.map((s) => ({ slug: s, kind: "module" as const })),
  ];
  if (journeySlug === "caso") {
    items.push({ slug: "ejemplo", kind: "module" });
  }
  return items;
}

export function neighborSlugs(slug: string): { prev?: string; next?: string } {
  const i = WALK_ORDER.indexOf(slug);
  if (i < 0) return {};
  return {
    prev: i > 0 ? WALK_ORDER[i - 1] : undefined,
    next: i < WALK_ORDER.length - 1 ? WALK_ORDER[i + 1] : undefined,
  };
}

/** Next lesson after lastSlug, or first unviewed in the walk, or first walk item. */
export function continueSlug(progress: {
  lastSlug?: string;
  lessons: Record<string, { viewedAt?: string; completedAt?: string } | undefined>;
}): string {
  if (progress.lastSlug) {
    const next = neighborSlugs(progress.lastSlug).next;
    if (next) return next;
    if (WALK_ORDER.includes(progress.lastSlug)) return progress.lastSlug;
  }
  const firstUnviewed = WALK_ORDER.find((s) => !progress.lessons[s]?.viewedAt);
  return firstUnviewed ?? WALK_ORDER[0] ?? "la-app";
}
