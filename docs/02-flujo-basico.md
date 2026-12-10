# 02 — Flujo básico (Excel → Food Budget)

Recorrido de cinco pasos de **Aprende a Costear**, mapeado a la app.

| Paso | Excel | App | Objetivo |
|------|-------|-----|----------|
| 1 | `MIS_INSUMOS` | `/insumos` | Costo por g / ml / unidad |
| 2 | `RENDIMIENTO` | `/rendimiento` | Merma y rendimiento por etapa |
| 3 | `MI_RECETA` | `/recetas` | Costo de preparación y por porción |
| 4 | `MI_PRECIO` | `/precio` | Empaque, margen, canal → precio orientativo |
| 5 | `EJEMPLO_RESUELTO` | `/ejemplo` | Caso panquecas |

Pantalla de arranque: `/` (equivalente a `EMPIEZA_AQUI`).

## Qué hace cada paso

### 1. Insumos

Escribes nombre, unidad base, contenido del empaque y precio pagado.  
`costo_unitario = precio_empaque ÷ cantidad_empaque`.

### 2. Rendimiento

Compras 1.000 g de papa → quedan 850 g → merma 15 %, rendimiento 85 %.  
Si aplicas costo aprovechable al insumo, **no** vuelvas a descontar la merma en la receta.

### 3. Receta

Selecciona insumos por FK (autocomplete). Cantidad = lo usado, no lo comprado.  
`costo_porción = Σ(costo_línea) ÷ porciones`.

### 4. Precio

Suma empaque y otros directos. Margen sobre venta:

`precio = costo_directo ÷ (1 − margen − fee_canal)`

La contribución estimada **no** es utilidad neta.

### 5. Ejemplo

Harina/Leche/Huevo/Azúcar → total ≈ $1,511 → 6 porciones ≈ $0,252/porción.

## Módulos avanzados (manual completo)

| Módulo | App |
|--------|-----|
| Compras / inventario | `/compras`, `/inventario` |
| Mano de obra | `/mano-obra` |
| Ventas / contribución | `/ventas` |
| Ingeniería de menú | `/menu` |
| Auditoría | `/auditoria` |
