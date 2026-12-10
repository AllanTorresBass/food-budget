"use client";

import { Download, FlaskConical, Trash2, Upload } from "lucide-react";
import { useRef } from "react";
import { Button, ConfirmButton, Panel, PanelTitle } from "@/components/ui";
import { useToast } from "@/components/toast";
import { useCosting } from "@/lib/costing-context";

export function DataTools() {
  const { exportJson, importJson, loadExample, resetAll, state } = useCosting();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  function download() {
    const blob = new Blob([exportJson()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `food-budget-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast("Copia de seguridad descargada");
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
