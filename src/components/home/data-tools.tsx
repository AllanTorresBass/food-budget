"use client";

import { Download, FileSpreadsheet, FlaskConical, Trash2, Upload } from "lucide-react";
import { useRef } from "react";
import { Button, ConfirmButton, Panel, PanelTitle } from "@/components/ui";
import { useToast } from "@/components/toast";
import { useCosting } from "@/lib/costing-context";
import {
  downloadTextFile,
  exportPurchasesCsv,
  exportRecipesCsv,
  exportVariancesCsv,
} from "@/lib/export-csv";

export function DataTools() {
  const { exportJson, importJson, loadExample, resetAll, state } = useCosting();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const stamp = () => new Date().toISOString().slice(0, 10);

  function download() {
    const blob = new Blob([exportJson()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `food-budget-${stamp()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast("Copia de seguridad descargada");
  }

  function downloadCsv(kind: "compras" | "fichas" | "varianzas") {
    const map = {
      compras: { name: `compras-${stamp()}.csv`, body: exportPurchasesCsv(state) },
      fichas: { name: `fichas-${stamp()}.csv`, body: exportRecipesCsv(state) },
      varianzas: { name: `varianzas-${stamp()}.csv`, body: exportVariancesCsv(state) },
    } as const;
    const file = map[kind];
    downloadTextFile(file.name, file.body);
    toast(`CSV de ${kind} descargado`);
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    try {
      importJson(await file.text());
      toast("Datos importados");
    } catch (error) {
      toast(
        error instanceof SyntaxError
          ? "El archivo no es un JSON válido"
          : error instanceof Error
            ? error.message
            : "No se pudo importar",
        "error",
      );
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const hasData = state.ingredients.length + state.recipes.length > 0;

  return (
    <Panel>
      <PanelTitle>Tus datos</PanelTitle>
      <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
        Todo se guarda solo en este navegador. Descarga una copia para no perderlo si limpias el
        navegador o cambias de equipo.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" size="sm" onClick={download} disabled={!hasData}>
          <Download className="size-4" aria-hidden />
          Descargar copia
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => downloadCsv("fichas")}
          disabled={state.recipes.length === 0}
        >
          <FileSpreadsheet className="size-4" aria-hidden />
          CSV fichas
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => downloadCsv("compras")}
          disabled={state.purchases.length === 0}
        >
          <FileSpreadsheet className="size-4" aria-hidden />
          CSV compras
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => downloadCsv("varianzas")}
          disabled={state.variances.length === 0}
        >
          <FileSpreadsheet className="size-4" aria-hidden />
          CSV varianzas
        </Button>
        <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
          <Upload className="size-4" aria-hidden />
          Importar
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          tabIndex={-1}
          aria-label="Archivo de copia de seguridad"
          onChange={(e) => void onFile(e.target.files?.[0])}
        />
        {hasData ? (
          <ConfirmButton
            label="Cargar ejemplo"
            ariaLabel="Cargar ejemplo y reemplazar datos actuales"
            title="Reemplaza todos los datos actuales"
            icon={<FlaskConical className="size-4" aria-hidden />}
            onConfirm={() => {
              loadExample();
              toast("Ejemplo cargado");
            }}
          />
        ) : (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              loadExample();
              toast("Ejemplo cargado");
            }}
          >
            <FlaskConical className="size-4" aria-hidden />
            Cargar ejemplo
          </Button>
        )}
        <ConfirmButton
          label="Borrar todo"
          ariaLabel="Borrar todos los datos"
          icon={<Trash2 className="size-4" aria-hidden />}
          disabled={!hasData}
          onConfirm={() => {
            resetAll();
            toast("Datos borrados");
          }}
        />
      </div>
    </Panel>
  );
}
