import type { BusinessModel, SalesChannel } from "@/types";

export type BusinessPreset = {
  model: BusinessModel;
  label: string;
  blurb: string;
  suggestedMarginPct: number;
  suggestedChannel: SalesChannel;
  suggestedChannelFeePct: number;
  focus: string[];
};

export const BUSINESS_PRESETS: Record<BusinessModel, BusinessPreset> = {
  casa: {
    model: "casa",
    label: "Emprendimiento desde casa",
    blurb: "Prioriza costo real de insumos y tu hora productiva antes de fijar precio.",
    suggestedMarginPct: 45,
    suggestedChannel: "mostrador",
    suggestedChannelFeePct: 0,
    focus: ["insumos", "mano de obra del dueño", "empaque"],
  },
  bodega: {
    model: "bodega",
    label: "Bodega / productos",
    blurb: "Márgenes más bajos por volumen; controla merma de stock y rotación.",
    suggestedMarginPct: 25,
    suggestedChannel: "mostrador",
    suggestedChannelFeePct: 0,
    focus: ["compras", "inventario", "food cost %"],
  },
  panaderia: {
    model: "panaderia",
    label: "Panadería",
    blurb: "Rinde mucho por lote: mide harinas/grasas por gramo y costos de horneado.",
    suggestedMarginPct: 55,
    suggestedChannel: "mostrador",
    suggestedChannelFeePct: 0,
    focus: ["fichas por lote", "merma de cocción", "mano de obra"],
  },
  pasteleria: {
    model: "pasteleria",
    label: "Pastelería",
    blurb: "Insumos finos y porciones pequeñas: el costo unitario y la merma pesan más.",
    suggestedMarginPct: 60,
    suggestedChannel: "mostrador",
    suggestedChannelFeePct: 0,
    focus: ["rendimiento", "porción exacta", "precio premium"],
  },
  hamburgueseria: {
    model: "hamburgueseria",
    label: "Hamburguesería",
    blurb: "Proteína + pan + toppings: mide rendimiento de carne y cargos de delivery.",
    suggestedMarginPct: 50,
    suggestedChannel: "plataforma",
    suggestedChannelFeePct: 25,
    focus: ["rendimiento de proteína", "canales", "contribución"],
  },
  pizzeria: {
    model: "pizzeria",
    label: "Pizzería",
    blurb: "Masa y toppings por pizza; canales de delivery suelen comer el margen.",
    suggestedMarginPct: 55,
    suggestedChannel: "delivery_propio",
    suggestedChannelFeePct: 10,
    focus: ["ficha por tamaño", "canales", "inventario de toppings"],
  },
  restaurante: {
    model: "restaurante",
    label: "Restaurante",
    blurb: "Ingeniería de menú y auditoría teórico vs real son el núcleo del control.",
    suggestedMarginPct: 65,
    suggestedChannel: "mostrador",
    suggestedChannelFeePct: 0,
    focus: ["menú", "auditoría", "gastos indirectos"],
  },
  cocina_compartida: {
    model: "cocina_compartida",
    label: "Cocina compartida",
    blurb: "Asigna alquiler/servicios a una sola base; no los cuentes dos veces en el plato.",
    suggestedMarginPct: 50,
    suggestedChannel: "retiro",
    suggestedChannelFeePct: 0,
    focus: ["gastos indirectos", "mano de obra", "precio"],
  },
  cocina_fantasma: {
    model: "cocina_fantasma",
    label: "Cocina fantasma",
    blurb: "El % de plataforma va en el denominador del precio, no como markup improvisado.",
    suggestedMarginPct: 45,
    suggestedChannel: "plataforma",
    suggestedChannelFeePct: 30,
    focus: ["canales", "contribución", "food cost %"],
  },
  otro: {
    model: "otro",
    label: "Otro",
    blurb: "Empieza por insumos → ficha → margen; ajusta canal según cómo cobras.",
    suggestedMarginPct: 50,
    suggestedChannel: "mostrador",
    suggestedChannelFeePct: 0,
    focus: ["flujo básico", "precio con margen"],
  },
};

export function presetFor(model: BusinessModel): BusinessPreset {
  return BUSINESS_PRESETS[model] ?? BUSINESS_PRESETS.otro;
}
