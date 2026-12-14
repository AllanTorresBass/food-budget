/**
 * Per-feature cloud cutover flags.
 * When true, the feature hook writes via /api/v1 → Neon instead of the local adapter.
 * Default false until Phase B enables each feature.
 */
export type CloudFeature =
  | "insumos"
  | "rendimiento"
  | "recetas"
  | "precio"
  | "compras"
  | "inventario"
  | "mano-obra"
  | "ventas"
  | "menu"
  | "auditoria"
  | "gastos";

const ENV_PREFIX = "NEXT_PUBLIC_CLOUD_";

const DEFAULTS: Record<CloudFeature, boolean> = {
  insumos: false,
  rendimiento: false,
  recetas: false,
  precio: false,
  compras: false,
  inventario: false,
  "mano-obra": false,
  ventas: false,
  menu: false,
  auditoria: false,
  gastos: false,
};

function envKey(feature: CloudFeature): string {
  return `${ENV_PREFIX}${feature.replace("-", "_").toUpperCase()}`;
}

export function isCloudEnabled(feature: CloudFeature): boolean {
  if (typeof process === "undefined") return DEFAULTS[feature];
  const raw = process.env[envKey(feature)];
  if (raw === "1" || raw === "true") return true;
  if (raw === "0" || raw === "false") return false;
  return DEFAULTS[feature];
}

export function cloudFlagsSnapshot(): Record<CloudFeature, boolean> {
  const keys = Object.keys(DEFAULTS) as CloudFeature[];
  return Object.fromEntries(keys.map((k) => [k, isCloudEnabled(k)])) as Record<
    CloudFeature,
    boolean
  >;
}
