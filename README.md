# Food Budget

Plataforma de costeo gastronómico (español) basada en **Aprende a Costear** y **Costear para Crecer**.

**Regla de oro:** costear primero, cobrar después. Mide, registra y actualiza — no inventes números.

## Stack

- Next.js (App Router) + TypeScript + Tailwind
- Drizzle ORM + Neon Postgres
- Better Auth (email/password + organizations)
- Vercel

El MVP del ciclo insumos → rendimiento → receta → precio funciona en el navegador (`localStorage`) sin base de datos. Neon + auth habilitan multi-negocio en la nube.

## Arranque local

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Scripts

| Script | Descripción |
|--------|-------------|
| `pnpm dev` | Servidor de desarrollo |
| `pnpm build` | Build de producción |
| `pnpm test` | Tests de fórmulas |
| `pnpm db:push` | Empuja schema a Neon |
| `pnpm db:seed` | Semilla ejemplo panquecas |
| `pnpm db:studio` | Drizzle Studio |

## Neon + Vercel

```bash
vercel login
vercel link --yes --project food-budget
vercel integration add neon
vercel env pull .env.local --yes

# Secret de auth
node -e "require('crypto').randomBytes(32).toString('base64url')" | vercel env add BETTER_AUTH_SECRET development
vercel env pull .env.local --yes

pnpm db:push
pnpm db:seed
```

## Documentación

Ver [`docs/README.md`](docs/README.md). Fuentes originales en [`doc/`](doc/).

## Engineering rules

Cursor rules live in [`.cursor/rules/`](.cursor/rules/). PR checklist: [`docs/engineering/CODE_REVIEW_CHECKLIST.md`](docs/engineering/CODE_REVIEW_CHECKLIST.md).

```bash
pnpm check          # hygiene + tests + tsc
pnpm check:hygiene  # no console.* / any
```

## Rutas

| Ruta | Función |
|------|---------|
| `/` | Negocio + recorrido |
| `/insumos` | Catálogo y costo unitario |
| `/rendimiento` | Merma / rendimiento |
| `/recetas` | Fichas técnicas |
| `/precio` | Margen y canales |
| `/compras` | Compras multimoneda |
| `/inventario` | Movimientos y COGS |
| `/mano-obra` | Hora productiva |
| `/gastos` | Gastos indirectos |
| `/bebidas` | Jigger / shot / copa |
| `/procesos` | Transformación multi-etapa |
| `/ventas` | Contribución |
| `/menu` | Ingeniería de menú |
| `/auditoria` | Teórico vs real |
| `/caso` | Caso guiado integrado |
| `/ejemplo` | Caso panquecas |
| `/docs` | Índice de docs |

## Disclaimer

Herramienta educativa/gerencial. No sustituye asesoría contable, tributaria, laboral, legal ni sanitaria.
