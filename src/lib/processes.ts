import { roundMoney, usableUnitCost, yieldPercents } from "./formulas";

export type ProcessStageInput = {
  label: string;
  /** Input qty into this stage (gross for stage 1; prior usable for later). */
  inputQty: number;
  /** Usable output after this stage. */
  outputQty: number;
};

export type ProcessStageResult = ProcessStageInput & {
  mermaPct: number;
  rendimientoPct: number;
};

export type ProcessChainResult = {
  stages: ProcessStageResult[];
  /** Final usable ÷ original gross. */
  cumulativeRendimientoPct: number;
  cumulativeMermaPct: number;
  finalUsableQty: number;
  finalUsableUnitCost: number;
};

/**
 * Multi-stage transformation (M09): each stage's output feeds the next.
 * Purchase cost is applied once against the final usable qty — never re-applied per stage.
 */
export function processChain(
  stages: ProcessStageInput[],
  purchaseCost: number,
): ProcessChainResult {
  if (stages.length === 0) throw new Error("Agrega al menos una etapa");
  if (purchaseCost < 0) throw new Error("El costo de compra no puede ser negativo");

  const results: ProcessStageResult[] = [];
  let previousOutput: number | null = null;

  for (let i = 0; i < stages.length; i += 1) {
    const stage = stages[i]!;
    if (previousOutput != null && Math.abs(stage.inputQty - previousOutput) > 1e-9) {
      throw new Error(
        `La etapa "${stage.label}" debe recibir ${previousOutput} (salida de la etapa anterior)`,
      );
    }
    const { merma, rendimiento } = yieldPercents(stage.inputQty, stage.outputQty);
    results.push({
      ...stage,
      mermaPct: roundMoney(merma, 2),
      rendimientoPct: roundMoney(rendimiento, 2),
    });
    previousOutput = stage.outputQty;
  }

  const gross = stages[0]!.inputQty;
  const finalUsableQty = stages[stages.length - 1]!.outputQty;
  const cumulative = yieldPercents(gross, finalUsableQty);

  return {
    stages: results,
    cumulativeRendimientoPct: roundMoney(cumulative.rendimiento, 2),
    cumulativeMermaPct: roundMoney(cumulative.merma, 2),
    finalUsableQty,
    finalUsableUnitCost: roundMoney(usableUnitCost(purchaseCost, finalUsableQty)),
  };
}
