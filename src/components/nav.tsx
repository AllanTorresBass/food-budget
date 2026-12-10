import {
  BookOpen,
  Boxes,
  ChefHat,
  ClipboardCheck,
  FlaskConical,
  History,
  LayoutDashboard,
  LayoutGrid,
  Package,
  Receipt,
  Scale,
  ShoppingCart,
  Tag,
  Users,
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
