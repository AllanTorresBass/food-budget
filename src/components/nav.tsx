import {
  BookOpen,
  Boxes,
  ChefHat,
  ClipboardCheck,
  FlaskConical,
  GlassWater,
  History,
  LayoutDashboard,
  LayoutGrid,
  Package,
  Receipt,
  PlayCircle,
  Route,
  Scale,
  ShoppingCart,
  Tag,
  Users,
  Wallet,
  Workflow,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
  keywords?: string;
};

export type NavGroup = { label: string; items: NavItem[] };

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "",
    items: [
      {
        href: "/",
        label: "Inicio",
        description: "Resumen, siguiente paso y alertas",
        icon: LayoutDashboard,
        keywords: "dashboard resumen",
      },
    ],
  },
  {
    label: "Fundamentos",
    items: [
      {
        href: "/insumos",
        label: "Insumos",
        description: "Costo por g, ml o unidad",
        icon: Package,
        keywords: "ingredientes catalogo",
      },
      {
        href: "/rendimiento",
        label: "Rendimiento",
        description: "Merma por etapa",
        icon: Scale,
        keywords: "merma yield",
      },
      {
        href: "/recetas",
        label: "Recetas",
        description: "Ficha técnica y costo por porción",
        icon: ChefHat,
        keywords: "fichas",
      },
      {
        href: "/precio",
        label: "Precio",
        description: "Margen, canal y precio orientativo",
        icon: Tag,
        keywords: "margen canal",
      },
    ],
  },
  {
    label: "Operación",
    items: [
      {
        href: "/compras",
        label: "Compras",
        description: "Facturas, moneda y tasa",
        icon: ShoppingCart,
        keywords: "proveedor factura",
      },
      {
        href: "/inventario",
        label: "Inventario",
        description: "Existencias y costo de ventas",
        icon: Boxes,
        keywords: "cogs stock",
      },
      {
        href: "/mano-obra",
        label: "Mano de obra",
        description: "Costo por hora productiva",
        icon: Users,
        keywords: "labor sueldo",
      },
      {
        href: "/gastos",
        label: "Gastos",
        description: "Indirectos y bases de asignación",
        icon: Wallet,
        keywords: "alquiler servicios indirectos",
      },
      {
        href: "/bebidas",
        label: "Bebidas",
        description: "Jigger, shot y copa",
        icon: GlassWater,
        keywords: "ml jigger copa",
      },
      {
        href: "/procesos",
        label: "Procesos",
        description: "Transformación multi-etapa",
        icon: Workflow,
        keywords: "proceso coccion etapas",
      },
      {
        href: "/ventas",
        label: "Ventas",
        description: "Unidades y contribución",
        icon: Receipt,
        keywords: "contribucion",
      },
    ],
  },
  {
    label: "Análisis",
    items: [
      {
        href: "/menu",
        label: "Menú",
        description: "Ingeniería de menú",
        icon: LayoutGrid,
        keywords: "estrella caballo puzzle perro",
      },
      {
        href: "/auditoria",
        label: "Auditoría",
        description: "Teórico vs real",
        icon: ClipboardCheck,
        keywords: "varianza",
      },
      {
        href: "/actividad",
        label: "Actividad",
        description: "Historial de cambios",
        icon: History,
        keywords: "log eventos historial",
      },
    ],
  },
  {
    label: "Aprender",
    items: [
      {
        href: "/tutoriales",
        label: "Tutoriales",
        description: "Para qué, cuándo, por qué y un video por jornada",
        icon: PlayCircle,
        keywords: "ayuda video guia tutorial aprender",
      },
      {
        href: "/caso",
        label: "Caso guiado",
        description: "Proteína → ficha → precio",
        icon: Route,
        keywords: "walkthrough integrado",
      },
      {
        href: "/ejemplo",
        label: "Ejemplo",
        description: "Caso resuelto: panquecas",
        icon: FlaskConical,
        keywords: "panquecas",
      },
      {
        href: "/docs",
        label: "Documentación",
        description: "Método y modelo de datos",
        icon: BookOpen,
        keywords: "docs ayuda",
      },
    ],
  },
];

export const ALL_NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((g) => g.items);

export const MOBILE_PRIMARY = ["/", "/insumos", "/recetas", "/precio"];

export function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
