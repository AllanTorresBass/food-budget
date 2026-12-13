# Food Budget — Documentación de costeo

Síntesis operativa de **Aprende a Costear** y **Costear para Crecer** (Chef Julio Rodríguez · Consultoría Gastronómica), mapeada a la app Food Budget.

> **Alcance:** educativo y gerencial. No es asesoría contable, tributaria, laboral, legal ni sanitaria. En Venezuela verifica obligaciones con profesionales habilitados. Los ejemplos numéricos son ficticios.

## Índice

1. [Fundamentos](./01-fundamentos.md)
2. [Flujo básico (Excel → app)](./02-flujo-basico.md)
3. [Fichas, rendimiento y mermas](./03-fichas-merma.md)
4. [Compras e inventario](./04-inventario-compras.md)
5. [Precio, margen y canales](./05-precio-canales.md)
6. [Auditoría teórico vs real](./06-auditoria.md)
7. [Modelo de datos y fórmulas](./07-modelo-datos.md)

## Regla de oro

**Costear primero. Cobrar después.** No inventes datos: pesa, registra facturas y actualiza cuando cambien precios.

## Colores (UI / Excel)

| Color | Significado | Acción |
|-------|-------------|--------|
| Amarillo | Dato manual | Escribes tú |
| Verde | Cálculo automático | No reemplazar |
| Azul | Orientación | Leer |

## Ingeniería

- Cursor rules: [`.cursor/rules/`](../.cursor/rules/)
- Checklist de PR: [`engineering/CODE_REVIEW_CHECKLIST.md`](./engineering/CODE_REVIEW_CHECKLIST.md)
- Videos de tutoriales: [`engineering/how-to-make-a-tutorial-video.md`](./engineering/how-to-make-a-tutorial-video.md)

## Fuentes originales

- [`doc/Document from Allan Torres (1).pdf`](../doc/Document%20from%20Allan%20Torres%20(1).pdf) — guía paso a paso
- [`doc/Document from Allan Torres.pdf`](../doc/Document%20from%20Allan%20Torres.pdf) — manual completo
- [`doc/Document from Allan Torres.xlsx`](../doc/Document%20from%20Allan%20Torres.xlsx) — Excel básico

## Glosario breve

| Término | Significado |
|---------|-------------|
| Insumo | Ingrediente o material comprado |
| Unidad base | g, ml o unidad |
| Costo unitario | Costo por g/ml/unidad del empaque |
| Rendimiento | Parte aprovechable tras una etapa |
| Merma | Parte perdida |
| Ficha técnica | Receta documentada con costos |
| Margen | % del precio tras cubrir el costo considerado |
| Contribución | Venta neta − costos variables |
| Costo de reposición | Estimación de reponer hoy |
| Utilidad neta | Tras todos los costos y gastos |

## Limitaciones de la versión básica / MVP

No sustituye nómina, impuestos, inventario contable completo ni un ERP. El margen orientativo **no garantiza** utilidad neta.
