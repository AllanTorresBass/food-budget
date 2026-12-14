import Link from "next/link";
import { PageHeader, Panel } from "@/components/ui";

const DOCS = [
  { href: "/docs#", file: "docs/README.md", title: "Índice y glosario" },
  { href: "#", file: "docs/01-fundamentos.md", title: "01 · Fundamentos" },
  { href: "#", file: "docs/02-flujo-basico.md", title: "02 · Flujo básico" },
  { href: "#", file: "docs/03-fichas-merma.md", title: "03 · Fichas y merma" },
  { href: "#", file: "docs/04-inventario-compras.md", title: "04 · Inventario y compras" },
  { href: "#", file: "docs/05-precio-canales.md", title: "05 · Precio y canales" },
  { href: "#", file: "docs/06-auditoria.md", title: "06 · Auditoría" },
  { href: "#", file: "docs/07-modelo-datos.md", title: "07 · Modelo de datos" },
];

export default function DocsPage() {
  return (
    <div>
      <PageHeader
        title="Documentación"
        subtitle="Síntesis de Aprende a Costear y Costear para Crecer. Los archivos Markdown viven en /docs del repositorio."
        actions={
          <Link
            href="/tutoriales"
            className="inline-flex h-10 items-center rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-muted"
          >
            Ver tutoriales
          </Link>
        }
      />
      <Panel>
        <p className="text-sm text-[var(--muted)]">
          Contenido educativo/gerencial. No constituye asesoría contable, tributaria, laboral ni legal. Verifica
          obligaciones venezolanas con profesionales habilitados.
        </p>
        <ul className="mt-6 space-y-2">
          {DOCS.map((d) => (
            <li key={d.file}>
              <p className="font-semibold text-[var(--ink)]">{d.title}</p>
              <p className="font-mono text-xs text-[var(--muted)]">{d.file}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm">
          PDFs y Excel originales en{" "}
          <Link className="font-semibold text-[var(--accent)] underline" href="/">
            /doc
          </Link>{" "}
          del repo.
        </p>
      </Panel>
    </div>
  );
}
